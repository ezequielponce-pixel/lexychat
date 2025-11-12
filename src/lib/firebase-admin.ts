import * as admin from 'firebase-admin';

// Reemplaza la lógica anterior con una inicialización explícita y robusta.
if (!admin.apps.length) {
    // Para el entorno de desarrollo de Studio, inicializamos sin credenciales
    // ya que se basa en las credenciales predeterminadas de la aplicación.
    admin.initializeApp();
}

export const auth = admin.auth();
export const db = admin.firestore();
