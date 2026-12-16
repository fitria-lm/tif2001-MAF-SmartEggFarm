import { Lencana } from './panel';
import { BatangProgres } from './grafik';
import { WARNA, formatAngka, formatPersen } from '../../utils/dashboard';

const warnaHdp = (v) => (v >= 80 ? 'hijau' : v >= 60 ? 'oranye' : 'merah');

// populasi: hasil hitungPopulasi => { baris, total }
export default function TabelKandang({ populasi, onPilih }) {
  const { baris, total } = populasi;

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[640px] text-left text-sm">
        <thead>
          <tr className="border-b border-gray-100 text-xs text-gray-400">
            <th className="pb-2 font-medium">Kandang</th>
            <th className="pb-2 font-medium">Populasi</th>
            <th className="pb-2 text-right font-medium">Mati</th>
            <th className="pb-2 text-right font-medium">Mortalitas</th>
            <th className="pb-2 text-right font-medium">Produksi</th>
            <th className="pb-2 text-right font-medium">HDP</th>
          </tr>
        </thead>
        <tbody>
          {baris.map((b) => (
                        <tr
              key={b.id}
              onClick={() => onPilih?.(b.id)}
              onKeyDown={(e) => e.key === 'Enter' && onPilih?.(b.id)}
              tabIndex={onPilih ? 0 : undefined}
              className={`border-b border-gray-50 ${onPilih ? 'cursor-pointer hover:bg-gray-50' : ''}`}
            >
              <td className="py-3 font-medium text-gray-800">{b.nama}</td>
              <td className="py-3">
                <p className="text-gray-800">
                  {formatAngka(b.populasi)}
                  <span className="text-gray-400"> / {formatAngka(b.kapasitas)}</span>
                </p>
                <div className="mt-1 w-32">
                  <BatangProgres nilai={b.okupansi} warna={WARNA.hijau} />
                </div>
              </td>
              <td className="py-3 text-right text-gray-700">{formatAngka(b.matiPeriode)}</td>
              <td className={`py-3 text-right ${b.mortalitas > 1 ? 'text-[#B3402F]' : 'text-gray-700'}`}>
                {formatPersen(b.mortalitas, 2)}
              </td>
              <td className="py-3 text-right text-gray-700">{formatAngka(b.produksiKg, 1)} Kg</td>
              <td className="py-3 text-right">
                <Lencana warna={warnaHdp(b.hdp)}>{formatPersen(b.hdp)}</Lencana>
              </td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr className="text-sm font-semibold text-gray-900">
            <td className="pt-3">Total</td>
            <td className="pt-3">
              {formatAngka(total.populasi)}
              <span className="font-normal text-gray-400"> / {formatAngka(total.kapasitas)}</span>
            </td>
            <td className="pt-3 text-right">{formatAngka(total.matiPeriode)}</td>
            <td className="pt-3 text-right">{formatPersen(total.mortalitas, 2)}</td>
            <td className="pt-3 text-right">{formatAngka(total.produksiKg, 1)} Kg</td>
            <td className="pt-3 text-right">
              <Lencana warna={warnaHdp(total.hdp)}>{formatPersen(total.hdp)}</Lencana>
            </td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
}