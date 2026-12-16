import { useState } from 'react';
import { Lencana } from './panel';
import { Donut, GrafikBatang, GrafikGaris, Legenda } from './grafik';
import TabelData from './tabel_data';
import TabelKandang from './tabel_kandang';
import TabelAktivitas from './tabel_aktivitas';
import { StokPakan, StokTelur } from './panel_stok';
import { PemasaranTelur, PenjualanLainnya } from './panel_pemasaran';
import {
  WARNA,
  WARNA_GRADE,
  aktivitasTerbaru,
  formatAngka,
  formatPersen,
  formatRingkas,
  formatTanggalPendek,
  rupiah,
} from '../../utils/dashboard';
import {
  barisKematian,
  barisOrder,
  barisPakanHarian,
  barisPanen,
  barisPenjualanLainnya,
  barisPendapatan,
  barisPengeluaran,
} from '../../utils/dashboard_detail';

/* ------------------------------ kolom tabel ------------------------------ */

const tgl = (v) => formatTanggalPendek(v);
const kg = (v) => `${formatAngka(v, 1)} Kg`;

const KOLOM_KEUANGAN = [
  { kunci: 'label', judul: 'Periode' },
  { kunci: 'pendapatan', judul: 'Pendapatan', kanan: true, tampil: rupiah },
  { kunci: 'pengeluaran', judul: 'Pengeluaran', kanan: true, tampil: rupiah },
  { kunci: 'laba', judul: 'Laba', kanan: true, tampil: rupiah },
];
const KOLOM_PENDAPATAN = [
  { kunci: 'tanggal', judul: 'Tanggal', tampil: tgl },
  { kunci: 'sumber', judul: 'Sumber' },
  { kunci: 'pembeli', judul: 'Pembeli' },
  { kunci: 'keterangan', judul: 'Keterangan' },
  { kunci: 'nilai', judul: 'Nilai', kanan: true, tampil: rupiah },
];
const KOLOM_PENGELUARAN = [
  { kunci: 'tanggal', judul: 'Tanggal', tampil: tgl },
  { kunci: 'kategori', judul: 'Kategori' },
  { kunci: 'rincian', judul: 'Rincian' },
  { kunci: 'jumlahKg', judul: 'Jumlah', kanan: true, tampil: (v) => (v ? kg(v) : '-') },
  { kunci: 'keterangan', judul: 'Keterangan' },
  { kunci: 'nominal', judul: 'Nominal', kanan: true, tampil: rupiah },
];
const KOLOM_GRADE = [
  { kunci: 'grade', judul: 'Grade' },
  { kunci: 'butir', judul: 'Butir', kanan: true, tampil: (v) => formatAngka(v) },
  { kunci: 'kg', judul: 'Berat', kanan: true, tampil: kg },
  { kunci: 'gram', judul: 'Rata-rata/butir', kanan: true, tampil: (v) => `${formatAngka(v, 1)} g` },
];
const KOLOM_PANEN = [
  { kunci: 'tanggal', judul: 'Tanggal', tampil: tgl },
  { kunci: 'kandang', judul: 'Kandang' },
  { kunci: 'butir', judul: 'Butir', kanan: true, tampil: (v) => formatAngka(v) },
  { kunci: 'kgA', judul: 'A (Kg)', kanan: true, tampil: (v) => formatAngka(v, 1) },
  { kunci: 'kgB', judul: 'B (Kg)', kanan: true, tampil: (v) => formatAngka(v, 1) },
  { kunci: 'kgC', judul: 'C (Kg)', kanan: true, tampil: (v) => formatAngka(v, 1) },
  { kunci: 'kg', judul: 'Total', kanan: true, tampil: kg },
];
const KOLOM_KEMATIAN = [
  { kunci: 'tanggal', judul: 'Tanggal', tampil: tgl },
  { kunci: 'kandang', judul: 'Kandang' },
  { kunci: 'jumlah', judul: 'Jumlah', kanan: true, tampil: (v) => `${v} ekor` },
  { kunci: 'penyebab', judul: 'Penyebab' },
];
const KOLOM_STOK_TELUR = [
  { kunci: 'grade', judul: 'Grade' },
  { kunci: 'masuk', judul: 'Total panen', kanan: true, tampil: kg },
  { kunci: 'keluar', judul: 'Total order', kanan: true, tampil: kg },
  { kunci: 'antrean', judul: 'Di antrean', kanan: true, tampil: kg },
  { kunci: 'sisa', judul: 'Sisa', kanan: true, tampil: kg },
];
const STATUS_WARNA = { aman: 'hijau', menipis: 'oranye', habis: 'merah' };
const KOLOM_STOK_PAKAN = [
  { kunci: 'bahan', judul: 'Bahan' },
  { kunci: 'masuk', judul: 'Dibeli', kanan: true, tampil: kg },
  { kunci: 'terjual', judul: 'Terjual', kanan: true, tampil: kg },
  { kunci: 'dipakai', judul: 'Dipakai', kanan: true, tampil: kg },
  { kunci: 'sisa', judul: 'Sisa', kanan: true, tampil: kg },
  { kunci: 'rataPerHari', judul: 'Pakai/hari', kanan: true, tampil: kg },
  {
    kunci: 'hariBertahan',
    judul: 'Bertahan',
    kanan: true,
    tampil: (v) => (v === null ? '-' : `${formatAngka(v, 1)} hari`),
  },
  { kunci: 'status', judul: 'Status', tampil: (v) => <Lencana warna={STATUS_WARNA[v]}>{v}</Lencana> },
];
const KOLOM_PAKAN_HARIAN = [
  { kunci: 'tanggal', judul: 'Tanggal', tampil: tgl },
  { kunci: 'jagung', judul: 'Jagung', kanan: true, tampil: kg },
  { kunci: 'konsentrat', judul: 'Konsentrat', kanan: true, tampil: kg },
  { kunci: 'dedak', judul: 'Dedak', kanan: true, tampil: kg },
  { kunci: 'total', judul: 'Total', kanan: true, tampil: kg },
];
const KOLOM_ORDER = [
  { kunci: 'tanggal', judul: 'Tanggal', tampil: tgl },
  { kunci: 'pembeli', judul: 'Pembeli' },
  { kunci: 'grade', judul: 'Grade' },
  { kunci: 'beratKg', judul: 'Berat', kanan: true, tampil: kg },
  { kunci: 'hargaPerKg', judul: 'Harga/Kg', kanan: true, tampil: rupiah },
  { kunci: 'total', judul: 'Total', kanan: true, tampil: rupiah },
  {
    kunci: 'status',
    judul: 'Status',
    tampil: (v) => <Lencana warna={v === 'Antrean' ? 'oranye' : 'hijau'}>{v}</Lencana>,
  },
];
const KOLOM_LAINNYA = [
  { kunci: 'tanggal', judul: 'Tanggal', tampil: tgl },
  { kunci: 'pembeli', judul: 'Pembeli' },
  { kunci: 'barang', judul: 'Barang' },
  { kunci: 'total', judul: 'Total', kanan: true, tampil: rupiah },
];

