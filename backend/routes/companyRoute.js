const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const companyController = require("../controllers/companyController");

const router = express.Router();

// Setup upload directory path
const uploadDir = path.join(__dirname, "../uploads");

// Make sure upload folder exists
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir);
}

// Multer storage config (put your code here)
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const ext = path.extname(file.originalname);
    const uniqueName = `logo_${Date.now()}${ext}`;
    cb(null, uniqueName);
  },
});

// Create multer upload instance using storage config
const upload = multer({ storage });

// Routes
router.get("/", companyController.getCompany);
router.post("/", upload.single("logo"), companyController.addOrUpdateCompany);

module.exports = router;
