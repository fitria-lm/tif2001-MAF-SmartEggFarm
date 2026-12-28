const pool = require("../config/db");
const cloudinary = require("../config/cloudinary");

// tanggal dikirim sebagai teks YYYY-MM-DD agar tidak bergeser oleh zona waktu
const KOLOM =
  "id_pengeluaran, to_char(tanggal, 'YYYY-MM-DD') AS tanggal, kategori, keterangan, nominal, jenis_bahan, jumlah_kg, bukti_url, created_at, updated_at";

const unggahKeCloudinary = (buffer) =>
  new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: "smart-egg-farm/pengeluaran", resource_type: "image" },
      (err, hasil) => (err ? reject(err) : resolve(hasil.secure_url))
    );
    stream.end(buffer);
  });

const idValid = (id) => Number.isInteger(Number(id)) && Number(id) > 0;

const daftar = async (req, res) => {
  try {
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 10, 1), 100);
    const offset = (page - 1) * limit;

    const kondisi = [];
    const nilai = [];
    if (req.query.search) {
      nilai.push(`%${req.query.search}%`);
      kondisi.push(
        `(keterangan ILIKE $${nilai.length} OR kategori ILIKE $${nilai.length})`
      );
    }
    if (req.query.kategori) {
      nilai.push(req.query.kategori);
      // LOWER di kedua sisi agar filter tidak membedakan huruf besar dan kecil
      kondisi.push(`LOWER(kategori) = LOWER($${nilai.length})`);
    }
    const where = kondisi.length ? `WHERE ${kondisi.join(" AND ")}` : "";

    const total = await pool.query(
      `SELECT COUNT(*)::int AS total FROM pengeluaran ${where}`,
      nilai
    );
    const hasil = await pool.query(
      `SELECT ${KOLOM} FROM pengeluaran ${where}
       ORDER BY pengeluaran.tanggal DESC, id_pengeluaran DESC
       LIMIT $${nilai.length + 1} OFFSET $${nilai.length + 2}`,
      [...nilai, limit, offset]
    );

    const totalRows = total.rows[0].total;
    res.json({
      data: hasil.rows,
      pagination: {
        totalRows,
        totalPages: Math.ceil(totalRows / limit),
        currentPage: page,
        limit,
      },
    });
  } catch (error) {
    console.error("Daftar pengeluaran gagal:", error.message);
    res.status(500).json({ message: "Terjadi kesalahan pada server" });
  }
};

const detail = async (req, res) => {
  if (!idValid(req.params.id)) {
    return res.status(400).json({ message: "ID tidak valid" });
  }
  try {
    const hasil = await pool.query(
      `SELECT ${KOLOM} FROM pengeluaran WHERE id_pengeluaran = $1`,
      [req.params.id]
    );
    if (hasil.rows.length === 0) {
      return res.status(404).json({ message: "Data tidak ditemukan" });
    }
    res.json({ data: hasil.rows[0] });
  } catch (error) {
    console.error("Detail pengeluaran gagal:", error.message);
    res.status(500).json({ message: "Terjadi kesalahan pada server" });
  }
};

const tambah = async (req, res) => {
  const { tanggal, kategori, keterangan, nominal, jenis_bahan, jumlah_kg } =
    req.body;
  if (!tanggal || !kategori || !nominal) {
    return res
      .status(400)
      .json({ message: "Tanggal, kategori, dan nominal wajib diisi" });
  }
  if (!Number.isInteger(Number(nominal)) || Number(nominal) <= 0) {
    return res
      .status(400)
      .json({ message: "Nominal harus bilangan bulat positif" });
  }
  if (jumlah_kg && !(Number(jumlah_kg) > 0)) {
    return res.status(400).json({ message: "Jumlah kg harus lebih dari 0" });
  }
  try {
    const buktiUrl = req.file ? await unggahKeCloudinary(req.file.buffer) : null;
    const hasil = await pool.query(
      `INSERT INTO pengeluaran
         (tanggal, kategori, keterangan, nominal, jenis_bahan, jumlah_kg, bukti_url)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING ${KOLOM}`,
      [
        tanggal,
        kategori.trim(),
        keterangan || null,
        Number(nominal),
        jenis_bahan || null,
        jumlah_kg ? Number(jumlah_kg) : null,
        buktiUrl,
      ]
    );
    res
      .status(201)
      .json({ message: "Pengeluaran berhasil dicatat", data: hasil.rows[0] });
  } catch (error) {
    console.error("Tambah pengeluaran gagal:", error.message);
    res.status(500).json({ message: "Terjadi kesalahan pada server" });
  }
};

const ubah = async (req, res) => {
  if (!idValid(req.params.id)) {
    return res.status(400).json({ message: "ID tidak valid" });
  }
  try {
    const lama = await pool.query(
      `SELECT ${KOLOM} FROM pengeluaran WHERE id_pengeluaran = $1`,
      [req.params.id]
    );
    if (lama.rows.length === 0) {
      return res.status(404).json({ message: "Data tidak ditemukan" });
    }
    const data = { ...lama.rows[0], ...req.body };
    if (!Number.isInteger(Number(data.nominal)) || Number(data.nominal) <= 0) {
      return res
        .status(400)
        .json({ message: "Nominal harus bilangan bulat positif" });
    }
    const buktiUrl = req.file
      ? await unggahKeCloudinary(req.file.buffer)
      : lama.rows[0].bukti_url;

    const hasil = await pool.query(
      `UPDATE pengeluaran
          SET tanggal = $1, kategori = $2, keterangan = $3, nominal = $4,
              jenis_bahan = $5, jumlah_kg = $6, bukti_url = $7, updated_at = now()
        WHERE id_pengeluaran = $8
        RETURNING ${KOLOM}`,
      [
        data.tanggal,
        data.kategori,
        data.keterangan || null,
        Number(data.nominal),
        data.jenis_bahan || null,
        data.jumlah_kg ? Number(data.jumlah_kg) : null,
        buktiUrl,
        req.params.id,
      ]
    );
    res.json({
      message: "Pengeluaran berhasil diperbarui",
      data: hasil.rows[0],
    });
  } catch (error) {
    console.error("Ubah pengeluaran gagal:", error.message);
    res.status(500).json({ message: "Terjadi kesalahan pada server" });
  }
};

const hapus = async (req, res) => {
  if (!idValid(req.params.id)) {
    return res.status(400).json({ message: "ID tidak valid" });
  }
  try {
    const hasil = await pool.query(
      "DELETE FROM pengeluaran WHERE id_pengeluaran = $1 RETURNING id_pengeluaran",
      [req.params.id]
    );
    if (hasil.rows.length === 0) {
      return res.status(404).json({ message: "Data tidak ditemukan" });
    }
    res.json({ message: "Pengeluaran berhasil dihapus" });
  } catch (error) {
    console.error("Hapus pengeluaran gagal:", error.message);
    res.status(500).json({ message: "Terjadi kesalahan pada server" });
  }
};

module.exports = { daftar, detail, tambah, ubah, hapus };