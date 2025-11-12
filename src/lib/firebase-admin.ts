import * as admin from 'firebase-admin';

const serviceAccount = process.env.FIREBASE_SERVICE_ACCOUNT_KEY
  ? JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_KEY)
  : undefined;

if (!admin.apps.length) {
  if (process.env.NODE_ENV === 'development') {
    // Use emulators in development
    process.env['FIREBASE_AUTH_EMULATOR_HOST'] = 'localhost:9099';
    process.env['FIRESTORE_EMULATOR_HOST'] = 'localhost:8080';
    admin.initializeApp({
      projectId: 'demo-chat-consolidator', // A dummy project ID for emulators
    });
  } else {
    // Use production services
    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount),
    });
  }
}

export const auth = admin.auth();
export const db = admin.firestore();
