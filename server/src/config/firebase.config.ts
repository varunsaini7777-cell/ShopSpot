import admin from 'firebase-admin';

let firebaseApp = admin.apps[0];

if (!firebaseApp) {
    try {
        // Prefer the checked-in service account when available, otherwise fall back
        // to a default app so the server can still boot in local/dev environments.
        // eslint-disable-next-line @typescript-eslint/no-var-requires
        const serviceAccount = require('../../firebaseServiceAccountKey.json');
        firebaseApp = admin.initializeApp({
            credential: admin.credential.cert(serviceAccount as admin.ServiceAccount),
        });
    } catch {
        firebaseApp = admin.initializeApp();
        console.warn('Firebase service account not found; initialized without credentials.');
    }
}

export default firebaseApp;