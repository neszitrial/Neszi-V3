// scripts/page-auth-handler.js

// This function will be called once the auth state is known.
const handleAuthStatus = (user) => {
  const mainContent = document.querySelector("body");

  if (user) {
    // User is logged in. Show the content.
    console.log("Firebase auth state: User is authenticated. Displaying page.");
    if (mainContent) {
      mainContent.style.display = "block";
    }
  } else {
    // No user is logged in. Redirect to the login page.
    console.log(
      "Firebase auth state: User is not authenticated. Redirecting to login."
    );
    window.location.href = "/pages/login.html";
  }
};

// Listen for the firebase-ready event, which is fired by firebase-init.js.
// This ensures that the auth object exists before we try to use it.
document.addEventListener("firebase-ready", () => {
  console.log("Firebase is ready. Checking authentication for this page.");
  // Hide the body immediately before checking auth state to prevent flicker
  document.body.style.display = "none";

  // The onAuthStateChanged listener will fire immediately with the current state.
  // We only need to call this once, and the callback will handle the rest.
  window.firebaseAuth.onAuthStateChanged((user) => {
    handleAuthStatus(user);
  });
});
