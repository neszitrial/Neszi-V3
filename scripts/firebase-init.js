import {
  initializeApp,
  getApps,
  getApp,
} from "https://www.gstatic.com/firebasejs/9.23.0/firebase-app.js";
import {
  getAuth,
  setPersistence,
  browserLocalPersistence,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
  GoogleAuthProvider,
  FacebookAuthProvider,
} from "https://www.gstatic.com/firebasejs/9.23.0/firebase-auth.js";

(async function () {
  console.log("[firebase-init.js] Initializing Firebase...");

  const firebaseConfig = {
    apiKey: "AIzaSyCpWvwUnaRYWlPS6YreuM5_v_NOchEcuz8",
    authDomain: "neszi-dc755.firebaseapp.com",
    projectId: "neszi-dc755",
    storageBucket: "neszi-dc755.appspot.com",
    messagingSenderId: "362647346073",
    appId: "1:362647346073:web:9edf9440be1bf584f6d108",
    measurementId: "G-JM9W3SGD4S",
  };

  try {
    let app;
    // Check if a Firebase app has already been initialized
    if (!getApps().length) {
      console.log("[firebase-init.js] Initializing Firebase app...");
      app = initializeApp(firebaseConfig);
    } else {
      console.log("[firebase-init.js] Using existing Firebase app");
      app = getApp();
    }

    const auth = getAuth(app);
    await setPersistence(auth, browserLocalPersistence);

    const googleProvider = new GoogleAuthProvider();
    const facebookProvider = new FacebookAuthProvider();

    googleProvider.addScope("profile");
    googleProvider.addScope("email");
    facebookProvider.addScope("public_profile");
    facebookProvider.addScope("email");

    window.firebaseAuth = {
      auth,
      signInWithEmail: (email, password) =>
        signInWithEmailAndPassword(auth, email, password),
      signUpWithEmail: (email, password) =>
        createUserWithEmailAndPassword(auth, email, password),
      signInWithGoogle: () => signInWithPopup(auth, googleProvider),
      signInWithFacebook: () => signInWithPopup(auth, facebookProvider),
      signOut: () => signOut(auth),
      onAuthStateChanged: (callback) => onAuthStateChanged(auth, callback),
      createUserInBackend: async (user, name) => {
        console.log("[firebase-init.js] Creating user in backend");
        const idToken = await user.getIdToken();
        const response = await fetch(
          "https://neszi-backend.onrender.com/api/users",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${idToken}`,
            },
            body: JSON.stringify({
              id: user.uid,
              email: user.email,
              name:
                name || user.displayName || user.email.split("@")[0] || "User",
            }),
          }
        );
        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(
            errorData.error || "Failed to create user in backend"
          );
        }
        return response.json();
      },
    };

    console.log(
      "[firebase-init.js] Firebase initialization complete. Firing firebase-ready event."
    );
    document.dispatchEvent(new Event("firebase-ready"));
  } catch (error) {
    console.error("[firebase-init.js] Error initializing Firebase:", error);
    document.dispatchEvent(
      new CustomEvent("firebase-error", { detail: error })
    );
  }
})();
