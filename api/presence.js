const { getDb } = require("./_lib/mongo");
const { getSessionFromReq, readJsonBody } = require("./_lib/auth");
const { STARTER_ITEMS } = require("./_lib/catalog");

// Active TeraClient players presence sync (lets friends see hats, wings & emotes on ANY server!)
module.exports = async (req, res) => {
  try {
    const db = await getDb();
    const col = db.collection("presence");

    if (req.method === "GET") {
      const cutoff = Date.now() - 45_000;
      const filter = { updatedAt: { $gte: cutoff } };
      const qNames = String(req.query.names || "").trim();
      if (qNames) {
        const list = qNames
          .split(",")
          .map((s) => s.trim().toLowerCase())
          .filter(Boolean)
          .slice(0, 64);
        if (list.length) filter.mcNameLower = { $in: list };
      }
      const docs = await col.find(filter, { projection: { _id: 0 } }).limit(200).toArray();
      res.setHeader("Cache-Control", "no-store");
      return res.status(200).json({ players: docs, serverTime: Date.now() });
    }

    if (req.method === "POST") {
      const sess = getSessionFromReq(req);
      if (!sess) return res.status(401).json({ error: "Brak autoryzacji." });

      const user = await db.collection("users").findOne(
        { usernameLower: String(sess.username || "").toLowerCase() },
        { projection: { username: 1, banned: 1, claimedItems: 1 } }
      );
      if (!user || user.banned) {
        return res.status(403).json({ error: "Konto niedostępne." });
      }

      const body = await readJsonBody(req);
      const mcName = String(body.mcName || "").trim().slice(0, 24);
      if (!mcName) return res.status(400).json({ error: "Brak nicku MC." });

      const owned = new Set([
        ...STARTER_ITEMS,
        ...(Array.isArray(user.claimedItems) ? user.claimedItems : []),
      ]);

      let hatId = String(body.hatId || "").trim();
      let wingId = String(body.wingId || "").trim();
      let emoteId = String(body.emoteId || "none").trim();

      if (hatId && !owned.has(`cosmetic:${hatId}`)) hatId = "";
      if (wingId && !owned.has(`cosmetic:${wingId}`)) wingId = "";
      if (emoteId && emoteId !== "none" && !owned.has(`emote:${emoteId}`)) emoteId = "none";

      const now = Date.now();
      const doc = {
        mcName,
        mcNameLower: mcName.toLowerCase(),
        teraUser: user.username,
        hatId,
        wingId,
        emoteId,
        updatedAt: now,
      };
      await col.updateOne(
        { mcNameLower: doc.mcNameLower },
        { $set: doc },
        { upsert: true }
      );
      return res.status(200).json({ ok: true, player: doc });
    }

    return res.status(405).json({ error: "Method not allowed" });
  } catch (err) {
    console.error("presence error:", err);
    return res.status(500).json({ error: "Błąd synchronizacji obecności." });
  }
};
