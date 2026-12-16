import { useCallback, useMemo, useState } from 'react';
import useDashboardData from '../hooks/use_dashboard_data';
import {
  WARNA,
  WARNA_GRADE,
  formatAngka,
  formatPersen,
  formatRingkas,
  formatTanggalPanjang,
  susunDashboard,
} from '../utils/dashboard';
import { JUDUL_DETAIL } from '../utils/dashboard_detail';
import { Panel } from '../components/dashboard/panel';
import KpiCard from '../components/dashboard/kpi_card';
import { Donut, GrafikBatang, GrafikGaris, Legenda } from '../components/dashboard/grafik';
import PanelPeringatan from '../components/dashboard/panel_peringatan';
import TabelKandang from '../components/dashboard/tabel_kandang';
import { StokPakan, StokTelur } from '../components/dashboard/panel_stok';
import { PemasaranTelur, PenjualanLainnya, TopPembeli } from '../components/dashboard/panel_pemasaran';
import TabelAktivitas from '../components/dashboard/tabel_aktivitas';
import FilterPeriode from '../components/dashboard/filter_periode';
import PanelDetail from '../components/dashboard/panel_detail';
import IsiDetail from '../components/dashboard/isi_detail';

const SERI_KEUANGAN = [
  { key: 'pendapatan', label: 'Pendapatan', warna: WARNA.hijau, area: true },
  { key: 'pengeluaran', label: 'Pengeluaran', warna: WARNA.oranye },
];
const SERI_PRODUKSI = ['A', 'B', 'C'].map((g) => ({ key: g, label: `Grade ${g}`, warna: WARNA_GRADE[g] }));

