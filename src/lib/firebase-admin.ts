import * as admin from 'firebase-admin';

const serviceAccount = process.env.FIREBASE_SERVICE_ACCOUNT_KEY
  ? JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_KEY)
  : undefined;

// Solo inicializa si no hay aplicaciones existentes y hay una clave de servicio.
if (!admin.apps.length && serviceAccount) {
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
  });
} else if (!admin.apps.length) {
    // Para el entorno de desarrollo de Studio, inicializamos sin credenciales
    // ya que se basa en las credenciales predeterminadas de la aplicación.
    admin.initializeApp();
}

export const auth = admin.apps.length ? admin.auth() : undefined;
export const db = admin.apps.length ? admin.firestore() : undefined;
