import { WONDERS, RESOURCE_ICON } from "./constants.js?v=14";
import {
  WONDER_TH,
  WONDER_ABILITY_TH,
  WONDER_SVG,
  RESOURCE_TH,
  PROGRESS_TH
} from "./i18n.js?v=14";
import { getDeckIndicesForSeat, canFinalizeDraft } from "./game-engine.js?v=14";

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

function renderArchitectureBackdrop(wonderId) {
  const stone = "#57534e";
  const stoneDark = "#3f3a36";
  const trim = "#a8a29e";

  switch (wonderId) {
    case "ephesus":
      return `
        <g class="wonder-arch-bg">
          <polygon points="130,6 16,38 244,38" fill="#78350f" stroke="#eab308" stroke-width="2" />
          <rect x="26" y="38" width="208" height="154" fill="#292524" stroke="${stone}" stroke-width="1.5" />
          <rect x="34" y="42" width="12" height="148" fill="${stoneDark}" />
          <rect x="68" y="42" width="12" height="148" fill="${stoneDark}" />
          <rect x="124" y="42" width="12" height="148" fill="${stoneDark}" />
          <rect x="180" y="42" width="12" height="148" fill="${stoneDark}" />
          <rect x="214" y="42" width="12" height="148" fill="${stoneDark}" />
          <rect x="14" y="190" width="232" height="10" rx="2" fill="${trim}" />
        </g>
      `;
    case "giza":
      return `
        <g class="wonder-arch-bg">
          <polygon points="130,12 18,194 242,194" fill="#44403c" stroke="#eab308" stroke-width="2" />
          <line x1="130" y1="12" x2="130" y2="194" stroke="#78716c" stroke-width="1.5" stroke-dasharray="4 4" />
          <line x1="48" y1="146" x2="212" y2="146" stroke="#57534e" stroke-width="1.5" />
          <line x1="74" y1="104" x2="186" y2="104" stroke="#57534e" stroke-width="1.5" />
          <rect x="12" y="192" width="236" height="8" rx="2" fill="${trim}" />
        </g>
      `;
    case "babylon":
      return `
        <g class="wonder-arch-bg">
          <rect x="18" y="162" width="224" height="34" fill="#3f3a36" stroke="${stone}" />
          <rect x="38" y="130" width="184" height="32" fill="#44403c" stroke="${stone}" />
          <rect x="58" y="98" width="144" height="32" fill="#57534e" stroke="${stone}" />
          <rect x="78" y="66" width="104" height="32" fill="#44403c" stroke="${stone}" />
          <rect x="98" y="34" width="64" height="32" fill="#78350f" stroke="#eab308" />
          <path d="M98,34 L98,24 L108,24 L108,34 M124,34 L124,24 L136,24 L136,34 M152,34 L152,24 L162,24 L162,34"
                fill="none" stroke="#eab308" stroke-width="2" />
        </g>
      `;
    case "alexandria":
      return `
        <g class="wonder-arch-bg">
          <polygon points="130,4 114,32 146,32" fill="#fde047" />
          <rect x="102" y="32" width="56" height="40" fill="#57534e" stroke="${trim}" />
          <polygon points="94,72 166,72 184,196 76,196" fill="#3f3a36" stroke="${stone}" stroke-width="1.5" />
          <line x1="114" y1="72" x2="104" y2="196" stroke="#78716c" stroke-width="1.5" />
          <line x1="146" y1="72" x2="156" y2="196" stroke="#78716c" stroke-width="1.5" />
          <path d="M18,194 Q130,180 242,194" fill="none" stroke="#38bdf8" stroke-width="3" opacity="0.55" />
        </g>
      `;
    case "rhodes":
      return `
        <g class="wonder-arch-bg">
          <rect x="26" y="128" width="44" height="68" fill="#57534e" stroke="${trim}" />
          <rect x="190" y="128" width="44" height="68" fill="#57534e" stroke="${trim}" />
          <path d="M48,132 L112,86 L148,86 L212,132" fill="none" stroke="#eab308" stroke-width="5" stroke-linecap="round" />
          <circle cx="130" cy="48" r="22" fill="#78350f" stroke="#eab308" stroke-width="2" />
          <line x1="130" y1="14" x2="130" y2="26" stroke="#fde047" stroke-width="2" />
          <path d="M14,195 Q130,184 246,195" fill="none" stroke="#38bdf8" stroke-width="3" opacity="0.55" />
        </g>
      `;
    case "olympia":
      return `
        <g class="wonder-arch-bg">
          <polygon points="130,8 28,42 232,42" fill="#78350f" stroke="#eab308" stroke-width="2" />
          <rect x="36" y="42" width="188" height="150" fill="#292524" stroke="${stone}" />
          <rect x="46" y="46" width="14" height="144" fill="#57534e" />
          <rect x="86" y="46" width="14" height="144" fill="#57534e" />
          <rect x="123" y="46" width="14" height="144" fill="#57534e" />
          <rect x="160" y="46" width="14" height="144" fill="#57534e" />
          <rect x="200" y="46" width="14" height="144" fill="#57534e" />
          <rect x="18" y="190" width="224" height="10" rx="2" fill="${trim}" />
        </g>
      `;
    case "halicarnassus":
    default:
      return `
        <g class="wonder-arch-bg">
          <polygon points="130,4 80,44 180,44" fill="#78350f" stroke="#eab308" stroke-width="2" />
          <rect x="52" y="44" width="156" height="92" fill="#3f3a36" stroke="${trim}" />
          <line x1="76" y1="44" x2="76" y2="136" stroke="#a8a29e" stroke-width="4" />
          <line x1="112" y1="44" x2="112" y2="136" stroke="#a8a29e" stroke-width="4" />
          <line x1="148" y1="44" x2="148" y2="136" stroke="#a8a29e" stroke-width="4" />
          <line x1="184" y1="44" x2="184" y2="136" stroke="#a8a29e" stroke-width="4" />
          <rect x="26" y="136" width="208" height="58" fill="#292524" stroke="${stone}" />
          <rect x="16" y="192" width="228" height="8" rx="2" fill="${trim}" />
        </g>
      `;
  }
}

