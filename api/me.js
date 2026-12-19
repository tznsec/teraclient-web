const { getDb } = require("./_lib/mongo");
const { getSessionFromReq } = require("./_lib/auth");
const { STARTER_ITEMS, WELCOME_COINS } = require("./_lib/catalog");

module.exports = async (req, res) => {
  if (req.method !== "GET") {
    return res.status(405).json({ error: "Method not allowed" });
  }
  try {
    const sess = getSessionFromReq(req);
    if (!sess) {
      return res.status(401).json({ error: "Brak aktywnej sesji." });
    }
    const db = await getDb();
    const user = await db
      .collection("users")
      .findOne({ usernameLower: String(sess.username || "").toLowerCase() }, { projection: { passwordHash: 0 } });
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
    return res.status(200).json({
      user: {
        username: user.username,
        role: user.role || "user",
        skinBase64: user.skinBase64 || null,
        claimedItems: claimed,
        coins,
        createdAt: user.createdAt,
      },
    });
  } catch (err) {
    console.error("me error:", err);
    return res.status(500).json({ error: "Błąd serwera." });
  }
};
