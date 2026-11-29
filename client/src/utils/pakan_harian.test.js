import { describe, expect, it } from "vitest";
import {
  hitungDipakai,
  hitungStokTersedia,
  pengeluaranAman,
  pengeluaranKeStokMasuk,
} from "./stok_pakan";
import {
  buatIdPakanHarian,
  buatPakanHarian,
  pakanHarianAwal,
  urutkanPakanHarian,
  validasiPakanHarian,
} from "./pakan_harian";
import { pengeluaranAwal } from "./pengeluaran";
import { transaksiAwal } from "./penjualan_lainnya";

const stok = { Jagung: 233, Konsentrat: 88.44, Dedak: 124.56 };

const formValid = {
  tanggal: "2026-11-29",
  bahan: { Jagung: "8.5", Konsentrat: "5.78", Dedak: "2.72" },
};

describe("hitungDipakai", () => {
  it("menjumlahkan pakan harian per bahan", () => {
    const hasil = hitungDipakai(pakanHarianAwal);
    expect(hasil.Jagung).toBeCloseTo(17, 5);
    expect(hasil.Konsentrat).toBeCloseTo(11.56, 5);
    expect(hasil.Dedak).toBeCloseTo(5.44, 5);
  });

  it("semua bahan 0 untuk daftar kosong", () => {
    expect(hitungDipakai([])).toEqual({ Jagung: 0, Konsentrat: 0, Dedak: 0 });
  });

  it("bahan yang tidak ada di catatan dihitung 0", () => {
    const hasil = hitungDipakai([
      { id: 1, tanggal: "2026-11-27", bahan: { Jagung: 5 } },
    ]);
    expect(hasil).toEqual({ Jagung: 5, Konsentrat: 0, Dedak: 0 });
  });
});

describe("stok tersedia dengan pakan harian", () => {
  const stokMasuk = pengeluaranKeStokMasuk(pengeluaranAwal);

  it("pembelian dikurangi penjualan dan pakan harian", () => {
    expect(hitungStokTersedia(stokMasuk, transaksiAwal, pakanHarianAwal)).toEqual(
      { Jagung: 233, Konsentrat: 88.44, Dedak: 124.56 },
    );
  });

  it("tanpa pakan harian hasilnya sama seperti sebelumnya", () => {
    expect(hitungStokTersedia(stokMasuk, transaksiAwal)).toEqual({
      Jagung: 250,
      Konsentrat: 100,
      Dedak: 130,
    });
  });
});

describe("pengeluaranAman dengan pakan harian", () => {
  it("aman bila stok masih cukup", () => {
    expect(
      pengeluaranAman(pengeluaranAwal, transaksiAwal, pakanHarianAwal),
    ).toBe(true);
  });

  it("menolak menghapus pembelian konsentrat yang sudah dipakai", () => {
    const tanpaKonsentrat = pengeluaranAwal.filter((item) => item.id !== 2);
    expect(pengeluaranAman(tanpaKonsentrat, transaksiAwal)).toBe(true);
    expect(
      pengeluaranAman(tanpaKonsentrat, transaksiAwal, pakanHarianAwal),
    ).toBe(false);
  });
});

describe("validasiPakanHarian", () => {
  it("lolos untuk data yang lengkap", () => {
    expect(validasiPakanHarian(formValid, pakanHarianAwal, stok)).toEqual({});
  });

  it("tanggal wajib diisi", () => {
    const errors = validasiPakanHarian(
      { ...formValid, tanggal: "" },
      pakanHarianAwal,
      stok,
    );
    expect(errors.tanggal).toBeDefined();
  });

  it("menolak tanggal yang sudah punya catatan", () => {
    const errors = validasiPakanHarian(
      { ...formValid, tanggal: "2026-11-28" },
      pakanHarianAwal,
      stok,
    );
    expect(errors.tanggal).toBeDefined();
  });

  it("mengizinkan tanggal yang sama saat mengedit catatan itu sendiri", () => {
    const errors = validasiPakanHarian(
      { ...formValid, tanggal: "2026-11-28" },
      pakanHarianAwal,
      stok,
      2,
    );
    expect(errors).toEqual({});
  });

  it("wajib mengisi minimal satu bahan", () => {
    const errors = validasiPakanHarian(
      { tanggal: "2026-11-29", bahan: { Jagung: "", Konsentrat: "0", Dedak: "" } },
      pakanHarianAwal,
      stok,
    );
    expect(errors.bahan).toBeDefined();
  });

  it("menolak berat negatif", () => {
    const errors = validasiPakanHarian(
      { ...formValid, bahan: { ...formValid.bahan, Jagung: "-1" } },
      pakanHarianAwal,
      stok,
    );
    expect(errors.bahan).toBeDefined();
  });

  it("menolak jumlah yang melebihi stok tersedia", () => {
    const errors = validasiPakanHarian(
      { ...formValid, bahan: { ...formValid.bahan, Jagung: "300" } },
      pakanHarianAwal,
      stok,
    );
    expect(errors.stok).toContain("Jagung");
  });

  it("mengizinkan jumlah yang pas sebesar stok tersedia", () => {
    const errors = validasiPakanHarian(
      { ...formValid, bahan: { ...formValid.bahan, Jagung: "233" } },
      pakanHarianAwal,
      stok,
    );
    expect(errors).toEqual({});
  });
});

describe("buatPakanHarian", () => {
  it("mengubah string menjadi angka dan membuang bahan kosong", () => {
    expect(
      buatPakanHarian(
        { tanggal: "2026-11-29", bahan: { Jagung: "10", Konsentrat: "", Dedak: "0" } },
        3,
      ),
    ).toEqual({ id: 3, tanggal: "2026-11-29", bahan: { Jagung: 10 } });
  });
});

describe("buatIdPakanHarian", () => {
  it("mulai dari 1 jika daftar kosong", () => {
    expect(buatIdPakanHarian([])).toBe(1);
  });

  it("memakai id terbesar + 1", () => {
    expect(buatIdPakanHarian(pakanHarianAwal)).toBe(3);
  });
});

describe("urutkanPakanHarian", () => {
  it("mengurutkan tanggal terbaru lebih dulu", () => {
    expect(urutkanPakanHarian(pakanHarianAwal).map((c) => c.id)).toEqual([2, 1]);
  });

  it("tidak mengubah array asli", () => {
    const salinan = [...pakanHarianAwal];
    urutkanPakanHarian(pakanHarianAwal);
    expect(pakanHarianAwal).toEqual(salinan);
  });
});