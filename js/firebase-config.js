import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
  getDatabase,
  ref,
  set,
  get,
  update,
  onValue,
  onDisconnect
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";

const firebaseConfig = {
  apiKey: "AIzaSyCmoj5Ab0TSXzF-hjWghrh9rYIv8aOgxrk",
  authDomain: "wonder-architect.firebaseapp.com",
  projectId: "wonder-architect",
  storageBucket: "wonder-architect.firebasestorage.app",
  messagingSenderId: "203423832711",
  appId: "1:203423832711:web:6471e5f6b9f2cd8959f622"
};

const app = initializeApp(firebaseConfig);

// If your Realtime Database is NOT in us-central1, paste its exact URL from
// Firebase Console -> Realtime Database -> Data here:
const CUSTOM_DATABASE_URL = "";

const db = CUSTOM_DATABASE_URL ? getDatabase(app, CUSTOM_DATABASE_URL) : getDatabase(app);

export { db, ref, set, get, update, onValue, onDisconnect };
