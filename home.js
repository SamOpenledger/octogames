(() => {
  "use strict";

  let games = [];

  const gamesGrid = document.getElementById("gamesGrid");
  const lbGameSelect = document.getElementById("lbGameSelect");
  const leaderboardEl = document.getElementById("leaderboard");
  const currentUserEl = document.getElementById("currentUser");
  const loginBtn = document.getElementById("loginBtn");
  const loginModal = document.getElementById("loginModal");
  const nameInput = document.getElementById("nameInput");
  const saveNameBtn = document.getElementById("saveNameBtn");
  const cancelLoginBtn = document.getElementById("cancelLoginBtn");

  function renderUser(){
    const u = window.Octo?.getUser();
    currentUserEl.textContent = u?.name ? u.name : "Guest";
    loginBtn.textContent = u?.name ? "Change" : "Login";
  }

  function openLogin(){
    const u = window.Octo?.getUser();
    nameInput.value = u?.name || "";
    loginModal.classList.remove("hidden");
    nameInput.focus();
  }
  function closeLogin(){ loginModal.classList.add("hidden"); }

  function saveName(){
    const n = (nameInput.value || "").trim();
    if (!n) return; // keep it simple
    window.Octo?.setUser({ name: n });
    closeLogin();
    renderUser();
  }

  function renderCards(){
    gamesGrid.innerHTML = "";
    games.forEach(g => {
      const card = document.createElement("article"); card.className = "card";
      card.innerHTML = `
        <div class="thumb">${g.emoji}</div>
        <div class="body">
          <h3 class="title">${g.title}</h3>
          <p class="desc">${g.desc}</p>
          <div class="actions">
            <a class="btn primary" href="${g.path}">Play</a>
            <button class="btn" data-lb="${g.id}">Leaderboard</button>
          </div>
        </div>
      `;
      card.querySelector('[data-lb]')?.addEventListener('click', () => {
        lbGameSelect.value = g.id;
        renderLeaderboard(g.id);
        window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
      });
      gamesGrid.appendChild(card);
    });
  }

  function renderLbSelect(){
    lbGameSelect.innerHTML = games.map(g => `<option value="${g.id}">${g.title}</option>`).join("");
  }

  function renderLeaderboard(gameId){
    const list = window.Octo?.getScoresFor(gameId) || [];
    if (!list.length){ leaderboardEl.innerHTML = `<div class="lb-empty">No scores yet</div>`; return; }
    leaderboardEl.innerHTML = "";
    list.forEach((s, i) => {
      const row = document.createElement('div'); row.className = 'lb-row';
      const when = new Date(s.date).toLocaleDateString();
      row.innerHTML = `<span>${String(i+1).padStart(2,'0')}</span><strong>${s.name}</strong><span>${s.score}</span><span>${when}</span>`;
      leaderboardEl.appendChild(row);
    });
  }

  // Events
  loginBtn.addEventListener('click', openLogin);
  saveNameBtn.addEventListener('click', saveName);
  cancelLoginBtn.addEventListener('click', closeLogin);
  nameInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') saveName(); });
  lbGameSelect.addEventListener('change', () => renderLeaderboard(lbGameSelect.value));

  // Init
  renderUser();
  fetch('./games.json')
    .then(r => r.json())
    .then(data => { games = Array.isArray(data) ? data : []; })
    .catch(() => { games = []; })
    .finally(() => {
      // Fallback: if JSON missing, seed from known folders
      if (!games.length) {
        games = [
          { id: "2048", title: "2048", path: "./2048/index.html", emoji: "🧩", desc: "Join numbers to reach 2048" },
          { id: "candy-crush", title: "Colour Crush", path: "./candy crush/index.html", emoji: "🍬", desc: "Match 3+ colours" },
          { id: "deal-or-no-deal", title: "Deal or No Deal", path: "./deal-or-no-deal/index.html", emoji: "💼", desc: "Take the deal?" },
          { id: "piano", title: "Web Piano", path: "./piano/index.html", emoji: "🎹", desc: "Playable synth piano" },
          { id: "pure-web-runner", title: "Octo Runner", path: "./pure-web-runner/index.html", emoji: "🏃", desc: "3‑lane endless runner" },
          { id: "tic-tac-toe", title: "Tic Tac Toe", path: "./TIC-TAC-TOE/index.html", emoji: "❌⭕", desc: "Unbeatable AI" },
        ];
      }
      renderCards();
      renderLbSelect();
      if (games.length) renderLeaderboard(games[0].id);
    });
})();

