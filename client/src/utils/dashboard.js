// utils/dashboard.js
// Semua perhitungan Dashboard ada di sini (fungsi murni, mudah dites).
// Input: data "ternormalisasi" (lihat hooks/use_dashboard_data.js untuk bentuknya).

/* ------------------------------ konstanta ------------------------------ */

export const WARNA = {
  hijau: '#3E7642',
  hijauMuda: '#ACC695',
  oranye: '#CD7E23',
  merah: '#B3402F',
  abu: '#9CA3AF',
};

export const PALET = [WARNA.hijau, WARNA.oranye, WARNA.hijauMuda, '#7A5C3E', '#5B7C99', WARNA.abu];

export const GRADE = ['A', 'B', 'C'];
export const WARNA_GRADE = { A: WARNA.hijau, B: WARNA.hijauMuda, C: WARNA.oranye };
export const DAFTAR_BAHAN = ['Jagung', 'Konsentrat', 'Dedak'];

// Ambang peringatan (silakan sesuaikan dengan kebutuhan peternakan)
export const BATAS_PAKAN_MENIPIS = 100; // Kg
export const BATAS_HARI_PAKAN = 3; // hari
export const BATAS_ANTREAN = 5; // jumlah order
export const BATAS_HARI_ANTREAN = 3; // hari menunggu
export const BATAS_MORTALITAS_MINGGUAN = 0.5; // % per minggu

export const OPSI_PERIODE = [
  { key: '7', label: '7 Hari', hari: 7 },
  { key: '30', label: '30 Hari', hari: 30 },
  { key: '90', label: '90 Hari', hari: 90 },
  { key: 'semua', label: 'Semua', hari: null },
];

/* ------------------------------- tanggal ------------------------------- */

const BULAN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const BULAN_PANJANG = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
];
const HARI_PANJANG = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];

