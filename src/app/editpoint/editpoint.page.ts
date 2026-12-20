import { ChangeDetectorRef, Component, inject, OnInit, OnDestroy, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AlertController } from '@ionic/angular';
import { IonicModule } from '@ionic/angular/lazy'; // Ionic 9: IonicModule pindah ke /lazy
import { DataService, PUSAT_TRUSMI, TOKO_BAWAAN } from '../data.service';
import * as L from 'leaflet';

@Component({
  selector: 'app-editpoint',
  templateUrl: './editpoint.page.html',
  styleUrls: ['./editpoint.page.scss'],
  standalone: true,
  imports: [CommonModule, FormsModule, IonicModule],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class EditpointPage implements OnInit, OnDestroy {
  // 'toko'  = pindah lokasi toko (dari tombol Edit Toko di tab 2)
  // 'batik' = edit satu batik (dari tombol Edit di kartu batik)
  mode: 'toko' | 'batik' = 'batik';

  map!: L.Map;
  private marker?: L.Marker;
  private ro?: ResizeObserver;

  key = '';
  menyimpan = false;

  // --- mode toko ---
  namaToko = '';
  blok = '';
  coordinates = '';

  // --- mode batik ---
  motif = '';
  kategori = 'Batik Tulis';
  segmen = 'Perempuan';
  harga: number | null = null;
  status = 'Tersedia';
  deskripsi = '';
  foto = '';
  private akunBatik = '';
  private kabupaten = '';
  private koordinatBatik = '';

  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private alertCtrl = inject(AlertController);
  private dataService = inject(DataService);
  private cdr = inject(ChangeDetectorRef);

  constructor() {}

  private perbarui(): void {
    this.cdr.markForCheck();
    try {
      this.cdr.detectChanges();
    } catch {
      /* abaikan */
    }
  }

  async ngOnInit() {
    try {
      this.key =
        this.route.snapshot.paramMap.get('key') ||
        this.route.snapshot.paramMap.get('id') ||
        '';

      if (!this.key) {
        throw new Error('ID/Key tidak ditemukan.');
      }

      this.mode = this.route.snapshot.queryParamMap.get('mode') === 'toko' ? 'toko' : 'batik';

      if (this.mode === 'toko') {
        await this.muatToko();
      } else {
        await this.muatBatik();
      }
      this.perbarui();
    } catch (error: any) {
      console.error('Gagal memuat data:', error);
      await this.info('Load Failed', error?.message || 'Gagal memuat data.');
    }
  }

  // ---------- Mode toko: pindah lokasi ----------
  private async muatToko(): Promise<void> {
    const namaParam = this.route.snapshot.queryParamMap.get('toko') || '';
    const toko = await this.dataService.getToko(this.key);
    const bawaan = TOKO_BAWAAN.find((t) => this.dataService.tokoKey(t.nama) === this.key);

    this.namaToko = toko?.nama || bawaan?.nama || namaParam;
    this.blok = toko?.blok || bawaan?.blok || '';

    const parsed = this.dataService.parseCoordinates(toko?.coordinates || bawaan?.coordinates || '');
    const valid =
      Number.isFinite(parsed.lat) &&
      Number.isFinite(parsed.lng) &&
      Math.abs(parsed.lat) <= 90 &&
      Math.abs(parsed.lng) <= 180;

    const pusat: [number, number] = valid
      ? [parsed.lat, parsed.lng]
      : [PUSAT_TRUSMI.lat, PUSAT_TRUSMI.lng];

    this.coordinates = `${pusat[0]}, ${pusat[1]}`;
    this.perbarui();
    setTimeout(() => this.initMap(pusat), 50);
  }

  // ---------- Mode batik: edit satu batik ----------
  private async muatBatik(): Promise<void> {
    const point: any = await this.dataService.getPoint(this.key);
    if (!point) {
      throw new Error('Data batik tidak ditemukan.');
    }

    this.motif = String(point.nama ?? point.name ?? '');
    this.kategori = String(point.kategori ?? point.konektor ?? 'Batik Tulis');
    this.segmen = String(point.segmen ?? 'Perempuan');
    this.harga = Number(point.harga) || null;
    this.status = String(point.status ?? 'Tersedia');
    this.deskripsi = String(point.deskripsi ?? '');
    this.foto = String(point.foto ?? '');
    this.akunBatik = String(point.akunBatik ?? '');
    this.kabupaten = String(point.kabupaten ?? '');
    this.koordinatBatik = String(point.coordinates ?? '');
  }

  ionViewDidEnter(): void {
    if (this.map) {
      setTimeout(() => {
        this.map.invalidateSize();
      }, 150);
    }
  }

  private initMap(center: [number, number]): void {
    const el = document.getElementById('mapedit');
    if (!el) return;

    if (this.map) {
      this.map.remove();
    }

    this.map = L.map(el).setView(center, 17);

    const osm = L.tileLayer(
      'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
      {
        attribution: '&copy; OpenStreetMap contributors',
      }
    );

    const esri = L.tileLayer(
      'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
      {
        attribution: 'ESRI',
      }
    );

    osm.addTo(this.map);
    L.control.layers({ OpenStreetMap: osm, 'Esri World Imagery': esri }).addTo(this.map);

    const icon = L.divIcon({
      className: '',
      html: `
        <svg xmlns="http://www.w3.org/2000/svg" width="25" height="34" viewBox="0 0 25 34">
          <path d="M12.5 33 C10 27 1 17 1 12.5 A11.5 11.5 0 1 1 24 12.5 C24 17 15 27 12.5 33Z" fill="#9285f8"/>
          <circle cx="12.5" cy="12" r="4" fill="#ffffff"/>
        </svg>
      `,
      iconSize: [25, 34],
      iconAnchor: [12, 33],
      popupAnchor: [0, -30],
    });

    this.marker = L.marker(center, { draggable: true, icon }).addTo(this.map);
    this.marker.bindPopup('Geser marker atau klik peta untuk memindahkan lokasi toko').openPopup();

    this.marker.on('dragend', (e: L.LeafletEvent) => {
      const latlng = (e.target as L.Marker).getLatLng();
      this.coordinates = `${latlng.lat.toFixed(6)}, ${latlng.lng.toFixed(6)}`;
      this.perbarui();
    });

    this.map.on('click', (e: L.LeafletMouseEvent) => {
      this.marker?.setLatLng(e.latlng);
      this.coordinates = `${e.latlng.lat.toFixed(6)}, ${e.latlng.lng.toFixed(6)}`;
      this.perbarui();
    });

    // Kotak peta bisa berubah ukuran saat halaman selesai dianimasikan / ditampilkan
    if (typeof ResizeObserver !== 'undefined') {
      this.ro?.disconnect();
      this.ro = new ResizeObserver(() => this.map?.invalidateSize());
      this.ro.observe(el);
    }
    [0, 200, 600].forEach((ms) => setTimeout(() => this.map?.invalidateSize(), ms));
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

  async save() {
    if (this.mode === 'toko') {
      await this.simpanLokasiToko();
    } else {
      await this.simpanBatik();
    }
  }

  private async simpanLokasiToko(): Promise<void> {
    const coords = this.coordinates.split(',').map((s) => Number(s.trim()));

    if (
      coords.length !== 2 ||
      !Number.isFinite(coords[0]) ||
      !Number.isFinite(coords[1]) ||
      coords[0] < -90 ||
      coords[0] > 90 ||
      coords[1] < -180 ||
      coords[1] > 180
    ) {
      await this.info('Koordinat Tidak Valid', 'Klik peta atau geser marker untuk memilih lokasi baru.');
      return;
    }

    this.menyimpan = true;
    this.perbarui();
    try {
      await this.dataService.updateLokasiToko(
        this.key,
        this.namaToko,
        this.blok.trim() || 'Trusmi, Cirebon',
        `${coords[0]}, ${coords[1]}`
      );
      this.router.navigate(['/tabs/tab2'], { queryParams: { toko: this.namaToko } });
    } catch (error: any) {
      await this.info('Save Failed', error?.message || 'Gagal memindahkan lokasi toko.');
    } finally {
      this.menyimpan = false;
      this.perbarui();
    }
  }

  private async simpanBatik(): Promise<void> {
    if (!this.motif.trim()) {
      await this.info('Data Belum Lengkap', 'Motif batik wajib diisi.');
      return;
    }

    this.menyimpan = true;
    this.perbarui();
    try {
      await this.dataService.updatePoint(this.key, {
        nama: this.motif.trim(),
        kabupaten: this.kabupaten,
        konektor: this.kategori,
        daya: 0,
        status: this.status,
        coordinates: this.koordinatBatik,
        akunBatik: this.akunBatik || undefined,
        kategori: this.kategori,
        segmen: this.segmen,
        harga: Number(this.harga) || 0,
        foto: this.foto || undefined,
        deskripsi: this.deskripsi.trim() || undefined,
      });

      const toko = this.akunBatik.replace(/^@/, '').trim();
      this.router.navigate(['/tabs/tab2'], toko ? { queryParams: { toko } } : {});
    } catch (error: any) {
      await this.info('Save Failed', error?.message || 'Gagal menyimpan perubahan.');
    } finally {
      this.menyimpan = false;
      this.perbarui();
    }
  }

  ngOnDestroy(): void {
    this.ro?.disconnect();
    if (this.map) {
      this.map.remove();
    }
  }
}