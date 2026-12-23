import {
  createRoom,
  joinRoom,
  startDraftInRoom,
  claimWonderInRoom,
  startGameInRoom,
  pushGameState,
  subscribeToRoom
} from "./network.js?v=11";
import {
  createInitialDraftState,
  createInitialGameState,
  canFinalizeDraft,
  applyCardChoice,
  pickProgressToken,
  getDeckIndicesForSeat
} from "./game-engine.js?v=11";
import { renderLobby, renderDraft, renderGame } from "./ui.js?v=11";

const BOT_NAMES = ["บอท อาร์ค", "บอท โซโล", "บอท ลูนา", "บอท ไททัน", "บอท โนวา", "บอท เร็กซ์"];

let currentRoomId = null;
let myPlayerId = null;
let latestRoom = null;
let unsubscribeRoom = null;

// Local / AI simulation state
let localDraftRoom = null;
let localState = null;
let botIds = new Set();
let botTimer = null;
let autoStartingRoomId = null;

function clearBotTimer() {
  if (botTimer) {
    clearTimeout(botTimer);
    botTimer = null;
  }
}

function setError(msg) {
  const el = document.getElementById("lobby-error");
  if (el) el.textContent = msg || "";
}

function setDraftError(msg) {
  const el = document.getElementById("draft-error");
  if (el) el.textContent = msg || "";
}

function setLobbyBusy(busy) {
  const btnCreate = document.getElementById("btn-create");
  const btnJoin = document.getElementById("btn-join");
  const btnLocal = document.getElementById("btn-local");
  if (btnCreate) btnCreate.disabled = busy;
  if (btnJoin) btnJoin.disabled = busy;
  if (btnLocal) btnLocal.disabled = busy;
}

function chooseBotCardSource(state, botId) {
  const bot = state.players[botId];
  const n = state.playerOrder.length;
  const { left, right } = getDeckIndicesForSeat(bot.seat, n);
  const candidates = [
    { source: "left", card: state.decks[left]?.[0] },
    { source: "right", card: state.decks[right]?.[0] },
    { source: "center", card: state.centerDeck?.[0] }
  ].filter((c) => Boolean(c.card));

  if (candidates.length === 0) return "center";

  const scoreCard = (card) => {
    if (card.color === "green") return 5;
    if (card.color === "grey") return 4;
    if (card.color === "blue") return 3.5 + (card.vp || 0) * 0.4;
    if (card.color === "yellow") return 3;
    if (card.color === "red") return 2.5 + (card.shields || 0) * 0.5;
    return 1;
  };

  candidates.sort((a, b) => scoreCard(b.card) - scoreCard(a.card));
  return candidates[0].source;
}

function scheduleLocalBotStep() {
  clearBotTimer();

  // Bot Wonder drafting
  if (localDraftRoom && localDraftRoom.draftState?.phase === "draft") {
    const draft = localDraftRoom.draftState;
    const unpickedBotId = draft.playerOrder.find((pid) => botIds.has(pid) && !draft.picks[pid]);
    if (unpickedBotId) {
      botTimer = setTimeout(() => {
        const taken = new Set(Object.values(localDraftRoom.draftState.picks).filter(Boolean));
        const availableIds = localDraftRoom.draftState.availableWonderIds || [
          "giza", "rhodes", "alexandria", "ephesus", "babylon", "olympia", "halicarnassus"
        ];
        const choice = availableIds.find((id) => !taken.has(id));
        if (choice) {
          localDraftRoom.draftState.picks[unpickedBotId] = choice;
        }
        if (canFinalizeDraft(localDraftRoom.draftState)) {
          localState = createInitialGameState(
            localDraftRoom.draftState.playerOrder,
            localDraftRoom.draftState.playerNames,
            localDraftRoom.draftState.picks
          );
          localDraftRoom = null;
          renderLocalGame();
        } else {
          renderLocalDraft();
        }
      }, 450);
    }
    return;
  }

  // Bot gameplay turns
  if (localState && localState.phase === "playing") {
    const pendingPicker = localState.pendingProgressPickerId;
    const activeId = pendingPicker || localState.playerOrder[localState.turnIndex];

    if (botIds.has(activeId)) {
      botTimer = setTimeout(() => {
        if (localState.pendingProgressPickerId === activeId) {
          const idx = localState.progressVisible.length > 0 ? 0 : "deck";
          localState = pickProgressToken(localState, activeId, idx);
        } else {
          const source = chooseBotCardSource(localState, activeId);
          localState = applyCardChoice(localState, activeId, source);
        }
        renderLocalGame();
      }, 550);
    }
  }
}

