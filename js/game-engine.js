import {
  WONDERS,
  PROGRESS_TOKENS,
  CONFLICT_TOKENS_BY_PLAYERS,
  shuffle,
  buildDeck
} from "./constants.js";

export function createInitialGameState(playerOrder, playerNames) {
  const wonders = shuffle(WONDERS).slice(0, playerOrder.length);
  const progressDeck = shuffle(PROGRESS_TOKENS);
  const progressVisible = progressDeck.splice(0, 3);
  const conflictMax = CONFLICT_TOKENS_BY_PLAYERS[playerOrder.length] || 3;

  const players = {};
  const decks = {}; // decks[i] sits between player i and player (i+1)%n

  playerOrder.forEach((id, idx) => {
    decks[idx] = buildDeck(25);
    players[id] = {
      id,
      name: playerNames[id],
      seat: idx,
      wonderId: wonders[idx].id,
      wonderName: wonders[idx].name,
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
    centerDeck: buildDeck(36),
    progressDeck,
    progressVisible,
    conflictFlipped: 0,
    conflictMax,
    turnIndex: 0,
    catOwnerId: null,
    pendingProgressPickerId: null,
    winnerIds: [],
    finalScores: null,
    log: ["Game started! Choose a card from Left, Center, or Right deck."]
  };
}

export function getDeckIndicesForSeat(seat, playerCount) {
  return {
    left: seat,
    right: (seat - 1 + playerCount) % playerCount
  };
}

export function canBuildStage(player, stage) {
  const hasEngineering = player.progressTokens.some((t) => t.id === "engineering");
  const hasEconomy = player.progressTokens.some((t) => t.id === "economy");
  const coinPower = player.coins * (hasEconomy ? 2 : 1);

  if (hasEngineering) {
    return player.resources.length + coinPower >= stage.count;
  }

  const counts = {};
  for (const r of player.resources) counts[r] = (counts[r] || 0) + 1;

  if (stage.type === "same") {
    const maxSame = Object.values(counts).reduce((m, v) => Math.max(m, v), 0);
    return maxSame + coinPower >= stage.count;
  } else {
    const distinct = Object.keys(counts).length;
    return distinct + coinPower >= stage.count;
  }
}

function consumeResourcesForStage(player, stage) {
  const needed = stage.count;
  const spent = [];

  if (stage.type === "same") {
    const counts = {};
    player.resources.forEach((r) => (counts[r] = (counts[r] || 0) + 1));
    const bestRes = Object.entries(counts).sort((a, b) => b[1] - a[1])[0]?.[0];
    if (bestRes) {
      while (spent.length < needed && player.resources.includes(bestRes)) {
        const idx = player.resources.indexOf(bestRes);
        spent.push(player.resources.splice(idx, 1)[0]);
      }
    }
  } else {
    const seen = new Set();
    for (let i = player.resources.length - 1; i >= 0 && spent.length < needed; i--) {
      const r = player.resources[i];
      if (!seen.has(r)) {
        seen.add(r);
        spent.push(player.resources.splice(i, 1)[0]);
      }
    }
  }

  while (spent.length < needed && player.coins > 0) {
    player.coins -= 1;
    spent.push("coin");
  }
}

function checkScienceSet(player) {
  const counts = {};
  player.science.forEach((s) => (counts[s] = (counts[s] || 0) + 1));
  const pair = Object.entries(counts).find(([, c]) => c >= 2);
  if (pair) {
    // Discard 2 identical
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
  let shields = player.redCards.reduce((sum, c) => sum + c.shields, 0);
  if (player.progressTokens.some((t) => t.id === "tactics")) shields += 2;
  for (let i = 0; i < player.stagesBuilt; i++) {
    if (wonder.stages[i]?.effect === "shield") shields += 1;
  }
  return shields;
}

function resolveBattle(state) {
  const n = state.playerOrder.length;
  const logs = ["⚔️ BATTLE RESOLVED!"];

  state.playerOrder.forEach((pid, i) => {
    const p = state.players[pid];
    const s = totalShields(p);

    if (n === 2) {
      const opp = state.players[state.playerOrder[1 - i]];
      const os = totalShields(opp);
      if (s > os) {
        const gain = (s >= os * 2 || (os === 0 && s >= 2)) ? 2 : 1;
        p.militaryTokens += gain;
        logs.push(`${p.name} wins ${gain} Military Token(s) (${s} vs ${os})`);
      }
    } else {
      const left = state.players[state.playerOrder[(i + 1) % n]];
      const right = state.players[state.playerOrder[(i - 1 + n) % n]];
      let gain = 0;
      if (s > totalShields(left)) gain++;
      if (s > totalShields(right)) gain++;
      if (gain > 0) {
        p.militaryTokens += gain;
        logs.push(`${p.name} wins ${gain} Military Token(s)`);
      }
    }
  });

  // Discard red cards with horns
  state.playerOrder.forEach((pid) => {
    state.players[pid].redCards = state.players[pid].redCards.filter((c) => c.horns === 0);
  });
  state.conflictFlipped = 0;
  state.log.unshift(...logs);
}

export function applyCardChoice(state, playerId, source) {
  const next = JSON.parse(JSON.stringify(state));
  const player = next.players[playerId];
  const n = next.playerOrder.length;
  const { left, right } = getDeckIndicesForSeat(player.seat, n);

  let card = null;
  if (source === "center" && next.centerDeck.length > 0) card = next.centerDeck.shift();
  if (source === "left" && next.decks[left].length > 0) card = next.decks[left].shift();
  if (source === "right" && next.decks[right].length > 0) card = next.decks[right].shift();
  if (!card) return next;

  next.log.unshift(`${player.name} drew ${card.color.toUpperCase()} card from ${source}.`);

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

  // Check Wonder Stage Construction
  const wonder = WONDERS.find((w) => w.id === player.wonderId);
  const nextStage = wonder.stages[player.stagesBuilt];
  if (nextStage && canBuildStage(player, nextStage)) {
    consumeResourcesForStage(player, nextStage);
    player.stagesBuilt += 1;
    next.log.unshift(`🏛️ ${player.name} built ${wonder.name} Stage ${player.stagesBuilt}!`);
  }

  // Check Science Progress Token
  if (checkScienceSet(player) && (next.progressVisible.length > 0 || next.progressDeck.length > 0)) {
    next.pendingProgressPickerId = playerId;
    next.log.unshift(`🔬 ${player.name} earned a Progress Token!`);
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
    next.log.unshift(`${player.name} claimed Progress Token: ${chosen.name}.`);
  }
  next.pendingProgressPickerId = null;
  return finishTurn(next);
}

function finishTurn(state) {
  if (state.conflictFlipped >= state.conflictMax) {
    resolveBattle(state);
  }

  // Check End of Game (someone built 5 stages)
  const finished = state.playerOrder.some((pid) => state.players[pid].stagesBuilt >= 5);
  if (finished) {
    state.phase = "gameover";
    const scores = {};
    state.playerOrder.forEach((pid) => {
      const p = state.players[pid];
      const wonder = WONDERS.find((w) => w.id === p.wonderId);
      let vp = p.blueVp + p.militaryTokens * 3 + (state.catOwnerId === pid ? 2 : 0);
      for (let i = 0; i < p.stagesBuilt; i++) vp += wonder.stages[i].vp;
      p.progressTokens.forEach((t) => {
        if (t.id === "culture") vp += 4;
        if (t.id === "arts") vp += p.stagesBuilt >= 5 ? 6 : 4;
        if (t.id === "politics") vp += p.catCards;
        if (t.id === "strategy") vp += p.militaryTokens;
        if (t.id === "education") vp += p.progressTokens.length * 2;
        if (t.id === "architecture") vp += p.stagesBuilt * 2;
      });
      scores[pid] = { name: p.name, vp, stages: p.stagesBuilt };
    });
    state.finalScores = scores;
    const maxVp = Math.max(...Object.values(scores).map((s) => s.vp));
    state.winnerIds = Object.keys(scores).filter((id) => scores[id].vp === maxVp);
    state.log.unshift("🏁 GAME OVER! Final scores calculated.");
    return state;
  }

  state.turnIndex = (state.turnIndex + 1) % state.playerOrder.length;
  return state;
}
