import { describe, it, expect } from "vitest";
import {
  akunAwal,
  labelRole,
  usernameSudahAda,
  validasiAkun,
  buatAkun,
  buatIdAkun,
  jumlahOwner,
  jumlahPerRole,
  cekUbahRole,
  cekHapusAkun,
  urutkanAkun,
} from "./akun";

const formBaru = {
  nama: "Rina Wati",
  username: "Rina_W",
  password: "rahasia123",
  konfirmasi: "rahasia123",
  role: "kasir",
};

const formEdit = {
  nama: "Bos Aryo",
  username: "aryo",
  password: "",
  konfirmasi: "",
  role: "owner",
};

const ctxBaru = { daftar: akunAwal };
const ctxEdit = { daftar: akunAwal, idEdit: 1 };
const ownerKedua = { id: 9, username: "owner2", nama: "Owner Kedua", role: "owner" };

describe("labelRole", () => {
  it("mengembalikan label role yang dikenal", () => {
    expect(labelRole("owner")).toBe("Owner");
    expect(labelRole("kasir")).toBe("Kasir");
    expect(labelRole("abk")).toBe("ABK (Anak Buah Kandang)");
  });

  it("mengembalikan nilai aslinya untuk role tak dikenal", () => {
    expect(labelRole("lain")).toBe("lain");
  });
});

describe("usernameSudahAda", () => {
  it("tidak membedakan huruf besar dan kecil, dan mengabaikan spasi tepi", () => {
    expect(usernameSudahAda(akunAwal, "  aryo ")).toBe(true);
    expect(usernameSudahAda(akunAwal, "baru")).toBe(false);
  });

  it("mengabaikan akun yang sedang diedit", () => {
    expect(usernameSudahAda(akunAwal, "aryo", 1)).toBe(false);
    expect(usernameSudahAda(akunAwal, "aryo", 2)).toBe(true);
  });
});

describe("validasiAkun (akun baru)", () => {
  it("lolos untuk data lengkap", () => {
    expect(validasiAkun(formBaru, ctxBaru)).toEqual({});
  });

  it("menolak nama kosong atau hanya spasi", () => {
    expect(validasiAkun({ ...formBaru, nama: "   " }, ctxBaru).nama).toBeDefined();
  });

  it("menolak nama lebih dari 100 karakter", () => {
    const nama = "a".repeat(101);
    expect(validasiAkun({ ...formBaru, nama }, ctxBaru).nama).toBeDefined();
  });

  it("menolak username kosong", () => {
    expect(validasiAkun({ ...formBaru, username: "" }, ctxBaru).username).toBeDefined();
  });

  it("menolak username terlalu pendek atau terlalu panjang", () => {
    expect(validasiAkun({ ...formBaru, username: "ab" }, ctxBaru).username).toBeDefined();
    expect(
      validasiAkun({ ...formBaru, username: "a".repeat(51) }, ctxBaru).username,
    ).toBeDefined();
  });

  it("menolak username dengan spasi atau karakter terlarang", () => {
    expect(validasiAkun({ ...formBaru, username: "rina w" }, ctxBaru).username).toBeDefined();
    expect(validasiAkun({ ...formBaru, username: "rina@w" }, ctxBaru).username).toBeDefined();
  });

  it("menolak username yang sudah dipakai", () => {
    expect(validasiAkun({ ...formBaru, username: "aryo" }, ctxBaru).username).toBe(
      "Username sudah dipakai",
    );
  });

  it("menolak role yang tidak valid", () => {
    expect(validasiAkun({ ...formBaru, role: "admin" }, ctxBaru).role).toBeDefined();
  });

  it("password wajib diisi untuk akun baru", () => {
    const errors = validasiAkun({ ...formBaru, password: "", konfirmasi: "" }, ctxBaru);
    expect(errors.password).toBeDefined();
  });

  it("menolak password kurang dari 8 atau lebih dari 72 karakter", () => {
    const pendek = validasiAkun({ ...formBaru, password: "abc1234", konfirmasi: "abc1234" }, ctxBaru);
    const panjang = "a".repeat(73);
    const terlalu = validasiAkun({ ...formBaru, password: panjang, konfirmasi: panjang }, ctxBaru);
    expect(pendek.password).toBeDefined();
    expect(terlalu.password).toBeDefined();
  });

  it("menolak konfirmasi password yang berbeda", () => {
    expect(validasiAkun({ ...formBaru, konfirmasi: "lain12345" }, ctxBaru).konfirmasi).toBeDefined();
  });
});