/* ------------------------------- pembantu -------------------------------- */

function Bagian({ judul, children }) {
  return (
    <section className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
      <h4 className="mb-3 text-sm font-semibold text-gray-800">{judul}</h4>
      {children}
    </section>
  );
}

function Ringkasan({ item }) {
  return (
    <div className="grid grid-cols-2 gap-3">
      {item.map((i) => (
        <div key={i.label} className="rounded-xl border border-gray-100 bg-white px-4 py-3">
          <p className="text-[11px] text-gray-400">{i.label}</p>
          <p className={`text-base font-semibold ${i.merah ? 'text-[#B3402F]' : 'text-gray-900'}`}>{i.nilai}</p>
          {i.sub && <p className="text-[11px] text-gray-500">{i.sub}</p>}
        </div>
      ))}
    </div>
  );
}

const SERI_PRODUKSI = ['A', 'B', 'C'].map((g) => ({ key: g, label: `Grade ${g}`, warna: WARNA_GRADE[g] }));

/* ------------------------------- isi detail ------------------------------ */

function Keuangan({ d }) {
  const k = d.keuangan;
  const seriLaba = [{ key: 'laba', label: 'Laba', warna: k.laba < 0 ? WARNA.merah : WARNA.hijau, area: true }];
  return (
    <>
      <Ringkasan
        item={[
          {
            label: 'Pendapatan',
            nilai: rupiah(k.pendapatan),
            sub: `Telur ${formatRingkas(k.pendapatanTelur)} · Lainnya ${formatRingkas(k.pendapatanLainnya)}`,
          },
          { label: 'Pengeluaran', nilai: rupiah(k.pengeluaran) },
          { label: 'Laba bersih', nilai: rupiah(k.laba), merah: k.laba < 0 },
          { label: 'Margin laba', nilai: formatPersen(k.margin), sub: 'Laba dibagi pendapatan' },
        ]}
      />
      <Bagian judul="Tren laba">
        <GrafikGaris data={d.seriesKeuangan} seri={seriLaba} tinggi={220} formatTip={formatRingkas} />
      </Bagian>
      <Bagian judul="Rekap per periode">
        <TabelData kolom={KOLOM_KEUANGAN} baris={d.seriesKeuangan} namaFile="rekap-keuangan" />
      </Bagian>
    </>
  );
}

