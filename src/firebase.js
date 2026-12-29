import { getApps, initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, signInWithPopup } from "firebase/auth";
import { doc, getFirestore, runTransaction, serverTimestamp } from "firebase/firestore";

const projectId = "meesho-manager-cd5c0";
const apiKey = import.meta.env.VITE_FIREBASE_API_KEY?.trim();
const appId = import.meta.env.VITE_FIREBASE_APP_ID?.trim();
const appName = "dash-reports";

// Use the browser app registered in Dash Manager's Firebase project.
const app = apiKey && appId?.startsWith("1:290804081909:web:") && (
  getApps().find((candidate) => candidate.name === appName) ??
  initializeApp({
    apiKey,
    appId,
    projectId,
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN?.trim() || `${projectId}.firebaseapp.com`,
    messagingSenderId: "290804081909",
    storageBucket: `${projectId}.firebasestorage.app`,
  }, appName)
);

export const auth = app ? getAuth(app) : null;

export function signInWithGoogle() {
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: "select_account" });
  return signInWithPopup(auth, provider);
}

export async function registerReportsUser(user) {
  const db = getFirestore(app);
  const profile = doc(db, "users", user.uid);

  return runTransaction(db, async (transaction) => {
    const snapshot = await transaction.get(profile);
    if (snapshot.data()?.reportsSignup?.signedUp === true) return;

    const reportsSignup = { signedUp: true, signedUpAt: serverTimestamp() };
    if (snapshot.exists()) {
      transaction.update(profile, { reportsSignup });
    } else {
      transaction.set(profile, { email: user.email, reportsSignup });
    }
  });
}
