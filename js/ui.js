import { WONDERS, RESOURCE_ICON } from "./constants.js?v=26";
import {
  WONDER_TH,
  WONDER_ABILITY_TH,
  RESOURCE_TH,
  PROGRESS_TH
} from "./i18n.js?v=26";
import { getDeckIndicesForSeat, canFinalizeDraft } from "./game-engine.js?v=26";

let inspectedPlayerId = null;

const PROGRESS_CATEGORIES = [
  { id: "architecture", icon: "📐", label: "สถาปัตยกรรม" },
  { id: "strategy", icon: "⚔️", label: "กลยุทธ์" },
  { id: "law", icon: "⚖️", label: "กฎหมาย" },
  { id: "economy", icon: "🪙", label: "เศรษฐกิจ" }
];

const SCIENCE_SYMBOLS = [
  { key: "compass", icon: "🧭", label: "เข็มทิศ" },
  { key: "gear", icon: "⚙️", label: "เฟือง" },
  { key: "tablet", icon: "📜", label: "ศิลา" }
];

const WONDER_SILHOUETTE_META = {
  rhodes: { color: "#dc2626", wood: "#7c5836", glow: "rgba(220, 38, 38, 0.35)" },
  halicarnassus: { color: "#7e22ce", wood: "#7c5836", glow: "rgba(126, 34, 206, 0.35)" },
  giza: { color: "#ea580c", wood: "#8a623a", glow: "rgba(234, 88, 12, 0.35)" },
  ephesus: { color: "#ef4444", wood: "#7c5836", glow: "rgba(239, 68, 68, 0.35)" },
  olympia: { color: "#eab308", wood: "#855e36", glow: "rgba(234, 179, 8, 0.35)" },
  babylon: { color: "#16a34a", wood: "#6e5235", glow: "rgba(22, 163, 74, 0.35)" },
  alexandria: { color: "#2563eb", wood: "#755537", glow: "rgba(37, 99, 235, 0.35)" }
};

function renderWonderSilhouettePaths(wonderId, fill = "currentColor") {
  switch (wonderId) {
    case "rhodes":
      return `
        <rect x="26" y="182" width="66" height="22" rx="2" fill="${fill}" />
        <rect x="168" y="182" width="66" height="22" rx="2" fill="${fill}" />
        <circle cx="130" cy="30" r="16" fill="${fill}" />
        <path d="M98,66 Q130,48 162,66 L176,104 Q166,118 152,110 L146,92 L146,136 L160,192 L136,192 L128,144 L120,192 L96,192 L112,136 L112,92 L104,112 Q88,118 82,102 Z" fill="${fill}" />
        <path d="M122,74 Q130,52 138,74 Q134,88 126,88 Z" fill="#12100e" opacity="0.7" />
      `;
    case "halicarnassus":
      return `
        <rect x="44" y="180" width="172" height="24" rx="2" fill="${fill}" />
        <polygon points="130,14 206,78 54,78" fill="${fill}" />
        <rect x="62" y="78" width="136" height="14" fill="${fill}" />
        <rect x="52" y="92" width="156" height="88" fill="${fill}" />
        <rect x="76" y="106" width="18" height="62" fill="#12100e" opacity="0.45" />
        <rect x="121" y="106" width="18" height="62" fill="#12100e" opacity="0.45" />
        <rect x="166" y="106" width="18" height="62" fill="#12100e" opacity="0.45" />
      `;
    case "giza":
      return `
        <polygon points="130,14 242,202 18,202" fill="${fill}" />
        <path d="M74,112 Q130,136 186,112" fill="none" stroke="#12100e" stroke-width="4" opacity="0.45" />
        <path d="M46,158 Q130,186 214,158" fill="none" stroke="#12100e" stroke-width="4" opacity="0.45" />
      `;
    case "ephesus":
      return `
        <rect x="30" y="184" width="200" height="20" rx="2" fill="${fill}" />
        <polygon points="130,16 238,76 22,76" fill="${fill}" />
        <polygon points="130,30 212,68 48,68" fill="none" stroke="#12100e" stroke-width="3" opacity="0.4" />
        <rect x="44" y="76" width="172" height="14" fill="${fill}" />
        <rect x="60" y="90" width="20" height="94" fill="${fill}" />
        <rect x="120" y="90" width="20" height="94" fill="${fill}" />
        <rect x="180" y="90" width="20" height="94" fill="${fill}" />
      `;
    case "olympia":
      return `
        <rect x="36" y="182" width="188" height="22" rx="2" fill="${fill}" />
        <rect x="46" y="24" width="168" height="158" rx="6" fill="${fill}" />
        <circle cx="130" cy="54" r="20" fill="#12100e" opacity="0.28" />
        <path d="M84,182 L94,104 L166,104 L176,182 Z" fill="#12100e" opacity="0.25" />
        <rect x="182" y="42" width="12" height="126" rx="4" fill="#12100e" opacity="0.35" />
        <circle cx="188" cy="36" r="14" fill="#12100e" opacity="0.35" />
      `;
    case "babylon":
      return `
        <rect x="26" y="168" width="208" height="36" rx="3" fill="${fill}" />
        <rect x="40" y="138" width="180" height="30" rx="3" fill="${fill}" />
        <rect x="54" y="108" width="152" height="30" rx="3" fill="${fill}" />
        <path d="M68,108 L68,54 Q88,36 108,54 L108,108 Z" fill="${fill}" />
        <path d="M136,108 Q168,46 206,82 L206,108 Z" fill="${fill}" />
      `;
    case "alexandria":
    default:
      return `
        <rect x="24" y="186" width="212" height="18" rx="2" fill="${fill}" />
        <polygon points="62,186 78,128 182,128 198,186" fill="${fill}" />
        <rect x="92" y="114" width="76" height="14" fill="${fill}" />
        <polygon points="96,114 106,68 154,68 164,114" fill="${fill}" />
        <rect x="110" y="34" width="40" height="34" rx="4" fill="${fill}" />
        <rect x="118" y="42" width="8" height="18" fill="#12100e" opacity="0.5" />
        <rect x="134" y="42" width="8" height="18" fill="#12100e" opacity="0.5" />
        <polygon points="130,10 156,34 104,34" fill="${fill}" />
      `;
  }
}

