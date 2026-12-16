// Fungsi pembuat baris tabel untuk panel detail (laci yang terbuka saat panel diklik).

export const JUDUL_DETAIL = {
  keuangan: 'Ringkasan Keuangan',
  pendapatan: 'Rincian Pendapatan',
  pengeluaran: 'Rincian Pengeluaran',
  produksi: 'Rincian Produksi Telur',
  populasi: 'Populasi dan Performa Kandang',
  kandang: 'Detail Kandang',
  kematian: 'Data Kematian Ayam',
  stok_telur: 'Stok Telur',
  stok_pakan: 'Stok Pakan',
  pemasaran: 'Order Telur',
  pembeli: 'Riwayat Pembeli',
  lainnya: 'Penjualan Lainnya',
  aktivitas: 'Aktivitas Terbaru',
};

const dalam = (tgl, mulai, akhir) => Boolean(tgl) && tgl >= mulai && tgl <= akhir;
const urutTurun = (a, b) => (a.tanggal < b.tanggal ? 1 : a.tanggal > b.tanggal ? -1 : 0);
const bulat1 = (n) => Math.round((Number(n) || 0) * 10) / 10;
const jumlah = (arr, fn) => arr.reduce((t, x) => t + (Number(fn(x)) || 0), 0);
const namaKandangDari = (data) => Object.fromEntries(data.kandang.map((k) => [k.id, k.nama]));

export function barisPendapatan(data, mulai, akhir) {
  const telur = data.order
    .filter((o) => o.status === 'selesai' && dalam(o.tanggalSelesai || o.tanggal, mulai, akhir))
    .map((o) => ({
      tanggal: o.tanggalSelesai || o.tanggal,
      sumber: 'Order telur',
      pembeli: o.namaPembeli,
      keterangan: `Grade ${o.tipeTelur} · ${bulat1(o.beratKg)} Kg`,
      nilai: o.total,
    }));
  const lain = data.penjualanLainnya
    .filter((t) => dalam(t.tanggal, mulai, akhir))
    .map((t) => ({
      tanggal: t.tanggal,
      sumber: 'Penjualan lainnya',
      pembeli: t.pembeli,
      keterangan: t.items.map((i) => `${i.jenis} ${bulat1(i.jumlahKg)} Kg`).join(', '),
      nilai: t.total,
    }));
  return [...telur, ...lain].sort(urutTurun);
}

export function barisPengeluaran(data, mulai, akhir) {
  return data.pengeluaran
    .filter((p) => dalam(p.tanggal, mulai, akhir))
    .map((p) => ({
      tanggal: p.tanggal,
      kategori: p.kategori || 'Lain-lain',
      rincian: p.jenisBahan || '-',
      jumlahKg: p.jumlahKg ? bulat1(p.jumlahKg) : null,
      keterangan: p.keterangan || '',
      nominal: p.nominal,
    }))
    .sort(urutTurun);
}

export function barisPanen(data, mulai, akhir, idKandang = null) {
  const nama = namaKandangDari(data);
  return data.panen
    .filter((p) => dalam(p.tanggal, mulai, akhir) && (idKandang === null || p.idKandang === idKandang))
    .map((p) => {
      const kg = (g) => bulat1(p.detail.find((d) => d.tipeTelur === g)?.beratKg ?? 0);
      return {
        tanggal: p.tanggal,
        kandang: nama[p.idKandang] ?? '-',
        butir: jumlah(p.detail, (d) => d.jumlahTelur),
        kgA: kg('A'),
        kgB: kg('B'),
        kgC: kg('C'),
        kg: bulat1(jumlah(p.detail, (d) => d.beratKg)),
      };
    })
    .sort(urutTurun);
}

export function barisKematian(data, mulai, akhir, idKandang = null) {
  const nama = namaKandangDari(data);
  return data.kematian
    .filter((m) => dalam(m.tanggal, mulai, akhir) && (idKandang === null || m.idKandang === idKandang))
    .map((m) => ({ tanggal: m.tanggal, kandang: nama[m.idKandang] ?? '-', jumlah: m.jumlah, penyebab: m.penyebab }))
    .sort(urutTurun);
}

// Antrean selalu tampil semua (belum selesai); order selesai hanya pada periode terpilih.
export function barisOrder(data, { status = null, nama = null, mulai, akhir }) {
  return data.order
    .filter((o) => {
      if (nama && o.namaPembeli !== nama) return false;
      if (status && o.status !== status) return false;
      return o.status === 'antrean' ? true : dalam(o.tanggalSelesai || o.tanggal, mulai, akhir);
    })
    .map((o) => ({
      tanggal: o.status === 'selesai' ? o.tanggalSelesai || o.tanggal : o.tanggal,
      pembeli: o.namaPembeli,
      grade: o.tipeTelur,
      beratKg: bulat1(o.beratKg),
      hargaPerKg: o.hargaPerKg,
      total: o.total,
      status: o.status === 'selesai' ? 'Selesai' : 'Antrean',
    }))
    .sort(urutTurun);
}

export function barisPenjualanLainnya(data, mulai, akhir) {
  return data.penjualanLainnya
    .filter((t) => dalam(t.tanggal, mulai, akhir))
    .map((t) => ({
      tanggal: t.tanggal,
      pembeli: t.pembeli,
      barang: t.items.map((i) => `${i.jenis} ${bulat1(i.jumlahKg)} Kg`).join(', '),
      total: t.total,
    }))
    .sort(urutTurun);
}

export function barisPakanHarian(data, mulai, akhir) {
  return data.pakanHarian
    .filter((h) => dalam(h.tanggal, mulai, akhir))
    .map((h) => ({
      tanggal: h.tanggal,
      jagung: bulat1(h.jagung),
      konsentrat: bulat1(h.konsentrat),
      dedak: bulat1(h.dedak),
      total: bulat1((h.jagung || 0) + (h.konsentrat || 0) + (h.dedak || 0)),
    }))
    .sort(urutTurun);
}