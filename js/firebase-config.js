import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
  getFirestore,
  doc,
  setDoc,
  getDoc,
  updateDoc,
  onSnapshot,
  runTransaction
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyCmoj5Ab0TSXzF-hjWghrh9rYIv8aOgxrk",
  authDomain: "wonder-architect.firebaseapp.com",
  projectId: "wonder-architect",
  storageBucket: "wonder-architect.firebasestorage.app",
  messagingSenderId: "203423832711",
  appId: "1:203423832711:web:6471e5f6b9f2cd8959f622"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

export { db, doc, setDoc, getDoc, updateDoc, onSnapshot, runTransaction };
