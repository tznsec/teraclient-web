const { getDb } = require("./mongo");
const { getSessionFromReq, readJsonBody } = require("./auth");

const LEGACY_MS_CLIENT_ID = "00000000402b5328";
const LEGACY_MS_REDIRECT_URI = "https://login.live.com/oauth20_desktop.srf";
const AUTO_REDIRECT_URI = "https://teraclient.vercel.app/api/ms";

function customClientId() {
  return String(process.env.MS_CLIENT_ID || "").trim();
}
function customClientSecret() {
  return String(process.env.MS_CLIENT_SECRET || "").trim();
}

function extractCode(input) {
  const s = String(input || "").trim();
  if (!s) return null;
  const idx = s.indexOf("code=");
  if (idx >= 0) {
    const rest = s.slice(idx + 5);
    const raw = rest.split("&")[0].trim();
    if (!raw) return null;
    try {
      return decodeURIComponent(raw);
    } catch {
      return raw;
    }
  }
  if (!s.includes("http") && s.length >= 12) return s;
  return null;
}

async function postJson(url, body, headers = {}) {
  const r = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json", ...headers },
    body: JSON.stringify(body),
  });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(data.errorMessage || data.error || `HTTP ${r.status}`);
  return data;
}

async function completeMcChain(msAccess, msRefresh) {
  const xbl = await postJson("https://user.auth.xboxlive.com/user/authenticate", {
    Properties: { AuthMethod: "RPS", SiteName: "user.auth.xboxlive.com", RpsTicket: `d=${msAccess}` },
    RelyingParty: "http://auth.xboxlive.com",
    TokenType: "JWT",
  });
  const xblToken = xbl.Token;
  const uhs = xbl.DisplayClaims && xbl.DisplayClaims.xui && xbl.DisplayClaims.xui[0] && xbl.DisplayClaims.xui[0].uhs;
  if (!xblToken || !uhs) throw new Error("Błąd Xbox Live auth.");

  const xsts = await postJson("https://xsts.auth.xboxlive.com/xsts/authorize", {
    Properties: { SandboxId: "RETAIL", UserTokens: [xblToken] },
    RelyingParty: "rp://api.minecraftservices.com/",
    TokenType: "JWT",
  });
  if (!xsts.Token) throw new Error("Błąd XSTS auth.");

  const mc = await postJson("https://api.minecraftservices.com/authentication/login_with_xbox", {
    identityToken: `XBL3.0 x=${uhs};${xsts.Token}`,
  });
  if (!mc.access_token) throw new Error("Błąd logowania do Minecraft Services.");

  const profRes = await fetch("https://api.minecraftservices.com/minecraft/profile", {
    headers: { Authorization: `Bearer ${mc.access_token}` },
  });
  if (!profRes.ok) throw new Error("To konto Microsoft nie posiada profilu Minecraft Java.");
  const prof = await profRes.json();
  if (!prof.name || !prof.id) throw new Error("Brak nicku lub UUID Minecraft.");

  return {
    mcName: prof.name,
    mcUuid: prof.id,
    accessToken: mc.access_token,
    refreshToken: msRefresh || "",
    updatedAt: Date.now(),
  };
}

async function exchangeCode(code, useCustom) {
  if (useCustom && customClientId()) {
    const form = new URLSearchParams({
      client_id: customClientId(),
      code,
      grant_type: "authorization_code",
      redirect_uri: AUTO_REDIRECT_URI,
      scope: "XboxLive.signin offline_access",
    });
    if (customClientSecret()) form.set("client_secret", customClientSecret());
    const r = await fetch("https://login.microsoftonline.com/consumers/oauth2/v2.0/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: form.toString(),
    });
    const tok = await r.json().catch(() => ({}));
    if (!r.ok || !tok.access_token) {
      throw new Error(tok.error_description || "Błąd automatycznego logowania Microsoft.");
    }
    return completeMcChain(tok.access_token, tok.refresh_token || "");
  }
  const form = new URLSearchParams({
    client_id: LEGACY_MS_CLIENT_ID,
    code,
    grant_type: "authorization_code",
    redirect_uri: LEGACY_MS_REDIRECT_URI,
  });
  const r = await fetch("https://login.live.com/oauth20_token.srf", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: form.toString(),
  });
  const tok = await r.json().catch(() => ({}));
  if (!r.ok || !tok.access_token) {
    throw new Error(tok.error_description || "Nieprawidłowy lub wygasły kod Microsoft.");
  }
  return completeMcChain(tok.access_token, tok.refresh_token || "");
}