function tierPlateGeometry(wonderId) {
  // 5 board-game step plates from bottom (0) to top (4)
  const layouts = {
    ephesus: [
      { x: 24, y: 162, w: 212, h: 28 },
      { x: 34, y: 132, w: 192, h: 26 },
      { x: 44, y: 103, w: 172, h: 26 },
      { x: 54, y: 74,  w: 152, h: 26 },
      { x: 38, y: 42,  w: 184, h: 28 }
    ],
    giza: [
      { x: 28, y: 162, w: 204, h: 28 },
      { x: 48, y: 132, w: 164, h: 26 },
      { x: 68, y: 103, w: 124, h: 26 },
      { x: 86, y: 74,  w: 88,  h: 26 },
      { x: 102, y: 42, w: 56,  h: 28 }
    ],
    babylon: [
      { x: 22, y: 164, w: 216, h: 27 },
      { x: 42, y: 134, w: 176, h: 26 },
      { x: 62, y: 104, w: 136, h: 26 },
      { x: 82, y: 74,  w: 96,  h: 26 },
      { x: 98, y: 42,  w: 64,  h: 28 }
    ],
    alexandria: [
      { x: 58, y: 162, w: 144, h: 28 },
      { x: 70, y: 132, w: 120, h: 26 },
      { x: 82, y: 103, w: 96,  h: 26 },
      { x: 92, y: 74,  w: 76,  h: 26 },
      { x: 98, y: 42,  w: 64,  h: 28 }
    ],
    rhodes: [
      { x: 22, y: 162, w: 98,  h: 28 },
      { x: 140, y: 162, w: 98, h: 28 },
      { x: 56, y: 118, w: 148, h: 30 },
      { x: 74, y: 82,  w: 112, h: 28 },
      { x: 92, y: 44,  w: 76,  h: 28 }
    ],
    olympia: [
      { x: 28, y: 162, w: 204, h: 28 },
      { x: 38, y: 132, w: 184, h: 26 },
      { x: 50, y: 103, w: 160, h: 26 },
      { x: 64, y: 74,  w: 132, h: 26 },
      { x: 78, y: 42,  w: 104, h: 28 }
    ],
    halicarnassus: [
      { x: 28, y: 162, w: 204, h: 28 },
      { x: 40, y: 132, w: 180, h: 26 },
      { x: 54, y: 103, w: 152, h: 26 },
      { x: 68, y: 74,  w: 124, h: 26 },
      { x: 82, y: 42,  w: 96,  h: 28 }
    ]
  };
  return layouts[wonderId] || layouts.giza;
}

function renderWonderMonumentSvg(wonder, player) {
  const plates = tierPlateGeometry(wonder?.id);
  const stages = wonder?.stages || [];

  const plateMarkup = stages
    .map((s, idx) => {
      const box = plates[idx] || plates[plates.length - 1];
      const built = idx < player.stagesBuilt;
      const cond = stageConditionSign(s);
      const badge = stageEffectBadge(s.effect);
      const fill = built ? "#eab308" : "rgba(28, 25, 23, 0.9)";
      const stroke = built ? "#fef08a" : "#a8a29e";
      const dash = built ? "" : `stroke-dasharray="5 3"`;
      const cx = box.x + box.w / 2;
      const cy = box.y + box.h / 2 + 4;
      const compact = box.w < 115;

      return `
        <g class="wonder-tier-svg ${built ? "built" : ""}">
          <rect x="${box.x}" y="${box.y}" width="${box.w}" height="${box.h}" rx="7"
                fill="${fill}" stroke="${stroke}" stroke-width="2" ${dash} />
          ${
            compact
              ? `<text x="${cx}" y="${cy}" text-anchor="middle" class="tier-text-vp">${cond} ${s.vp}</text>`
              : `
                <text x="${box.x + 10}" y="${cy}" class="tier-text-cond">${cond}</text>
                <text x="${cx}" y="${cy}" text-anchor="middle" class="tier-text-vp">${s.vp}</text>
                <text x="${box.x + box.w - 24}" y="${cy}" class="tier-text-badge">${badge}</text>
              `
          }
        </g>
      `;
    })
    .join("");

  return `
    <div class="wonder-monument-frame">
      <svg viewBox="0 0 260 206" class="wonder-monument-svg" aria-label="${WONDER_TH[wonder?.id] || wonder?.name}">
        ${renderArchitectureBackdrop(wonder?.id)}
        ${plateMarkup}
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
