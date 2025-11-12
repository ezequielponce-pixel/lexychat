'use client';

import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth, connectAuthEmulator } from 'firebase/auth';
import { getFirestore, connectFirestoreEmulator } from 'firebase/firestore';
import { getFunctions, connectFunctionsEmulator } from 'firebase/functions';

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

const auth = getAuth(app);
const db = getFirestore(app);
const functions = getFunctions(app);

// If in development, connect to emulators
if (process.env.NODE_ENV === 'development' && typeof window !== 'undefined') {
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