function renderScaffoldingFrame(wonderId, woodColor) {
  // Temple/scaffolding silhouette inspired by the reference board
  const baseBeam = `<rect x="16" y="172" width="228" height="28" rx="4" fill="${woodColor}" stroke="#d6d3d1" stroke-width="1.2" opacity="0.88" />`;
  const roofPediment = `<polygon points="130,12 246,72 14,72" fill="${woodColor}" stroke="#e7e5e4" stroke-width="1.4" opacity="0.9" />`;

  switch (wonderId) {
    case "ephesus":
      return `
        <g class="wonder-scaffolding">
          ${roofPediment}
          <rect x="34" y="72" width="24" height="102" fill="${woodColor}" opacity="0.72" />
          <rect x="118" y="72" width="24" height="102" fill="${woodColor}" opacity="0.72" />
          <rect x="202" y="72" width="24" height="102" fill="${woodColor}" opacity="0.72" />
          ${baseBeam}
        </g>
      `;
    case "giza":
      return `
        <g class="wonder-scaffolding">
          <polygon points="130,10 246,202 14,202" fill="${woodColor}" stroke="#e7e5e4" stroke-width="1.4" opacity="0.78" />
          <line x1="48" y1="154" x2="212" y2="154" stroke="#f5f5f4" stroke-width="2" opacity="0.35" />
          <line x1="80" y1="104" x2="180" y2="104" stroke="#f5f5f4" stroke-width="2" opacity="0.35" />
        </g>
      `;
    case "babylon":
      return `
        <g class="wonder-scaffolding">
          <rect x="22" y="154" width="216" height="46" rx="4" fill="${woodColor}" opacity="0.82" />
          <rect x="42" y="114" width="176" height="40" rx="4" fill="${woodColor}" opacity="0.78" />
          <rect x="64" y="74" width="132" height="40" rx="4" fill="${woodColor}" opacity="0.74" />
          <polygon points="130,16 196,74 64,74" fill="${woodColor}" opacity="0.86" />
        </g>
      `;
    case "alexandria":
      return `
        <g class="wonder-scaffolding">
          <polygon points="130,8 164,64 96,64" fill="${woodColor}" opacity="0.9" />
          <rect x="92" y="64" width="76" height="54" fill="${woodColor}" opacity="0.78" />
          <polygon points="66,118 194,118 218,176 42,176" fill="${woodColor}" opacity="0.8" />
          ${baseBeam}
        </g>
      `;
    case "rhodes":
      return `
        <g class="wonder-scaffolding">
          <rect x="24" y="144" width="66" height="56" rx="4" fill="${woodColor}" opacity="0.85" />
          <rect x="170" y="144" width="66" height="56" rx="4" fill="${woodColor}" opacity="0.85" />
          <polygon points="130,12 186,74 74,74" fill="${woodColor}" opacity="0.82" />
          <rect x="108" y="74" width="44" height="100" fill="${woodColor}" opacity="0.7" />
        </g>
      `;
    case "olympia":
      return `
        <g class="wonder-scaffolding">
          ${roofPediment}
          <rect x="38" y="72" width="184" height="104" rx="6" fill="${woodColor}" opacity="0.72" />
          <rect x="52" y="88" width="22" height="86" fill="#1c1917" opacity="0.45" />
          <rect x="186" y="88" width="22" height="86" fill="#1c1917" opacity="0.45" />
          ${baseBeam}
        </g>
      `;
    case "halicarnassus":
    default:
      return `
        <g class="wonder-scaffolding">
          <polygon points="130,12 214,74 46,74" fill="${woodColor}" opacity="0.86" />
          <rect x="54" y="74" width="152" height="102" fill="${woodColor}" opacity="0.75" />
          ${baseBeam}
        </g>
      `;
  }
}

