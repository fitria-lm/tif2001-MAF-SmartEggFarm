import { describe, expect, it } from 'vitest';
import {
  deltaPersen,
  formatKompak,
  formatRingkas,
  hitungKeuangan,
  hitungPeriode,
  hitungStokPakan,
  hitungStokTelur,
  susunDashboard,
  tambahHari,
} from './dashboard';
import { buatDataDummy } from './dashboard_dummy';

const HARI_INI = '2026-11-30';

describe('periode', () => {
  it('30 hari: rentang 30 hari dan pembanding 30 hari sebelumnya', () => {
    const p = hitungPeriode('30', HARI_INI);
    expect(p.mulai).toBe('2026-11-01');
    expect(p.akhir).toBe(HARI_INI);
    expect(p.prevAkhir).toBe('2026-10-31');
    expect(p.prevMulai).toBe('2026-10-02');
  });

  it('semua: dimulai dari tanggal tertua, tanpa pembanding', () => {
    const p = hitungPeriode('semua', HARI_INI, ['2026-11-10', '2026-11-05']);
    expect(p.mulai).toBe('2026-11-05');
    expect(p.prevMulai).toBeNull();
    expect(p.hari).toBe(26);
  });
});

describe('keuangan', () => {
  const data = {
    order: [
      { status: 'selesai', tanggal: '2026-11-29', tanggalSelesai: '2026-11-29', total: 1000000 },
      { status: 'antrean', tanggal: '2026-11-29', total: 500000 },
    ],
    penjualanLainnya: [{ tanggal: '2026-11-30', total: 200000 }],
    pengeluaran: [{ tanggal: '2026-11-28', nominal: 300000 }],
  };

  it('hanya order selesai yang dihitung sebagai pendapatan', () => {
    const k = hitungKeuangan(data, '2026-11-24', HARI_INI);
    expect(k.pendapatanTelur).toBe(1000000);
    expect(k.pendapatan).toBe(1200000);
    expect(k.laba).toBe(900000);
    expect(k.margin).toBeCloseTo(75, 5);
  });

  it('deltaPersen aman untuk pembanding nol', () => {
    expect(deltaPersen(120, 100)).toBeCloseTo(20, 5);
    expect(deltaPersen(0, 0)).toBe(0);
    expect(deltaPersen(5, 0)).toBeNull();
    expect(deltaPersen(5, null)).toBeNull();
  });
});

describe('stok', () => {
  it('stok telur = panen - semua order (antrean ikut mengurangi)', () => {
    const panen = [{ detail: [{ tipeTelur: 'A', beratKg: 100 }] }];
    const order = [
      { tipeTelur: 'A', beratKg: 30, status: 'selesai' },
      { tipeTelur: 'A', beratKg: 20, status: 'antrean' },
    ];
    const a = hitungStokTelur(panen, order).find((s) => s.grade === 'A');
    expect(a.sisa).toBe(50);
    expect(a.antrean).toBe(20);
  });

  it('stok pakan = pembelian - terjual - dipakai, dan status menipis', () => {
    const data = {
      pengeluaran: [
        { kategori: 'Pakan', jenisBahan: 'Jagung', jumlahKg: 300 },
        { kategori: 'Pakan', jenisBahan: 'Dedak', jumlahKg: 50 },
        { kategori: 'Lain-lain', jenisBahan: null, jumlahKg: 0 },
      ],
      penjualanLainnya: [{ items: [{ jenis: 'Jagung', jumlahKg: 40 }] }],
      pakanHarian: [{ tanggal: '2026-11-29', jagung: 60, konsentrat: 0, dedak: 0 }],
    };
    const s = hitungStokPakan(data, HARI_INI);
    expect(s.find((x) => x.bahan === 'Jagung').sisa).toBe(200);
    expect(s.find((x) => x.bahan === 'Dedak').status).toBe('menipis');
    expect(s.find((x) => x.bahan === 'Konsentrat').status).toBe('habis');
  });
});

describe('susunDashboard (data contoh)', () => {
  const data = buatDataDummy(HARI_INI);

  it('semua periode menghasilkan angka konsisten', () => {
    for (const key of ['7', '30', '90', 'semua']) {
      const d = susunDashboard(data, key, HARI_INI);
      expect(d.keuangan.pendapatan).toBeCloseTo(d.keuangan.pendapatanTelur + d.keuangan.pendapatanLainnya, 5);
      expect(d.keuangan.laba).toBeCloseTo(d.keuangan.pendapatan - d.keuangan.pengeluaran, 5);
      expect(d.seriesKeuangan.length).toBeGreaterThan(0);
      const totalKategori = d.pengeluaranKategori.reduce((t, k) => t + k.nilai, 0);
      expect(totalKategori).toBeCloseTo(d.keuangan.pengeluaran, 5);
    }
  });

  it('stok telur tidak minus dan jumlah per grade = total', () => {
    const d = susunDashboard(data, '30', HARI_INI);
    d.stokTelur.forEach((s) => expect(s.sisa).toBeGreaterThanOrEqual(0));
    expect(d.stokTelurTotal).toBeCloseTo(d.stokTelur.reduce((t, s) => t + s.sisa, 0), 5);
  });

  it('periode 7 hari: 7 titik data harian dan berakhir hari ini', () => {
    const d = susunDashboard(data, '7', HARI_INI);
    expect(d.seriesKeuangan).toHaveLength(7);
    expect(d.delta.pendapatan).not.toBeUndefined();
    expect(tambahHari(d.periode.mulai, 6)).toBe(HARI_INI);
  });
});

describe('format', () => {
  it('formatKompak dan formatRingkas', () => {
    expect(formatKompak(950)).toBe('950');
    expect(formatKompak(1500000)).toMatch(/1,5 jt/);
    expect(formatRingkas(-2500000)).toMatch(/^-Rp 2,5 jt$/);
  });
});
