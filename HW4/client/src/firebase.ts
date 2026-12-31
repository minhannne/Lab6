import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: "lab6-hw4.firebaseapp.com",
  projectId: "lab6-hw4",
  storageBucket: "lab6-hw4.firebasestorage.app",
  messagingSenderId: "859215822282",
  appId: "1:859215822282:web:868597e8c40e2f2aa4e333",
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);