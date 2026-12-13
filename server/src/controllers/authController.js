const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const pool = require("../config/db");

const ROLE_VALID = ["owner", "pekerja", "kasir"];

const register = async (req, res) => {
  try {
    const { nama, username, password, role } = req.body;

    if (!nama || !username || !password || !role) {
      return res.status(400).json({
        message: "Nama, username, password, dan role wajib diisi"
      });
    }

    if (!ROLE_VALID.includes(role)) {
      return res.status(400).json({
        message: "Role tidak valid"
      });
    }

    const usernameNormal = username.trim().toLowerCase();

    const existingUser = await pool.query(
      "SELECT id FROM users WHERE username = $1",
      [usernameNormal]
    );

    if (existingUser.rows.length > 0) {
      return res.status(409).json({
        message: "Username sudah terdaftar"
      });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    await pool.query(
      `INSERT INTO users (nama, username, password, role)
       VALUES ($1, $2, $3, $4)`,
      [nama.trim(), usernameNormal, passwordHash, role]
    );

    return res.status(201).json({
      message: "Registrasi berhasil"
    });
  } catch (error) {
    console.error(error.message);

    return res.status(500).json({
      message: "Terjadi kesalahan pada server"
    });
  }
};

const login = async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({
        message: "Username dan password wajib diisi"
      });
    }

    const result = await pool.query(
      "SELECT id, nama, username, password, role FROM users WHERE username = $1",
      [username.trim().toLowerCase()]
    );

    const user = result.rows[0];

    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({
        message: "Username atau password salah"
      });
    }

    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET belum dikonfigurasi");
    }

    const token = jwt.sign(
      { id: user.id, username: user.username, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "24h" }
    );

    return res.status(200).json({
      message: "Login berhasil",
      token,
      user: {
        id: user.id,
        nama: user.nama,
        username: user.username,
        role: user.role
      }
    });
  } catch (error) {
    console.error(error.message);

    return res.status(500).json({
      message: "Terjadi kesalahan pada server"
    });
  }
};

module.exports = { register, login };