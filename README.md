# TrusmiMap

**The Pinnacle of Batik: peta digital sentra batik Trusmi, Cirebon.**

Aplikasi perangkat bergerak berbasis geospasial untuk melihat lokasi toko dan sentra batik di kawasan Trusmi langsung di atas peta, lengkap dengan informasi tiap tempat.

🔗 **Aplikasi online:** https://trusmimap.web.app
📦 **Repository:** https://github.com/aiskhairiyansyah-star/trusmimap

---

## Tentang Produk

### Nama produk
**TrusmiMap**

### Deskripsi produk
Kawasan Trusmi di Cirebon dikenal sebagai pusat batik, tetapi informasi lokasi tiap toko tersebar dan tidak terkumpul dalam satu peta. TrusmiMap mengumpulkannya dalam satu aplikasi:

- melihat sebaran lokasi batik pada peta interaktif;
- membuka informasi batik (nama, alamat, keterangan) dalam bentuk daftar;
- menambahkan data lokasi baru langsung dari aplikasi;
- mengakses aplikasi lewat browser maupun sebagai aplikasi seluler.

Produk ini dibuat mandiri sebagai produk akhir responsi praktikum **Pemrograman Geospasial Perangkat Bergerak (PGPBL) 2026**.

### Fitur utama

| Tab | Fungsi |
|---|---|
| **Profil** | Halaman sambutan dan identitas aplikasi |
| **Informasi Batik** | Daftar data batik yang tersimpan |
| **Tambah** | Formulir untuk menambah lokasi baru |
| **Maps** | Peta interaktif dengan penanda lokasi |

---

## Komponen Pembangun

| Komponen | Kegunaan |
|---|---|
| Ionic Framework | Antarmuka aplikasi seluler (tab, form, daftar) |
| Angular + TypeScript | Struktur halaman, routing, dan logika aplikasi |
| Leaflet | Peta interaktif dan penanda lokasi |
| Firebase Database | Penyimpanan data lokasi secara daring |
| Firebase Hosting | Penyajian aplikasi online (`web.app`) |
| Capacitor | Pembungkus agar aplikasi bisa dijalankan di perangkat seluler |
| Ionicons | Ikon antarmuka |

Struktur folder utama:

```
src/
├── app/
│   ├── tabs/        # navigasi tab bawah
│   ├── maps/        # halaman peta (Leaflet)
│   ├── tab1/ tab2/  # halaman profil dan informasi batik
│   └── ...          # halaman tambah data, service Firebase
├── assets/          # gambar dan ikon
└── environments/    # konfigurasi
```

---

## Sumber Data

| Data | Sumber |
|---|---|
| Lokasi dan informasi batik | Google Maps |
| Koordinat titik | Diambil dari peta saat menambah data |
| Peta dasar | OpenStreetMap contributors lewat Leaflet |


Data disimpan di Firebase sehingga perubahan data langsung tampil tanpa perlu membangun ulang aplikasi.

---

## Tangkapan Layar

| Profil | Informasi Batik |
|---|---|
| ![Profil]<img width="135" height="251" alt="image" src="https://github.com/user-attachments/assets/4702ca41-68ae-4f10-8a7b-2c4e12a648d8" /> <img width="134" height="225" alt="image" src="https://github.com/user-attachments/assets/2f5ad1d9-f539-4c03-a24e-bec7b833b7df" />

 | ![Informasi Batik](docs/informasi-batik.png) |

| Tambah Data | Peta |
|---|---|
| ![Tambah Data](docs/tambah.png) | ![Peta](docs/maps.png) |

---

## Menjalankan di Komputer Sendiri

```bash
git clone https://github.com/aiskhairiyansyah-star/trusmimap.git
cd trusmimap
npm install
ionic serve
```

Build dan deploy:

```bash
ionic build --prod
firebase deploy --only hosting
```

---

## Pengembang

| | |
|---|---|
| Nama |Ais Khairiyansyah|
| NIM |24/534465/SV/24045|
