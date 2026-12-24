export const RESOURCES = ["wood", "stone", "brick", "papyrus", "glass"];
export const SCIENCE_SYMBOLS = ["compass", "gear", "tablet"];

export const RESOURCE_ICON = {
  wood: "🪵",
  stone: "🪨",
  brick: "🧱",
  papyrus: "📜",
  paper: "📜",
  glass: "🏺",
  coin: "🪙"
};

export const SCIENCE_ICON = {
  compass: "🧭",
  gear: "⚙️",
  tablet: "📜"
};

// Number of Conflict tokens by player count (retail rulebook)
export const CONFLICT_TOKENS_BY_PLAYERS = {
  2: 3,
  3: 3,
  4: 4,
  5: 5,
  6: 6,
  7: 6
};

// All 7 Wonders (5 stages each, built bottom-to-top)
export const WONDERS = [
  {
    id: "giza",
    name: "Giza",
    stages: [
      { id: 0, count: 2, type: "same", vp: 4, effect: null },
      { id: 1, count: 2, type: "diff", vp: 5, effect: null },
      { id: 2, count: 3, type: "same", vp: 6, effect: null },
      { id: 3, count: 3, type: "diff", vp: 7, effect: null },
      { id: 4, count: 4, type: "same", vp: 8, effect: null }
    ]
  },
  {
    id: "rhodes",
    name: "Rhodes",
    stages: [
      { id: 0, count: 2, type: "same", vp: 4, effect: null },
      { id: 1, count: 2, type: "diff", vp: 4, effect: "shield" },
      { id: 2, count: 3, type: "same", vp: 5, effect: null },
      { id: 3, count: 3, type: "diff", vp: 6, effect: "shield" },
      { id: 4, count: 4, type: "same", vp: 7, effect: null }
    ]
  },
  {
    id: "alexandria",
    name: "Alexandria",
    stages: [
      { id: 0, count: 2, type: "same", vp: 4, effect: null },
      { id: 1, count: 2, type: "diff", vp: 3, effect: "any_deck" },
      { id: 2, count: 3, type: "same", vp: 5, effect: null },
      { id: 3, count: 3, type: "diff", vp: 6, effect: "any_deck" },
      { id: 4, count: 4, type: "same", vp: 7, effect: null }
    ]
  },
  {
    id: 4 - 1,
    name: "Ephesus",
    stages: [
      { id: 0, count: 2, type: "same", vp: 3, effect: null },
      { id: 1, count: 2, type: "diff", vp: 3, effect: "center_top" },
      { id: 2, count: 3, type: "same", vp: 4, effect: "center_top" },
      { id: 3, count: 3, type: "diff", vp: 5, effect: "center_top" },
      { id: 4, count: 4, type: "same", vp: 7, effect: null }
    ]
  },
  {
    id: "babylon",
    name: "Babylon",
    stages: [
      { id: 0, count: 2, type: "same", vp: 3, effect: null },
      { id: 1, count: 2, type: "diff", vp: 3, effect: "progress" },
      { id: 2, count: 3, type: "same", vp: 5, effect: null },
      { id: 3, count: 3, type: "diff", vp: 5, effect: "progress" },
      { id: 4, count: 4, type: "same", vp: 7, effect: null }
    ]
  },
  {
    id: "olympia",
    name: "Olympia",
    stages: [
      { id: 0, count: 2, type: "same", vp: 3, effect: null },
      { id: 1, count: 2, type: "diff", vp: 3, effect: "neighbors_top" },
      { id: 2, count: 3, type: "same", vp: 5, effect: null },
      { id: 3, count: 3, type: "diff", vp: 5, effect: "neighbors_top" },
      { id: 4, count: 4, type: "same", vp: 7, effect: null }
    ]
  },
  {
    id: "halicarnassus",
    name: "Halicarnassus",
    stages: [
      { id: 0, count: 2, type: "same", vp: 3, effect: null },
      { id: 1, count: 2, type: "diff", vp: 3, effect: "pick_from_5" },
      { id: 2, count: 3, type: "same", vp: 5, effect: null },
      { id: 3, count: 3, type: "diff", vp: 6, effect: "pick_from_5" },
      { id: 4, count: 4, type: "same", vp: 7, effect: null }
    ]
  }
].map((w, i) => (i === 3 ? { ...w, id: "ephesus" } : w));

export const PROGRESS_TOKENS = [
  { id: "urbanism", name: "Urbanism", desc: "Free bonus card when drawing Grey/Yellow" },
  { id: "arts", name: "Arts", desc: "+4 VP if Wonder unfinished, +6 if finished" },
  { id: "engineering", name: "Engineering", desc: "Ignore identical/different resource rules" },
  { id: "tactics", name: "Tactics", desc: "+2 Shields in battles" },
  { id: "politics", name: "Politics", desc: "+1 VP per Cat symbol on Blue cards" },
  { id: "strategy", name: "Strategy", desc: "+1 VP per Military Victory token" },
  { id: "education", name: "Education", desc: "+2 VP per Progress token" },
  { id: "culture", name: "Culture", desc: "+4 VP at end of game" },
  { id: "economy", name: "Economy", desc: "Yellow Coin cards count as 2 wild resources" },
  { id: "law", name: "Law", desc: "Counts as 1 extra Science symbol" },
  { id: "architecture", name: "Architecture", desc: "+2 VP per constructed Wonder stage" }
];

export function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Balanced pool scaled by player count (no synthetic grey-padding tail)
export function buildSharedPool(playerCount) {
  const n = Math.min(7, Math.max(2, playerCount));
  const pool = [];

  // Grey resources: balanced across all 5 types
  const greyPerType = Math.max(4, n * 2);
  RESOURCES.forEach((res) => {
    for (let i = 0; i < greyPerType; i++) {
      pool.push({ color: "grey", resource: res });
    }
  });

  // Yellow wild coins
  const yellowCount = n * 4;
  for (let i = 0; i < yellowCount; i++) {
    pool.push({ color: "yellow", resource: "coin" });
  }

  // Green science symbols
  const greenPerSymbol = Math.max(3, Math.ceil(n * 1.5));
  SCIENCE_SYMBOLS.forEach((sym) => {
    for (let i = 0; i < greenPerSymbol; i++) {
      pool.push({ color: "green", symbol: sym });
    }
  });

  // Blue VP cards (with and without Cat pawn)
  const blueSets = Math.max(2, n);
  for (let i = 0; i < blueSets; i++) {
    pool.push({ color: "blue", vp: 3, cat: false });
    pool.push({ color: "blue", vp: 2, cat: true });
    pool.push({ color: "blue", vp: 2, cat: true });
  }

  // Red military cards (0, 1, and 2 horns)
  const redSets = Math.max(2, n);
  for (let i = 0; i < redSets; i++) {
    pool.push({ color: "red", shields: 1, horns: 0 });
    pool.push({ color: "red", shields: 1, horns: 1 });
    pool.push({ color: "red", shields: 1, horns: 2 });
  }

  return shuffle(pool);
}

export function dealGameDecks(playerCount, perPlayerCount = 25, centerCount = 36) {
  const n = Math.min(7, Math.max(2, playerCount));
  const needed = n * perPlayerCount + centerCount;
  const pool = [];

  while (pool.length < needed) {
    pool.push(...buildSharedPool(n));
  }

  const shuffled = shuffle(pool).slice(0, needed);
  const decks = {};

  for (let seat = 0; seat < n; seat++) {
    decks[seat] = shuffled.splice(0, perPlayerCount);
  }

  return {
    decks,
    centerDeck: shuffled.splice(0, centerCount)
  };
}
