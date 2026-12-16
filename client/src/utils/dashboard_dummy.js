// utils/dashboard_dummy.js
// Data contoh untuk Dashboard (deterministik, relatif terhadap tanggal hari ini).
// Bentuk datanya = kontrak "data ternormalisasi" yang dibaca utils/dashboard.js.
// Nanti, saat database sudah tersambung, ganti sumbernya di hooks/use_dashboard_data.js.

import { daftarHari, keIso, tambahHari } from './dashboard';

// mulberry32: generator acak dengan seed (hasil selalu sama)
function acak(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const PEMBELI = [
  'Toko Berkah Jaya', 'Warung Bu Sari', 'Bakery Mekar', 'Pak Hendra', 'Depot Sederhana', 'Katering Nusantara',
  'Toko Sumber Rejeki', 'Bu Lestari', 'Resto Sejahtera', 'Pak Darmawan', 'Warung Ibu Tini', 'Toko Kue Manis',
];

export function buatDataDummy(hariIni = keIso(new Date()), jumlahHari = 120) {
  const r = acak(2026);
  const antara = (a, b) => a + r() * (b - a);
  const bulat = (a, b) => Math.round(antara(a, b));
  const pilih = (arr) => arr[Math.floor(r() * arr.length)];
  const bulatKe = (n, k) => Math.round(n / k) * k;

  const hari = daftarHari(tambahHari(hariIni, -(jumlahHari - 1)), hariIni);

  const kandang = [
    { id: 1, nama: 'Kandang A', kapasitas: 1500, populasiAwal: 1250, tanggalMasuk: hari[0], umurMasukMinggu: 18 },
    { id: 2, nama: 'Kandang B', kapasitas: 1200, populasiAwal: 1000, tanggalMasuk: hari[0], umurMasukMinggu: 18 },
    { id: 3, nama: 'Kandang C', kapasitas: 800, populasiAwal: 650, tanggalMasuk: hari[0], umurMasukMinggu: 20 },
  ];
  const hidup = Object.fromEntries(kandang.map((k) => [k.id, k.populasiAwal]));

  const kematian = [];
  const panen = [];
  const order = [];
  const penjualanLainnya = [];
  const pengeluaran = [];
  const pakanHarian = [];

  const stok = { Jagung: 0, Konsentrat: 0, Dedak: 0 };
  const porsi = { Jagung: 0.5, Konsentrat: 0.34, Dedak: 0.16 };
  const hargaBeli = { Jagung: [5800, 300], Konsentrat: [9500, 400], Dedak: [4200, 200] };
  const hargaJual = { Jagung: 6500, Konsentrat: 10500, Dedak: 4800, 'Ayam Afkir': 38000, 'Pakan Sisa': 2500 };
  const bobotButir = { A: 0.065, B: 0.057, C: 0.048 };
  const hargaTelur = { A: 31500, B: 29500, C: 25500 };

  let idKematian = 1;
  let idPanen = 1;
  let idOrder = 1;
  let idTrans = 1;
  let idKeluar = 1;

  hari.forEach((tgl, i) => {
    // kematian
    for (const k of kandang) {
      if (r() < 0.25 && hidup[k.id] > 0) {
        const n = bulat(1, 3);
        hidup[k.id] -= n;
        kematian.push({
          id: idKematian++,
          idKandang: k.id,
          tanggal: tgl,
          jumlah: n,
          penyebab: pilih(['Penyakit', 'Penyakit', 'Stres Panas', 'Kanibalisme', 'Usia', 'Tidak Diketahui']),
        });
      }
    }
    const totalHidup = hidup[1] + hidup[2] + hidup[3];

    // panen: 1 panen per kandang per hari, detail per grade
    for (const k of kandang) {
      const butirTotal = Math.round(hidup[k.id] * antara(0.78, 0.9));
      const bagi = { A: antara(0.48, 0.56), B: antara(0.3, 0.36) };
      bagi.C = 1 - bagi.A - bagi.B;
      panen.push({
        id: idPanen++,
        idKandang: k.id,
        tanggal: tgl,
        detail: ['A', 'B', 'C'].map((g) => {
          const butir = Math.round(butirTotal * bagi[g]);
          return { tipeTelur: g, jumlahTelur: butir, beratKg: Math.round(butir * bobotButir[g] * antara(0.97, 1.03) * 10) / 10 };
        }),
      });
    }

    // pakan harian (total satu peternakan)
    const totalPakan = totalHidup * 0.112;
    const pakai = {
      tanggal: tgl,
      jagung: Math.round(totalPakan * porsi.Jagung * 100) / 100,
      konsentrat: Math.round(totalPakan * porsi.Konsentrat * 100) / 100,
      dedak: Math.round(totalPakan * porsi.Dedak * 100) / 100,
    };

    // pembelian pakan tiap 3 hari (stok dipertahankan = kebutuhan 3 hari + cadangan)
    if (i % 3 === 0) {
      for (const bahan of Object.keys(stok)) {
        const butuh3 = totalPakan * porsi[bahan] * 3;
        const cadangan = bahan === 'Konsentrat' ? antara(60, 120) : antara(120, 260);
        const beli = bulatKe(Math.max(butuh3 + cadangan - stok[bahan], 0) + (i === 0 ? 400 : 0), 10);
        if (beli > 0) {
          const [dasar, ragam] = hargaBeli[bahan];
          const harga = bulatKe(dasar + antara(-ragam, ragam), 50);
          pengeluaran.push({
            id: idKeluar++, tanggal: tgl, kategori: 'Pakan', jenisBahan: bahan,
            jumlahKg: beli, keterangan: `Pembelian ${bahan.toLowerCase()}`, nominal: beli * harga,
          });
          stok[bahan] += beli;
        }
      }
    }
    stok.Jagung -= pakai.jagung;
    stok.Konsentrat -= pakai.konsentrat;
    stok.Dedak -= pakai.dedak;
    pakanHarian.push(pakai);

    // penjualan lainnya
    if (r() < 0.22) {
      const items = [];
      const jumlahItem = r() < 0.4 ? 2 : 1;
      for (let n = 0; n < jumlahItem; n += 1) {
        const jenis = pilih(['Jagung', 'Konsentrat', 'Dedak', 'Ayam Afkir', 'Pakan Sisa']);
        if (items.some((x) => x.jenis === jenis)) continue;
        let kg = jenis === 'Ayam Afkir' ? bulat(10, 40) : bulat(20, 60);
        if (stok[jenis] !== undefined) {
          const sisaAman = stok[jenis] - 2 * totalPakan * porsi[jenis];
          if (sisaAman < kg) continue;
          stok[jenis] -= kg;
        }
        kg = Math.max(kg, 1);
        items.push({ jenis, jumlahKg: kg, hargaSatuan: hargaJual[jenis], subtotal: kg * hargaJual[jenis] });
      }
      if (items.length) {
        penjualanLainnya.push({
          id: idTrans++, tanggal: tgl, pembeli: pilih(PEMBELI), items,
          total: items.reduce((t, x) => t + x.subtotal, 0),
        });
      }
    }

    // order telur
    const jumlahOrder = 1 + (r() < 0.5 ? 1 : 0) + (r() < 0.15 ? 1 : 0);
    for (let n = 0; n < jumlahOrder; n += 1) {
      const x = r();
      const grade = x < 0.52 ? 'A' : x < 0.85 ? 'B' : 'C';
      const berat = bulat(25, 95);
      const harga = bulatKe(hargaTelur[grade] + antara(-1500, 1500), 500);
      const umur = hari.length - 1 - i;
      const selesai = umur > 1 || r() < 0.3;
      order.push({
        id: idOrder++,
        namaPembeli: pilih(PEMBELI),
        tanggal: tgl,
        tipeTelur: grade,
        beratKg: berat,
        hargaPerKg: harga,
        total: berat * harga,
        status: selesai ? 'selesai' : 'antrean',
        tanggalSelesai: selesai ? tgl : null,
      });
    }

    // pengeluaran lain
    const lain = (kategori, keterangan, a, b) =>
      pengeluaran.push({
        id: idKeluar++, tanggal: tgl, kategori, jenisBahan: null, jumlahKg: null,
        keterangan, nominal: bulatKe(antara(a, b), 5000),
      });
    if (i % 10 === 6) lain('Obat & Vitamin', 'Vitamin dan vaksin', 400000, 1200000);
    if (i % 30 === 5) lain('Listrik & Air', 'Tagihan bulanan', 1200000, 1800000);
    if (i % 17 === 3) lain('Perawatan Kandang', 'Perbaikan dan kebersihan', 300000, 900000);
    if (i % 9 === 4) lain('Transportasi', 'Pengiriman telur', 150000, 400000);
    if (r() < 0.08) lain('Lain-lain', 'Kebutuhan operasional', 50000, 250000);
  });

  return {
    kandang: kandang.map((k) => ({ ...k })),
    kematian,
    panen,
    order,
    penjualanLainnya,
    pengeluaran,
    pakanHarian,
  };
}
