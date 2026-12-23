import {
  createRoom,
  joinRoom,
  startDraftInRoom,
  claimWonderInRoom,
  startGameInRoom,
  pushGameState,
  subscribeToRoom
} from "./network.js?v=3";
import {
  createInitialDraftState,
  createInitialGameState,
  applyCardChoice,
  pickProgressToken
} from "./game-engine.js?v=3";
import { renderLobby, renderDraft, renderGame } from "./ui.js?v=3";

let currentRoomId = null;
let myPlayerId = null;
let latestRoom = null;
let unsubscribeRoom = null;
let localState = null;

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

function renderLocalGame() {
  const activeId = localState.playerOrder[localState.turnIndex];
  renderGame(localState, "LOCAL", activeId, {
    onDraw: async (source) => {
      localState = applyCardChoice(localState, activeId, source);
      renderLocalGame();
    },
    onPickProgress: async (idx) => {
      const pickerId = localState.pendingProgressPickerId || activeId;
      localState = pickProgressToken(localState, pickerId, idx);
      renderLocalGame();
    }
  });
}

function attachRoom(roomId, playerId) {
  if (unsubscribeRoom) {
    unsubscribeRoom();
    unsubscribeRoom = null;
  }

  currentRoomId = roomId;
  myPlayerId = playerId;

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
    const p1Name = document.getElementById("player-name").value.trim() || "ผู้เล่น 1";
    const ids = ["local_1", "local_2"];
    const names = { local_1: p1Name, local_2: "ผู้เล่น 2" };
    localState = createInitialGameState(ids, names);
    renderLocalGame();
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
    if (unsubscribeRoom) unsubscribeRoom();
    location.reload();
  });
});
