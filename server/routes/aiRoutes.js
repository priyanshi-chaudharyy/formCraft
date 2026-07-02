const express = require("express");
const router = express.Router();
const { generateFormAI } = require("../controllers/aiController");
const { protect } = require("../middleware/authMiddleware");

router.post("/generate-form", protect, generateFormAI);

module.exports = router;
