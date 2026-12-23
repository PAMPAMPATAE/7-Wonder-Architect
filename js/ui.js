import { WONDERS, RESOURCE_ICON } from "./constants.js?v=13";
import {
  WONDER_TH,
  WONDER_ABILITY_TH,
  WONDER_SVG,
  RESOURCE_TH,
  PROGRESS_TH
} from "./i18n.js?v=13";
import { getDeckIndicesForSeat, canFinalizeDraft } from "./game-engine.js?v=13";

let inspectedPlayerId = null;

function formatCard(card, hidden = false) {
  if (!card) return "ว่าง";
  if (hidden) return "❓ คว่ำอยู่";
  if (card.color === "grey") {
    const label = RESOURCE_TH[card.resource] || card.resource;
    return `${RESOURCE_ICON[card.resource] || "⚙️"}<br>${label}`;
  }
  if (card.color === "yellow") return `🪙<br>เหรียญอิสระ`;
  if (card.color === "blue") return `🏆 ${card.vp} คะแนน${card.cat ? "<br>🐈 แมว" : ""}`;
  if (card.color === "green") return `🔬<br>${card.symbol.toUpperCase()}`;
  if (card.color === "red") return `🛡️ ${card.shields}<br>${"📯".repeat(card.horns)}`;
  return card.color;
}

function formatCardSign(card) {
  if (!card) return "—";
  if (card.color === "grey") return `${RESOURCE_ICON[card.resource] || "⚙️"}`;
  if (card.color === "yellow") return "🪙";
  if (card.color === "blue") return `🏆${card.vp}${card.cat ? "🐈" : ""}`;
  if (card.color === "green") return "🔬";
  if (card.color === "red") return `🛡️${card.shields}`;
  return "•";
}

function stageEffectBadge(effect) {
  if (effect === "shield") return "🛡️";
  if (effect === "science") return "🔬";
  if (effect === "cat") return "🐈";
  if (effect === "coin") return "🪙";
  return "🏛️";
}

function stageConditionSign(stage) {
  const op = stage.type === "same" ? "=" : "≠";
  return `${stage.count}${op}`;
}

function tierGeometry(wonderId) {
  // 5 tiers ordered from bottom (index 0) to top (index 4)
  const layouts = {
    alexandria: [
      { x: 38, y: 156, w: 184, h: 30 },
      { x: 58, y: 124, w: 144, h: 28 },
      { x: 76, y: 94,  w: 108, h: 26 },
      { x: 92, y: 66,  w: 76,  h: 24 },
      { x: 104, y: 34, w: 52,  h: 28 }
    ],
    giza: [
      { x: 24, y: 156, w: 212, h: 30 },
      { x: 46, y: 125, w: 168, h: 28 },
      { x: 68, y: 95,  w: 124, h: 27 },
      { x: 88, y: 66,  w: 84,  h: 26 },
      { x: 106, y: 36, w: 48,  h: 26 }
    ],
    babylon: [
      { x: 22, y: 158, w: 216, h: 28 },
      { x: 42, y: 128, w: 176, h: 26 },
      { x: 62, y: 99,  w: 136, h: 25 },
      { x: 82, y: 71,  w: 96,  h: 24 },
      { x: 98, y: 42,  w: 64,  h: 24 }
    ],
    ephesus: [
      { x: 20, y: 158, w: 220, h: 28 },
      { x: 30, y: 129, w: 200, h: 26 },
      { x: 40, y: 101, w: 180, h: 25 },
      { x: 50, y: 73,  w: 160, h: 25 },
      { x: 34, y: 36,  w: 192, h: 32 }
    ],
    rhodes: [
      { x: 24, y: 156, w: 84,  h: 30 },
      { x: 152, y: 156, w: 84, h: 30 },
      { x: 64, y: 112, w: 132, h: 34 },
      { x: 84, y: 74,  w: 92,  h: 30 },
      { x: 98, y: 36,  w: 64,  h: 32 }
    ],
    olympia: [
      { x: 26, y: 158, w: 208, h: 28 },
      { x: 38, y: 129, w: 184, h: 26 },
      { x: 52, y: 100, w: 156, h: 26 },
      { x: 66, y: 71,  w: 128, h: 26 },
      { x: 84, y: 36,  w: 92,  h: 30 }
    ],
    halicarnassus: [
      { x: 24, y: 158, w: 212, h: 28 },
      { x: 36, y: 129, w: 188, h: 26 },
      { x: 52, y: 100, w: 156, h: 26 },
      { x: 68, y: 71,  w: 124, h: 26 },
      { x: 82, y: 34,  w: 96,  h: 32 }
    ]
  };
  return layouts[wonderId] || layouts.giza;
}

