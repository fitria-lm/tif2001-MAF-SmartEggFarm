// server/tests/crud_upload.test.js
const request = require('supertest');
const app = require('../src/app');

describe('Server Health & API Base Check', () => {
  test('GET / - Memastikan server Express merespons status 200', async () => {
    const res = await request(app).get('/');
    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty('message', 'Server berjalan');
  });
});

// Gunakan describe.skip selama endpoint CRUD & Upload belum di-merge oleh Backend (Mhs 2)
// Hapus ".skip" segera setelah PR endpoint dari Backend masuk ke main
describe.skip('Sprint 2 QA (Pending Backend PR): CRUD Bisnis Inti, Paginasi & Validasi Upload', () => {
  test('GET /api/v1/penjualan-telur - Mengembalikan metadata paginasi & filter pencarian', async () => {
    const res = await request(app)
      .get('/api/v1/penjualan-telur?search=omega&page=1&limit=10');
    
    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty('data');
    expect(res.body).toHaveProperty('totalRows');
    expect(res.body).toHaveProperty('totalPages');
    expect(res.body.currentPage).toBe(1);
  });

  test('POST /api/v1/pengeluaran/upload - Menolak file berbahaya (.pdf / .exe / .txt)', async () => {
    const fakePdfBuffer = Buffer.from('%PDF-1.4 dummy content');
    
    const res = await request(app)
      .post('/api/v1/pengeluaran/upload')
      .attach('bukti_transaksi', fakePdfBuffer, {
        filename: 'dokumen.pdf',
        contentType: 'application/pdf',
      });

    expect(res.statusCode).toBe(400);
    expect(res.body.message).toMatch(/format|mime|tidak didukung/i);
  });

  test('POST /api/v1/pengeluaran/upload - Menolak gambar berukuran lebih dari 2 MB', async () => {
    const oversizedBuffer = Buffer.alloc(2.5 * 1024 * 1024);

    const res = await request(app)
      .post('/api/v1/pengeluaran/upload')
      .attach('bukti_transaksi', oversizedBuffer, {
        filename: 'foto_besar.jpg',
        contentType: 'image/jpeg',
      });

    expect(res.statusCode).toBe(400);
    expect(res.body.message).toMatch(/2\s?MB|ukuran|terlalu besar/i);
  });
});