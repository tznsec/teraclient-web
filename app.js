// TeraClient by tznsec — Flagship interactive configurator synced live to Three.js 3D viewport
const heroBackdrop = document.getElementById("heroBackdrop");
const bgLabel = document.getElementById("bgLabel");
const bgDots = document.querySelectorAll(".bg-dot");
const scrollProgress = document.getElementById("scrollProgress");
const mainNav = document.getElementById("mainNav");
const toastEl = document.getElementById("toast");

const BG_LIST = ["assets/aurora.png", "assets/horizon.png", "assets/warp.png", "assets/waves.png", "assets/prism.png"];
const BG_NAMES = ["Aurora", "Horizon", "Warp", "Waves", "Prism"];

const THEME_STATE = {
  language: "PL",
  accentColor: "#4cc9f0",
  chroma: false,
  backgroundIndex: 3,
  bgTintStrength: 0.2,
  bgSpeed: 1.2,
  hudOpacity: 0.68,
  cornerRadius: 7,
  hudShadow: true,
  muteMenuMusic: true,
  logoStyle: 0
};

let toastTimer = null;
function showToast(msg) {
  if (!toastEl) return;
  toastEl.textContent = msg;
  toastEl.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2600);
}

function hexToRgbTuple(hex) {
  const clean = hex.replace("#", "");
  const r = parseInt(clean.slice(0, 2), 16) || 76;
  const g = parseInt(clean.slice(2, 4), 16) || 201;
  const b = parseInt(clean.slice(4, 6), 16) || 240;
  return `${r}, ${g}, ${b}`;
}

function applyAccent(hex) {
  THEME_STATE.accentColor = hex;
  document.documentElement.style.setProperty("--accent", hex);
  document.documentElement.style.setProperty("--accent-rgb", hexToRgbTuple(hex));
  if (window.MC3D_STATE) window.MC3D_STATE.accent = parseInt(hex.replace("#", ""), 16);
}

function setWallpaperByIndex(idx) {
  const i = Math.max(0, Math.min(BG_LIST.length - 1, idx));
  THEME_STATE.backgroundIndex = i;
  if (heroBackdrop) heroBackdrop.style.backgroundImage = `url('${BG_LIST[i]}')`;
  if (bgLabel) bgLabel.textContent = BG_NAMES[i];
  bgDots.forEach((d) => d.classList.toggle("active", d.dataset.bg === BG_LIST[i]));
}

bgDots.forEach((dot) => {
  dot.addEventListener("click", () => {
    const bg = dot.dataset.bg;
    setWallpaperByIndex(Math.max(0, BG_LIST.indexOf(bg)));
    applyAccent(dot.dataset.accent);
    if (window.MC3D_PULSE) window.MC3D_PULSE();
  });
});

// Scroll progress beam + nav state + active section link
const navLinks = Array.from(document.querySelectorAll(".nav-links a"));
const sections = navLinks
  .map((a) => a.getAttribute("href"))
  .filter((href) => href && href.startsWith("#"))
  .map((href) => document.querySelector(href))
  .filter(Boolean);
function onScroll() {
  const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  if (scrollProgress) scrollProgress.style.width = `${Math.min(100, (window.scrollY / max) * 100)}%`;
  if (mainNav) mainNav.classList.toggle("scrolled", window.scrollY > 18);
  let activeId = "";
  const y = window.scrollY + 140;
  sections.forEach((sec) => { if (sec.offsetTop <= y) activeId = sec.id; });
  navLinks.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === `#${activeId}`));
}
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

// Cursor-tracking spotlight on all .spot-card elements
document.querySelectorAll(".spot-card").forEach((card) => {
  card.addEventListener("pointermove", (e) => {
    const r = card.getBoundingClientRect();
    card.style.setProperty("--mx", `${e.clientX - r.left}px`);
    card.style.setProperty("--my", `${e.clientY - r.top}px`);
  });
});

