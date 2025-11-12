import * as admin from 'firebase-admin';

const serviceAccount = process.env.FIREBASE_SERVICE_ACCOUNT_KEY
  ? JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_KEY)
  : undefined;

if (!admin.apps.length) {
  if (serviceAccount) {
    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount),
    });
  } else if (process.env.NODE_ENV === 'development') {
    // Use emulators in development if service account is not available
    process.env['FIREBASE_AUTH_EMULATOR_HOST'] = 'localhost:9099';
    process.env['FIRESTORE_EMULATOR_HOST'] = 'localhost:8080';
    admin.initializeApp({
      projectId: 'lexichat', // A dummy project ID for emulators
    });
  } else {
    // For production, we must have a service account
    console.error('FIREBASE_SERVICE_ACCOUNT_KEY is not set in production.');
  }
}

export const auth = admin.apps.length ? admin.auth() : undefined;
export const db = admin.apps.length ? admin.firestore() : undefined;
