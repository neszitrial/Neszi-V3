// scripts/place-order.js

import {
  cartInstance,
  calculateTotalCartQuantity,
  emptyCart,
} from "../data/cart.js";
import { getProductById as getProduct } from "../data/product.js";
import formatCurrency from "./utils/moneyFormatter.js";
import { showToast } from "./utils/alert.js";

// A small utility to get the user's data from localStorage
function getAuthUserFromLocalStorage() {
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key.startsWith("firebase:authUser")) {
      const value = localStorage.getItem(key);
      try {
        return JSON.parse(value);
      } catch (e) {
        console.error("Error parsing user data from localStorage:", e);
        return null;
      }
    }
  }
  return null;
}

// Function to fetch the user's profile from the backend
async function fetchUserProfile(userId) {
  try {
    const idToken = await window.firebaseAuth.auth.currentUser.getIdToken();
    const response = await fetch(`https://neszi-backend.onrender.com/api/users/${userId}`, {
      headers: {
        Authorization: `Bearer ${idToken}`,
      },
    });

    if (!response.ok) {
      throw new Error("Failed to fetch user profile.");
    }
    return response.json();
  } catch (error) {
    console.error("Error fetching user profile:", error);
    return null;
  }
}

// Function to populate the delivery form with user data
async function renderDeliveryInfo() {
  const authUser = getAuthUserFromLocalStorage();
  if (!authUser) {
    showToast("Authentication Error. Please log in again.", "error");
    // Redirect to login if user data isn't in local storage
    window.location.href = "/pages/login.html";
    return;
  }

  const userProfile = await fetchUserProfile(authUser.uid);
  const form = document.getElementById("delivery-form");

  if (form) {
    form.querySelector("#first-name").value =
      userProfile.name.split(" ")[0] || "";
    form.querySelector("#last-name").value =
      userProfile.name.split(" ")[1] || "";
    form.querySelector("#email").value = userProfile.email;
    form.querySelector("#phone").value = userProfile.phone || "";
    form.querySelector("#street").value = userProfile.street || "";
    form.querySelector("#city").value = userProfile.city || "";
    form.querySelector("#zipcode").value = userProfile.zip || "";
    form.querySelector("#country").value = userProfile.country || "Kenya";
  }
}

// Function to render the order summary
async function renderOrderSummary() {
  const summaryList = document.querySelector(".summary--items-list");
  const subtotalElem = document.querySelector(".js-subtotal-price");
  const taxElem = document.querySelector(".js-tax-price");
  const totalElem = document.querySelector(".js-total-price");

  if (!cartInstance.cart || cartInstance.cart.length === 0) {
    showToast("Your cart is empty.", "error");
    window.location.href = "/pages/cart.html";
    return;
  }

  let subTotalCents = 0;
  let summaryHTML = "";

  const productResults = await Promise.all(
    cartInstance.cart.map(async (cartItem) => {
      const product = await getProduct(cartItem.productId);
      return { cartItem, product };
    })
  );

  for (const { cartItem, product } of productResults) {
    if (product) {
      subTotalCents += product.priceCents * cartItem.quantity;
      summaryHTML += `
        <div class="summary--item product-summary">
          <span>${product.name} x ${cartItem.quantity}</span>
          <span>$${formatCurrency(
            product.priceCents * cartItem.quantity
          )}</span>
        </div>
      `;
    }
  }

  const taxCents = (16 * subTotalCents) / 100;
  const totalCents = subTotalCents + taxCents;

  summaryList.innerHTML = summaryHTML;
  subtotalElem.textContent = `$${formatCurrency(subTotalCents)}`;
  taxElem.textContent = `$${formatCurrency(taxCents)}`;
  totalElem.textContent = `$${formatCurrency(totalCents)}`;
}

