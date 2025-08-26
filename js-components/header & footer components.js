// headers.js

import { showToast } from "../scripts/utils/alert.js";

class MainHeader extends HTMLElement {
  isUserAuthenticated = false;
  isAuthCheckComplete = false;

  connectedCallback() {
    this.render();
    this.setupEventListeners();
    this.checkAuthState();
    this.setupThemeToggle();
  }

  // Refactored render method to only update necessary parts
  render(isLoggedIn = false, username = "User", updateOnly = false) {
    const loginLink = isLoggedIn
      ? `
            <div class="user-profile-dropdown icon--button">
                <img src="/img/icons/user-profile-96.png" alt="User profile" />
                <div class="dropdown-content">
                    <span class="user-name">Hello, ${username}</span>
                    <a href="/pages/account.html">My Account</a>
                    <button class="logout-btn">Logout</button>
                </div>
            </div>
        `
      : `
            <a href="/pages/login.html" class="login--link icon--button">
                <img src="/img/icons/authentication-96.png" alt="Authentication" />
            </a>
        `;

    if (updateOnly) {
      // Find the existing action container and replace only the login link
      const navActions = this.querySelector(".nav--actions");
      const existingLoginLink = navActions.querySelector(
        ".user-profile-dropdown, .login--link"
      );
      if (existingLoginLink) {
        existingLoginLink.outerHTML = loginLink;
      }
      return;
    }

    // Full render (only on first load)
    this.innerHTML = `
        <header class="main--header">
            <div class="header--container">
                <nav class="main--nav">
                    <a href="/" class="logo">
                        <img src="/img/icons/neszi-haven-high-resolution-logo-grayscale-transparent.png" alt="" id="logo--icon" />
                        <span>Neszi</span>
                    </a>
                    <ul class="nav--links" id="navLinks">
                        <li><a href="/index.html">Home</a></li>
                        <li><a href="/pages/shop.html">Shop</a></li>
                        <li><a href="/pages/about.html">About</a></li>
                        <li><a href="/pages/contact.html">Contact</a></li>
                    </ul>
                    <div class="nav--actions">
                        ${loginLink}
                        <a href="#" class="cart--link icon--button">
                            <img src="/img/icons/shopping-cart.png" alt="Shopping cart" />
                            <span class="cart--count js-cart-quantity" style='opacity:0;'>0</span>
                        </a>
                        <button type="button" class="dark-mode-toggle icon--button" aria-label="Toggle Dark Mode">
                            <img src="/img/icons/dark-mode.png" alt="dark mode toggle" />
                        </button>
                    </div>
                    <div class="menu-toggle" id="menuToggle">
                        <span></span>
                        <span></span>
                        <span></span>
                    </div>
                </nav>
            </div>
        </header>
    `;

    const links = this.querySelectorAll(".nav--links a");
    const currentPath = window.location.pathname.replace(/^\/+/, "");
    links.forEach((link) => {
      const linkPath = link.getAttribute("href").replace(/^\/+/, "");
      const isActive =
        (linkPath === "" && currentPath === "index.html") ||
        (linkPath !== "" && currentPath.endsWith(linkPath));
      link.classList.toggle("active", isActive);
    });
  }

  setupEventListeners() {
    this.addEventListener("click", async (e) => {
      const menuToggle = this.querySelector("#menuToggle");
      const navLinks = this.querySelector("#navLinks");

      if (e.target.closest("#menuToggle")) {
        e.preventDefault();
        menuToggle.classList.toggle("open");
        navLinks.classList.toggle("open");
      }

      if (e.target.closest(".logout-btn")) {
        e.preventDefault();
        const popUp = document.querySelector("custom-pop-up");
        if (window.firebaseAuth && popUp) {
          try {
            await window.firebaseAuth.signOut();
            localStorage.removeItem("userData");
            showToast("Logout successful!", "success");
            popUp.show({
              title: "Logout Successful!",
              message: "You have logged out. Goodbye!",
              iconClass: "bx bxs-heart",
              buttonText: "",
              buttonUrl: "",
            });
            this.render(false, "User", true); // Pass `updateOnly: true`
            this.isUserAuthenticated = false;
          } catch (error) {
            console.error("Error during logout:", error);
            showToast("Logout failed. Please try again.", "error");
          }
        }
      }

      if (e.target.closest(".cart--link")) {
        e.preventDefault();

        if (!this.isAuthCheckComplete) {
          console.warn("Authentication state not yet confirmed. Please wait.");
          return;
        }

        if (this.isUserAuthenticated) {
          window.location.href = "/pages/cart.html";
        } else {
          let popUp = document.querySelector("custom-pop-up");
          if (!popUp) {
            popUp = document.createElement("custom-pop-up");
            document.body.appendChild(popUp);
          }

          popUp.show({
            title: "Access Restricted",
            message: "You must be logged in to view your cart.",
            iconClass: "bx bxs-lock-alt",
            buttonText: "Go to Login",
            buttonUrl: "/pages/login.html",
          });
        }
      }
    });
  }