function renderLocalDraft() {
  renderDraft(
    localDraftRoom,
    "LOCAL + AI",
    "local_1",
    async (wonderId) => {
      setDraftError("");
      const draft = localDraftRoom.draftState;
      if (draft.picks.local_1) {
        setDraftError("คุณเลือกสิ่งมหัศจรรย์ไปแล้ว");
        return;
      }
      if (Object.values(draft.picks).includes(wonderId)) {
        setDraftError("สิ่งมหัศจรรย์นี้ถูกเลือกไปแล้ว");
        return;
      }
      draft.picks.local_1 = wonderId;
      if (canFinalizeDraft(draft)) {
        localState = createInitialGameState(draft.playerOrder, draft.playerNames, draft.picks);
        localDraftRoom = null;
        renderLocalGame();
      } else {
        renderLocalDraft();
      }
    },
    async () => {
      const draft = localDraftRoom.draftState;
      localState = createInitialGameState(draft.playerOrder, draft.playerNames, draft.picks);
      localDraftRoom = null;
      renderLocalGame();
    }
  );
  scheduleLocalBotStep();
}

function renderLocalGame() {
  const activeId = localState.playerOrder[localState.turnIndex];
  renderGame(localState, "LOCAL + AI", "local_1", {
    onDraw: async (source) => {
      if (activeId !== "local_1" || localState.pendingProgressPickerId) return;
      localState = applyCardChoice(localState, "local_1", source);
      renderLocalGame();
    },
    onPickProgress: async (idx) => {
      if (localState.pendingProgressPickerId !== "local_1") return;
      localState = pickProgressToken(localState, "local_1", idx);
      renderLocalGame();
    }
  });
  scheduleLocalBotStep();
}

function attachRoom(roomId, playerId) {
  clearBotTimer();
  if (unsubscribeRoom) {
    unsubscribeRoom();
    unsubscribeRoom = null;
  }

  currentRoomId = roomId;
  myPlayerId = playerId;
  autoStartingRoomId = null;

  unsubscribeRoom = subscribeToRoom(
    roomId,
    (room) => {
      latestRoom = room;
      if (!room) return;

      if (room.status === "draft" && room.draftState) {
        renderDraft(
          room,
          roomId,
          myPlayerId,
          async (wonderId) => {
            try {
              setDraftError("");
              await claimWonderInRoom(roomId, myPlayerId, wonderId);
            } catch (e) {
              setDraftError(e?.message || "ไม่สามารถเลือกสิ่งมหัศจรรย์ได้");
            }
          },
          async () => {
            try {
              setDraftError("");
              const draft = room.draftState;
              const initialGameState = createInitialGameState(
                draft.playerOrder,
                draft.playerNames,
                draft.picks
              );
              await startGameInRoom(roomId, initialGameState);
            } catch (e) {
              setDraftError(e?.message || "ไม่สามารถเริ่มเกมได้");
            }
          }
        );

        if (
          room.hostId === myPlayerId &&
          canFinalizeDraft(room.draftState) &&
          autoStartingRoomId !== roomId
        ) {
          autoStartingRoomId = roomId;
          const draft = room.draftState;
          const initialGameState = createInitialGameState(
            draft.playerOrder,
            draft.playerNames,
            draft.picks
          );
          startGameInRoom(roomId, initialGameState).catch((e) => {
            autoStartingRoomId = null;
            setDraftError(e?.message || "เริ่มเกมอัตโนมัติไม่สำเร็จ");
          });
        }
      } else if (room.status === "playing" && room.gameState) {
        renderGame(room.gameState, roomId, myPlayerId, {
          onDraw: async (source) => {
            try {
              const next = applyCardChoice(room.gameState, myPlayerId, source);
              await pushGameState(roomId, next);
            } catch (e) {
              alert(e.message || "ส่งการเล่นไม่สำเร็จ");
            }
          },
          onPickProgress: async (idx) => {
            try {
              const next = pickProgressToken(room.gameState, myPlayerId, idx);
              await pushGameState(roomId, next);
            } catch (e) {
              alert(e.message || "เลือกโทเคนไม่สำเร็จ");
            }
          }
        });
      } else {
        renderLobby(room, roomId, myPlayerId);
      }
    },
    (error) => {
      setError(error?.message || "เชื่อมต่อห้องไม่สำเร็จ");
    }
  );
}

