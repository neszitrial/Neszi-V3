// scripts/contact-loader.js

document.addEventListener("DOMContentLoaded", () => {
  const loadingSkeleton = document.getElementById("contact-skeleton");
  const contactContent = document.getElementById("contact-content-container");

  // Listen for the custom event from firebase-init.js
  document.addEventListener("firebase-ready", () => {
    // Hide the skeleton and show the actual content after Firebase is ready
    if (loadingSkeleton && contactContent) {
      // Simulate a small delay for a smoother transition
      setTimeout(() => {
        loadingSkeleton.classList.add("hidden");
        contactContent.classList.remove("hidden");
      }, 500); // 500ms delay
    }
  });

  // Optional: If Firebase is not needed for this page, you can just
  // hide the skeleton on DOMContentLoaded
  // Or handle a timeout if the firebase-ready event never fires
  setTimeout(() => {
    if (loadingSkeleton && !loadingSkeleton.classList.contains("hidden")) {
      console.warn("Firebase-ready event timed out. Showing content anyway.");
      loadingSkeleton.classList.add("hidden");
      contactContent.classList.remove("hidden");
    }
  }, 3000); // Wait up to 3 seconds for Firebase to load
});
