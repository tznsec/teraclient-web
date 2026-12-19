// TeraAccount Frontend Controller (MongoDB Atlas + Vercel API)
(function () {
  const gate = document.getElementById("accountGate");
  const bar = document.getElementById("accountBar");
  const dlWrap = document.getElementById("downloadsWrap");
  const tabLogin = document.getElementById("accTabLogin");
  const tabReg = document.getElementById("accTabReg");
  const form = document.getElementById("accForm");
  const userInp = document.getElementById("accUser");
  const passInp = document.getElementById("accPass");
  const skinField = document.getElementById("accSkinField");
  const skinInp = document.getElementById("accSkin");
  const submitBtn = document.getElementById("accSubmit");
  const msgEl = document.getElementById("accMsg");
  const accName = document.getElementById("accName");
  const accHead = document.getElementById("accHead");
  const accUpdateSkin = document.getElementById("accUpdateSkin");
  const accLogout = document.getElementById("accLogout");
  const navAccountBtn = document.getElementById("navAccountBtn");

  if (!gate || !bar || !form) return;

  let mode = "login";
  let currentUser = null;

  function setMode(next) {
    mode = next;
    tabLogin.classList.toggle("active", mode === "login");
    tabReg.classList.toggle("active", mode === "register");
    skinField.hidden = mode !== "register";
    submitBtn.textContent = mode === "login" ? "Zaloguj się" : "Utwórz konto";
    msgEl.textContent = "";
  }

  function fileToDataUrl(file) {
    return new Promise((resolve, reject) => {
      if (!file) return resolve(null);
      if (file.size > 250 * 1024) return reject(new Error("Skin PNG może mieć maks. 250 KB."));
      const r = new FileReader();
      r.onload = () => resolve(String(r.result));
      r.onerror = () => reject(new Error("Nie udało się odczytać pliku PNG."));
      r.readAsDataURL(file);
    });
  }

  function renderFaceFromSkin(dataUrl) {
    if (!dataUrl) {
      accHead.src = "assets/steve.png";
      return;
    }
    const img = new Image();
    img.onload = () => {
      const c = document.createElement("canvas");
      c.width = 8;
      c.height = 8;
      const ctx = c.getContext("2d");
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(img, 8, 8, 8, 8, 0, 0, 8, 8);
      ctx.drawImage(img, 40, 8, 8, 8, 0, 0, 8, 8);
      accHead.src = c.toDataURL("image/png");
    };
    img.src = dataUrl;
  }

  function applyUser(user) {
    currentUser = user;
    const logged = !!user;
    gate.hidden = logged;
    bar.hidden = !logged;
    if (dlWrap) dlWrap.classList.toggle("downloads-locked", !logged);
    if (logged) {
      accName.textContent = user.username;
      navAccountBtn.textContent = user.username;
      renderFaceFromSkin(user.skinBase64);
      if (window.MC3D_STATE && user.skinBase64) {
        window.MC3D_STATE.customSkinUrl = user.skinBase64;
      }
    } else {
      navAccountBtn.textContent = "Konto";
      renderFaceFromSkin(null);
    }
  }

  tabLogin.addEventListener("click", () => setMode("login"));
  tabReg.addEventListener("click", () => setMode("register"));
  navAccountBtn?.addEventListener("click", () => {
    document.getElementById("pobierz")?.scrollIntoView({ behavior: "smooth" });
  });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    msgEl.classList.remove("ok");
    msgEl.textContent = "Łączenie...";
    submitBtn.disabled = true;
    try {
      const payload = {
        username: userInp.value.trim(),
        password: passInp.value,
      };
      if (mode === "register" && skinInp.files && skinInp.files[0]) {
        payload.skinBase64 = await fileToDataUrl(skinInp.files[0]);
      }
      const res = await fetch(mode === "login" ? "/api/login" : "/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        msgEl.textContent = data.error || "Błąd uwierzytelniania.";
      } else {
        msgEl.classList.add("ok");
        msgEl.textContent = "";
        passInp.value = "";
        applyUser(data.user);
      }
    } catch (err) {
      msgEl.textContent = err.message || "Błąd połączenia z serwerem.";
    } finally {
      submitBtn.disabled = false;
    }
  });

  accUpdateSkin?.addEventListener("change", async () => {
    const file = accUpdateSkin.files && accUpdateSkin.files[0];
    if (!file || !currentUser) return;
    try {
      const dataUrl = await fileToDataUrl(file);
      const res = await fetch("/api/skin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ skinBase64: dataUrl }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        currentUser.skinBase64 = dataUrl;
        applyUser(currentUser);
      } else {
        alert(data.error || "Błąd zapisu skina.");
      }
    } catch (err) {
      alert(err.message);
    }
  });

  accLogout?.addEventListener("click", async () => {
    await fetch("/api/logout", { method: "POST" }).catch(() => {});
    applyUser(null);
  });

  // Restore session on load
  fetch("/api/me")
    .then((r) => (r.ok ? r.json() : null))
    .then((d) => { if (d && d.user) applyUser(d.user); })
    .catch(() => {});
})();
