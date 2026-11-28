import { describe, expect, it } from "vitest";
import {
  hitungStokTersedia,
  pengeluaranAman,
  pengeluaranKeStokMasuk,
} from "./stok_pakan";
import { pengeluaranAwal } from "./pengeluaran";
import { transaksiAwal } from "./penjualan_lainnya";

const daftar = [
  {
    id: 1,
    tanggal: "2026-11-02",
    kategori: "Pakan",
    keterangan: "Beli jagung",
    nominal: 1500000,
    bahan: "Jagung",
    jumlahKg: 300,
  },
  {
    id: 2,
    tanggal: "2026-11-05",
    kategori: "Pakan",
    keterangan: "Beli konsentrat",
    nominal: 1200000,
    bahan: "Konsentrat",
    jumlahKg: 100,
  },
  {
    id: 3,
    tanggal: "2026-11-08",
    kategori: "Obat/Vaksin",
    keterangan: "Vaksin",
    nominal: 350000,
    bahan: null,
    jumlahKg: null,
  },
];

const transaksi = [
  {
    id: 1,
    tanggal: "2026-11-10",
    pembeli: "Budi",
    items: [{ jenis: "Jagung", jumlah: 100, harga: 5000 }],
  },
];

describe("pengeluaranKeStokMasuk", () => {
  it("hanya mengambil pengeluaran kategori Pakan", () => {
    expect(pengeluaranKeStokMasuk(daftar)).toHaveLength(2);
  });

  it("membentuk stok masuk dengan satu bahan per baris", () => {
    expect(pengeluaranKeStokMasuk(daftar)[0]).toEqual({
      id: 1,
      tanggal: "2026-11-02",
      keterangan: "Beli jagung",
      bahan: { Jagung: 300 },
    });
  });

  it("mengabaikan jenis bahan yang tidak dikenal", () => {
    const aneh = [{ ...daftar[0], id: 9, bahan: "Bekatul" }];
    expect(pengeluaranKeStokMasuk(aneh)).toEqual([]);
  });

  it("mengembalikan array kosong untuk daftar kosong", () => {
    expect(pengeluaranKeStokMasuk([])).toEqual([]);
  });
});

describe("stok dari pengeluaran", () => {
  it("stok tersedia = pembelian pakan dikurangi penjualan", () => {
    const stokMasuk = pengeluaranKeStokMasuk(daftar);
    expect(hitungStokTersedia(stokMasuk, transaksi)).toEqual({
      Jagung: 200,
      Konsentrat: 100,
      Dedak: 0,
    });
  });
});

describe("pengeluaranAman", () => {
  it("aman bila stok masih cukup", () => {
    expect(pengeluaranAman(daftar, transaksi)).toBe(true);
  });

  it("tidak aman bila pembelian yang sudah terjual dihapus", () => {
    const tanpaJagung = daftar.filter((item) => item.id !== 1);
    expect(pengeluaranAman(tanpaJagung, transaksi)).toBe(false);
  });

  it("aman bila jumlah diubah menjadi pas sebesar yang terjual", () => {
    const pas = daftar.map((item) =>
      item.id === 1 ? { ...item, jumlahKg: 100 } : item,
    );
    expect(pengeluaranAman(pas, transaksi)).toBe(true);
  });
});

describe("data dummy", () => {
  it("pembelian dummy cukup untuk menutup penjualan dummy", () => {
    expect(pengeluaranAman(pengeluaranAwal, transaksiAwal)).toBe(true);
  });

  it("stok tersedia dummy sesuai hitungan", () => {
    const stokMasuk = pengeluaranKeStokMasuk(pengeluaranAwal);
    expect(hitungStokTersedia(stokMasuk, transaksiAwal)).toEqual({
      Jagung: 250,
      Konsentrat: 100,
      Dedak: 130,
    });
  });
});

describe("pengaman edit dan hapus pengeluaran", () => {
  it("menolak menghapus pembelian jagung yang sudah terjual", () => {
    const tanpaJagung = pengeluaranAwal.filter((item) => item.id !== 1);
    expect(pengeluaranAman(tanpaJagung, transaksiAwal)).toBe(false);
  });

  it("menolak mengurangi jumlah jagung di bawah yang terjual", () => {
    const diubah = pengeluaranAwal.map((item) =>
      item.id === 1 ? { ...item, jumlahKg: 40 } : item,
    );
    expect(pengeluaranAman(diubah, transaksiAwal)).toBe(false);
  });

  it("mengizinkan menghapus pengeluaran non-pakan", () => {
    const tanpaVaksin = pengeluaranAwal.filter((item) => item.id !== 3);
    expect(pengeluaranAman(tanpaVaksin, transaksiAwal)).toBe(true);
  });
});