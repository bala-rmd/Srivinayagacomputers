const crypto = require("crypto");

const TOKEN_TTL_MS = 12 * 60 * 60 * 1000;

function getAdminSecret() {
  return process.env.ADMIN_PASSWORD || "";
}

function signToken(payload) {
  const secret = getAdminSecret();
  const data = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const sig = crypto
    .createHmac("sha256", secret)
    .update(data)
    .digest("base64url");
  return `${data}.${sig}`;
}

function verifyToken(token) {
  const secret = getAdminSecret();
  if (!secret || !token || typeof token !== "string") {
    return false;
  }

  const parts = token.split(".");
  if (parts.length !== 2) {
    return false;
  }

  const [data, sig] = parts;
  const expectedSig = crypto
    .createHmac("sha256", secret)
    .update(data)
    .digest("base64url");

  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (
    sigBuf.length !== expectedBuf.length ||
    !crypto.timingSafeEqual(sigBuf, expectedBuf)
  ) {
    return false;
  }

  try {
    const payload = JSON.parse(Buffer.from(data, "base64url").toString("utf8"));
    return Boolean(
      payload &&
        payload.role === "admin" &&
        typeof payload.exp === "number" &&
        payload.exp > Date.now()
    );
  } catch {
    return false;
  }
}

function checkPassword(password) {
  const secret = getAdminSecret();
  if (!secret || !password || typeof password !== "string") {
    return false;
  }

  const a = Buffer.from(password, "utf8");
  const b = Buffer.from(secret, "utf8");
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

function createAdminToken() {
  return signToken({
    role: "admin",
    exp: Date.now() + TOKEN_TTL_MS
  });
}

function requireAdmin(req, res, next) {
  if (!getAdminSecret()) {
    return res
      .status(503)
      .json({ message: "Admin access is not configured on the server." });
  }

  const authHeader = req.headers.authorization || "";
  const token = authHeader.startsWith("Bearer ")
    ? authHeader.slice(7).trim()
    : "";

  if (!verifyToken(token)) {
    return res.status(401).json({ message: "Admin authorization required." });
  }

  next();
}

module.exports = {
  checkPassword,
  createAdminToken,
  verifyToken,
  requireAdmin
};
