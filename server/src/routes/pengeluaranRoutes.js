const express = require("express");
const router = express.Router();
const verifyToken = require("../middlewares/verifyToken");
const authorizeRole = require("../middlewares/authorizeRole");
const unggahBukti = require("../middlewares/unggahBukti");
const {
  daftar,
  detail,
  tambah,
  ubah,
  hapus,
} = require("../controllers/pengeluaranController");

// Pengeluaran operasional hanya boleh diakses owner
router.use(verifyToken, authorizeRole("owner"));

router.get("/", daftar);
router.get("/:id", detail);
router.post("/", unggahBukti, tambah);
router.put("/:id", unggahBukti, ubah);
router.delete("/:id", hapus);

module.exports = router;