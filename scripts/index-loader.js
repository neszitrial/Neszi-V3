// script.js
document.addEventListener("DOMContentLoaded", () => {
  // Get the elements for the loader and content
  const loaderContainer = document.getElementById("loader-container");
  const mainContent = document.getElementById("main-content");

  // Show the skeleton loader by default when the page loads
  loaderContainer.style.display = "block";
  mainContent.classList.add("content-hidden");

  // Listen for the custom event from firebase-init.js
  document.addEventListener("firebase-ready", () => {
    console.log("[script.js] Firebase is ready. Checking auth state...");

    // Now that Firebase is ready, attach the auth state listener
    window.firebaseAuth.onAuthStateChanged((user) => {
      // This callback fires immediately after the listener is set up
      // and whenever the user's sign-in state changes.
      console.log("[script.js] Auth state changed. User:", user);

      // We only need to show the content and hide the loader once
      // the initial auth state is known.
      if (loaderContainer.style.display !== "none") {
        // Hide the loader
        loaderContainer.style.display = "none";

        // Show the main content
        mainContent.classList.remove("content-hidden");
        mainContent.classList.add("content-visible");
      }
    });
  });

  // You can also add a listener for the firebase-error event
  document.addEventListener("firebase-error", (e) => {
    console.error("[script.js] Firebase initialization failed:", e.detail);
    // You might want to hide the loader and show an error message instead
    loaderContainer.style.display = "none";
    // Example: Display a user-friendly error message
    // mainContent.innerHTML = '<h1>Error loading content. Please try again later.</h1>';
    // mainContent.classList.remove('content-hidden');
    // mainContent.classList.add('content-visible');
  });
});