function renderWonderMonumentSvg(wonder, player) {
  const tiers = tierGeometry(wonder?.id);
  const stages = wonder?.stages || [];

  const scaffoldLines = `
    <line x1="60" y1="186" x2="108" y2="34" stroke="#57534e" stroke-width="2" stroke-dasharray="4 3" />
    <line x1="200" y1="186" x2="152" y2="34" stroke="#57534e" stroke-width="2" stroke-dasharray="4 3" />
    <line x1="130" y1="186" x2="130" y2="24" stroke="#44403c" stroke-width="1.5" stroke-dasharray="3 4" />
  `;

  const tierMarkup = stages
    .map((s, idx) => {
      const box = tiers[idx] || tiers[tiers.length - 1];
      const built = idx < player.stagesBuilt;
      const cond = stageConditionSign(s);
      const badge = stageEffectBadge(s.effect);
      const fill = built ? "#eab308" : "#292524";
      const stroke = built ? "#fef08a" : "#78716c";
      const dash = built ? "" : `stroke-dasharray="5 3"`;
      const cx = box.x + box.w / 2;
      const cy = box.y + box.h / 2 + 4;

      return `
        <g class="wonder-tier-svg ${built ? "built" : ""}">
          <rect x="${box.x}" y="${box.y}" width="${box.w}" height="${box.h}" rx="6"
                fill="${fill}" stroke="${stroke}" stroke-width="2" ${dash} />
          <text x="${box.x + 8}" y="${cy}" class="tier-text-cond">${cond}</text>
          <text x="${cx}" y="${cy}" text-anchor="middle" class="tier-text-vp">${s.vp}</text>
          <text x="${box.x + box.w - 22}" y="${cy}" class="tier-text-badge">${badge}</text>
        </g>
      `;
    })
    .join("");

  const crown =
    wonder?.id === "alexandria"
      ? `<polygon points="130,10 116,34 144,34" fill="#fde047" stroke="#fef08a" stroke-width="1.5" />`
      : wonder?.id === "ephesus"
      ? `<polygon points="130,12 24,36 236,36" fill="#ca8a04" stroke="#fef08a" stroke-width="1.5" />`
      : wonder?.id === "giza"
      ? `<polygon points="130,14 106,36 154,36" fill="#fde047" stroke="#fef08a" stroke-width="1.5" />`
      : `<circle cx="130" cy="20" r="8" fill="#fde047" opacity="0.85" />`;

  return `
    <div class="wonder-monument-frame">
      <svg viewBox="0 0 260 196" class="wonder-monument-svg" aria-label="${WONDER_TH[wonder?.id] || wonder?.name}">
        ${scaffoldLines}
        ${crown}
        ${tierMarkup}
      </svg>
    </div>
  `;
}

export function renderLobby(room, roomId, myId) {
  document.getElementById("lobby-view").classList.remove("hidden");
  document.getElementById("draft-view").classList.add("hidden");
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
    li.textContent = `${m.name}${id === room.hostId ? " (หัวหน้าห้อง)" : ""}${id === myId ? " — คุณ" : ""}`;
    list.appendChild(li);
  });

  const startBtn = document.getElementById("btn-start");
  if (room.hostId === myId && members.length >= 2) {
    startBtn.classList.remove("hidden");
  } else {
    startBtn.classList.add("hidden");
  }
}

