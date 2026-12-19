const { getDb } = require("./_lib/mongo");
const { getSessionFromReq } = require("./_lib/auth");
const { WELCOME_COINS } = require("./_lib/catalog");

// Awards TeraCoins for playtime (10 coins per 60s, max 60 per heartbeat).
module.exports = async (req, res) => {
  if (req.method !== "POST" && req.method !== "GET") {
    return res.status(405).json({ error: "Method not allowed" });
  }
  try {
    const sess = getSessionFromReq(req);
    if (!sess) return res.status(401).json({ error: "Musisz być zalogowany." });

    const db = await getDb();
    const users = db.collection("users");
    const usernameLower = String(sess.username || "").toLowerCase();
    const user = await users.findOne({ usernameLower }, { projection: { coins: 1, lastCoinAt: 1, banned: 1 } });
    if (!user) return res.status(404).json({ error: "Konto nie istnieje." });
    if (user.banned === true) return res.status(403).json({ error: "Konto zablokowane." });

    const currentCoins = typeof user.coins === "number" ? user.coins : WELCOME_COINS;

    if (req.method === "GET") {
      return res.status(200).json({ coins: currentCoins });
    }

    const now = Date.now();
    const last = user.lastCoinAt ? new Date(user.lastCoinAt).getTime() : 0;
    const elapsedMin = last > 0 ? Math.floor((now - last) / 60000) : 1;
    if (elapsedMin < 1) {
      return res.status(200).json({ coins: currentCoins, earned: 0, waitSec: Math.ceil((60000 - (now - last)) / 1000) });
    }
    const earned = Math.min(60, elapsedMin * 10);
    const nextCoins = currentCoins + earned;
    await users.updateOne(
      { usernameLower },
      { $set: { coins: nextCoins, lastCoinAt: new Date(now) } }
    );
    return res.status(200).json({ coins: nextCoins, earned });
  } catch (err) {
    console.error("coins error:", err);
    return res.status(500).json({ error: "Błąd naliczania TeraCoins." });
  }
};
