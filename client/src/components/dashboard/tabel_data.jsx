import { useMemo, useState } from 'react';

function unduhCsv(namaFile, kolom, baris) {
  const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const isi = [
    kolom.map((k) => esc(k.judul)).join(','),
    ...baris.map((b) => kolom.map((k) => esc(b[k.kunci])).join(',')),
  ].join('\n');
  const blob = new Blob([`\ufeff${isi}`], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${namaFile}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

// kolom: [{ kunci, judul, kanan?, tampil?: (nilai, baris) => node }]
export default function TabelData({ kolom, baris, namaFile = 'data', batas = 25 }) {
  const [urut, setUrut] = useState(null);
  const [tampil, setTampil] = useState(batas);

  const terurut = useMemo(() => {
    if (!urut) return baris;
    const arah = urut.arah === 'naik' ? 1 : -1;
    return [...baris].sort((a, b) => {
      const x = a[urut.kunci];
      const y = b[urut.kunci];
      if (x === y) return 0;
      if (x === null || x === undefined) return 1;
      if (y === null || y === undefined) return -1;
      const banding =
        typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y), 'id');
      return banding * arah;
    });
  }, [baris, urut]);

  const ubahUrut = (kunci) =>
    setUrut((u) =>
      u && u.kunci === kunci ? { kunci, arah: u.arah === 'naik' ? 'turun' : 'naik' } : { kunci, arah: 'turun' },
    );

  if (baris.length === 0) {
    return <p className="py-6 text-center text-sm text-gray-400">Tidak ada data pada periode ini.</p>;
  }

  return (
    <div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[480px] text-left text-sm">
          <thead>
            <tr className="border-b border-gray-100 text-xs text-gray-400">
              {kolom.map((k) => (
                <th key={k.kunci} className={`pb-2 font-medium ${k.kanan ? 'text-right' : ''}`}>
                  <button type="button" onClick={() => ubahUrut(k.kunci)} className="hover:text-gray-700">
                    {k.judul}
                    {urut?.kunci === k.kunci && (urut.arah === 'naik' ? ' ▲' : ' ▼')}
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {terurut.slice(0, tampil).map((b, i) => (
              <tr key={i} className="border-b border-gray-50">
                {kolom.map((k) => (
                  <td key={k.kunci} className={`py-2 pr-3 text-gray-700 ${k.kanan ? 'text-right' : ''}`}>
                    {k.tampil ? k.tampil(b[k.kunci], b) : b[k.kunci]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-gray-400">
        <span>
          Menampilkan {Math.min(tampil, baris.length)} dari {baris.length} baris
        </span>
        <span className="flex items-center gap-3">
          {tampil < baris.length && (
            <button
              type="button"
              onClick={() => setTampil((t) => t + batas)}
              className="font-medium text-[#3E7642] hover:underline"
            >
              Tampilkan lebih banyak
            </button>
          )}
          <button
            type="button"
            onClick={() => unduhCsv(namaFile, kolom, terurut)}
            className="font-medium text-[#3E7642] hover:underline"
          >
            Unduh CSV
          </button>
        </span>
      </div>
    </div>
  );
}