export const keIso = (d) => {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const t = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${t}`;
};
export const dariIso = (s) => new Date(`${s}T00:00:00`);
export const tambahHari = (iso, n) => {
  const d = dariIso(iso);
  d.setDate(d.getDate() + n);
  return keIso(d);
};
export const selisihHari = (a, b) => Math.round((dariIso(b) - dariIso(a)) / 86400000);
export const daftarHari = (mulai, akhir) => {
  const out = [];
  for (let t = mulai; t <= akhir; t = tambahHari(t, 1)) out.push(t);
  return out;
};
export const labelTanggal = (iso) => {
  const d = dariIso(iso);
  return `${d.getDate()} ${BULAN[d.getMonth()]}`;
};
export const formatTanggalPendek = (iso) => {
  const d = dariIso(iso);
  return `${d.getDate()} ${BULAN[d.getMonth()]} ${d.getFullYear()}`;
};
export const formatTanggalPanjang = (iso) => {
  const d = dariIso(iso);
  return `${HARI_PANJANG[d.getDay()]}, ${d.getDate()} ${BULAN_PANJANG[d.getMonth()]} ${d.getFullYear()}`;
};

const dalam = (tgl, mulai, akhir) => Boolean(tgl) && tgl >= mulai && tgl <= akhir;

export function hitungPeriode(key, hariIni, semuaTanggal = []) {
  const opsi = OPSI_PERIODE.find((o) => o.key === key) ?? OPSI_PERIODE[1];
  if (opsi.hari === null) {
    const tertua = semuaTanggal.length ? semuaTanggal.reduce((a, b) => (a < b ? a : b)) : hariIni;
    return {
      key: opsi.key,
      label: 'seluruh data',
      mulai: tertua,
      akhir: hariIni,
      prevMulai: null,
      prevAkhir: null,
      hari: selisihHari(tertua, hariIni) + 1,
    };
  }
  const mulai = tambahHari(hariIni, -(opsi.hari - 1));
  const prevAkhir = tambahHari(mulai, -1);
  const prevMulai = tambahHari(prevAkhir, -(opsi.hari - 1));
  return {
    key: opsi.key,
    label: `${opsi.hari} hari terakhir`,
    mulai,
    akhir: hariIni,
    prevMulai,
    prevAkhir,
    hari: opsi.hari,
  };
}

/* ------------------------------- format -------------------------------- */

const idn = (n, d = 1) =>
  Number(n).toLocaleString('id-ID', { maximumFractionDigits: d, minimumFractionDigits: 0 });

export const formatAngka = (n, d = 0) => idn(Number.isFinite(n) ? n : 0, d);
export const formatPersen = (n, d = 1) => `${idn(Number.isFinite(n) ? n : 0, d)}%`;
export const rupiah = (n) => `${n < 0 ? '-' : ''}Rp ${idn(Math.abs(Math.round(n || 0)), 0)}`;

export function formatKompak(n) {
  const a = Math.abs(n || 0);
  const t = n < 0 ? '-' : '';
  if (a >= 1e9) return `${t}${idn(a / 1e9)} M`;
  if (a >= 1e6) return `${t}${idn(a / 1e6)} jt`;
  if (a >= 1e3) return `${t}${idn(a / 1e3)} rb`;
  return `${t}${idn(a, 0)}`;
}
export const formatRingkas = (n) => `${n < 0 ? '-' : ''}Rp ${formatKompak(Math.abs(n || 0))}`;

/* ------------------------------ util dasar ----------------------------- */

const jumlah = (arr, fn) => arr.reduce((t, x) => t + (Number(fn(x)) || 0), 0);

const petaHarian = (arr, ambilTgl, ambilNilai) => {
  const m = new Map();
  for (const x of arr) {
    const t = ambilTgl(x);
    if (!t) continue;
    m.set(t, (m.get(t) || 0) + (Number(ambilNilai(x)) || 0));
  }
  return m;
};

export function kelompokHari(mulai, akhir) {
  const hari = daftarHari(mulai, akhir);
  const ukuran = hari.length <= 45 ? 1 : hari.length <= 150 ? 7 : 30;
  const out = [];
  for (let i = 0; i < hari.length; i += ukuran) {
    const grup = hari.slice(i, i + ukuran);
    out.push({ hari: grup, label: labelTanggal(grup[0]) });
  }
  return out;
}
const jumlahDalam = (peta, grup) => grup.hari.reduce((t, h) => t + (peta.get(h) || 0), 0);
const bulat1 = (n) => Math.round(n * 10) / 10;

export function deltaPersen(sekarang, sebelumnya) {
  if (sebelumnya === null || sebelumnya === undefined) return null;
  if (sebelumnya === 0) return sekarang === 0 ? 0 : null;
  return ((sekarang - sebelumnya) / Math.abs(sebelumnya)) * 100;
}

const groupJumlah = (arr, kunci, nilai) => {
  const m = new Map();
  for (const x of arr) m.set(kunci(x), (m.get(kunci(x)) || 0) + (Number(nilai(x)) || 0));
  return [...m.entries()].map(([label, nilaiTotal]) => ({ label, nilai: nilaiTotal })).sort((a, b) => b.nilai - a.nilai);
};

/* ------------------------------- keuangan ------------------------------ */

export function hitungKeuangan({ order, penjualanLainnya, pengeluaran }, mulai, akhir) {
  const selesai = order.filter(
    (o) => o.status === 'selesai' && dalam(o.tanggalSelesai || o.tanggal, mulai, akhir),
  );
  const lainnya = penjualanLainnya.filter((t) => dalam(t.tanggal, mulai, akhir));
  const keluar = pengeluaran.filter((p) => dalam(p.tanggal, mulai, akhir));

  const pendapatanTelur = jumlah(selesai, (o) => o.total);
  const pendapatanLainnya = jumlah(lainnya, (t) => t.total);
  const pendapatan = pendapatanTelur + pendapatanLainnya;
  const totalKeluar = jumlah(keluar, (p) => p.nominal);
  const laba = pendapatan - totalKeluar;

  return {
    pendapatanTelur,
    pendapatanLainnya,
    pendapatan,
    pengeluaran: totalKeluar,
    laba,
    margin: pendapatan > 0 ? (laba / pendapatan) * 100 : 0,
  };
}

export function seriesKeuangan(data, mulai, akhir) {
  const pOrder = petaHarian(
    data.order.filter((o) => o.status === 'selesai'),
    (o) => o.tanggalSelesai || o.tanggal,
    (o) => o.total,
  );
  const pLain = petaHarian(data.penjualanLainnya, (t) => t.tanggal, (t) => t.total);
  const pKeluar = petaHarian(data.pengeluaran, (p) => p.tanggal, (p) => p.nominal);
  return kelompokHari(mulai, akhir).map((g) => {
    const pendapatan = jumlahDalam(pOrder, g) + jumlahDalam(pLain, g);
    const keluar = jumlahDalam(pKeluar, g);
    return { label: g.label, pendapatan, pengeluaran: keluar, laba: pendapatan - keluar };
  });
}

export function pengeluaranPerKategori(pengeluaran, mulai, akhir) {
  const dalamPeriode = pengeluaran.filter((p) => dalam(p.tanggal, mulai, akhir));
  const hasil = groupJumlah(dalamPeriode, (p) => p.kategori || 'Lain-lain', (p) => p.nominal);
  return hasil.map((h, i) => ({ ...h, warna: PALET[i % PALET.length] }));
}

/* ------------------------------- produksi ------------------------------ */

export function hitungProduksi(panen, mulai, akhir) {
  const dalamPeriode = panen.filter((p) => dalam(p.tanggal, mulai, akhir));
  const perGrade = Object.fromEntries(GRADE.map((g) => [g, { butir: 0, kg: 0 }]));
  for (const p of dalamPeriode) {
    for (const d of p.detail) {
      const g = perGrade[d.tipeTelur];
      if (!g) continue;
      g.butir += Number(d.jumlahTelur) || 0;
      g.kg += Number(d.beratKg) || 0;
    }
  }
  return {
    jumlahPanen: dalamPeriode.length,
    butir: jumlah(GRADE, (g) => perGrade[g].butir),
    kg: jumlah(GRADE, (g) => perGrade[g].kg),
    perGrade,
  };
}

export function seriesProduksi(panen, mulai, akhir) {
  const peta = Object.fromEntries(GRADE.map((g) => [g, new Map()]));
  for (const p of panen) {
    for (const d of p.detail) {
      const m = peta[d.tipeTelur];
      if (m) m.set(p.tanggal, (m.get(p.tanggal) || 0) + (Number(d.beratKg) || 0));
    }
  }
  return kelompokHari(mulai, akhir).map((g) => ({
    label: g.label,
    A: bulat1(jumlahDalam(peta.A, g)),
    B: bulat1(jumlahDalam(peta.B, g)),
    C: bulat1(jumlahDalam(peta.C, g)),
  }));
}

/* ------------------------------ kandang/ayam --------------------------- */

export function hitungPopulasi({ kandang, kematian, panen }, mulai, akhir) {
  const hari = selisihHari(mulai, akhir) + 1;
  const baris = kandang.map((k) => {
    const mati = kematian.filter((m) => m.idKandang === k.id);
    const matiTotal = jumlah(mati, (m) => m.jumlah);
    const matiPeriode = jumlah(
      mati.filter((m) => dalam(m.tanggal, mulai, akhir)),
      (m) => m.jumlah,
    );
    const populasi = Math.max(k.populasiAwal - matiTotal, 0);
    const prod = hitungProduksi(panen.filter((p) => p.idKandang === k.id), mulai, akhir);
    return {
      id: k.id,
      nama: k.nama,
      kapasitas: k.kapasitas,
      populasiAwal: k.populasiAwal,
      populasi,
      matiTotal,
      matiPeriode,
      okupansi: k.kapasitas ? (populasi / k.kapasitas) * 100 : 0,
      mortalitas: k.populasiAwal ? (matiPeriode / k.populasiAwal) * 100 : 0,
      produksiKg: prod.kg,
      produksiButir: prod.butir,
      hdp: populasi > 0 && hari > 0 ? (prod.butir / (populasi * hari)) * 100 : 0,
    };
  });

  const populasi = jumlah(baris, (b) => b.populasi);
  const kapasitas = jumlah(baris, (b) => b.kapasitas);
  const populasiAwal = jumlah(baris, (b) => b.populasiAwal);
  const matiPeriode = jumlah(baris, (b) => b.matiPeriode);
  const produksiButir = jumlah(baris, (b) => b.produksiButir);
  const produksiKg = jumlah(baris, (b) => b.produksiKg);
  return {
    baris,
    total: {
      populasi,
      kapasitas,
      populasiAwal,
      matiPeriode,
      matiTotal: jumlah(baris, (b) => b.matiTotal),
      produksiKg,
      produksiButir,
      okupansi: kapasitas ? (populasi / kapasitas) * 100 : 0,
      mortalitas: populasiAwal ? (matiPeriode / populasiAwal) * 100 : 0,
      hdp: populasi > 0 && hari > 0 ? (produksiButir / (populasi * hari)) * 100 : 0,
    },
  };
}

export function kematianPerPenyebab(kematian, mulai, akhir) {
  const dalamPeriode = kematian.filter((m) => dalam(m.tanggal, mulai, akhir));
  return groupJumlah(dalamPeriode, (m) => m.penyebab || 'Tidak diketahui', (m) => m.jumlah).map((h, i) => ({
    ...h,
    warna: PALET[i % PALET.length],
  }));
}

/* ---------------------------------- stok ------------------------------- */

// Stok telur per grade = total panen (Kg) - total order (Kg, termasuk antrean/booking)
export function hitungStokTelur(panen, order) {
  return GRADE.map((grade) => {
    const masuk = jumlah(panen.flatMap((p) => p.detail).filter((d) => d.tipeTelur === grade), (d) => d.beratKg);
    const pesanan = order.filter((o) => o.tipeTelur === grade);
    const keluar = jumlah(pesanan, (o) => o.beratKg);
    const antrean = jumlah(pesanan.filter((o) => o.status === 'antrean'), (o) => o.beratKg);
    return { grade, masuk, keluar, antrean, sisa: masuk - keluar };
  });
}

// Stok pakan = pembelian (Pengeluaran kategori Pakan) - terjual (Penjualan Lainnya) - dipakai (Pakan Harian)
export function hitungStokPakan({ pengeluaran, penjualanLainnya, pakanHarian }, hariIni) {
  const awal7 = tambahHari(hariIni, -6);
  const itemTerjual = penjualanLainnya.flatMap((t) => t.items);
  return DAFTAR_BAHAN.map((bahan) => {
    const kunci = bahan.toLowerCase();
    const masuk = jumlah(
      pengeluaran.filter((p) => p.kategori === 'Pakan' && p.jenisBahan === bahan),
      (p) => p.jumlahKg,
    );
    const terjual = jumlah(itemTerjual.filter((i) => i.jenis === bahan), (i) => i.jumlahKg);
    const dipakai = jumlah(pakanHarian, (h) => h[kunci]);
    const pakai7 = jumlah(pakanHarian.filter((h) => dalam(h.tanggal, awal7, hariIni)), (h) => h[kunci]);
    const rataPerHari = pakai7 / 7;
    const sisa = masuk - terjual - dipakai;
    const hariBertahan = rataPerHari > 0 ? sisa / rataPerHari : null;
    let status = 'aman';
    if (sisa <= 0) status = 'habis';
    else if (sisa < BATAS_PAKAN_MENIPIS || (hariBertahan !== null && hariBertahan < BATAS_HARI_PAKAN)) {
      status = 'menipis';
    }
    return { bahan, masuk, terjual, dipakai, sisa, rataPerHari, hariBertahan, status };
  });
}

export function hitungEfisiensi({ pengeluaran, pakanHarian }, mulai, akhir, produksi) {
  const pakaiKg = jumlah(
    pakanHarian.filter((h) => dalam(h.tanggal, mulai, akhir)),
    (h) => (Number(h.jagung) || 0) + (Number(h.konsentrat) || 0) + (Number(h.dedak) || 0),
  );
  const keluar = pengeluaran.filter((p) => dalam(p.tanggal, mulai, akhir));
  const biayaPakan = jumlah(keluar.filter((p) => p.kategori === 'Pakan'), (p) => p.nominal);
  const totalKeluar = jumlah(keluar, (p) => p.nominal);
  return {
    pakaiKg,
    biayaPakan,
    fcr: produksi.kg > 0 ? pakaiKg / produksi.kg : 0,
    biayaPerKg: produksi.kg > 0 ? biayaPakan / produksi.kg : 0,
    porsiPakan: totalKeluar > 0 ? (biayaPakan / totalKeluar) * 100 : 0,
  };
}

/* ------------------------------- pemasaran ----------------------------- */

export function ringkasPemasaran(order, mulai, akhir, hariIni) {
  const antrean = order.filter((o) => o.status === 'antrean');
  const selesai = order.filter(
    (o) => o.status === 'selesai' && dalam(o.tanggalSelesai || o.tanggal, mulai, akhir),
  );
  const tertua = antrean.length ? antrean.reduce((a, b) => (a.tanggal < b.tanggal ? a : b)).tanggal : null;

  const perGrade = GRADE.map((grade) => {
    const l = selesai.filter((o) => o.tipeTelur === grade);
    const kg = jumlah(l, (o) => o.beratKg);
    const nilai = jumlah(l, (o) => o.total);
    return { grade, kg, nilai, hargaRata: kg > 0 ? nilai / kg : 0, jumlah: l.length };
  });

  const topPembeli = [...new Set(selesai.map((o) => o.namaPembeli))]
    .map((nama) => {
      const l = selesai.filter((o) => o.namaPembeli === nama);
      return { nama, nilai: jumlah(l, (o) => o.total), kg: jumlah(l, (o) => o.beratKg), order: l.length };
    })
    .sort((a, b) => b.nilai - a.nilai)
    .slice(0, 5);

  const nilaiSelesai = jumlah(selesai, (o) => o.total);
  return {
    antreanJumlah: antrean.length,
    antreanKg: jumlah(antrean, (o) => o.beratKg),
    antreanNilai: jumlah(antrean, (o) => o.total),
    hariTunggu: tertua ? selisihHari(tertua, hariIni) : 0,
    selesaiJumlah: selesai.length,
    selesaiKg: jumlah(selesai, (o) => o.beratKg),
    selesaiNilai: nilaiSelesai,
    rataNilaiOrder: selesai.length ? nilaiSelesai / selesai.length : 0,
    perGrade,
    topPembeli,
  };
}

export function ringkasPenjualanLainnya(penjualanLainnya, mulai, akhir) {
  const l = penjualanLainnya.filter((t) => dalam(t.tanggal, mulai, akhir));
  const items = l.flatMap((t) => t.items);
  const perBarang = [...new Set(items.map((i) => i.jenis))]
    .map((jenis) => {
      const x = items.filter((i) => i.jenis === jenis);
      return { jenis, kg: jumlah(x, (i) => i.jumlahKg), nilai: jumlah(x, (i) => i.subtotal) };
    })
    .sort((a, b) => b.nilai - a.nilai);
  return { jumlahTransaksi: l.length, total: jumlah(l, (t) => t.total), perBarang };
}

/* ------------------------- aktivitas & peringatan ---------------------- */

export function aktivitasTerbaru(data, limit = 10) {
  const namaKandang = Object.fromEntries(data.kandang.map((k) => [k.id, k.nama]));
  const e = [];
  for (const o of data.order) {
    const selesai = o.status === 'selesai';
    e.push({
      tanggal: selesai ? o.tanggalSelesai || o.tanggal : o.tanggal,
      jenis: selesai ? 'Order selesai' : 'Order masuk',
      kategori: 'penjualan',
      judul: o.namaPembeli,
      detail: `Grade ${o.tipeTelur} · ${formatAngka(o.beratKg, 1)} Kg`,
      nilai: o.total,
    });
  }
  for (const t of data.penjualanLainnya) {
    e.push({
      tanggal: t.tanggal,
      jenis: 'Penjualan lainnya',
      kategori: 'penjualan',
      judul: t.pembeli,
      detail: t.items.map((i) => i.jenis).join(', '),
      nilai: t.total,
    });
  }
  for (const p of data.pengeluaran) {
    e.push({
      tanggal: p.tanggal,
      jenis: 'Pengeluaran',
      kategori: 'pengeluaran',
      judul: p.jenisBahan ? `${p.kategori} · ${p.jenisBahan}` : p.kategori,
      detail: p.keterangan || (p.jumlahKg ? `${formatAngka(p.jumlahKg, 0)} Kg` : ''),
      nilai: -p.nominal,
    });
  }
  for (const p of data.panen) {
    const butir = jumlah(p.detail, (d) => d.jumlahTelur);
    const kg = jumlah(p.detail, (d) => d.beratKg);
    e.push({
      tanggal: p.tanggal,
      jenis: 'Panen',
      kategori: 'panen',
      judul: namaKandang[p.idKandang] || 'Kandang',
      detail: `${formatAngka(butir)} butir · ${formatAngka(kg, 1)} Kg`,
      nilai: null,
    });
  }
  for (const m of data.kematian) {
    e.push({
      tanggal: m.tanggal,
      jenis: 'Kematian',
      kategori: 'kematian',
      judul: namaKandang[m.idKandang] || 'Kandang',
      detail: `${m.jumlah} ekor · ${m.penyebab || 'Tidak diketahui'}`,
      nilai: null,
    });
  }
  return e.sort((a, b) => (a.tanggal < b.tanggal ? 1 : a.tanggal > b.tanggal ? -1 : 0)).slice(0, limit);
}

export function buatPeringatan({ stokPakan, stokTelur, pemasaran, populasi, keuangan, periode }) {
  const out = [];
  for (const s of stokPakan) {
    if (s.status === 'habis') {
      out.push({ level: 'bahaya', judul: `Stok ${s.bahan} habis`, detail: 'Segera catat pembelian di Operasional > Pengeluaran.' });
    } else if (s.status === 'menipis') {
      const hari = s.hariBertahan !== null ? ` (±${formatAngka(s.hariBertahan, 1)} hari)` : '';
      out.push({ level: 'peringatan', judul: `Stok ${s.bahan} menipis`, detail: `Sisa ${formatAngka(s.sisa, 1)} Kg${hari}.` });
    }
  }
  for (const s of stokTelur) {
    if (s.sisa < 0) {
      out.push({ level: 'bahaya', judul: `Stok telur grade ${s.grade} minus`, detail: 'Total order melebihi total panen. Periksa data panen/order.' });
    } else if (s.sisa < 50) {
      out.push({ level: 'peringatan', judul: `Stok telur grade ${s.grade} rendah`, detail: `Sisa ${formatAngka(s.sisa, 1)} Kg.` });
    }
  }
  if (pemasaran.antreanJumlah >= BATAS_ANTREAN) {
    out.push({ level: 'peringatan', judul: `${pemasaran.antreanJumlah} order menumpuk di antrean`, detail: `Senilai ${formatRingkas(pemasaran.antreanNilai)}.` });
  }
  if (pemasaran.hariTunggu >= BATAS_HARI_ANTREAN) {
    out.push({ level: 'peringatan', judul: `Order tertua menunggu ${pemasaran.hariTunggu} hari`, detail: 'Segera layani order di tab Antrean.' });
  }
  const mortalitasMingguan = periode.hari > 0 ? populasi.total.mortalitas / (periode.hari / 7) : 0;
  if (mortalitasMingguan > BATAS_MORTALITAS_MINGGUAN) {
    out.push({ level: 'peringatan', judul: 'Mortalitas di atas normal', detail: `${formatPersen(mortalitasMingguan, 2)} per minggu (ambang ${BATAS_MORTALITAS_MINGGUAN}%).` });
  }
  if (keuangan.laba < 0) {
    out.push({ level: 'bahaya', judul: 'Pengeluaran melebihi pendapatan', detail: `Rugi ${formatRingkas(Math.abs(keuangan.laba))} pada periode ini.` });
  }
  const urut = { bahaya: 0, peringatan: 1, info: 2 };
  return out.sort((a, b) => urut[a.level] - urut[b.level]);
}

/* ------------------------------- gabungan ------------------------------ */

export function susunDashboard(data, periodeKey = '30', hariIni = keIso(new Date())) {
  const semuaTanggal = [
    ...data.panen.map((p) => p.tanggal),
    ...data.order.map((o) => o.tanggal),
    ...data.pengeluaran.map((p) => p.tanggal),
  ].filter(Boolean);
  const periode = hitungPeriode(periodeKey, hariIni, semuaTanggal);
  const { mulai, akhir, prevMulai, prevAkhir } = periode;
  const adaPembanding = Boolean(prevMulai);

  const keuangan = hitungKeuangan(data, mulai, akhir);
  const keuanganSebelumnya = adaPembanding ? hitungKeuangan(data, prevMulai, prevAkhir) : null;
  const seriKeu = seriesKeuangan(data, mulai, akhir);

  const produksi = hitungProduksi(data.panen, mulai, akhir);
  const produksiSebelumnya = adaPembanding ? hitungProduksi(data.panen, prevMulai, prevAkhir) : null;
  const seriProduksi = seriesProduksi(data.panen, mulai, akhir);

  const populasi = hitungPopulasi(data, mulai, akhir);
  const hdpSebelumnya =
    adaPembanding && populasi.total.populasi > 0
      ? (produksiSebelumnya.butir / (populasi.total.populasi * periode.hari)) * 100
      : null;

  const stokTelur = hitungStokTelur(data.panen, data.order);
  const stokPakan = hitungStokPakan(data, hariIni);
  const efisiensi = hitungEfisiensi(data, mulai, akhir, produksi);
  const pemasaran = ringkasPemasaran(data.order, mulai, akhir, hariIni);
  const lainnya = ringkasPenjualanLainnya(data.penjualanLainnya, mulai, akhir);

  const delta = {
    pendapatan: adaPembanding ? deltaPersen(keuangan.pendapatan, keuanganSebelumnya.pendapatan) : null,
    pengeluaran: adaPembanding ? deltaPersen(keuangan.pengeluaran, keuanganSebelumnya.pengeluaran) : null,
    laba: adaPembanding ? deltaPersen(keuangan.laba, keuanganSebelumnya.laba) : null,
    margin: adaPembanding ? keuangan.margin - keuanganSebelumnya.margin : null,
    produksi: adaPembanding ? deltaPersen(produksi.kg, produksiSebelumnya.kg) : null,
    hdp: hdpSebelumnya !== null ? populasi.total.hdp - hdpSebelumnya : null,
  };

  return {
    periode,
    keuangan,
    delta,
    seriesKeuangan: seriKeu,
    pengeluaranKategori: pengeluaranPerKategori(data.pengeluaran, mulai, akhir),
    produksi,
    seriesProduksi: seriProduksi,
    populasi,
    kematianPenyebab: kematianPerPenyebab(data.kematian, mulai, akhir),
    stokTelur,
    stokTelurTotal: jumlah(stokTelur, (s) => s.sisa),
    stokPakan,
    efisiensi,
    pemasaran,
    lainnya,
    aktivitas: aktivitasTerbaru(data, 10),
    peringatan: buatPeringatan({ stokPakan, stokTelur, pemasaran, populasi, keuangan, periode }),
  };
}