export function renderWonderDraftSvg(wonderId) {
  const meta = WONDER_SILHOUETTE_META[wonderId] || { color: "#eab308", glow: "rgba(234, 179, 8, 0.25)" };
  return `
    <svg viewBox="0 0 260 212" class="wonder-svg" style="color:${meta.color};filter:drop-shadow(0 4px 10px ${meta.glow});" aria-hidden="true">
      ${renderWonderSilhouettePaths(wonderId, "currentColor")}
    </svg>
  `;
}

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

function getMonumentTiles(wonderId) {
  // 5 blackboard/tile slots matching the temple-scaffolding layout:
  // [colLeft, colMid, colRight, baseStage, topPedimentStage]
  switch (wonderId) {
    case "giza":
      return [
        { x: 46, y: 146, w: 46, h: 42 },
        { x: 107, y: 146, w: 46, h: 42 },
        { x: 168, y: 146, w: 46, h: 42 },
        { x: 84, y: 98, w: 92, h: 38 },
        { x: 102, y: 42, w: 56, h: 44 }
      ];
    case "rhodes":
      return [
        { x: 34, y: 152, w: 54, h: 42 },
        { x: 103, y: 122, w: 54, h: 44 },
        { x: 172, y: 152, w: 54, h: 42 },
        { x: 96, y: 170, w: 68, h: 32 },
        { x: 100, y: 26, w: 60, h: 44 }
      ];
    default:
      return [
        { x: 34, y: 94, w: 54, h: 62 },
        { x: 103, y: 94, w: 54, h: 62 },
        { x: 172, y: 94, w: 54, h: 62 },
        { x: 94, y: 164, w: 72, h: 36 },
        { x: 98, y: 26, w: 64, h: 44 }
      ];
  }
}

function renderWonderMonumentSvg(wonder, player) {
  const tiles = getMonumentTiles(wonder?.id);
  const stages = wonder?.stages || [];
  const meta = WONDER_SILHOUETTE_META[wonder?.id] || {
    color: "#eab308",
    wood: "#7c5836",
    glow: "rgba(234, 179, 8, 0.25)"
  };

  const slotMarkup = stages
    .map((s, idx) => {
      const tile = tiles[idx] || tiles[tiles.length - 1];
      const built = idx < player.stagesBuilt;
      const cond = stageConditionSign(s);
      const badge = stageEffectBadge(s.effect);
      const midX = tile.x + tile.w / 2;

      const fill = built ? "#eab308" : "#18181b";
      const stroke = built ? "#fef08a" : "#d6d3d1";
      const textFill = built ? "#1c1917" : "#fafaf9";
      const subFill = built ? "#292524" : "#fde047";

      return `
        <g class="wonder-slot-shape ${built ? "built" : ""}">
          <rect x="${tile.x}" y="${tile.y}" width="${tile.w}" height="${tile.h}" rx="6" fill="${fill}" stroke="${stroke}" stroke-width="2" />
          <line x1="${tile.x + 6}" y1="${tile.y + tile.h * 0.56}" x2="${tile.x + tile.w - 6}" y2="${tile.y + tile.h * 0.56}" stroke="${stroke}" stroke-opacity="0.35" stroke-width="1" />
          <text x="${midX}" y="${tile.y + tile.h * 0.38}" text-anchor="middle" fill="${textFill}" font-size="13" font-weight="900">${cond}</text>
          <text x="${midX}" y="${tile.y + tile.h * 0.82}" text-anchor="middle" fill="${subFill}" font-size="12" font-weight="800">${s.vp} ${badge}</text>
        </g>
      `;
    })
    .join("");

  return `
    <div class="wonder-monument-frame">
      <div class="wonder-graffiti-bg">${wonder?.id || ""}</div>
      <svg viewBox="0 0 260 212" class="wonder-monument-svg" aria-label="${WONDER_TH[wonder?.id] || wonder?.name}">
        <g opacity="0.22" style="color:${meta.color};filter:drop-shadow(0 0 6px ${meta.glow});">
          ${renderWonderSilhouettePaths(wonder?.id, "currentColor")}
        </g>
        ${renderScaffoldingFrame(wonder?.id, meta.wood)}
        ${slotMarkup}
      </svg>
    </div>
  `;
}

