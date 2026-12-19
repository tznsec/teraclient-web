const crypto = require("crypto");

const COOKIE_NAME = "tera_session";

function getSecret() {
  const s = process.env.SESSION_SECRET;
  if (s && s.length >= 16) return s;
  throw new Error("SESSION_SECRET must be set (min 16 chars)");
}

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

function verifyPassword(password, stored) {
  if (!stored || !stored.includes(":")) return false;
  const [salt, keyHex] = stored.split(":");
  const key = Buffer.from(keyHex, "hex");
  const derived = crypto.scryptSync(password, salt, 64);
  if (key.length !== derived.length) return false;
  return crypto.timingSafeEqual(key, derived);
}

function signToken(payload) {
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const sig = crypto.createHmac("sha256", getSecret()).update(body).digest("base64url");
  return `${body}.${sig}`;
}

function verifyToken(token) {
  if (!token || typeof token !== "string") return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [body, sig] = parts;
  const expected = crypto.createHmac("sha256", getSecret()).update(body).digest();
  const actual = Buffer.from(sig, "base64url");
  if (expected.length !== actual.length || !crypto.timingSafeEqual(expected, actual)) {
    return null;
  }
  try {
    const data = JSON.parse(Buffer.from(body, "base64url").toString("utf8"));
    if (data.exp && Date.now() > data.exp) return null;
    return data;
  } catch (_) {
    return null;
  }
}

function parseCookies(req) {
  const hdr = req.headers.cookie || "";
  const out = {};
  for (const part of hdr.split(";")) {
    const idx = part.indexOf("=");
    if (idx > 0) {
      out[part.slice(0, idx).trim()] = decodeURIComponent(part.slice(idx + 1).trim());
    }
  }
  return out;
}

function getSessionFromReq(req) {
  const auth = req.headers.authorization || "";
  if (auth.startsWith("Bearer ")) {
    const data = verifyToken(auth.slice(7).trim());
    if (data) return data;
  }
  const cookies = parseCookies(req);
  if (cookies[COOKIE_NAME]) {
    return verifyToken(cookies[COOKIE_NAME]);
  }
  return null;
}

function setSessionCookie(res, token) {
  const maxAge = 60 * 60 * 24 * 30;
  res.setHeader(
    "Set-Cookie",
    `${COOKIE_NAME}=${encodeURIComponent(token)}; HttpOnly; Path=/; Max-Age=${maxAge}; SameSite=Lax; Secure`
  );
}

function clearSessionCookie(res) {
  res.setHeader(
    "Set-Cookie",
    `${COOKIE_NAME}=; HttpOnly; Path=/; Max-Age=0; SameSite=Lax; Secure`
  );
}

function isValidSkinDataUrl(dataUrl) {
  if (!dataUrl || typeof dataUrl !== "string") return false;
  if (!dataUrl.startsWith("data:image/png;base64,")) return false;
  if (dataUrl.length > 350_000) return false; // max ~250KB PNG
  const b64 = dataUrl.slice("data:image/png;base64,".length);
  const buf = Buffer.from(b64, "base64");
  if (buf.length < 24) return false;
  // Check PNG magic header: 89 50 4E 47 0D 0A 1A 0A
  return buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47;
}

async function readJsonBody(req) {
  if (req.body && typeof req.body === "object") return req.body;
  return new Promise((resolve, reject) => {
    let raw = "";
    req.on("data", (chunk) => {
      raw += chunk;
      if (raw.length > 600_000) reject(new Error("Payload too large"));
    });
    req.on("end", () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch (e) {
        reject(e);
      }
    });
    req.on("error", reject);
  });
}

module.exports = {
  hashPassword,
  verifyPassword,
  signToken,
  verifyToken,
  getSessionFromReq,
  setSessionCookie,
  clearSessionCookie,
  isValidSkinDataUrl,
  readJsonBody,
};
