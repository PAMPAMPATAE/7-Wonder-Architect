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
  databaseURL: "https://wonder-architect-default-rtdb.firebaseio.com",
  projectId: "wonder-architect",
  storageBucket: "wonder-architect.firebasestorage.app",
  messagingSenderId: "203423832711",
  appId: "1:203423832711:web:6471e5f6b9f2cd8959f622"
};

const app = initializeApp(firebaseConfig);
const db = getDatabase(app, firebaseConfig.databaseURL);

export { db, ref, set, get, update, onValue, onDisconnect };
