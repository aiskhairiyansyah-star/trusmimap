import { ChangeDetectorRef, Component, OnDestroy, OnInit, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AlertController } from '@ionic/angular';
import { Subscription } from 'rxjs';
import { DataService, PUSAT_TRUSMI, TokoData } from '../data.service';
import * as L from 'leaflet';

const TOKO_BARU = '__baru__';

// Marker SVG sendiri (tidak butuh file gambar di assets)
function ikonMarker(warna: string): L.DivIcon {
  return L.divIcon({
    className: '',
    html: `
      <svg xmlns="http://www.w3.org/2000/svg" width="25" height="34" viewBox="0 0 25 34">
        <path d="M12.5 33 C10 27 1 17 1 12.5 A11.5 11.5 0 1 1 24 12.5 C24 17 15 27 12.5 33Z" fill="${warna}"/>
        <circle cx="12.5" cy="12" r="4" fill="#ffffff"/>
      </svg>
    `,
    iconSize: [25, 34],
    iconAnchor: [12, 33],
    popupAnchor: [0, -30],
  });
}

@Component({
  selector: 'app-createpoint',
  templateUrl: './createpoint.page.html',
  styleUrls: ['./createpoint.page.scss'],
  standalone: false,
})
export class CreatepointPage implements OnInit, OnDestroy {
  // --- Toko ---
  daftarToko: TokoData[] = [];
  tokoPilih = '';
  tokoBaruNama = '';
  blokBaru = '';
  coordinates = `${PUSAT_TRUSMI.lat}, ${PUSAT_TRUSMI.lng}`; // dipakai untuk toko baru

  // --- Batik ---
  motif = '';
  kategori = 'Batik Tulis';
  segmen = 'Perempuan';
  harga: number | null = null;
  status = 'Tersedia';
  deskripsi = '';
  foto = '';

  menyimpan = false;

  map!: L.Map;
  private layer?: L.LayerGroup;
  private markerBaru?: L.Marker;
  private ro?: ResizeObserver;

  private navParam = '';
  private paramSub?: Subscription;

  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private alertCtrl = inject(AlertController);
  private dataService = inject(DataService);
  private cdr = inject(ChangeDetectorRef);

  constructor() {}

  get tokoBaru(): boolean {
    return this.tokoPilih === TOKO_BARU;
  }

  get captionPeta(): string {
    if (this.tokoBaru) {
      return 'Klik peta atau geser marker untuk menentukan lokasi toko baru.';
    }
    if (this.tokoPilih) {
      return `Lokasi ${this.tokoPilih}. Untuk memindahkan: Edit Toko > Pindah lokasi.`;
    }
    return 'Pilih toko untuk melihat lokasinya di peta.';
  }

  ngOnInit(): void {
    this.paramSub = this.route.queryParamMap.subscribe((q) => {
      this.navParam = q.get('toko') || '';
      this.muatToko();
    });

    setTimeout(() => this.initMap());
  }

  ngOnDestroy(): void {
    this.paramSub?.unsubscribe();
    this.ro?.disconnect();
    if (this.map) {
      this.map.remove();
    }
  }

  ionViewDidEnter(): void {
    if (!this.map) {
      this.initMap();
    } else {
      setTimeout(() => {
        this.map.invalidateSize();
        this.refreshMap();
      }, 150);
    }
  }

  private perbarui(): void {
    this.cdr.markForCheck();
    try {
      this.cdr.detectChanges();
    } catch {
      /* abaikan */
    }
  }

  private async muatToko(): Promise<void> {
    this.daftarToko = await this.dataService.getDaftarToko();
    if (this.navParam) {
      const cocok = this.daftarToko.find(
        (t) => t.nama.toLowerCase() === this.navParam.toLowerCase()
      );
      this.tokoPilih = cocok ? cocok.nama : this.navParam;
      if (!cocok) {
        this.daftarToko = [...this.daftarToko, { nama: this.navParam, blok: '', coordinates: '' }];
      }
    }
    this.perbarui();
    this.refreshMap();
  }

