const { getDb } = require("./_lib/mongo");
const { getSessionFromReq } = require("./_lib/auth");
const { STARTER_ITEMS, WELCOME_COINS } = require("./_lib/catalog");
const msLib = require("./_lib/ms");

module.exports = async (req, res) => {
  if (req.query && req.query.__fn === "ms") {
    return msLib.handler(req, res);
  }
  if (req.method !== "GET") {
    return res.status(405).json({ error: "Method not allowed" });
  }
  try {
    const sess = getSessionFromReq(req);
    if (!sess) {
      return res.status(401).json({ error: "Brak aktywnej sesji." });
    }
    const db = await getDb();
    const users = db.collection("users");
    const usernameLower = String(sess.username || "").toLowerCase();
    const user = await users.findOne({ usernameLower }, { projection: { passwordHash: 0 } });
    if (!user) {
      return res.status(401).json({ error: "Konto nie istnieje." });
    }
    if (user.banned === true) {
      return res.status(403).json({ error: "Konto zostało zablokowane przez administratora." });
    }
    const claimed = Array.isArray(user.claimedItems) && user.claimedItems.length > 0
      ? user.claimedItems
      : STARTER_ITEMS;
    const coins = typeof user.coins === "number" ? user.coins : WELCOME_COINS;

    let msInfo = { linked: false };
    if (user.msLink && user.msLink.mcName) {
      msInfo = { linked: true, mcName: user.msLink.mcName, mcUuid: user.msLink.mcUuid };
      if (req.query && req.query.includeMs === "1") {
        let link = user.msLink;
        if (Date.now() - (link.updatedAt || 0) > 1000 * 60 * 60 * 12) {
          const refreshed = await msLib.refreshMsLink(link).catch(() => null);
          if (refreshed) {
            link = refreshed;
            await users.updateOne({ usernameLower }, { $set: { msLink: link } });
          }
        }
        msInfo = {
          linked: true,
          mcName: link.mcName,
          mcUuid: link.mcUuid,
          accessToken: link.accessToken,
        };
      }
    }

    return res.status(200).json({
      user: {
        username: user.username,
        role: user.role || "user",
        skinBase64: user.skinBase64 || null,
        claimedItems: claimed,
        coins,
        ms: msInfo,
        createdAt: user.createdAt,
      },
    });
  } catch (err) {
    console.error("me error:", err);
    return res.status(500).json({ error: "Błąd serwera." });
  }
};
