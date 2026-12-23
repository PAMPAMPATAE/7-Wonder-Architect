import {
  db,
  doc,
  setDoc,
  getDoc,
  updateDoc,
  onSnapshot,
  runTransaction
} from "./firebase-config.js?v=3";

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

function normalizeRoomCode(code) {
  return String(code || "")
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "")
    .slice(0, 8);
}

function formatError(err) {
  const code = err?.code ? `[${err.code}] ` : "";
  return `${code}${err?.message || "เกิดข้อผิดพลาดจาก Firestore"}`;
}

export async function createRoom(hostName, preferredCode = "") {
  const cleaned = normalizeRoomCode(preferredCode);
  const roomId = cleaned.length >= 4 ? cleaned : generateRoomCode();
  const hostId = getPlayerId();

  try {
    await setDoc(doc(db, "rooms", roomId), {
      hostId,
      status: "lobby",
      members: {
        [hostId]: { name: hostName, joinedAt: Date.now() }
      },
      draftState: null,
      gameState: null
    });
    return { roomId, playerId: hostId };
  } catch (err) {
    throw new Error(formatError(err));
  }
}

export async function joinRoom(roomId, playerName) {
  const code = normalizeRoomCode(roomId);
  if (code.length < 4) throw new Error("รหัสห้องต้องมี 4–8 ตัวอักษรหรือตัวเลข");

  try {
    const roomRef = doc(db, "rooms", code);
    const snap = await getDoc(roomRef);
    if (!snap.exists()) throw new Error("ไม่พบห้องนี้");
    const room = snap.data();
    if (room.status !== "lobby") throw new Error("เกมเริ่มไปแล้ว");

    const members = room.members || {};
    if (Object.keys(members).length >= 7) throw new Error("ห้องเต็มแล้ว (สูงสุด 7 คน)");

    const playerId = getPlayerId();
    await setDoc(
      roomRef,
      {
        members: {
          ...members,
          [playerId]: { name: playerName, joinedAt: Date.now() }
        }
      },
      { merge: true }
    );
    return { roomId: code, playerId };
  } catch (err) {
    throw new Error(formatError(err));
  }
}

export async function startDraftInRoom(roomId, initialDraftState) {
  const code = normalizeRoomCode(roomId);
  try {
    await updateDoc(doc(db, "rooms", code), {
      status: "draft",
      draftState: initialDraftState,
      gameState: null
    });
  } catch (err) {
    throw new Error(formatError(err));
  }
}

export async function claimWonderInRoom(roomId, playerId, wonderId) {
  const code = normalizeRoomCode(roomId);
  const roomRef = doc(db, "rooms", code);

  try {
    await runTransaction(db, async (tx) => {
      const snap = await tx.get(roomRef);
      if (!snap.exists()) throw new Error("ไม่พบห้อง");
      const room = snap.data();
      const draft = room.draftState;
      if (!draft || draft.phase !== "draft") throw new Error("ไม่ได้อยู่ในช่วงเลือกสิ่งมหัศจรรย์");

      const picks = { ...(draft.picks || {}) };
      if (picks[playerId]) {
        throw new Error("คุณเลือกสิ่งมหัศจรรย์ไปแล้ว");
      }

      const takenBySomeoneElse = Object.entries(picks).some(
        ([pid, wId]) => pid !== playerId && wId === wonderId
      );
      if (takenBySomeoneElse) {
        throw new Error("สิ่งมหัศจรรย์นี้ถูกผู้เล่นอื่นเลือกไปแล้ว");
      }

      picks[playerId] = wonderId;
      tx.update(roomRef, {
        "draftState.picks": picks
      });
    });
  } catch (err) {
    throw new Error(formatError(err));
  }
}

export async function startGameInRoom(roomId, initialGameState) {
  const code = normalizeRoomCode(roomId);
  try {
    await updateDoc(doc(db, "rooms", code), {
      status: "playing",
      gameState: initialGameState
    });
  } catch (err) {
    throw new Error(formatError(err));
  }
}

export async function pushGameState(roomId, gameState) {
  const code = normalizeRoomCode(roomId);
  try {
    await updateDoc(doc(db, "rooms", code), {
      gameState
    });
  } catch (err) {
    throw new Error(formatError(err));
  }
}

export function subscribeToRoom(roomId, callback, onError) {
  const code = normalizeRoomCode(roomId);
  return onSnapshot(
    doc(db, "rooms", code),
    (snap) => {
      callback(snap.exists() ? snap.data() : null);
    },
    (err) => {
      if (onError) onError(new Error(formatError(err)));
    }
  );
}
