const { getDb } = require("./_lib/mongo");
const { getSessionFromReq, readJsonBody } = require("./_lib/auth");

module.exports = async (req, res) => {
  try {
    const db = await getDb();
    const col = db.collection("configs");

    if (req.method === "GET") {
      const q = String(req.query.q || "").trim();
      const filter = {};
      if (q) {
        const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        const rx = new RegExp(escaped, "i");
        filter.$or = [{ name: rx }, { author: rx }, { description: rx }];
      }
      const docs = await col.find(filter).sort({ createdAt: -1 }).limit(100).toArray();
      const configs = docs.map((d) => ({
        id: String(d._id),
        name: d.name,
        author: d.author,
        description: d.description || "",
        code: d.code,
        createdAt: d.createdAt,
      }));
      return res.status(200).json({ configs });
    }

    if (req.method === "POST") {
      const sess = getSessionFromReq(req);
      if (!sess) return res.status(401).json({ error: "Zaloguj się, aby wrzucić config." });

      const user = await db.collection("users").findOne(
        { usernameLower: String(sess.username || "").toLowerCase() },
        { projection: { username: 1, banned: 1 } }
      );
      if (!user || user.banned) {
        return res.status(403).json({ error: "Konto zablokowane lub nie istnieje." });
      }

      const body = await readJsonBody(req);
      const name = String(body.name || "").trim().slice(0, 32);
      const description = String(body.description || "").trim().slice(0, 120);
      const code = String(body.code || "").trim();

      if (name.length < 2) return res.status(400).json({ error: "Nazwa musi mieć min. 2 znaki." });
      if (!code.startsWith("TERA:") || code.length < 16 || code.length > 24000) {
        return res.status(400).json({ error: "Wklej poprawny kod zaczynający się od TERA:." });
      }

      const doc = {
        name,
        description,
        code,
        author: user.username,
        authorLower: user.username.toLowerCase(),
        createdAt: new Date(),
      };
      const result = await col.insertOne(doc);
      return res.status(201).json({
        ok: true,
        config: {
          id: String(result.insertedId),
          name: doc.name,
          description: doc.description,
          code: doc.code,
          author: doc.author,
          createdAt: doc.createdAt,
        },
      });
    }

    return res.status(405).json({ error: "Method not allowed" });
  } catch (err) {
    console.error("configs error:", err);
    return res.status(500).json({ error: "Błąd bazy configów." });
  }
};
