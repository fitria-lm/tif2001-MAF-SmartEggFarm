const pool = require("../config/db");

const ambilRingkasan = async (req, res) => {
  try {
    const hasil = await pool.query(`
      SELECT
        (SELECT COUNT(*) FROM kandang)::int AS total_kandang,
        (SELECT COALESCE(SUM(populasi_awal), 0) FROM kandang)::int AS populasi_awal,
        (SELECT COALESCE(SUM(jumlah), 0) FROM kematian)::int AS total_kematian,
        (SELECT COALESCE(SUM(jumlah_telur), 0) FROM panen_detail)::int AS total_telur,
        (SELECT COALESCE(SUM(berat_panen_kg), 0) FROM panen_detail)::float8 AS total_panen_kg,
        (SELECT COALESCE(SUM(berat_kg * harga_per_kg), 0) FROM order_telur)::float8 AS total_penjualan,
        (SELECT COALESCE(SUM(nominal), 0) FROM pengeluaran)::int AS total_pengeluaran
    `);

    const data = hasil.rows[0];
    data.populasi_saat_ini = data.populasi_awal - data.total_kematian;
    data.laba_kotor = data.total_penjualan - data.total_pengeluaran;

    res.json({ data });
  } catch (error) {
    console.error("Dashboard gagal:", error.message);
    res.status(500).json({ message: "Gagal mengambil ringkasan dasbor" });
  }
};

module.exports = { ambilRingkasan };