function Pendapatan({ d, data }) {
  const k = d.keuangan;
  const baris = barisPendapatan(data, d.periode.mulai, d.periode.akhir);
  return (
    <>
      <Bagian judul="Sumber pendapatan">
        <Donut
          data={[
            { label: 'Order telur', nilai: k.pendapatanTelur, warna: WARNA.hijau },
            { label: 'Penjualan lainnya', nilai: k.pendapatanLainnya, warna: WARNA.oranye },
          ]}
          tengahLabel="Total"
          tengahNilai={formatRingkas(k.pendapatan)}
          formatNilai={formatRingkas}
        />
      </Bagian>
      <Bagian judul={`Semua transaksi (${baris.length})`}>
        <TabelData kolom={KOLOM_PENDAPATAN} baris={baris} namaFile="pendapatan" />
      </Bagian>
    </>
  );
}

function Pengeluaran({ d, data, param }) {
  const [kategori, setKategori] = useState(param ?? null);
  const semua = barisPengeluaran(data, d.periode.mulai, d.periode.akhir);
  const baris = kategori ? semua.filter((b) => b.kategori === kategori) : semua;
  const total = baris.reduce((t, b) => t + b.nominal, 0);

  return (
    <>
      <Bagian judul="Komposisi per kategori">
        <Donut
          data={d.pengeluaranKategori}
          tengahLabel="Total"
          tengahNilai={formatRingkas(d.keuangan.pengeluaran)}
          formatNilai={formatRingkas}
        />
      </Bagian>
      <Bagian judul="Rincian pengeluaran">
        <div className="mb-3 flex flex-wrap gap-2">
          {[null, ...d.pengeluaranKategori.map((k) => k.label)].map((k) => (
            <button
              key={k ?? 'semua'}
              type="button"
              onClick={() => setKategori(k)}
              className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                kategori === k ? 'bg-[#3E7642] text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {k ?? 'Semua'}
            </button>
          ))}
        </div>
        <p className="mb-3 text-xs text-gray-500">
          {baris.length} transaksi · total <span className="font-semibold text-gray-800">{rupiah(total)}</span>
        </p>
        <TabelData key={kategori ?? 'semua'} kolom={KOLOM_PENGELUARAN} baris={baris} namaFile="pengeluaran" />
      </Bagian>
    </>
  );
}

function Produksi({ d, data }) {
  const p = d.produksi;
  const perGrade = Object.entries(p.perGrade).map(([grade, v]) => ({
    grade: `Grade ${grade}`,
    butir: v.butir,
    kg: v.kg,
    gram: v.butir > 0 ? (v.kg * 1000) / v.butir : 0,
  }));
  const baris = barisPanen(data, d.periode.mulai, d.periode.akhir);
  return (
    <>
      <Ringkasan
        item={[
          { label: 'Total telur', nilai: `${formatAngka(p.butir)} butir` },
          { label: 'Total berat', nilai: kg(p.kg) },
          { label: 'Jumlah panen', nilai: `${p.jumlahPanen}` },
          { label: 'Rata-rata per hari', nilai: kg(p.kg / Math.max(d.periode.hari, 1)) },
        ]}
      />
      <Bagian judul="Produksi per grade">
        <div className="mb-2">
          <Legenda item={SERI_PRODUKSI} />
        </div>
        <GrafikBatang data={d.seriesProduksi} seri={SERI_PRODUKSI} tinggi={220} formatTip={(v) => `${v} Kg`} />
      </Bagian>
      <Bagian judul="Ringkasan per grade">
        <TabelData kolom={KOLOM_GRADE} baris={perGrade} namaFile="produksi-per-grade" />
      </Bagian>
      <Bagian judul={`Riwayat panen (${baris.length})`}>
        <TabelData kolom={KOLOM_PANEN} baris={baris} namaFile="riwayat-panen" />
      </Bagian>
    </>
  );
}

