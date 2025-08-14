import { showToast } from "./utils/alert.js";

const container = document.querySelector(".reg-container");
const registerBtn = document.querySelector(".register-btn");
const loginBtn = document.querySelector(".login-btn");

// Toggle between login and registration forms
registerBtn.addEventListener("click", () => {
  container.classList.add("active");
});

loginBtn.addEventListener("click", () => {
  container.classList.remove("active");
});

const redirectUser = () => {
  window.location.href = "../pages/shop.html";
};

// Event listener for when Firebase is ready
document.addEventListener("firebase-ready", () => {
  const firebaseAuth = window.firebaseAuth;

  const loginForm = document.getElementById("loginForm");
  const registerForm = document.getElementById("registerForm");

  const loginEmailInput = document.getElementById("loginEmail");
  const loginPasswordInput = document.getElementById("loginPassword");

  const registerUsernameInput = document.getElementById("registerUsername");
  const registerEmailInput = document.getElementById("registerEmail");
  const registerPasswordInput = document.getElementById("registerPassword");

  // Handle email/password registration
  registerForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const username = registerUsernameInput.value;
    const email = registerEmailInput.value;
    const password = registerPasswordInput.value;

    try {
      const userCredential = await firebaseAuth.signUpWithEmail(
        email,
        password
      );
      const user = userCredential.user;
      console.log("User registered with email:", user.email);

      // Send user data to the backend
      const backendUser = await firebaseAuth.createUserInBackend(
        user,
        username
      );
      console.log("User created in backend:", backendUser);

      // Redirect or show a success message
      showToast("Registration successful! \n You can now log in.", "success");
      container.classList.remove("active");
      registerForm.reset();

      // Add a delay before redirecting the user
      setTimeout(() => {
        redirectUser();
      }, 2000); // Redirect after 2 seconds (2000 milliseconds)
    } catch (error) {
      console.error("Error during registration:", error);
      showToast(error.message, "error");
    }
  });

  // Handle email/password login
  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const email = loginEmailInput.value;
    const password = loginPasswordInput.value;

    try {
      const userCredential = await firebaseAuth.signInWithEmail(
        email,
        password
      );
      const user = userCredential.user;
      console.log("User logged in:", user.email);
      showToast("Login successful!", "success");
      // Clear the form fields
      loginForm.reset();
      // Add a delay before redirecting the user
      setTimeout(() => {
        redirectUser();
      }, 2000); // Redirect after 2 seconds (2000 milliseconds)

      //  Get the ID token for the backend call
      const idToken = await user.getIdToken();
      // Fetch user information from your backend
      const backendResponse = await fetch(
        `https://neszi-backend.onrender.com/api/users/${user.uid}`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${idToken}`,
          },
        }
      );
      if (!backendResponse.ok) {
        throw new Error("Failed to fetch user data from backend.");
      }
      const backendUser = await backendResponse.json();
      console.log("User data from backend:", backendUser);

      // Store the user data in local storage
      localStorage.setItem("userData", JSON.stringify(backendUser));

      // Example of how to retrieve and use the data later
      // const storedUser = JSON.parse(localStorage.getItem("userData"));
      // console.log("Retrieved from local storage:", storedUser);
    } catch (error) {
      console.error("Error during login:", error);

      // Default message for unknown errors
      let userMessage = "An unknown error occurred. Please try again.";

      // Check for Firebase errors
      if (error.code) {
        switch (error.code) {
          case "auth/invalid-email":
            userMessage = "The email address is not valid.";
            break;
          case "auth/user-disabled":
            userMessage = "This user account has been disabled.";
            break;
          case "auth/user-not-found":
          case "auth/wrong-password":
          case "auth/invalid-credential":
            userMessage =
              "Invalid login credentials. Please check your email and password.";
            break;
          case "auth/internal-error":
            try {
              // Attempt to parse the nested JSON message
              const nestedError = JSON.parse(
                error.message.substring(error.message.indexOf("{"))
              );
              if (
                nestedError.error &&
                nestedError.error.message === "INVALID_LOGIN_CREDENTIALS"
              ) {
                userMessage =
                  "Invalid login credentials. Please check your email and password.";
              } else {
                userMessage = error.message;
              }
            } catch (e) {
              // If parsing fails, just use the original message
              userMessage = error.message;
            }
            break;
          default:
            userMessage = error.message;
            break;
        }
      }
      showToast(userMessage, "error");
    }
  });

  // --- REFACTORED SOCIAL LOGIN HANDLERS ---
  // A single listener for all social icon buttons
  const socialLoginButtons = document.querySelectorAll(".social-icon");

  const providerMethods = {
    google: firebaseAuth.signInWithGoogle,
    facebook: firebaseAuth.signInWithFacebook,
    // Add other providers here if you have them, e.g.,
    // twitter: firebaseAuth.signInWithTwitter,
  };

  socialLoginButtons.forEach((button) => {
    button.addEventListener("click", async (e) => {
      e.preventDefault();
      const provider = button.dataset.provider; // Get the provider from the data-provider attribute

      // Check if a valid provider method exists
      const signInMethod = providerMethods[provider];
      if (signInMethod) {
        await handleSocialLogin(signInMethod);
      } else {
        console.error(`Invalid social login provider: ${provider}`);
        showToast("An error occurred with the social login provider.", "error");
      }
    });
  });

  // The rest of your code remains the same...

  async function handleSocialLogin(signInMethod) {
    try {
      const userCredential = await signInMethod();
      const user = userCredential.user;

      // Safely check for additionalUserInfo
      const isNewUser = userCredential.additionalUserInfo
        ? userCredential.additionalUserInfo.isNewUser
        : false;

      // The isNewUser property is not guaranteed to be present on every
      // Firebase auth credential object. Instead, a more reliable way to
      // determine if a user is new is to check their creation time.
      const creationTime = user.metadata.creationTime;
      const lastSignInTime = user.metadata.lastSignInTime;
      const isNewUserCheck = creationTime === lastSignInTime;

      // Use the safer check
      if (isNewUserCheck) {
        await firebaseAuth.createUserInBackend(user);
        console.log("New social user created in backend.");
        showToast("Registration with social platform successful!", "success");
      } else {
        showToast("Login with social platform successful!", "success");
      }

      console.log("Social login successful:", user.email);

      setTimeout(() => {
        redirectUser();
      }, 2000); // Redirect after 2 seconds (2000 milliseconds)
    } catch (error) {
      console.error("Error during social login:", error);
      showToast(error.message, "error");
    }
  }

  // The rest of your code remains the same...
});

// Listen for authentication state changes (optional, but good practice)
document.addEventListener("firebase-ready", () => {
  window.firebaseAuth.onAuthStateChanged((user) => {
    if (user) {
      console.log("User is signed in:", user);
      showToast("You are already signed in!", "success");
      setTimeout(() => {
        redirectUser();
      }, 2000);
    } else {
      console.log("No user is signed in.");
    }
  });
});
