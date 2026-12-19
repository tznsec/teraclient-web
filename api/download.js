const { getSessionFromReq } = require("./_lib/auth");

const FILE_ENV_MAP = {
  "setup": "DOWNLOAD_URL_SETUP",
  "launcher": "DOWNLOAD_URL_LAUNCHER",
};

module.exports = async (req, res) => {
  if (req.method !== "GET") {
    return res.status(405).json({ error: "Method not allowed" });
  }
  const sess = getSessionFromReq(req);
  if (!sess) {
    return res.status(401).json({ error: "Zaloguj się do TeraAccount, aby pobierać pliki." });
  }
  const key = String(req.query.file || "").trim();
  const envKey = FILE_ENV_MAP[key];
  if (!envKey) {
    return res.status(404).json({ error: "Nieznany plik." });
  }
  const url = process.env[envKey];
  if (!url) {
    return res.status(503).json({ error: `Brak skonfigurowanego linku (${envKey}).` });
  }
  res.setHeader("Cache-Control", "no-store");
  return res.redirect(302, url);
};
