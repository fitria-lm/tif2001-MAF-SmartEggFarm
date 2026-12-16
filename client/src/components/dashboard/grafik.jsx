// Grafik SVG buatan sendiri (tanpa library tambahan): garis/area, batang bertumpuk,
// donut, cincin persen, sparkline, batang progres, dan legenda.
import { useEffect, useId, useRef, useState } from 'react';
import { WARNA, formatKompak } from '../../utils/dashboard';

/* ------------------------------ helper ------------------------------ */

function useLebar() {
  const ref = useRef(null);
  const [lebar, setLebar] = useState(600);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver(([e]) => setLebar(Math.max(Math.round(e.contentRect.width), 200)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, lebar];
}

function skala(nilai, n = 4) {
  const lo = Math.min(0, ...nilai);
  let hi = Math.max(0, ...nilai);
  if (hi === lo) hi = lo + 1;
  const kasar = (hi - lo) / n;
  const pangkat = 10 ** Math.floor(Math.log10(kasar));
  const f = kasar / pangkat;
  const langkah = (f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10) * pangkat;
  const min = Math.floor(lo / langkah) * langkah;
  const max = Math.ceil(hi / langkah) * langkah;
  const jumlah = Math.round((max - min) / langkah);
  const ticks = Array.from({ length: jumlah + 1 }, (_, i) => min + i * langkah);
  return { min, max, ticks };
}

function KotakTip({ judul, baris, x, lebar }) {
  const kiri = x > lebar / 2;
  const gaya = kiri ? { right: lebar - x + 12 } : { left: x + 12 };
  return (
    <div
      className="pointer-events-none absolute top-2 z-10 min-w-[140px] rounded-lg border border-gray-100 bg-white px-3 py-2 text-xs shadow-lg"
      style={gaya}
    >
      <p className="mb-1 font-semibold text-gray-800">{judul}</p>
      {baris.map((b) => (
        <p key={b.label} className="flex items-center justify-between gap-4 text-gray-600">
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full" style={{ backgroundColor: b.warna }} />
            {b.label}
          </span>
          <span className="font-medium text-gray-900">{b.nilai}</span>
        </p>
      ))}
    </div>
  );
}

const posisiX = (e) => {
  const kotak = e.currentTarget.getBoundingClientRect();
  return (e.touches ? e.touches[0].clientX : e.clientX) - kotak.left;
};

/* ------------------------------ legenda ------------------------------ */

export function Legenda({ item }) {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-500">
      {item.map((i) => (
        <span key={i.label} className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: i.warna }} />
          {i.label}
        </span>
      ))}
    </div>
  );
}

/* ----------------------------- grafik garis ---------------------------- */
// data: [{ label, <key>: angka }]   seri: [{ key, label, warna, area? }]