// 3D tilt + specular shine on Hero Screenshot
const heroFrame = document.getElementById("heroFrame");
if (heroFrame && window.matchMedia("(pointer: fine)").matches) {
  heroFrame.addEventListener("mousemove", (e) => {
    const r = heroFrame.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    heroFrame.style.transform = `rotateY(${(px - 0.5) * 8}deg) rotateX(${-(py - 0.5) * 6}deg) scale(1.012)`;
    heroFrame.style.setProperty("--sx", `${px * 100}%`);
    heroFrame.style.setProperty("--sy", `${py * 100}%`);
  });
  heroFrame.addEventListener("mouseleave", () => {
    heroFrame.style.transform = "rotateY(0deg) rotateX(0deg) scale(1)";
  });
}

// Smooth parallax hero backdrop + floating ambient particles
const pCanvas = document.getElementById("heroParticles");
if (pCanvas) {
  const ctx = pCanvas.getContext("2d");
  let w = 0, h = 0, mx = 0.5, my = 0.5, smx = 0.5, smy = 0.5;
  const pts = Array.from({ length: 44 }, (_, i) => ({
    x: Math.random(), y: Math.random(),
    vx: (Math.random() - 0.5) * 0.00020,
    vy: -0.00014 - Math.random() * 0.00028,
    r: 1.0 + Math.random() * 2.1,
    ph: i * 1.37
  }));
  const resize = () => { w = pCanvas.width = pCanvas.offsetWidth; h = pCanvas.height = pCanvas.offsetHeight; };
  resize();
  window.addEventListener("resize", resize);
  window.addEventListener("mousemove", (e) => {
    mx = e.clientX / Math.max(1, window.innerWidth);
    my = e.clientY / Math.max(1, window.innerHeight);
  }, { passive: true });
  (function tick(now) {
    smx += (mx - smx) * 0.05;
    smy += (my - smy) * 0.05;
    if (heroBackdrop) {
      heroBackdrop.style.transform = `translate3d(${(smx - 0.5) * -18}px, ${(smy - 0.5) * -12}px, 0) scale(1.06)`;
    }
    ctx.clearRect(0, 0, w, h);
    const t = now * 0.001;
    for (const p of pts) {
      p.x = (p.x + p.vx + 1) % 1;
      p.y = (p.y + p.vy + 1) % 1;
      const a = 0.14 + 0.34 * (0.5 + 0.5 * Math.sin(t * 1.8 + p.ph));
      ctx.beginPath();
      ctx.arc(p.x * w + (smx - 0.5) * -22, p.y * h + (smy - 0.5) * -16, p.r, 0, Math.PI * 2);
      ctx.fillStyle = p.ph % 3 < 1 ? `rgba(255,255,255,${a})` : THEME_STATE.accentColor;
      ctx.globalAlpha = p.ph % 3 < 1 ? 1 : a;
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    requestAnimationFrame(tick);
  })(0);
}

// Helpers to query live module data
const MODS = window.TERA_MODULES || {};
const HUD_POS = {};
let customSkinDataUrl = null;
let customSkinName = "";
function findMod(id) {
  for (const list of Object.values(MODS)) {
    for (const m of list) if (m.id === id) return m;
  }
  return null;
}
function getSetting(modId, settingId, fallback) {
  const m = findMod(modId);
  if (!m) return fallback;
  const s = m.settings.find((x) => x.id === settingId);
  return s ? s.val : fallback;
}

const SWING_MODE_MAP = {
  0: "exhibition", 1: "swank", 2: "tap", 3: "avatar",
  7: "spin360", 8: "spin260"
};

function syncThreeAndHud() {
  if (window.MC3D_STATE) {
    const sw = findMod("swing");
    const swIdx = getSetting("swing", "style", 8);
    window.MC3D_STATE.swingMode = SWING_MODE_MAP[swIdx] || "spin260";
    window.MC3D_STATE.swingSpeed = sw && sw.enabled ? 6 / Math.max(2, getSetting("swing", "duration", 6)) : 0.01;
    window.MC3D_STATE.glass = !!findMod("handview")?.enabled && !!getSetting("handview", "glass", true);
    window.MC3D_STATE.rings = !!findMod("rings")?.enabled;
    window.MC3D_STATE.aura = !!findMod("aura")?.enabled;
    window.MC3D_STATE.cape = !!findMod("capes")?.enabled;
    window.MC3D_STATE.hatIdx = findMod("hats")?.enabled ? getSetting("hats", "style", 0) : -1;
    window.MC3D_STATE.wingIdx = findMod("wings")?.enabled ? getSetting("wings", "style", 0) : -1;
    window.MC3D_STATE.accent = parseInt(THEME_STATE.accentColor.replace("#", ""), 16);
    window.MC3D_STATE.customSkinUrl = customSkinDataUrl;
  }
  const show = (elId, modId) => {
    const el = document.getElementById(elId);
    if (el) el.hidden = !findMod(modId)?.enabled;
  };
  show("hudFps", "fps");
  show("hudSpotify", "spotify");
  show("hudLyrics", "lyrics");
  show("hudKeys", "keystrokes");
  show("hudSprint", "togglesprint");
  show("hudSneak", "togglesneak");

  const glassOv = document.getElementById("mcGlassOverlay");
  if (glassOv) glassOv.style.opacity = (findMod("handview")?.enabled && getSetting("handview", "glass", true)) ? "1" : "0";
}

function updateRangeFill(input) {
  const min = parseFloat(input.min || "0");
  const max = parseFloat(input.max || "100");
  const val = parseFloat(input.value || "0");
  const pct = max > min ? ((val - min) / (max - min)) * 100 : 0;
  input.style.setProperty("--pct", `${Math.max(0, Math.min(100, pct))}%`);
}

// Apply a preset by name across site + 3D viewport
let activePresetName = "";
function applyPresetObj(pr) {
  if (!pr) return;
  activePresetName = pr.name;
  applyAccent(pr.primary);
  setWallpaperByIndex(pr.bg);
  if (pr.name === "CHRISTMAS MAX") {
    const rings = findMod("rings");
    if (rings) {
      const g = rings.settings.find((s) => s.id === "ground");
      const o = rings.settings.find((s) => s.id === "orbital");
      if (g) g.val = false;
      if (o) o.val = false;
    }
    const h = findMod("hats"); if (h) { h.enabled = true; h.settings[0].val = 0; }
    const w = findMod("wings"); if (w) { w.enabled = true; w.settings[0].val = 0; }
  }
  document.querySelectorAll(".qp-btn").forEach((b) => b.classList.toggle("active", b.dataset.preset === pr.name));
  syncThreeAndHud();
  if (window.MC3D_PULSE) window.MC3D_PULSE();
  if (activeCat === "themes") renderThemeDrawer();
}

// Quick presets strip in Studio header
const quickPresetsEl = document.getElementById("quickPresets");
if (quickPresetsEl && window.TERA_PRESETS) {
  const featuredNames = ["PURPLE VOID", "SAKURA DREAM", "EMERALD CORE", "CHRISTMAS MAX", "BLOOD MOON", "CYBER NIGHT"];
  const list = window.TERA_PRESETS.filter((p) => featuredNames.includes(p.name));
  const picks = list.length ? list : window.TERA_PRESETS.slice(0, 6);
  picks.forEach((pr) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "qp-btn";
    btn.dataset.preset = pr.name;
    btn.innerHTML = `<span class="qp-dot" style="background:${pr.primary}"></span><span>${pr.name.replace(" MAX", "").replace(" DREAM", "").replace(" CORE", "").replace(" VOID", "").replace(" NIGHT", "")}</span>`;
    btn.addEventListener("click", () => {
      applyPresetObj(pr);
      showToast(`Preset: ${pr.name}`);
    });
    quickPresetsEl.appendChild(btn);
  });
}

