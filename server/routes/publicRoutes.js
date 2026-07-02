const express = require("express");
const router = express.Router();
const { getFormBySlug, submitResponse, uploadFile } = require("../controllers/publicController");
const multer = require("multer");
const path = require("path");
const fs = require("fs");

// Ensure uploads directory exists
const uploadDir = path.join(__dirname, "../../uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  },
});
const upload = multer({ storage: storage });

// Public access (no auth needed)
router.get("/:slug", getFormBySlug);
router.post("/:slug/responses", submitResponse);
router.post("/:slug/upload", upload.single("file"), uploadFile);

module.exports = router;
