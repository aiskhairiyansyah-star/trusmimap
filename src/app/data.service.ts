import { Injectable } from '@angular/core';
import { ref, push, onValue, remove, get, update } from 'firebase/database';
import { database } from './firebase.service';

export interface SpkluData {
  id?: string;
  nama: string;
  kabupaten: string;
  konektor: string;
  daya: number;
  status: string;
  coordinates: string; // format: "lat, lng" (contoh: "-6.9175, 107.6191")
  lat?: number;
  lng?: number;
}

// Data batik = SpkluData + field tambahan khusus batik (semua opsional supaya data lama tetap aman)
export interface BatikPayload extends SpkluData {
  akunBatik?: string;
  kategori?: string;
  segmen?: string;
  harga?: number;
  foto?: string;
  deskripsi?: string;
}

// Data toko (lokasi toko disimpan sekali di sini, bukan di tiap batik)
export interface TokoData {
  nama: string;
  blok: string;
  coordinates: string;
  lat?: number;
  lng?: number;
}

// Toko bawaan (sama dengan yang ada di tab 1 / tab 2)
export const TOKO_BAWAAN: { nama: string; blok: string; coordinates: string }[] = [
  {
    nama: 'BT Batik Trusmi',
    blok: 'Trusmi Kulon, Plered',
    coordinates: '-6.7009980215712135, 108.50790058794409',
  },
  {
    nama: 'Kawasan Wisata Batik Trusmi',
    blok: 'Jl. Syekh Datul Kahfi',
    coordinates: '-6.701167411399964, 108.50838885767183',
  },
  {
    nama: 'Batik Cirebon SR',
    blok: 'Trusmi Wetan, Plered',
    coordinates: '-6.70424857967186, 108.50489264417959',
  },
];

// Titik awal peta (perkiraan area Trusmi, Cirebon). Geser marker ke lokasi toko yang tepat.
export const PUSAT_TRUSMI = { lat: -6.7025, lng: 108.5065 };

@Injectable({
  providedIn: 'root'
})
export class DataService {
  private readonly dbPath = 'spklu_jabar';
  private readonly tokoPath = 'toko_batik';

  // Field tambahan batik yang ikut disimpan kalau ada isinya (Firebase tidak menerima undefined)
  private ekstra(point: BatikPayload): Record<string, any> {
    const out: Record<string, any> = {};
    const kunci = ['akunBatik', 'kategori', 'segmen', 'harga', 'foto', 'deskripsi'] as const;
    kunci.forEach((k) => {
      const v = point[k];
      if (v !== undefined && v !== null) {
        out[k] = v;
      }
    });
    return out;
  }

  // Simpan titik / batik baru
  savePoint(point: BatikPayload) {
    const spkluRef = ref(database, this.dbPath);
    const parsed = this.parseCoordinates(point.coordinates);

    const payload: Record<string, any> = {
      nama: point.nama,
      kabupaten: point.kabupaten,
      konektor: point.konektor,
      daya: Number(point.daya) || 22,
      status: point.status || 'Aktif',
      coordinates: point.coordinates,
      ...this.ekstra(point),
    };
    if (Number.isFinite(parsed.lat) && Number.isFinite(parsed.lng)) {
      payload['lat'] = parsed.lat;
      payload['lng'] = parsed.lng;
    }

    return push(spkluRef, payload);
  }

  // Ambil data mentah object dari Firebase (kompatibel dengan pola lama)
  getPoints(): Promise<Record<string, SpkluData> | null> {
    const spkluRef = ref(database, this.dbPath);

    return new Promise((resolve, reject) => {
      onValue(
        spkluRef,
        (snapshot) => {
          resolve(snapshot.val());
        },
        (error) => {
          reject(error);
        }
      );
    });
  }

  // Ambil data dalam bentuk Array rapi beserta key/id dan lat/lng
  async getSpkluList(): Promise<SpkluData[]> {
    const raw = await this.getPoints();
    if (!raw) return [];

    return Object.entries(raw)
      .map(([id, item]) => {
        const coords =
          typeof item.lat === 'number' && typeof item.lng === 'number'
            ? { lat: item.lat, lng: item.lng }
            : this.parseCoordinates(item.coordinates);

        return {
          id,
          ...item,
          daya: Number(item.daya) || 0,
          lat: coords.lat,
          lng: coords.lng
        };
      })
      .filter((item) => !isNaN(item.lat!) && !isNaN(item.lng!));
  }

  // Ambil 1 data berdasarkan key (untuk editpoint)
  getPoint(key: string): Promise<SpkluData | null> {
    const pointRef = ref(database, `${this.dbPath}/${key}`);

    return new Promise((resolve, reject) => {
      get(pointRef)
        .then((snapshot) => {
          resolve(snapshot.val());
        })
        .catch((error) => {
          reject(error);
        });
    });
  }