// Function to handle the "Place Order" button click
async function handlePlaceOrder() {
  const popUp = document.querySelector("custom-pop-up");

  document
    .querySelector(".place-order-btn")
    .addEventListener("click", async (e) => {
      e.preventDefault();

      const form = document.getElementById("delivery-form");
      if (!form.checkValidity()) {
        showToast("Please fill out all required fields.", "error");
        form.reportValidity();
        return;
      }

      // Get form data
      const formData = new FormData(form);
      const deliveryAddress = {
        firstName: formData.get("firstName"),
        lastName: formData.get("lastName"),
        email: formData.get("email"),
        phone: formData.get("phone"),
        street: formData.get("street"),
        city: formData.get("city"),
        zip: formData.get("zipCode"),
        country: formData.get("country"),
      };

      // Get cart and user info
      const authUser = getAuthUserFromLocalStorage();
      const subtotalCents =
        parseFloat(
          document
            .querySelector(".js-subtotal-price")
            .textContent.replace(/[^0-9.-]+/g, "")
        ) * 100;
      const taxCents =
        parseFloat(
          document
            .querySelector(".js-tax-price")
            .textContent.replace(/[^0-9.-]+/g, "")
        ) * 100;
      const totalCents =
        parseFloat(
          document
            .querySelector(".js-total-price")
            .textContent.replace(/[^0-9.-]+/g, "")
        ) * 100;

      const orderData = {
        userId: authUser.uid,
        cartItems: cartInstance.cart,
        deliveryAddress,
        subtotalCents,
        taxCents,
        totalCents,
        paymentMethod: "mpesa", // Hardcoding for now, as it's the only option
      };

      // Placeholder for backend API call to create the order
      try {
        const idToken = await window.firebaseAuth.auth.currentUser.getIdToken();
        const response = await fetch("https://neszi-backend.onrender.com/api/orders", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${idToken}`,
          },
          body: JSON.stringify(orderData),
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error || "Failed to place order.");
        }

        const responseData = await response.json();
        // The server sends a more descriptive message now
        showToast(responseData.message, "success");

        ("Processing...");

        // Redirect after a few seconds to let the user read the toast
        // setTimeout(() => {
        //   window.location.href = `/pages/orders.html?orderId=${responseData.orderId}`;
        // }, 4000);
        // Instead of showing a toast and redirecting, display the custom pop-up
        popUp.show({
          title: "Order Placed Successfully!",
          message: `Your order has been created and is awaiting payment confirmation.<br><br><b>Your M-Pesa STK push request is on its way.</b><br><br>`,
          iconClass: "fas fa-check-circle success-icon",
          buttonText: "Go to My Orders",
          buttonUrl: `/pages/orders.html?orderId=${responseData.orderId}`,
        });

        // Call the emptyCart function to clear the cart
        emptyCart();

        // The button can be re-enabled by the user closing the pop-up, but for now
        // we'll leave it disabled to prevent re-submitting the same order
        document.querySelector(".place-order-btn").disabled = true;
        document.querySelector(".place-order-btn").textContent = "Success!";
      } catch (error) {
        console.error("Error placing order:", error);
        const errorMsg = error.response
          ? (await error.response.json()).details
          : error.message || "Something went wrong. Please try again.";
        showToast(errorMsg, "error");
        // Re-enable the button if an error occurs
        document.querySelector(".place-order-btn").disabled = false;
        document.querySelector(".place-order-btn").textContent = "Place Order";
      }
    });
}

// Function to handle payment option selection
function handlePaymentOptions() {
  const paymentOptions = document.querySelectorAll(".payment-option");
  paymentOptions.forEach((option) => {
    option.addEventListener("click", () => {
      // Remove active class from all options
      paymentOptions.forEach((o) => o.classList.remove("active"));
      // Add active class to the clicked option
      option.classList.add("active");
      // You could update a hidden input or variable with the selected method
      // For now, we only have M-Pesa enabled.
    });
  });
}

// Initialize the page
document.addEventListener("DOMContentLoaded", async () => {
  // Add this line at the beginning of your script, or inside the DOMContentLoaded listener
  // Wait for the auth check to complete
  document.addEventListener("firebase-ready", async () => {
    // The auth handler will have redirected if the user is not logged in.
    // So if we're here, we can proceed.
    await renderDeliveryInfo();
    await renderOrderSummary();
    handlePlaceOrder();
    handlePaymentOptions();
  });
});