export function renderDraft(room, roomId, myId, onClaimWonder, onHostProceed) {
  document.getElementById("lobby-view").classList.add("hidden");
  document.getElementById("draft-view").classList.remove("hidden");
  document.getElementById("game-view").classList.add("hidden");

  const badge = document.getElementById("room-badge");
  badge.textContent = `ห้อง: ${roomId}`;
  badge.classList.remove("hidden");

  const draft = room.draftState;
  const picks = draft.picks || {};
  const myPick = picks[myId] || null;
  const pickedCount = draft.playerOrder.filter((pid) => Boolean(picks[pid])).length;

  document.getElementById("draft-status").textContent =
    `เลือกแล้ว ${pickedCount} / ${draft.playerOrder.length} คน — ${
      myPick ? `คุณเลือก ${WONDER_TH[myPick] || myPick} แล้ว` : "กรุณาเลือกสิ่งมหัศจรรย์ (เลือกได้เพียง 1 แห่ง)"
    }`;

  const grid = document.getElementById("wonder-draft-grid");
  grid.innerHTML = "";

  WONDERS.forEach((wonder) => {
    const ownerEntry = Object.entries(picks).find(([, wId]) => wId === wonder.id);
    const ownerId = ownerEntry?.[0] || null;
    const isMine = ownerId === myId;
    const isTaken = Boolean(ownerId);

    const card = document.createElement("div");
    card.className = `wonder-pick-card ${isMine ? "picked-me" : isTaken ? "picked-other" : ""}`;

    const ownerName = ownerId ? draft.playerNames?.[ownerId] || room.members?.[ownerId]?.name || "ผู้เล่น" : null;
    const totalVp = wonder.stages.reduce((sum, s) => sum + s.vp, 0);
    const svgIcon = WONDER_SVG[wonder.id] || "";
    const abilityText = WONDER_ABILITY_TH[wonder.id] || "ความสามารถพิเศษประจำสิ่งมหัศจรรย์";

    card.innerHTML = `
      <div>
        <div class="wonder-shape-box">${svgIcon}</div>
        <div class="wonder-pick-title">🏛️ ${WONDER_TH[wonder.id] || wonder.name}</div>
        <div class="wonder-pick-meta">5 ขั้น • คะแนนรวม ${totalVp} แต้ม</div>
        <div class="wonder-pick-ability">${abilityText}</div>
      </div>
      <div>
        ${
          ownerId
            ? `<div class="wonder-picked-by">${isMine ? "✓ คุณเลือกแล้ว" : `ถูกเลือกโดย: ${ownerName}`}</div>`
            : `<button class="btn primary" ${myPick ? "disabled" : ""}>เลือกแห่งนี้</button>`
        }
      </div>
    `;

    const btn = card.querySelector("button");
    if (btn && !myPick && !isTaken) {
      btn.onclick = () => onClaimWonder(wonder.id);
    }

    grid.appendChild(card);
  });

  const hostBtn = document.getElementById("btn-host-proceed");
  if (room.hostId === myId && canFinalizeDraft(draft)) {
    hostBtn.classList.remove("hidden");
    hostBtn.onclick = onHostProceed;
  } else {
    hostBtn.classList.add("hidden");
  }
}

function positionSeatsAroundTable(gridEl, count) {
  const pods = Array.from(gridEl.querySelectorAll(".seat-pod"));
  const radiusX = count <= 2 ? 460 : count <= 4 ? 545 : 595;
  const radiusY = count <= 2 ? 260 : count <= 4 ? 405 : 435;

  pods.forEach((pod, idx) => {
    const angle = Math.PI / 2 + (idx / count) * Math.PI * 2;
    const x = Math.round(Math.cos(angle) * radiusX);
    const y = Math.round(Math.sin(angle) * radiusY);
    pod.style.setProperty("--x", `${x}px`);
    pod.style.setProperty("--y", `${y}px`);
  });
}

function renderPeaceTokens(state) {
  const container = document.getElementById("peace-tokens");
  if (!container) return;
  const max = state.conflictMax || 3;
  const flipped = state.conflictFlipped || 0;

  container.innerHTML = Array.from({ length: max }, (_, idx) => {
    const isWar = idx < flipped;
    return `<div class="peace-token ${isWar ? "active" : ""}" title="${isWar ? "สงคราม (พลิกแดง)" : "สันติภาพ"}">${isWar ? "⚔️" : "🕊️"}</div>`;
  }).join("");
}

