// Kerangka kartu + lencana + ikon kecil yang dipakai semua bagian Dashboard.

export function Panel({ judul, subjudul, aksi, onBuka, className = '', children }) {
  return (
    <section className={`rounded-2xl border border-gray-100 bg-white shadow-sm ${className}`}>
      <header className="flex flex-wrap items-start justify-between gap-2 px-5 pt-4">
        <div>
          <h3 className="text-sm font-semibold text-gray-800">{judul}</h3>
          {subjudul && <p className="text-xs text-gray-400">{subjudul}</p>}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {aksi}
          {onBuka && (
            <button
              type="button"
              onClick={onBuka}
              className="rounded-lg px-2 py-1 text-xs font-medium text-[#3E7642] hover:bg-[#3E7642]/10"
            >
              Detail ›
            </button>
          )}
        </div>
      </header>
      <div className="p-5 pt-3">{children}</div>
    </section>
  );
}
const WARNA_LENCANA = {
  hijau: 'bg-[#3E7642]/10 text-[#3E7642]',
  oranye: 'bg-[#CD7E23]/10 text-[#CD7E23]',
  merah: 'bg-[#B3402F]/10 text-[#B3402F]',
  abu: 'bg-gray-100 text-gray-500',
};

export function Lencana({ warna = 'abu', children }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${WARNA_LENCANA[warna] ?? WARNA_LENCANA.abu}`}
    >
      {children}
    </span>
  );
}

const IKON = {
  uang: [
    'M4 6h16a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z',
    'M12 10a2 2 0 1 0 0 4a2 2 0 1 0 0-4',
  ],
  tren: ['M22 7 13.5 15.5 8.5 10.5 2 17', 'M16 7h6v6'],
  telur: ['M12 2C8 2 5 9 5 14a7 7 0 0 0 14 0c0-5-3-12-7-12z'],
  aktivitas: ['M22 12h-4l-3 9L9 3l-3 9H2'],
  ayam: [
    'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2',
    'M9 3a4 4 0 1 0 0 8a4 4 0 1 0 0-8',
    'M22 21v-2a4 4 0 0 0-3-3.87',
    'M16 3.13a4 4 0 0 1 0 7.75',
  ],
  pakan: [
    'm7.5 4.27 9 5.15',
    'M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z',
    'm3.3 7 8.7 5 8.7-5',
    'M12 22V12',
  ],
  keranjang: ['M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z', 'M3 6h18', 'M16 10a4 4 0 0 1-8 0'],
  kandang: ['m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z', 'M9 22V12h6v10'],
  peringatan: ['m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3', 'M12 9v4', 'M12 17h.01'],
  jam: ['M12 2a10 10 0 1 0 0 20a10 10 0 1 0 0-20', 'M12 6v6l4 2'],
};

export function Ikon({ nama, className = 'h-5 w-5' }) {
  const path = IKON[nama] ?? IKON.aktivitas;
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {path.map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}