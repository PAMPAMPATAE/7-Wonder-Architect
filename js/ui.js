import { WONDERS, RESOURCE_ICON } from "./constants.js";
import { getDeckIndicesForSeat } from "./game-engine.js";

function formatCard(card, hidden = false) {
  if (!card) return "Empty";
  if (hidden) return "❓ Face Down";
  if (card.color === "grey") return `${RESOURCE_ICON[card.resource] || "⚙️"}<br>${card.resource.toUpperCase()}`;
  if (card.color === "yellow") return `🪙<br>WILD COIN`;
  if (card.color === "blue") return `🏆 ${card.vp} VP${card.cat ? "<br>🐈 Cat" : ""}`;
  if (card.color === "green") return `🔬<br>${card.symbol.toUpperCase()}`;
  if (card.color === "red") return `🛡️ ${card.shields}<br>${"📯".repeat(card.horns)}`;
  return card.color;
}

export function renderLobby(room, roomId, myId) {
  document.getElementById("lobby-view").classList.remove("hidden");
  document.getElementById("game-view").classList.add("hidden");
  document.getElementById("room-badge").classList.add("hidden");

  const waiting = document.getElementById("waiting-room");
  if (!room) {
    waiting.classList.add("hidden");
    return;
  }

  waiting.classList.remove("hidden");
  document.getElementById("display-room-code").textContent = roomId;
  const list = document.getElementById("player-list");
  list.innerHTML = "";
  const members = Object.entries(room.members || {});
  members.forEach(([id, m]) => {
    const li = document.createElement("li");
    li.textContent = `${m.name}${id === room.hostId ? " (Host)" : ""}${id === myId ? " — You" : ""}`;
    list.appendChild(li);
  });

  const startBtn = document.getElementById("btn-start");
  if (room.hostId === myId && members.length >= 2) {
    startBtn.classList.remove("hidden");
  } else {
    startBtn.classList.add("hidden");
  }
}

export function renderGame(state, roomId, myId, handlers) {
  document.getElementById("lobby-view").classList.add("hidden");
  document.getElementById("game-view").classList.remove("hidden");

  const badge = document.getElementById("room-badge");
  badge.textContent = `Room: ${roomId}`;
  badge.classList.remove("hidden");

  const activeId = state.playerOrder[state.turnIndex];
  const isMyTurn = activeId === myId && !state.pendingProgressPickerId && state.phase === "playing";
  const myPlayer = state.players[myId];
  const n = state.playerOrder.length;
  const { left, right } = getDeckIndicesForSeat(myPlayer.seat, n);

  document.getElementById("turn-indicator").textContent = isMyTurn
    ? "🟢 YOUR TURN — Pick a card!"
    : `Turn: ${state.players[activeId].name}`;
  document.getElementById("conflict-tracker").textContent =
    `⚔️ Conflicts: ${state.conflictFlipped} / ${state.conflictMax}`;
  document.getElementById("cat-owner").textContent =
    `🐈 Cat: ${state.catOwnerId ? state.players[state.catOwnerId].name : "Unclaimed"}`;

  // Deck buttons
  const leftCard = state.decks[left]?.[0];
  const rightCard = state.decks[right]?.[0];
  const centerCard = state.centerDeck?.[0];
  const canPeekCenter = state.catOwnerId === myId;

  const setBtn = (id, card, hidden, enabled, onClick) => {
    const btn = document.getElementById(id);
    btn.className = "card-btn " + (hidden ? "card-back" : card?.color || "");
    btn.innerHTML = formatCard(card, hidden);
    btn.disabled = !enabled || !card;
    btn.onclick = onClick;
  };

  setBtn("btn-draw-left", leftCard, false, isMyTurn, () => handlers.onDraw("left"));
  setBtn("btn-draw-center", centerCard, !canPeekCenter, isMyTurn, () => handlers.onDraw("center"));
  setBtn("btn-draw-right", rightCard, false, isMyTurn, () => handlers.onDraw("right"));

  // Progress pool
  const pool = document.getElementById("progress-pool");
  pool.innerHTML = state.progressVisible
    .map((t) => `<span class="token-chip" title="${t.desc}">🔬 ${t.name}</span>`)
    .join("");

  // Player boards
  const grid = document.getElementById("players-grid");
  grid.innerHTML = "";
  state.playerOrder.forEach((pid) => {
    const p = state.players[pid];
    const wonder = WONDERS.find((w) => w.id === p.wonderId);
    const card = document.createElement("div");
    card.className = `player-card ${pid === activeId ? "active-turn" : ""} ${pid === myId ? "me" : ""}`;

    const stagesHtml = wonder.stages
      .map((s, idx) => {
        const built = idx < p.stagesBuilt;
        return `<div class="stage ${built ? "built" : ""}">
          <span>Stage ${idx + 1}: ${s.count} ${s.type === "same" ? "Identical" : "Different"}</span>
          <span>${s.vp} VP</span>
        </div>`;
      })
      .join("");

    card.innerHTML = `
      <div class="player-header">
        <strong>${p.name} (${wonder.name})</strong>
        <span>⚔️ ${p.militaryTokens} | 🏆 ${p.blueVp}</span>
      </div>
      <div class="wonder-stages">${stagesHtml}</div>
      <div class="tableau">
        <span class="pill grey">Res: ${p.resources.length}</span>
        <span class="pill yellow">Coins: ${p.coins}</span>
        <span class="pill green">Sci: ${p.science.length}</span>
        <span class="pill red">Red: ${p.redCards.length}</span>
        ${p.progressTokens.map((t) => `<span class="pill green">🔬 ${t.name}</span>`).join("")}
      </div>
    `;
    grid.appendChild(card);
  });

  // Log
  document.getElementById("game-log").innerHTML = state.log
    .slice(0, 12)
    .map((l) => `<div>• ${l}</div>`)
    .join("");

  // Modals (Progress token picker or Game Over)
  const overlay = document.getElementById("modal-overlay");
  const box = document.getElementById("modal-content");
  if (state.pendingProgressPickerId === myId) {
    overlay.classList.remove("hidden");
    box.innerHTML = `<h3>🔬 Choose a Progress Token</h3><div class="modal-actions"></div>`;
    const actions = box.querySelector(".modal-actions");
    state.progressVisible.forEach((t, idx) => {
      const b = document.createElement("button");
      b.className = "btn primary";
      b.textContent = `${t.name} — ${t.desc}`;
      b.onclick = () => handlers.onPickProgress(idx);
      actions.appendChild(b);
    });
  } else if (state.phase === "gameover" && state.finalScores) {
    overlay.classList.remove("hidden");
    const rows = Object.values(state.finalScores)
      .sort((a, b) => b.vp - a.vp)
      .map((s) => `<div><strong>${s.name}</strong>: ${s.vp} VP (${s.stages} stages)</div>`)
      .join("");
    box.innerHTML = `<h3>🏁 Final Scores</h3>${rows}`;
  } else {
    overlay.classList.add("hidden");
  }
}
