import { Ikon } from './panel';
import { WARNA, formatRingkas, formatTanggalPendek } from '../../utils/dashboard';

const TAMPIL = {
  panen: { ikon: 'telur', warna: WARNA.hijau },
  penjualan: { ikon: 'keranjang', warna: WARNA.hijau },
  pengeluaran: { ikon: 'uang', warna: WARNA.oranye },
  kematian: { ikon: 'ayam', warna: WARNA.merah },
};

// daftar: hasil aktivitasTerbaru => [{ tanggal, jenis, kategori, judul, detail, nilai }]
export default function TabelAktivitas({ daftar }) {
  return (
    <ul className="divide-y divide-gray-50">
      {daftar.map((a, i) => {
        const t = TAMPIL[a.kategori] ?? TAMPIL.panen;
        return (
          <li key={`${a.tanggal}-${a.jenis}-${i}`} className="flex items-center gap-3 py-2.5">
            <span
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl"
              style={{ backgroundColor: `${t.warna}1A`, color: t.warna }}
            >
              <Ikon nama={t.ikon} className="h-4 w-4" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-gray-800">{a.judul}</p>
              <p className="truncate text-xs text-gray-400">
                {a.jenis} · {a.detail}
              </p>
            </div>
            <div className="shrink-0 text-right">
              {a.nilai !== null && (
                <p className={`text-sm font-semibold ${a.nilai < 0 ? 'text-[#B3402F]' : 'text-[#3E7642]'}`}>
                  {a.nilai > 0 ? '+' : ''}
                  {formatRingkas(a.nilai)}
                </p>
              )}
              <p className="text-[11px] text-gray-400">{formatTanggalPendek(a.tanggal)}</p>
            </div>
          </li>
        );
      })}
      {daftar.length === 0 && <li className="py-4 text-sm text-gray-400">Belum ada aktivitas.</li>}
    </ul>
  );
}