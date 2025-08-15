// headers.js

import { showToast } from "../scripts/utils/alert.js";

class MainHeader extends HTMLElement {
  // Add a property to store the user's authentication status
  isUserAuthenticated = false;
  isAuthCheckComplete = false;

  connectedCallback() {
    this.render();
    this.setupEventListeners();
    this.checkAuthState();
  }

  render(isLoggedIn = false, username = "User") {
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
                            <a href="#" class="dark-mode-toggle icon--button" aria-label="Toggle Dark Mode">
                                <img src="/img/icons/dark-mode.png" alt="darkmode" />
                            </a>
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

    // ... (Highlight active link logic remains the same)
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
      // Logout logic
      if (e.target.closest(".logout-btn")) {
        e.preventDefault();
        // ... (logout logic remains the same)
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
            this.render(false);
            this.isUserAuthenticated = false; // Update the flag
          } catch (error) {
            console.error("Error during logout:", error);
            showToast("Logout failed. Please try again.", "error");
          }
        }
      }

      // Cart link logic
      if (e.target.closest(".cart--link")) {
        e.preventDefault();

        // Wait until the auth check is complete
        if (!this.isAuthCheckComplete) {
          console.warn("Authentication state not yet confirmed. Please wait.");
          // You could show a loading spinner here
          return;
        }

        if (this.isUserAuthenticated) {
          // If logged in, proceed to the cart page
          window.location.href = "/pages/cart.html";
        } else {
          // If not logged in, show the pop-up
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

  checkAuthState() {
    document.addEventListener("firebase-ready", () => {
      if (window.firebaseAuth && window.firebaseAuth.auth) {
        window.firebaseAuth.onAuthStateChanged((user) => {
          this.isAuthCheckComplete = true; // Auth check is now complete

          if (user) {
            this.isUserAuthenticated = true; // Set the flag
            const storedUser = localStorage.getItem("userData");
            const username =
              user.displayName || user.email.split("@")[0] || "User";
            if (storedUser) {
              const userData = JSON.parse(storedUser);
              this.render(true, userData.username || userData.name || username);
            } else {
              this.render(true, username);
            }
          } else {
            this.isUserAuthenticated = false; // Set the flag
            localStorage.removeItem("userData");
            this.render(false);
          }
        });
      } else {
        console.error("Firebase auth is not available on the window object.");
        this.render(false);
        this.isAuthCheckComplete = true; // Treat as complete even if there was an error
      }
    });
  }
}

customElements.define("main-header", MainHeader);

//Footer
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
                <span>Pawa</span>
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