// Sliding tab pill indicator
const wheelBar = document.getElementById("wheelBar");
const wheelIndicator = document.getElementById("wheelIndicator");
function moveWheelIndicator() {
  if (!wheelBar || !wheelIndicator) return;
  const active = wheelBar.querySelector(".wheel-tab.active");
  if (!active) return;
  wheelIndicator.style.width = `${active.offsetWidth}px`;
  wheelIndicator.style.transform = `translateX(${active.offsetLeft - 5}px)`;
}
window.addEventListener("resize", moveWheelIndicator);

// Render dynamic module chips + settings drawer
const stripMods = document.getElementById("stripMods");
const settingsDrawer = document.getElementById("settingsDrawer");
let activeCat = "visuals";
let selectedModId = "swing";

function renderCategory() {
  if (!stripMods || !settingsDrawer) return;
  stripMods.innerHTML = "";

  if (activeCat === "themes") {
    (window.TERA_PRESETS || []).forEach((pr) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "mod-chip" + (activePresetName === pr.name ? " on" : "");
      btn.innerHTML = `<span class="preset-dot" style="background:${pr.primary}"></span><span>${pr.name}</span>`;
      btn.addEventListener("click", () => {
        applyPresetObj(pr);
        renderCategory();
        showToast(`Preset: ${pr.name}`);
      });
      stripMods.appendChild(btn);
    });
    renderThemeDrawer();
    return;
  }

  const list = MODS[activeCat] || [];
  list.forEach((m) => {
    const chip = document.createElement("div");
    chip.className = "mod-chip" + (m.enabled ? " on" : "") + (selectedModId === m.id && m.settings.length ? " selected" : "");
    const label = document.createElement("span");
    label.textContent = m.name;
    chip.appendChild(label);
    chip.addEventListener("click", (e) => {
      if (e.target.classList.contains("mod-gear")) return;
      m.enabled = !m.enabled;
      if (m.settings.length) selectedModId = m.id;
      syncThreeAndHud();
      renderCategory();
    });
    if (m.settings.length) {
      const gear = document.createElement("button");
      gear.type = "button";
      gear.className = "mod-gear";
      gear.title = "Ustawienia";
      gear.textContent = "⚙";
      gear.addEventListener("click", (e) => {
        e.stopPropagation();
        selectedModId = selectedModId === m.id ? "" : m.id;
        renderCategory();
      });
      chip.appendChild(gear);
    }
    stripMods.appendChild(chip);
  });

  if (activeCat === "cosmetics") {
    const uploadLabel = document.createElement("label");
    uploadLabel.className = "mod-chip" + (customSkinDataUrl ? " on" : "");
    uploadLabel.textContent = customSkinName ? `Skin: ${customSkinName}` : "Wgraj skin (.png)";
    const fileInput = document.createElement("input");
    fileInput.type = "file";
    fileInput.accept = "image/png";
    fileInput.hidden = true;
    fileInput.addEventListener("change", () => {
      const f = fileInput.files && fileInput.files[0];
      if (!f) return;
      const reader = new FileReader();
      reader.onload = () => {
        customSkinDataUrl = String(reader.result);
        customSkinName = f.name.replace(/\.png$/i, "").slice(0, 14);
        syncThreeAndHud();
        renderCategory();
        showToast(`Załadowano skin: ${f.name}`);
      };
      reader.readAsDataURL(f);
    });
    uploadLabel.appendChild(fileInput);
    stripMods.appendChild(uploadLabel);

    if (customSkinDataUrl) {
      const resetBtn = document.createElement("button");
      resetBtn.type = "button";
      resetBtn.className = "mod-chip";
      resetBtn.textContent = "Reset skina";
      resetBtn.addEventListener("click", () => {
        customSkinDataUrl = null;
        customSkinName = "";
        syncThreeAndHud();
        renderCategory();
        showToast("Przywrócono domyślny skin");
      });
      stripMods.appendChild(resetBtn);
    }
  }

  const sel = list.find((m) => m.id === selectedModId && m.settings.length);
  if (!sel) {
    settingsDrawer.hidden = true;
    settingsDrawer.innerHTML = "";
    return;
  }
  renderModuleDrawer(sel);
}