function Populasi({ d, onPilihKandang }) {
  const t = d.populasi.total;
  return (
    <>
      <Ringkasan
        item={[
          { label: 'Populasi', nilai: `${formatAngka(t.populasi)} ekor`, sub: `Kapasitas ${formatAngka(t.kapasitas)}` },
          { label: 'Okupansi', nilai: formatPersen(t.okupansi) },
          { label: 'Mortalitas', nilai: formatPersen(t.mortalitas, 2), sub: `${t.matiPeriode} ekor mati` },
          { label: 'HDP', nilai: formatPersen(t.hdp), sub: 'Butir per ayam per hari' },
        ]}
      />
      <Bagian judul="Per kandang (klik baris untuk detail)">
        <TabelKandang populasi={d.populasi} onPilih={onPilihKandang} />
      </Bagian>
    </>
  );
}

function Kandang({ d, data, param }) {
  const b = d.populasi.baris.find((x) => x.id === param);
  if (!b) return <p className="text-sm text-gray-400">Kandang tidak ditemukan.</p>;
  const panen = barisPanen(data, d.periode.mulai, d.periode.akhir, b.id);
  const mati = barisKematian(data, d.periode.mulai, d.periode.akhir, b.id);
  return (
    <>
      <Ringkasan
        item={[
          { label: 'Populasi', nilai: `${formatAngka(b.populasi)} ekor`, sub: `Kapasitas ${formatAngka(b.kapasitas)}` },
          { label: 'Okupansi', nilai: formatPersen(b.okupansi) },
          { label: 'Mortalitas', nilai: formatPersen(b.mortalitas, 2), sub: `${b.matiPeriode} ekor mati` },
          { label: 'HDP', nilai: formatPersen(b.hdp), sub: `Produksi ${kg(b.produksiKg)}` },
        ]}
      />
      <Bagian judul={`Riwayat panen (${panen.length})`}>
        <TabelData kolom={KOLOM_PANEN} baris={panen} namaFile={`panen-${b.nama}`} />
      </Bagian>
      <Bagian judul={`Riwayat kematian (${mati.length})`}>
        <TabelData kolom={KOLOM_KEMATIAN} baris={mati} namaFile={`kematian-${b.nama}`} />
      </Bagian>
    </>
  );
}

function Kematian({ d, data }) {
  const baris = barisKematian(data, d.periode.mulai, d.periode.akhir);
  return (
    <>
      <Bagian judul="Penyebab kematian">
        <Donut
          data={d.kematianPenyebab}
          tengahLabel="Kematian"
          tengahNilai={`${d.populasi.total.matiPeriode} ekor`}
          formatNilai={(v) => `${v} ekor`}
        />
      </Bagian>
      <Bagian judul={`Semua catatan (${baris.length})`}>
        <TabelData kolom={KOLOM_KEMATIAN} baris={baris} namaFile="kematian" />
      </Bagian>
    </>
  );
}

function StokTelurDetail({ d }) {
  const baris = d.stokTelur.map((s) => ({ ...s, grade: `Grade ${s.grade}` }));
  return (
    <>
      <Bagian judul="Posisi stok saat ini">
        <StokTelur stok={d.stokTelur} />
      </Bagian>
      <Bagian judul="Rincian per grade">
        <TabelData kolom={KOLOM_STOK_TELUR} baris={baris} namaFile="stok-telur" />
        <p className="mt-3 text-xs text-gray-400">
          Stok = total panen dikurangi total order (order antrean ikut mengurangi stok). Dihitung dari seluruh data,
          tidak terpengaruh pilihan periode.
        </p>
      </Bagian>
    </>
  );
}

