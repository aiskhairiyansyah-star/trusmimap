import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { Router } from '@angular/router';
import { DataService, SpkluData } from '../data.service';
import * as L from 'leaflet';

interface NearestAnalysisResult {
  nama: string;
  kabupaten?: string;
  daya?: number;
  lat: number;
  lng: number;
  distanceMeters: number;
  distanceKm: string;
  inRange: boolean;
}

// Warna marker toko batik
const WARNA_TOKO = '#9285f8';

@Component({
  selector: 'app-maps',
  templateUrl: './maps.page.html',
  styleUrls: ['./maps.page.scss'],
  standalone: false,
})
export class MapsPage implements OnInit, OnDestroy {
  private dataService = inject(DataService);
  private router = inject(Router);

  map!: L.Map;
  private markerLayer = L.layerGroup();
  private bufferLayer = L.layerGroup();
  private analysisLayer = L.layerGroup();
  private ro?: ResizeObserver;
  private sudahFit = false;

  // Satu item = satu toko (nama toko, blok, koordinat)
  private spkluItems: Array<SpkluData & { id: string; latNum: number; lngNum: number }> = [];
  bufferRadius = 5000;
  nearestResult: NearestAnalysisResult | null = null;
  private lastUserLatLng: L.LatLng | null = null;

  constructor() {}

  ngOnInit(): void {
    if (!this.map) {
      setTimeout(() => {
        const mapElement = document.getElementById('map');
        if (!mapElement || this.map) {
          return;
        }

        // Titik awal: area Trusmi, Cirebon (nanti otomatis menyesuaikan marker toko)
        this.map = L.map(mapElement).setView([-6.7025, 108.5065], 16);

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

        this.bufferLayer.addTo(this.map);
        this.markerLayer.addTo(this.map);
        this.analysisLayer.addTo(this.map);

        // Ukuran kotak peta bisa berubah saat tab ditampilkan
        if (typeof ResizeObserver !== 'undefined') {
          this.ro = new ResizeObserver(() => this.map?.invalidateSize());
          this.ro.observe(mapElement);
        }

        this.loadPoints();
      }, 100);
    }
  }

  ionViewDidEnter(): void {
    if (this.map) {
      this.map.invalidateSize();
      this.loadPoints();
    }
  }

  onBufferChange(): void {
    this.renderBufferCircles();
    if (this.lastUserLatLng) {
      this.computeNearestSpklu(this.lastUserLatLng);
    }
  }

  async loadPoints(): Promise<void> {
    try {
      // Toko bawaan (koordinat tetap) + toko yang ditambah/dipindah lewat aplikasi
      const daftarToko = await this.dataService.getDaftarToko();
      this.markerLayer.clearLayers();
      this.bufferLayer.clearLayers();
      this.spkluItems = [];

      const titik: L.LatLngExpression[] = [];

      daftarToko.forEach((toko) => {
        const parsed = this.dataService.parseCoordinates(toko.coordinates);
        const lat = parsed.lat;
        const lng = parsed.lng;

        if (
          !Number.isFinite(lat) ||
          !Number.isFinite(lng) ||
          lat < -90 ||
          lat > 90 ||
          lng < -180 ||
          lng > 180
        ) {
          return;
        }

        const key = this.dataService.tokoKey(toko.nama);
        const nama = toko.nama;
        const blok = toko.blok || '-';

        this.spkluItems.push({
          id: key,
          nama,
          kabupaten: blok,
          konektor: 'Toko Batik',
          daya: 0,
          status: 'Aktif',
          coordinates: toko.coordinates,
          latNum: lat,
          lngNum: lng,
        });
        titik.push([lat, lng]);

        const marker = L.marker([lat, lng], {
          icon: this.createMarkerIcon(WARNA_TOKO),
        }).addTo(this.markerLayer);

        // Nama toko selalu terlihat di atas marker
        marker.bindTooltip(this.escapeHtml(nama), {
          permanent: true,
          direction: 'top',
          offset: [0, -32],
          className: 'toko-label',
        });

        const popupContent = `
          <div style="
            width:190px;
            padding:0;
            text-align:left;
            font-family:Arial,sans-serif;
          ">
            <div style="
              margin:0 0 6px 0;
              color:#222;
              font-size:15px;
              font-weight:600;
              line-height:1.35;
              overflow-wrap:anywhere;
            ">
              ${this.escapeHtml(nama)}
            </div>

            <div style="
              margin:0 0 10px 0;
              color:#555;
              font-size:12.5px;
              line-height:1.45;
              overflow-wrap:anywhere;
            ">
              <div><b>Alamat:</b> ${this.escapeHtml(blok)}</div>
            </div>

            <div style="
              display:flex;
              align-items:center;
              justify-content:flex-start;
              gap:12px;
            ">
              <button
                type="button"
                class="lihat-batik"
                style="
                  border:none;
                  background:#9285f8;
                  color:#0e1924;
                  font-size:12px;
                  font-weight:700;
                  padding:7px 14px;
                  border-radius:999px;
                  cursor:pointer;
                "
              >
                Lihat Batik
              </button>

              <button
                type="button"
                class="pindah-lokasi"
                title="Pindah lokasi"
                aria-label="Pindah lokasi"
                style="
                  display:inline-flex;
                  align-items:center;
                  justify-content:center;
                  width:32px;
                  height:32px;
                  padding:0;
                  border:none;
                  background:transparent;
                  cursor:pointer;
                "
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#1688d4" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M12 20h9"></path>
                  <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L8 18l-4 1 1-4Z"></path>
                </svg>
              </button>
            </div>
          </div>
        `;

        marker.bindPopup(popupContent);

        marker.on('popupopen', (event: L.PopupEvent) => {
          const popupElement = event.popup.getElement();

          const lihatBtn = popupElement?.querySelector<HTMLButtonElement>('.lihat-batik');
          if (lihatBtn) {
            lihatBtn.onclick = (e: MouseEvent) => {
              e.preventDefault();
              e.stopPropagation();
              this.map.closePopup();
              this.router.navigate(['/tabs/tab2'], { queryParams: { toko: nama } });
            };
          }

          const pindahBtn = popupElement?.querySelector<HTMLButtonElement>('.pindah-lokasi');
          if (pindahBtn) {
            pindahBtn.onclick = (e: MouseEvent) => {
              e.preventDefault();
              e.stopPropagation();
              this.map.closePopup();
              this.router.navigate(['/editpoint', key], {
                queryParams: { mode: 'toko', toko: nama },
              });
            };
          }
        });
      });

      this.renderBufferCircles();

      // Pertama kali dibuka: peta menyesuaikan supaya semua toko terlihat
      if (titik.length && !this.sudahFit && this.map) {
        this.map.fitBounds(L.latLngBounds(titik), { padding: [60, 60], maxZoom: 17 });
        this.sudahFit = true;
      }

      setTimeout(() => {
        if (this.map) {
          this.map.invalidateSize();
        }
      }, 200);
    } catch (error) {
      console.error('Gagal mengambil data toko:', error);
    }
  }