  setupThemeToggle() {
    // Only get the button once
    const toggleButton = this.querySelector(".dark-mode-toggle");
    const toggleIcon = toggleButton ? toggleButton.querySelector("img") : null;

    // Apply theme on initial load
    const isDark = localStorage.getItem("theme") === "dark";
    document.body.classList.toggle("dark-mode", isDark);
    if (toggleIcon) {
      toggleIcon.src = isDark
        ? "/img/icons/light-mode.png"
        : "/img/icons/dark-mode.png";
      toggleIcon.alt = isDark ? "light mode toggle" : "dark mode toggle";
    }

    // Add click listener
    if (toggleButton) {
      toggleButton.addEventListener("click", () => {
        const currentTheme = document.body.classList.contains("dark-mode")
          ? "light"
          : "dark";
        localStorage.setItem("theme", currentTheme);
        document.body.classList.toggle("dark-mode");
        const newIsDark = document.body.classList.contains("dark-mode");

        // Update the button image without re-rendering the whole header
        if (toggleIcon) {
          toggleIcon.src = newIsDark
            ? "/img/icons/light-mode.png"
            : "/img/icons/dark-mode.png";
          toggleIcon.alt = newIsDark ? "light mode toggle" : "dark mode toggle";
        }
      });
    }
  }

  checkAuthState() {
    document.addEventListener("firebase-ready", () => {
      if (window.firebaseAuth && window.firebaseAuth.auth) {
        window.firebaseAuth.onAuthStateChanged((user) => {
          this.isAuthCheckComplete = true;

          if (user) {
            this.isUserAuthenticated = true;
            const storedUser = localStorage.getItem("userData");
            const username =
              user.displayName || user.email.split("@")[0] || "User";
            if (storedUser) {
              const userData = JSON.parse(storedUser);
              this.render(
                true,
                userData.username || userData.name || username,
                true
              ); // Pass `updateOnly: true`
            } else {
              this.render(true, username, true); // Pass `updateOnly: true`
            }
          } else {
            this.isUserAuthenticated = false;
            localStorage.removeItem("userData");
            this.render(false, "User", true); // Pass `updateOnly: true`
          }
        });
      } else {
        console.error("Firebase auth is not available on the window object.");
        this.render(false);
        this.isAuthCheckComplete = true;
      }
    });
  }
}

customElements.define("main-header", MainHeader);

class MainFooter extends HTMLElement {
  connectedCallback() {
    this.innerHTML = `
        <footer class="main--footer">
            <div class="footer--container">
                <div class="footer--grid">
                    <div class="footer--column">
                        <a href="/" class="logo footer--logo">
                            <img
                                src="/img/icons/shopaholic-icon-light.png"
                                alt=""
                                id="footer--logo--icon"
                            />
                            <span>Neszi</span>
                        </a>
                        <p>
                            Your trusted partner for premium electronics and computers with
                            exceptional service.
                        </p>
                        <div class="footer--socialLinks">
                            <a href="/" aria-label="Twitter">
                                <img src="/img/icons/twitter-squared.png" alt="Twitter icon" />
                            </a>
                            <a href="/" aria-label="Facebook">
                                <img src="/img/icons/facebook.png" alt="Facebook icon" />
                            </a>
                            <a href="/" aria-label="Instagram">
                                <img src="/img/icons/instagram.png" alt="Instagram icon" />
                            </a>
                        </div>
                    </div>
                    <div class="footer--column">
                        <h4>Shop</h4>
                        <ul>
                            <li><a href="#">Laptops</a></li>
                            <li><a href="#">Printers</a></li>
                            <li><a href="#">Projectors</a></li>
                            <li><a href="#">Accessories</a></li>
                        </ul>
                    </div>
                    <div class="footer--column">
                        <h4>Support</h4>
                        <ul>
                            <li><a href="#">Help Center</a></li>
                            <li><a href="#">Returns</a></li>
                            <li><a href="#">Warranty</a></li>
                            <li><a href="#">Contact Us</a></li>
                        </ul>
                    </div>
                    <div class="footer--column">
                        <h4>Company</h4>
                        <ul>
                            <li><a href="#">About Us</a></li>
                            <li><a href="#">Careers</a></li>
                            <li><a href="#">Privacy Policy</a></li>
                            <li><a href="#">Terms of Service</a></li>
                        </ul>
                    </div>
                </div>
                <div class="footer-bottom">
                    <p>&copy; 2025 Pawa Electronics. All rights reserved.</p>
                </div>
            </div>
        </footer>
    `;
  }
}
customElements.define("main-footer", MainFooter);
