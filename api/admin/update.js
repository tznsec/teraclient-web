const { getDb } = require("../_lib/mongo");
const { getSessionFromReq, readJsonBody } = require("../_lib/auth");

module.exports = async (req, res) => {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }
  try {
    const sess = getSessionFromReq(req);
    if (!sess) return res.status(401).json({ error: "Musisz być zalogowany." });

    const db = await getDb();
    const users = db.collection("users");
    const me = await users.findOne(
      { usernameLower: String(sess.username || "").toLowerCase() },
      { projection: { role: 1, banned: 1, usernameLower: 1 } }
    );
    if (!me || me.banned || me.role !== "admin") {
      return res.status(403).json({ error: "Tylko administrator ma dostęp." });
    }

    const body = await readJsonBody(req);
    const targetLower = String(body.username || "").trim().toLowerCase();
    if (!targetLower) return res.status(400).json({ error: "Brak nicku użytkownika." });

    const target = await users.findOne({ usernameLower: targetLower }, { projection: { role: 1, coins: 1, banned: 1, username: 1 } });
    if (!target) return res.status(404).json({ error: "Konto nie istnieje." });

    const $set = {};
    if (typeof body.banned === "boolean") {
      if (targetLower === me.usernameLower && body.banned) {
        return res.status(400).json({ error: "Nie możesz zablokować własnego konta admina." });
      }
      $set.banned = body.banned;
    }

    if (typeof body.coins === "number" && Number.isFinite(body.coins)) {
      $set.coins = Math.max(0, Math.floor(body.coins));
    } else if (typeof body.addCoins === "number" && Number.isFinite(body.addCoins)) {
      const cur = typeof target.coins === "number" ? target.coins : 0;
      $set.coins = Math.max(0, Math.floor(cur + body.addCoins));
    }

    if (Object.keys($set).length === 0) {
      return res.status(400).json({ error: "Brak zmian do zapisania." });
    }

    await users.updateOne({ usernameLower: targetLower }, { $set });
    const updated = await users.findOne(
      { usernameLower: targetLower },
      { projection: { username: 1, role: 1, coins: 1, banned: 1, claimedItems: 1 } }
    );

    return res.status(200).json({
      ok: true,
      user: {
        username: updated.username,
        role: updated.role || "user",
        coins: typeof updated.coins === "number" ? updated.coins : 0,
        banned: updated.banned === true,
        claimedCount: Array.isArray(updated.claimedItems) ? updated.claimedItems.length : 0,
      },
    });
  } catch (err) {
    console.error("admin/update error:", err);
    return res.status(500).json({ error: "Błąd aktualizacji konta." });
  }
};
