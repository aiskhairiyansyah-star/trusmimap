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

<img width="135" height="251" alt="image" src="https://github.com/user-attachments/assets/4702ca41-68ae-4f10-8a7b-2c4e12a648d8" /> <img width="134" height="225" alt="image" src="https://github.com/user-attachments/assets/2f5ad1d9-f539-4c03-a24e-bec7b833b7df" /> <img width="135" height="245" alt="image" src="https://github.com/user-attachments/assets/8ad61c04-b21e-48f3-b5e1-ced6786ea7c8" /> <img width="134" height="246" alt="image" src="https://github.com/user-attachments/assets/e7744434-0949-4c93-8fe1-3d72e94e1050" /> <img width="137" height="253" alt="image" src="https://github.com/user-attachments/assets/701d10e7-2d94-4dda-a7ff-30d93945b4fb" /> <img width="134" height="247" alt="image" src="https://github.com/user-attachments/assets/8a91e4d9-720c-41d9-a403-781a085e4c8e" /> <img width="134" height="247" alt="image" src="https://github.com/user-attachments/assets/b23b7f82-414e-4df6-bf20-eddb9dbce477" /> <img width="131" height="251" alt="image" src="https://github.com/user-attachments/assets/25d6cf7a-c34e-4dd0-a2b4-a7170a586915" /> <img width="138" height="245" alt="image" src="https://github.com/user-attachments/assets/a791a8e7-9366-4d24-9fc0-93de3f49264b" /> <img width="141" height="262" alt="image" src="https://github.com/user-attachments/assets/93f22555-7e67-44b1-b95d-734ce0947254" />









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
