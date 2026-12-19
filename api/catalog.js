const { COSMETICS, EMOTES, KILL_EFFECTS, STARTER_ITEMS } = require("./_lib/catalog");
const presenceHandler = require("./_lib/presence");

module.exports = async (req, res) => {
  if (req.query && req.query.__fn === "presence") {
    return presenceHandler(req, res);
  }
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
