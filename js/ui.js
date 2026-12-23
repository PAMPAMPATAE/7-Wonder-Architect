import { WONDERS, RESOURCE_ICON } from "./constants.js?v=9";
import {
  WONDER_TH,
  WONDER_ABILITY_TH,
  WONDER_SVG,
  RESOURCE_TH,
  PROGRESS_TH
} from "./i18n.js?v=9";
import { getDeckIndicesForSeat, canFinalizeDraft } from "./game-engine.js?v=9";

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
  const radiusX = count <= 2 ? 430 : count <= 4 ? 510 : 560;
  const radiusY = count <= 2 ? 250 : count <= 4 ? 380 : 410;

  pods.forEach((pod, idx) => {
    const angle = Math.PI / 2 + (idx / count) * Math.PI * 2;
    const x = Math.round(Math.cos(angle) * radiusX);
    const y = Math.round(Math.sin(angle) * radiusY);
    pod.style.setProperty("--x", `${x}px`);
    pod.style.setProperty("--y", `${y}px`);
  });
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
            <span>ขั้น ${idx + 1}: ${s.count} ${s.type === "same" ? "เหมือนกัน" : "ต่างกัน"}</span>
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
  document.getElementById("conflict-tracker").textContent =
    `⚔️ ความขัดแย้ง: ${state.conflictFlipped} / ${state.conflictMax}`;
  document.getElementById("cat-owner").textContent =
    `🐈 แมว: ${state.catOwnerId ? state.players[state.catOwnerId].name : "ยังไม่มีผู้ครอบครอง"}`;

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
      const th = PROGRESS_TH[t.id];
      return `<span class="token-chip" title="${th?.desc || t.desc}">🔬 ${th?.name || t.name}</span>`;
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
    const wonderName = WONDER_TH[p.wonderId] || p.wonderName;
    const svgIcon = WONDER_SVG[p.wonderId] || "";
    const pod = document.createElement("div");
    pod.className = `seat-pod ${pid === activeId ? "active-turn" : ""} ${pid === myId ? "me" : ""}`;

    const pipsHtml = Array.from({ length: 5 }, (_, i) =>
      `<div class="seat-stage-pip ${i < p.stagesBuilt ? "built" : ""}"></div>`
    ).join("");

    pod.innerHTML = `
      <div class="seat-top">
        <div class="seat-mini-svg">${svgIcon}</div>
        <div style="min-width:0;flex:1;">
          <div style="font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${p.name}${pid === myId ? " (คุณ)" : ""}</div>
          <div style="font-size:0.75rem;color:var(--gold);">${wonderName} • ${p.stagesBuilt}/5 ขั้น</div>
        </div>
        <div style="font-size:0.78rem;font-weight:700;">⚔️${p.militaryTokens} 🏆${p.blueVp}</div>
      </div>
      <div class="seat-stages-bar">${pipsHtml}</div>
      <div class="seat-meta-row">
        <span>${state.catOwnerId === pid ? "🐈 ถือแมว" : ""}</span>
        <span>คลิกเพื่อดูรายละเอียด</span>
      </div>
      <div class="tableau">
        <span class="pill grey">ทรัพยากร: ${p.resources.length}</span>
        <span class="pill yellow">เหรียญ: ${p.coins}</span>
        <span class="pill green">วิทยาการ: ${p.science.length}</span>
        <span class="pill red">ทหาร: ${p.redCards.length}</span>
        ${p.progressTokens
          .map((t) => `<span class="pill green">🔬 ${PROGRESS_TH[t.id]?.name || t.name}</span>`)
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
      const th = PROGRESS_TH[t.id];
      const b = document.createElement("button");
      b.className = "btn primary";
      b.textContent = `${th?.name || t.name} — ${th?.desc || t.desc}`;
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
