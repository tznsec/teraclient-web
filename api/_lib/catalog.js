// Real catalog synced from:
// - QuarkOS/quarkos-cosmetics (55 .bbmodel cosmetics)
// - QuarkOS/quarkos-emotes + KosmX/Emotecraft-emotes (emotes)
// - ali2009112913/KillEffects (18 kill effects)
// With TeraCoins pricing & rarities (starters = 0 TC free).

const STARTER_ITEMS = [
  "cosmetic:santa_hat",
  "cosmetic:snowflake_wings",
  "emote:wave",
  "killeffect:lightning",
];

const WELCOME_COINS = 150;

function withPrice(rarity, isStarter) {
  if (isStarter) return { rarity: "common", price: 0 };
  if (rarity === "legendary") return { rarity, price: 320 };
  if (rarity === "epic") return { rarity, price: 180 };
  if (rarity === "rare") return { rarity, price: 100 };
  return { rarity: "common", price: 50 };
}

const RAW_COSMETICS = [
  { id: "santa_hat", name: "Santa Hat", slot: "head", r: "common" },
  { id: "reindeer_antlers_headband", name: "Reindeer Antlers", slot: "head", r: "rare" },
  { id: "ice_crown", name: "Ice Crown", slot: "head", r: "epic" },
  { id: "star_tree_topper_halo", name: "Star Halo", slot: "head", r: "epic" },
  { id: "earmuffs", name: "Earmuffs", slot: "head", r: "common" },
  { id: "crystal_crown", name: "Crystal Crown", slot: "head", r: "legendary" },
  { id: "cyber_halo", name: "Cyber Halo", slot: "head", r: "legendary" },
  { id: "devil_horns_headband", name: "Devil Horns", slot: "head", r: "rare" },
  { id: "cat_ears", name: "Cat Ears", slot: "head", r: "rare" },
  { id: "bunny_ears", name: "Bunny Ears", slot: "head", r: "rare" },
  { id: "elf_ears", name: "Elf Ears", slot: "head", r: "common" },
  { id: "frog_hat", name: "Frog Hat", slot: "head", r: "common" },
  { id: "axolotl_hat", name: "Axolotl Hat", slot: "head", r: "epic" },
  { id: "viking_helmet", name: "Viking Helmet", slot: "head", r: "rare" },
  { id: "knight_helmet_visor", name: "Knight Helmet", slot: "head", r: "epic" },
  { id: "wizard_hat_stars", name: "Wizard Hat", slot: "head", r: "epic" },
  { id: "witch_hat", name: "Witch Hat", slot: "head", r: "rare" },
  { id: "unicorn_horn", name: "Unicorn Horn", slot: "head", r: "rare" },
  { id: "headphones_led", name: "LED Headphones", slot: "head", r: "epic" },
  { id: "visor_goggles_hud", name: "Cyber Visor", slot: "head", r: "legendary" },
  { id: "propeller_beanie", name: "Propeller Beanie", slot: "head", r: "rare" },
  { id: "chef_hat", name: "Chef Hat", slot: "head", r: "common" },
  { id: "cupcake_hat", name: "Cupcake Hat", slot: "head", r: "common" },
  { id: "donut_float_halo", name: "Donut Halo", slot: "head", r: "rare" },
  { id: "fish_bowl_helmet", name: "Fish Bowl Helmet", slot: "head", r: "epic" },
  { id: "party_hat_confetti", name: "Party Hat", slot: "head", r: "common" },
  { id: "pizza_slice_hat", name: "Pizza Slice Hat", slot: "head", r: "common" },
  { id: "robot_antenna", name: "Robot Antenna", slot: "head", r: "rare" },
  { id: "satellite_dish_hat", name: "Satellite Dish", slot: "head", r: "epic" },
  { id: "traffic_cone_hat", name: "Traffic Cone", slot: "head", r: "common" },
  { id: "candle_skull_crown", name: "Candle Skull Crown", slot: "head", r: "legendary" },
  { id: "scarecrow_straw_hat", name: "Scarecrow Hat", slot: "head", r: "rare" },
  { id: "snowflake_wings", name: "Snowflake Wings", slot: "back", r: "common" },
  { id: "bat_wings", name: "Bat Wings", slot: "back", r: "epic" },
  { id: "dragon_wings", name: "Dragon Wings", slot: "back", r: "legendary" },
  { id: "fairy_wings", name: "Fairy Wings", slot: "back", r: "epic" },
  { id: "candy_cane_back_bow", name: "Candy Cane Bow", slot: "back", r: "rare" },
  { id: "christmas_lights_scarf", name: "Xmas Lights Scarf", slot: "body", r: "rare" },
  { id: "boba_tea_backpack", name: "Boba Tea Pack", slot: "back", r: "rare" },
  { id: "penguin_backpack", name: "Penguin Pack", slot: "back", r: "rare" },
  { id: "jetpack", name: "Jetpack", slot: "back", r: "legendary" },
  { id: "fox_tail", name: "Fox Tail", slot: "tail", r: "rare" },
  { id: "phoenix_tail", name: "Phoenix Tail", slot: "tail", r: "legendary" },
  { id: "gingerbread_buddy_shoulder", name: "Gingerbread Buddy", slot: "shoulder", r: "rare" },
  { id: "owl_shoulder_buddy", name: "Owl Buddy", slot: "shoulder", r: "epic" },
  { id: "balloon_buddy", name: "Balloon Buddy", slot: "shoulder", r: "common" },
  { id: "bee_buddy_shoulder", name: "Bee Buddy", slot: "shoulder", r: "rare" },
  { id: "drone_buddy", name: "Drone Buddy", slot: "shoulder", r: "legendary" },
  { id: "duck_float_ring", name: "Duck Float Ring", slot: "body", r: "common" },
  { id: "energy_core_chest", name: "Energy Core", slot: "body", r: "legendary" },
  { id: "floating_spellbook_buddy", name: "Spellbook Buddy", slot: "shoulder", r: "epic" },
  { id: "hover_board_back", name: "Hoverboard", slot: "back", r: "legendary" },
  { id: "mech_shoulder_cannon", name: "Mech Cannon", slot: "shoulder", r: "legendary" },
  { id: "snail_shell_backpack", name: "Snail Shell Pack", slot: "back", r: "common" },
  { id: "ghost_buddy", name: "Ghost Buddy", slot: "shoulder", r: "epic" },
];

