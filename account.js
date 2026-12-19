// TeraAccount Frontend Controller (supports both / index bar & /account subpage)
(function () {
  function fileToDataUrl(file) {
    return new Promise((resolve, reject) => {
      if (!file) return resolve(null);
      if (file.type && file.type !== "image/png") {
        return reject(new Error("Dozwolony jest tylko format PNG."));
      }
      if (file.size > 250 * 1024) {
        return reject(new Error("Skin PNG może mieć maks. 250 KB."));
      }
      const r = new FileReader();
      r.onload = () => resolve(String(r.result));
      r.onerror = () => reject(new Error("Nie udało się odczytać pliku PNG."));
      r.readAsDataURL(file);
    });
  }

  function renderFaceFromSkin(dataUrl, imgEl) {
    if (!imgEl) return;
    const src = dataUrl || "assets/steve.png";
    const img = new Image();
    img.onload = () => {
      const c = document.createElement("canvas");
      c.width = 8;
      c.height = 8;
      const ctx = c.getContext("2d");
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(img, 8, 8, 8, 8, 0, 0, 8, 8);
      if (img.width >= 64 && img.height >= 32) {
        ctx.drawImage(img, 40, 8, 8, 8, 0, 0, 8, 8);
      }
      imgEl.src = c.toDataURL("image/png");
    };
    img.onerror = () => { imgEl.src = "assets/steve.png"; };
    img.src = src;
  }

  function renderBodyFromSkin(dataUrl, canvas) {
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const src = dataUrl || "assets/steve.png";
    const img = new Image();
    img.onload = () => {
      const is64 = img.height >= 64;
      const s = 6; // scale: 16*6 = 96 wide, 32*6 = 192 tall
      const ox = Math.floor((canvas.width - 16 * s) / 2);
      const oy = 18;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.imageSmoothingEnabled = false;

      // Head (front + hat overlay)
      ctx.drawImage(img, 8, 8, 8, 8, ox + 4 * s, oy, 8 * s, 8 * s);
      ctx.drawImage(img, 40, 8, 8, 8, ox + 4 * s, oy, 8 * s, 8 * s);

      // Torso (front + jacket overlay)
      ctx.drawImage(img, 20, 20, 8, 12, ox + 4 * s, oy + 8 * s, 8 * s, 12 * s);
      if (is64) {
        ctx.drawImage(img, 20, 36, 8, 12, ox + 4 * s, oy + 8 * s, 8 * s, 12 * s);
      }

      // Right arm (viewer's left)
      ctx.drawImage(img, 44, 20, 4, 12, ox, oy + 8 * s, 4 * s, 12 * s);
      if (is64) {
        ctx.drawImage(img, 44, 36, 4, 12, ox, oy + 8 * s, 4 * s, 12 * s);
      }

      // Left arm (viewer's right)
      if (is64) {
        ctx.drawImage(img, 36, 52, 4, 12, ox + 12 * s, oy + 8 * s, 4 * s, 12 * s);
        ctx.drawImage(img, 52, 52, 4, 12, ox + 12 * s, oy + 8 * s, 4 * s, 12 * s);
      } else {
        ctx.save();
        ctx.translate(ox + 16 * s, oy + 8 * s);
        ctx.scale(-1, 1);
        ctx.drawImage(img, 44, 20, 4, 12, 0, 0, 4 * s, 12 * s);
        ctx.restore();
      }

      // Right leg (viewer's left)
      ctx.drawImage(img, 4, 20, 4, 12, ox + 4 * s, oy + 20 * s, 4 * s, 12 * s);
      if (is64) {
        ctx.drawImage(img, 4, 36, 4, 12, ox + 4 * s, oy + 20 * s, 4 * s, 12 * s);
      }

      // Left leg (viewer's right)
      if (is64) {
        ctx.drawImage(img, 20, 52, 4, 12, ox + 8 * s, oy + 20 * s, 4 * s, 12 * s);
        ctx.drawImage(img, 4, 52, 4, 12, ox + 8 * s, oy + 20 * s, 4 * s, 12 * s);
      } else {
        ctx.save();
        ctx.translate(ox + 12 * s, oy + 20 * s);
        ctx.scale(-1, 1);
        ctx.drawImage(img, 4, 20, 4, 12, 0, 0, 4 * s, 12 * s);
        ctx.restore();
      }
    };
    img.src = src;
  }

  function wireDropzone(zone, input, onFile) {
    if (!zone || !input) return;
    zone.addEventListener("click", (e) => {
      if (e.target.closest("#accSkinClear")) return;
      input.click();
    });
    ["dragenter", "dragover"].forEach((ev) => {
      zone.addEventListener(ev, (e) => {
        e.preventDefault();
        zone.classList.add("dragover");
      });
    });
    ["dragleave", "drop"].forEach((ev) => {
      zone.addEventListener(ev, (e) => {
        e.preventDefault();
        zone.classList.remove("dragover");
      });
    });
    zone.addEventListener("drop", (e) => {
      const f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
      if (f) onFile(f);
    });
    input.addEventListener("change", () => {
      const f = input.files && input.files[0];
      if (f) onFile(f);
    });
  }

  // ----- Mode A: Main landing page (index.html) -----
  const gate = document.getElementById("accountGate");
  const bar = document.getElementById("accountBar");
  const dlWrap = document.getElementById("downloadsWrap");
  const accName = document.getElementById("accName");
  const accHead = document.getElementById("accHead");
  const accLogout = document.getElementById("accLogout");
  const navAccountBtn = document.getElementById("navAccountBtn");

  if (gate && bar && !document.getElementById("accForm")) {
    function applyIndexUser(user) {
      const logged = !!user;
      gate.hidden = logged;
      bar.hidden = !logged;
      if (dlWrap) dlWrap.classList.toggle("downloads-locked", !logged);
      if (logged) {
        if (accName) accName.textContent = user.username;
        if (navAccountBtn) navAccountBtn.textContent = user.username;
        renderFaceFromSkin(user.skinBase64, accHead);
        if (window.MC3D_STATE && user.skinBase64) {
          window.MC3D_STATE.customSkinUrl = user.skinBase64;
        }
      } else {
        if (navAccountBtn) navAccountBtn.textContent = "Konto";
        renderFaceFromSkin(null, accHead);
      }
    }

    accLogout?.addEventListener("click", async () => {
      await fetch("/api/logout", { method: "POST" }).catch(() => {});
      applyIndexUser(null);
    });

    fetch("/api/me")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => applyIndexUser(d && d.user ? d.user : null))
      .catch(() => {});
    return;
  }

  // ----- Mode B: Dedicated /account subpage (account.html) -----
  const form = document.getElementById("accForm");
  if (!form) return;

  const authView = document.getElementById("accAuthView");
  const profileView = document.getElementById("accProfileView");
  const titleEl = document.getElementById("accTitle");
  const subtitleEl = document.getElementById("accSubtitle");
  const tabLogin = document.getElementById("accTabLogin");
  const tabReg = document.getElementById("accTabReg");
  const userInp = document.getElementById("accUser");
  const passInp = document.getElementById("accPass");
  const togglePassBtn = document.getElementById("accTogglePass");
  const confirmField = document.getElementById("accPassConfirmField");
  const confirmInp = document.getElementById("accPassConfirm");
  const skinField = document.getElementById("accSkinField");
  const skinInp = document.getElementById("accSkin");
  const dropzone = document.getElementById("accDropzone");
  const skinLabel = document.getElementById("accSkinLabel");
  const skinClear = document.getElementById("accSkinClear");
  const submitBtn = document.getElementById("accSubmit");
  const msgEl = document.getElementById("accMsg");
  const switchText = document.getElementById("accSwitchText");
  const switchBtn = document.getElementById("accSwitchBtn");

  const bodyCanvas = document.getElementById("skinBodyCanvas");
  const previewHead = document.getElementById("accPreviewHead");
  const previewNick = document.getElementById("accPreviewNick");
  const previewSub = document.getElementById("accPreviewSub");

  const profileName = document.getElementById("accProfileName");
  const profileDrop = document.getElementById("accProfileDrop");
  const profileSkinInp = document.getElementById("accUpdateSkin");
  const profileMsg = document.getElementById("accProfileMsg");
  const adminLink = document.getElementById("accAdminLink");
  const msStatusEl = document.getElementById("accMsStatus");
  const msToggleBtn = document.getElementById("accMsToggle");
  const msHintEl = document.getElementById("accMsHint");
  const msUnlinkBtn = document.getElementById("accMsUnlink");
  const msLinkForm = document.getElementById("accMsLinkForm");
  const msInput = document.getElementById("accMsInput");
  const msSubmitBtn = document.getElementById("accMsSubmit");
  const lockerEl = document.getElementById("accLocker");

  function applyMsState(ms) {
    const linked = !!(ms && ms.linked && ms.mcName);
    if (msStatusEl) {
      msStatusEl.textContent = linked
        ? `Połączone (Premium): ${ms.mcName}`
        : "Tryb Non-Premium (konto Microsoft nie jest wymagane)";
      msStatusEl.style.color = linked ? "#8fb396" : "#94a3b8";
    }
    if (msUnlinkBtn) msUnlinkBtn.hidden = !linked;
    if (msToggleBtn) {
      msToggleBtn.hidden = linked;
      msToggleBtn.textContent = "Połącz Premium (opcjonalnie)";
    }
    if (msHintEl) msHintEl.hidden = linked;
    if (msLinkForm) {
      msLinkForm.hidden = true;
      msLinkForm.style.display = "none";
    }
  }

  msToggleBtn?.addEventListener("click", () => {
    if (!msLinkForm) return;
    const opening = msLinkForm.hidden;
    msLinkForm.hidden = !opening;
    msLinkForm.style.display = opening ? "flex" : "none";
    msToggleBtn.textContent = opening ? "Ukryj opcję Premium" : "Połącz Premium (opcjonalnie)";
  });

  msSubmitBtn?.addEventListener("click", async () => {
    const val = (msInput?.value || "").trim();
    if (!val) return;
    msSubmitBtn.disabled = true;
    if (profileMsg) { profileMsg.classList.remove("ok"); profileMsg.textContent = "Łączenie z Microsoft / Minecraft..."; }
    const r = await fetch("/api/ms", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url: val }),
    }).catch(() => null);
    const d = r ? await r.json().catch(() => ({})) : {};
    if (r && r.ok) {
      applyMsState({ linked: true, mcName: d.mcName, mcUuid: d.mcUuid });
      if (msInput) msInput.value = "";
      if (profileMsg) { profileMsg.classList.add("ok"); profileMsg.textContent = `Połączono Minecraft: ${d.mcName}!`; }
    } else if (profileMsg) {
      profileMsg.classList.remove("ok");
      profileMsg.textContent = d.error || "Błąd łączenia konta Microsoft.";
    }
    msSubmitBtn.disabled = false;
  });

  msUnlinkBtn?.addEventListener("click", async () => {
    await fetch("/api/ms", { method: "DELETE" }).catch(() => {});
    applyMsState({ linked: false });
    if (profileMsg) { profileMsg.classList.add("ok"); profileMsg.textContent = "Odłączono konto Microsoft."; }
  });
  const lockerGrid = document.getElementById("accLockerGrid");
  const lockerCount = document.getElementById("accLockerCount");
  const coinsPill = document.getElementById("accCoinsPill");
  const lockerTabs = document.querySelectorAll("[data-ltab]");
  const locker3dViewport = document.getElementById("locker3dViewport");
  const locker3dLabel = document.getElementById("locker3dLabel");

  let mode = new URLSearchParams(window.location.search).get("mode") === "register" ? "register" : "login";
  let pendingSkinDataUrl = null;
  let currentUser = null;
  let catalog = null;
  let claimedSet = new Set();
  let userCoins = 0;
  let activeLockerTab = "cosmetics";
  let selectedItemKey = null;

  function updateCoinsUi() {
    if (coinsPill) coinsPill.textContent = `${userCoins} TC`;
  }

  function triggerPreview(it) {
    selectedItemKey = it.key;
    if (locker3dLabel) locker3dLabel.textContent = `${it.name} (${String(it.rarity || "common").toUpperCase()})`;
    if (!window.TeraLocker3D) return;
    if (it.kind === "cosmetic") window.TeraLocker3D.previewCosmetic(it.id);
    else if (it.kind === "emote") window.TeraLocker3D.previewEmote(it.id);
    else if (it.kind === "killeffect") window.TeraLocker3D.previewKillEffect(it.id);
  }

  function renderLocker() {
    if (!lockerEl || !lockerGrid || !catalog) return;
    updateCoinsUi();
    lockerCount.textContent = `${claimedSet.size} odebranych`;
    let items = [];
    if (activeLockerTab === "cosmetics") {
      items = catalog.cosmetics.map((c) => ({ kind: "cosmetic", id: c.id, key: `cosmetic:${c.id}`, name: c.name, sub: c.slot, rarity: c.rarity || "common", price: c.price || 0 }));
    } else if (activeLockerTab === "emotes") {
      items = catalog.emotes.map((e) => {
        const obj = typeof e === "string" ? { id: e, name: e.replace(/_/g, " "), rarity: "common", price: 50 } : e;
        return { kind: "emote", id: obj.id, key: `emote:${obj.id}`, name: obj.name, sub: "emotka", rarity: obj.rarity || "common", price: obj.price || 0 };
      });
    } else {
      items = catalog.killEffects.map((k) => {
        const obj = typeof k === "string" ? { id: k, name: k, rarity: "rare", price: 100 } : k;
        return { kind: "killeffect", id: obj.id, key: `killeffect:${obj.id}`, name: obj.name, sub: "kill efekt", rarity: obj.rarity || "rare", price: obj.price || 0 };
      });
    }
    lockerGrid.innerHTML = "";
    items.forEach((it) => {
      const isClaimed = claimedSet.has(it.key);
      const canAfford = userCoins >= it.price;
      const card = document.createElement("div");
      card.className = `acc-item-card rarity-border-${it.rarity}` + (isClaimed ? " claimed" : "") + (selectedItemKey === it.key ? " selected" : "");
      card.style.cursor = "pointer";
      card.innerHTML = `<div><div class="acc-item-name"></div><div class="acc-item-slot"></div><span class="acc-rarity rarity-${it.rarity}"></span></div>`;
      card.querySelector(".acc-item-name").textContent = it.name;
      card.querySelector(".acc-item-slot").textContent = it.sub;
      card.querySelector(".acc-rarity").textContent = it.rarity;
      card.addEventListener("click", (ev) => {
        if (ev.target.closest("button")) return;
        lockerGrid.querySelectorAll(".acc-item-card.selected").forEach((c) => c.classList.remove("selected"));
        card.classList.add("selected");
        triggerPreview(it);
      });
      const btn = document.createElement("button");
      btn.type = "button";
      if (isClaimed) {
        btn.className = "btn btn-sm acc-item-btn claimed";
        btn.textContent = "Odebrane";
        btn.disabled = true;
      } else {
        btn.className = "btn btn-sm acc-item-btn" + (canAfford ? " btn-primary" : " locked");
        btn.textContent = it.price === 0 ? "Odbierz" : `${it.price} TC`;
        btn.addEventListener("click", async () => {
          triggerPreview(it);
          btn.disabled = true;
          btn.textContent = "...";
          const r = await fetch("/api/claim", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ item: it.key }),
          }).catch(() => null);
          const d = r ? await r.json().catch(() => ({})) : {};
          if (r && r.ok && Array.isArray(d.claimedItems)) {
            claimedSet = new Set(d.claimedItems);
            if (typeof d.coins === "number") userCoins = d.coins;
            if (profileMsg) {
              profileMsg.classList.add("ok");
              profileMsg.textContent = `Odblokowano: ${it.name}!`;
            }
            renderLocker();
          } else {
            if (profileMsg) {
              profileMsg.classList.remove("ok");
              profileMsg.textContent = d.error || "Brak wystarczającej liczby TeraCoins.";
            }
            btn.disabled = false;
            btn.textContent = it.price === 0 ? "Odbierz" : `${it.price} TC`;
          }
        });
      }
      card.appendChild(btn);
      lockerGrid.appendChild(card);
    });
    if (items.length && !items.some((x) => x.key === selectedItemKey)) {
      triggerPreview(items[0]);
      lockerGrid.firstElementChild?.classList.add("selected");
    }
  }

  async function ensureCatalog() {
    if (window.TeraLocker3D && locker3dViewport) {
      window.TeraLocker3D.init(locker3dViewport);
      window.TeraLocker3D.setSkin(currentUser && currentUser.skinBase64 ? currentUser.skinBase64 : "assets/steve.png");
    }
    if (catalog) return renderLocker();
    const r = await fetch("/api/catalog").catch(() => null);
    if (r && r.ok) {
      catalog = await r.json();
      renderLocker();
    }
  }

  lockerTabs.forEach((btn) => {
    btn.addEventListener("click", () => {
      activeLockerTab = btn.dataset.ltab;
      lockerTabs.forEach((b) => b.classList.toggle("active", b === btn));
      renderLocker();
    });
  });

  // Coins are awarded automatically by the TeraClient launcher while Minecraft is running.

  function setPreview(nick, skinUrl, subText) {
    if (previewNick) previewNick.textContent = nick || "Gość";
    if (previewSub) previewSub.textContent = subText || (skinUrl ? "Własny skin PNG" : "Domyślny skin Steve");
    renderFaceFromSkin(skinUrl, previewHead);
    renderBodyFromSkin(skinUrl, bodyCanvas);
  }

  function setMode(next) {
    mode = next === "register" ? "register" : "login";
    tabLogin?.classList.toggle("active", mode === "login");
    tabReg?.classList.toggle("active", mode === "register");
    const isReg = mode === "register";
    if (confirmField) confirmField.hidden = !isReg;
    if (confirmInp) confirmInp.required = isReg;
    if (skinField) skinField.hidden = !isReg;
    if (titleEl) titleEl.textContent = isReg ? "Utwórz konto" : "Zaloguj się";
    if (subtitleEl) {
      subtitleEl.textContent = isReg
        ? "Załóż TeraAccount, ustaw nick i opcjonalnie wgraj własny skin."
        : "Zaloguj się, aby odblokować pobieranie i launcher.";
    }
    if (submitBtn) submitBtn.textContent = isReg ? "Utwórz konto" : "Zaloguj się";
    if (switchText) switchText.textContent = isReg ? "Masz już konto?" : "Nie masz jeszcze konta?";
    if (switchBtn) switchBtn.textContent = isReg ? "Zaloguj się" : "Zarejestruj się";
    if (msgEl) {
      msgEl.classList.remove("ok");
      msgEl.textContent = "";
    }
    const url = new URL(window.location.href);
    url.searchParams.set("mode", mode);
    window.history.replaceState({}, "", url);
  }

  function showUser(user) {
    currentUser = user;
    const logged = !!user;
    if (authView) authView.hidden = logged;
    if (profileView) profileView.hidden = !logged;
    if (lockerEl) lockerEl.hidden = !logged;
    if (logged) {
      claimedSet = new Set(Array.isArray(user.claimedItems) ? user.claimedItems : []);
      userCoins = typeof user.coins === "number" ? user.coins : 150;
      if (adminLink) adminLink.hidden = user.role !== "admin";
      applyMsState(user.ms || { linked: false });
      updateCoinsUi();
      if (profileName) profileName.textContent = user.username;
      setPreview(user.username, user.skinBase64, user.skinBase64 ? "Aktywny skin konta" : "Domyślny skin Steve");
      ensureCatalog();
    } else {
      claimedSet = new Set();
      userCoins = 0;
      if (adminLink) adminLink.hidden = true;
      updateCoinsUi();
      setPreview(userInp?.value.trim() || "Gość", pendingSkinDataUrl, pendingSkinDataUrl ? "Wybrany skin PNG" : "Domyślny skin Steve");
    }
  }

  tabLogin?.addEventListener("click", () => setMode("login"));
  tabReg?.addEventListener("click", () => setMode("register"));
  switchBtn?.addEventListener("click", () => setMode(mode === "login" ? "register" : "login"));

  togglePassBtn?.addEventListener("click", () => {
    const show = passInp.type === "password";
    passInp.type = show ? "text" : "password";
    if (confirmInp) confirmInp.type = show ? "text" : "password";
    togglePassBtn.textContent = show ? "Ukryj" : "Pokaż";
  });

  userInp?.addEventListener("input", () => {
    if (!currentUser) {
      setPreview(userInp.value.trim() || "Gość", pendingSkinDataUrl);
    }
  });

  wireDropzone(dropzone, skinInp, async (file) => {
    try {
      const dataUrl = await fileToDataUrl(file);
      pendingSkinDataUrl = dataUrl;
      if (skinLabel) skinLabel.textContent = file.name;
      if (skinClear) skinClear.hidden = false;
      if (msgEl) msgEl.textContent = "";
      setPreview(userInp.value.trim() || "Gość", dataUrl, "Podgląd nowego skina");
    } catch (err) {
      if (msgEl) {
        msgEl.classList.remove("ok");
        msgEl.textContent = err.message;
      }
    }
  });

  skinClear?.addEventListener("click", (e) => {
    e.stopPropagation();
    pendingSkinDataUrl = null;
    if (skinInp) skinInp.value = "";
    if (skinLabel) skinLabel.textContent = "Kliknij lub upuść plik PNG";
    skinClear.hidden = true;
    setPreview(userInp.value.trim() || "Gość", null);
  });

  wireDropzone(profileDrop, profileSkinInp, async (file) => {
    if (!currentUser) return;
    if (profileMsg) {
      profileMsg.classList.remove("ok");
      profileMsg.textContent = "Zapisywanie skina...";
    }
    try {
      const dataUrl = await fileToDataUrl(file);
      const res = await fetch("/api/skin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ skinBase64: dataUrl }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Błąd zapisu skina.");
      currentUser.skinBase64 = dataUrl;
      showUser(currentUser);
      if (profileMsg) {
        profileMsg.classList.add("ok");
        profileMsg.textContent = "Skin zapisany.";
      }
    } catch (err) {
      if (profileMsg) {
        profileMsg.classList.remove("ok");
        profileMsg.textContent = err.message;
      }
    }
  });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (msgEl) {
      msgEl.classList.remove("ok");
      msgEl.textContent = "";
    }
    const username = userInp.value.trim();
    const password = passInp.value;

    if (mode === "register" && confirmInp && password !== confirmInp.value) {
      if (msgEl) msgEl.textContent = "Hasła nie są takie same.";
      return;
    }

    if (msgEl) msgEl.textContent = "Łączenie...";
    if (submitBtn) submitBtn.disabled = true;
    try {
      const payload = { username, password };
      if (mode === "register" && pendingSkinDataUrl) {
        payload.skinBase64 = pendingSkinDataUrl;
      }
      const res = await fetch(mode === "login" ? "/api/login" : "/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (msgEl) msgEl.textContent = data.error || "Błąd uwierzytelniania.";
      } else {
        if (msgEl) {
          msgEl.classList.add("ok");
          msgEl.textContent = "Zalogowano! Przekierowanie...";
        }
        passInp.value = "";
        if (confirmInp) confirmInp.value = "";
        showUser(data.user);
      }
    } catch (err) {
      if (msgEl) msgEl.textContent = err.message || "Błąd połączenia z serwerem.";
    } finally {
      if (submitBtn) submitBtn.disabled = false;
    }
  });

  accLogout?.addEventListener("click", async () => {
    await fetch("/api/logout", { method: "POST" }).catch(() => {});
    if (profileMsg) profileMsg.textContent = "";
    showUser(null);
  });

  setMode(mode);
  setPreview("Gość", null);
  const msParam = new URLSearchParams(window.location.search).get("ms");
  if (msParam === "ok" && profileMsg) {
    profileMsg.classList.add("ok");
    const mc = new URLSearchParams(window.location.search).get("mc") || "";
    profileMsg.textContent = `Połączono konto Microsoft${mc ? `: ${mc}` : ""}!`;
  } else if (msParam === "need_azure" && profileMsg) {
    profileMsg.classList.remove("ok");
    profileMsg.textContent = "Aby włączyć automatyczne 1-kliknięcie, ustaw MS_CLIENT_ID i MS_CLIENT_SECRET na Vercel (Azure App Redirect: https://teraclient.vercel.app/api/ms).";
  }
  fetch("/api/me")
    .then((r) => (r.ok ? r.json() : null))
    .then((d) => { if (d && d.user) showUser(d.user); })
    .catch(() => {});
})();
