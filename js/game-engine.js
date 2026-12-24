import {
  WONDERS,
  PROGRESS_TOKENS,
  CONFLICT_TOKENS_BY_PLAYERS,
  shuffle,
  dealGameDecks
} from "./constants.js?v=23";
import { WONDER_TH } from "./i18n.js?v=23";

export function createInitialDraftState(playerOrder, playerNames) {
  const picks = {};
  playerOrder.forEach((id) => {
    picks[id] = null;
  });

  return {
    phase: "draft",
    playerOrder,
    playerNames,
    availableWonderIds: WONDERS.map((w) => w.id),
    picks
  };
}

export function canFinalizeDraft(draftState) {
  if (!draftState || draftState.phase !== "draft") return false;
  return draftState.playerOrder.every((pid) => Boolean(draftState.picks?.[pid]));
}

export function createInitialGameState(playerOrder, playerNames, selectedWonderByPlayer = null) {
  const allWonders = shuffle(WONDERS);
  const usedIds = new Set();

  const chosenWonders = playerOrder.map((id, idx) => {
    const requestedId = selectedWonderByPlayer?.[id];
    const match = requestedId && !usedIds.has(requestedId)
      ? WONDERS.find((w) => w.id === requestedId)
      : null;
    const wonder = match || allWonders.find((w) => !usedIds.has(w.id)) || WONDERS[idx % WONDERS.length];
    usedIds.add(wonder.id);
    return wonder;
  });

  const progressDeck = shuffle(PROGRESS_TOKENS);
  const progressVisible = progressDeck.splice(0, 3);
  const conflictMax = CONFLICT_TOKENS_BY_PLAYERS[playerOrder.length] || 3;

  const { decks, centerDeck } = dealGameDecks(playerOrder.length, 25);
  const players = {};

  playerOrder.forEach((id, idx) => {
    const wonder = chosenWonders[idx];
    players[id] = {
      id,
      name: playerNames[id],
      seat: idx,
      wonderId: wonder.id,
      wonderName: wonder.name,
      stagesBuilt: 0,
      resources: [],
      coins: 0,
      science: [],
      blueVp: 0,
      catCards: 0,
      redCards: [],
      militaryTokens: 0,
      progressTokens: []
    };
  });

  return {
    phase: "playing",
    playerOrder,
    players,
    decks,
    centerDeck,
    discardPile: [],
    progressDeck,
    progressVisible,
    conflictFlipped: 0,
    conflictMax,
    turnIndex: 0,
    catOwnerId: null,
    pendingProgressPickerId: null,
    winnerIds: [],
    finalScores: null,
    log: ["เริ่มเกมแล้ว! เลือกการ์ดจากกองซ้าย กองกลาง หรือกองขวา"]
  };
}

export function getDeckIndicesForSeat(seat, playerCount) {
  return {
    left: seat,
    right: (seat - 1 + playerCount) % playerCount
  };
}

function getTokenId(t) {
  return typeof t === "string" ? t : t?.id;
}

export function canBuildStage(player, stage) {
  const tokens = player.progressTokens || [];
  const hasEngineering = tokens.some((t) => getTokenId(t) === "engineering");
  const hasEconomy = tokens.some((t) => getTokenId(t) === "economy");
  const coinPower = (player.coins || 0) * (hasEconomy ? 2 : 1);
  const resources = player.resources || [];

  if (hasEngineering) {
    return resources.length + coinPower >= stage.count;
  }

  const counts = {};
  for (const r of resources) counts[r] = (counts[r] || 0) + 1;

  if (stage.type === "same") {
    const maxSame = Object.values(counts).reduce((m, v) => Math.max(m, v), 0);
    return maxSame + coinPower >= stage.count;
  }
  const distinct = Object.keys(counts).length;
  return distinct + coinPower >= stage.count;
}

