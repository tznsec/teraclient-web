// Flagship Three.js 3D Minecraft Viewport for TeraClient by tznsec
// Real 64x64 UV skin (Steve/Santa), 5 distinct 3D hats, flapping wings, waving cape,
// extruded 3D diamond sword, floating 3D particles, rising mist aura, energy rings,
// and silky smooth 1st / 2nd / 3rd person cameras. Works straight from file:// (zero CORS!).
(function () {
  const container = document.getElementById("mcViewport");
  if (!container || typeof THREE === "undefined" || !window.MC_TEX) return;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x070b14);
  scene.fog = new THREE.FogExp2(0x070b14, 0.058);

  const camera = new THREE.PerspectiveCamera(
    56,
    container.clientWidth / Math.max(1, container.clientHeight),
    0.05,
    120
  );
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance", preserveDrawingBuffer: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(container.clientWidth, container.clientHeight);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  container.appendChild(renderer.domElement);

  // Cinematic 3-point lighting
  const hemi = new THREE.HemisphereLight(0xe0f2fe, 0x111827, 1.05);
  scene.add(hemi);
  const keyLight = new THREE.DirectionalLight(0xffffff, 1.0);
  keyLight.position.set(4.5, 8, 5.5);
  scene.add(keyLight);
  const rimLight = new THREE.PointLight(0x4cc9f0, 3.0, 14);
  rimLight.position.set(-2.6, 2.4, -2.4);
  scene.add(rimLight);
  const fillLight = new THREE.PointLight(0x818cf8, 1.4, 12);
  fillLight.position.set(2.8, 1.2, 2.2);
  scene.add(fillLight);

  // Atmospheric stage floor + subtle glowing grid
  const floorGeo = new THREE.CircleGeometry(18, 64);
  const floorMat = new THREE.MeshStandardMaterial({ color: 0x0b1220, roughness: 0.9, metalness: 0.12 });
  const floor = new THREE.Mesh(floorGeo, floorMat);
  floor.rotation.x = -Math.PI / 2;
  scene.add(floor);

  const grid = new THREE.GridHelper(20, 20, 0x2c4b6e, 0x111c2d);
  grid.position.y = 0.004;
  scene.add(grid);

  // Starfield sky dome inside the 3D viewport
  const starCount = 140;
  const starPos = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.random() * Math.PI * 0.44 + 0.08;
    const r = 24 + Math.random() * 14;
    starPos[i * 3] = Math.cos(theta) * Math.cos(phi) * r;
    starPos[i * 3 + 1] = Math.sin(phi) * r;
    starPos[i * 3 + 2] = Math.sin(theta) * Math.cos(phi) * r;
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute("position", new THREE.BufferAttribute(starPos, 3));
  const starMat = new THREE.PointsMaterial({ color: 0xe2e8f0, size: 0.16, transparent: true, opacity: 0.72 });
  const stars = new THREE.Points(starGeo, starMat);
  scene.add(stars);

  // Pixel-crisp texture loader from base64 data URIs
  function loadPixelTex(dataUri) {
    const tex = new THREE.TextureLoader().load(dataUri);
    tex.magFilter = THREE.NearestFilter;
    tex.minFilter = THREE.NearestFilter;
    tex.generateMipmaps = false;
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function setFaceUV(geo, faceIdx, x, y, w, h, tw = 64, th = 64) {
    const uv = geo.attributes.uv;
    const u0 = x / tw;
    const u1 = (x + w) / tw;
    const v0 = 1 - (y + h) / th;
    const v1 = 1 - y / th;
    const i = faceIdx * 4;
    uv.setXY(i + 0, u0, v1);
    uv.setXY(i + 1, u1, v1);
    uv.setXY(i + 2, u0, v0);
    uv.setXY(i + 3, u1, v0);
  }

  // BoxGeometry faces: 0:+x, 1:-x, 2:+y, 3:-y, 4:+z (front), 5:-z (back)
  function makeSkinBox(bw, bh, bd, uvMap, mat, inflate = 0) {
    const s = 1 / 16;
    const geo = new THREE.BoxGeometry(bw * s + inflate, bh * s + inflate, bd * s + inflate);
    setFaceUV(geo, 0, uvMap.px[0], uvMap.px[1], bd, bh);
    setFaceUV(geo, 1, uvMap.nx[0], uvMap.nx[1], bd, bh);
    setFaceUV(geo, 2, uvMap.py[0], uvMap.py[1], bw, bd);
    setFaceUV(geo, 3, uvMap.ny[0], uvMap.ny[1], bw, bd);
    setFaceUV(geo, 4, uvMap.pz[0], uvMap.pz[1], bw, bh);
    setFaceUV(geo, 5, uvMap.nz[0], uvMap.nz[1], bw, bh);
    geo.attributes.uv.needsUpdate = true;
    return new THREE.Mesh(geo, mat);
  }

  const steveTex = loadPixelTex(window.MC_TEX.steve);
  const santaTex = loadPixelTex(window.MC_TEX.santa);
  const skinMat = new THREE.MeshStandardMaterial({ map: steveTex, roughness: 0.72, metalness: 0.04 });
  const skinOuterMat = new THREE.MeshStandardMaterial({ map: steveTex, transparent: true, alphaTest: 0.1, roughness: 0.72 });

  // Authentic Minecraft Player Rig (1.8m tall, feet at y=0)
  const player = new THREE.Group();
  scene.add(player);

  const headPivot = new THREE.Group();
  headPivot.position.set(0, 1.5, 0);
  const head = makeSkinBox(8, 8, 8, {
    px: [16, 8], nx: [0, 8], py: [8, 0], ny: [16, 0], pz: [8, 8], nz: [24, 8]
  }, skinMat);
  head.position.set(0, 0.25, 0);
  const headLayer = makeSkinBox(8, 8, 8, {
    px: [48, 8], nx: [32, 8], py: [40, 0], ny: [48, 0], pz: [40, 8], nz: [56, 8]
  }, skinOuterMat, 0.045);
  headLayer.position.set(0, 0.25, 0);
  headPivot.add(head, headLayer);
  player.add(headPivot);

  const torso = makeSkinBox(8, 12, 4, {
    px: [28, 20], nx: [16, 20], py: [20, 16], ny: [28, 16], pz: [20, 20], nz: [32, 20]
  }, skinMat);
  torso.position.set(0, 1.125, 0);
  player.add(torso);

  const rightArmPivot = new THREE.Group();
  rightArmPivot.position.set(-0.375, 1.4375, 0);
  const rightArm = makeSkinBox(4, 12, 4, {
    px: [48, 20], nx: [40, 20], py: [44, 16], ny: [48, 16], pz: [44, 20], nz: [52, 20]
  }, skinMat);
  rightArm.position.set(0, -0.3125, 0);
  rightArmPivot.add(rightArm);
  player.add(rightArmPivot);

  const leftArmPivot = new THREE.Group();
  leftArmPivot.position.set(0.375, 1.4375, 0);
  const leftArm = makeSkinBox(4, 12, 4, {
    px: [40, 52], nx: [32, 52], py: [36, 48], ny: [40, 48], pz: [36, 52], nz: [44, 52]
  }, skinMat);
  leftArm.position.set(0, -0.3125, 0);
  leftArmPivot.add(leftArm);
  player.add(leftArmPivot);

  const rightLegPivot = new THREE.Group();
  rightLegPivot.position.set(-0.125, 0.75, 0);
  const rightLeg = makeSkinBox(4, 12, 4, {
    px: [8, 20], nx: [0, 20], py: [4, 16], ny: [8, 16], pz: [4, 20], nz: [12, 20]
  }, skinMat);
  rightLeg.position.set(0, -0.375, 0);
  rightLegPivot.add(rightLeg);
  player.add(rightLegPivot);

  const leftLegPivot = new THREE.Group();
  leftLegPivot.position.set(0.125, 0.75, 0);
  const leftLeg = makeSkinBox(4, 12, 4, {
    px: [24, 52], nx: [16, 52], py: [20, 48], ny: [24, 48], pz: [20, 52], nz: [28, 52]
  }, skinMat);
  leftLeg.position.set(0, -0.375, 0);
  leftLegPivot.add(leftLeg);
  player.add(leftLegPivot);

  // Real Cropped Cape mesh on player's BACK (-Z)
  const capeTex = loadPixelTex(window.MC_TEX.cape);
  const capeGeo = new THREE.BoxGeometry(0.62, 0.98, 0.045);
  const capeMat = new THREE.MeshStandardMaterial({ map: capeTex, roughness: 0.65, metalness: 0.1 });
  const capePivot = new THREE.Group();
  capePivot.position.set(0, 1.46, -0.145);
  const capeMesh = new THREE.Mesh(capeGeo, capeMat);
  capeMesh.position.set(0, -0.49, 0);
  capePivot.add(capeMesh);
  player.add(capePivot);

  // Real 3D Layered Flapping Wings on player's BACK (-Z)
  const wingMat = new THREE.MeshStandardMaterial({
    color: 0xbae6fd,
    emissive: 0x38bdf8,
    emissiveIntensity: 0.42,
    transparent: true,
    opacity: 0.9,
    roughness: 0.35
  });
  function buildWingSide(dir) {
    const p = new THREE.Group();
    p.position.set(dir * 0.11, 1.30, -0.17);
    const upper = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.34, 0.045), wingMat);
    upper.position.set(dir * 0.38, 0.16, 0);
    upper.rotation.z = dir * 0.30;
    const mid = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.24, 0.04), wingMat);
    mid.position.set(dir * 0.30, -0.04, 0);
    mid.rotation.z = dir * 0.12;
    const tip = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.18, 0.035), wingMat);
    tip.position.set(dir * 0.20, -0.22, 0);
    tip.rotation.z = dir * -0.10;
    p.add(upper, mid, tip);
    return p;
  }
  const wingLPivot = buildWingSide(1);
  const wingRPivot = buildWingSide(-1);
  player.add(wingLPivot, wingRPivot);

  // 5 Distinct Real 3D Hat Models anchored to headPivot!
  const hats = {};

  // 0: Santa Hat (brim + cone + drooping back flop + pompom!)
  const santaHat = new THREE.Group();
  const sBrim = new THREE.Mesh(new THREE.BoxGeometry(0.60, 0.12, 0.60), new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.85 }));
  sBrim.position.set(0, 0.50, 0);
  const sCone = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.22, 0.46), new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.6 }));
  sCone.position.set(0, 0.64, -0.02);
  const sFlop = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.18, 0.34), new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.6 }));
  sFlop.position.set(0, 0.72, -0.20);
  sFlop.rotation.x = -0.35;
  const sPom = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, 0.16), new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0x444444, emissiveIntensity: 0.2 }));
  sPom.position.set(0, 0.66, -0.40);
  santaHat.add(sBrim, sCone, sFlop, sPom);
  hats[0] = santaHat;

  // 1: Reindeer Antlers
  const antlers = new THREE.Group();
  const antMat = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.7 });
  const band = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.07, 0.12), new THREE.MeshStandardMaterial({ color: 0x78350f }));
  band.position.set(0, 0.52, 0);
  antlers.add(band);
  [-1, 1].forEach((dir) => {
    const stem = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.44, 0.08), antMat);
    stem.position.set(dir * 0.24, 0.72, 0);
    stem.rotation.z = dir * -0.28;
    const br1 = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.07, 0.07), antMat);
    br1.position.set(dir * 0.34, 0.80, 0.04);
    const br2 = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.20, 0.07), antMat);
    br2.position.set(dir * 0.42, 0.90, 0.04);
    antlers.add(stem, br1, br2);
  });
  hats[1] = antlers;

  // 2: Ice Crown
  const crown = new THREE.Group();
  const cMat = new THREE.MeshStandardMaterial({ color: 0x7dd3fc, emissive: 0x38bdf8, emissiveIntensity: 0.6, roughness: 0.2, metalness: 0.4 });
  const cBase = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.10, 0.56), cMat);
  cBase.position.set(0, 0.53, 0);
  crown.add(cBase);
  [[-0.22, -0.22], [0.22, -0.22], [-0.22, 0.22], [0.22, 0.22], [0, 0.23], [0, -0.23]].forEach(([x, z]) => {
    const spike = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.22, 0.10), cMat);
    spike.position.set(x, 0.66, z);
    crown.add(spike);
  });
  hats[2] = crown;

  // 5: Floating Rotating Crystal
  const crystal = new THREE.Group();
  const crMat = new THREE.MeshStandardMaterial({ color: 0xc084fc, emissive: 0xa855f7, emissiveIntensity: 0.8, roughness: 0.15, metalness: 0.5 });
  const crMesh = new THREE.Mesh(new THREE.OctahedronGeometry(0.20, 0), crMat);
  crMesh.position.set(0, 0.82, 0);
  crystal.add(crMesh);
  hats[5] = crystal;

  // 8: Cat Ears
  const catEars = new THREE.Group();
  const ceOuter = new THREE.MeshStandardMaterial({ color: 0xf472b6, emissive: 0xdb2777, emissiveIntensity: 0.25, roughness: 0.6 });
  const ceInner = new THREE.MeshStandardMaterial({ color: 0xfce7f3, roughness: 0.7 });
  [-1, 1].forEach((dir) => {
    const ear = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.22, 0.08), ceOuter);
    ear.position.set(dir * 0.18, 0.60, 0.04);
    const inE = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.13, 0.04), ceInner);
    inE.position.set(dir * 0.18, 0.59, 0.085);
    catEars.add(ear, inE);
  });
  hats[8] = catEars;

  Object.values(hats).forEach((g) => {
    g.visible = false;
    headPivot.add(g);
  });

  // Real 3D Extruded Minecraft Diamond Sword (5 pixel-crisp stacked layers)
  const swordTex = loadPixelTex(window.MC_TEX.sword);
  const swordMat = new THREE.MeshStandardMaterial({
    map: swordTex,
    transparent: true,
    alphaTest: 0.2,
    side: THREE.DoubleSide,
    roughness: 0.28,
    metalness: 0.32
  });
  function createSword3D(scale = 0.68) {
    const g = new THREE.Group();
    for (let z = -2; z <= 2; z++) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(scale, scale), swordMat);
      m.position.z = z * 0.008;
      g.add(m);
    }
    return g;
  }
  const worldSword = createSword3D(0.68);
  worldSword.position.set(0, -0.58, 0.24);
  worldSword.rotation.set(0.2, Math.PI * 0.5, 0.3);
  rightArmPivot.add(worldSword);

  // First-person held sword attached in front of camera
  const fpSwordGroup = new THREE.Group();
  const fpSword = createSword3D(0.68);
  fpSword.position.set(0.12, 0.04, 0);
  fpSwordGroup.add(fpSword);
  scene.add(fpSwordGroup);

  // 3D Energy Rings + Rising Mist Aura
  const ringMat1 = new THREE.MeshBasicMaterial({ color: 0x4cc9f0, transparent: true, opacity: 0.78, side: THREE.DoubleSide });
  const ringMat2 = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.45, side: THREE.DoubleSide });
  const ring1 = new THREE.Mesh(new THREE.RingGeometry(0.74, 0.82, 56), ringMat1);
  ring1.rotation.x = -Math.PI / 2;
  ring1.position.y = 0.04;
  scene.add(ring1);

  const ring2 = new THREE.Mesh(new THREE.RingGeometry(1.06, 1.12, 56), ringMat2);
  ring2.rotation.x = -Math.PI / 2;
  ring2.position.y = 0.06;
  scene.add(ring2);

  const orbitalRing = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.02, 12, 64), ringMat1);
  orbitalRing.position.y = 1.05;
  scene.add(orbitalRing);

  const auraMat = new THREE.MeshBasicMaterial({
    color: 0x4cc9f0,
    transparent: true,
    opacity: 0.16,
    side: THREE.DoubleSide,
    depthWrite: false
  });
  const auraCyl = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.54, 1.85, 32, 1, true), auraMat);
  auraCyl.position.y = 0.94;
  scene.add(auraCyl);

  // Floating 3D glowing particles orbiting the player
  const pCount = 34;
  const pPos = new Float32Array(pCount * 3);
  const pAngles = new Float32Array(pCount);
  const pRadii = new Float32Array(pCount);
  const pHeights = new Float32Array(pCount);
  for (let i = 0; i < pCount; i++) {
    pAngles[i] = Math.random() * Math.PI * 2;
    pRadii[i] = 0.85 + Math.random() * 1.15;
    pHeights[i] = 0.15 + Math.random() * 2.2;
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute("position", new THREE.BufferAttribute(pPos, 3));
  const pMat = new THREE.PointsMaterial({ color: 0x4cc9f0, size: 0.09, transparent: true, opacity: 0.85 });
  const floatingParticles = new THREE.Points(pGeo, pMat);
  scene.add(floatingParticles);

  // Camera state: "fp" (1. osoba), "front" (2. osoba), "back" (3. osoba) + inertia + zoom!
  let camMode = "front";
  let orbitYaw = 0;
  let orbitVel = 0;
  let camDist = 3.75;
  let targetCamDist = 3.75;
  let dragging = false;
  let lastX = 0;
  const targetCamPos = new THREE.Vector3(0, 1.65, 3.8);
  const targetLook = new THREE.Vector3(0, 1.15, 0);

  container.addEventListener("pointerdown", (e) => {
    if (camMode === "fp") return;
    dragging = true;
    lastX = e.clientX;
    container.style.cursor = "grabbing";
  });
  window.addEventListener("pointerup", () => {
    dragging = false;
    container.style.cursor = camMode === "fp" ? "default" : "grab";
  });
  window.addEventListener("pointermove", (e) => {
    if (!dragging || camMode === "fp") return;
    const dx = e.clientX - lastX;
    orbitVel = dx * 0.0085;
    orbitYaw += dx * 0.011;
    lastX = e.clientX;
  });
  container.addEventListener("wheel", (e) => {
    if (camMode === "fp") return;
    e.preventDefault();
    targetCamDist = Math.max(2.35, Math.min(6.2, targetCamDist + e.deltaY * 0.0022));
  }, { passive: false });

  // Cinematic glowing pedestal + volumetric overhead light beam
  const pedMat = new THREE.MeshStandardMaterial({
    color: 0x0b1222, roughness: 0.32, metalness: 0.65
  });
  const pedMesh = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 1.28, 0.07, 48), pedMat);
  pedMesh.position.y = -0.036;
  scene.add(pedMesh);

  const pedRimMat = new THREE.MeshBasicMaterial({
    color: 0x4cc9f0, transparent: true, opacity: 0.65
  });
  const pedRim = new THREE.Mesh(new THREE.TorusGeometry(1.20, 0.016, 8, 64), pedRimMat);
  pedRim.rotation.x = Math.PI / 2;
  pedRim.position.y = 0.006;
  scene.add(pedRim);

  const beamMat = new THREE.MeshBasicMaterial({
    color: 0x4cc9f0, transparent: true, opacity: 0.06, side: THREE.DoubleSide,
    depthWrite: false, blending: THREE.AdditiveBlending
  });
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 1.45, 5.2, 32, 1, true), beamMat);
  beam.position.y = 2.6;
  scene.add(beam);

  // 6 Orbiting Glowing Energy Crystals (rotate around player when Aura is enabled!)
  const crystalGroup = new THREE.Group();
  const crystalMat = new THREE.MeshStandardMaterial({
    color: 0xffffff, emissive: 0x4cc9f0, emissiveIntensity: 1.2, roughness: 0.15, metalness: 0.4
  });
  const crystals = [];
  for (let i = 0; i < 6; i++) {
    const m = new THREE.Mesh(new THREE.OctahedronGeometry(0.085, 0), crystalMat);
    crystalGroup.add(m);
    crystals.push({ mesh: m, angle: (i / 6) * Math.PI * 2, alt: 0.55 + (i % 3) * 0.48, radius: 1.08 + (i % 2) * 0.28 });
  }
  scene.add(crystalGroup);

  // 24 Radial 3D Burst Sparks for Shockwave Impulse!
  const sparkCount = 24;
  const sparkPos = new Float32Array(sparkCount * 3);
  const sparkDirs = [];
  for (let i = 0; i < sparkCount; i++) {
    const a = (i / sparkCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.22;
    const vy = 0.18 + Math.random() * 0.65;
    sparkDirs.push({ x: Math.cos(a), y: vy, z: Math.sin(a), spd: 2.2 + Math.random() * 2.4 });
  }
  const sparkGeo = new THREE.BufferGeometry();
  sparkGeo.setAttribute("position", new THREE.BufferAttribute(sparkPos, 3));
  const sparkMat = new THREE.PointsMaterial({
    color: 0xffffff, size: 0.13, transparent: true, opacity: 0,
    blending: THREE.AdditiveBlending, depthWrite: false
  });
  const sparkPoints = new THREE.Points(sparkGeo, sparkMat);
  scene.add(sparkPoints);

  document.querySelectorAll("[data-cam]").forEach((btn) => {
    btn.addEventListener("click", () => {
      camMode = btn.dataset.cam;
      orbitYaw = 0;
      document.querySelectorAll("[data-cam]").forEach((b) => b.classList.toggle("active", b === btn));
      container.style.cursor = camMode === "fp" ? "default" : "grab";
    });
  });

  window.MC3D_STATE = {
    accent: 0x4cc9f0,
    swingMode: "spin260",
    swingSpeed: 1.0,
    rings: true,
    aura: true,
    cape: true,
    glass: true,
    hatIdx: 0,
    wingIdx: 0,
    customSkinUrl: null
  };

  let lastCustomSkinUrl = null;
  let customSkinTex = null;

  const WING_COLORS = { 0: 0xbae6fd, 1: 0x334155, 2: 0xef4444, 3: 0xf472b6 };

  function resize() {
    if (!container.clientWidth || !container.clientHeight) return;
    camera.aspect = container.clientWidth / container.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(container.clientWidth, container.clientHeight);
  }
  window.addEventListener("resize", resize);
  resize();

  // Shockwave pulse ring (triggered by clicking stage, switching presets, or "Impuls" button!)
  const pulseGeo = new THREE.RingGeometry(0.35, 0.48, 64);
  const pulseMat = new THREE.MeshBasicMaterial({
    color: 0x4cc9f0, side: THREE.DoubleSide, transparent: true, opacity: 0,
    blending: THREE.AdditiveBlending, depthWrite: false
  });
  const pulseRing = new THREE.Mesh(pulseGeo, pulseMat);
  pulseRing.rotation.x = -Math.PI / 2;
  pulseRing.position.y = 0.04;
  scene.add(pulseRing);

  const pulseRing2 = new THREE.Mesh(new THREE.RingGeometry(0.25, 0.31, 64), pulseMat.clone());
  pulseRing2.rotation.x = -Math.PI / 2;
  pulseRing2.position.y = 0.07;
  scene.add(pulseRing2);

  let pulseAge = 99;
  window.MC3D_ORBIT = true;
  window.MC3D_PULSE = () => { pulseAge = 0; };
  window.MC3D_SCREENSHOT = () => {
    renderer.render(scene, camera);
    const a = document.createElement("a");
    a.href = renderer.domElement.toDataURL("image/png");
    a.download = "teraclient-3d.png";
    a.click();
  };
  renderer.domElement.addEventListener("dblclick", () => { orbitYaw = 0; orbitVel = 0; targetCamDist = 3.75; window.MC3D_PULSE(); });
  renderer.domElement.addEventListener("click", () => { window.MC3D_PULSE(); });
  const bgTargetCol = new THREE.Color(0x070b14);
  const tmpAccent = new THREE.Color(0x4cc9f0);

  function animate(now) {
    requestAnimationFrame(animate);
    const t = now * 0.001;
    const st = window.MC3D_STATE;

    // Inertia & smooth zoom damping
    if (!dragging) {
      orbitYaw += orbitVel;
      orbitVel *= 0.92;
    }
    camDist += (targetCamDist - camDist) * 0.12;

    // Live color sync (lights + sky/fog ambient tint + shockwave + pedestal + crystals!)
    tmpAccent.setHex(st.accent);
    bgTargetCol.setHex(0x060a13).lerp(tmpAccent, 0.085);
    scene.background.lerp(bgTargetCol, 0.08);
    scene.fog.color.lerp(bgTargetCol, 0.08);
    rimLight.color.setHex(st.accent);
    ringMat1.color.setHex(st.accent);
    auraMat.color.setHex(st.accent);
    pMat.color.setHex(st.accent);
    pulseMat.color.setHex(st.accent);
    pulseRing2.material.color.setHex(0xffffff);
    pedRimMat.color.setHex(st.accent);
    beamMat.color.setHex(st.accent);
    crystalMat.emissive.setHex(st.accent);
    sparkMat.color.setHex(st.accent);

    // Expanding double ground shockwave + radial 3D burst sparks
    if (pulseAge < 1.2) {
      pulseAge += 0.022;
      const pNorm = pulseAge / 1.2;
      const s = 1 + pulseAge * 6.8;
      pulseRing.scale.set(s, s, 1);
      pulseMat.opacity = Math.max(0, (1 - pNorm) * 0.85);
      const s2 = 1 + Math.max(0, pulseAge - 0.1) * 8.2;
      pulseRing2.scale.set(s2, s2, 1);
      pulseRing2.material.opacity = Math.max(0, (1 - pNorm) * 0.55);

      const spAttr = sparkGeo.attributes.position;
      for (let i = 0; i < sparkCount; i++) {
        const d = sparkDirs[i];
        const dist = pulseAge * d.spd;
        spAttr.setXYZ(i, d.x * dist, 0.9 + d.y * dist - pulseAge * pulseAge * 0.9, d.z * dist);
      }
      spAttr.needsUpdate = true;
      sparkMat.opacity = Math.max(0, (1 - pNorm) * 0.95);
    } else {
      pulseMat.opacity = 0;
      pulseRing2.material.opacity = 0;
      sparkMat.opacity = 0;
    }

    // Visibility sync
    ring1.visible = ring2.visible = orbitalRing.visible = st.rings;
    auraCyl.visible = floatingParticles.visible = crystalGroup.visible = beam.visible = st.aura;
    capePivot.visible = st.cape;
    Object.entries(hats).forEach(([k, g]) => { g.visible = Number(k) === st.hatIdx; });
    crMesh.rotation.y = t * 1.8;
    crMesh.position.y = 0.84 + Math.sin(t * 2.4) * 0.05;

    // Orbiting crystals animation
    for (let i = 0; i < crystals.length; i++) {
      const c = crystals[i];
      const ang = c.angle + t * (0.95 + (i % 2) * 0.35);
      c.mesh.position.set(
        Math.cos(ang) * c.radius,
        c.alt + Math.sin(t * 2.1 + i) * 0.18,
        Math.sin(ang) * c.radius
      );
      c.mesh.rotation.x = t * 1.6 + i;
      c.mesh.rotation.y = t * 2.2;
    }

    // Swap real skin PNG between uploaded custom skin, Santa & Steve
    if (st.customSkinUrl !== lastCustomSkinUrl) {
      lastCustomSkinUrl = st.customSkinUrl;
      customSkinTex = st.customSkinUrl ? loadPixelTex(st.customSkinUrl) : null;
    }
    const targetSkin = customSkinTex || (st.hatIdx === 0 ? santaTex : steveTex);
    if (skinMat.map !== targetSkin) {
      skinMat.map = targetSkin;
      skinOuterMat.map = targetSkin;
      skinMat.needsUpdate = true;
      skinOuterMat.needsUpdate = true;
    }

    // Wing colors & living flap
    const wHex = WING_COLORS[st.wingIdx] || 0xbae6fd;
    wingMat.color.setHex(wHex);
    wingMat.emissive.setHex(wHex);
    const flap = Math.sin(t * 4.4) * 0.44;
    wingLPivot.rotation.y = flap;
    wingRPivot.rotation.y = -flap;
    capePivot.rotation.x = 0.16 + Math.sin(t * 2.3) * 0.08;

    // Liquid Glass opacity
    swordMat.opacity = st.glass ? 0.66 : 1.0;

    // Subtle breathing animation
    headPivot.rotation.y = Math.sin(t * 0.9) * 0.14;
    leftArmPivot.rotation.x = Math.sin(t * 1.4) * 0.08;
    rightLegPivot.rotation.x = -Math.sin(t * 1.4) * 0.04;
    leftLegPivot.rotation.x = Math.sin(t * 1.4) * 0.04;

    // Rings & aura animation
    ring1.rotation.z = t * 1.05;
    ring2.rotation.z = -t * 0.72;
    orbitalRing.rotation.x = Math.sin(t * 0.8) * 0.45 + 0.5;
    orbitalRing.rotation.y = t * 1.1;
    const pulse = 0.5 + 0.5 * Math.sin(t * 3.0);
    auraCyl.scale.set(1 + pulse * 0.08, 1, 1 + pulse * 0.08);
    auraMat.opacity = 0.10 + pulse * 0.10;

    // Floating 3D particles
    const attr = pGeo.attributes.position;
    for (let i = 0; i < pCount; i++) {
      const a = pAngles[i] + t * 0.35;
      const r = pRadii[i];
      const y = (pHeights[i] + t * 0.25) % 2.4;
      attr.setXYZ(i, Math.cos(a) * r, y, Math.sin(a) * r);
    }
    attr.needsUpdate = true;
    stars.rotation.y = t * 0.015;

    // Exact live Swing Animation math
    const dur = 1.0 / Math.max(0.25, st.swingSpeed);
    const prog = (t % dur) / dur;
    const f = Math.sin(Math.sqrt(prog) * Math.PI);
    const f2 = Math.sin(prog * prog * Math.PI);
    const lin = Math.sin(prog * Math.PI);
    let sx = 0, sy = 0, sz = 0, rx = 0, ry = 0, rz = 0;
    if (st.swingMode === "spin260") rx = -prog * ((260 * Math.PI) / 180);
    else if (st.swingMode === "spin360") { rx = -prog * Math.PI * 2; ry = 0.25 * f; }
    else if (st.swingMode === "exhibition") { ry = 0.65 * f; rz = -0.45 * f2; rx = -0.78 * f; sy = 0.06 * f; }
    else if (st.swingMode === "swank") { ry = -0.52 * f2; rx = -0.85 * f; rz = 0.35 * lin; sx = -0.06 * f; }
    else if (st.swingMode === "avatar") { rz = -0.70 * lin; ry = 0.65 * f; rx = -0.38 * f2; }
    else if (st.swingMode === "tap") { rx = -0.48 * f2; rz = -0.26 * f; sy = -0.09 * f2; }

    rightArmPivot.rotation.set(rx * 0.55, ry * 0.35, rz * 0.25);

    // Smooth camera switching (1st / 2nd / 3rd person!)
    const sway = window.MC3D_ORBIT ? Math.sin(t * 0.45) * 0.28 : 0;
    if (camMode === "fp") {
      player.visible = false;
      fpSwordGroup.visible = true;
      targetCamPos.set(0, 1.62, 0.22);
      targetLook.set(0, 1.50, -4.0);
      camera.position.lerp(targetCamPos, 0.22);
      camera.lookAt(targetLook);
      fpSwordGroup.position.set(0.56 + sx, 1.24 + sy, -0.78 + sz);
      fpSwordGroup.rotation.set(rx, -0.35 + ry, -0.20 + rz);
    } else if (camMode === "front") {
      player.visible = true;
      fpSwordGroup.visible = false;
      const ang = orbitYaw + sway;
      targetCamPos.set(Math.sin(ang) * camDist, 1.68, Math.cos(ang) * camDist);
      targetLook.set(0, 1.18, 0);
      camera.position.lerp(targetCamPos, 0.14);
      camera.lookAt(targetLook);
    } else {
      player.visible = true;
      fpSwordGroup.visible = false;
      const ang = Math.PI + orbitYaw + sway;
      targetCamPos.set(Math.sin(ang) * (camDist + 0.1), 1.88, Math.cos(ang) * (camDist + 0.1));
      targetLook.set(0, 1.18, 0);
      camera.position.lerp(targetCamPos, 0.14);
      camera.lookAt(targetLook);
    }

    renderer.render(scene, camera);
  }
  requestAnimationFrame(animate);
})();