window.addEventListener("error", (event) => {
  setLobbyBusy(false);
  if (event?.message) setError(event.message);
});

window.addEventListener("unhandledrejection", (event) => {
  setLobbyBusy(false);
  setError(event.reason?.message || "เกิดข้อผิดพลาดจาก Firebase");
});

document.addEventListener("DOMContentLoaded", () => {
  document.getElementById("btn-create")?.addEventListener("click", async () => {
    const name = document.getElementById("player-name").value.trim() || "สถาปนิก";
    const preferredCode = document.getElementById("room-code").value.trim();
    try {
      setError("");
      setLobbyBusy(true);
      const { roomId, playerId } = await createRoom(name, preferredCode);
      attachRoom(roomId, playerId);
    } catch (e) {
      setError(e?.message || "สร้างห้องไม่สำเร็จ");
    } finally {
      setLobbyBusy(false);
    }
  });

  document.getElementById("btn-join")?.addEventListener("click", async () => {
    const name = document.getElementById("player-name").value.trim() || "สถาปนิก";
    const code = document.getElementById("room-code").value.trim();
    if (!code) return setError("กรุณากรอกรหัสห้อง");
    try {
      setError("");
      setLobbyBusy(true);
      const { roomId, playerId } = await joinRoom(code, name);
      attachRoom(roomId, playerId);
    } catch (e) {
      setError(e?.message || "เข้าห้องไม่สำเร็จ");
    } finally {
      setLobbyBusy(false);
    }
  });

  document.getElementById("btn-local")?.addEventListener("click", () => {
    clearBotTimer();
    const p1Name = document.getElementById("player-name").value.trim() || "ผู้เล่น 1";
    const totalPlayers = Math.min(7, Math.max(2, Number(document.getElementById("bot-count")?.value || 4)));

    const ids = ["local_1"];
    const names = { local_1: p1Name };
    const members = { local_1: { name: p1Name } };
    botIds = new Set();

    for (let i = 1; i < totalPlayers; i++) {
      const botId = `bot_${i}`;
      const botName = BOT_NAMES[(i - 1) % BOT_NAMES.length];
      ids.push(botId);
      names[botId] = botName;
      members[botId] = { name: botName };
      botIds.add(botId);
    }

    localDraftRoom = {
      hostId: "local_1",
      status: "draft",
      members,
      draftState: createInitialDraftState(ids, names)
    };
    localState = null;
    renderLocalDraft();
  });

  document.getElementById("btn-start")?.addEventListener("click", async () => {
    if (!latestRoom || !currentRoomId) return;
    try {
      setError("");
      const ids = Object.keys(latestRoom.members || {});
      const names = {};
      ids.forEach((id) => (names[id] = latestRoom.members[id].name));
      const draftState = createInitialDraftState(ids, names);
      await startDraftInRoom(currentRoomId, draftState);
    } catch (e) {
      setError(e?.message || "เริ่มรอบเลือกสิ่งมหัศจรรย์ไม่สำเร็จ");
    }
  });

  document.getElementById("btn-leave")?.addEventListener("click", () => {
    clearBotTimer();
    if (unsubscribeRoom) unsubscribeRoom();
    location.reload();
  });
});