function updateCatTokenPosition(state, gridEl) {
  const token = document.getElementById("cat-token");
  const stage = document.querySelector(".table-stage");
  const homeLabel = document.getElementById("cat-home-slot");
  if (!token || !stage) return;

  const ownerId = state.catOwnerId;
  if (!ownerId || !state.players[ownerId]) {
    token.style.left = "50%";
    token.style.top = "calc(50% - 175px)";
    if (homeLabel) homeLabel.textContent = "🐈 กลาง";
    return;
  }

  const ownerName = state.players[ownerId].name;
  if (homeLabel) homeLabel.textContent = `🐈 ${ownerName}`;

  const pod = gridEl?.querySelector(`.seat-pod[data-pid="${ownerId}"]`);
  if (!pod || window.innerWidth <= 1120) {
    token.style.left = "50%";
    token.style.top = "calc(50% - 175px)";
    return;
  }

  const stageRect = stage.getBoundingClientRect();
  const podRect = pod.getBoundingClientRect();
  const targetX = podRect.right - stage.scrollLeft - stageRect.left - 14;
  const targetY = podRect.top - stage.scrollTop - stageRect.top + 14;

  token.style.left = `${Math.round(targetX)}px`;
  token.style.top = `${Math.round(targetY)}px`;
}

function renderPlayerInspector(state) {
  const panel = document.getElementById("player-inspector");
  if (!panel) return;

  if (!inspectedPlayerId || !state.players[inspectedPlayerId]) {
    panel.classList.add("hidden");
    return;
  }

  const p = state.players[inspectedPlayerId];
  const wonder = WONDERS.find((w) => w.id === p.wonderId);
  const wonderName = WONDER_TH[p.wonderId] || p.wonderName;

  panel.classList.remove("hidden");
  panel.innerHTML = `
    <div class="player-header">
      <strong>${p.name} — ${wonderName}</strong>
      <button id="btn-close-inspector" class="btn secondary" style="flex:0 0 auto;padding:4px 10px;">ปิด</button>
    </div>
    <div class="wonder-stages">
      ${wonder.stages
        .map((s, idx) => {
          const built = idx < p.stagesBuilt;
          return `<div class="stage ${built ? "built" : ""}">
            <span>${stageConditionSign(s)} (${stageEffectBadge(s.effect)})</span>
            <span>${built ? "✓ " : ""}${s.vp}</span>
          </div>`;
        })
        .join("")}
    </div>
    <div class="tableau" style="margin-top:8px;">
      <span class="pill grey">⚙️ ${p.resources.length}</span>
      <span class="pill yellow">🪙 ${p.coins}</span>
      <span class="pill green">🔬 ${p.science.length}</span>
      <span class="pill red">🛡️ ${p.redCards.reduce((a, c) => a + (c.shields || 0), 0)}</span>
      <span class="pill blue">🏆 ${p.blueVp}</span>
    </div>
  `;

  document.getElementById("btn-close-inspector")?.addEventListener("click", () => {
    inspectedPlayerId = null;
    panel.classList.add("hidden");
  });
}