describe("validasiAkun (edit akun)", () => {
  it("password boleh kosong saat edit", () => {
    expect(validasiAkun(formEdit, ctxEdit)).toEqual({});
  });

  it("username milik akun sendiri tidak dianggap kembar", () => {
    expect(validasiAkun({ ...formEdit, nama: "aryo S." }, ctxEdit).username).toBeUndefined();
  });

  it("username milik akun lain tetap ditolak", () => {
    expect(validasiAkun({ ...formEdit, username: "siti" }, ctxEdit).username).toBeDefined();
  });

  it("jika password diisi, aturan password dan konfirmasi berlaku", () => {
    const pendek = validasiAkun({ ...formEdit, password: "abc", konfirmasi: "abc" }, ctxEdit);
    const beda = validasiAkun({ ...formEdit, password: "passwordbaru1", konfirmasi: "beda" }, ctxEdit);
    const benar = validasiAkun({ ...formEdit, password: "passwordbaru1", konfirmasi: "passwordbaru1" }, ctxEdit);
    expect(pendek.password).toBeDefined();
    expect(beda.konfirmasi).toBeDefined();
    expect(benar).toEqual({});
  });
});

describe("buatAkun", () => {
  it("merapikan data, huruf kecilkan username, dan tidak membawa password", () => {
    const hasil = buatAkun({ ...formBaru, nama: "  Rina Wati " }, 7);
    expect(hasil).toEqual({ id: 7, username: "rina_w", nama: "Rina Wati", role: "kasir" });
    expect(hasil).not.toHaveProperty("password");
  });
});

describe("buatIdAkun", () => {
  it("mulai dari 1 jika daftar kosong", () => {
    expect(buatIdAkun([])).toBe(1);
  });

  it("memakai id terbesar + 1", () => {
    expect(buatIdAkun(akunAwal)).toBe(5);
  });
});

describe("jumlah owner dan role", () => {
  it("jumlahOwner menghitung akun ber-role owner", () => {
    expect(jumlahOwner(akunAwal)).toBe(1);
  });

  it("jumlahPerRole menghitung per role dan semua role selalu ada", () => {
    expect(jumlahPerRole(akunAwal)).toEqual({ owner: 1, kasir: 1, abk: 2 });
    expect(jumlahPerRole([])).toEqual({ owner: 0, kasir: 0, abk: 0 });
  });
});

describe("cekUbahRole", () => {
  it("menolak mengubah owner terakhir menjadi role lain", () => {
    expect(cekUbahRole(akunAwal[0], "kasir", akunAwal)).toBeTruthy();
  });

  it("boleh jika masih ada owner lain", () => {
    expect(cekUbahRole(akunAwal[0], "kasir", [...akunAwal, ownerKedua])).toBeNull();
  });

  it("boleh untuk non-owner atau jika role tetap owner", () => {
    expect(cekUbahRole(akunAwal[1], "abk", akunAwal)).toBeNull();
    expect(cekUbahRole(akunAwal[0], "owner", akunAwal)).toBeNull();
  });
});

describe("cekHapusAkun", () => {
  it("menolak jika yang login bukan owner", () => {
    expect(cekHapusAkun(akunAwal[2], akunAwal, akunAwal[1])).toBeTruthy();
  });

  it("menolak menghapus akun yang sedang login", () => {
    expect(cekHapusAkun(akunAwal[0], akunAwal, akunAwal[0])).toBeTruthy();
  });

  it("owner boleh menghapus akun lain", () => {
    expect(cekHapusAkun(akunAwal[2], akunAwal, akunAwal[0])).toBeNull();
  });

  it("menolak menghapus owner terakhir", () => {
    const loginLain = { id: 99, username: "x", nama: "X", role: "owner" };
    expect(cekHapusAkun(akunAwal[0], akunAwal, loginLain)).toBeTruthy();
  });

  it("owner lain boleh dihapus jika masih ada owner sisa", () => {
    const daftar = [...akunAwal, ownerKedua];
    expect(cekHapusAkun(ownerKedua, daftar, akunAwal[0])).toBeNull();
  });
});

describe("urutkanAkun", () => {
  it("mengurutkan per role (owner, kasir, abk) lalu menurut nama", () => {
    expect(urutkanAkun(akunAwal).map((a) => a.id)).toEqual([1, 2, 4, 3]);
  });

  it("tidak mengubah array asli", () => {
    const salinan = [...akunAwal];
    urutkanAkun(akunAwal);
    expect(akunAwal).toEqual(salinan);
  });
});