const express = require("express");
const router = express.Router();

const { register, login } = require("../controllers/authController");
const verifyToken = require("../middlewares/verifyToken");
const authorizeRole = require("../middlewares/authorizeRole");

router.post("/register", verifyToken, authorizeRole("owner"), register);
router.post("/login", login);

module.exports = router;