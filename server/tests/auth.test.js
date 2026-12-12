const request = require("supertest");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

jest.mock("../src/config/db", () => ({ query: jest.fn() }));
const pool = require("../src/config/db");
const app = require("../src/app");

process.env.JWT_SECRET = "test-secret";

const buatToken = (role) =>
  jwt.sign({ id: "1", username: "tester", role }, "test-secret", {
    expiresIn: "1h",
  });

const dataRegister = {
  nama: "Mea",
  username: "mea@test.com",
  password: "password123",
  role: "pekerja",
};

describe("Auth API", () => {
  beforeEach(() => {
    pool.query.mockReset();
    jest.spyOn(console, "error").mockImplementation(() => {});
    process.env.JWT_SECRET = "test-secret";
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  test("register: password disimpan sebagai hash bcrypt", async () => {
    pool.query
      .mockResolvedValueOnce({ rows: [] })
      .mockResolvedValueOnce({ rows: [] });

    const res = await request(app)
      .post("/api/v1/auth/register")
      .set("Authorization", `Bearer ${buatToken("owner")}`)
      .send(dataRegister);

    expect(res.statusCode).toBe(201);
    const hashTersimpan = pool.query.mock.calls[1][1][2];
    expect(hashTersimpan).not.toBe("password123");
    expect(await bcrypt.compare("password123", hashTersimpan)).toBe(true);
    expect(pool.query.mock.calls[1][1][3]).toBe("pekerja");
  });

  test("register: field kosong mengembalikan 400", async () => {
    const res = await request(app)
      .post("/api/v1/auth/register")
      .set("Authorization", `Bearer ${buatToken("owner")}`)
      .send({ username: "mea@test.com" });
    expect(res.statusCode).toBe(400);
  });

  test("register: role tidak valid mengembalikan 400", async () => {
    const res = await request(app)
      .post("/api/v1/auth/register")
      .set("Authorization", `Bearer ${buatToken("owner")}`)
      .send({ ...dataRegister, role: "admin" });
    expect(res.statusCode).toBe(400);
  });

  test("register: username sudah terdaftar mengembalikan 409", async () => {
    pool.query.mockResolvedValueOnce({ rows: [{ id: "1" }] });
    const res = await request(app)
      .post("/api/v1/auth/register")
      .set("Authorization", `Bearer ${buatToken("owner")}`)
      .send(dataRegister);
    expect(res.statusCode).toBe(409);
  });

  test("register: tanpa token mengembalikan 401", async () => {
    const res = await request(app)
      .post("/api/v1/auth/register")
      .send(dataRegister);
    expect(res.statusCode).toBe(401);
    expect(pool.query).not.toHaveBeenCalled();
  });

  test("register: token non-owner mengembalikan 403", async () => {
    const res = await request(app)
      .post("/api/v1/auth/register")
      .set("Authorization", `Bearer ${buatToken("pekerja")}`)
      .send(dataRegister);
    expect(res.statusCode).toBe(403);
    expect(pool.query).not.toHaveBeenCalled();
  });

  test("login: berhasil menerbitkan token JWT berlaku 24 jam", async () => {
    const hash = await bcrypt.hash("password123", 10);
    pool.query.mockResolvedValueOnce({
      rows: [
        {
          id: "1",
          nama: "Mea",
          username: "mea@test.com",
          password: hash,
          role: "owner",
        },
      ],
    });

    const res = await request(app)
      .post("/api/v1/auth/login")
      .send({ username: "mea@test.com", password: "password123" });

    expect(res.statusCode).toBe(200);
    const decoded = jwt.verify(res.body.token, "test-secret");
    expect(decoded.id).toBe("1");
    expect(decoded.role).toBe("owner");
    expect(decoded.exp - decoded.iat).toBe(24 * 60 * 60);
  });

  test("login: password salah mengembalikan 401", async () => {
    const hash = await bcrypt.hash("benar12345", 10);
    pool.query.mockResolvedValueOnce({
      rows: [{ id: "1", username: "mea@test.com", password: hash }],
    });
    const res = await request(app)
      .post("/api/v1/auth/login")
      .send({ username: "mea@test.com", password: "salah12345" });
    expect(res.statusCode).toBe(401);
  });

  test("login: username tidak terdaftar mengembalikan 401", async () => {
    pool.query.mockResolvedValueOnce({ rows: [] });
    const res = await request(app)
      .post("/api/v1/auth/login")
      .send({ username: "x@test.com", password: "password123" });
    expect(res.statusCode).toBe(401);
  });

  test("login: JWT_SECRET tidak ada mengembalikan 500", async () => {
    const hash = await bcrypt.hash("password123", 10);
    pool.query.mockResolvedValueOnce({
      rows: [{ id: "1", username: "mea@test.com", password: hash }],
    });
    delete process.env.JWT_SECRET;
    const res = await request(app)
      .post("/api/v1/auth/login")
      .send({ username: "mea@test.com", password: "password123" });
    expect(res.statusCode).toBe(500);
  });
});

// Test suite dasar validasi autentikasi Smart Egg Farm
describe("Auth Validation Suite", () => {
  test("Validasi format username pengguna", () => {
    const username = "admin@smarteggfarm.com";
    const usernameRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    expect(usernameRegex.test(username)).toBe(true);
  });

  test("Validasi peran pengguna (owner/pekerja/kasir)", () => {
    const validRoles = ["owner", "pekerja", "kasir"];
    const userRole = "pekerja";
    expect(validRoles).toContain(userRole);
  });
});