function renderModuleDrawer(mod) {
  settingsDrawer.hidden = false;
  settingsDrawer.innerHTML = "";
  mod.settings.forEach((s) => {
    const box = document.createElement("div");
    box.className = "sd-item";

    if (s.type === "float") {
      box.innerHTML = `<div class="sd-item-head"><span>${s.label}</span><b>${s.val}</b></div>`;
      const input = document.createElement("input");
      input.type = "range";
      input.min = s.min; input.max = s.max; input.step = s.step; input.value = s.val;
      updateRangeFill(input);
      const valEl = box.querySelector("b");
      input.addEventListener("input", () => {
        s.val = parseFloat(input.value);
        valEl.textContent = String(s.val);
        updateRangeFill(input);
        syncThreeAndHud();
      });
      box.appendChild(input);
    } else if (s.type === "mode") {
      box.innerHTML = `<div class="sd-item-head"><span>${s.label}</span></div>`;
      const sel = document.createElement("select");
      s.modes.forEach((name, idx) => {
        const opt = document.createElement("option");
        opt.value = idx; opt.textContent = name;
        if (idx === s.val) opt.selected = true;
        sel.appendChild(opt);
      });
      sel.addEventListener("input", () => { s.val = parseInt(sel.value, 10); syncThreeAndHud(); });
      box.appendChild(sel);
    } else if (s.type === "bool") {
      box.innerHTML = `<label class="sd-row"><span>${s.label}</span><input class="sd-switch" type="checkbox" ${s.val ? "checked" : ""} /></label>`;
      box.querySelector("input").addEventListener("input", (e) => { s.val = e.target.checked; syncThreeAndHud(); });
    } else if (s.type === "color") {
      box.innerHTML = `<label class="sd-row"><span>${s.label}</span><input type="color" value="${s.val}" /></label>`;
      box.querySelector("input").addEventListener("input", (e) => { s.val = e.target.value; syncThreeAndHud(); });
    }
    settingsDrawer.appendChild(box);
  });
}