function countResources(player) {
  const counts = { wood: 0, brick: 0, stone: 0, paper: 0, papyrus: 0, glass: 0 };
  (player.resources || []).forEach((r) => {
    const key = typeof r === "string" ? r : r?.resource || r?.type;
    if (key && Object.prototype.hasOwnProperty.call(counts, key)) {
      counts[key] += 1;
    }
  });
  return counts;
}

function countScience(player) {
  const counts = { compass: 0, gear: 0, tablet: 0 };
  (player.science || []).forEach((s) => {
    const key = String(typeof s === "string" ? s : s?.symbol || s?.type || "").toLowerCase();
    if (Object.prototype.hasOwnProperty.call(counts, key)) {
      counts[key] += 1;
    }
  });
  return counts;
}

function getOwnedProgressIds(player) {
  const set = new Set();
  (player.progressTokens || []).forEach((t) => {
    const id = typeof t === "string" ? t : t?.id;
    if (id) set.add(id);
  });
  return set;
}

function renderPlayerDeck(deckCards, sourceRole, canDrawThisDeck) {
  const topCard = deckCards?.[0];
  const count = deckCards?.length || 0;
  const cls = topCard ? topCard.color : "empty";
  const label = topCard ? formatCard(topCard, false) : "หมดกอง";
  const roleTag = sourceRole === "left" ? " (ซ้าย)" : sourceRole === "right" ? " (ขวา)" : "";

  return `
    <div class="player-deck-slot" title="กองไพ่${roleTag} (${count} ใบ)">
      <div class="player-deck-label">กองไพ่${roleTag}</div>
      <button type="button" class="player-deck-btn ${cls} ${canDrawThisDeck ? "drawable" : ""}" ${canDrawThisDeck ? "" : "disabled"}>${label}</button>
      <div class="player-deck-count">${count} ใบ</div>
    </div>
  `;
}

