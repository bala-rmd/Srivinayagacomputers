const express = require("express");
const router = express.Router();
const {
  checkPassword,
  createAdminToken,
  requireAdmin
} = require("../middleware/adminAuth");

const MAX_ATTEMPTS = 5;
const WINDOW_MS = 15 * 60 * 1000;
const failedAttempts = new Map();

function getClientKey(req) {
  return req.ip || req.socket?.remoteAddress || "unknown";
}

function getAttemptRecord(key) {
  const now = Date.now();
  const record = failedAttempts.get(key);
  if (!record || now > record.resetAt) {
    return null;
  }
  return record;
}

router.post("/login", (req, res) => {
  const key = getClientKey(req);
  const existing = getAttemptRecord(key);

  if (existing && existing.count >= MAX_ATTEMPTS) {
    const retryMinutes = Math.ceil((existing.resetAt - Date.now()) / 60000);
    return res.status(429).json({
      message: `Too many failed login attempts. Try again in ${retryMinutes} minute(s).`
    });
  }

  const { password } = req.body || {};

  if (!checkPassword(password)) {
    const nextCount = existing ? existing.count + 1 : 1;
    failedAttempts.set(key, {
      count: nextCount,
      resetAt: existing ? existing.resetAt : Date.now() + WINDOW_MS
    });
    return res.status(401).json({ message: "Invalid admin password." });
  }

  failedAttempts.delete(key);
  const token = createAdminToken();
  res.json({ token });
});

router.get("/verify", requireAdmin, (req, res) => {
  res.json({ ok: true, role: "admin" });
});

module.exports = router;
