import { renderOrderSummary } from "./checkout/orderSummary.js";
import { renderPaymentSummary } from "./checkout/paymentSummary.js";

// Main initialization function that can be called from cart.html
export default async function initCheckout() {
  try {
    console.log("Initializing checkout...");

    // Render the order summary and payment summary
    await Promise.all([renderOrderSummary(), renderPaymentSummary()]);

    console.log("Checkout initialization complete");
    return true;
  } catch (error) {
    console.error("Error initializing checkout:", error);

    // Show error message to user
    const cartList = document.querySelector(".cart--product--list");
    const cartSummary = document.querySelector(".cart--summary");

    // Create error message
    const errorMessage = document.createElement("div");
    errorMessage.className = "error-message";
    errorMessage.style.padding = "20px";
    errorMessage.style.textAlign = "center";
    errorMessage.style.color = "#721c24";
    errorMessage.style.backgroundColor = "#f8d7da";
    errorMessage.style.border = "1px solid #f5c6cb";
    errorMessage.style.borderRadius = "4px";
    errorMessage.style.margin = "20px";
    errorMessage.innerHTML = `
      <p style="margin: 0 0 15px 0;">Error loading your cart: ${
        error.message || "Unknown error"
      }</p>
      <button onclick="window.location.reload()" class="btn btn-outline" style="margin-top: 10px;">
        <i class="fas fa-sync-alt"></i> Retry
      </button>
    `;

    // Insert error message
    if (cartList) {
      cartList.innerHTML = "";
      cartList.appendChild(errorMessage);
      cartList.style.display = "block";
    } else {
      document.body.prepend(errorMessage);
    }

    // Clear any skeleton loaders
    const skeleton = document.getElementById("skeletonLoader");
    if (skeleton) {
      skeleton.style.display = "none";
    }

    throw error; // Re-throw to allow cart.html to handle the error
  }
}

initCheckout();