  // ---------------- PETA ----------------
  private initMap(): void {
    if (this.map) {
      this.map.invalidateSize();
      return;
    }
    const el = document.getElementById('mapcreate');
    if (!el) return;

    this.map = L.map(el).setView([PUSAT_TRUSMI.lat, PUSAT_TRUSMI.lng], 16);

    const osm = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors',
    });
    const esri = L.tileLayer(
      'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
      { attribution: 'ESRI' }
    );
    osm.addTo(this.map);
    L.control.layers({ OpenStreetMap: osm, 'Esri World Imagery': esri }).addTo(this.map);

    this.layer = L.layerGroup().addTo(this.map);

    this.map.on('click', (e: L.LeafletMouseEvent) => {
      if (this.tokoBaru) {
        this.setTitikBaru(e.latlng.lat, e.latlng.lng);
      }
    });

    // Kotak peta bisa berubah ukuran saat halaman selesai dianimasikan / ditampilkan
    if (typeof ResizeObserver !== 'undefined') {
      this.ro = new ResizeObserver(() => this.map?.invalidateSize());
      this.ro.observe(el);
    }
    [0, 200, 600].forEach((ms) => setTimeout(() => this.map?.invalidateSize(), ms));

    this.refreshMap();
  }

  private koordinatValid(c: string): { lat: number; lng: number } | null {
    const p = this.dataService.parseCoordinates(c);
    return Number.isFinite(p.lat) && Number.isFinite(p.lng) ? p : null;
  }

  // Gambar ulang marker sesuai pilihan toko
  private refreshMap(): void {
    if (!this.map || !this.layer) return;
    this.layer.clearLayers();
    this.markerBaru = undefined;

    // Toko baru: satu marker yang bisa digeser
    if (this.tokoBaru) {
      const p = this.koordinatValid(this.coordinates) ?? PUSAT_TRUSMI;
      this.markerBaru = L.marker([p.lat, p.lng], {
        draggable: true,
        icon: ikonMarker('#e67e22'),
      }).addTo(this.layer);
      this.markerBaru.bindPopup('Geser marker ke lokasi toko baru');
      this.markerBaru.on('dragend', (e: L.LeafletEvent) => {
        const ll = (e.target as L.Marker).getLatLng();
        this.setTitikBaru(ll.lat, ll.lng, false);
      });
      this.map.setView([p.lat, p.lng], 17);
      return;
    }

    // Toko sudah ada: tampilkan marker toko itu
    const pilih = this.daftarToko.find((t) => t.nama === this.tokoPilih);
    if (pilih) {
      const p = this.koordinatValid(pilih.coordinates);
      if (p) {
        L.marker([p.lat, p.lng], { icon: ikonMarker('#9285f8') })
          .addTo(this.layer)
          .bindPopup(`<b>${pilih.nama}</b><br>${pilih.blok || ''}`)
          .openPopup();
        this.map.setView([p.lat, p.lng], 17);
      }
      return;
    }

    // Belum pilih toko: tampilkan semua toko
    const titik: L.LatLngExpression[] = [];
    this.daftarToko.forEach((t) => {
      const p = this.koordinatValid(t.coordinates);
      if (p) {
        L.marker([p.lat, p.lng], { icon: ikonMarker('#9285f8') })
          .addTo(this.layer!)
          .bindPopup(`<b>${t.nama}</b><br>${t.blok || ''}`);
        titik.push([p.lat, p.lng]);
      }
    });
    if (titik.length) {
      this.map.fitBounds(L.latLngBounds(titik), { padding: [40, 40], maxZoom: 17 });
    }
  }

  private setTitikBaru(lat: number, lng: number, geserMarker = true): void {
    this.coordinates = `${lat.toFixed(9)}, ${lng.toFixed(9)}`;
    if (geserMarker) {
      this.markerBaru?.setLatLng([lat, lng]);
    }
    this.perbarui();
  }

  onTokoChange(): void {
    this.refreshMap();
    setTimeout(() => this.map?.invalidateSize(), 100);
    this.perbarui();
  }

  async onFotoDipilih(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;

    try {
      this.foto = await this.dataService.kompresFoto(file);
    } catch (error: any) {
      await this.info('Foto Gagal', error?.message || 'Foto tidak bisa diproses.');
    }
    this.perbarui();
  }

  private async info(header: string, message: string): Promise<void> {
    const alert = await this.alertCtrl.create({ header, message, buttons: ['OK'] });
    await alert.present();
  }

  async save(): Promise<void> {
    const namaToko = this.tokoBaru ? this.tokoBaruNama.trim() : this.tokoPilih.trim();

    if (!namaToko) {
      await this.info('Data Belum Lengkap', 'Pilih toko atau isi nama toko baru.');
      return;
    }
    if (!this.motif.trim()) {
      await this.info('Data Belum Lengkap', 'Motif batik wajib diisi.');
      return;
    }

    const key = this.dataService.tokoKey(namaToko);
    let blok = '';
    let koordinatToko = '';

    if (this.tokoBaru) {
      const parsed = this.dataService.parseCoordinates(this.coordinates);
      if (!Number.isFinite(parsed.lat) || !Number.isFinite(parsed.lng)) {
        await this.info('Lokasi Belum Valid', 'Klik peta atau geser marker untuk menentukan lokasi toko.');
        return;
      }
      blok = this.blokBaru.trim() || 'Trusmi, Cirebon';
      koordinatToko = `${parsed.lat}, ${parsed.lng}`;
    } else {
      const toko = this.daftarToko.find((t) => t.nama === namaToko);
      blok = toko?.blok || 'Trusmi, Cirebon';
      koordinatToko = toko?.coordinates || '';
    }

    this.menyimpan = true;
    this.perbarui();

    try {
      if (this.tokoBaru) {
        await this.dataService.saveToko(key, { nama: namaToko, blok, coordinates: koordinatToko });
      }

      await this.dataService.savePoint({
        nama: this.motif.trim(),
        kabupaten: blok,
        konektor: this.kategori,
        daya: 0,
        status: this.status,
        coordinates: koordinatToko,
        akunBatik: `@${namaToko}`,
        kategori: this.kategori,
        segmen: this.segmen,
        harga: Number(this.harga) || 0,
        foto: this.foto || undefined,
        deskripsi: this.deskripsi.trim() || undefined,
      });

      // reset isian batik, lalu lihat hasilnya di tab 2 (langsung terfilter ke toko itu)
      this.motif = '';
      this.harga = null;
      this.deskripsi = '';
      this.foto = '';
      this.tokoBaruNama = '';
      this.blokBaru = '';
      this.tokoPilih = '';

      this.router.navigate(['/tabs/tab2'], { queryParams: { toko: namaToko } });
    } catch (error: any) {
      await this.info('Save Failed', error?.message || 'Gagal menyimpan data batik.');
    } finally {
      this.menyimpan = false;
      this.perbarui();
    }
  }
}