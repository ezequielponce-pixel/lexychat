'use client';

import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  "projectId": "studio-122375415-cd65a",
  "appId": "1:308733026345:web:201f1f23fdbdccb4c17c38",
  "apiKey": "AIzaSyAf9-pXoBp2pQtEpzKky1fJjBEXRu4q9Mg",
  "authDomain": "studio-122375415-cd65a.firebaseapp.com",
  "measurementId": "",
  "messagingSenderId": "308733026345"
};

const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

const auth = getAuth(app);
const db = getFirestore(app);

export { app, auth, db };
