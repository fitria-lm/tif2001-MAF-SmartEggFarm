# Test Matrix - Smart Egg Farm

Dokumen ini memetakan skenario pengujian otomatis yang dijalankan oleh CI (`npm test` di folder `server`). Setiap baris merepresentasikan satu `test()` di `server/tests/*.test.js`.

Terakhir diperbarui: 22 Desember 2026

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
| UT-08 | Auth/Create User (owner-only) | Role tidak valid ditolak (RBAC) | HTTP 400 | Passed | [CI run](https://github.com/fitria-lm/tif2001-MAF-SmartEggFarm/actions/workflows/ci.yml) |
| UT-09 | Auth/Create User (owner-only) | Request tanpa token Bearer ditolak (RBAC) | HTTP 401 | Passed | [CI run](https://github.com/fitria-lm/tif2001-MAF-SmartEggFarm/actions/workflows/ci.yml) |
| UT-10 | Auth/Create User (owner-only) | Request dengan token non-owner ditolak (RBAC) | HTTP 403 | Passed | [CI run](https://github.com/fitria-lm/tif2001-MAF-SmartEggFarm/actions/workflows/ci.yml) |

## 2. Smoke Test - Health Check (`server/tests/crud_upload.test.js`)

| ID | Modul | Skenario | Ekspektasi | Status | Bukti |
|---|---|---|---|---|---|
| UT-11 | Health Check | `GET /` mengembalikan status server | HTTP 200, body `{ message: "Server berjalan" }` | Passed | [CI run](https://github.com/fitria-lm/tif2001-MAF-SmartEggFarm/actions/workflows/ci.yml) |

## 3. Skipped Tests - Sprint 2 (`server/tests/crud_upload.test.js`)

Tiga skenario berikut berada dalam blok `describe.skip` karena endpoint backend terkait belum di-*merge* pada saat Sprint 1; dijadwalkan aktif pada Sprint 2.

| ID | Modul | Skenario | Ekspektasi | Status |
|---|---|---|---|---|
| UT-12 | Penjualan Telur (Sprint 2) | `GET /api/v1/penjualan-telur` mengembalikan metadata paginasi | HTTP 200 + `data`, `totalRows`, `totalPages`, `currentPage` | Skipped |
| UT-13 | Upload Bukti (Sprint 2) | Menolak file berbahaya (`.pdf`, `.exe`, `.txt`) | HTTP 400, pesan error format/mime | Skipped |
| UT-14 | Upload Bukti (Sprint 2) | Menolak gambar > 2 MB | HTTP 400, pesan error ukuran | Skipped |

## 4. Planned Tests - Auth Middleware (Sprint 2)

`server/src/middlewares/verifyToken.js` belum memiliki test. Middleware ini melindungi seluruh rute privat; coverage saat ini 0%. Akan ditulis oleh Mea Inta Rohmah (Backend & Database Engineer) di `server/tests/verifyToken.test.js`.

| ID | Modul | Skenario | Ekspektasi | Status |
|---|---|---|---|---|
| UT-15 | Auth/Middleware | Request tanpa header `Authorization` | HTTP 401 | Planned |
| UT-16 | Auth/Middleware | Header bukan format `Bearer <token>` | HTTP 401 | Planned |
| UT-17 | Auth/Middleware | `JWT_SECRET` tidak diset | HTTP 500 | Planned |
| UT-18 | Auth/Middleware | Token invalid / expired | HTTP 401 | Planned |
| UT-19 | Auth/Middleware | Token valid | `next()` dipanggil, `req.user` terisi | Planned |

## 5. Ringkasan

| Kategori | Jumlah |
|---|---|
| Passed (test nyata, menguji kode aplikasi) | 11 |
| Skipped (Sprint 2, menunggu endpoint backend) | 3 |
| Planned (Sprint 2, middleware verifyToken) | 5 |
| Total skenario test yang berjalan dan lulus saat ini | 11 |

> Seluruh skenario "Passed" berlaku untuk alur **Login** dan **Pendaftaran Akun oleh Owner** (bukan registrasi publik). Aplikasi tidak memiliki endpoint registrasi mandiri.

## 6. Perubahan pada Sprint 1

### 6.1 Test theater dihapus

Dua test berikut telah dihapus dari `server/tests/auth.test.js` karena hanya menguji regex dan array yang didefinisikan di dalam file test itu sendiri (bukan kode aplikasi):

- UT-08 (lama) "Validasi format username pengguna" — regex lokal
- UT-09 (lama) "Validasi peran pengguna (Admin/Karyawan/Kasir)" — array lokal

Cakupan validasi input kini sepenuhnya dicakup oleh UT-02 (field kosong → HTTP 400), UT-03 (username duplikat → HTTP 409), dan UT-08 (role tidak valid → HTTP 400) yang menguji validasi di controller.

### 6.2 Penambahan RBAC

Setelah penambahan middleware `authorizeRole` pada PR #65, ditambahkan tiga skenario yang menguji kode aplikasi secara nyata:

- UT-08: role tidak valid ditolak (HTTP 400)
- UT-09: request tanpa token (HTTP 401)
- UT-10: request dengan token non-owner (HTTP 403)

## 7. Catatan

- Verifikasi lokal: `cd server && npm test` — **11 passed, 3 skipped, 14 total** (10 di `auth.test.js`, 1 di `crud_upload.test.js`).
- Verifikasi CI: setiap PR ke `main` menjalankan `npm test` via `.github/workflows/ci.yml`. URL run dilampirkan di kolom Bukti.
- CI juga menjalankan job client (`client-test-and-build`) yang mengeksekusi Vitest untuk `client/src/utils/*.test.js` (10 file, 160 test).
- Coverage: `npm run test:coverage` belum tersedia di `server/package.json`; akan ditambahkan Sprint 2.