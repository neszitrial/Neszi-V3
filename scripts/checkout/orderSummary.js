import { cartInstance } from "../../data/cart.js";
import { getProductById as getProduct } from "../../data/product.js";
import { deliveryOptions } from "../../data/deliveryOptions.js";
import { renderPaymentSummary } from "./paymentSummary.js";
import formatCurrency from "../utils/moneyFormatter.js";
import dayjs from "https://unpkg.com/supersimpledev@8.5.0/dayjs/esm/index.js";
import { showToast } from "../utils/alert.js";

function showSkeletonLoader() {
  const cartList = document.querySelector(".cart--product--list");
  const summaryContainer = document.querySelector(".cart--summary");

  if (cartList) {
    cartList.innerHTML = `
      <div class="skeleton-item"></div>
      <div class="skeleton-item"></div>
    `;
  }

  if (summaryContainer) {
    summaryContainer.innerHTML = `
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

export async function renderOrderSummary() {
  await showSkeletonLoader(); // ✅ This ensures skeleton is shown before fetching products
  const cartList = document.querySelector(".cart--product--list");

  if (!cartInstance.cart || cartInstance.cart.length === 0) {
    if (cartList) {
      cartList.innerHTML = `
        <div class="empty-cart-message" style="display: flex; flex-direction: column; align-items: center; padding: 40px; text-align: center;">
          <i class="fas fa-shopping-cart fa-3x" style="margin-bottom: 20px; color: #6c757d;"></i>
          <p style="font-size: 1.2rem; margin-bottom: 20px;">Your cart is empty.</p>
          <a href="/pages/shop.html" class="btn btn--primary">Continue Shopping</a>
        </div>
      `;
    }
    await renderPaymentSummary();
    return;
  }

  function deliveryOptionsHTML() {
    let html = "";
    deliveryOptions.forEach((option) => {
      let deliveryDate = dayjs().add(option.deliveryDays, "day");
      while (deliveryDate.day() === 0 || deliveryDate.day() === 6) {
        deliveryDate = deliveryDate.add(1, "day");
      }
      html += `<div style="color: rgba(108, 220, 125, 1); font-size: 0.9rem; margin-top: 10px;" class="delivery-date">Delivery date: ${deliveryDate.format(
        "dddd, MMMM D"
      )}</div>`;
    });
    return html;
  }

  let cartSummaryHTML = "";

  // Fetch products concurrently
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
      cartSummaryHTML += `
        <div class="cart--product--card js-cart-item-container-${product.id}">
          <div class="cart--product--image">
            <img src="/img/${product.image.slice(7)}" alt="${product.name}" />
          </div>
          <div class="cart--product--details">
            ${deliveryOptionsHTML()}
            <h3 class="cart--product--name">${product.name}</h3>
            <p class="cart--product--description">Product description. To be added in the products information</p>
            <div class="cart--quantity--controls" data-product-id="${
              product.id
            }">
              <button class="cart--quantity--button js-minus-button">-</button>
              <span class="cart--quantity">${cartItem.quantity}</span>
              <button class="cart--quantity--button js-plus-button">+</button>
            </div>
            <a href="#" class="cart--remove--item js--delete-link" data-product-id="${
              product.id
            }">
              <i class="fas fa-trash-alt"></i> Remove
            </a>
          </div>
          <div class="cart--product--price js-product-price" data-product-id="${
            product.id
          }">
            $${formatCurrency(product.priceCents * cartItem.quantity)}
          </div>
        </div>
      `;
    } else {
      cartSummaryHTML += `
        <div class="cart--product--card js-cart-item-container-${cartItem.productId}">
          <div class="cart--product--details">
            <h3 class="cart--product--name">Product Not Found</h3>
            <p class="cart--product--description">This product is no longer available.</p>
            <a href="#" class="cart--remove--item js--delete-link" data-product-id="${cartItem.productId}">
              <i class="fas fa-trash-alt"></i> Remove
            </a>
          </div>
        </div>
      `;
    }
  }

  cartList.innerHTML = cartSummaryHTML;

  // Delete product handler
  document.querySelectorAll(".js--delete-link").forEach((delLink) => {
    delLink.addEventListener("click", async (e) => {
      e.preventDefault();
      const productId = delLink.dataset.productId;
      await showSkeletonLoader(); // show + delay
      cartInstance.removeFromCart(productId);
      await renderOrderSummary();
      await renderPaymentSummary();
      showToast("Product deleted", "warning");
    });
  });

  // Quantity change handlers with debounce disabling buttons
  document.querySelectorAll(".cart--quantity--controls").forEach((controls) => {
    const minusBtn = controls.querySelector(".js-minus-button");
    const plusBtn = controls.querySelector(".js-plus-button");
    const productId = controls.dataset.productId;

    const disableButtons = (disable) => {
      plusBtn.disabled = disable;
      minusBtn.disabled = disable;
    };

    plusBtn.addEventListener("click", async (e) => {
      e.preventDefault();
      disableButtons(true);
      await showSkeletonLoader(); // 👈 this is now awaited

      const currentQty =
        cartInstance.cart.find((i) => i.productId === productId)?.quantity || 0;
      cartInstance.updateItemQuantity(productId, currentQty + 1);
      await renderOrderSummary();
      await renderPaymentSummary();
      showToast("Quantity increased");
      disableButtons(false);
    });

    minusBtn.addEventListener("click", async (e) => {
      e.preventDefault();
      disableButtons(true);
      await showSkeletonLoader(); // 👈 this is now awaited
      const currentQty =
        cartInstance.cart.find((i) => i.productId === productId)?.quantity || 1;
      if (currentQty > 1) {
        cartInstance.updateItemQuantity(productId, currentQty - 1);
        await renderOrderSummary();
        await renderPaymentSummary();
        showToast("Quantity decreased");
      } else {
        // If quantity goes below 1, remove the product
        cartInstance.removeFromCart(productId);
        await renderOrderSummary();
        await renderPaymentSummary();
        showToast("Product deleted", "warning");
      }
      disableButtons(false);
    });
  });
}
