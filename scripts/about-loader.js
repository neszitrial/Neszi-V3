// scripts/about-loader.js

document.addEventListener("DOMContentLoaded", () => {
  const loadingSkeleton = document.getElementById("about-skeleton");
  const aboutContent = document.getElementById("about-content-container");

  // Listen for the custom event from firebase-init.js
  document.addEventListener("firebase-ready", () => {
    // Hide the skeleton and show the actual content after Firebase is ready
    if (loadingSkeleton && aboutContent) {
      // Use a brief timeout to allow for smooth transitions
      setTimeout(() => {
        loadingSkeleton.classList.add("hidden");
        aboutContent.classList.remove("hidden");
      }, 500); // 500ms delay for a better user experience
    }
  });

  // Optional: Timeout to show content even if Firebase event isn't caught
  setTimeout(() => {
    if (loadingSkeleton && !loadingSkeleton.classList.contains("hidden")) {
      console.warn(
        "Firebase-ready event timed out for the about page. Showing content anyway."
      );
      loadingSkeleton.classList.add("hidden");
      aboutContent.classList.remove("hidden");
    }
  }, 3000); // Wait up to 3 seconds
});
