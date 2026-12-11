import { getApp, getApps, initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, signInWithPopup } from "firebase/auth";

let firebaseApp;

function getFirebaseApp() {
  if (firebaseApp) return firebaseApp;

  const config = {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
    storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
    appId: import.meta.env.VITE_FIREBASE_APP_ID,
  };
  const requiredVariables = [
    ["apiKey", "VITE_FIREBASE_API_KEY"],
    ["authDomain", "VITE_FIREBASE_AUTH_DOMAIN"],
    ["projectId", "VITE_FIREBASE_PROJECT_ID"],
    ["appId", "VITE_FIREBASE_APP_ID"],
  ];
  const missing = requiredVariables.filter(([key]) => !config[key]).map(([, name]) => name);

  if (missing.length) {
    throw new Error(`Firebase is not configured. Set these frontend environment variables: ${missing.join(", ")}`);
  }

  firebaseApp = getApps().length ? getApp() : initializeApp(config);
  return firebaseApp;
}

export async function getGoogleIdToken() {
  const auth = getAuth(getFirebaseApp());
  const provider = new GoogleAuthProvider();
  const result = await signInWithPopup(auth, provider);
  return result.user.getIdToken();
}
