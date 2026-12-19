(function () {
  const listEl = document.getElementById("adminList");
  const msgEl = document.getElementById("adminMsg");
  const searchEl = document.getElementById("adminSearch");
  const refreshBtn = document.getElementById("adminRefresh");

  let users = [];

  function setMsg(text, ok) {
    if (!msgEl) return;
    msgEl.textContent = text || "";
    msgEl.classList.toggle("ok", !!ok);
  }

  async function updateUser(payload) {
    setMsg("Zapisywanie...", true);
    const r = await fetch("/api/admin/update", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }).catch(() => null);
    const d = r ? await r.json().catch(() => ({})) : {};
    if (!r || !r.ok) {
      setMsg(d.error || "Błąd aktualizacji konta.", false);
      return;
    }
    const idx = users.findIndex((u) => u.username.toLowerCase() === d.user.username.toLowerCase());
    if (idx >= 0) users[idx] = { ...users[idx], ...d.user };
    setMsg(`Zaktualizowano konto: ${d.user.username}`, true);
    render();
  }

  function render() {
    if (!listEl) return;
    const q = (searchEl?.value || "").trim().toLowerCase();
    const filtered = q ? users.filter((u) => u.username.toLowerCase().includes(q)) : users;
    listEl.innerHTML = "";
    if (!filtered.length) {
      listEl.innerHTML = '<div class="dl-size">Brak wyników.</div>';
      return;
    }
    filtered.forEach((u) => {
      const row = document.createElement("div");
      row.className = "admin-row" + (u.banned ? " is-banned" : "");

      const info = document.createElement("div");
      info.className = "admin-info";
      info.innerHTML = `<strong></strong><span class="dl-size"></span>`;
      info.querySelector("strong").textContent = u.username + (u.role === "admin" ? " [ADMIN]" : "");
      info.querySelector(".dl-size").textContent =
        `${u.banned ? "ZABLOKOWANE" : "AKTYWNE"} • ${u.claimedCount || 0} dodatków`;

      const controls = document.createElement("div");
      controls.className = "admin-controls";

      const inp = document.createElement("input");
      inp.type = "number";
      inp.className = "admin-coin-input";
      inp.value = String(u.coins || 0);
      inp.min = "0";

      const saveBtn = document.createElement("button");
      saveBtn.type = "button";
      saveBtn.className = "btn btn-primary btn-sm";
      saveBtn.textContent = "Zapisz TC";
      saveBtn.addEventListener("click", () => updateUser({ username: u.username, coins: Number(inp.value) || 0 }));

      const add500 = document.createElement("button");
      add500.type = "button";
      add500.className = "btn btn-ghost btn-sm";
      add500.textContent = "+500";
      add500.addEventListener("click", () => updateUser({ username: u.username, addCoins: 500 }));

      const banBtn = document.createElement("button");
      banBtn.type = "button";
      banBtn.className = "btn btn-sm " + (u.banned ? "btn-primary" : "btn-danger");
      banBtn.textContent = u.banned ? "Odblokuj" : "Zablokuj";
      banBtn.addEventListener("click", () => updateUser({ username: u.username, banned: !u.banned }));

      controls.append(inp, saveBtn, add500, banBtn);
      row.append(info, controls);
      listEl.appendChild(row);
    });
  }

  async function loadUsers() {
    setMsg("Ładowanie kont...", true);
    const r = await fetch("/api/admin/users").catch(() => null);
    const d = r ? await r.json().catch(() => ({})) : {};
    if (!r || !r.ok) {
      setMsg(d.error || "Brak dostępu — zaloguj się na konto administratora w /account.", false);
      listEl.innerHTML = '<a class="btn btn-primary btn-sm" href="/account">Przejdź do logowania</a>';
      return;
    }
    users = Array.isArray(d.users) ? d.users : [];
    setMsg(`Załadowano ${users.length} kont.`, true);
    render();
  }

  searchEl?.addEventListener("input", render);
  refreshBtn?.addEventListener("click", loadUsers);
  loadUsers();
})();
