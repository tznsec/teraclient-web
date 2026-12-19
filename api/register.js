const { getDb } = require("./_lib/mongo");
const { hashPassword, signToken, setSessionCookie, isValidSkinDataUrl, readJsonBody } = require("./_lib/auth");
const { STARTER_ITEMS, WELCOME_COINS } = require("./_lib/catalog");

module.exports = async (req, res) => {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }
  try {
    const body = await readJsonBody(req);
    const username = String(body.username || "").trim();
    const password = String(body.password || "");
    const skin = body.skinBase64 ? String(body.skinBase64) : null;

    if (!/^[a-zA-Z0-9_]{3,20}$/.test(username)) {
      return res.status(400).json({ error: "Nick: 3-20 znaków (litery, cyfry, _)." });
    }
    if (password.length < 6) {
      return res.status(400).json({ error: "Hasło musi mieć minimum 6 znaków." });
    }
    if (skin && !isValidSkinDataUrl(skin)) {
      return res.status(400).json({ error: "Nieprawidłowy skin PNG (maks. 250 KB)." });
    }

    const db = await getDb();
    const users = db.collection("users");
    const usernameLower = username.toLowerCase();

    const existing = await users.findOne({ usernameLower }, { projection: { _id: 1 } });
    if (existing) {
      return res.status(409).json({ error: "Ten nick jest już zajęty." });
    }

    const doc = {
      username,
      usernameLower,
      passwordHash: hashPassword(password),
      skinBase64: skin || null,
      claimedItems: [...STARTER_ITEMS],
      coins: WELCOME_COINS,
      createdAt: new Date(),
    };
    const result = await users.insertOne(doc);

    const token = signToken({
      sub: String(result.insertedId),
      username: doc.username,
      exp: Date.now() + 1000 * 60 * 60 * 24 * 30,
    });
    setSessionCookie(res, token);

    return res.status(201).json({
      token,
      user: {
        username: doc.username,
        skinBase64: doc.skinBase64,
        claimedItems: doc.claimedItems,
        coins: doc.coins,
        createdAt: doc.createdAt,
      },
    });
  } catch (err) {
    console.error("register error:", err);
    return res.status(500).json({ error: "Błąd serwera podczas rejestracji." });
  }
};