export function GrafikGaris({ data, seri, tinggi = 260, formatY = formatKompak, formatTip = formatKompak }) {
  const uid = useId().replace(/:/g, '');
  const [ref, lebar] = useLebar();
  const [aktif, setAktif] = useState(null);

  const m = { t: 12, r: 14, b: 26, l: 48 };
  const w = Math.max(lebar - m.l - m.r, 20);
  const h = tinggi - m.t - m.b;
  const n = data.length;

  if (n === 0) {
    return (
      <div ref={ref} className="flex items-center justify-center text-sm text-gray-400" style={{ height: tinggi }}>
        Belum ada data
      </div>
    );
  }

  const { min, max, ticks } = skala(data.flatMap((d) => seri.map((s) => d[s.key] ?? 0)));
  const x = (i) => m.l + (n <= 1 ? w / 2 : (i * w) / (n - 1));
  const y = (v) => m.t + h - ((v - min) / (max - min || 1)) * h;
  const langkahLabel = Math.max(1, Math.ceil(n / Math.max(Math.floor(w / 64), 1)));
  const garis = (key) =>
    data.map((d, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(d[key] ?? 0).toFixed(1)}`).join(' ');
  const dasar = y(Math.max(min, 0));
  const luas = (key) => `${garis(key)} L${x(n - 1).toFixed(1)},${dasar} L${x(0).toFixed(1)},${dasar} Z`;

  const geser = (e) => {
    const i = Math.round(((posisiX(e) - m.l) / w) * (n - 1));
    setAktif(Math.min(Math.max(i, 0), n - 1));
  };

  return (
    <div ref={ref} className="relative w-full">
      <svg
        width={lebar}
        height={tinggi}
        role="img"
        aria-label="Grafik garis"
        onMouseMove={geser}
        onTouchMove={geser}
        onMouseLeave={() => setAktif(null)}
        onTouchEnd={() => setAktif(null)}
      >
        <defs>
          {seri
            .filter((s) => s.area)
            .map((s) => (
              <linearGradient key={s.key} id={`${uid}-${s.key}`} x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" stopColor={s.warna} stopOpacity="0.25" />
                <stop offset="100%" stopColor={s.warna} stopOpacity="0" />
              </linearGradient>
            ))}
        </defs>

        {ticks.map((t) => (
          <g key={t}>
            <line
              x1={m.l}
              x2={m.l + w}
              y1={y(t)}
              y2={y(t)}
              stroke={t === 0 ? '#D1D5DB' : '#F3F4F6'}
              strokeDasharray={t === 0 ? undefined : '4 4'}
            />
            <text x={m.l - 8} y={y(t) + 4} textAnchor="end" fontSize="11" fill="#9CA3AF">
              {formatY(t)}
            </text>
          </g>
        ))}

        {data.map((d, i) =>
          i % langkahLabel === 0 ? (
            <text key={d.label + i} x={x(i)} y={tinggi - 6} textAnchor="middle" fontSize="11" fill="#9CA3AF">
              {d.label}
            </text>
          ) : null,
        )}

        {seri
          .filter((s) => s.area)
          .map((s) => (
            <path key={`a-${s.key}`} d={luas(s.key)} fill={`url(#${uid}-${s.key})`} />
          ))}
        {seri.map((s) => (
          <path
            key={s.key}
            d={garis(s.key)}
            fill="none"
            stroke={s.warna}
            strokeWidth="2"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
        ))}

        {aktif !== null && (
          <g>
            <line x1={x(aktif)} x2={x(aktif)} y1={m.t} y2={m.t + h} stroke="#D1D5DB" strokeDasharray="3 3" />
            {seri.map((s) => (
              <circle
                key={s.key}
                cx={x(aktif)}
                cy={y(data[aktif][s.key] ?? 0)}
                r="4"
                fill="#fff"
                stroke={s.warna}
                strokeWidth="2"
              />
            ))}
          </g>
        )}
      </svg>

      {aktif !== null && (
        <KotakTip
          judul={data[aktif].label}
          x={x(aktif)}
          lebar={lebar}
          baris={seri.map((s) => ({
            label: s.label,
            warna: s.warna,
            nilai: formatTip(data[aktif][s.key] ?? 0),
          }))}
        />
      )}
    </div>
  );
}

/* ---------------------------- grafik batang ---------------------------- */
// Batang bertumpuk. data: [{ label, A, B, C }]   seri: [{ key, label, warna }]

