const { getDb } = require("./_lib/mongo");
const { getSessionFromReq, isValidSkinDataUrl, readJsonBody } = require("./_lib/auth");

module.exports = async (req, res) => {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }
  try {
    const sess = getSessionFromReq(req);
    if (!sess) {
      return res.status(401).json({ error: "Zaloguj się do TeraAccount." });
    }
    const body = await readJsonBody(req);
    const skin = body.skinBase64 ? String(body.skinBase64) : null;
    if (skin !== null && !isValidSkinDataUrl(skin)) {
      return res.status(400).json({ error: "Nieprawidłowy skin PNG (maks. 250 KB)." });
    }

    const db = await getDb();
    await db
      .collection("users")
      .updateOne(
        { usernameLower: String(sess.username || "").toLowerCase() },
        { $set: { skinBase64: skin, updatedAt: new Date() } }
      );
    return res.status(200).json({ ok: true, skinBase64: skin });
  } catch (err) {
    console.error("skin error:", err);
    return res.status(500).json({ error: "Błąd zapisu skina." });
  }
};
