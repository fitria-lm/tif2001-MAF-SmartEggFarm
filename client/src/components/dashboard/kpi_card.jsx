import { Ikon } from './panel';
import { Sparkline } from './grafik';
import { WARNA, formatAngka } from '../../utils/dashboard';

// delta: perubahan dibanding periode sebelumnya (null = tidak ditampilkan)
// invers: true bila naik itu buruk (mis. pengeluaran)
// onKlik: bila diisi, kartu menjadi tombol (membuka panel detail)
export default function KpiCard({
  label,
  nilai,
  sublabel,
  delta = null,
  deltaSatuan = '%',
  invers = false,
  ikon,
  warna = WARNA.hijau,
  spark,
  onKlik,
}) {
  const ada = delta !== null && delta !== undefined && Number.isFinite(delta);
  const naik = ada && delta > 0.05;
  const turun = ada && delta < -0.05;
  const baik = invers ? turun : naik;
  const buruk = invers ? naik : turun;
  const warnaDelta = baik
    ? 'bg-[#3E7642]/10 text-[#3E7642]'
    : buruk
      ? 'bg-[#B3402F]/10 text-[#B3402F]'
      : 'bg-gray-100 text-gray-500';

  const Wadah = onKlik ? 'button' : 'div';
  const propsWadah = onKlik ? { type: 'button', onClick: onKlik } : {};

  return (
    <Wadah
      {...propsWadah}
      className={`flex w-full flex-col rounded-2xl border border-gray-100 bg-white p-4 text-left shadow-sm ${
        onKlik
          ? 'transition hover:border-[#ACC695] hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-[#3E7642]'
          : ''
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <p className="text-xs font-medium text-gray-500">{label}</p>
        <span
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg"
          style={{ backgroundColor: `${warna}1A`, color: warna }}
        >
          <Ikon nama={ikon} className="h-4 w-4" />
        </span>
      </div>

      <p className="mt-2 text-xl font-semibold text-gray-900 sm:text-2xl">{nilai}</p>

      <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
        {ada && (
          <span className={`inline-flex items-center rounded-full px-2 py-0.5 font-medium ${warnaDelta}`}>
            {naik ? '▲' : turun ? '▼' : '•'} {formatAngka(Math.abs(delta), 1)}
            {deltaSatuan}
          </span>
        )}
        {sublabel && <span className="text-gray-400">{sublabel}</span>}
      </div>

      {spark && (
        <div className="mt-3 w-full">
          <Sparkline nilai={spark} warna={warna} />
        </div>
      )}
    </Wadah>
  );
}