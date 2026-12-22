import {
  createRoom,
  joinRoom,
  startGameInRoom,
  pushGameState,
  subscribeToRoom
} from "./network.js";
import {
  createInitialGameState,
  applyCardChoice,
  pickProgressToken
} from "./game-engine.js";
import { renderLobby, renderGame } from "./ui.js";

let currentRoomId = null;
let myPlayerId = null;
let latestRoom = null;

function setError(msg) {
  document.getElementById("lobby-error").textContent = msg || "";
}

function attachRoom(roomId, playerId) {
  currentRoomId = roomId;
  myPlayerId = playerId;
  subscribeToRoom(roomId, (room) => {
    latestRoom = room;
    if (!room) return;
    if (room.status === "lobby" || !room.gameState) {
      renderLobby(room, roomId, myPlayerId);
    } else {
      renderGame(room.gameState, roomId, myPlayerId, {
        onDraw: async (source) => {
          const next = applyCardChoice(room.gameState, myPlayerId, source);
          await pushGameState(roomId, next);
        },
        onPickProgress: async (idx) => {
          const next = pickProgressToken(room.gameState, myPlayerId, idx);
          await pushGameState(roomId, next);
        }
      });
    }
  });
}

document.getElementById("btn-create").addEventListener("click", async () => {
  const name = document.getElementById("player-name").value.trim() || "Architect";
  try {
    setError("");
    const { roomId, playerId } = await createRoom(name);
    attachRoom(roomId, playerId);
  } catch (e) {
    setError(e.message);
  }
});

document.getElementById("btn-join").addEventListener("click", async () => {
  const name = document.getElementById("player-name").value.trim() || "Architect";
  const code = document.getElementById("room-code").value.trim();
  if (!code) return setError("Please enter a room code.");
  try {
    setError("");
    const { roomId, playerId } = await joinRoom(code, name);
    attachRoom(roomId, playerId);
  } catch (e) {
    setError(e.message);
  }
});

document.getElementById("btn-start").addEventListener("click", async () => {
  if (!latestRoom) return;
  const ids = Object.keys(latestRoom.members);
  const names = {};
  ids.forEach((id) => (names[id] = latestRoom.members[id].name));
  const initialState = createInitialGameState(ids, names);
  await startGameInRoom(currentRoomId, initialState);
});

document.getElementById("btn-leave").addEventListener("click", () => {
  location.reload();
});
