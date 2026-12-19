// Real catalog synced from:
// - QuarkOS/quarkos-cosmetics (55 .bbmodel cosmetics)
// - QuarkOS/quarkos-emotes (41 .animation.json emotes)
// - ali2009112913/KillEffects (18 kill effects)

const STARTER_ITEMS = [
  "cosmetic:santa_hat",
  "cosmetic:snowflake_wings",
  "emote:wave",
  "killeffect:lightning",
];

const COSMETICS = [
  // HEAD (31)
  { id: "santa_hat", name: "Santa Hat", slot: "head" },
  { id: "reindeer_antlers_headband", name: "Reindeer Antlers", slot: "head" },
  { id: "ice_crown", name: "Ice Crown", slot: "head" },
  { id: "star_tree_topper_halo", name: "Star Halo", slot: "head" },
  { id: "earmuffs", name: "Earmuffs", slot: "head" },
  { id: "crystal_crown", name: "Crystal Crown", slot: "head" },
  { id: "cyber_halo", name: "Cyber Halo", slot: "head" },
  { id: "devil_horns_headband", name: "Devil Horns", slot: "head" },
  { id: "cat_ears", name: "Cat Ears", slot: "head" },
  { id: "bunny_ears", name: "Bunny Ears", slot: "head" },
  { id: "elf_ears", name: "Elf Ears", slot: "head" },
  { id: "frog_hat", name: "Frog Hat", slot: "head" },
  { id: "axolotl_hat", name: "Axolotl Hat", slot: "head" },
  { id: "viking_helmet", name: "Viking Helmet", slot: "head" },
  { id: "knight_helmet_visor", name: "Knight Helmet", slot: "head" },
  { id: "wizard_hat_stars", name: "Wizard Hat", slot: "head" },
  { id: "witch_hat", name: "Witch Hat", slot: "head" },
  { id: "unicorn_horn", name: "Unicorn Horn", slot: "head" },
  { id: "headphones_led", name: "LED Headphones", slot: "head" },
  { id: "visor_goggles_hud", name: "Cyber Visor", slot: "head" },
  { id: "propeller_beanie", name: "Propeller Beanie", slot: "head" },
  { id: "chef_hat", name: "Chef Hat", slot: "head" },
  { id: "cupcake_hat", name: "Cupcake Hat", slot: "head" },
  { id: "donut_float_halo", name: "Donut Halo", slot: "head" },
  { id: "fish_bowl_helmet", name: "Fish Bowl Helmet", slot: "head" },
  { id: "party_hat_confetti", name: "Party Hat", slot: "head" },
  { id: "pizza_slice_hat", name: "Pizza Slice Hat", slot: "head" },
  { id: "robot_antenna", name: "Robot Antenna", slot: "head" },
  { id: "satellite_dish_hat", name: "Satellite Dish", slot: "head" },
  { id: "traffic_cone_hat", name: "Traffic Cone", slot: "head" },
  { id: "candle_skull_crown", name: "Candle Skull Crown", slot: "head" },
  { id: "scarecrow_straw_hat", name: "Scarecrow Hat", slot: "head" },
  // BACK / TAIL / SHOULDER / BODY (23)
  { id: "snowflake_wings", name: "Snowflake Wings", slot: "back" },
  { id: "bat_wings", name: "Bat Wings", slot: "back" },
  { id: "dragon_wings", name: "Dragon Wings", slot: "back" },
  { id: "fairy_wings", name: "Fairy Wings", slot: "back" },
  { id: "candy_cane_back_bow", name: "Candy Cane Bow", slot: "back" },
  { id: "christmas_lights_scarf", name: "Xmas Lights Scarf", slot: "body" },
  { id: "boba_tea_backpack", name: "Boba Tea Pack", slot: "back" },
  { id: "penguin_backpack", name: "Penguin Pack", slot: "back" },
  { id: "jetpack", name: "Jetpack", slot: "back" },
  { id: "fox_tail", name: "Fox Tail", slot: "tail" },
  { id: "phoenix_tail", name: "Phoenix Tail", slot: "tail" },
  { id: "gingerbread_buddy_shoulder", name: "Gingerbread Buddy", slot: "shoulder" },
  { id: "owl_shoulder_buddy", name: "Owl Buddy", slot: "shoulder" },
  { id: "balloon_buddy", name: "Balloon Buddy", slot: "shoulder" },
  { id: "bee_buddy_shoulder", name: "Bee Buddy", slot: "shoulder" },
  { id: "drone_buddy", name: "Drone Buddy", slot: "shoulder" },
  { id: "duck_float_ring", name: "Duck Float Ring", slot: "body" },
  { id: "energy_core_chest", name: "Energy Core", slot: "body" },
  { id: "floating_spellbook_buddy", name: "Spellbook Buddy", slot: "shoulder" },
  { id: "hover_board_back", name: "Hoverboard", slot: "back" },
  { id: "mech_shoulder_cannon", name: "Mech Cannon", slot: "shoulder" },
  { id: "snail_shell_backpack", name: "Snail Shell Pack", slot: "back" },
  { id: "ghost_buddy", name: "Ghost Buddy", slot: "shoulder" },
];

const EMOTES = [
  "backflip", "bigdance", "bow", "cheer", "clap", "cry", "dab", "default_dance",
  "drums", "facepalm", "fishing_cast", "floss", "groove", "guitar", "heart_hands",
  "jump_hype", "kneel", "laugh", "lay_down", "meditate", "no", "point", "pushups",
  "rage", "salute", "shrug", "sit", "sit_full", "sleep", "slow_clap", "spin",
  "stretch", "sword_salute", "tableflip", "thinking", "tpose", "victory", "wave",
  "wave_big", "worm", "yes", "zombie_walk",
];

const KILL_EFFECTS = [
  "totem", "lightning", "dragon", "sonic", "blood", "soul", "snow", "cloud",
  "portal", "lava", "happy", "endrod", "explosion", "void", "glow", "fire",
  "rain", "emerald",
];

const ALL_KEYS = new Set([
  ...COSMETICS.map((c) => `cosmetic:${c.id}`),
  ...EMOTES.map((e) => `emote:${e}`),
  ...KILL_EFFECTS.map((k) => `killeffect:${k}`),
]);

module.exports = { STARTER_ITEMS, COSMETICS, EMOTES, KILL_EFFECTS, ALL_KEYS };
