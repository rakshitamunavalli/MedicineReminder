const { applicationDefault, getApps, initializeApp } = require("firebase-admin/app");
const { getAuth } = require("firebase-admin/auth");

let firebaseAuth;

function getFirebaseAuth() {
  if (firebaseAuth) return firebaseAuth;
  if (!process.env.FIREBASE_PROJECT_ID)
    throw new Error("FIREBASE_PROJECT_ID must be set for Firebase authentication");

  const app = getApps().length
    ? getApps()[0]
    : initializeApp({
        credential: applicationDefault(),
        projectId: process.env.FIREBASE_PROJECT_ID,
      });

  firebaseAuth = getAuth(app);
  return firebaseAuth;
}

module.exports = { getFirebaseAuth };
