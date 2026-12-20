import { getApp, getApps, initializeApp } from 'firebase/app';
import {
  browserLocalPersistence,
  getAuth,
  setPersistence,
} from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';

export const isFirebaseConfigured = Boolean(
  firebaseConfig?.apiKey &&
    firebaseConfig?.projectId &&
    firebaseConfig?.firestoreDatabaseId
);

export const ENABLE_CLOUD_FUNCTIONS =
  import.meta.env.VITE_ENABLE_CLOUD_FUNCTIONS === 'true';

export const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
export const auth = getAuth(app);

setPersistence(auth, browserLocalPersistence).catch((err) => {
  console.warn('No se pudo fijar browserLocalPersistence en Firebase Auth:', err);
});
