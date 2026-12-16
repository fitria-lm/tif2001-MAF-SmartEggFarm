import { useEffect, useRef } from 'react';

// Laci detail dari kanan. onTutup harus stabil (useCallback di halaman).
export default function PanelDetail({ buka, judul, subjudul, onTutup, children }) {
  const tombolTutup = useRef(null);

  useEffect(() => {
    if (!buka) return undefined;
    const tekan = (e) => {
      if (e.key === 'Escape') onTutup();
    };
    document.addEventListener('keydown', tekan);
    const lama = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    tombolTutup.current?.focus();
    return () => {
      document.removeEventListener('keydown', tekan);
      document.body.style.overflow = lama;
    };
  }, [buka, onTutup]);

  if (!buka) return null;

  return (
    <div className="fixed inset-0 z-[60] flex justify-end" role="dialog" aria-modal="true" aria-label={judul}>
      <button type="button" aria-label="Tutup detail" onClick={onTutup} className="absolute inset-0 bg-black/40" />
      <aside className="relative flex h-full w-full max-w-2xl flex-col bg-gray-50 shadow-2xl">
        <header className="flex items-start justify-between gap-3 border-b border-gray-100 bg-white px-5 py-4">
          <div className="min-w-0">
            <h2 className="truncate text-base font-semibold text-gray-900">{judul}</h2>
            {subjudul && <p className="text-xs text-gray-400">{subjudul}</p>}
          </div>
          <button
            ref={tombolTutup}
            type="button"
            onClick={onTutup}
            aria-label="Tutup"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-gray-500 hover:bg-gray-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#3E7642]"
          >
            ✕
          </button>
        </header>
        <div className="flex-1 space-y-4 overflow-y-auto p-5">{children}</div>
      </aside>
    </div>
  );
}