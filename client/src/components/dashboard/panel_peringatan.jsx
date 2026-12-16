import { useState } from 'react';
import { Ikon } from './panel';

const GAYA = {
  bahaya: { kotak: 'border-[#B3402F]/30 bg-[#B3402F]/5', teks: 'text-[#B3402F]' },
  peringatan: { kotak: 'border-[#CD7E23]/30 bg-[#CD7E23]/5', teks: 'text-[#CD7E23]' },
  info: { kotak: 'border-[#3E7642]/30 bg-[#3E7642]/5', teks: 'text-[#3E7642]' },
};

// daftar: [{ level: 'bahaya' | 'peringatan' | 'info', judul, detail }]
export default function PanelPeringatan({ daftar }) {
  const [semua, setSemua] = useState(false);

  if (daftar.length === 0) {
    return (
      <div className="flex items-center gap-3 rounded-2xl border border-[#3E7642]/20 bg-[#3E7642]/5 px-4 py-3 text-sm text-[#3E7642]">
        <Ikon nama="aktivitas" className="h-4 w-4" />
        Semua indikator dalam kondisi normal.
      </div>
    );
  }

  const tampil = semua ? daftar : daftar.slice(0, 3);

  return (
    <div className="space-y-2">
      {tampil.map((p) => {
        const gaya = GAYA[p.level] ?? GAYA.info;
        return (
          <div key={p.judul} className={`flex items-start gap-3 rounded-2xl border px-4 py-3 ${gaya.kotak}`}>
            <Ikon nama="peringatan" className={`mt-0.5 h-4 w-4 shrink-0 ${gaya.teks}`} />
            <div className="min-w-0 text-sm">
              <p className={`font-semibold ${gaya.teks}`}>{p.judul}</p>
              <p className="text-xs text-gray-600">{p.detail}</p>
            </div>
          </div>
        );
      })}
      {daftar.length > 3 && (
        <button
          type="button"
          onClick={() => setSemua((s) => !s)}
          className="text-xs font-medium text-[#3E7642] hover:underline"
        >
          {semua ? 'Tampilkan lebih sedikit' : `Lihat ${daftar.length - 3} peringatan lainnya`}
        </button>
      )}
    </div>
  );
}