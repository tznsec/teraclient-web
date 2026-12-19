const { getDb } = require("./_lib/mongo");
const { getSessionFromReq, readJsonBody } = require("./_lib/auth");
const { PRICE_MAP, STARTER_ITEMS, WELCOME_COINS } = require("./_lib/catalog");

module.exports = async (req, res) => {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }
  try {
    const sess = getSessionFromReq(req);
    if (!sess) return res.status(401).json({ error: "Musisz być zalogowany." });

    const body = await readJsonBody(req);
    const key = String(body.item || "");
    if (!PRICE_MAP.has(key)) {
      return res.status(400).json({ error: "Nieznany dodatek." });
    }
    const price = PRICE_MAP.get(key);

    const db = await getDb();
    const users = db.collection("users");
    const usernameLower = String(sess.username || "").toLowerCase();
    const user = await users.findOne(
      { usernameLower },
      { projection: { coins: 1, claimedItems: 1, banned: 1 } }
    );
    if (!user) return res.status(404).json({ error: "Konto nie istnieje." });
    if (user.banned === true) return res.status(403).json({ error: "Konto zablokowane." });

    const claimed = Array.isArray(user.claimedItems) ? user.claimedItems : [...STARTER_ITEMS];
    const coins = typeof user.coins === "number" ? user.coins : WELCOME_COINS;

    if (claimed.includes(key)) {
      return res.status(200).json({ ok: true, coins, claimedItems: claimed });
    }
    if (coins < price) {
      return res.status(402).json({
        error: `Brakuje ${price - coins} TeraCoins (wymagane: ${price} TC).`,
        coins,
      });
    }

    const nextCoins = coins - price;
    const nextClaimed = Array.from(new Set([...STARTER_ITEMS, ...claimed, key]));
    await users.updateOne(
      { usernameLower },
      { $set: { coins: nextCoins, claimedItems: nextClaimed } }
    );

    return res.status(200).json({ ok: true, coins: nextCoins, claimedItems: nextClaimed });
  } catch (err) {
    console.error("claim error:", err);
    return res.status(500).json({ error: "Błąd zakupu dodatku." });
  }
};
