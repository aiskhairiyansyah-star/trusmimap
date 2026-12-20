import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { NavController } from '@ionic/angular';

export interface HargaBatik {
  varian: string;
  ukuran: string;
  harga: number;
}

export interface DataBatikTrusmi {
  id: string;
  motif: string;
  akunBatik: string;
  kategori: 'Batik Tulis' | 'Batik Cap' | 'Kombinasi';
  blok: string;
  hargaMulai: number;
  foto: string;
  ringkasan: string;
  daftarHarga: HargaBatik[];
}

@Component({
  selector: 'app-tab1',
  templateUrl: 'tab1.page.html',
  styleUrls: ['tab1.page.scss'],
  standalone: false,
})
export class Tab1Page {
  private navCtrl = inject(NavController);
  private router = inject(Router);

  kataKunci = '';
  kategoriAktif = 'Semua';
  kategoriList = ['Semua', 'Batik Tulis', 'Batik Cap', 'Kombinasi'];

  koleksiSegmen = [
    {
      labelEn: 'WADASAN BATIK',
      labelId: 'Batik Cirebon SR',
      judul: 'Batik Cirebon SR',
      filterKey: 'Batik Cap',
      foto: 'assets/icon/modelwadasan.jpg',
    },
    {
      labelEn: 'MEGA MENDUNG BATIK',
      labelId: 'BT Batik Trusmi',
      judul: 'Koleksi Batik Perempuan',
      filterKey: 'Batik Tulis',
      foto: 'assets/icon/Batik_Indonesia.jpg',
    },
    {
      labelEn: 'PAKSI NAGA LIMAN BATIK',
      labelId: 'Kawasan Wisata Batik Trusmi',
      judul: 'Sanggar Panjunan',
      filterKey: 'Kombinasi',
      foto: 'assets/icon/modelnaga.jpg',
    },
  ];

  daftarBatik: DataBatikTrusmi[] = [
    {
      id: 'mega-mendung-trusmi',
      motif: 'Mega Mendung',
      akunBatik: '@BT Batik Trusmi',
      kategori: 'Batik Tulis',
      blok: 'Trusmi Kulon, Plered',
      hargaMulai: 450000,
      foto: 'assets/icon/mendung.jpg',
      ringkasan: 'Gradasi biru khas pesisir Cirebon untuk kain panjang & busana.',
      daftarHarga: [
        { varian: 'Kain Panjang Tulis', ukuran: '250 x 115 cm', harga: 450000 },
        { varian: 'Kemeja Batik Tulis', ukuran: 'M / L / XL', harga: 650000 },
        { varian: 'Selendang Sutra', ukuran: '200 x 55 cm', harga: 890000 },
      ],
    },
    {
      id: 'paksi-naga-liman',
      motif: 'Paksi Naga Liman',
      akunBatik: '@Kawasan Wisata Batik Trusmi',
      kategori: 'Kombinasi',
      blok: 'Jl. Syekh Datul Kahfi',
      hargaMulai: 320000,
      foto: 'assets/icon/motifpaksinaga.jpg',
      ringkasan: 'Motif ikonik Cirebon dengan sentuhan sogan & cap halus.',
      daftarHarga: [
        { varian: 'Kain Kombinasi', ukuran: '240 x 110 cm', harga: 320000 },
        { varian: 'Sarimbit Keluarga', ukuran: '1 Set', harga: 780000 },
      ],
    },
    {
      id: 'wadasan-cirebon',
      motif: 'Wadasan',
      akunBatik: '@Batik Cirebon SR',
      kategori: 'Batik Cap',
      blok: 'Trusmi Wetan, Plered',
      hargaMulai: 185000,
      foto: 'assets/icon/batikwadasan.jpg',
      ringkasan: 'Isen halus serbaguna untuk kemeja, outer, dan seragam.',
      daftarHarga: [
        { varian: 'Potongan Kemeja Cap', ukuran: '220 x 110 cm', harga: 185000 },
        { varian: 'Kain Roll', ukuran: '10 m x 110 cm', harga: 1550000 },
      ],
    },
  ];

  constructor() {}

  get filteredBatik(): DataBatikTrusmi[] {
    const q = this.kataKunci.trim().toLowerCase();
    return this.daftarBatik.filter((item) => {
      const cocokKat =
        this.kategoriAktif === 'Semua' || item.kategori === this.kategoriAktif;
      const cocokCari =
        !q ||
        item.motif.toLowerCase().includes(q) ||
        item.akunBatik.toLowerCase().includes(q) ||
        item.blok.toLowerCase().includes(q);
      return cocokKat && cocokCari;
    });
  }

  pilihKategori(kat: string): void {
    this.kategoriAktif = kat;
  }

  pilihKoleksi(filterKey: string): void {
    this.kategoriAktif = filterKey;
    document.querySelector('.catalog-list')?.scrollIntoView({ behavior: 'smooth' });
  }

  goToCreatePoint(): void {
    this.navCtrl.navigateForward('/createpoint');
  }

  goToList(): void {
    this.router.navigate(['/tabs/tab2'], {
      queryParams: { toko: null, motif: null },
      queryParamsHandling: 'merge',
    });
  }

  goToMaps(): void {
    this.navCtrl.navigateForward('/tabs/maps');
  }

  bukaDataBatik(item: DataBatikTrusmi): void {
    const namaToko = item.akunBatik.replace(/^@/, '').trim();
    this.router.navigate(['/tabs/tab2'], {
      queryParams: { toko: namaToko, motif: item.motif },
      state: { batik: item },
    });
  }
}