function consumeResourcesForStage(player, stage, discardPile) {
  const needed = stage.count;
  const spent = [];

  if (stage.type === "same") {
    const counts = {};
    player.resources.forEach((r) => (counts[r] = (counts[r] || 0) + 1));
    const bestRes = Object.entries(counts).sort((a, b) => b[1] - a[1])[0]?.[0];
    if (bestRes) {
      while (spent.length < needed && player.resources.includes(bestRes)) {
        const idx = player.resources.indexOf(bestRes);
        const removed = player.resources.splice(idx, 1)[0];
        spent.push(removed);
        discardPile.push({ color: "grey", resource: removed });
      }
    }
  } else {
    const seen = new Set();
    for (let i = player.resources.length - 1; i >= 0 && spent.length < needed; i--) {
      const r = player.resources[i];
      if (!seen.has(r)) {
        seen.add(r);
        spent.push(player.resources.splice(i, 1)[0]);
        discardPile.push({ color: "grey", resource: r });
      }
    }
  }

  while (spent.length < needed && player.coins > 0) {
    player.coins -= 1;
    spent.push("coin");
    discardPile.push({ color: "yellow", resource: "coin" });
  }
}

function checkScienceSet(player) {
  const counts = {};
  (player.science || []).forEach((s) => (counts[s] = (counts[s] || 0) + 1));
  const pair = Object.entries(counts).find(([, c]) => c >= 2);
  if (pair) {
    for (let i = 0; i < 2; i++) player.science.splice(player.science.indexOf(pair[0]), 1);
    return true;
  }
  const unique = Object.keys(counts);
  if (unique.length >= 3) {
    unique.slice(0, 3).forEach((s) => player.science.splice(player.science.indexOf(s), 1));
    return true;
  }
  return false;
}

function totalShields(player) {
  const wonder = WONDERS.find((w) => w.id === player.wonderId);
  let shields = (player.redCards || []).reduce((sum, c) => sum + (c.shields || 0), 0);
  if ((player.progressTokens || []).some((t) => getTokenId(t) === "tactics")) shields += 2;
  for (let i = 0; i < player.stagesBuilt; i++) {
    if (wonder?.stages?.[i]?.effect === "shield") shields += 1;
  }
  return shields;
}

function resolveBattle(state) {
  const n = state.playerOrder.length;
  const logs = ["⚔️ สรุปผลการรบ!"];

  state.playerOrder.forEach((pid, i) => {
    const p = state.players[pid];
    const s = totalShields(p);

    if (n === 2) {
      const opp = state.players[state.playerOrder[1 - i]];
      const os = totalShields(opp);
      if (s > os) {
        const gain = (s >= os * 2 || (os === 0 && s >= 2)) ? 2 : 1;
        p.militaryTokens += gain;
        logs.push(`${p.name} ชนะ ได้โทเคนทหาร ${gain} อัน (${s} vs ${os})`);
      }
    } else {
      const left = state.players[state.playerOrder[(i + 1) % n]];
      const right = state.players[state.playerOrder[(i - 1 + n) % n]];
      let gain = 0;
      if (s > totalShields(left)) gain++;
      if (s > totalShields(right)) gain++;
      if (gain > 0) {
        p.militaryTokens += gain;
        logs.push(`${p.name} ชนะ ได้โทเคนทหาร ${gain} อัน`);
      }
    }
  });

  state.playerOrder.forEach((pid) => {
    const kept = [];
    (state.players[pid].redCards || []).forEach((c) => {
      if ((c.horns || 0) === 0) kept.push(c);
      else state.discardPile.push(c);
    });
    state.players[pid].redCards = kept;
  });
  state.conflictFlipped = 0;
  state.log.unshift(...logs);
}

