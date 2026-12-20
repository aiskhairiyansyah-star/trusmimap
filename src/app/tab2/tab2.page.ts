import { ChangeDetectorRef, Component, inject, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import { ActionSheetController, AlertController, ToastController } from '@ionic/angular';
import { Subscription } from 'rxjs';
import { DataService, SpkluData } from '../data.service';

export type SegmenBatik = 'Anak-Anak' | 'Laki-Laki' | 'Perempuan';

export interface BatikListItem extends SpkluData {
  id: string;
  akunBatik: string;
  kategori: string;
  segmen: SegmenBatik;
  harga: number;
  foto: string;
  isSeed?: boolean;
}

const SEED_BATIK: BatikListItem[] = [
  {
    id: 'seed-bt-anak-1',
    nama: 'Mega Mendung Set Anak',
    akunBatik: '@BT Batik Trusmi',
    kategori: 'Kombinasi',
    segmen: 'Anak-Anak',
    harga: 245000,
    kabupaten: 'Trusmi Kulon, Plered',
    konektor: 'Kombinasi',
    daya: 0,
    status: 'Aktif',
    coordinates: '',
    foto: 'assets/icon/megamendunganak1.jpg',
    isSeed: true,
  },
  {
    id: 'seed-bt-anak-2',
    nama: 'Mega Mendung Set Anak',
    akunBatik: '@BT Batik Trusmi',
    kategori: 'Kombinasi',
    segmen: 'Anak-Anak',
    harga: 245000,
    kabupaten: 'Trusmi Kulon, Plered',
    konektor: 'Kombinasi',
    daya: 0,
    status: 'Aktif',
    coordinates: '',
    foto: 'assets/icon/megamendunganak2.jpg',
    isSeed: true,
  },
  {
    id: 'seed-bt-lakilaki-1',
    nama: 'Mega Mendung Kemeja Pria',
    akunBatik: '@BT Batik Trusmi',
    kategori: 'Batik Tulis',
    segmen: 'Laki-Laki',
    harga: 650000,
    kabupaten: 'Trusmi Kulon, Plered',
    konektor: 'Batik Tulis',
    daya: 0,
    status: 'Aktif',
    coordinates: '',
    foto: 'assets/icon/lakimega.jpg',
    isSeed: true,
  },
  {
    id: 'seed-bt-lakilaki-2',
    nama: 'Mega Mendung Kemeja Pria',
    akunBatik: '@BT Batik Trusmi',
    kategori: 'Batik Tulis',
    segmen: 'Laki-Laki',
    harga: 650000,
    kabupaten: 'Trusmi Kulon, Plered',
    konektor: 'Batik Tulis',
    daya: 0,
    status: 'Aktif',
    coordinates: '',
    foto: 'assets/icon/lakimendung2.png',
    isSeed: true,
  },
  {
    id: 'seed-bt-lakilaki-3',
    nama: 'Mega Mendung Kemeja Pria',
    akunBatik: '@BT Batik Trusmi',
    kategori: 'Batik Tulis',
    segmen: 'Laki-Laki',
    harga: 650000,
    kabupaten: 'Trusmi Kulon, Plered',
    konektor: 'Batik Tulis',
    daya: 0,
    status: 'Aktif',
    coordinates: '',
    foto: 'assets/icon/lakimendung3.png',
    isSeed: true,
  },
  {
    id: 'seed-bt-lakilaki-4',
    nama: 'Mega Mendung Kemeja Pria',
    akunBatik: '@BT Batik Trusmi',
    kategori: 'Batik Tulis',
    segmen: 'Laki-Laki',
    harga: 650000,
    kabupaten: 'Trusmi Kulon, Plered',
    konektor: 'Batik Tulis',
    daya: 0,
    status: 'Aktif',
    coordinates: '',
    foto: 'assets/icon/sarungmega.png',
    isSeed: true,
  },
  {
    id: 'seed-bt-perempuan-1',
    nama: 'Mega Mendung Kain Panjang',
    akunBatik: '@BT Batik Trusmi',
    kategori: 'Batik Tulis',
    segmen: 'Perempuan',
    harga: 450000,
    kabupaten: 'Trusmi Kulon, Plered',
    konektor: 'Batik Tulis',
    daya: 0,
    status: 'Aktif',
    coordinates: '',
    foto: 'assets/icon/mendungkain.jpg',
    isSeed: true,
  },
  {
    id: 'seed-bt-perempuan-2',
    nama: 'Mega Mendung Kain Panjang',
    akunBatik: '@BT Batik Trusmi',
    kategori: 'Batik Tulis',
    segmen: 'Perempuan',
    harga: 450000,
    kabupaten: 'Trusmi Kulon, Plered',
    konektor: 'Batik Tulis',
    daya: 0,
    status: 'Aktif',
    coordinates: '',
    foto: 'assets/icon/mendungtunik2.jpg',
    isSeed: true,
  },
  {
    id: 'seed-bt-perempuan-3',
    nama: 'Mega Mendung Kain Panjang',
    akunBatik: '@BT Batik Trusmi',
    kategori: 'Batik Tulis',
    segmen: 'Perempuan',
    harga: 450000,
    kabupaten: 'Trusmi Kulon, Plered',
    konektor: 'Batik Tulis',
    daya: 0,
    status: 'Aktif',
    coordinates: '',
    foto: 'assets/icon/mendungdress.jpg',
    isSeed: true,
  },
  {
    id: 'seed-bt-perempuan-4',
    nama: 'Mega Mendung Kain Panjang',
    akunBatik: '@BT Batik Trusmi',
    kategori: 'Batik Tulis',
    segmen: 'Perempuan',
    harga: 450000,
    kabupaten: 'Trusmi Kulon, Plered',
    konektor: 'Batik Tulis',
    daya: 0,
    status: 'Aktif',
    coordinates: '',
    foto: 'assets/icon/mendungsutra.jpg',
    isSeed: true,
  },
  {
    id: 'seed-kw-anak-1',
    nama: 'Sarimbit Paksi Anak',
    akunBatik: '@Kawasan Wisata Batik Trusmi',
    kategori: 'Kombinasi',
    segmen: 'Anak-Anak',
    harga: 275000,
    kabupaten: 'Jl. Syekh Datul Kahfi',
    konektor: 'Kombinasi',
    daya: 0,
    status: 'Aktif',
    coordinates: '',
    foto: 'assets/icon/paksinagaanak.jpg',
    isSeed: true,
  },
  {
    id: 'seed-kw-anak-2',
    nama: 'Sarimbit Paksi Anak',
    akunBatik: '@Kawasan Wisata Batik Trusmi',
    kategori: 'Kombinasi',
    segmen: 'Anak-Anak',
    harga: 275000,
    kabupaten: 'Jl. Syekh Datul Kahfi',
    konektor: 'Kombinasi',
    daya: 0,
    status: 'Aktif',
    coordinates: '',
    foto: 'assets/icon/paksinagaanak1.jpg',
    isSeed: true,
  },
  {
    id: 'seed-kw-lakilaki-1',
    nama: 'Paksi Naga Liman Kemeja',
    akunBatik: '@Kawasan Wisata Batik Trusmi',
    kategori: 'Kombinasi',
    segmen: 'Laki-Laki',
    harga: 320000,
    kabupaten: 'Jl. Syekh Datul Kahfi',
    konektor: 'Kombinasi',
    daya: 0,
    status: 'Aktif',
    coordinates: '',
    foto: 'assets/icon/paksinagalaki1.jpg',
    isSeed: true,
  },
  {
    id: 'seed-kw-lakilaki-2',
    nama: 'Paksi Naga Liman Kemeja',
    akunBatik: '@Kawasan Wisata Batik Trusmi',
    kategori: 'Kombinasi',
    segmen: 'Laki-Laki',
    harga: 320000,
    kabupaten: 'Jl. Syekh Datul Kahfi',
    konektor: 'Kombinasi',
    daya: 0,
    status: 'Aktif',
    coordinates: '',
    foto: 'assets/icon/paksinagalaki2.jpg',
    isSeed: true,
  },
  {
    id: 'seed-kw-lakilaki-3',
    nama: 'Paksi Naga Liman Kemeja',
    akunBatik: '@Kawasan Wisata Batik Trusmi',
    kategori: 'Kombinasi',
    segmen: 'Laki-Laki',
    harga: 320000,
    kabupaten: 'Jl. Syekh Datul Kahfi',
    konektor: 'Kombinasi',
    daya: 0,
    status: 'Aktif',
    coordinates: '',
    foto: 'assets/icon/paksinagalaki3.jpg',
    isSeed: true,
  },
  {
    id: 'seed-kw-lakilaki-4',
    nama: 'Paksi Naga Liman Kemeja',
    akunBatik: '@Kawasan Wisata Batik Trusmi',
    kategori: 'Kombinasi',
    segmen: 'Laki-Laki',
    harga: 320000,
    kabupaten: 'Jl. Syekh Datul Kahfi',
    konektor: 'Kombinasi',
    daya: 0,
    status: 'Aktif',
    coordinates: '',
    foto: 'assets/icon/sarungpaksi.jpg',
    isSeed: true,
  },
  {
    id: 'seed-kw-perempuan-1',
    nama: 'Paksi Naga Liman',
    akunBatik: '@Kawasan Wisata Batik Trusmi',
    kategori: 'Kombinasi',
    segmen: 'Perempuan',
    harga: 320000,
    kabupaten: 'Jl. Syekh Datul Kahfi',
    konektor: 'Kombinasi',
    daya: 0,
    status: 'Aktif',
    coordinates: '',
    foto: 'assets/icon/paksinagacewe1.jpg',
    isSeed: true,
  },
  {
    id: 'seed-kw-perempuan-2',
    nama: 'Paksi Naga Liman',
    akunBatik: '@Kawasan Wisata Batik Trusmi',
    kategori: 'Kombinasi',
    segmen: 'Perempuan',
    harga: 320000,
    kabupaten: 'Jl. Syekh Datul Kahfi',
    konektor: 'Kombinasi',
    daya: 0,
    status: 'Aktif',
    coordinates: '',
    foto: 'assets/icon/paksinagacewe.jpg',
    isSeed: true,
  },
  {
    id: 'seed-kw-perempuan-3',
    nama: 'Paksi Naga Liman',
    akunBatik: '@Kawasan Wisata Batik Trusmi',
    kategori: 'Kombinasi',
    segmen: 'Perempuan',
    harga: 320000,
    kabupaten: 'Jl. Syekh Datul Kahfi',
    konektor: 'Kombinasi',
    daya: 0,
    status: 'Aktif',
    coordinates: '',
    foto: 'assets/icon/paksinagacewe2.jpg',
    isSeed: true,
  },
  {
    id: 'seed-kw-perempuan-4',
    nama: 'Paksi Naga Liman',
    akunBatik: '@Kawasan Wisata Batik Trusmi',
    kategori: 'Kombinasi',
    segmen: 'Perempuan',
    harga: 320000,
    kabupaten: 'Jl. Syekh Datul Kahfi',
    konektor: 'Kombinasi',
    daya: 0,
    status: 'Aktif',
    coordinates: '',
    foto: 'assets/icon/paksinagacewe3.jpg',
    isSeed: true,
  },
  {
    id: 'seed-sr-anak-1',
    nama: 'Wadasan Kemeja Anak',
    akunBatik: '@Batik Cirebon SR',
    kategori: 'Batik Cap',
    segmen: 'Anak-Anak',
    harga: 165000,
    kabupaten: 'Trusmi Wetan, Plered',
    konektor: 'Batik Cap',
    daya: 0,
    status: 'Aktif',
    coordinates: '',
    foto: 'assets/icon/wadasananak2.jpg',
    isSeed: true,
  },
  {
    id: 'seed-sr-anak-2',
    nama: 'Wadasan Kemeja Anak',
    akunBatik: '@Batik Cirebon SR',
    kategori: 'Batik Cap',
    segmen: 'Anak-Anak',
    harga: 165000,
    kabupaten: 'Trusmi Wetan, Plered',
    konektor: 'Batik Cap',
    daya: 0,
    status: 'Aktif',
    coordinates: '',
    foto: 'assets/icon/wadasananak1.jpg',
    isSeed: true,
  },
  {
    id: 'seed-sr-lakilaki-1',
    nama: 'Wadasan Potongan Kemeja',
    akunBatik: '@Batik Cirebon SR',
    kategori: 'Batik Cap',
    segmen: 'Laki-Laki',
    harga: 185000,
    kabupaten: 'Trusmi Wetan, Plered',
    konektor: 'Batik Cap',
    daya: 0,
    status: 'Aktif',
    coordinates: '',
    foto: 'assets/icon/wadasancowok.jpg',
    isSeed: true,
  },
  {
    id: 'seed-sr-lakilaki-2',
    nama: 'Wadasan Potongan Kemeja',
    akunBatik: '@Batik Cirebon SR',
    kategori: 'Batik Cap',
    segmen: 'Laki-Laki',
    harga: 185000,
    kabupaten: 'Trusmi Wetan, Plered',
    konektor: 'Batik Cap',
    daya: 0,
    status: 'Aktif',
    coordinates: '',
    foto: 'assets/icon/wadasancowok1.jpg',
    isSeed: true,
  },
  {
    id: 'seed-sr-lakilaki-3',
    nama: 'Wadasan Potongan Kemeja',
    akunBatik: '@Batik Cirebon SR',
    kategori: 'Batik Cap',
    segmen: 'Laki-Laki',
    harga: 185000,
    kabupaten: 'Trusmi Wetan, Plered',
    konektor: 'Batik Cap',
    daya: 0,
    status: 'Aktif',
    coordinates: '',
    foto: 'assets/icon/wadasancowok2.jpg',
    isSeed: true,
  },
  {
    id: 'seed-sr-lakilaki-4',
    nama: 'Wadasan Potongan Kemeja',
    akunBatik: '@Batik Cirebon SR',
    kategori: 'Batik Cap',
    segmen: 'Laki-Laki',
    harga: 185000,
    kabupaten: 'Trusmi Wetan, Plered',
    konektor: 'Batik Cap',
    daya: 0,
    status: 'Aktif',
    coordinates: '',
    foto: 'assets/icon/wadasancowok3.jpg',
    isSeed: true,
  },
  {
    id: 'seed-sr-perempuan-1',
    nama: 'Wadasan Tunik Perempuan',
    akunBatik: '@Batik Cirebon SR',
    kategori: 'Batik Cap',
    segmen: 'Perempuan',
    harga: 295000,
    kabupaten: 'Trusmi Wetan, Plered',
    konektor: 'Batik Cap',
    daya: 0,
    status: 'Aktif',
    coordinates: '',
    foto: 'assets/icon/wadasancewek.jpg',
    isSeed: true,
  },
  {
    id: 'seed-sr-perempuan-2',
    nama: 'Wadasan Tunik Perempuan',
    akunBatik: '@Batik Cirebon SR',
    kategori: 'Batik Cap',
    segmen: 'Perempuan',
    harga: 295000,
    kabupaten: 'Trusmi Wetan, Plered',
    konektor: 'Batik Cap',
    daya: 0,
    status: 'Aktif',
    coordinates: '',
    foto: 'assets/icon/wadasancewek1.jpg',
    isSeed: true,
  },
  {
    id: 'seed-sr-perempuan-3',
    nama: 'Wadasan Tunik Perempuan',
    akunBatik: '@Batik Cirebon SR',
    kategori: 'Batik Cap',
    segmen: 'Perempuan',
    harga: 295000,
    kabupaten: 'Trusmi Wetan, Plered',
    konektor: 'Batik Cap',
    daya: 0,
    status: 'Aktif',
    coordinates: '',
    foto: 'assets/icon/wadasancewek2.jpg',
    isSeed: true,
  },
  {
    id: 'seed-sr-perempuan-4',
    nama: 'Wadasan Tunik Perempuan',
    akunBatik: '@Batik Cirebon SR',
    kategori: 'Batik Cap',
    segmen: 'Perempuan',
    harga: 295000,
    kabupaten: 'Trusmi Wetan, Plered',
    konektor: 'Batik Cap',
    daya: 0,
    status: 'Aktif',
    coordinates: '',
    foto: 'assets/icon/wadasancewek3.jpg',
    isSeed: true,
  },
];

@Component({
  selector: 'app-tab2',
  templateUrl: 'tab2.page.html',
  styleUrls: ['tab2.page.scss'],
  standalone: false,
})
export class Tab2Page implements OnInit, OnDestroy {
  private dataService = inject(DataService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private alertCtrl = inject(AlertController);
  private toastCtrl = inject(ToastController);
  private actionSheetCtrl = inject(ActionSheetController);
  private cdr = inject(ChangeDetectorRef);

  private viewSiap = false;
  private paramSub?: Subscription;
  private masukDariProfil = false;

  batikList: BatikListItem[] = [...SEED_BATIK];
  isLoading = false;
  kataKunci = '';
  segmenAktif: 'Semua' | SegmenBatik = 'Semua';
  segmenList: SegmenBatik[] = ['Anak-Anak', 'Laki-Laki', 'Perempuan'];

  constructor() {
    this.paramSub = this.route.queryParamMap.subscribe((q) => this.terapkanParam(q));
  }

  ngOnInit(): void {
    this.viewSiap = true;
  }

  private perbarui(): void {
    this.cdr.markForCheck();
    if (this.viewSiap) {
      try {
        this.cdr.detectChanges();
      } catch {
        /* view belum/sudah tidak aktif, abaikan */
      }
    }
  }

  ngOnDestroy(): void {
    this.paramSub?.unsubscribe();
  }

  ionViewWillEnter(): void {
    if (this.masukDariProfil) {
      this.masukDariProfil = false;
    } else {
      this.kataKunci = '';
      this.segmenAktif = 'Semua';
    }
    this.perbarui();
    this.loadBatik();
  }

  private terapkanParam(q: ParamMap): void {
    const tokoParam = q.get('toko');
    const motifParam = q.get('motif');
    const nilai = tokoParam || motifParam;
    if (!nilai) {
      return;
    }

    this.kataKunci = nilai;
    this.segmenAktif = 'Semua';
    this.masukDariProfil = true;
    this.perbarui();

    setTimeout(() => {
      this.router.navigate([], {
        relativeTo: this.route,
        queryParams: { toko: null, motif: null },
        queryParamsHandling: 'merge',
        replaceUrl: true,
      });
    }, 0);
  }

  get tokoAktif(): string {
    const q = this.kataKunci.trim().toLowerCase();
    if (!q) {
      return '';
    }
    const cocok = this.batikList.find(
      (b) => b.akunBatik.replace(/^@/, '').trim().toLowerCase() === q
    );
    return cocok ? cocok.akunBatik.replace(/^@/, '').trim() : '';
  }

  private kunciToko(nama: string): string {
    return String(nama || '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  }

  bukaMapsToko(): void {
    const toko = this.tokoAktif;
    if (!toko) {
      return;
    }
    this.router.navigate(['/tabs/maps'], {
      queryParams: { toko },
    });
  }

  async editToko(): Promise<void> {
    const toko = this.tokoAktif;
    if (!toko) {
      return;
    }

    const sheet = await this.actionSheetCtrl.create({
      header: `Edit Toko: ${toko}`,
      subHeader: 'Mau ngapain?',
      buttons: [
        {
          text: 'Tambah batik',
          icon: 'add-circle-outline',
          handler: () => {
            this.router.navigate(['/createpoint'], { queryParams: { toko } });
          },
        },
        {
          text: 'Pindah lokasi',
          icon: 'location-outline',
          handler: () => {
            this.router.navigate(['/editpoint', this.kunciToko(toko)], {
              queryParams: { mode: 'toko', toko },
            });
          },
        },
        { text: 'Batal', role: 'cancel', icon: 'close' },
      ],
    });
    await sheet.present();
  }

  get filteredBatik(): BatikListItem[] {
    const q = this.kataKunci.trim().toLowerCase();
    return this.batikList.filter((item) => {
      const cocokSegmen =
        this.segmenAktif === 'Semua' || item.segmen === this.segmenAktif;

      const cocokCari =
        !q ||
        item.nama.toLowerCase().includes(q) ||
        item.akunBatik.toLowerCase().includes(q) ||
        item.kabupaten.toLowerCase().includes(q) ||
        item.kategori.toLowerCase().includes(q) ||
        item.segmen.toLowerCase().includes(q);

      return cocokSegmen && cocokCari;
    });
  }

  pilihSegmen(segmen: SegmenBatik): void {
    this.segmenAktif = this.segmenAktif === segmen ? 'Semua' : segmen;
  }

  resetFilter(): void {
    this.kataKunci = '';
    this.segmenAktif = 'Semua';
    this.perbarui();
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { toko: null, motif: null },
      queryParamsHandling: 'merge',
    });
  }

  private deteksiSegmen(val: any, kategori: string, nama: string): SegmenBatik {
    const raw = String(val?.segmen ?? val?.gender ?? val?.target ?? `${kategori} ${nama}`).toLowerCase();
    if (raw.includes('anak') || raw.includes('kids') || raw.includes('sarimbit')) {
      return 'Anak-Anak';
    }
    if (
      raw.includes('laki') ||
      raw.includes('pria') ||
      raw.includes('men') ||
      raw.includes('kemeja')
    ) {
      return 'Laki-Laki';
    }
    return 'Perempuan';
  }

  async loadBatik(event?: any): Promise<void> {
    this.isLoading = true;
    try {
      const raw: any = await this.dataService.getPoints();
      const items: BatikListItem[] = [];

      if (raw && typeof raw === 'object') {
        Object.keys(raw).forEach((key, idx) => {
          const val = raw[key];
          if (val) {
            const fallbackFotos = [
              'assets/icon/MOTIFBATIK.jpg',
              'assets/img/batik_log.jpg',
            ];
            const nama = String(val.nama ?? val.motif ?? val.name ?? 'Batik Trusmi');
            const kategori = String(val.kategori ?? val.konektor ?? 'Batik Tulis');

            items.push({
              id: key,
              nama,
              akunBatik: String(val.akunBatik ?? val.galeri ?? '@sentra.trusmi'),
              kategori,
              segmen: this.deteksiSegmen(val, kategori, nama),
              harga: Number(val.harga ?? val.hargaMulai ?? val.daya) || 0,
              kabupaten: String(val.kabupaten ?? val.blok ?? 'Trusmi, Cirebon'),
              konektor: String(val.konektor ?? val.kategori ?? 'Batik Tulis'),
              daya: Number(val.daya) || 0,
              status: String(val.status ?? 'Aktif'),
              coordinates: String(val.coordinates ?? ''),
              foto: String(val.foto ?? fallbackFotos[idx % fallbackFotos.length]),
              isSeed: false,
            });
          }
        });
      }

      this.batikList = [...items, ...SEED_BATIK];
    } catch (error) {
      console.error('Gagal memuat daftar batik:', error);
      this.batikList = [...SEED_BATIK];
    } finally {
      this.isLoading = false;
      this.perbarui();
      if (event?.target?.complete) {
        event.target.complete();
      }
    }
  }

  openDetail(item: BatikListItem): void {
    this.router.navigate(['/data-batik', item.id], {
      state: { batik: item },
    });
  }

  editBatik(item: BatikListItem): void {
    this.router.navigate(['/editpoint', item.id]);
  }

  async confirmDelete(item: BatikListItem): Promise<void> {
    const alert = await this.alertCtrl.create({
      header: 'Hapus Data Batik',
      message: `Yakin ingin menghapus "${item.nama}" dari daftar?`,
      buttons: [
        { text: 'Batal', role: 'cancel' },
        {
          text: 'Hapus',
          role: 'destructive',
          handler: async () => {
            await this.deleteBatik(item);
          },
        },
      ],
    });

    await alert.present();
  }

  private async deleteBatik(item: BatikListItem): Promise<void> {
    try {
      await this.dataService.deletePoint(item.id);
      this.batikList = this.batikList.filter((x) => x.id !== item.id);

      const toast = await this.toastCtrl.create({
        message: `"${item.nama}" berhasil dihapus.`,
        duration: 2000,
        color: 'success',
      });
      await toast.present();
    } catch (error) {
      console.error('Gagal menghapus data batik:', error);
      const toast = await this.toastCtrl.create({
        message: 'Gagal menghapus data. Periksa koneksi Firebase.',
        duration: 2500,
        color: 'danger',
      });
      await toast.present();
    }
  }

  isNonaktif(status?: string): boolean {
    const s = (status || '').trim().toLowerCase();
    return (
      s.includes('perbaikan') ||
      s.includes('rusak') ||
      s.includes('nonaktif') ||
      s.includes('habis')
    );
  }
}