const COSMETICS = RAW_COSMETICS.map((c) => {
  const key = `cosmetic:${c.id}`;
  const pr = withPrice(c.r, STARTER_ITEMS.includes(key));
  return { id: c.id, name: c.name, slot: c.slot, rarity: pr.rarity, price: pr.price };
});

const EMOTE_IDS = [
  "backflip", "bigdance", "bow", "cheer", "clap", "cry", "dab", "default_dance",
  "drums", "facepalm", "fishing_cast", "floss", "groove", "guitar", "heart_hands",
  "jump_hype", "kneel", "laugh", "lay_down", "meditate", "no", "point", "pushups",
  "rage", "salute", "shrug", "sit", "sit_full", "sleep", "slow_clap", "spin",
  "stretch", "sword_salute", "tableflip", "thinking", "tpose", "victory", "wave",
  "wave_big", "worm", "yes", "zombie_walk",
];

const EC_EMOTE_IDS = [
  "bend_sit", "bow1", "bow2", "bps_bloop", "campfire_sit1", "club_penguin_dance",
  "cool_sit", "cross", "floss_dance3", "grace", "headball", "headspin", "headyeet",
  "heart", "hearthands", "hug", "hunchback", "inspect", "into_pieces", "item",
  "jump", "jumping_jacks", "lay_down5", "lean", "lejat", "lookaround", "make_gestures",
  "meditation_fly", "meeting", "narutonew", "nervous", "orange_justice", "penguin",
];

const EMOTES = [
  ...EMOTE_IDS.map((id) => {
    const key = `emote:${id}`;
    const epic = ["backflip", "bigdance", "default_dance", "floss", "worm", "sword_salute"].includes(id);
    const rare = ["dab", "guitar", "drums", "groove", "jump_hype", "meditate", "tableflip", "zombie_walk", "spin"].includes(id);
    const pr = withPrice(epic ? "epic" : rare ? "rare" : "common", STARTER_ITEMS.includes(key));
    return { id, name: id.replace(/_/g, " "), rarity: pr.rarity, price: pr.price };
  }),
  ...EC_EMOTE_IDS.map((id) => {
    const fullId = `ec:${id}`;
    const leg = ["orange_justice", "club_penguin_dance", "meditation_fly", "narutonew"].includes(id);
    const epic = ["headspin", "floss_dance3", "jumping_jacks", "headyeet", "penguin"].includes(id);
    const pr = withPrice(leg ? "legendary" : epic ? "epic" : "rare", false);
    return { id: fullId, name: `${id.replace(/_/g, " ")} ★`, rarity: pr.rarity, price: pr.price };
  }),
];

const KILL_EFFECT_IDS = [
  "totem", "lightning", "dragon", "sonic", "blood", "soul", "snow", "cloud",
  "portal", "lava", "happy", "endrod", "explosion", "void", "glow", "fire",
  "rain", "emerald",
  "meteor", "sakura", "galaxy", "blackhole", "angel", "ice_shatter",
  "electric", "hearts", "firework", "warden", "comet", "phantom",
];

const KILL_EFFECTS = KILL_EFFECT_IDS.map((id) => {
  const key = `killeffect:${id}`;
  const leg = ["dragon", "sonic", "void", "totem", "meteor", "galaxy", "blackhole", "warden"].includes(id);
  const epic = ["explosion", "soul", "portal", "emerald", "sakura", "angel", "firework", "comet", "phantom"].includes(id);
  const rare = ["blood", "fire", "lava", "endrod", "glow", "ice_shatter", "electric", "hearts"].includes(id);
  const pr = withPrice(leg ? "legendary" : epic ? "epic" : rare ? "rare" : "common", STARTER_ITEMS.includes(key));
  return { id, name: id.replace(/_/g, " "), rarity: pr.rarity, price: pr.price };
});

const PRICE_MAP = new Map();
COSMETICS.forEach((c) => PRICE_MAP.set(`cosmetic:${c.id}`, c.price));
EMOTES.forEach((e) => PRICE_MAP.set(`emote:${e.id}`, e.price));
KILL_EFFECTS.forEach((k) => PRICE_MAP.set(`killeffect:${k.id}`, k.price));

module.exports = { STARTER_ITEMS, WELCOME_COINS, COSMETICS, EMOTES, KILL_EFFECTS, PRICE_MAP };