function renderThemeDrawer() {
  settingsDrawer.hidden = false;
  settingsDrawer.innerHTML = "";
  const items = [
    { label: "Tapeta", type: "select", val: THEME_STATE.backgroundIndex, opts: BG_NAMES, onChange: setWallpaperByIndex },
    { label: "Akcent", type: "color", val: THEME_STATE.accentColor, onChange: applyAccent },
    { label: "Chroma", type: "bool", val: THEME_STATE.chroma, onChange: (v) => { THEME_STATE.chroma = v; } },
    { label: "Język", type: "select", val: THEME_STATE.language === "PL" ? 0 : 1, opts: ["PL", "EN"], onChange: (v) => { THEME_STATE.language = v === 0 ? "PL" : "EN"; } },
    { label: "HUD Opacity", type: "range", val: THEME_STATE.hudOpacity, min: 0.2, max: 1.0, step: 0.05, onChange: (v) => { THEME_STATE.hudOpacity = v; } },
    { label: "Corner Radius", type: "range", val: THEME_STATE.cornerRadius, min: 0, max: 16, step: 1, onChange: (v) => { THEME_STATE.cornerRadius = v; } },
    { label: "HUD Shadow", type: "bool", val: THEME_STATE.hudShadow, onChange: (v) => { THEME_STATE.hudShadow = v; } },
    { label: "Mute Menu Music", type: "bool", val: THEME_STATE.muteMenuMusic, onChange: (v) => { THEME_STATE.muteMenuMusic = v; } }
  ];
  items.forEach((it) => {
    const box = document.createElement("div");
    box.className = "sd-item";
    if (it.type === "select") {
      box.innerHTML = `<div class="sd-item-head"><span>${it.label}</span></div>`;
      const s = document.createElement("select");
      it.opts.forEach((n, i) => { const o = document.createElement("option"); o.value = i; o.textContent = n; if (i === it.val) o.selected = true; s.appendChild(o); });
      s.addEventListener("input", () => it.onChange(parseInt(s.value, 10)));
      box.appendChild(s);
    } else if (it.type === "range") {
      box.innerHTML = `<div class="sd-item-head"><span>${it.label}</span><b>${it.val}</b></div>`;
      const r = document.createElement("input");
      r.type = "range"; r.min = it.min; r.max = it.max; r.step = it.step; r.value = it.val;
      updateRangeFill(r);
      const b = box.querySelector("b");
      r.addEventListener("input", () => { const v = parseFloat(r.value); b.textContent = String(v); updateRangeFill(r); it.onChange(v); });
      box.appendChild(r);
    } else if (it.type === "bool") {
      box.innerHTML = `<label class="sd-row"><span>${it.label}</span><input class="sd-switch" type="checkbox" ${it.val ? "checked" : ""} /></label>`;
      box.querySelector("input").addEventListener("input", (e) => it.onChange(e.target.checked));
    } else if (it.type === "color") {
      box.innerHTML = `<label class="sd-row"><span>${it.label}</span><input type="color" value="${it.val}" /></label>`;
      box.querySelector("input").addEventListener("input", (e) => it.onChange(e.target.value));
    }
    settingsDrawer.appendChild(box);
  });
}

