import { describe, it, expect, beforeEach, vi } from "vitest";
import { attachAuthHeader, handleUnauthorized } from "./api";

const simpanan = new Map();
vi.stubGlobal("localStorage", {
  getItem: (key) => simpanan.get(key) ?? null,
  setItem: (key, value) => simpanan.set(key, String(value)),
  removeItem: (key) => simpanan.delete(key),
});

beforeEach(() => simpanan.clear());

describe("attachAuthHeader", () => {
  it("menambahkan Authorization Bearer jika token ada", () => {
    localStorage.setItem("sef_token", "abc.def.ghi");
    const result = attachAuthHeader({});
    expect(result.headers.Authorization).toBe("Bearer abc.def.ghi");
  });

  it("tidak menambahkan header jika token tidak ada", () => {
    const result = attachAuthHeader({});
    expect(result.headers?.Authorization).toBeUndefined();
  });

  it("mempertahankan header lain yang sudah ada", () => {
    localStorage.setItem("sef_token", "abc.def.ghi");
    const result = attachAuthHeader({
      headers: { "Content-Type": "application/json" },
    });
    expect(result.headers["Content-Type"]).toBe("application/json");
    expect(result.headers.Authorization).toBe("Bearer abc.def.ghi");
  });
});

describe("handleUnauthorized", () => {
  it("menghapus token dan user pada 401 dari endpoint non-login", async () => {
    localStorage.setItem("sef_token", "abc.def.ghi");
    localStorage.setItem("sef_user", JSON.stringify({ role: "owner" }));
    const error = { response: { status: 401 }, config: { url: "/kandang" } };

    await expect(handleUnauthorized(error)).rejects.toEqual(error);
    expect(localStorage.getItem("sef_token")).toBeNull();
    expect(localStorage.getItem("sef_user")).toBeNull();
  });

  it("tidak menghapus token pada 401 dari /auth/login", async () => {
    localStorage.setItem("sef_token", "abc.def.ghi");
    const error = { response: { status: 401 }, config: { url: "/auth/login" } };

    await expect(handleUnauthorized(error)).rejects.toEqual(error);
    expect(localStorage.getItem("sef_token")).toBe("abc.def.ghi");
  });

  it("tidak menghapus token pada status selain 401", async () => {
    localStorage.setItem("sef_token", "abc.def.ghi");
    const error = { response: { status: 500 }, config: { url: "/kandang" } };

    await expect(handleUnauthorized(error)).rejects.toEqual(error);
    expect(localStorage.getItem("sef_token")).toBe("abc.def.ghi");
  });
});