function StokPakanDetail({ d, data }) {
  const harian = barisPakanHarian(data, d.periode.mulai, d.periode.akhir);
  return (
    <>
      <Bagian judul="Posisi stok saat ini">
        <StokPakan stok={d.stokPakan} efisiensi={d.efisiensi} />
      </Bagian>
      <Bagian judul="Rincian per bahan">
        <TabelData kolom={KOLOM_STOK_PAKAN} baris={d.stokPakan} namaFile="stok-pakan" />
        <p className="mt-3 text-xs text-gray-400">
          Stok = pembelian (Pengeluaran kategori Pakan) dikurangi terjual (Penjualan Lainnya) dan dipakai (Pakan Harian).
        </p>
      </Bagian>
      <Bagian judul={`Pakan harian (${harian.length})`}>
        <TabelData kolom={KOLOM_PAKAN_HARIAN} baris={harian} namaFile="pakan-harian" />
      </Bagian>
    </>
  );
}

function Pemasaran({ d, data }) {
  const { mulai, akhir } = d.periode;
  const antrean = barisOrder(data, { status: 'antrean', mulai, akhir });
  const selesai = barisOrder(data, { status: 'selesai', mulai, akhir });
  return (
    <>
      <Bagian judul="Ringkasan">
        <PemasaranTelur data={d.pemasaran} />
      </Bagian>
      <Bagian judul={`Antrean (${antrean.length})`}>
        <TabelData kolom={KOLOM_ORDER} baris={antrean} namaFile="antrean-order" />
      </Bagian>
      <Bagian judul={`Order selesai (${selesai.length})`}>
        <TabelData kolom={KOLOM_ORDER} baris={selesai} namaFile="order-selesai" />
      </Bagian>
    </>
  );
}

function Pembeli({ d, data, param }) {
  const baris = barisOrder(data, { nama: param, mulai: d.periode.mulai, akhir: d.periode.akhir });
  const selesai = baris.filter((b) => b.status === 'Selesai');
  const nilai = selesai.reduce((t, b) => t + b.total, 0);
  const berat = selesai.reduce((t, b) => t + b.beratKg, 0);
  return (
    <>
      <Ringkasan
        item={[
          { label: 'Total pembelian', nilai: rupiah(nilai) },
          { label: 'Order selesai', nilai: `${selesai.length}`, sub: kg(berat) },
        ]}
      />
      <Bagian judul={`Semua order (${baris.length})`}>
        <TabelData kolom={KOLOM_ORDER} baris={baris} namaFile={`pembeli-${param}`} />
      </Bagian>
    </>
  );
}

function Lainnya({ d, data }) {
  const baris = barisPenjualanLainnya(data, d.periode.mulai, d.periode.akhir);
  return (
    <>
      <Bagian judul="Ringkasan">
        <PenjualanLainnya data={d.lainnya} />
      </Bagian>
      <Bagian judul={`Semua transaksi (${baris.length})`}>
        <TabelData kolom={KOLOM_LAINNYA} baris={baris} namaFile="penjualan-lainnya" />
      </Bagian>
    </>
  );
}

function Aktivitas({ data }) {
  return (
    <Bagian judul="60 aktivitas terakhir">
      <TabelAktivitas daftar={aktivitasTerbaru(data, 60)} />
    </Bagian>
  );
}

export default function IsiDetail({ tipe, param, d, data, onPilihKandang }) {
  switch (tipe) {
    case 'keuangan':
      return <Keuangan d={d} />;
    case 'pendapatan':
      return <Pendapatan d={d} data={data} />;
    case 'pengeluaran':
      return <Pengeluaran d={d} data={data} param={param} />;
    case 'produksi':
      return <Produksi d={d} data={data} />;
    case 'populasi':
      return <Populasi d={d} onPilihKandang={onPilihKandang} />;
    case 'kandang':
      return <Kandang d={d} data={data} param={param} />;
    case 'kematian':
      return <Kematian d={d} data={data} />;
    case 'stok_telur':
      return <StokTelurDetail d={d} />;
    case 'stok_pakan':
      return <StokPakanDetail d={d} data={data} />;
    case 'pemasaran':
      return <Pemasaran d={d} data={data} />;
    case 'pembeli':
      return <Pembeli d={d} data={data} param={param} />;
    case 'lainnya':
      return <Lainnya d={d} data={data} />;
    case 'aktivitas':
      return <Aktivitas data={data} />;
    default:
      return null;
  }
}