  // Update data berdasarkan key
  updatePoint(key: string, point: BatikPayload) {
    const pointRef = ref(database, `${this.dbPath}/${key}`);
    const parsed = this.parseCoordinates(point.coordinates);

    const payload: Record<string, any> = {
      nama: point.nama,
      kabupaten: point.kabupaten,
      konektor: point.konektor,
      daya: Number(point.daya) || 22,
      status: point.status || 'Aktif',
      coordinates: point.coordinates,
      ...this.ekstra(point),
    };
    if (Number.isFinite(parsed.lat) && Number.isFinite(parsed.lng)) {
      payload['lat'] = parsed.lat;
      payload['lng'] = parsed.lng;
    }

    return update(pointRef, payload);
  }

  // Hapus data berdasarkan key
  deletePoint(key: string) {
    const pointRef = ref(database, `${this.dbPath}/${key}`);
    return remove(pointRef);
  }

  // ===================== TOKO =====================

  // "BT Batik Trusmi" -> "bt-batik-trusmi"
  tokoKey(nama: string): string {
    return String(nama || '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  }

  async getTokoMap(): Promise<Record<string, TokoData> | null> {
    const snap = await get(ref(database, this.tokoPath));
    return snap.val();
  }

  async getToko(key: string): Promise<TokoData | null> {
    const snap = await get(ref(database, `${this.tokoPath}/${key}`));
    return snap.val();
  }

  // Daftar toko = toko bawaan + toko yang dibuat lewat aplikasi
  async getDaftarToko(): Promise<TokoData[]> {
    const hasil = new Map<string, TokoData>();
    TOKO_BAWAAN.forEach((t) =>
      hasil.set(this.tokoKey(t.nama), { nama: t.nama, blok: t.blok, coordinates: t.coordinates })
    );

    try {
      const raw = await this.getTokoMap();
      if (raw) {
        Object.entries(raw).forEach(([key, val]) => {
          if (val && val.nama) {
            hasil.set(key, { ...(hasil.get(key) ?? { nama: val.nama, blok: '', coordinates: '' }), ...val });
          }
        });
      }
    } catch (error) {
      console.error('Gagal memuat toko:', error);
    }

    return Array.from(hasil.values());
  }

  // Simpan / perbarui data toko
  saveToko(key: string, toko: TokoData) {
    const parsed = this.parseCoordinates(toko.coordinates);
    const payload: Record<string, any> = {
      nama: toko.nama,
      blok: toko.blok,
      coordinates: toko.coordinates,
    };
    if (Number.isFinite(parsed.lat) && Number.isFinite(parsed.lng)) {
      payload['lat'] = parsed.lat;
      payload['lng'] = parsed.lng;
    }
    return update(ref(database, `${this.tokoPath}/${key}`), payload);
  }

  // Pindah lokasi toko: ubah data toko + semua batik milik toko itu (supaya Maps ikut pindah)
  async updateLokasiToko(key: string, nama: string, blok: string, coordinates: string) {
    const parsed = this.parseCoordinates(coordinates);
    const updates: Record<string, any> = {
      [`${this.tokoPath}/${key}/nama`]: nama,
      [`${this.tokoPath}/${key}/blok`]: blok,
      [`${this.tokoPath}/${key}/coordinates`]: coordinates,
      [`${this.tokoPath}/${key}/lat`]: parsed.lat,
      [`${this.tokoPath}/${key}/lng`]: parsed.lng,
    };

    const snap = await get(ref(database, this.dbPath));
    const raw = snap.val() as Record<string, any> | null;
    if (raw) {
      const target = nama.trim().toLowerCase();
      Object.entries(raw).forEach(([id, item]) => {
        const akun = String(item?.akunBatik ?? '').replace(/^@/, '').trim().toLowerCase();
        if (akun === target) {
          updates[`${this.dbPath}/${id}/coordinates`] = coordinates;
          updates[`${this.dbPath}/${id}/lat`] = parsed.lat;
          updates[`${this.dbPath}/${id}/lng`] = parsed.lng;
          updates[`${this.dbPath}/${id}/kabupaten`] = blok;
        }
      });
    }

    return update(ref(database), updates);
  }

  // Perkecil foto jadi data URL JPEG supaya muat disimpan di Realtime Database
  async kompresFoto(file: File, sisiMaks = 800, kualitas = 0.7): Promise<string> {
    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(file);
    });

    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Foto tidak bisa dibaca.'));
      el.src = dataUrl;
    });

    const skala = Math.min(1, sisiMaks / Math.max(img.width, img.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(img.width * skala);
    canvas.height = Math.round(img.height * skala);
    canvas.getContext('2d')?.drawImage(img, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/jpeg', kualitas);
  }

  // Helper parse string "lat, lng" menjadi angka
  parseCoordinates(coordinates: string): { lat: number; lng: number } {
    if (!coordinates) {
      return { lat: NaN, lng: NaN };
    }
    const parts = coordinates.split(',').map((s) => parseFloat(s.trim()));
    return {
      lat: parts[0],
      lng: parts[1]
    };
  }
}