  private renderBufferCircles(): void {
    this.bufferLayer.clearLayers();
    if (!this.map || this.bufferRadius <= 0) {
      return;
    }

    this.spkluItems.forEach((item) => {
      L.circle([item.latNum, item.lngNum], {
        radius: this.bufferRadius,
        color: '#2dd36f',
        fillColor: '#2dd36f',
        fillOpacity: 0.14,
        weight: 1.5,
      }).addTo(this.bufferLayer);
    });
  }

  cekJangkauanSaya(): void {
    if (!navigator.geolocation) {
      window.alert('Geolocation tidak didukung di browser/perangkat ini.');
      return;
    }

    if (this.spkluItems.length === 0) {
      window.alert('Belum ada data toko untuk dianalisis.');
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const userLatLng = L.latLng(position.coords.latitude, position.coords.longitude);
        this.lastUserLatLng = userLatLng;
        this.computeNearestSpklu(userLatLng);
      },
      (err) => {
        console.error('GPS error:', err);
        window.alert('Gagal mengambil lokasi GPS. Pastikan izin lokasi aktif.');
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }

  private computeNearestSpklu(userLatLng: L.LatLng): void {
    if (!this.map || this.spkluItems.length === 0) {
      return;
    }

    let closestItem = this.spkluItems[0];
    let minDistance = this.map.distance(userLatLng, L.latLng(closestItem.latNum, closestItem.lngNum));

    for (let i = 1; i < this.spkluItems.length; i++) {
      const candidate = this.spkluItems[i];
      const dist = this.map.distance(userLatLng, L.latLng(candidate.latNum, candidate.lngNum));
      if (dist < minDistance) {
        minDistance = dist;
        closestItem = candidate;
      }
    }

    const effectiveRadius = this.bufferRadius > 0 ? this.bufferRadius : 5000;
    const inRange = minDistance <= effectiveRadius;

    this.nearestResult = {
      nama: closestItem.nama || 'Toko Terdekat',
      kabupaten: closestItem.kabupaten,
      daya: closestItem.daya,
      lat: closestItem.latNum,
      lng: closestItem.lngNum,
      distanceMeters: minDistance,
      distanceKm: (minDistance / 1000).toFixed(2),
      inRange,
    };

    this.analysisLayer.clearLayers();

    L.circleMarker(userLatLng, {
      radius: 7,
      color: '#ffffff',
      weight: 2,
      fillColor: '#1688d4',
      fillOpacity: 1,
    })
      .bindPopup('Lokasi Anda')
      .addTo(this.analysisLayer);

    L.polyline(
      [userLatLng, L.latLng(closestItem.latNum, closestItem.lngNum)],
      {
        color: inRange ? '#2dd36f' : '#eb445a',
        weight: 3,
        dashArray: '6, 6',
      }
    ).addTo(this.analysisLayer);

    this.map.fitBounds(
      L.latLngBounds([userLatLng, L.latLng(closestItem.latNum, closestItem.lngNum)]),
      { padding: [50, 50] }
    );
  }

  clearAnalysis(): void {
    this.nearestResult = null;
    this.lastUserLatLng = null;
    this.analysisLayer.clearLayers();
  }

  openGoogleMapsRoute(result: NearestAnalysisResult): void {
    const url = `https://www.google.com/maps/dir/?api=1&destination=${result.lat},${result.lng}`;
    window.open(url, '_blank');
  }

  private createMarkerIcon(fillColor = '#3288cf'): L.DivIcon {
    return L.divIcon({
      className: '',
      html: `
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="25"
          height="34"
          viewBox="0 0 25 34"
        >
          <path
            d="M12.5 33 C10 27 1 17 1 12.5 A11.5 11.5 0 1 1 24 12.5 C24 17 15 27 12.5 33Z"
            fill="${fillColor}"
          />
          <circle
            cx="12.5"
            cy="12"
            r="4"
            fill="#ffffff"
          />
        </svg>
      `,
      iconSize: [25, 34],
      iconAnchor: [12, 33],
      popupAnchor: [0, -30],
    });
  }

  private escapeHtml(value: string): string {
    return value.replace(/[&<>"']/g, (character) => {
      const entities: Record<string, string> = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;',
      };

      return entities[character];
    });
  }

  ngOnDestroy(): void {
    this.ro?.disconnect();
    if (this.map) {
      this.map.remove();
    }
  }
}