async function refreshMsLink(msLink) {
  if (!msLink || !msLink.refreshToken) return null;
  if (msLink.mode === "auto" && customClientId()) {
    const form = new URLSearchParams({
      client_id: customClientId(),
      refresh_token: msLink.refreshToken,
      grant_type: "refresh_token",
      redirect_uri: AUTO_REDIRECT_URI,
      scope: "XboxLive.signin offline_access",
    });
    if (customClientSecret()) form.set("client_secret", customClientSecret());
    const r = await fetch("https://login.microsoftonline.com/consumers/oauth2/v2.0/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: form.toString(),
    });
    const tok = await r.json().catch(() => ({}));
    if (!r.ok || !tok.access_token) return null;
    const next = await completeMcChain(tok.access_token, tok.refresh_token || msLink.refreshToken);
    next.mode = "auto";
    return next;
  }
  const form = new URLSearchParams({
    client_id: LEGACY_MS_CLIENT_ID,
    refresh_token: msLink.refreshToken,
    grant_type: "refresh_token",
    redirect_uri: LEGACY_MS_REDIRECT_URI,
  });
  const r = await fetch("https://login.live.com/oauth20_token.srf", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: form.toString(),
  });
  const tok = await r.json().catch(() => ({}));
  if (!r.ok || !tok.access_token) return null;
  return completeMcChain(tok.access_token, tok.refresh_token || msLink.refreshToken);
}

async function handler(req, res) {
  try {
    const sess = getSessionFromReq(req);
    if (!sess) return res.status(401).json({ error: "Musisz być zalogowany do TeraAccount." });
    const db = await getDb();
    const users = db.collection("users");
    const usernameLower = String(sess.username || "").toLowerCase();

    if (req.method === "GET") {
      // 1-click automatic OAuth start
      if (req.query && req.query.start === "1") {
        if (!customClientId()) {
          return res.redirect(302, "/account?ms=need_azure");
        }
        const url =
          `https://login.microsoftonline.com/consumers/oauth2/v2.0/authorize` +
          `?client_id=${encodeURIComponent(customClientId())}` +
          `&response_type=code` +
          `&redirect_uri=${encodeURIComponent(AUTO_REDIRECT_URI)}` +
          `&scope=${encodeURIComponent("XboxLive.signin offline_access")}` +
          `&prompt=select_account`;
        return res.redirect(302, url);
      }
      // 1-click automatic OAuth callback from Microsoft
      if (req.query && req.query.code) {
        const msLink = await exchangeCode(String(req.query.code), true);
        msLink.mode = "auto";
        await users.updateOne({ usernameLower }, { $set: { msLink } });
        return res.redirect(302, `/account?ms=ok&mc=${encodeURIComponent(msLink.mcName)}`);
      }
      const u = await users.findOne({ usernameLower }, { projection: { msLink: 1 } });
      if (!u || !u.msLink || !u.msLink.mcName) {
        return res.status(200).json({ linked: false, autoAvailable: !!customClientId() });
      }
      return res.status(200).json({ linked: true, mcName: u.msLink.mcName, mcUuid: u.msLink.mcUuid, autoAvailable: !!customClientId() });
    }

    if (req.method === "POST") {
      const body = await readJsonBody(req);
      const code = extractCode(body.url || body.code || "");
      if (!code) return res.status(400).json({ error: "Wklej poprawny link z ?code=..." });
      const msLink = await exchangeCode(code, false);
      await users.updateOne({ usernameLower }, { $set: { msLink } });
      return res.status(200).json({ ok: true, linked: true, mcName: msLink.mcName, mcUuid: msLink.mcUuid });
    }

    if (req.method === "DELETE") {
      await users.updateOne({ usernameLower }, { $unset: { msLink: "" } });
      return res.status(200).json({ ok: true, linked: false });
    }

    return res.status(405).json({ error: "Method not allowed" });
  } catch (err) {
    console.error("ms link error:", err);
    return res.status(400).json({ error: err.message || "Błąd łączenia konta Microsoft." });
  }
}

module.exports = { handler, refreshMsLink };