export function GrafikBatang({ data, seri, tinggi = 260, formatY = formatKompak, formatTip = formatKompak }) {
  const [ref, lebar] = useLebar();
  const [aktif, setAktif] = useState(null);

  const m = { t: 12, r: 10, b: 26, l: 48 };
  const w = Math.max(lebar - m.l - m.r, 20);
  const h = tinggi - m.t - m.b;
  const n = data.length;

  if (n === 0) {
    return (
      <div ref={ref} className="flex items-center justify-center text-sm text-gray-400" style={{ height: tinggi }}>
        Belum ada data
      </div>
    );
  }

  const total = (d) => seri.reduce((t, s) => t + (d[s.key] ?? 0), 0);
  const { min, max, ticks } = skala(data.map(total));
  const y = (v) => m.t + h - ((v - min) / (max - min || 1)) * h;
  const lajur = w / n;
  const lebarBatang = Math.max(Math.min(lajur * 0.64, 36), 3);
  const langkahLabel = Math.max(1, Math.ceil(n / Math.max(Math.floor(w / 64), 1)));

  const geser = (e) => {
    const i = Math.floor((posisiX(e) - m.l) / lajur);
    setAktif(Math.min(Math.max(i, 0), n - 1));
  };

  return (
    <div ref={ref} className="relative w-full">
      <svg
        width={lebar}
        height={tinggi}
        role="img"
        aria-label="Grafik batang bertumpuk"
        onMouseMove={geser}
        onTouchMove={geser}
        onMouseLeave={() => setAktif(null)}
        onTouchEnd={() => setAktif(null)}
      >
        {ticks.map((t) => (
          <g key={t}>
            <line
              x1={m.l}
              x2={m.l + w}
              y1={y(t)}
              y2={y(t)}
              stroke={t === 0 ? '#D1D5DB' : '#F3F4F6'}
              strokeDasharray={t === 0 ? undefined : '4 4'}
            />
            <text x={m.l - 8} y={y(t) + 4} textAnchor="end" fontSize="11" fill="#9CA3AF">
              {formatY(t)}
            </text>
          </g>
        ))}

        {data.map((d, i) => {
          const px = m.l + i * lajur + (lajur - lebarBatang) / 2;
          let atas = 0;
          return (
            <g key={d.label + i} opacity={aktif === null || aktif === i ? 1 : 0.55}>
              {seri.map((s) => {
                const nilai = d[s.key] ?? 0;
                const y1 = y(atas + nilai);
                const y0 = y(atas);
                atas += nilai;
                return (
                  <rect
                    key={s.key}
                    x={px}
                    y={y1}
                    width={lebarBatang}
                    height={Math.max(y0 - y1, 0)}
                    fill={s.warna}
                    rx={s === seri[seri.length - 1] ? 3 : 0}
                  />
                );
              })}
              {i % langkahLabel === 0 && (
                <text x={px + lebarBatang / 2} y={tinggi - 6} textAnchor="middle" fontSize="11" fill="#9CA3AF">
                  {d.label}
                </text>
              )}
            </g>
          );
        })}
      </svg>

      {aktif !== null && (
        <KotakTip
          judul={data[aktif].label}
          x={m.l + aktif * lajur + lajur / 2}
          lebar={lebar}
          baris={[
            ...seri.map((s) => ({ label: s.label, warna: s.warna, nilai: formatTip(data[aktif][s.key] ?? 0) })),
            { label: 'Total', warna: '#D1D5DB', nilai: formatTip(total(data[aktif])) },
          ]}
        />
      )}
    </div>
  );
}

/* -------------------------------- donut -------------------------------- */
// data: [{ label, nilai, warna }]

