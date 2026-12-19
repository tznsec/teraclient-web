(function () {
  const searchEl = document.getElementById("cfgSearch");
  const searchBtn = document.getElementById("cfgSearchBtn");
  const form = document.getElementById("cfgUploadForm");
  const nameEl = document.getElementById("cfgName");
  const descEl = document.getElementById("cfgDesc");
  const codeEl = document.getElementById("cfgCode");
  const msgEl = document.getElementById("cfgMsg");
  const listEl = document.getElementById("cfgList");

  function setMsg(text, ok) {
    if (!msgEl) return;
    msgEl.textContent = text || "";
    msgEl.classList.toggle("ok", !!ok);
  }

  async function loadConfigs() {
    const q = (searchEl?.value || "").trim();
    const url = q ? `/api/configs?q=${encodeURIComponent(q)}` : "/api/configs";
    const r = await fetch(url).catch(() => null);
    const d = r ? await r.json().catch(() => ({})) : {};
    const items = Array.isArray(d.configs) ? d.configs : [];
    listEl.innerHTML = "";
    if (!items.length) {
      listEl.innerHTML = '<div class="dl-size">Brak configów. Wrzuć pierwszy!</div>';
      return;
    }
    items.forEach((c) => {
      const card = document.createElement("div");
      card.className = "acc-item-card";
      card.innerHTML = `<div><div class="acc-item-name"></div><div class="acc-item-slot"></div><p class="dl-size cfg-desc-text"></p></div>`;
      card.querySelector(".acc-item-name").textContent = c.name;
      card.querySelector(".acc-item-slot").textContent = `autor: ${c.author}`;
      card.querySelector(".cfg-desc-text").textContent = c.description || "";
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "btn btn-primary btn-sm acc-item-btn";
      btn.textContent = "Kopiuj kod TERA:";
      btn.addEventListener("click", async () => {
        try {
          await navigator.clipboard.writeText(c.code);
          btn.textContent = "Skopiowano!";
          setTimeout(() => { btn.textContent = "Kopiuj kod TERA:"; }, 1500);
        } catch {
          setMsg("Nie udało się skopiować.", false);
        }
      });
      card.appendChild(btn);
      listEl.appendChild(card);
    });
  }

  form?.addEventListener("submit", async (e) => {
    e.preventDefault();
    setMsg("Wysyłanie...", true);
    const r = await fetch("/api/configs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: nameEl.value.trim(),
        description: descEl.value.trim(),
        code: codeEl.value.trim(),
      }),
    }).catch(() => null);
    const d = r ? await r.json().catch(() => ({})) : {};
    if (!r || !r.ok) {
      setMsg(d.error || "Zaloguj się w /account, aby wrzucić config.", false);
      return;
    }
    nameEl.value = "";
    descEl.value = "";
    codeEl.value = "";
    setMsg("Config dodany do bazy!", true);
    loadConfigs();
  });

  searchBtn?.addEventListener("click", loadConfigs);
  searchEl?.addEventListener("keydown", (e) => { if (e.key === "Enter") loadConfigs(); });
  loadConfigs();
})();
