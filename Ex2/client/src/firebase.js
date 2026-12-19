import { initializeApp } from 'firebase/app'
import { getAuth } from 'firebase/auth'

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: "lab6-ex2.firebaseapp.com",
  projectId: "lab6-ex2",
  storageBucket: "lab6-ex2.firebasestorage.app",
  messagingSenderId: "511821264276",
  appId: "1:511821264276:web:c99e25a052f10208be0b81"
};
const app = initializeApp(firebaseConfig)

export const auth = getAuth(app)