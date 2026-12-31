import { useEffect, useState } from "react";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { auth, registerReportsUser, signInWithGoogle } from "../firebase";
import "./ReportsSignIn.css";

function signInError(error) {
  switch (error.code) {
    case "auth/popup-closed-by-user":
    case "auth/cancelled-popup-request":
      return "Sign-in was cancelled. Try again when you're ready.";
    case "auth/popup-blocked":
      return "Allow pop-ups for this site and try again.";
    case "auth/unauthorized-domain":
      return "This site’s domain needs to be authorized in Dash Manager’s Firebase Authentication settings.";
    case "auth/account-exists-with-different-credential":
      return "Open Dash Manager and connect this Google account to your Dash login, then try again.";
    default:
      return "Google sign-in couldn’t finish. Please try again.";
  }
}

function SignInShell({ children }) {
  return (
    <main className="reports-signin">
      <section className="reports-signin-card" aria-labelledby="reports-signin-title">
        <div className="brand reports-signin-brand">
          <span className="brand-mark" aria-hidden="true">h<span>.</span></span>
          <span>hisab<span className="brand-caption">DASH REPORTS</span></span>
        </div>
        {children}
      </section>
    </main>
  );
}

export default function ReportsSignIn({ children }) {
  const [user, setUser] = useState(undefined);
  const [registeredUid, setRegisteredUid] = useState(null);
  const [attempt, setAttempt] = useState(0);
  const [registrationError, setRegistrationError] = useState("");
  const [actionError, setActionError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!auth) return;
    return onAuthStateChanged(auth, (nextUser) => {
      setRegisteredUid(null);
      setRegistrationError("");
      setActionError("");
      setUser(nextUser);
    });
  }, []);

  useEffect(() => {
    if (!user) return;
    let active = true;
    registerReportsUser(user).then(
      () => { if (active) setRegisteredUid(user.uid); },
      (error) => {
        if (!active) return;
        setRegistrationError(error.code === "permission-denied"
          ? "Reports signup is blocked by the current Firestore rules. Try again after Reports access is enabled."
          : "We couldn’t save your Reports signup. Check your connection and try again.");
      },
    );
    return () => { active = false; };
  }, [user, attempt]);

  async function handleSignIn() {
    setActionError("");
    setBusy(true);
    try {
      await signInWithGoogle();
    } catch (error) {
      setActionError(signInError(error));
    } finally {
      setBusy(false);
    }
  }

  async function handleSignOut() {
    setActionError("");
    setBusy(true);
    try {
      await signOut(auth);
    } catch {
      setActionError("Sign-out couldn’t finish. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  if (user && registeredUid === user.uid) {
    return children({
      user,
      accountControls: (
        <div className="reports-account">
          <span title={user.email}>{user.email}</span>
          <button type="button" className="workspace-badge" disabled={busy} onClick={handleSignOut}>Sign out</button>
          {actionError && <small role="alert">{actionError}</small>}
        </div>
      ),
    });
  }

  if (auth && user === undefined) {
    return <SignInShell><h1 id="reports-signin-title">Opening Dash Reports</h1><p role="status">Checking your session…</p></SignInShell>;
  }

  if (user) {
    return (
      <SignInShell>
        <h1 id="reports-signin-title">Setting up your Reports access</h1>
        <p>Signed in as <strong>{user.email}</strong></p>
        {registrationError ? (
          <>
            <p className="error-message" role="alert">{registrationError}</p>
            <button className="primary-button" type="button" disabled={busy} onClick={() => {
              setRegistrationError("");
              setAttempt((previous) => previous + 1);
            }}>Retry signup</button>
          </>
        ) : <p role="status">Saving your Reports signup…</p>}
        <button type="button" className="reports-signin-link" disabled={busy} onClick={handleSignOut}>Sign out</button>
        {actionError && <p className="error-message" role="alert">{actionError}</p>}
      </SignInShell>
    );
  }

  return (
    <SignInShell>
      <h1 id="reports-signin-title">Sign in to Dash Reports</h1>
      <p>View your Meesho and Flipkart reports in one workspace.</p>
      <div className="reports-dash-access">
        <strong>क्या आप Dash Manager पहले से इस्तेमाल कर रहे हैं?</strong>
        <p>Dash ऐप में जिस Google ईमेल से लॉगिन करते हैं, उसी ईमेल से यहाँ साइन इन करें और Reports का मुफ़्त इस्तेमाल करें।</p>
      </div>
      <button className="reports-google-button" type="button" disabled={!auth || busy} onClick={handleSignIn}>
        {busy ? "Opening Google sign-in…" : "Continue with Google"}
      </button>
      {!auth && <p className="reports-signin-note" role="status">Google sign-in is awaiting Firebase web configuration.</p>}
      {actionError && <p className="error-message" role="alert">{actionError}</p>}
    </SignInShell>
  );
}
