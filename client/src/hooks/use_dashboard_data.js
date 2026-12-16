// hooks/use_dashboard_data.js
//
// SATU-SATUNYA tempat Dashboard mengambil data. Semua komponen Dashboard hanya membaca
// bentuk data "ternormalisasi" di bawah ini, jadi saat sumber data berubah
// (state halaman -> context -> API database) cukup ubah file ini.
//
// Bentuk data ternormalisasi (tanggal selalu 'YYYY-MM-DD'):
//   kandang:          { id, nama, kapasitas, populasiAwal }
//   kematian:         { id, idKandang, tanggal, jumlah, penyebab }
//   panen:            { id, idKandang, tanggal, detail: [{ tipeTelur: 'A'|'B'|'C', jumlahTelur, beratKg }] }
//   order:            { id, namaPembeli, tanggal, tipeTelur, beratKg, hargaPerKg, total, status: 'antrean'|'selesai', tanggalSelesai }
//   penjualanLainnya: { id, tanggal, pembeli, total, items: [{ jenis, jumlahKg, hargaSatuan, subtotal }] }
//   pengeluaran:      { id, tanggal, kategori, jenisBahan, jumlahKg, keterangan, nominal }
//   pakanHarian:      { tanggal, jagung, konsentrat, dedak }  (Kg)

import { useMemo, useState } from 'react';
import { keIso } from '../utils/dashboard';
import { buatDataDummy } from '../utils/dashboard_dummy';

/* ---------- pemetaan toleran: menerima camelCase (frontend) maupun snake_case (database) ---------- */

const pilih = (o, ...kunci) => {
  for (const k of kunci) if (o?.[k] !== undefined && o?.[k] !== null) return o[k];
  return undefined;
};
const angka = (v) => Number(v) || 0;
const tgl = (v) => (v ? String(v).slice(0, 10) : undefined);
const grade = (v) => String(v ?? '').replace(/^grade\s*/i, '').trim().toUpperCase();

export const normalisasiKandang = (k) => ({
  id: pilih(k, 'id', 'id_kandang'),
  nama: pilih(k, 'nama', 'namaKandang', 'nama_kandang'),
  kapasitas: angka(pilih(k, 'kapasitas')),
  populasiAwal: angka(pilih(k, 'populasiAwal', 'populasi_awal')),
});

export const normalisasiKematian = (m) => ({
  id: pilih(m, 'id', 'id_kematian'),
  idKandang: pilih(m, 'idKandang', 'id_kandang', 'kandangId'),
  tanggal: tgl(pilih(m, 'tanggal')),
  jumlah: angka(pilih(m, 'jumlah')),
  penyebab: pilih(m, 'penyebab') ?? 'Tidak diketahui',
});

export const normalisasiPanen = (p) => ({
  id: pilih(p, 'id', 'id_panen'),
  idKandang: pilih(p, 'idKandang', 'id_kandang', 'kandangId'),
  tanggal: tgl(pilih(p, 'tanggal')),
  detail: (pilih(p, 'detail', 'panen_detail', 'grade') ?? []).map((d) => ({
    tipeTelur: grade(pilih(d, 'tipeTelur', 'tipe_telur', 'tipe', 'grade')),
    jumlahTelur: angka(pilih(d, 'jumlahTelur', 'jumlah_telur', 'butir')),
    beratKg: angka(pilih(d, 'beratKg', 'berat_panen_kg', 'berat')),
  })),
});

export const normalisasiOrder = (o) => {
  const beratKg = angka(pilih(o, 'beratKg', 'berat_kg', 'berat'));
  const hargaPerKg = angka(pilih(o, 'hargaPerKg', 'harga_per_kg', 'harga'));
  return {
    id: pilih(o, 'id', 'id_order'),
    namaPembeli: pilih(o, 'namaPembeli', 'nama_pembeli', 'nama') ?? '-',
    tanggal: tgl(pilih(o, 'tanggal')),
    tipeTelur: grade(pilih(o, 'tipeTelur', 'tipe_telur', 'tipe', 'grade')),
    beratKg,
    hargaPerKg,
    total: angka(pilih(o, 'total', 'totalHarga')) || beratKg * hargaPerKg,
    status: String(pilih(o, 'status') ?? '').toLowerCase() === 'selesai' ? 'selesai' : 'antrean',
    tanggalSelesai: tgl(pilih(o, 'tanggalSelesai', 'tanggal_selesai')),
  };
};

export const normalisasiPenjualanLainnya = (t) => {
  const items = (pilih(t, 'items', 'barang', 'keranjang') ?? []).map((i) => {
    const jumlahKg = angka(pilih(i, 'jumlahKg', 'jumlah_kg', 'jumlah'));
    const hargaSatuan = angka(pilih(i, 'hargaSatuan', 'harga_satuan', 'harga'));
    return {
      jenis: pilih(i, 'jenis', 'jenisBarang', 'jenis_barang', 'nama') ?? '-',
      jumlahKg,
      hargaSatuan,
      subtotal: angka(pilih(i, 'subtotal', 'total')) || jumlahKg * hargaSatuan,
    };
  });
  return {
    id: pilih(t, 'id'),
    tanggal: tgl(pilih(t, 'tanggal')),
    pembeli: pilih(t, 'pembeli', 'namaPembeli', 'nama_pembeli') ?? '-',
    items,
    total: angka(pilih(t, 'total')) || items.reduce((s, i) => s + i.subtotal, 0),
  };
};

export const normalisasiPengeluaran = (p) => ({
  id: pilih(p, 'id', 'id_pengeluaran'),
  tanggal: tgl(pilih(p, 'tanggal')),
  kategori: pilih(p, 'kategori') ?? 'Lain-lain',
  jenisBahan: pilih(p, 'jenisBahan', 'jenis_bahan', 'bahan') ?? null,
  jumlahKg: angka(pilih(p, 'jumlahKg', 'jumlah_kg', 'jumlah')),
  keterangan: pilih(p, 'keterangan') ?? '',
  nominal: angka(pilih(p, 'nominal')),
});

export const normalisasiPakanHarian = (h) => ({
  tanggal: tgl(pilih(h, 'tanggal')),
  jagung: angka(pilih(h, 'jagung', 'Jagung')),
  konsentrat: angka(pilih(h, 'konsentrat', 'Konsentrat')),
  dedak: angka(pilih(h, 'dedak', 'Dedak')),
});

/* --------------------------------------- hook --------------------------------------- */

export default function useDashboardData() {
  const [hariIni] = useState(() => keIso(new Date()));

  // LANGKAH SAMBUNG DATA ASLI (lakukan bertahap, satu sumber per commit):
  //  1. Pengeluaran & Stok Pakan: ambil dari provider yang sudah ada, mis.
  //       const { pengeluaran } = usePengeluaran();            // sesuaikan nama hook-nya
  //       data.pengeluaran = pengeluaran.map(normalisasiPengeluaran);
  //  2. Order telur, panen, data kandang, penjualan lainnya: angkat state dari halamannya
  //     ke provider (seperti StokProvider), atau ambil dari API setelah database tersambung:
  //       data.order = (await api.get('/order-telur')).data.map(normalisasiOrder);
  //  Sampai itu selesai, Dashboard memakai data contoh di bawah.
  const data = useMemo(() => buatDataDummy(hariIni), [hariIni]);

  return { data, hariIni, sumber: 'contoh' };
}
