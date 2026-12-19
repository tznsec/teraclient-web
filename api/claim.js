const { getDb } = require("./_lib/mongo");
const { getSessionFromReq, readJsonBody } = require("./_lib/auth");
const { ALL_KEYS, STARTER_ITEMS } = require("./_lib/catalog");

module.exports = async (req, res) => {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }
  try {
    const sess = getSessionFromReq(req);
    if (!sess) {
      return res.status(401).json({ error: "Musisz być zalogowany." });
    }
    const body = await readJsonBody(req);
    const db = await getDb();
    const users = db.collection("users");
    const usernameLower = String(sess.username || "").toLowerCase();

    let toAdd = [];
    if (body.all === true) {
      toAdd = Array.from(ALL_KEYS);
    } else if (body.item) {
      const key = String(body.item);
      if (!ALL_KEYS.has(key)) {
        return res.status(400).json({ error: "Nieznany dodatek." });
      }
      toAdd = [key];
    } else {
      return res.status(400).json({ error: "Brak ID dodatku." });
    }

    const updated = await users.findOneAndUpdate(
      { usernameLower },
      { $addToSet: { claimedItems: { $each: [...STARTER_ITEMS, ...toAdd] } } },
      { returnDocument: "after", projection: { claimedItems: 1 } }
    );
    if (!updated) {
      return res.status(404).json({ error: "Konto nie istnieje." });
    }
    return res.status(200).json({
      ok: true,
      claimedItems: Array.isArray(updated.claimedItems) ? updated.claimedItems : STARTER_ITEMS,
    });
  } catch (err) {
    console.error("claim error:", err);
    return res.status(500).json({ error: "Błąd zapisu odebranych dodatków." });
  }
};
