const fs = require("fs");
const path = require("path");
const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const mongoose = require("mongoose");
const connectDB = require("./config/db");

dotenv.config({ path: path.join(__dirname, ".env") });

const app = express();

app.use(cors());
app.use(express.json());

app.get("/api/health", (req, res) => {
  const dbConnected = mongoose.connection.readyState === 1;
  res.status(dbConnected ? 200 : 503).json({
    status: dbConnected ? "ok" : "degraded",
    database: dbConnected ? "connected" : "disconnected"
  });
});

app.use("/api/admin", require("./routes/adminRoutes"));
app.use("/api/products", require("./routes/productRoutes"));

app.use("/api", (req, res) => {
  res.status(404).json({ message: "API route not found." });
});

const buildDir = path.join(__dirname, "../build");
const indexHtml = path.join(buildDir, "index.html");

if (fs.existsSync(indexHtml)) {
  app.use(express.static(buildDir));

  // Express 5-safe SPA fallback for client-side routes (e.g. /products, /admin)
  app.use((req, res, next) => {
    if (
      req.method === "GET" &&
      req.path !== "/api" &&
      !req.path.startsWith("/api/")
    ) {
      return res.sendFile(indexHtml);
    }
    next();
  });
} else {
  app.get("/", (req, res) => {
    res.send("Sri Vinayaga Computers API is running!");
  });
}

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();

  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
};

if (require.main === module) {
  startServer().catch((error) => {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  });
}

module.exports = app;
