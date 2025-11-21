// firebase/config.js

import { initializeApp } from "firebase/app";
import { initializeAuth, getReactNativePersistence } from "firebase/auth";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { getFirestore } from "firebase/firestore";

// Your Firebase Web App Config
const firebaseConfig = {
  apiKey: "AIzaSyBoCJZojwOZplVg8YtrMsNWTY-kgOWpqtQ",
  authDomain: "citypulse-bba05.firebaseapp.com",
  projectId: "citypulse-bba05",
  storageBucket: "citypulse-bba05.firebasestorage.app",
  messagingSenderId: "397475515570",
  appId: "1:397475515570:web:38947d7fef964c3055cdab"
};

// Initialize app ONCE only
const app = initializeApp(firebaseConfig);

// IMPORTANT: initializeAuth MUST be called exactly once, no fallback, no conditionals
export const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(AsyncStorage),
});

// Firestore
export const db = getFirestore(app);

export default app;