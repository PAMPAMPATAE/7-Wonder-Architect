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

function formatFirebaseError(err) {
  const code = err?.code ? `[${err.code}] ` : "";
  const msg = err?.message || "Unknown Firebase error.";
  return `${code}${msg}`;
}

function withTimeout(promise, ms = 10000) {
  return Promise.race([
    promise,
    new Promise((_, reject) =>
      setTimeout(
        () =>
          reject(
            new Error(
              "Timed out talking to Realtime Database. Confirm it is created in Firebase Console, rules are published, and CUSTOM_DATABASE_URL matches if non-US."
            )
          ),
        ms
      )
    )
  ]);
}

export async function createRoom(hostName) {
  const roomId = generateRoomCode();
  const hostId = getPlayerId();
  try {
    await withTimeout(
      set(ref(db, `rooms/${roomId}`), {
        hostId,
        status: "lobby",
        members: { [hostId]: { name: hostName, joinedAt: Date.now() } }
      })
    );
    return { roomId, playerId: hostId };
  } catch (err) {
    throw new Error(formatFirebaseError(err));
  }
}

export async function joinRoom(roomId, playerName) {
  const code = roomId.toUpperCase().trim();
  try {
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
  } catch (err) {
    throw new Error(formatFirebaseError(err));
  }
}

export async function startGameInRoom(roomId, initialGameState) {
  try {
    await withTimeout(
      update(ref(db, `rooms/${roomId}`), {
        status: "playing",
        gameState: initialGameState
      })
    );
  } catch (err) {
    throw new Error(formatFirebaseError(err));
  }
}

export async function pushGameState(roomId, gameState) {
  try {
    await withTimeout(set(ref(db, `rooms/${roomId}/gameState`), gameState));
  } catch (err) {
    throw new Error(formatFirebaseError(err));
  }
}

export function subscribeToRoom(roomId, callback, onError) {
  return onValue(
    ref(db, `rooms/${roomId}`),
    (snapshot) => {
      callback(snapshot.val());
    },
    (error) => {
      if (onError) onError(new Error(formatFirebaseError(error)));
    }
  );
}
