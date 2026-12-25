import { describe, it, expect, beforeEach, vi } from "vitest";
import { bisaAksesRute, bacaRoleDariToken } from "../utils/route_guard";

const simpanan = new Map();
vi.stubGlobal("localStorage", {
  getItem: (key) => simpanan.get(key) ?? null,
  setItem: (key, value) => simpanan.set(key, String(value)),
  removeItem: (key) => simpanan.delete(key),
});

const buatToken = (payload) => {
  const header = btoa(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const body = btoa(JSON.stringify(payload));
  return `${header}.${body}.sig`;
};

beforeEach(() => simpanan.clear());

describe("bacaRoleDariToken", () => {
  it("mengembalikan role dari JWT valid", () => {
    const token = buatToken({ role: "owner", exp: 9999999999 });
    expect(bacaRoleDariToken(token)).toBe("owner");
  });

  it("mengembalikan null jika token tidak memuat role", () => {
    const token = buatToken({ exp: 9999999999 });
    expect(bacaRoleDariToken(token)).toBeNull();
  });

  it("mengembalikan null jika token rusak atau kosong", () => {
    expect(bacaRoleDariToken("")).toBeNull();
    expect(bacaRoleDariToken(null)).toBeNull();
    expect(bacaRoleDariToken("bukan-token")).toBeNull();
  });
});

describe("bisaAksesRute", () => {
  it("true jika allowedRoles tidak diberikan", () => {
    expect(bisaAksesRute()).toBe(true);
  });

  it("true jika allowedRoles array kosong", () => {
    expect(bisaAksesRute([])).toBe(true);
  });

  it("true jika allowedRoles bukan array", () => {
    expect(bisaAksesRute(null)).toBe(true);
    expect(bisaAksesRute(undefined)).toBe(true);
  });

  it("false jika user tidak tersimpan dan token tidak punya role", () => {
    localStorage.setItem("sef_token", buatToken({ exp: 9999999999 }));
    expect(bisaAksesRute(["owner"])).toBe(false);
  });

  it("true jika role di data user cocok", () => {
    localStorage.setItem(
      "sef_user",
      JSON.stringify({ role: "owner", nama: "Aryo" }),
    );
    expect(bisaAksesRute(["owner"])).toBe(true);
  });

  it("true jika role di JWT cocok walau data user tidak punya role", () => {
    localStorage.setItem(
      "sef_token",
      buatToken({ role: "kasir", exp: 9999999999 }),
    );
    localStorage.setItem("sef_user", JSON.stringify({ nama: "Mea" }));
    expect(bisaAksesRute(["kasir"])).toBe(true);
  });

  it("false jika role user tidak ada di allowedRoles", () => {
    localStorage.setItem(
      "sef_user",
      JSON.stringify({ role: "abk", nama: "Fitria" }),
    );
    expect(bisaAksesRute(["owner", "kasir"])).toBe(false);
  });
});