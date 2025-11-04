import { initializeApp, getApps, App, cert } from 'firebase-admin/app';

let adminApp: App;

export async function initAdminApp(): Promise<App> {
  if (getApps().some(app => app.name === 'admin')) {
    return getApps().find(app => app.name === 'admin')!;
  }

  try {
    const serviceAccount = JSON.parse(
        process.env.FIREBASE_SERVICE_ACCOUNT_KEY as string
    );
    
    adminApp = initializeApp({
        credential: cert(serviceAccount)
    }, 'admin');

    return adminApp;

  } catch (e) {
    console.error("Firebase Admin initialization error. Make sure FIREBASE_SERVICE_ACCOUNT_KEY is set in your .env.local file.", e);
    throw new Error("Firebase Admin initialization failed.");
  }
}
