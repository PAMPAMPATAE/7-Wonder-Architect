import { WONDERS, RESOURCE_ICON } from "./constants.js?v=24";
import {
  WONDER_TH,
  WONDER_ABILITY_TH,
  RESOURCE_TH,
  PROGRESS_TH
} from "./i18n.js?v=24";
import { getDeckIndicesForSeat, canFinalizeDraft } from "./game-engine.js?v=24";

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

// Silhouettes inspired by the 7-wonder strip (Rhodes, Halicarnassus, Giza, Ephesus, Olympia, Babylon, Alexandria)
const WONDER_SILHOUETTE_META = {
  rhodes: { color: "#dc2626", glow: "rgba(220, 38, 38, 0.35)" },
  halicarnassus: { color: "#7e22ce", glow: "rgba(126, 34, 206, 0.35)" },
  giza: { color: "#ea580c", glow: "rgba(234, 88, 12, 0.35)" },
  ephesus: { color: "#ef4444", glow: "rgba(239, 68, 68, 0.35)" },
  olympia: { color: "#eab308", glow: "rgba(234, 179, 8, 0.35)" },
  babylon: { color: "#16a34a", glow: "rgba(22, 163, 74, 0.35)" },
  alexandria: { color: "#2563eb", glow: "rgba(37, 99, 235, 0.35)" }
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

function trapezoidPath(xTopL, xTopR, xBotL, xBotR, yTop, yBot) {
  return `M ${xTopL},${yTop} L ${xTopR},${yTop} L ${xBotR},${yBot} L ${xBotL},${yBot} Z`;
}

function getWonderSlots(wonderId) {
  switch (wonderId) {
    case "giza":
      return [
        { d: trapezoidPath(46, 214, 24, 236, 168, 200), cx: 130, cy: 188, condX: 40, condY: 188, badgeX: 204, badgeY: 188, stacked: false },
        { d: trapezoidPath(68, 192, 48, 212, 134, 165), cx: 130, cy: 154, condX: 61, condY: 154, badgeX: 185, badgeY: 154, stacked: false },
        { d: trapezoidPath(89, 171, 70, 190, 100, 131), cx: 130, cy: 120, condX: 82, condY: 120, badgeX: 164, badgeY: 120, stacked: false },
        { d: trapezoidPath(110, 150, 91, 169, 68, 97),  cx: 130, cy: 84,  stacked: true, topY: 79, botY: 93 },
        { d: `M 130,10 L 166,65 L 94,65 Z`,            cx: 130, cy: 48,  stacked: true, topY: 42, botY: 59 }
      ];
    case "ephesus":
      return [
        { d: trapezoidPath(18, 242, 14, 246, 166, 198), cx: 130, cy: 186, condX: 28, condY: 186, badgeX: 218, badgeY: 186, stacked: false },
        { d: trapezoidPath(26, 234, 22, 238, 134, 163), cx: 130, cy: 153, condX: 36, condY: 153, badgeX: 210, badgeY: 153, stacked: false },
        { d: trapezoidPath(34, 226, 30, 230, 102, 131), cx: 130, cy: 121, condX: 44, condY: 121, badgeX: 202, badgeY: 121, stacked: false },
        { d: trapezoidPath(42, 218, 38, 222, 70, 99),   cx: 130, cy: 89,  condX: 52, condY: 89,  badgeX: 194, badgeY: 89,  stacked: false },
        { d: `M 130,10 L 244,67 L 16,67 Z`,            cx: 130, cy: 52,  stacked: true, topY: 43, botY: 61 }
      ];
    case "alexandria":
      return [
        { d: trapezoidPath(62, 198, 54, 206, 166, 200), cx: 130, cy: 187, condX: 70, condY: 187, badgeX: 174, badgeY: 187, stacked: false },
        { d: trapezoidPath(72, 188, 65, 195, 134, 163), cx: 130, cy: 153, condX: 79, condY: 153, badgeX: 166, badgeY: 153, stacked: false },
        { d: trapezoidPath(82, 178, 76, 184, 102, 131), cx: 130, cy: 121, stacked: true, topY: 114, botY: 127 },
        { d: trapezoidPath(94, 166, 88, 172, 70, 99),   cx: 130, cy: 89,  stacked: true, topY: 82,  botY: 95 },
        { d: `M 130,12 L 164,67 L 96,67 Z`,            cx: 130, cy: 51,  stacked: true, topY: 44,  botY: 60 }
      ];
    case "babylon":
      return [
        { d: trapezoidPath(18, 242, 14, 246, 168, 200), cx: 130, cy: 188, condX: 28, condY: 188, badgeX: 218, badgeY: 188, stacked: false },
        { d: trapezoidPath(38, 222, 34, 226, 136, 165), cx: 130, cy: 155, condX: 48, condY: 155, badgeX: 198, badgeY: 155, stacked: false },
        { d: trapezoidPath(58, 202, 54, 206, 104, 133), cx: 130, cy: 123, condX: 68, condY: 123, badgeX: 178, badgeY: 123, stacked: false },
        { d: trapezoidPath(78, 182, 74, 186, 72, 101),   cx: 130, cy: 91,  stacked: true, topY: 84,  botY: 97 },
        { d: `M 130,14 L 178,69 L 82,69 Z`,            cx: 130, cy: 53,  stacked: true, topY: 46,  botY: 62 }
      ];
    case "rhodes":
      return [
        { d: trapezoidPath(18, 114, 14, 118, 152, 200), cx: 66,  cy: 180, stacked: true, topY: 168, botY: 186 },
        { d: trapezoidPath(142, 242, 146, 238, 152, 200), cx: 194, cy: 180, stacked: true, topY: 168, botY: 186 },
        { d: trapezoidPath(44, 216, 62, 198, 112, 149), cx: 130, cy: 135, condX: 64, condY: 135, badgeX: 180, badgeY: 135, stacked: false },
        { d: trapezoidPath(72, 188, 86, 174, 76, 109),  cx: 130, cy: 97,  stacked: true, topY: 89,  botY: 104 },
        { d: `M 130,10 L 184,73 L 76,73 Z`,            cx: 130, cy: 54,  stacked: true, topY: 46,  botY: 64 }
      ];
    case "olympia":
      return [
        { d: trapezoidPath(22, 238, 18, 242, 166, 198), cx: 130, cy: 186, condX: 32, condY: 186, badgeX: 214, badgeY: 186, stacked: false },
        { d: trapezoidPath(34, 226, 30, 230, 134, 163), cx: 130, cy: 153, condX: 44, condY: 153, badgeX: 202, badgeY: 153, stacked: false },
        { d: trapezoidPath(46, 214, 42, 218, 102, 131), cx: 130, cy: 121, condX: 56, condY: 121, badgeX: 190, badgeY: 121, stacked: false },
        { d: trapezoidPath(58, 202, 54, 206, 70, 99),   cx: 130, cy: 89,  condX: 68, condY: 89,  badgeX: 178, badgeY: 89,  stacked: false },
        { d: `M 130,10 L 214,67 L 46,67 Z`,            cx: 130, cy: 52,  stacked: true, topY: 43,  botY: 61 }
      ];
    case "halicarnassus":
    default:
      return [
        { d: trapezoidPath(20, 240, 16, 244, 166, 198), cx: 130, cy: 186, condX: 30, condY: 186, badgeX: 216, badgeY: 186, stacked: false },
        { d: trapezoidPath(34, 226, 30, 230, 134, 163), cx: 130, cy: 153, condX: 44, condY: 153, badgeX: 202, badgeY: 153, stacked: false },
        { d: trapezoidPath(50, 210, 46, 214, 102, 131), cx: 130, cy: 121, condX: 60, condY: 121, badgeX: 186, badgeY: 121, stacked: false },
        { d: trapezoidPath(66, 194, 62, 198, 70, 99),   cx: 130, cy: 89,  stacked: true, topY: 82,  botY: 95 },
        { d: `M 130,10 L 200,67 L 60,67 Z`,            cx: 130, cy: 52,  stacked: true, topY: 43,  botY: 61 }
      ];
  }
}

function renderWonderMonumentSvg(wonder, player) {
  const slots = getWonderSlots(wonder?.id);
  const stages = wonder?.stages || [];
  const meta = WONDER_SILHOUETTE_META[wonder?.id] || { color: "#eab308", glow: "rgba(234, 179, 8, 0.2)" };

  const slotMarkup = stages
    .map((s, idx) => {
      const slot = slots[idx] || slots[slots.length - 1];
      const built = idx < player.stagesBuilt;
      const cond = stageConditionSign(s);
      const badge = stageEffectBadge(s.effect);
      const fill = built ? "#eab308" : "rgba(28, 25, 23, 0.84)";
      const stroke = built ? "#fef08a" : "#d6d3d1";
      const dash = built ? "" : `stroke-dasharray="5 3"`;

      const labels = slot.stacked
        ? `
          <text x="${slot.cx}" y="${slot.topY}" text-anchor="middle" class="slot-cond">${cond}</text>
          <text x="${slot.cx}" y="${slot.botY}" text-anchor="middle" class="slot-vp">${s.vp} ${badge}</text>
        `
        : `
          <text x="${slot.condX}" y="${slot.condY}" class="slot-cond">${cond}</text>
          <text x="${slot.cx}" y="${slot.cy}" text-anchor="middle" class="slot-vp">${s.vp}</text>
          <text x="${slot.badgeX}" y="${slot.badgeY}" class="slot-badge">${badge}</text>
        `;

      return `
        <g class="wonder-slot-shape ${built ? "built" : ""}">
          <path d="${slot.d}" fill="${fill}" stroke="${stroke}" stroke-width="2" ${dash} />
          ${labels}
        </g>
      `;
    })
    .join("");

  return `
    <div class="wonder-monument-frame">
      <div class="wonder-graffiti-bg">${wonder?.id || ""}</div>
      <svg viewBox="0 0 260 212" class="wonder-monument-svg" aria-label="${WONDER_TH[wonder?.id] || wonder?.name}">
        <g opacity="0.24" style="color:${meta.color};filter:drop-shadow(0 0 6px ${meta.glow});">
          ${renderWonderSilhouettePaths(wonder?.id, "currentColor")}
        </g>
        <line x1="130" y1="8" x2="130" y2="204" stroke="#57534e" stroke-width="1.2" stroke-dasharray="3 4" opacity="0.35" />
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
  const radiusX = count <= 2 ? 460 : count <= 4 ? 545 : 595;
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
