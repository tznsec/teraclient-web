const { getDb } = require("./_lib/mongo");
const { verifyPassword, signToken, setSessionCookie, readJsonBody } = require("./_lib/auth");

module.exports = async (req, res) => {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }
  try {
    const body = await readJsonBody(req);
    const username = String(body.username || "").trim();
    const password = String(body.password || "");

    if (!username || !password) {
      return res.status(400).json({ error: "Podaj nick i hasło." });
    }

    const db = await getDb();
    const user = await db.collection("users").findOne({ usernameLower: username.toLowerCase() });
    if (!user || !verifyPassword(password, user.passwordHash)) {
      return res.status(401).json({ error: "Błędny nick lub hasło." });
    }
    if (user.banned === true) {
      return res.status(403).json({ error: "To konto zostało zablokowane przez administratora." });
    }

    const token = signToken({
      sub: String(user._id),
      username: user.username,
      exp: Date.now() + 1000 * 60 * 60 * 24 * 30,
    });
    setSessionCookie(res, token);

    return res.status(200).json({
      token,
      user: {
        username: user.username,
        role: user.role || "user",
        skinBase64: user.skinBase64 || null,
        coins: typeof user.coins === "number" ? user.coins : 150,
        claimedItems: Array.isArray(user.claimedItems) ? user.claimedItems : [],
        createdAt: user.createdAt,
      },
    });
  } catch (err) {
    console.error("login error:", err);
    return res.status(500).json({ error: "Błąd serwera podczas logowania." });
  }
};
