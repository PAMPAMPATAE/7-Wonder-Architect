import {
  createRoom,
  joinRoom,
  startGameInRoom,
  pushGameState,
  subscribeToRoom
} from "./network.js?v=2";
import {
  createInitialGameState,
  applyCardChoice,
  pickProgressToken
} from "./game-engine.js?v=2";
import { renderLobby, renderGame } from "./ui.js?v=2";

let currentRoomId = null;
let myPlayerId = null;
let latestRoom = null;
let unsubscribeRoom = null;
let localState = null;

function setError(msg) {
  const el = document.getElementById("lobby-error");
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
      if (room.status === "lobby" || !room.gameState) {
        renderLobby(room, roomId, myPlayerId);
      } else {
        renderGame(room.gameState, roomId, myPlayerId, {
          onDraw: async (source) => {
            try {
              const next = applyCardChoice(room.gameState, myPlayerId, source);
              await pushGameState(roomId, next);
            } catch (e) {
              alert(e.message || "Failed to send move.");
            }
          },
          onPickProgress: async (idx) => {
            try {
              const next = pickProgressToken(room.gameState, myPlayerId, idx);
              await pushGameState(roomId, next);
            } catch (e) {
              alert(e.message || "Failed to pick progress token.");
            }
          }
        });
      }
    },
    (error) => {
      setError(error?.message || "Failed to listen to room updates.");
    }
  );
}

window.addEventListener("error", (event) => {
  setLobbyBusy(false);
  if (event?.message) setError(event.message);
});

window.addEventListener("unhandledrejection", (event) => {
  setLobbyBusy(false);
  setError(event.reason?.message || "Unexpected Firebase error.");
});

document.addEventListener("DOMContentLoaded", () => {
  document.getElementById("btn-create")?.addEventListener("click", async () => {
    const name = document.getElementById("player-name").value.trim() || "Architect";
    const preferredCode = document.getElementById("room-code").value.trim();
    try {
      setError("");
      setLobbyBusy(true);
      const { roomId, playerId } = await createRoom(name, preferredCode);
      attachRoom(roomId, playerId);
    } catch (e) {
      setError(e?.message || "Could not create room.");
    } finally {
      setLobbyBusy(false);
    }
  });

  document.getElementById("btn-join")?.addEventListener("click", async () => {
    const name = document.getElementById("player-name").value.trim() || "Architect";
    const code = document.getElementById("room-code").value.trim();
    if (!code) return setError("Please enter a room code.");
    try {
      setError("");
      setLobbyBusy(true);
      const { roomId, playerId } = await joinRoom(code, name);
      attachRoom(roomId, playerId);
    } catch (e) {
      setError(e?.message || "Could not join room.");
    } finally {
      setLobbyBusy(false);
    }
  });

  document.getElementById("btn-local")?.addEventListener("click", () => {
    const p1Name = document.getElementById("player-name").value.trim() || "Player 1";
    const ids = ["local_1", "local_2"];
    const names = { local_1: p1Name, local_2: "Player 2" };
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
      const initialState = createInitialGameState(ids, names);
      await startGameInRoom(currentRoomId, initialState);
    } catch (e) {
      setError(e?.message || "Could not start game.");
    }
  });

  document.getElementById("btn-leave")?.addEventListener("click", () => {
    if (unsubscribeRoom) unsubscribeRoom();
    location.reload();
  });
});