export function applyCardChoice(state, playerId, source) {
  const next = JSON.parse(JSON.stringify(state));
  next.discardPile = next.discardPile || [];
  const player = next.players[playerId];
  const n = next.playerOrder.length;
  const { left, right } = getDeckIndicesForSeat(player.seat, n);

  let card = null;
  if (source === "center" && next.centerDeck.length > 0) card = next.centerDeck.shift();
  if (source === "left" && next.decks[left].length > 0) card = next.decks[left].shift();
  if (source === "right" && next.decks[right].length > 0) card = next.decks[right].shift();
  if (!card) return next;

  const sourceLabel = source === "center" ? "กองกลาง" : source === "left" ? "กองซ้าย" : "กองขวา";
  next.log.unshift(`${player.name} จั่วการ์ด ${card.color.toUpperCase()} จาก${sourceLabel}`);

  if (card.color === "grey") player.resources.push(card.resource);
  if (card.color === "yellow") player.coins += 1;
  if (card.color === "blue") {
    player.blueVp += card.vp;
    if (card.cat) {
      player.catCards += 1;
      next.catOwnerId = playerId;
    }
  }
  if (card.color === "green") player.science.push(card.symbol);
  if (card.color === "red") {
    player.redCards.push(card);
    if (card.horns > 0) {
      next.conflictFlipped = Math.min(next.conflictMax, next.conflictFlipped + card.horns);
    }
  }

  const wonder = WONDERS.find((w) => w.id === player.wonderId);
  const wonderLabel = WONDER_TH[wonder?.id] || wonder?.name || player.wonderName;
  const nextStage = wonder?.stages?.[player.stagesBuilt];
  if (nextStage && canBuildStage(player, nextStage)) {
    consumeResourcesForStage(player, nextStage, next.discardPile);
    player.stagesBuilt += 1;
    next.log.unshift(`🏛️ ${player.name} สร้าง${wonderLabel} ขั้นที่ ${player.stagesBuilt} สำเร็จ!`);
  }

  if (checkScienceSet(player) && (next.progressVisible.length > 0 || next.progressDeck.length > 0)) {
    next.pendingProgressPickerId = playerId;
    next.log.unshift(`🔬 ${player.name} ได้รับสิทธิ์เลือกโทเคนความก้าวหน้า!`);
    return next;
  }

  return finishTurn(next);
}

export function pickProgressToken(state, playerId, tokenIndex) {
  const next = JSON.parse(JSON.stringify(state));
  const player = next.players[playerId];
  let chosen = null;

  if (tokenIndex === "deck" && next.progressDeck.length > 0) {
    chosen = next.progressDeck.shift();
  } else if (next.progressVisible[tokenIndex]) {
    chosen = next.progressVisible.splice(tokenIndex, 1)[0];
    if (next.progressDeck.length > 0) {
      next.progressVisible.push(next.progressDeck.shift());
    }
  }
  if (chosen) {
    player.progressTokens.push(chosen);
    next.log.unshift(`${player.name} เลือกโทเคนความก้าวหน้า: ${chosen.name}`);
  }
  next.pendingProgressPickerId = null;
  return finishTurn(next);
}

function finishTurn(state) {
  if (state.conflictFlipped >= state.conflictMax) {
    resolveBattle(state);
  }

  const allDecksEmpty =
    (state.centerDeck || []).length === 0 &&
    state.playerOrder.every((pid) => (state.decks[state.players[pid].seat] || []).length === 0);

  const finished = state.playerOrder.some((pid) => state.players[pid].stagesBuilt >= 5) || allDecksEmpty;
  if (finished) {
    state.phase = "gameover";
    const scores = {};
    state.playerOrder.forEach((pid) => {
      const p = state.players[pid];
      const wonder = WONDERS.find((w) => w.id === p.wonderId);
      let vp = p.blueVp + p.militaryTokens * 3 + (state.catOwnerId === pid ? 2 : 0);
      for (let i = 0; i < p.stagesBuilt; i++) vp += wonder?.stages?.[i]?.vp || 0;
      (p.progressTokens || []).forEach((t) => {
        const tid = getTokenId(t);
        if (tid === "culture") vp += 4;
        if (tid === "arts") vp += p.stagesBuilt >= 5 ? 6 : 4;
        if (tid === "politics") vp += p.catCards;
        if (tid === "strategy") vp += p.militaryTokens;
        if (tid === "education") vp += (p.progressTokens || []).length * 2;
        if (tid === "architecture") vp += p.stagesBuilt * 2;
      });
      scores[pid] = { name: p.name, vp, stages: p.stagesBuilt };
    });
    state.finalScores = scores;
    const maxVp = Math.max(...Object.values(scores).map((s) => s.vp));
    state.winnerIds = Object.keys(scores).filter((id) => scores[id].vp === maxVp);
    state.log.unshift("🏁 จบเกม! สรุปคะแนนสุดท้ายแล้ว");
    return state;
  }

  state.turnIndex = (state.turnIndex + 1) % state.playerOrder.length;
  return state;
}
