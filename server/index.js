require("dotenv").config();
const express = require("express");
const cors = require("cors");
const { PrismaClient } = require("@prisma/client");

const app = express();
const prisma = new PrismaClient({ errorFormat: 'minimal' });
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Serve uploaded files statically
const path = require("path");
app.use("/uploads", express.static(path.join(__dirname, "../uploads")));

// Basic health check route
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", message: "FormCraft API is running" });
});

// Routes
app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/forms", require("./routes/formRoutes"));
app.use("/api/public/forms", require("./routes/publicRoutes"));
app.use("/api/ai", require("./routes/aiRoutes"));

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: "Something went wrong!" });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
