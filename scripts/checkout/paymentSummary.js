import { cartInstance, calculateTotalCartQuantity } from "../../data/cart.js";
import { getProductById as getProduct } from "../../data/product.js";
import formatCurrency from "../utils/moneyFormatter.js";
import { showToast } from "../utils/alert.js"; // Import sweetalert toast

function showSkeletonLoader() {
  const cartContainer = document.querySelector(".cart--summary");

  if (cartContainer) {
    cartContainer.innerHTML = `
      <h3>Order Summary</h3>
      <div class="skeleton-summary">
        <div class="skeleton-line"></div>
        <div class="skeleton-line short"></div>
        <div class="skeleton-line"></div>
        <div class="skeleton-line short"></div>
        <div class="skeleton-line total"></div>
      </div>
    `;
  }

  return new Promise((resolve) => setTimeout(resolve, 350)); // 350ms delay
}

export async function renderPaymentSummary() {
  const cartContainer = document.querySelector(".cart--summary");

  // Empty cart state
  if (!cartInstance.cart || cartInstance.cart.length === 0) {
    cartContainer.innerHTML = `
      <h3>Order Summary</h3>
      <div class="summary--item">
        <span>Items (0)</span>
        <span>$0.00</span>
      </div>
      <div class="summary--item">
        <span>Shipping</span>
        <span class="free--shipping">Free</span>
      </div>
      <div class="summary--item">
        <span>Tax (16%)</span>
        <span>$0.00</span>
      </div>
      <div class="summary--total">
        <span>Total</span>
        <span>$0.00</span>
      </div>
      <p class="shipping--info">
        <i class="fas fa-truck"></i> Free shipping on orders over $100
      </p>
    `;
    return;
  }

  // Show skeleton while fetching data
  showSkeletonLoader();

  let subTotalCents = 0;
  let hasInvalidProducts = false;

  const productResults = await Promise.all(
    cartInstance.cart.map(async (cartItem) => {
      try {
        const product = await getProduct(cartItem.productId);
        return { cartItem, product };
      } catch {
        return { cartItem, product: null };
      }
    })
  );

  for (const { cartItem, product } of productResults) {
    if (product) {
      subTotalCents += product.priceCents * cartItem.quantity;
    } else {
      hasInvalidProducts = true;
    }
  }

  const taxCents = (16 * subTotalCents) / 100;
  const totalCents = subTotalCents + taxCents;

  const paymentSummaryHTML = `
    <h3>Order Summary</h3>
    <div class="summary--item">
      <span>Items (${calculateTotalCartQuantity()})</span>
      <span>$${formatCurrency(subTotalCents)}</span>
    </div>
    <div class="summary--item">
      <span>Shipping</span>
      <span class="free--shipping">Free</span>
    </div>
    <div class="summary--item">
      <span>Tax (16%)</span>
      <span>$${formatCurrency(taxCents)}</span>
    </div>
    <div class="summary--total">
      <span>Total</span>
      <span>$${formatCurrency(totalCents)}</span>
    </div>
    <button class="btn btn--primary proceed-checkout-btn">Proceed to Checkout</button>
    <button class="btn btn--secondary continue-shopping-btn">Continue Shopping</button>
    <p class="shipping--info">
      <i class="fas fa-truck"></i> Free shipping on orders over $100
    </p>
  `;

  cartContainer.innerHTML = paymentSummaryHTML;

  // Handle Continue Shopping
  const continueShoppingButton = document.querySelector(
    ".continue-shopping-btn"
  );
  if (continueShoppingButton) {
    continueShoppingButton.addEventListener("click", () => {
      window.location.href = "/pages/shop.html";
    });
  }

  // Handle Checkout with validation
  const checkoutButton = document.querySelector(".proceed-checkout-btn");
  if (checkoutButton) {
    checkoutButton.addEventListener("click", (e) => {
      e.preventDefault();

      if (!cartInstance.cart || cartInstance.cart.length === 0) {
        showToast("Your cart is empty.", "error");
        return;
      }

      if (hasInvalidProducts) {
        showToast("Some products are no longer available.", "error");
        return;
      }

      // Redirect if all is valid
      window.location.href = "/pages/place-order.html";
    });
  }
}

// Auto render
document.addEventListener("DOMContentLoaded", () => {
  renderPaymentSummary();
});