document.querySelectorAll(".wheel-tab").forEach((tab) => {
  tab.addEventListener("click", () => {
    document.querySelectorAll(".wheel-tab").forEach((t) => t.classList.remove("active"));
    tab.classList.add("active");
    activeCat = tab.dataset.cat;
    const firstWithSettings = (MODS[activeCat] || []).find((m) => m.settings.length);
    selectedModId = firstWithSettings ? firstWithSettings.id : "";
    renderCategory();
    moveWheelIndicator();
  });
});

// Crystal Preloader Curtain dismissal
const preloader = document.getElementById("preloader");
if (preloader) {
  window.addEventListener("load", () => setTimeout(() => preloader.classList.add("done"), 360));
  setTimeout(() => preloader.classList.add("done"), 1100);
}

// Magnetic cursor ring & scroll reveal removed by unslop-ui pass (keeps splash screen!)

// Hero showcase screenshot tabs
const heroPreviewImg = document.getElementById("heroPreviewImg");
document.querySelectorAll(".shot-tab").forEach((tab) => {
  tab.addEventListener("click", () => {
    document.querySelectorAll(".shot-tab").forEach((t) => t.classList.toggle("active", t === tab));
    if (heroPreviewImg) {
      heroPreviewImg.style.opacity = "0";
      setTimeout(() => {
        heroPreviewImg.src = tab.dataset.src;
        heroPreviewImg.style.opacity = "1";
      }, 150);
    }
  });
});

// Content renders in place (no decorative scroll fade)

// Stage tool buttons: Shockwave pulse, PNG Screenshot & auto-orbit toggle
const pulseBtn = document.getElementById("pulseBtn");
const snapBtn = document.getElementById("snapBtn");
const orbitBtn = document.getElementById("orbitBtn");
if (pulseBtn) pulseBtn.addEventListener("click", () => { if (window.MC3D_PULSE) window.MC3D_PULSE(); });
if (snapBtn) snapBtn.addEventListener("click", () => {
  if (window.MC3D_SCREENSHOT) { window.MC3D_SCREENSHOT(); showToast("Zapisano teraclient-3d.png"); }
});
if (orbitBtn) {
  orbitBtn.addEventListener("click", () => {
    window.MC3D_ORBIT = !orbitBtn.classList.contains("active");
    orbitBtn.classList.toggle("active", window.MC3D_ORBIT);
  });
}

// Copy Minecraft mods path shortcut
document.getElementById("copyModsPath")?.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText("%appdata%\\.minecraft\\mods");
    showToast("Skopiowano %appdata%\\.minecraft\\mods");
  } catch {
    showToast("Ścieżka: %appdata%\\.minecraft\\mods");
  }
});

// Live Config card "Podgląd 3D" loader (reads untouched JSON over HTTP or applies matching preset!)
function signedArgbToHex(n) {
  const u = (n >>> 0) & 0xffffff;
  return "#" + u.toString(16).padStart(6, "0");
}
document.querySelectorAll(".cfg-preview-btn").forEach((btn) => {
  btn.addEventListener("click", async () => {
    const card = btn.closest(".cfg-card");
    if (!card) return;
    const file = card.dataset.configFile;
    const presetName = card.dataset.preset;
    let loaded = false;
    try {
      const res = await fetch(file);
      if (res.ok) {
        const json = await res.json();
        if (json.theme) {
          if (typeof json.theme.accentColor === "number") applyAccent(signedArgbToHex(json.theme.accentColor));
          if (typeof json.theme.backgroundIndex === "number") setWallpaperByIndex(json.theme.backgroundIndex);
        }
        if (json.modules) {
          for (const [id, data] of Object.entries(json.modules)) {
            const m = findMod(id);
            if (!m || !data) continue;
            if (typeof data.enabled === "boolean") m.enabled = data.enabled;
            if (data.settings) {
              for (const s of m.settings) {
                if (s.id in data.settings) {
                  s.val = s.type === "color" && typeof data.settings[s.id] === "number"
                    ? signedArgbToHex(data.settings[s.id])
                    : data.settings[s.id];
                }
              }
            }
          }
        }
        loaded = true;
      }
    } catch { /* fallback below when opened via file:// */ }

    if (!loaded && window.TERA_PRESETS) {
      const pr = window.TERA_PRESETS.find((p) => p.name === presetName) || window.TERA_PRESETS[0];
      applyPresetObj(pr);
    }
    syncThreeAndHud();
    renderCategory();
    if (window.MC3D_PULSE) window.MC3D_PULSE();
    document.getElementById("studio")?.scrollIntoView({ behavior: "smooth", block: "start" });
    showToast(`Załadowano podgląd: ${file.replace("configs/", "")}`);
  });
});

