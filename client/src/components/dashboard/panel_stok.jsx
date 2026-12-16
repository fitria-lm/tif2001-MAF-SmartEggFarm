import { Lencana } from './panel';
import { BatangProgres } from './grafik';
import { WARNA, WARNA_GRADE, formatAngka, formatRingkas } from '../../utils/dashboard';

const WARNA_STATUS = { aman: 'hijau', menipis: 'oranye', habis: 'merah' };
const HEX_STATUS = { aman: WARNA.hijau, menipis: WARNA.oranye, habis: WARNA.merah };
const LABEL_STATUS = { aman: 'Aman', menipis: 'Menipis', habis: 'Habis' };

function Metrik({ label, nilai }) {
  return (
    <div className="rounded-xl bg-gray-50 px-3 py-2">
      <p className="text-[11px] text-gray-400">{label}</p>
      <p className="text-sm font-semibold text-gray-800">{nilai}</p>
    </div>
  );
}

// stok: hasil hitungStokTelur => [{ grade, masuk, keluar, antrean, sisa }]
export function StokTelur({ stok }) {
  const total = stok.reduce((t, s) => t + Math.max(s.sisa, 0), 0);

  return (
    <div className="space-y-4">
      {stok.map((s) => (
        <div key={s.grade}>
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span
                className="flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold text-white"
                style={{ backgroundColor: WARNA_GRADE[s.grade] }}
              >
                {s.grade}
              </span>
              <span className="text-sm font-medium text-gray-800">Grade {s.grade}</span>
            </div>
            <span className={`text-sm font-semibold ${s.sisa < 0 ? 'text-[#B3402F]' : 'text-gray-900'}`}>
              {formatAngka(s.sisa, 1)} Kg
            </span>
          </div>
          <div className="mt-2">
            <BatangProgres nilai={total > 0 ? (Math.max(s.sisa, 0) / total) * 100 : 0} warna={WARNA_GRADE[s.grade]} />
          </div>
          <p className="mt-1 text-xs text-gray-400">
            {total > 0 ? Math.round((Math.max(s.sisa, 0) / total) * 100) : 0}% dari total stok
            {s.antrean > 0 && ` · ${formatAngka(s.antrean, 1)} Kg sudah dipesan (antrean)`}
          </p>
        </div>
      ))}
      <div className="flex items-center justify-between border-t border-gray-100 pt-3 text-sm">
        <span className="text-gray-500">Total stok telur</span>
        <span className="font-semibold text-gray-900">{formatAngka(total, 1)} Kg</span>
      </div>
    </div>
  );
}

// stok: hasil hitungStokPakan, efisiensi: hasil hitungEfisiensi
export function StokPakan({ stok, efisiensi }) {
  return (
    <div className="space-y-4">
      {stok.map((s) => (
        <div key={s.bahan}>
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium text-gray-800">{s.bahan}</span>
              <Lencana warna={WARNA_STATUS[s.status]}>{LABEL_STATUS[s.status]}</Lencana>
            </div>
            <span className="text-sm font-semibold text-gray-900">{formatAngka(Math.max(s.sisa, 0), 1)} Kg</span>
          </div>
          <div className="mt-2">
            <BatangProgres
              nilai={s.hariBertahan === null ? 100 : (Math.max(s.hariBertahan, 0) / 7) * 100}
              warna={HEX_STATUS[s.status]}
            />
          </div>
          <p className="mt-1 text-xs text-gray-400">
            {s.hariBertahan === null ? 'Belum ada pemakaian' : `±${formatAngka(s.hariBertahan, 1)} hari`}
            {' · '}pakai rata-rata {formatAngka(s.rataPerHari, 1)} Kg/hari
          </p>
        </div>
      ))}

      <div className="grid grid-cols-3 gap-2 border-t border-gray-100 pt-3">
        <Metrik label="FCR" nilai={formatAngka(efisiensi.fcr, 2)} />
        <Metrik label="Biaya pakan/Kg telur" nilai={formatRingkas(efisiensi.biayaPerKg)} />
        <Metrik label="Pakan dipakai" nilai={`${formatAngka(efisiensi.pakaiKg)} Kg`} />
      </div>
    </div>
  );
}