function renderSideDock(player) {
  const res = countResources(player);
  const sci = countScience(player);
  const soldiers = player.redCards || [];
  const ownedProgress = getOwnedProgressIds(player);
  const papyrusTotal = res.paper + res.papyrus;

  const scienceHtml = SCIENCE_SYMBOLS.map((sym) => {
    const n = sci[sym.key] || 0;
    return `
      <div class="science-chip ${n > 0 ? "" : "empty"}" title="${sym.label}: ${n}">
        <span>${sym.icon}</span>
        <span>${n}</span>
      </div>
    `;
  }).join("");

  const soldierHtml = soldiers.length
    ? soldiers
        .map((c) => `<span class="soldier-card-mini">🛡️${c.shields || 1}${"📯".repeat(c.horns || 0)}</span>`)
        .join("")
    : `<span class="dock-empty">ไม่มี</span>`;

  const progressCatsHtml = PROGRESS_CATEGORIES.map((cat) => {
    const active = ownedProgress.has(cat.id);
    const th = PROGRESS_TH[cat.id];
    const title = th ? `${th.name}: ${th.desc}` : cat.label;
    return `
      <div class="progress-cat-chip ${active ? "buff-active" : ""}" title="${title}">
        <span>${cat.icon}</span>
        <span>${active ? "✓" : "0"}</span>
      </div>
    `;
  }).join("");

  return `
    <aside class="seat-side-dock" aria-label="ทรัพยากร วิทยาการ การ์ดทหาร และความก้าวหน้าของ ${player.name}">
      <div class="dock-section-title">ทรัพยากร</div>
      <div class="material-grid">
        <div class="material-chip" title="ไม้"><span>🪵</span><span>${res.wood}</span></div>
        <div class="material-chip" title="อิฐ"><span>🧱</span><span>${res.brick}</span></div>
        <div class="material-chip" title="หิน"><span>🪨</span><span>${res.stone}</span></div>
        <div class="material-chip" title="ปาปิรุส: ${papyrusTotal} • แก้ว: ${res.glass}"><span>📜</span><span>${papyrusTotal + res.glass}</span></div>
        <div class="material-chip coin" style="grid-column: span 2;" title="เหรียญ"><span>🪙</span><span>${player.coins}</span></div>
      </div>

      <div class="dock-section-title">วิทยาการ (${(player.science || []).length})</div>
      <div class="science-grid">${scienceHtml}</div>

      <div class="dock-section-title">การ์ดทหาร ${soldiers.length ? `(${soldiers.length})` : ""}</div>
      <div class="soldier-strip">${soldierHtml}</div>

      <div class="dock-section-title">ความก้าวหน้า (${ownedProgress.size}/4)</div>
      <div class="progress-category-grid">${progressCatsHtml}</div>
    </aside>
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
    const svgIcon = renderWonderDraftSvg(wonder.id);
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
  const clusters = Array.from(gridEl.querySelectorAll(".seat-cluster"));
  const radiusX = count <= 2 ? 430 : count <= 4 ? 500 : 550;
  const radiusY = count <= 2 ? 260 : count <= 4 ? 405 : 435;

  clusters.forEach((cluster, idx) => {
    const angle = Math.PI / 2 + (idx / count) * Math.PI * 2;
    const x = Math.round(Math.cos(angle) * radiusX);
    const y = Math.round(Math.sin(angle) * radiusY);
    cluster.style.setProperty("--x", `${x}px`);
    cluster.style.setProperty("--y", `${y}px`);
    cluster.classList.toggle("dock-outside-left", x < -40);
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

  const cluster = gridEl?.querySelector(`.seat-cluster[data-pid="${ownerId}"]`);
  if (!cluster || window.innerWidth <= 1120) {
    token.style.left = "50%";
    token.style.top = "calc(50% - 175px)";
    return;
  }

  const stageRect = stage.getBoundingClientRect();
  const rect = cluster.getBoundingClientRect();
  const targetX = rect.right - stage.scrollLeft - stageRect.left - 14;
  const targetY = rect.top - stage.scrollTop - stageRect.top + 14;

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

  const centerCard = state.centerDeck?.[0];
  const canPeekCenter = state.catOwnerId === myId;
  const centerBtn = document.getElementById("btn-draw-center");
  centerBtn.className = "card-btn " + (canPeekCenter ? (centerCard?.color || "card-back") : "card-back");
  centerBtn.innerHTML = formatCard(centerCard, !canPeekCenter);
  centerBtn.disabled = !isMyTurn || !centerCard;
  centerBtn.onclick = () => handlers.onDraw("center");

  const centerCountEl = document.getElementById("center-deck-count");
  if (centerCountEl) {
    const remaining = state.centerDeck?.length || 0;
    centerCountEl.textContent = canPeekCenter ? `${remaining} ใบ • ดูได้` : `${remaining} ใบ`;
  }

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
    const deckCards = state.decks[p.seat] || [];
    const isMe = pid === myId;

    const sourceRole = p.seat === left ? "left" : p.seat === right ? "right" : null;
    const canDrawThisDeck = isMyTurn && Boolean(sourceRole) && deckCards.length > 0;

    const buffBadgesHtml = (p.progressTokens || [])
      .map((t) => {
        const id = typeof t === "string" ? t : t?.id;
        const th = PROGRESS_TH[id] || { icon: "🔬", name: t?.name || id };
        return `<span class="buff-badge" title="${th.name}">${th.icon}</span>`;
      })
      .join("");

    const cluster = document.createElement("div");
    cluster.className = `seat-cluster ${pid === activeId ? "active-turn" : ""} ${isMe ? "me" : ""}`;
    cluster.dataset.pid = pid;

    cluster.innerHTML = `
      <div class="seat-pod">
        <div class="seat-header">
          <div style="min-width:0;">
            <div class="seat-name">${p.name}${isMe ? " ★" : ""}</div>
            <div class="seat-wonder-tag">${wonderName} • ${p.stagesBuilt}/5</div>
          </div>
          <div class="seat-scores">
            <span>⚔️${p.militaryTokens} 🏆${p.blueVp}</span>
            ${buffBadgesHtml ? `<div class="progress-buff-strip">${buffBadgesHtml}</div>` : ""}
          </div>
        </div>
        <div class="seat-board-body">
          ${renderPlayerDeck(deckCards, sourceRole, canDrawThisDeck)}
          ${renderWonderMonumentSvg(wonder, p)}
        </div>
      </div>
      ${renderSideDock(p)}
    `;

    const deckBtn = cluster.querySelector(".player-deck-btn");
    if (deckBtn && canDrawThisDeck) {
      deckBtn.onclick = () => handlers.onDraw(sourceRole);
    }

    cluster.querySelector(".seat-pod").onclick = () => {
      inspectedPlayerId = inspectedPlayerId === pid ? null : pid;
      renderPlayerInspector(state);
    };

    grid.appendChild(cluster);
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