// Copy exact TERA: share code for the 3 uploaded user configs
document.querySelectorAll(".cfg-copy-btn").forEach((btn) => {
  btn.addEventListener("click", async () => {
    const card = btn.closest(".cfg-card");
    if (!card) return;
    const name = (card.dataset.configFile || "").replace("configs/", "");
    const code = window.TERA_CONFIG_CODES && window.TERA_CONFIG_CODES[name];
    if (!code) {
      showToast(`Brak kodu dla ${name}`);
      return;
    }
    try {
      await navigator.clipboard.writeText(code);
      showToast(`Skopiowano kod TERA: (${name})`);
    } catch {
      window.prompt(`Kod ${name}:`, code);
    }
  });
});

// Downloads loader filter
document.querySelectorAll(".filter-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    const f = btn.dataset.filter;
    document.querySelectorAll(".filter-btn").forEach((b) => b.classList.toggle("active", b === btn));
    document.querySelectorAll("#dlGrid .dl-card").forEach((card) => {
      card.hidden = f !== "all" && card.dataset.loader !== f;
    });
  });
});

renderCategory();
syncThreeAndHud();
requestAnimationFrame(moveWheelIndicator);
setTimeout(moveWheelIndicator, 120);

// Export COMPLETE 51-module config (JSON & GZIP+Base64 TERA: code matching ConfigManager.java 1:1!)
function hexToSignedArgb(hex) {
  const argb = (0xff000000 | parseInt(hex.replace("#", ""), 16)) >>> 0;
  return argb > 0x7fffffff ? argb - 0x100000000 : argb;
}

function buildConfigObject() {
  const accentInt = hexToSignedArgb(THEME_STATE.accentColor);
  const outMods = {};
  for (const list of Object.values(MODS)) {
    for (const m of list) {
      const sets = {};
      for (const s of m.settings) {
        sets[s.id] = s.type === "color" ? hexToSignedArgb(s.val) : s.val;
      }
      outMods[m.id] = {
        enabled: m.enabled,
        ...(HUD_POS[m.id] ? { x: HUD_POS[m.id].x, y: HUD_POS[m.id].y } : {}),
        settings: sets
      };
    }
  }
  return {
    theme: {
      language: THEME_STATE.language,
      accentColor: accentInt,
      chroma: THEME_STATE.chroma,
      backgroundIndex: THEME_STATE.backgroundIndex,
      bgTintColor: accentInt,
      bgTintStrength: THEME_STATE.bgTintStrength,
      bgSpeed: THEME_STATE.bgSpeed,
      hudOpacity: THEME_STATE.hudOpacity,
      cornerRadius: THEME_STATE.cornerRadius,
      hudShadow: THEME_STATE.hudShadow,
      muteMenuMusic: THEME_STATE.muteMenuMusic,
      logoStyle: THEME_STATE.logoStyle
    },
    modules: outMods
  };
}

async function exportTeraCode() {
  const json = JSON.stringify(buildConfigObject());
  if ("CompressionStream" in window) {
    const stream = new Blob([json]).stream().pipeThrough(new CompressionStream("gzip"));
    const bytes = new Uint8Array(await new Response(stream).arrayBuffer());
    let bin = "";
    for (const b of bytes) bin += String.fromCharCode(b);
    return "TERA:" + btoa(bin);
  }
  return json;
}

document.getElementById("wheelCopyBtn")?.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(await exportTeraCode());
    showToast("Skopiowano kod TERA: (51 modułów)");
  } catch {
    showToast("Nie udało się skopiować — pobierz plik .json");
  }
});

