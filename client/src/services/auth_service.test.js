import { describe, it, expect, beforeEach, vi } from "vitest";
import {
  isLoggedIn,
  logout,
  getToken,
  getUser,
  pesanErrorLogin,
} from "./auth_service";

const simpanan = new Map();
vi.stubGlobal("localStorage", {
  getItem: (key) => simpanan.get(key) ?? null,
  setItem: (key, value) => simpanan.set(key, String(value)),
  removeItem: (key) => simpanan.delete(key),
});

const buatToken = (exp) => `x.${btoa(JSON.stringify({ exp }))}.y`;
const sekarang = () => Math.floor(Date.now() / 1000);

beforeEach(() => simpanan.clear());

describe("isLoggedIn", () => {
  it("false jika tidak ada token", () => {
    expect(isLoggedIn()).toBe(false);
  });

  it("true jika token belum kedaluwarsa", () => {
    localStorage.setItem("sef_token", buatToken(sekarang() + 60));
    expect(isLoggedIn()).toBe(true);
  });

  it("false jika token kedaluwarsa", () => {
    localStorage.setItem("sef_token", buatToken(sekarang() - 60));
    expect(isLoggedIn()).toBe(false);
  });

  it("false jika token rusak", () => {
    localStorage.setItem("sef_token", "bukan-token");
    expect(isLoggedIn()).toBe(false);
  });
});

describe("logout", () => {
  it("menghapus token dan user", () => {
    localStorage.setItem("sef_token", buatToken(sekarang() + 60));
    localStorage.setItem("sef_user", JSON.stringify({ role: "owner" }));
    logout();
    expect(getToken()).toBeNull();
    expect(getUser()).toBeNull();
  });
});

describe("getUser", () => {
  it("mengembalikan null jika tidak tersimpan", () => {
    expect(getUser()).toBeNull();
  });

  it("mengembalikan objek user jika valid", () => {
    localStorage.setItem(
      "sef_user",
      JSON.stringify({ role: "owner", nama: "Aryo" }),
    );
    expect(getUser()).toEqual({ role: "owner", nama: "Aryo" });
  });

  it("mengembalikan null jika JSON rusak", () => {
    localStorage.setItem("sef_user", "bukan-json");
    expect(getUser()).toBeNull();
  });
});

describe("pesanErrorLogin", () => {
  it("memakai pesan dari server", () => {
    const error = {
      response: { data: { message: "Username atau password salah" } },
    };
    expect(pesanErrorLogin(error)).toBe("Username atau password salah");
  });

  it("memberi pesan koneksi jika server tidak menjawab", () => {
    expect(pesanErrorLogin({})).toBe("Tidak dapat terhubung ke server");
  });
});