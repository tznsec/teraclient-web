// Complete 1:1 mirror of TeraClient's 51 real modules, settings, and 13 VFX presets
window.TERA_PRESETS = [
  { name: "PURPLE VOID", primary: "#a855f7", bg: 2 },
  { name: "SAKURA DREAM", primary: "#f472b6", bg: 4 },
  { name: "EMERALD CORE", primary: "#10b981", bg: 0 },
  { name: "GALAXY", primary: "#818cf8", bg: 2 },
  { name: "CYBER NIGHT", primary: "#06b6d4", bg: 3 },
  { name: "DIVINE", primary: "#fde047", bg: 1 },
  { name: "BLOOD MOON", primary: "#ef4444", bg: 1 },
  { name: "ICE KINGDOM", primary: "#7dd3fc", bg: 0 },
  { name: "SANTA SET", primary: "#ef4444", bg: 4 },
  { name: "REINDEER", primary: "#f59e0b", bg: 1 },
  { name: "SNOWMAN", primary: "#7dd3fc", bg: 0 },
  { name: "ELF SET", primary: "#22c55e", bg: 0 },
  { name: "CHRISTMAS MAX", primary: "#ef4444", bg: 3 }
];

window.TERA_MODULES = {
  visuals: [
    {
      id: "swing", name: "Swing Anim", enabled: true,
      settings: [
        { id: "style", label: "Style", type: "mode", val: 8, modes: ["EXHIBITION","SWANK","TAP","AVATAR","STELLA","SIGMA","SHIMMER","SPIN 360","SPIN 260","SMOOTH","PUSH","SLIDE","VANILLA","CUSTOM"] },
        { id: "power", label: "Power", type: "float", val: 1.0, min: 0.2, max: 2.4, step: 0.1 },
        { id: "duration", label: "Duration (t)", type: "float", val: 6, min: 2, max: 24, step: 1 },
        { id: "curve", label: "Curve", type: "mode", val: 0, modes: ["SINE","SQRT","QUAD","LINEAR","DOUBLE"] },
        { id: "cpx", label: "C Pos X", type: "float", val: 0, min: -0.5, max: 0.5, step: 0.02 },
        { id: "cpy", label: "C Pos Y", type: "float", val: 0.05, min: -0.5, max: 0.5, step: 0.02 },
        { id: "cpz", label: "C Pos Z", type: "float", val: -0.1, min: -0.5, max: 0.5, step: 0.02 },
        { id: "crx", label: "C Rot X", type: "float", val: -38, min: -180, max: 180, step: 2 },
        { id: "cry", label: "C Rot Y", type: "float", val: 26, min: -180, max: 180, step: 2 },
        { id: "crz", label: "C Rot Z", type: "float", val: -22, min: -180, max: 180, step: 2 },
        { id: "cspin", label: "C Spin", type: "float", val: 0, min: -720, max: 720, step: 15 }
      ]
    },
    {
      id: "handview", name: "Hand View", enabled: true,
      settings: [
        { id: "glass", label: "Liquid Glass", type: "bool", val: true },
        { id: "glassA", label: "Glass Alpha", type: "float", val: 0.5, min: 0.15, max: 0.95, step: 0.05 },
        { id: "glassTint", label: "Glass Tint", type: "color", val: "#bae6fd" },
        { id: "scale", label: "R Scale", type: "float", val: 0.9, min: 0.35, max: 1.8, step: 0.05 },
        { id: "posx", label: "R Pos X", type: "float", val: 0, min: -0.9, max: 0.9, step: 0.05 },
        { id: "posy", label: "R Pos Y", type: "float", val: 0, min: -0.9, max: 0.9, step: 0.05 },
        { id: "posz", label: "R Pos Z", type: "float", val: 0, min: -0.9, max: 0.9, step: 0.05 },
        { id: "rotx", label: "R Rot X", type: "float", val: 0, min: -90, max: 90, step: 2 },
        { id: "roty", label: "R Rot Y", type: "float", val: 0, min: -90, max: 90, step: 2 },
        { id: "rotz", label: "R Rot Z", type: "float", val: 0, min: -90, max: 90, step: 2 },
        { id: "lscale", label: "L Scale", type: "float", val: 0.9, min: 0.35, max: 1.8, step: 0.05 },
        { id: "lposx", label: "L Pos X", type: "float", val: 0, min: -0.9, max: 0.9, step: 0.05 },
        { id: "lposy", label: "L Pos Y", type: "float", val: 0, min: -0.9, max: 0.9, step: 0.05 },
        { id: "lposz", label: "L Pos Z", type: "float", val: 0, min: -0.9, max: 0.9, step: 0.05 },
        { id: "lrotx", label: "L Rot X", type: "float", val: 0, min: -90, max: 90, step: 2 },
        { id: "lroty", label: "L Rot Y", type: "float", val: 0, min: -90, max: 90, step: 2 },
        { id: "lrotz", label: "L Rot Z", type: "float", val: 0, min: -90, max: 90, step: 2 }
      ]
    },
    {
      id: "rings", name: "Energy Rings", enabled: true,
      settings: [
        { id: "ground", label: "Ground", type: "bool", val: true },
        { id: "orbital", label: "Orbital", type: "bool", val: true },
        { id: "radius", label: "Radius", type: "float", val: 1.15, min: 0.6, max: 2.2, step: 0.05 },
        { id: "speed", label: "Speed", type: "float", val: 1.0, min: 0.2, max: 2.5, step: 0.1 },
        { id: "thick", label: "Width", type: "float", val: 0.04, min: 0.015, max: 0.09, step: 0.005 },
        { id: "color", label: "Color", type: "color", val: "#4cc9f0" }
      ]
    },
    {
      id: "aura", name: "Player Aura", enabled: true,
      settings: [
        { id: "mode", label: "Mode", type: "mode", val: 0, modes: ["MIST","RINGS","ORBIT","PULSE","ALL"] },
        { id: "intensity", label: "Intensity", type: "float", val: 0.8, min: 0.2, max: 1.4, step: 0.05 },
        { id: "height", label: "Height", type: "float", val: 1.0, min: 0.4, max: 1.8, step: 0.05 }
      ]
    },
    {
      id: "particles", name: "Particles", enabled: true,
      settings: [
        { id: "style", label: "Style", type: "mode", val: 0, modes: ["SAKURA","STARS","HEARTS","DIAMONDS","ORBS"] },
        { id: "motion", label: "Motion", type: "mode", val: 0, modes: ["FALL","RISE","FLOAT"] },
        { id: "amount", label: "Amount", type: "float", val: 8, min: 2, max: 16, step: 1 },
        { id: "size", label: "Size", type: "float", val: 1.0, min: 0.4, max: 2.2, step: 0.1 },
        { id: "speed", label: "Speed", type: "float", val: 1.0, min: 0.3, max: 2.5, step: 0.1 },
        { id: "color", label: "Color", type: "color", val: "#f472b6" }
      ]
    },
    {
      id: "skyfog", name: "Sky & Fog", enabled: true,
      settings: [
        { id: "style", label: "Preset", type: "mode", val: 2, modes: ["SAKURA","CATLEAN","CYAN","CRIMSON","OBSIDIAN","CUSTOM"] },
        { id: "fogcolor", label: "Fog Color", type: "color", val: "#4cc9f0" },
        { id: "skycolor", label: "Sky Color", type: "color", val: "#0c4a6e" },
        { id: "density", label: "Density", type: "float", val: 0.85, min: 0.1, max: 1.0, step: 0.05 },
        { id: "fogstart", label: "Start", type: "float", val: 8, min: 0, max: 128, step: 4 },
        { id: "fogend", label: "End", type: "float", val: 96, min: 16, max: 256, step: 8 }
      ]
    },
    {
      id: "weaponsheen", name: "Item Glow", enabled: true,
      settings: [
        { id: "style", label: "Style", type: "mode", val: 1, modes: ["SAKURA","CYAN","VIOLET","GOLD","CHROMA","CUSTOM"] },
        { id: "intensity", label: "Intensity", type: "float", val: 0.65, min: 0.1, max: 1.0, step: 0.05 },
        { id: "color", label: "Color", type: "color", val: "#4cc9f0" }
      ]
    },
    { id: "trails", name: "Trails", enabled: true, settings: [] },
    {
      id: "worldtime", name: "World Time", enabled: false,
      settings: [
        { id: "time", label: "Time", type: "mode", val: 1, modes: ["DAY","SUNSET","NIGHT","MIDNIGHT"] },
        { id: "norain", label: "No Rain", type: "bool", val: true }
      ]
    },
    { id: "fullbright", name: "Fullbright", enabled: true, settings: [] },
    { id: "zoom", name: "Zoom", enabled: true, settings: [{ id: "amount", label: "Amount", type: "float", val: 0.28, min: 0.1, max: 0.65, step: 0.05 }] },
    { id: "nohurtcam", name: "No Hurt Cam", enabled: false, settings: [] },
    { id: "lowfire", name: "Low Fire", enabled: true, settings: [{ id: "offset", label: "Offset Y", type: "float", val: -0.28, min: -0.5, max: 0, step: 0.02 }] },
    { id: "clearwater", name: "Clear Water", enabled: false, settings: [] },
    { id: "dynamicfov", name: "No Dyn FOV", enabled: false, settings: [] },
    { id: "nopumpkin", name: "No Pumpkin", enabled: true, settings: [] },
    {
      id: "crosshair", name: "Crosshair", enabled: false,
      settings: [
        { id: "gap", label: "Gap", type: "float", val: 3, min: 0, max: 8, step: 1 },
        { id: "len", label: "Size", type: "float", val: 4, min: 1, max: 10, step: 1 },
        { id: "dot", label: "Dot", type: "bool", val: true }
      ]
    },
    { id: "nobossbar", name: "No BossBar", enabled: false, settings: [] },
    { id: "noscoreboard", name: "No Scoreboard", enabled: false, settings: [] },
    { id: "cleanchat", name: "No Chat BG", enabled: false, settings: [] }
  ],
  cosmetics: [
    {
      id: "hats", name: "Hats (21)", enabled: true,
      settings: [
        { id: "style", label: "Model", type: "mode", val: 0, modes: ["SANTA HAT","ANTLERS","ICE CROWN","STAR HALO","EARMUFFS","CRYSTAL","CYBER HALO","DEVIL HORNS","CAT EARS","BUNNY EARS","ELF EARS","FROG HAT","AXOLOTL","VIKING","KNIGHT","WIZARD","WITCH HAT","UNICORN","HEADPHONES","CYBER VISOR","PROPELLER"] },
        { id: "scale", label: "Scale", type: "float", val: 1.0, min: 0.4, max: 2.0, step: 0.05 },
        { id: "scaleX", label: "Width", type: "float", val: 1.0, min: 0.4, max: 2.0, step: 0.05 },
        { id: "scaleY", label: "Height", type: "float", val: 1.0, min: 0.4, max: 2.0, step: 0.05 },
        { id: "offsetX", label: "Pos X", type: "float", val: 0, min: -0.5, max: 0.5, step: 0.02 },
        { id: "offset", label: "Pos Y", type: "float", val: 0, min: -0.5, max: 0.5, step: 0.02 },
        { id: "offsetZ", label: "Pos Z", type: "float", val: 0, min: -0.5, max: 0.5, step: 0.02 }
      ]
    },
    {
      id: "wings", name: "Wings / Back (13)", enabled: true,
      settings: [
        { id: "style", label: "Model", type: "mode", val: 0, modes: ["SNOW WINGS","BAT WINGS","DRAGON","FAIRY","CANDY BOW","XMAS SCARF","BOBA PACK","PENGUIN","JETPACK","FOX TAIL","PHOENIX","GINGERBREAD","OWL BUDDY"] },
        { id: "scale", label: "Scale", type: "float", val: 1.0, min: 0.4, max: 2.0, step: 0.05 },
        { id: "scaleX", label: "Width", type: "float", val: 1.0, min: 0.4, max: 2.0, step: 0.05 },
        { id: "scaleY", label: "Height", type: "float", val: 1.0, min: 0.4, max: 2.0, step: 0.05 },
        { id: "offsetX", label: "Pos X", type: "float", val: 0, min: -0.6, max: 0.6, step: 0.02 },
        { id: "offsetY", label: "Pos Y", type: "float", val: 0, min: -0.6, max: 0.6, step: 0.02 },
        { id: "offsetZ", label: "Pos Z", type: "float", val: 0, min: -0.6, max: 0.6, step: 0.02 }
      ]
    },
    {
      id: "capes", name: "Capes (13)", enabled: true,
      settings: [
        { id: "style", label: "Style", type: "mode", val: 3, modes: ["TERA","SAKURA","VIOLET","OBSIDIAN","NEBULA","GOLD","WHITE","AURORA","CRIMSON","ICE","SANTA","REINDEER","SNOWMAN"] }
      ]
    },
    {
      id: "skinchanger", name: "Skin Changer", enabled: false,
      settings: [
        { id: "skin", label: "Skin", type: "mode", val: 0, modes: ["SANTA","SNOWMAN","ELF"] }
      ]
    }
  ],
  hud: [
    { id: "fps", name: "FPS", enabled: true, settings: [] },
    { id: "cps", name: "CPS", enabled: true, settings: [] },
    { id: "ping", name: "Ping", enabled: false, settings: [] },
    { id: "coords", name: "Coords", enabled: true, settings: [] },
    { id: "speed", name: "Speed", enabled: false, settings: [] },
    { id: "clock", name: "Clock", enabled: true, settings: [] },
    { id: "memory", name: "Memory", enabled: false, settings: [] },
    { id: "serverip", name: "Server IP", enabled: false, settings: [] },
    { id: "combo", name: "Combo", enabled: false, settings: [] },
    { id: "reach", name: "Reach", enabled: false, settings: [] },
    { id: "keystrokes", name: "Keystrokes", enabled: true, settings: [] },
    { id: "armor", name: "Armor", enabled: true, settings: [] },
    { id: "potions", name: "Potions", enabled: true, settings: [] },
    { id: "direction", name: "Direction", enabled: false, settings: [] },
    { id: "sprinthud", name: "Sprint HUD", enabled: true, settings: [] },
    { id: "spotify", name: "Spotify", enabled: true, settings: [] },
    { id: "lyrics", name: "Lyrics", enabled: true, settings: [] },
    { id: "logo", name: "Logo", enabled: true, settings: [] }
  ],
  move: [
    { id: "togglesprint", name: "Toggle Sprint", enabled: true, settings: [] },
    { id: "togglesneak", name: "Toggle Sneak", enabled: false, settings: [] }
  ],
  perf: [
    { id: "fpsboost", name: "FPS Boost", enabled: false, settings: [] },
    { id: "noclouds", name: "No Clouds", enabled: false, settings: [] },
    { id: "noshadows", name: "No Shadows", enabled: false, settings: [] },
    { id: "minparticles", name: "Min Particles", enabled: false, settings: [] },
    { id: "noweather", name: "No Weather", enabled: false, settings: [] },
    { id: "entitydist", name: "Entity Dist", enabled: false, settings: [] },
    { id: "fastmemory", name: "Fast Memory", enabled: false, settings: [] }
  ]
};
