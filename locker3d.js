// Real Three.js 3D preview for TeraAccount Locker:
// - Loads real QuarkOS Blockbench (.bbmodel) models + PNG textures
// - Plays real QuarkOS Bedrock (.animation.json) emotes on the 3D MC player
// - Plays live 3D particle bursts for all 18 KillEffects
(function () {
  if (!window.THREE) return;

  const MODEL_CACHE = new Map();
  const EMOTE_CACHE = new Map();

  let renderer = null;
  let scene = null;
  let camera = null;
  let playerGroup = null;
  let bones = null; // { head, body, left_arm, right_arm, left_leg, right_leg }
  let cosmeticRoot = null;
  let skinTex = null;
  let currentSkinUrl = "assets/steve.png";

  let activeEmote = null;
  let emoteStart = 0;
  let particles = [];
  let particleGroup = null;
  let boltMesh = null;
  let boltLife = 0;

  let yaw = 0.45;
  let pitch = 0.14;
  let dist = 4.0;
  let autoSpin = true;
  let dragging = false;
  let lastX = 0;
  let lastY = 0;
  let rafId = null;

  function makePart(w, h, d, u, v, tw, th, mat, px, py, pz) {
    const geom = new THREE.BoxGeometry(w, h, d);
    // Map standard MC box UV (faces: +x right, -x left, +y top, -y bottom, +z front, -z back)
    const uv = geom.attributes.uv;
    const setFace = (idx, x1, y1, x2, y2) => {
      const a = x1 / tw, b = 1 - y2 / th, c = x2 / tw, e = 1 - y1 / th;
      const o = idx * 4;
      uv.setXY(o, a, e);
      uv.setXY(o + 1, c, e);
      uv.setXY(o + 2, a, b);
      uv.setXY(o + 3, c, b);
    };
    const S = 16; // units per pixel? No, inputs are already pixel sizes
    const W = w * S, H = h * S, D = d * S;
    setFace(0, u + D + W, v + D, u + D + W + D, v + D + H); // +x
    setFace(1, u, v + D, u + D, v + D + H);                 // -x
    setFace(2, u + D, v, u + D + W, v + D);                 // +y
    setFace(3, u + D + W, v, u + D + W + W, v + D);         // -y
    setFace(4, u + D, v + D, u + D + W, v + D + H);         // +z front
    setFace(5, u + D + W + D, v + D, u + D + W + D + W, v + D + H); // -z back
    uv.needsUpdate = true;
    const mesh = new THREE.Mesh(geom, mat);
    mesh.position.set(px, py, pz);
    return mesh;
  }

  function loadPixelTexture(url) {
    const loader = new THREE.TextureLoader();
    const tex = loader.load(url);
    tex.magFilter = THREE.NearestFilter;
    tex.minFilter = THREE.NearestFilter;
    tex.generateMipmaps = false;
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function buildPlayer(skinUrl) {
    if (playerGroup) scene.remove(playerGroup);
    skinTex = loadPixelTexture(skinUrl || "assets/steve.png");
    const mat = new THREE.MeshStandardMaterial({
      map: skinTex,
      roughness: 0.92,
      metalness: 0.0,
      alphaTest: 0.1,
      side: THREE.DoubleSide,
    });
    const tw = 64, th = 64;
    const S = 1 / 16;

    playerGroup = new THREE.Group();
    const headPivot = new THREE.Group();
    headPivot.position.set(0, 24 * S, 0);
    headPivot.add(makePart(8 * S, 8 * S, 8 * S, 0, 0, tw, th, mat, 0, 4 * S, 0));

    const bodyPivot = new THREE.Group();
    bodyPivot.position.set(0, 24 * S, 0);
    bodyPivot.add(makePart(8 * S, 12 * S, 4 * S, 16, 16, tw, th, mat, 0, -6 * S, 0));

    const rArm = new THREE.Group();
    rArm.position.set(-6 * S, 22 * S, 0);
    rArm.add(makePart(4 * S, 12 * S, 4 * S, 40, 16, tw, th, mat, 0, -4 * S, 0));

    const lArm = new THREE.Group();
    lArm.position.set(6 * S, 22 * S, 0);
    lArm.add(makePart(4 * S, 12 * S, 4 * S, 32, 48, tw, th, mat, 0, -4 * S, 0));

    const rLeg = new THREE.Group();
    rLeg.position.set(-2 * S, 12 * S, 0);
    rLeg.add(makePart(4 * S, 12 * S, 4 * S, 0, 16, tw, th, mat, 0, -6 * S, 0));

    const lLeg = new THREE.Group();
    lLeg.position.set(2 * S, 12 * S, 0);
    lLeg.add(makePart(4 * S, 12 * S, 4 * S, 16, 48, tw, th, mat, 0, -6 * S, 0));

    playerGroup.add(headPivot, bodyPivot, rArm, lArm, rLeg, lLeg);
    playerGroup.position.set(0, -1.0, 0);
    scene.add(playerGroup);

    bones = {
      head: headPivot,
      body: bodyPivot,
      right_arm: rArm,
      left_arm: lArm,
      right_leg: rLeg,
      left_leg: lLeg,
    };
  }

  function resetPose() {
    if (!bones) return;
    Object.values(bones).forEach((b) => b.rotation.set(0, 0, 0));
  }

  function init(container) {
    if (!container) return;
    if (renderer) return;
    const w = container.clientWidth || 320;
    const h = container.clientHeight || 320;

    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(36, w / h, 0.1, 60);

    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h);
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const amb = new THREE.AmbientLight(0xffffff, 0.85);
    const key = new THREE.DirectionalLight(0xffffff, 0.9);
    key.position.set(3, 5, 4);
    const rim = new THREE.DirectionalLight(0x4cc9f0, 0.45);
    rim.position.set(-4, 2, -3);
    scene.add(amb, key, rim);

    // Subtle platform ring
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.65, 0.78, 32),
      new THREE.MeshBasicMaterial({ color: 0x4cc9f0, transparent: true, opacity: 0.35, side: THREE.DoubleSide })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = -1.01;
    scene.add(ring);

    particleGroup = new THREE.Group();
    particleGroup.position.set(0, -1.0, 0);
    scene.add(particleGroup);

    boltMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.12, 4.2, 0.12),
      new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.95 })
    );
    boltMesh.position.set(0, 1.1, 0);
    boltMesh.visible = false;
    scene.add(boltMesh);

    buildPlayer(currentSkinUrl);

    // Orbit controls
    const dom = renderer.domElement;
    dom.style.cursor = "grab";
    dom.addEventListener("pointerdown", (e) => {
      dragging = true;
      autoSpin = false;
      lastX = e.clientX;
      lastY = e.clientY;
      dom.style.cursor = "grabbing";
    });
    window.addEventListener("pointerup", () => {
      dragging = false;
      dom.style.cursor = "grab";
    });
    window.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      yaw -= (e.clientX - lastX) * 0.012;
      pitch = Math.max(-0.55, Math.min(0.85, pitch + (e.clientY - lastY) * 0.01));
      lastX = e.clientX;
      lastY = e.clientY;
    });
    dom.addEventListener("wheel", (e) => {
      e.preventDefault();
      dist = Math.max(2.1, Math.min(6.5, dist + e.deltaY * 0.003));
    }, { passive: false });

    const resize = () => {
      if (!container || !renderer) return;
      const nw = container.clientWidth || 320;
      const nh = container.clientHeight || 320;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    };
    window.addEventListener("resize", resize);

    let lastTime = performance.now();
    const loop = (now) => {
      rafId = requestAnimationFrame(loop);
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      if (autoSpin) yaw += dt * 0.45;

      camera.position.set(
        Math.sin(yaw) * Math.cos(pitch) * dist,
        0.15 + Math.sin(pitch) * dist,
        Math.cos(yaw) * Math.cos(pitch) * dist
      );
      camera.lookAt(0, 0.05, 0);

      // Emote animation playback
      if (activeEmote && bones) {
        const elapsed = (now - emoteStart) / 1000;
        const len = Math.max(0.1, activeEmote.length);
        const t = activeEmote.loop ? (elapsed % len) : Math.min(elapsed, len);
        Object.entries(activeEmote.rotations).forEach(([name, frames]) => {
          const b = bones[name];
          if (!b || !frames.length) return;
          const v = sampleFrames(frames, t);
          // Convert Bedrock degrees to Three.js radians (player faces +Z)
          b.rotation.set(
            THREE.MathUtils.degToRad(v[0]),
            THREE.MathUtils.degToRad(-v[1]),
            THREE.MathUtils.degToRad(-v[2])
          );
        });
      }

      // Live kill-effect particles
      if (boltLife > 0) {
        boltLife -= dt;
        boltMesh.visible = boltLife > 0;
        boltMesh.material.opacity = Math.max(0, boltLife * 2.5);
      }
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.life -= dt;
        p.mesh.position.addScaledVector(p.vel, dt);
        p.vel.y += p.grav * dt;
        const s = Math.max(0.01, p.life / p.maxLife);
        p.mesh.scale.setScalar(s);
        if (p.life <= 0) {
          particleGroup.remove(p.mesh);
          particles.splice(i, 1);
        }
      }

      renderer.render(scene, camera);
    };
    rafId = requestAnimationFrame(loop);
  }

  function sampleFrames(frames, t) {
    if (t <= frames[0].t) return frames[0].v;
    const last = frames[frames.length - 1];
    if (t >= last.t) return last.v;
    for (let i = 0; i < frames.length - 1; i++) {
      const a = frames[i], b = frames[i + 1];
      if (t >= a.t && t <= b.t) {
        let f = (t - a.t) / Math.max(0.0001, b.t - a.t);
        f = f * f * (3 - 2 * f);
        return [
          a.v[0] + (b.v[0] - a.v[0]) * f,
          a.v[1] + (b.v[1] - a.v[1]) * f,
          a.v[2] + (b.v[2] - a.v[2]) * f,
        ];
      }
    }
    return last.v;
  }

  function setSkin(url) {
    currentSkinUrl = url || "assets/steve.png";
    if (scene) {
      const prevCosmetic = cosmeticRoot;
      buildPlayer(currentSkinUrl);
      if (prevCosmetic) {
        playerGroup.add(prevCosmetic);
        cosmeticRoot = prevCosmetic;
      }
    }
  }

  function clearCosmetic() {
    if (cosmeticRoot && cosmeticRoot.parent) {
      cosmeticRoot.parent.remove(cosmeticRoot);
    }
    cosmeticRoot = null;
  }

  function applyUvFace(geom, faceIndex, faceObj, tw, th) {
    const uvAttr = geom.attributes.uv;
    if (!faceObj || !Array.isArray(faceObj.uv) || faceObj.uv.length < 4) return;
    const u1 = faceObj.uv[0] / tw;
    const v1 = 1 - faceObj.uv[1] / th;
    const u2 = faceObj.uv[2] / tw;
    const v2 = 1 - faceObj.uv[3] / th;
    const rot = ((faceObj.rotation || 0) % 360 + 360) % 360;
    let pts = [[u1, v1], [u2, v1], [u1, v2], [u2, v2]];
    if (rot === 90) pts = [[u1, v2], [u1, v1], [u2, v2], [u2, v1]];
    else if (rot === 180) pts = [[u2, v2], [u1, v2], [u2, v1], [u1, v1]];
    else if (rot === 270) pts = [[u2, v1], [u2, v2], [u1, v1], [u1, v2]];
    const o = faceIndex * 4;
    for (let i = 0; i < 4; i++) uvAttr.setXY(o + i, pts[i][0], pts[i][1]);
  }

  function buildBbmodelGroup(json, tex) {
    const tw = (json.resolution && json.resolution.width) || 64;
    const th = (json.resolution && json.resolution.height) || 64;
    const mat = new THREE.MeshStandardMaterial({
      map: tex,
      alphaTest: 0.1,
      transparent: true,
      roughness: 0.75,
      side: THREE.DoubleSide,
    });
    const S = 1 / 16;
    const root = new THREE.Group();
    const cubesByUuid = new Map();
    const allCubes = [];

    (json.elements || []).forEach((el) => {
      if (!el.from || !el.to) return;
      const inf = el.inflate || 0;
      const x1 = el.from[0] - inf, y1 = el.from[1] - inf, z1 = el.from[2] - inf;
      const x2 = el.to[0] + inf, y2 = el.to[1] + inf, z2 = el.to[2] + inf;
      const w = Math.max(0.01, x2 - x1);
      const h = Math.max(0.01, y2 - y1);
      const d = Math.max(0.01, z2 - z1);
      const geom = new THREE.BoxGeometry(w * S, h * S, d * S);
      const f = el.faces || {};
      applyUvFace(geom, 0, f.east, tw, th);
      applyUvFace(geom, 1, f.west, tw, th);
      applyUvFace(geom, 2, f.up, tw, th);
      applyUvFace(geom, 3, f.down, tw, th);
      applyUvFace(geom, 4, f.south, tw, th);
      applyUvFace(geom, 5, f.north, tw, th);
      geom.attributes.uv.needsUpdate = true;

      const mesh = new THREE.Mesh(geom, mat);
      const cx = (x1 + x2) * 0.5 * S;
      const cy = (y1 + y2) * 0.5 * S;
      const cz = (z1 + z2) * 0.5 * S;
      const holder = new THREE.Group();
      if (el.origin && el.rotation) {
        holder.position.set(el.origin[0] * S, el.origin[1] * S, el.origin[2] * S);
        holder.rotation.set(
          THREE.MathUtils.degToRad(el.rotation[0] || 0),
          THREE.MathUtils.degToRad(el.rotation[1] || 0),
          THREE.MathUtils.degToRad(el.rotation[2] || 0)
        );
        mesh.position.set(cx - el.origin[0] * S, cy - el.origin[1] * S, cz - el.origin[2] * S);
        holder.add(mesh);
      } else {
        mesh.position.set(cx, cy, cz);
        holder.add(mesh);
      }
      if (el.uuid) cubesByUuid.set(el.uuid, holder);
      allCubes.push(holder);
    });

    // Build all cubes inside root (rotated 180 deg Y so Blockbench -Z front matches Three.js +Z front)
    allCubes.forEach((c) => root.add(c));
    root.rotation.y = Math.PI;
    return root;
  }

  async function previewCosmetic(id) {
    if (!scene) return;
    activeEmote = null;
    resetPose();
    clearCosmetic();
    let json = MODEL_CACHE.get(id);
    if (!json) {
      const r = await fetch(`assets/cosmetics/models/${id}.bbmodel`).catch(() => null);
      if (!r || !r.ok) return;
      json = await r.json();
      MODEL_CACHE.set(id, json);
    }
    const tex = loadPixelTexture(`assets/cosmetics/textures/${id}.png`);
    cosmeticRoot = buildBbmodelGroup(json, tex);
    playerGroup.add(cosmeticRoot);
    autoSpin = true;
  }

  function parseVec(v) {
    if (v && typeof v === "object" && !Array.isArray(v)) {
      if (v.post !== undefined) return parseVec(v.post);
      if (v.vector !== undefined) return parseVec(v.vector);
    }
    if (Array.isArray(v) && v.length >= 3) return [Number(v[0]) || 0, Number(v[1]) || 0, Number(v[2]) || 0];
    if (typeof v === "string") {
      const p = v.trim().split(/\s+/).map(Number);
      if (p.length >= 3) return [p[0] || 0, p[1] || 0, p[2] || 0];
    }
    return [0, 0, 0];
  }

  async function previewEmote(id) {
    if (!scene) return;
    resetPose();
    let anim = EMOTE_CACHE.get(id);
    if (!anim) {
      if (id.startsWith("ec:")) {
        const rawId = id.slice(3);
        const r = await fetch(`assets/emotes_ec/${rawId}.json`).catch(() => null);
        if (!r || !r.ok) return;
        const json = await r.json();
        const em = json.emote;
        if (!em || !Array.isArray(em.moves)) return;
        const deg = !!em.degrees;
        const mul = deg ? 1 : (180 / Math.PI);
        const nameMap = { head: "head", torso: "body", rightArm: "right_arm", leftArm: "left_arm", rightLeg: "right_leg", leftLeg: "left_leg" };
        const byBone = {};
        em.moves.forEach((m) => {
          const t = (m.tick || 0) / 20;
          Object.entries(nameMap).forEach(([src, dst]) => {
            const bp = m[src];
            if (!bp || (bp.pitch === undefined && bp.yaw === undefined && bp.roll === undefined)) return;
            byBone[dst] = byBone[dst] || {};
            byBone[dst][t] = byBone[dst][t] || [0, 0, 0];
            if (bp.pitch !== undefined) byBone[dst][t][0] = bp.pitch * mul;
            if (bp.yaw !== undefined) byBone[dst][t][1] = bp.yaw * mul;
            if (bp.roll !== undefined) byBone[dst][t][2] = bp.roll * mul;
          });
        });
        const rotations = {};
        Object.entries(byBone).forEach(([bn, map]) => {
          const frames = Object.entries(map).map(([tk, v]) => ({ t: parseFloat(tk), v })).sort((a, b) => a.t - b.t);
          if (frames.length) rotations[bn] = frames;
        });
        anim = { length: Math.max(0.5, (em.endTick || 40) / 20), loop: true, rotations };
      } else {
        const r = await fetch(`assets/emotes/${id}.animation.json`).catch(() => null);
        if (!r || !r.ok) return;
        const json = await r.json();
        const first = Object.values(json.animations || {})[0];
        if (!first) return;
        const rotations = {};
        Object.entries(first.bones || {}).forEach(([bn, bo]) => {
          if (!bo.rotation) return;
          const frames = Object.entries(bo.rotation)
            .map(([tk, val]) => ({ t: parseFloat(tk) || 0, v: parseVec(val) }))
            .sort((a, b) => a.t - b.t);
          if (frames.length) rotations[bn] = frames;
        });
        anim = {
          length: first.animation_length || 2.0,
          loop: true,
          rotations,
        };
      }
      EMOTE_CACHE.set(id, anim);
    }
    activeEmote = anim;
    emoteStart = performance.now();
    autoSpin = true;
  }

  const EFFECT_COLORS = {
    totem: [0xfacc15, 0x4ade80],
    lightning: [0xe0f2fe, 0x38bdf8],
    dragon: [0xd946ef, 0x7e22ce],
    sonic: [0x22d3ee, 0x0e7490],
    blood: [0xef4444, 0x991b1b],
    soul: [0x22d3ee, 0x67e8f9],
    snow: [0xffffff, 0xe0f2fe],
    cloud: [0xf1f5f9, 0xcbd5e1],
    portal: [0xa855f7, 0xc084fc],
    lava: [0xf97316, 0xef4444],
    happy: [0x4ade80, 0x86efac],
    endrod: [0xffffff, 0xfef08a],
    explosion: [0xfb923c, 0x94a3b8],
    void: [0x1e1b4b, 0x581c87],
    glow: [0x5eead4, 0x99f6e4],
    fire: [0xf97316, 0xfacc15],
    rain: [0x60a5fa, 0x38bdf8],
    emerald: [0x10b981, 0x6ee7b7],
    meteor: [0xf97316, 0xfacc15],
    sakura: [0xf472b6, 0xfbcfe8],
    galaxy: [0xa855f7, 0x38bdf8],
    blackhole: [0x581c87, 0x0f172a],
    angel: [0xffffff, 0xfef08a],
    ice_shatter: [0xbae6fd, 0xffffff],
    electric: [0x38bdf8, 0xe0f2fe],
    hearts: [0xf43f5e, 0xfda4af],
    firework: [0xfb7185, 0xfacc15],
    warden: [0x22d3ee, 0x0e7490],
    comet: [0x38bdf8, 0xffffff],
    phantom: [0x67e8f9, 0x475569],
  };

  function previewKillEffect(id) {
    if (!scene || !particleGroup) return;
    const cols = EFFECT_COLORS[id] || [0x4cc9f0, 0xffffff];
    if (id === "lightning") boltLife = 0.45;
    const count = id === "explosion" ? 60 : 42;
    const geom = new THREE.BoxGeometry(0.11, 0.11, 0.11);
    for (let i = 0; i < count; i++) {
      const mat = new THREE.MeshBasicMaterial({ color: cols[i % cols.length] });
      const mesh = new THREE.Mesh(geom, mat);
      const ang = Math.random() * Math.PI * 2;
      const spd = 0.8 + Math.random() * 2.2;
      mesh.position.set((Math.random() - 0.5) * 0.4, 0.4 + Math.random() * 1.3, (Math.random() - 0.5) * 0.4);
      particleGroup.add(mesh);
      particles.push({
        mesh,
        vel: new THREE.Vector3(Math.cos(ang) * spd, 1.0 + Math.random() * 2.6, Math.sin(ang) * spd),
        grav: id === "snow" || id === "cloud" ? -0.9 : -3.8,
        life: 0.9 + Math.random() * 0.8,
        maxLife: 1.7,
      });
    }
  }

  window.TeraLocker3D = { init, setSkin, previewCosmetic, previewEmote, previewKillEffect, clearCosmetic };
})();
