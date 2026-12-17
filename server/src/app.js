const express = require("express");
const cors = require("cors"); // BARU
const pool = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const pengeluaranRoutes = require("./routes/pengeluaranRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");

const app = express();

// BARU: izinkan klien (React) memanggil API ini
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
  })
);

app.use(express.json());

app.get("/", (req, res) => {
  res.json({
    message: "Server berjalan"
  });
});

app.get("/api/v1/health", async (req, res) => {
  try {
    const hasil = await pool.query(
      "SELECT now() AS waktu, current_database() AS db"
    );
    res.json({
      status: "ok",
      database: hasil.rows[0].db,
      waktu: hasil.rows[0].waktu
    });
  } catch (error) {
    console.error("Health check gagal:", error.message);
    res.status(500).json({
      status: "error",
      message: "Tidak dapat terhubung ke database"
    });
  }
});

app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/pengeluaran", pengeluaranRoutes);
app.use("/api/v1/dashboard", dashboardRoutes);

module.exports = app;