document.getElementById("wheelDlBtn")?.addEventListener("click", () => {
  const blob = new Blob([JSON.stringify(buildConfigObject(), null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "teraclient-custom.json";
  a.click();
  URL.revokeObjectURL(url);
  showToast("Pobrano teraclient-custom.json");
});

// Draggable HUD widgets right inside the 3D Minecraft viewport
const mcStage = document.getElementById("mcStage");
const DRAG_HUD_MAP = [
  { elId: "hudFps", modId: "fps" },
  { elId: "hudSpotify", modId: "spotify" },
  { elId: "hudLyrics", modId: "lyrics" },
  { elId: "hudKeys", modId: "keystrokes" },
  { elId: "hudSprint", modId: "sprinthud" },
  { elId: "hudSneak", modId: "togglesneak" }
];

if (mcStage) {
  DRAG_HUD_MAP.forEach(({ elId, modId }) => {
    const el = document.getElementById(elId);
    if (!el) return;
    let dragging = false, startX = 0, startY = 0, origL = 0, origT = 0;

    el.addEventListener("pointerdown", (e) => {
      e.stopPropagation();
      e.preventDefault();
      const stageRect = mcStage.getBoundingClientRect();
      const rect = el.getBoundingClientRect();
      if (el.parentElement !== mcStage) {
        el.style.left = `${rect.left - stageRect.left}px`;
        el.style.top = `${rect.top - stageRect.top}px`;
        el.style.bottom = "auto";
        el.style.right = "auto";
        el.style.position = "absolute";
        mcStage.appendChild(el);
      }
      dragging = true;
      el.classList.add("dragging");
      startX = e.clientX;
      startY = e.clientY;
      origL = parseFloat(el.style.left) || 0;
      origT = parseFloat(el.style.top) || 0;
    });

    window.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      const stageRect = mcStage.getBoundingClientRect();
      const nx = Math.max(4, Math.min(stageRect.width - el.offsetWidth - 4, origL + (e.clientX - startX)));
      const ny = Math.max(4, Math.min(stageRect.height - el.offsetHeight - 4, origT + (e.clientY - startY)));
      el.style.left = `${nx}px`;
      el.style.top = `${ny}px`;
      HUD_POS[modId] = { x: Math.round(nx * 0.65), y: Math.round(ny * 0.65) };
    });

    window.addEventListener("pointerup", () => {
      if (!dragging) return;
      dragging = false;
      el.classList.remove("dragging");
    });
  });
}

// Keyboard-navigable Lightbox
const lightbox = document.getElementById("lightbox");
const lightboxImg = document.getElementById("lightboxImg");
const lightboxClose = document.getElementById("lightboxClose");
const lightboxPrev = document.getElementById("lightboxPrev");
const lightboxNext = document.getElementById("lightboxNext");
const lbItems = Array.from(document.querySelectorAll("[data-lightbox]"));
let lbIdx = 0;

function openLbAt(i) {
  if (!lbItems.length) return;
  lbIdx = (i + lbItems.length) % lbItems.length;
  const img = lbItems[lbIdx];
  lightboxImg.src = img.currentSrc || img.src;
  lightboxImg.alt = img.alt;
  lightbox.classList.add("open");
}
const closeLb = () => { lightbox.classList.remove("open"); lightboxImg.src = ""; };

lbItems.forEach((img, i) => img.addEventListener("click", () => openLbAt(i)));
lightboxClose?.addEventListener("click", closeLb);
lightboxPrev?.addEventListener("click", (e) => { e.stopPropagation(); openLbAt(lbIdx - 1); });
lightboxNext?.addEventListener("click", (e) => { e.stopPropagation(); openLbAt(lbIdx + 1); });
lightbox?.addEventListener("click", (e) => { if (e.target === lightbox) closeLb(); });
document.addEventListener("keydown", (e) => {
  if (!lightbox.classList.contains("open")) return;
  if (e.key === "Escape") closeLb();
  if (e.key === "ArrowLeft") openLbAt(lbIdx - 1);
  if (e.key === "ArrowRight") openLbAt(lbIdx + 1);
});
