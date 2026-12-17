const express = require("express");
const router = express.Router();

const { ambilRingkasan } = require("../controllers/dashboardController");
const verifyToken = require("../middlewares/verifyToken");

router.get("/", verifyToken, ambilRingkasan);

module.exports = router;