# Dash Reports

Reports shares Dash Manager’s Firebase project, `meesho-manager-cd5c0`. A user who selects the same Google account in both apps uses the same Firebase UID.

## Google sign-in setup

1. In the Dash Manager Firebase project, reuse or register a **Web** app. Copy `.env.example` to `.env.local` and fill in the Web app’s `apiKey` and `appId`. Set those variables in the hosting build environment as well.
2. Check that Google is enabled in Firebase Authentication and that the Reports hostname is listed under Authorized domains.
3. Deploy the updated `firestore.rules` from the Dash Manager repository (`../nexa_claimapp_flutter`) to the shared project before releasing the Reports web build.
4. Run `npm install` and `npm run dev` to start the web app.

On first Google sign-in, Reports records `reportsSignup.signedUp` and `reportsSignup.signedUpAt` under `users/{uid}`. Registration adds an email only when creating a profile for a Reports-first user. The timestamp is retained across sign-ins, and Dash Manager users can complete or update their mobile profile on the same document.

Firebase setup references: [Web app configuration](https://firebase.google.com/docs/web/setup) and [Google sign-in](https://firebase.google.com/docs/auth/web/google-signin).
