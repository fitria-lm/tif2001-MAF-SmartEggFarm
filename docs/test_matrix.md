# Test Matrix - Smart Egg Farm

Dokumen ini memetakan skenario pengujian otomatis yang dijalankan oleh CI (`npm test` di folder `server`). Setiap baris merepresentasikan satu `test()` di `server/tests/*.test.js`.

Terakhir diperbarui: 10 Desember 2026

## 1. Unit Test - Auth Controller (`server/tests/auth.test.js`)

> **Catatan istilah:** "Pendaftaran Akun" pada matriks ini merujuk pada pembuatan akun oleh **Owner** melalui halaman Operasional > Pendaftaran Akun (`POST /api/v1/users`), bukan registrasi mandiri publik. Aplikasi tidak memiliki halaman registrasi publik.

| ID | Modul | Skenario | Ekspektasi | Status | Bukti |
|---|---|---|---|---|---|
| UT-01 | Auth/Create User (owner-only) | Password disimpan sebagai hash bcrypt (bukan plaintext) | `bcrypt.compare("password123", hash)` = `true` | Passed | [CI run](https://github.com/fitria-lm/tif2001-MAF-SmartEggFarm/actions/workflows/ci.yml) |
| UT-02 | Auth/Create User (owner-only) | Field `nama`/`username`/`password` kosong | HTTP 400 | Passed | [CI run](https://github.com/fitria-lm/tif2001-MAF-SmartEggFarm/actions/workflows/ci.yml) |
| UT-03 | Auth/Create User (owner-only) | Username sudah terdaftar | HTTP 409 | Passed | [CI run](https://github.com/fitria-lm/tif2001-MAF-SmartEggFarm/actions/workflows/ci.yml) |
| UT-04 | Auth/Login | Login sukses menerbitkan JWT dengan masa berlaku 24 jam | `decoded.exp - decoded.iat = 86400` | Passed | [CI run](https://github.com/fitria-lm/tif2001-MAF-SmartEggFarm/actions/workflows/ci.yml) |
| UT-05 | Auth/Login | Password salah | HTTP 401 | Passed | [CI run](https://github.com/fitria-lm/tif2001-MAF-SmartEggFarm/actions/workflows/ci.yml) |
| UT-06 | Auth/Login | Username tidak terdaftar | HTTP 401 | Passed | [CI run](https://github.com/fitria-lm/tif2001-MAF-SmartEggFarm/actions/workflows/ci.yml) |
| UT-07 | Auth/Login | `JWT_SECRET` tidak dikonfigurasi | HTTP 500 | Passed | [CI run](https://github.com/fitria-lm/tif2001-MAF-SmartEggFarm/actions/workflows/ci.yml) |

## 2. Unit Test - Flagged for Rewrite (`server/tests/auth.test.js`, "Auth Validation Suite")

Dua test di bawah tidak mengimpor kode aplikasi — mereka menguji regex dan array yang didefinisikan di dalam file test itu sendiri. Jika logika validasi di controller dihapus, kedua test tetap hijau. Status: perlu ditulis ulang atau dihapus (koordinasi dengan Mea Inta Rohmah, Backend & Database Engineer).

| ID | Modul | Skenario | Masalah | Status |
|---|---|---|---|---|
| UT-08 | Auth/Validasi (owner-only) | "Validasi format email pengguna" | Regex didefinisikan di dalam test, bukan diimpor dari `src/` | Needs fix |
| UT-09 | Auth/Validasi (owner-only) | "Validasi peran pengguna" | Array role didefinisikan di dalam test (`Admin/Karyawan/Kasir`), tidak sesuai role resmi aplikasi (`Owner/Kasir/ABK`), dan tidak diimpor dari `src/` | Needs fix |

## 3. Planned Tests - Auth Middleware (Sprint 2)

`server/src/middlewares/verifyToken.js` belum memiliki test. Middleware ini melindungi seluruh rute privat; coverage saat ini 0%. Akan ditulis oleh Mea Inta Rohmah (Backend & Database Engineer) di `server/tests/verifyToken.test.js`.

| ID | Modul | Skenario | Ekspektasi | Status |
|---|---|---|---|---|
| UT-10 | Auth/Middleware | Request tanpa header `Authorization` | HTTP 401 | Planned |
| UT-11 | Auth/Middleware | Header bukan format `Bearer <token>` | HTTP 401 | Planned |
| UT-12 | Auth/Middleware | `JWT_SECRET` tidak diset | HTTP 500 | Planned |
| UT-13 | Auth/Middleware | Token invalid / expired | HTTP 401 | Planned |
| UT-14 | Auth/Middleware | Token valid | `next()` dipanggil, `req.user` terisi | Planned |

## 4. Ringkasan

| Kategori | Jumlah |
|---|---|
| Passed (test nyata, menguji kode aplikasi) | 7 |
| Needs fix (test theater, tidak menguji kode) | 2 |
| Planned (Sprint 2) | 5 |
| Total skenario test yang berjalan dan lulus saat ini | 7 |

> Seluruh skenario "Passed" berlaku untuk alur **Login** dan **Pendaftaran Akun oleh Owner** (bukan registrasi publik). Aplikasi tidak memiliki endpoint registrasi mandiri.

## 5. Catatan

- Verifikasi lokal: `cd server && npm test` — semua 9 test di `auth.test.js` lulus.
- Verifikasi CI: setiap PR ke `main` menjalankan `npm test` via `.github/workflows/ci.yml`. URL run dilampirkan di kolom Bukti.
- Coverage: `npm run test:coverage` belum tersedia di `server/package.json` (menunggu Mea Inta Rohmah). Akan ditambahkan Sprint 2.
- Client-side tests: `client/src/utils/*.test.js` sudah ada (12 file) namun belum dijalankan di CI. Akan dipetakan di dokumen terpisah setelah job `client-test` aktif di CI (koordinasi dengan Aryo Putra Firmansya).