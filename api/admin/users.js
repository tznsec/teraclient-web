const { getDb } = require("../_lib/mongo");
const { getSessionFromReq } = require("../_lib/auth");

async function requireAdmin(req, res) {
  const sess = getSessionFromReq(req);
  if (!sess) {
    res.status(401).json({ error: "Musisz być zalogowany." });
    return null;
  }
  const db = await getDb();
  const me = await db.collection("users").findOne(
    { usernameLower: String(sess.username || "").toLowerCase() },
    { projection: { role: 1, banned: 1, username: 1 } }
  );
  if (!me || me.banned) {
    res.status(403).json({ error: "Brak uprawnień." });
    return null;
  }
  if (me.role !== "admin") {
    res.status(403).json({ error: "Tylko administrator ma dostęp." });
    return null;
  }
  return db;
}

module.exports = async (req, res) => {
  if (req.method !== "GET") {
    return res.status(405).json({ error: "Method not allowed" });
  }
  try {
    const db = await requireAdmin(req, res);
    if (!db) return;

    const docs = await db.collection("users")
      .find({}, { projection: { passwordHash: 0, skinBase64: 0 } })
      .sort({ createdAt: -1 })
      .limit(200)
      .toArray();

    const users = docs.map((u) => ({
      username: u.username,
      role: u.role || "user",
      coins: typeof u.coins === "number" ? u.coins : 0,
      banned: u.banned === true,
      claimedCount: Array.isArray(u.claimedItems) ? u.claimedItems.length : 0,
      createdAt: u.createdAt || null,
    }));

    return res.status(200).json({ users });
  } catch (err) {
    console.error("admin/users error:", err);
    return res.status(500).json({ error: "Błąd pobierania listy kont." });
  }
};
