const multer = require("multer");

const MIME_DIIZINKAN = ["image/jpeg", "image/png", "image/webp"];
const BATAS_UKURAN = 2 * 1024 * 1024; // 2 MB

// Berkas ditampung di memori (buffer), tidak ditulis ke disk server
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: BATAS_UKURAN },
  fileFilter: (req, file, cb) => {
    if (MIME_DIIZINKAN.includes(file.mimetype)) return cb(null, true);
    cb(new Error("TIPE_BERKAS_TIDAK_VALID"));
  },
});

const unggahBukti = (req, res, next) => {
  upload.single("bukti")(req, res, (err) => {
    if (!err) return next();
    if (err.code === "LIMIT_FILE_SIZE") {
      return res.status(400).json({ message: "Ukuran berkas maksimal 2 MB" });
    }
    if (err.message === "TIPE_BERKAS_TIDAK_VALID") {
      return res
        .status(400)
        .json({ message: "Tipe berkas harus JPEG, PNG, atau WebP" });
    }
    console.error("Unggah gagal:", err.message);
    return res.status(500).json({ message: "Terjadi kesalahan pada server" });
  });
};

module.exports = unggahBukti;