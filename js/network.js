import { db, doc, setDoc, getDoc, updateDoc, onSnapshot } from "./firebase-config.js?v=2";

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

function formatError(err) {
  const code = err?.code ? `[${err.code}] ` : "";
  return `${code}${err?.message || "Firestore error."}`;
}

export async function createRoom(hostName, preferredCode = "") {
  const cleaned = preferredCode.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 8);
  const roomId = cleaned.length >= 4 ? cleaned : generateRoomCode();
  const hostId = getPlayerId();

  try {
    await setDoc(doc(db, "rooms", roomId), {
      hostId,
      status: "lobby",
      members: {
        [hostId]: { name: hostName, joinedAt: Date.now() }
      },
      gameState: null
    });
    return { roomId, playerId: hostId };
  } catch (err) {
    throw new Error(formatError(err));
  }
}

export async function joinRoom(roomId, playerName) {
  const code = roomId.toUpperCase().trim();
  try {
    const ref = doc(db, "rooms", code);
    const snap = await getDoc(ref);
    if (!snap.exists()) throw new Error("Room not found.");
    const room = snap.data();
    if (room.status !== "lobby") throw new Error("Game already in progress.");
    const count = Object.keys(room.members || {}).length;
    if (count >= 7) throw new Error("Room is full (max 7 players).");

    const playerId = getPlayerId();
    await updateDoc(ref, {
      [`members.${playerId}`]: { name: playerName, joinedAt: Date.now() }
    });
    return { roomId: code, playerId };
  } catch (err) {
    throw new Error(formatError(err));
  }
}

export async function startGameInRoom(roomId, initialGameState) {
  try {
    await updateDoc(doc(db, "rooms", roomId), {
      status: "playing",
      gameState: initialGameState
    });
  } catch (err) {
    throw new Error(formatError(err));
  }
}

export async function pushGameState(roomId, gameState) {
  try {
    await updateDoc(doc(db, "rooms", roomId), {
      gameState
    });
  } catch (err) {
    throw new Error(formatError(err));
  }
}

export function subscribeToRoom(roomId, callback, onError) {
  return onSnapshot(
    doc(db, "rooms", roomId),
    (snap) => {
      callback(snap.exists() ? snap.data() : null);
    },
    (err) => {
      if (onError) onError(new Error(formatError(err)));
    }
  );
}
