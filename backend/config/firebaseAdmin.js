const { initializeApp, getApps, cert } = require("firebase-admin/app");
const { getAuth } = require("firebase-admin/auth");

let firebaseAuth;

function getFirebaseAuth() {
  if (firebaseAuth) return firebaseAuth;

  const app =
    getApps()[0] ||
    initializeApp(
      process.env.FIREBASE_SERVICE_ACCOUNT
        ? { credential: cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT)) }
        : { projectId: process.env.FIREBASE_PROJECT_ID }
    );

  firebaseAuth = getAuth(app);
  return firebaseAuth;
}

module.exports = { getFirebaseAuth };