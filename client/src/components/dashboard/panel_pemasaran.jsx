import { BatangProgres } from './grafik';
import { WARNA, WARNA_GRADE, formatAngka, formatRingkas } from '../../utils/dashboard';

function Tile({ label, nilai, sub, peringatan = false }) {
  return (
    <div className={`rounded-xl px-3 py-2 ${peringatan ? 'bg-[#CD7E23]/10' : 'bg-gray-50'}`}>
      <p className="text-[11px] text-gray-400">{label}</p>
      <p className="text-sm font-semibold text-gray-900">{nilai}</p>
      {sub && <p className="text-[11px] text-gray-500">{sub}</p>}
    </div>
  );
}

// data: hasil ringkasPemasaran
export function PemasaranTelur({ data }) {
  const totalNilai = data.perGrade.reduce((t, g) => t + g.nilai, 0);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-2">
        <Tile
          label="Antrean"
          nilai={`${data.antreanJumlah} order`}
          sub={data.antreanJumlah > 0 ? `${formatAngka(data.antreanKg, 1)} Kg · ${data.hariTunggu} hari` : 'kosong'}
          peringatan={data.antreanJumlah >= 5}
        />
        <Tile label="Selesai" nilai={`${data.selesaiJumlah} order`} sub={`${formatAngka(data.selesaiKg, 1)} Kg`} />
        <Tile label="Rata-rata/order" nilai={formatRingkas(data.rataNilaiOrder)} />
      </div>

      <div className="space-y-3">
        {data.perGrade.map((g) => (
          <div key={g.grade}>
            <div className="flex items-center justify-between text-sm">
              <span className="flex items-center gap-2 text-gray-700">
                <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: WARNA_GRADE[g.grade] }} />
                Grade {g.grade}
              </span>
              <span className="font-semibold text-gray-900">{formatRingkas(g.nilai)}</span>
            </div>
            <div className="mt-1.5">
              <BatangProgres nilai={totalNilai > 0 ? (g.nilai / totalNilai) * 100 : 0} warna={WARNA_GRADE[g.grade]} />
            </div>
            <p className="mt-1 text-xs text-gray-400">
              {formatAngka(g.kg, 1)} Kg · rata-rata {formatRingkas(g.hargaRata)}/Kg
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

// data: hasil ringkasPenjualanLainnya
export function PenjualanLainnya({ data }) {
  const maks = data.perBarang.reduce((m, b) => Math.max(m, b.nilai), 0);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-2">
        <Tile label="Total penjualan" nilai={formatRingkas(data.total)} />
        <Tile label="Transaksi" nilai={`${data.jumlahTransaksi}`} />
      </div>
      <div className="space-y-3">
        {data.perBarang.map((b) => (
          <div key={b.jenis}>
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-700">{b.jenis}</span>
              <span className="font-semibold text-gray-900">{formatRingkas(b.nilai)}</span>
            </div>
            <div className="mt-1.5">
              <BatangProgres nilai={maks > 0 ? (b.nilai / maks) * 100 : 0} warna={WARNA.oranye} />
            </div>
            <p className="mt-1 text-xs text-gray-400">{formatAngka(b.kg, 1)} Kg</p>
          </div>
        ))}
        {data.perBarang.length === 0 && <p className="text-sm text-gray-400">Belum ada penjualan pada periode ini.</p>}
      </div>
    </div>
  );
}

// daftar: topPembeli dari ringkasPemasaran => [{ nama, nilai, kg, order }]
export function TopPembeli({ daftar, onPilih }) {
  const maks = daftar.length ? daftar[0].nilai : 0;

  return (
    <ol className="space-y-3">
      {daftar.map((p, i) => (
        <li
          key={p.nama}
          onClick={() => onPilih?.(p.nama)}
          className={onPilih ? 'cursor-pointer rounded-lg hover:bg-gray-50' : ''}
        >
          <div className="flex items-center justify-between gap-3 text-sm">
            <span className="flex min-w-0 items-center gap-2">
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#3E7642]/10 text-[11px] font-semibold text-[#3E7642]">
                {i + 1}
              </span>
              <span className="truncate text-gray-800">{p.nama}</span>
            </span>
            <span className="shrink-0 font-semibold text-gray-900">{formatRingkas(p.nilai)}</span>
          </div>
          <div className="mt-1.5 pl-7">
            <BatangProgres nilai={maks > 0 ? (p.nilai / maks) * 100 : 0} warna={WARNA.hijauMuda} />
            <p className="mt-1 text-xs text-gray-400">
              {p.order} order · {formatAngka(p.kg, 1)} Kg
            </p>
          </div>
        </li>
      ))}
      {daftar.length === 0 && <li className="text-sm text-gray-400">Belum ada order selesai pada periode ini.</li>}
    </ol>
  );
}