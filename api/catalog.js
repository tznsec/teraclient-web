const { COSMETICS, EMOTES, KILL_EFFECTS, STARTER_ITEMS } = require("./_lib/catalog");

module.exports = async (req, res) => {
  if (req.method !== "GET") {
    return res.status(405).json({ error: "Method not allowed" });
  }
  return res.status(200).json({
    cosmetics: COSMETICS,
    emotes: EMOTES,
    killEffects: KILL_EFFECTS,
    starterItems: STARTER_ITEMS,
  });
};
