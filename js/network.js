import { db, ref, set, get, update, onValue } from "./firebase-config.js";

export function generateRoomCode() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 4; i++) code += chars[Math.floor(Math.random() * chars.length)];
  return code;
}

export function getPlayerId() {
  let id = sessionStorage.getItem("7wa_pid");
  if (!id) {
    id = "p_" + Math.random().toString(36).slice(2, 10);
    sessionStorage.setItem("7wa_pid", id);
  }
  return id;
}

function withTimeout(promise, ms = 10000) {
  return Promise.race([
    promise,
    new Promise((_, reject) =>
      setTimeout(() => reject(new Error("Firebase request timed out. Check your Realtime Database URL and rules.")), ms)
    )
  ]);
}

export async function createRoom(hostName) {
  const roomId = generateRoomCode();
  const hostId = getPlayerId();
  await withTimeout(
    set(ref(db, `rooms/${roomId}`), {
      hostId,
      status: "lobby",
      members: { [hostId]: { name: hostName, joinedAt: Date.now() } },
      gameState: null
    })
  );
  return { roomId, playerId: hostId };
}

export async function joinRoom(roomId, playerName) {
  const code = roomId.toUpperCase().trim();
  const snap = await withTimeout(get(ref(db, `rooms/${code}`)));
  if (!snap.exists()) throw new Error("Room not found.");
  const room = snap.val();
  if (room.status !== "lobby") throw new Error("Game already in progress.");
  const count = Object.keys(room.members || {}).length;
  if (count >= 7) throw new Error("Room is full (max 7 players).");

  const playerId = getPlayerId();
  await withTimeout(
    update(ref(db, `rooms/${code}/members/${playerId}`), {
      name: playerName,
      joinedAt: Date.now()
    })
  );
  return { roomId: code, playerId };
}

export async function startGameInRoom(roomId, initialGameState) {
  await withTimeout(
    update(ref(db, `rooms/${roomId}`), {
      status: "playing",
      gameState: initialGameState
    })
  );
}

export async function pushGameState(roomId, gameState) {
  await withTimeout(set(ref(db, `rooms/${roomId}/gameState`), gameState));
}

export function subscribeToRoom(roomId, callback, onError) {
  return onValue(
    ref(db, `rooms/${roomId}`),
    (snapshot) => {
      callback(snapshot.val());
    },
    (error) => {
      if (onError) onError(error);
    }
  );
}