export default function Dashboard() {
  const { data, hariIni, sumber } = useDashboardData();
  const [periode, setPeriode] = useState('30');
  const [detail, setDetail] = useState(null);

  const d = useMemo(() => susunDashboard(data, periode, hariIni), [data, periode, hariIni]);
  const buka = useCallback((tipe, param = null) => setDetail({ tipe, param }), []);
  const tutup = useCallback(() => setDetail(null), []);

  const lbl = d.periode.label.charAt(0).toUpperCase() + d.periode.label.slice(1);
  const k = d.keuangan;
  const pop = d.populasi.total;

  let subjudulDetail = `Periode: ${d.periode.label}`;
  if (detail?.tipe === 'kandang') subjudulDetail = d.populasi.baris.find((b) => b.id === detail.param)?.nama ?? '';
  else if (detail?.tipe === 'pembeli') subjudulDetail = detail.param;
  else if (detail?.tipe === 'stok_telur' || detail?.tipe === 'stok_pakan') subjudulDetail = 'Posisi saat ini';

  return (
    <div className="space-y-4 p-4">
      {/* Banner + pilihan periode */}
      <div className="flex flex-col gap-4 rounded-2xl bg-gradient-to-r from-[#3E7642] to-[#5B8F5F] p-5 text-white sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs text-white/70">{formatTanggalPanjang(hariIni)}</p>
          <h1 className="text-xl font-semibold sm:text-2xl">Halo!</h1>
          <p className="text-sm text-white/80">Ringkasan Aryo Putra Farm · {d.periode.label}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {sumber === 'contoh' && (
            <span className="rounded-full bg-white/20 px-2.5 py-1 text-xs font-medium">Data contoh</span>
          )}
          <FilterPeriode nilai={periode} onUbah={setPeriode} />
        </div>
      </div>

      <PanelPeringatan daftar={d.peringatan} />

      {/* KPI keuangan */}
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <KpiCard
          label="Pendapatan"
          nilai={formatRingkas(k.pendapatan)}
          delta={d.delta.pendapatan}
          ikon="uang"
          spark={d.seriesKeuangan.map((s) => s.pendapatan)}
          onKlik={() => buka('pendapatan')}
        />
        <KpiCard
          label="Pengeluaran"
          nilai={formatRingkas(k.pengeluaran)}
          delta={d.delta.pengeluaran}
          invers
          ikon="keranjang"
          warna={WARNA.oranye}
          spark={d.seriesKeuangan.map((s) => s.pengeluaran)}
          onKlik={() => buka('pengeluaran')}
        />
        <KpiCard
          label="Laba Bersih"
          nilai={formatRingkas(k.laba)}
          delta={d.delta.laba}
          ikon="tren"
          warna={k.laba < 0 ? WARNA.merah : WARNA.hijau}
          spark={d.seriesKeuangan.map((s) => s.laba)}
          onKlik={() => buka('keuangan')}
        />
        <KpiCard
          label="Margin Laba"
          nilai={formatPersen(k.margin)}
          delta={d.delta.margin}
          deltaSatuan=" poin"
          ikon="aktivitas"
          warna={WARNA.oranye}
          sublabel={`Pakan ${formatPersen(d.efisiensi.porsiPakan, 0)} dari pengeluaran`}
          onKlik={() => buka('keuangan')}
        />
      </div>

      {/* KPI operasional */}
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <KpiCard
          label="Produksi Telur"
          nilai={`${formatAngka(d.produksi.kg, 1)} Kg`}
          delta={d.delta.produksi}
          ikon="telur"
          sublabel={`${formatAngka(d.produksi.butir)} butir`}
          spark={d.seriesProduksi.map((s) => s.A + s.B + s.C)}
          onKlik={() => buka('produksi')}
        />
        <KpiCard
          label="HDP"
          nilai={formatPersen(pop.hdp)}
          delta={d.delta.hdp}
          deltaSatuan=" poin"
          ikon="aktivitas"
          sublabel="butir/ayam/hari"
          onKlik={() => buka('populasi')}
        />
        <KpiCard
          label="Populasi Ayam"
          nilai={`${formatAngka(pop.populasi)} ekor`}
          ikon="ayam"
          warna={WARNA.oranye}
          sublabel={`Okupansi ${formatPersen(pop.okupansi, 0)} · mortalitas ${formatPersen(pop.mortalitas, 2)}`}
          onKlik={() => buka('populasi')}
        />
        <KpiCard
          label="Stok Telur"
          nilai={`${formatAngka(d.stokTelurTotal)} Kg`}
          ikon="kandang"
          sublabel={d.stokTelur.map((s) => `${s.grade} ${formatAngka(s.sisa)}`).join(' · ')}
          onKlik={() => buka('stok_telur')}
        />
      </div>

      {/* Keuangan */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <Panel
          judul="Pendapatan vs Pengeluaran"
          subjudul={lbl}
          aksi={<Legenda item={SERI_KEUANGAN} />}
          onBuka={() => buka('keuangan')}
          className="xl:col-span-2"
        >
          <GrafikGaris data={d.seriesKeuangan} seri={SERI_KEUANGAN} />
        </Panel>
        <Panel judul="Komposisi Pengeluaran" subjudul={lbl} onBuka={() => buka('pengeluaran')}>
          <Donut
            data={d.pengeluaranKategori}
            tengahLabel="Total"
            tengahNilai={formatRingkas(k.pengeluaran)}
            formatNilai={formatRingkas}
          />
        </Panel>
      </div>

      {/* Produksi + stok telur */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <Panel
          judul="Produksi Telur per Grade"
          subjudul={`${lbl} · Kg`}
          aksi={<Legenda item={SERI_PRODUKSI} />}
          onBuka={() => buka('produksi')}
          className="xl:col-span-2"
        >
          <GrafikBatang data={d.seriesProduksi} seri={SERI_PRODUKSI} formatTip={(v) => `${v} Kg`} />
        </Panel>
        <Panel judul="Stok Telur" subjudul="Panen dikurangi order" onBuka={() => buka('stok_telur')}>
          <StokTelur stok={d.stokTelur} />
        </Panel>
      </div>

      {/* Kandang */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <Panel
          judul="Performa Kandang"
          subjudul="Klik baris untuk melihat detail kandang"
          onBuka={() => buka('populasi')}
          className="xl:col-span-2"
        >
          <TabelKandang populasi={d.populasi} onPilih={(id) => buka('kandang', id)} />
        </Panel>
        <Panel judul="Penyebab Kematian" subjudul={lbl} onBuka={() => buka('kematian')}>
          <Donut
            data={d.kematianPenyebab}
            tengahLabel="Kematian"
            tengahNilai={`${pop.matiPeriode} ekor`}
            formatNilai={(v) => `${v} ekor`}
          />
        </Panel>
      </div>

      {/* Pakan, pemasaran, penjualan lainnya */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <Panel judul="Stok Pakan" subjudul="Pembelian dikurangi penjualan dan pemakaian" onBuka={() => buka('stok_pakan')}>
          <StokPakan stok={d.stokPakan} efisiensi={d.efisiensi} />
        </Panel>
        <Panel judul="Pemasaran Telur" subjudul={lbl} onBuka={() => buka('pemasaran')}>
          <PemasaranTelur data={d.pemasaran} />
        </Panel>
        <Panel judul="Penjualan Lainnya" subjudul={lbl} onBuka={() => buka('lainnya')}>
          <PenjualanLainnya data={d.lainnya} />
        </Panel>
      </div>

      {/* Aktivitas + pembeli */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <Panel
          judul="Aktivitas Terbaru"
          subjudul="Panen, penjualan, pengeluaran, kematian"
          onBuka={() => buka('aktivitas')}
          className="xl:col-span-2"
        >
          <TabelAktivitas daftar={d.aktivitas} />
        </Panel>
        <Panel judul="Pembeli Teratas" subjudul="Klik nama untuk riwayat order" onBuka={() => buka('pemasaran')}>
          <TopPembeli daftar={d.pemasaran.topPembeli} onPilih={(nama) => buka('pembeli', nama)} />
        </Panel>
      </div>

      {/* Laci detail */}
      <PanelDetail
        buka={detail !== null}
        judul={detail ? JUDUL_DETAIL[detail.tipe] : ''}
        subjudul={subjudulDetail}
        onTutup={tutup}
      >
        {detail && (
          <IsiDetail
            key={`${detail.tipe}-${detail.param}`}
            tipe={detail.tipe}
            param={detail.param}
            d={d}
            data={data}
            onPilihKandang={(id) => buka('kandang', id)}
          />
        )}
      </PanelDetail>
    </div>
  );
}