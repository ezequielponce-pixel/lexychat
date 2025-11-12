'use client';

import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth, connectAuthEmulator } from 'firebase/auth';
import { getFirestore, connectFirestoreEmulator } from 'firebase/firestore';
import { getFunctions, connectFunctionsEmulator } from 'firebase/functions';

const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "makunahatata-9e958.firebaseapp.com",
  projectId: "makunahatata-9e958",
  storageBucket: "makunahatata-9e958.appspot.com",
  messagingSenderId: "337477116389",
  appId: "1:337477116389:web:5d76d3765e68369680373d"
};


const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

const auth = getAuth(app);
const db = getFirestore(app);
const functions = getFunctions(app);

// If in development, connect to emulators
if (process.env.NODE_ENV === 'development' && typeof window !== 'undefined' && process.env.NEXT_PUBLIC_USE_EMULATORS === 'true') {
    // Check if emulators are already connected to avoid re-connecting on hot reloads
    // @ts-ignore
    if (!auth.emulatorConfig) {
        connectAuthEmulator(auth, 'http://localhost:9099', { disableWarnings: true });
    }
    // @ts-ignore
    if (!db.toJSON().settings.host) {
        connectFirestoreEmulator(db, 'localhost', 8080);
    }
    // @ts-ignore
    if (!functions.emulatorOrigin) {
        connectFunctionsEmulator(functions, 'localhost', 5001);
    }
}


export { app, auth, db };
