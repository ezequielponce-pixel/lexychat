'use client';

import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "makunahatata-9e958.firebaseapp.com",
  projectId: "makunahatata-9e958",
  storageBucket: "makunahatata-9e958.appspot.com",
  messagingSenderId: "337477116389",
  appId: "1:337477116389:web:5d76d3765e68369680373d"
};

// This is a placeholder and will be replaced by the correct API key by the system.
if (firebaseConfig.apiKey === 'YOUR_API_KEY' && process.env.NEXT_PUBLIC_FIREBASE_API_KEY) {
  firebaseConfig.apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY;
}

const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

const auth = getAuth(app);
const db = getFirestore(app);

export { app, auth, db };