export function Donut({ data, ukuran = 160, tebal = 22, tengahLabel, tengahNilai, formatNilai = (v) => v }) {
  const total = data.reduce((t, d) => t + d.nilai, 0);
  const r = (ukuran - tebal) / 2;
  const keliling = 2 * Math.PI * r;
  const pusat = ukuran / 2;
  const segmen = data.reduce((acc, d) => {
    const awal = acc.length ? acc[acc.length - 1].akhir : 0;
    acc.push({ ...d, awal, akhir: awal + d.nilai });
    return acc;
  }, []);

  return (
    <div className="flex flex-col items-center gap-4 sm:flex-row">
      <div className="relative shrink-0" style={{ width: ukuran, height: ukuran }}>
        <svg width={ukuran} height={ukuran} role="img" aria-label="Grafik donut">
          <circle cx={pusat} cy={pusat} r={r} fill="none" stroke="#F3F4F6" strokeWidth={tebal} />
          {total > 0 &&
            segmen.map((s) => {
              const frac = s.nilai / total;
              const dash = Math.max(frac * keliling - 2, 0);
              return (
                <circle
                  key={s.label}
                  cx={pusat}
                  cy={pusat}
                  r={r}
                  fill="none"
                  stroke={s.warna}
                  strokeWidth={tebal}
                  strokeDasharray={`${dash} ${keliling - dash}`}
                  strokeDashoffset={-(s.awal / total) * keliling}
                  transform={`rotate(-90 ${pusat} ${pusat})`}
                />
              );
            })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-[11px] text-gray-400">{tengahLabel}</span>
          <span className="text-sm font-semibold text-gray-900">{tengahNilai}</span>
        </div>
      </div>

      <ul className="w-full min-w-0 flex-1 space-y-1.5 text-xs">
        {segmen.map((s) => (
          <li key={s.label} className="flex items-center justify-between gap-3">
            <span className="flex min-w-0 items-center gap-2 text-gray-600">
              <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: s.warna }} />
              <span className="truncate">{s.label}</span>
            </span>
            <span className="shrink-0 text-gray-900">
              <span className="font-medium">{formatNilai(s.nilai)}</span>
              <span className="ml-1.5 text-gray-400">{total > 0 ? Math.round((s.nilai / total) * 100) : 0}%</span>
            </span>
          </li>
        ))}
        {data.length === 0 && <li className="text-gray-400">Belum ada data</li>}
      </ul>
    </div>
  );
}

/* --------------------------- cincin, sparkline -------------------------- */

export function Cincin({ nilai, warna = WARNA.hijau, ukuran = 56, tebal = 7, label }) {
  const r = (ukuran - tebal) / 2;
  const keliling = 2 * Math.PI * r;
  const p = Math.min(Math.max(nilai || 0, 0), 100);
  const pusat = ukuran / 2;
  return (
    <div className="relative shrink-0" style={{ width: ukuran, height: ukuran }}>
      <svg width={ukuran} height={ukuran} aria-hidden="true">
        <circle cx={pusat} cy={pusat} r={r} fill="none" stroke="#F3F4F6" strokeWidth={tebal} />
        <circle
          cx={pusat}
          cy={pusat}
          r={r}
          fill="none"
          stroke={warna}
          strokeWidth={tebal}
          strokeLinecap="round"
          strokeDasharray={`${(p / 100) * keliling} ${keliling}`}
          transform={`rotate(-90 ${pusat} ${pusat})`}
        />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center text-[11px] font-semibold text-gray-800">
        {label ?? `${Math.round(p)}%`}
      </span>
    </div>
  );
}

export function Sparkline({ nilai, warna = WARNA.hijau, tinggi = 34 }) {
  if (!nilai || nilai.length < 2) return null;
  const min = Math.min(...nilai);
  const max = Math.max(...nilai);
  const rentang = max - min || 1;
  const titik = nilai.map((v, i) => [(i / (nilai.length - 1)) * 100, 4 + (1 - (v - min) / rentang) * (tinggi - 8)]);
  const garis = titik.map(([px, py], i) => `${i ? 'L' : 'M'}${px.toFixed(2)},${py.toFixed(2)}`).join(' ');
  return (
    <svg viewBox={`0 0 100 ${tinggi}`} preserveAspectRatio="none" className="h-9 w-full" aria-hidden="true">
      <path d={`${garis} L100,${tinggi} L0,${tinggi} Z`} fill={warna} fillOpacity="0.12" />
      <path
        d={garis}
        fill="none"
        stroke={warna}
        strokeWidth="1.6"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

export function BatangProgres({ nilai, warna = WARNA.hijau }) {
  const p = Math.min(Math.max(nilai || 0, 0), 100);
  return (
    <div className="h-2 w-full overflow-hidden rounded-full bg-gray-100">
      <div className="h-full rounded-full" style={{ width: `${p}%`, backgroundColor: warna }} />
    </div>
  );
}