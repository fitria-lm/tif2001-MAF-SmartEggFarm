require("dotenv").config();
const cloudinary = require("cloudinary").v2;

// Konfigurasi dibaca otomatis dari CLOUDINARY_URL pada .env
cloudinary.config({ secure: true });

module.exports = cloudinary;