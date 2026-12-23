import { WONDERS, RESOURCE_ICON } from "./constants.js?v=11";
import {
  WONDER_TH,
  WONDER_ABILITY_TH,
  WONDER_SVG,
  RESOURCE_TH,
  PROGRESS_TH
} from "./i18n.js?v=11";
import { getDeckIndicesForSeat, canFinalizeDraft } from "./game-engine.js?v=11";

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

function formatCardShort(card) {
  if (!card) return "หมดกอง";
  if (card.color === "grey") return `${RESOURCE_ICON[card.resource] || "⚙️"} ${RESOURCE_TH[card.resource] || card.resource}`;
  if (card.color === "yellow") return "🪙 เหรียญ";
  if (card.color === "blue") return `🏆 ${card.vp}${card.cat ? " 🐈" : ""}`;
  if (card.color === "green") return `🔬 ${card.symbol.toUpperCase()}`;
  if (card.color === "red") return `🛡️ ${card.shields}`;
  return card.color;
}

function stageEffectBadge(effect) {
  if (effect === "shield") return "🛡️";
  if (effect === "science") return "🔬";
  if (effect === "cat") return "🐈";
  if (effect === "coin") return "🪙";
  return "🏛️";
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
  const radiusX = count <= 2 ? 450 : count <= 4 ? 530 : 580;
  const radiusY = count <= 2 ? 250 : count <= 4 ? 390 : 420;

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
    if (homeLabel) homeLabel.textContent = "โทเคนแมว: อยู่กองกลาง";
    return;
  }

  const ownerName = state.players[ownerId].name;
  if (homeLabel) homeLabel.textContent = `โทเคนแมว: อยู่ที่ ${ownerName}`;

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
      <strong>รายละเอียดผู้เล่น: ${p.name} — ${wonderName}</strong>
      <button id="btn-close-inspector" class="btn secondary" style="flex:0 0 auto;padding:4px 10px;">ปิด</button>
    </div>
    <div class="wonder-stages">
      ${wonder.stages
        .map((s, idx) => {
          const built = idx < p.stagesBuilt;
          return `<div class="stage ${built ? "built" : ""}">
            <span>ขั้น ${idx + 1}: ${s.count} ${s.type === "same" ? "เหมือนกัน" : "ต่างกัน"} (${stageEffectBadge(s.effect)})</span>
            <span>${built ? "สร้างแล้ว • " : ""}${s.vp} คะแนน</span>
          </div>`;
        })
        .join("")}
    </div>
    <div class="tableau" style="margin-top:8px;">
      <span class="pill grey">ทรัพยากร: ${p.resources.map((r) => RESOURCE_TH[r] || r).join(", ") || "-"}</span>
      <span class="pill yellow">เหรียญ: ${p.coins}</span>
      <span class="pill green">วิทยาการ: ${p.science.join(", ") || "-"}</span>
      <span class="pill red">โล่การ์ดแดงรวม: ${p.redCards.reduce((a, c) => a + (c.shields || 0), 0)}</span>
      <span class="pill blue">คะแนนการ์ดน้ำเงิน: ${p.blueVp}</span>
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
    ? "🟢 ตาของคุณ — เลือกจั่วการ์ด!"
    : `ตาของ: ${state.players[activeId].name}`;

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
    const svgIcon = WONDER_SVG[p.wonderId] || "";
    const topHandCard = state.decks[p.seat]?.[0];
    const pod = document.createElement("div");
    pod.className = `seat-pod ${pid === activeId ? "active-turn" : ""} ${pid === myId ? "me" : ""}`;
    pod.dataset.pid = pid;

    const tilesHtml = (wonder?.stages || [])
      .map((s, idx) => {
        const built = idx < p.stagesBuilt;
        return `
          <div class="wonder-tile ${built ? "built" : ""}" title="ขั้น ${idx + 1}: ${s.count} ${s.type === "same" ? "เหมือนกัน" : "ต่างกัน"} (+${s.vp} แต้ม)">
            <span class="wonder-tile-vp">${s.vp}</span>
            <span class="wonder-tile-badge">${stageEffectBadge(s.effect)}</span>
          </div>
        `;
      })
      .join("");

    pod.innerHTML = `
      <div class="seat-top">
        <div class="seat-mini-svg">${svgIcon}</div>
        <div style="min-width:0;flex:1;">
          <div style="font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${p.name}${pid === myId ? " (คุณ)" : ""}</div>
          <div style="font-size:0.75rem;color:var(--gold);">${wonderName} • ${p.stagesBuilt}/5 ขั้น</div>
        </div>
        <div style="font-size:0.76rem;font-weight:700;">⚔️${p.militaryTokens} 🏆${p.blueVp}</div>
      </div>
      <div class="wonder-tile-track">${tilesHtml}</div>
      <div class="seat-hand-row">
        <span style="color:var(--muted);">ไพ่บนมือ:</span>
        <span class="hand-preview-chip ${topHandCard?.color || ""}">${formatCardShort(topHandCard)}</span>
      </div>
      <div class="seat-meta-row">
        <span>${state.catOwnerId === pid ? "🐈 ถือแมว" : ""}</span>
        <span>คลิกดูรายละเอียด</span>
      </div>
      <div class="tableau">
        <span class="pill grey">ทรัพยากร: ${p.resources.length}</span>
        <span class="pill yellow">เหรียญ: ${p.coins}</span>
        <span class="pill green">วิทยาการ: ${p.science.length}</span>
        <span class="pill red">ทหาร: ${p.redCards.length}</span>
        ${p.progressTokens
          .map((t) => {
            const th = PROGRESS_TH[t.id] || { icon: "🔬", name: t.name };
            return `<span class="progress-pill-mini">${th.icon} ${th.name}</span>`;
          })
          .join("")}
      </div>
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