export function renderGame(state, roomId, myId, handlers) {
  document.getElementById("lobby-view").classList.add("hidden");
  document.getElementById("draft-view").classList.add("hidden");
  document.getElementById("game-view").classList.remove("hidden");

  const badge = document.getElementById("room-badge");
  badge.textContent = `ห้อง: ${roomId}`;
  badge.classList.remove("hidden");

  const activeId = state.playerOrder[state.turnIndex];
  const isMyTurn = activeId === myId && !state.pendingProgressPickerId && state.phase === "playing";
  const myPlayer = state.players[myId] || state.players[activeId];
  const n = state.playerOrder.length;
  const { left, right } = getDeckIndicesForSeat(myPlayer.seat, n);

  document.getElementById("turn-indicator").textContent = isMyTurn
    ? "🟢 ตาของคุณ"
    : `ตา: ${state.players[activeId].name}`;

  renderPeaceTokens(state);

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

  const pool = document.getElementById("progress-pool");
  pool.innerHTML = state.progressVisible
    .map((t) => {
      const th = PROGRESS_TH[t.id] || { icon: "🔬", name: t.name, desc: t.desc };
      return `<div class="progress-disc" title="${th.name}: ${th.desc}">
        <span class="progress-disc-icon">${th.icon}</span>
        <span class="progress-disc-label">${th.name}</span>
      </div>`;
    })
    .join("");

  const startIdx = Math.max(0, state.playerOrder.indexOf(myPlayer.id));
  const orderedIds = [
    ...state.playerOrder.slice(startIdx),
    ...state.playerOrder.slice(0, startIdx)
  ];

  const grid = document.getElementById("players-grid");
  grid.innerHTML = "";

  orderedIds.forEach((pid) => {
    const p = state.players[pid];
    const wonder = WONDERS.find((w) => w.id === p.wonderId);
    const wonderName = WONDER_TH[p.wonderId] || p.wonderName;
    const topHandCard = state.decks[p.seat]?.[0];
    const pod = document.createElement("div");
    pod.className = `seat-pod ${pid === activeId ? "active-turn" : ""} ${pid === myId ? "me" : ""}`;
    pod.dataset.pid = pid;

    const shieldsTotal = p.redCards.reduce((sum, c) => sum + (c.shields || 0), 0);

    pod.innerHTML = `
      <div class="seat-header">
        <div style="min-width:0;">
          <div class="seat-name">${p.name}${pid === myId ? " ★" : ""}</div>
          <div class="seat-wonder-tag">${wonderName} • ${p.stagesBuilt}/5</div>
        </div>
        <div class="seat-scores">⚔️${p.militaryTokens} 🏆${p.blueVp}</div>
      </div>

      ${renderWonderMonumentSvg(wonder, p)}

      <div class="sign-strip">
        <div class="sign-icons">
          <span class="sign-chip grey" title="ทรัพยากร">⚙️${p.resources.length}</span>
          <span class="sign-chip yellow" title="เหรียญ">🪙${p.coins}</span>
          <span class="sign-chip green" title="วิทยาการ">🔬${p.science.length}</span>
          <span class="sign-chip red" title="โล่">🛡️${shieldsTotal}</span>
        </div>
        <span class="mini-hand-card ${topHandCard?.color || ""}" title="ไพ่บนมือ">${formatCardSign(topHandCard)}</span>
      </div>

      ${
        p.progressTokens.length > 0
          ? `<div class="progress-mini-row">${p.progressTokens
              .map((t) => {
                const th = PROGRESS_TH[t.id] || { icon: "🔬", name: t.name };
                return `<span class="progress-pill-mini">${th.icon}</span>`;
              })
              .join("")}</div>`
          : ""
      }
    `;

    pod.onclick = () => {
      inspectedPlayerId = inspectedPlayerId === pid ? null : pid;
      renderPlayerInspector(state);
    };

    grid.appendChild(pod);
  });

  positionSeatsAroundTable(grid, orderedIds.length);
  updateCatTokenPosition(state, grid);
  renderPlayerInspector(state);

  document.getElementById("game-log").innerHTML = state.log
    .slice(0, 12)
    .map((l) => `<div>• ${l}</div>`)
    .join("");

  const overlay = document.getElementById("modal-overlay");
  const box = document.getElementById("modal-content");
  if (state.pendingProgressPickerId === myId) {
    overlay.classList.remove("hidden");
    box.innerHTML = `<h3>🔬 เลือกโทเคนความก้าวหน้า</h3><div class="modal-actions"></div>`;
    const actions = box.querySelector(".modal-actions");
    state.progressVisible.forEach((t, idx) => {
      const th = PROGRESS_TH[t.id] || { icon: "🔬", name: t.name, desc: t.desc };
      const b = document.createElement("button");
      b.className = "btn primary modal-progress-btn";
      b.innerHTML = `<span style="font-size:1.3rem;">${th.icon}</span><span><strong>${th.name}</strong> — ${th.desc}</span>`;
      b.onclick = () => handlers.onPickProgress(idx);
      actions.appendChild(b);
    });
  } else if (state.phase === "gameover" && state.finalScores) {
    overlay.classList.remove("hidden");
    const rows = Object.values(state.finalScores)
      .sort((a, b) => b.vp - a.vp)
      .map((s) => `<div><strong>${s.name}</strong>: ${s.vp} คะแนน (สร้าง ${s.stages} ขั้น)</div>`)
      .join("");
    box.innerHTML = `<h3>🏁 สรุปคะแนนสุดท้าย</h3>${rows}`;
  } else {
    overlay.classList.add("hidden");
  }
}
