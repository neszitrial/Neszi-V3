// scripts/orders.js

// Ensure the popUp element is available to all functions
const popUp = document.querySelector("custom-pop-up");

// It's a good practice to use a utility function for formatting money
// We'll assume this utility exists and is correctly imported
import formatCurrency from "./utils/moneyFormatter.js";
import { fetchOrders } from "../data/orders.js";

// Function to render a single order card
function renderOrderCard(order) {
  const orderDate = new Date(order.orderDate).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const mpesaIcon =
    order.paymentMethod.toLowerCase() === "m-pesa"
      ? '<i class="fa-solid fa-mobile-screen-button"></i>'
      : "";

  const itemHtml = order.items
    .map((item) => {
      // Access the delivery date from the order item itself, as per the backend response
      const deliveryDate = new Date(
        item.estimated_delivery_time
      ).toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      });
      return `
    <div class="order-item">
      <img src="/img/products/${item.imageUrl}" alt="${item.name}" class="product-image">
      <div class="item-details">
        <h4>${item.name}</h4>
        <p>Arriving on: <span style="font-weight: 500;">${deliveryDate}</span></p>
        <p>Quantity: ${item.quantity}</p>
        <button class="btn btn--secondary rebuy-btn">
          <i class="fa-solid fa-rotate-right"></i> Buy it again
        </button>
      </div>
      <button class="btn btn--primary track-btn">
        <i class="fa-solid fa-truck-fast"></i> Track package
      </button>
    </div>
  `;
    })
    .join("");

  return `
    <div class="order-card">
      <div class="order-card-header">
        <div>
          Order Placed: <span>${orderDate}</span>
        </div>
        <div>
          Total: <span>$${formatCurrency(order.totalCostCents)}</span>
        </div>
        <div>
          Order ID: <span>${order.id.split("-")[0]}</span>
        </div>
      </div>
      <div class="order-card-body">
        ${itemHtml}
      </div>
      <div class="order-card-footer">
        <span class="status-badge status-${order.status}">${order.status}</span>
        <div class="payment-info">
          ${mpesaIcon}
          Payment: ${order.paymentMethod}
        </div>
        <button class="view-details-btn" data-order-id="${
          order.id
        }">View Details</button>
      </div>
    </div>
  `;
}

// Function to generate the full popup message with order details
function generatePopUpMessage(order) {
  const orderDate = new Date(order.orderDate).toLocaleString();
  const total = `$${formatCurrency(order.totalCents)}`; // Use totalCents from the order object
  const itemsList = order.items
    .map((item) => {
      const deliveryDate = new Date(
        item.estimated_delivery_time
      ).toLocaleDateString();
      return `<li>${item.name} x ${item.quantity} (Arriving: ${deliveryDate})</li>`;
    })
    .join("");

  const deliveryInfo = order.deliveryInfo;
  const deliveryAddressHtml = deliveryInfo
    ? `
      ${deliveryInfo.street || "N/A"}, ${deliveryInfo.city || "N/A"}, ${
        deliveryInfo.country || "N/A"
      }<br>
      Phone: ${deliveryInfo.phone || "N/A"}<br>
      Email: ${deliveryInfo.email || "N/A"}<br>
    `
    : "No delivery information available.<br>";

  return `
    <strong>Order ID:</strong> ${order.id}<br>
    <strong>Order Placed:</strong> ${orderDate}<br>
    <strong>Total Cost:</strong> ${total}<br>
    <strong>Status:</strong> <span class="status-badge status-${order.status}">${order.status}</span><br>
    <br>
    <strong>Delivery Information:</strong><br>
    ${deliveryAddressHtml}
    <br>
    <strong>Items Ordered:</strong>
    <ul>${itemsList}</ul>
  `;
}

// Main rendering function
function renderOrders(ordersToRender) {
  const ordersListElement = document.querySelector(".js-orders-list");
  const emptyStateElement = document.querySelector(".empty-orders-placeholder");

  if (!ordersToRender || ordersToRender.length === 0) {
    ordersListElement.innerHTML = "";
    emptyStateElement.style.display = "flex";
  } else {
    emptyStateElement.style.display = "none";
    ordersListElement.innerHTML = ordersToRender.map(renderOrderCard).join("");

    ordersListElement
      .querySelectorAll(".view-details-btn")
      .forEach((button) => {
        button.addEventListener("click", (e) => {
          const orderId = e.target.dataset.orderId;
          const selectedOrder = ordersToRender.find(
            (order) => order.id === orderId
          );

          if (selectedOrder) {
            popUp.show({
              title: "Order Details",
              message: generatePopUpMessage(selectedOrder),
              iconClass: "fa-solid fa-list-check",
              buttonText: null,
              buttonUrl: null,
            });
          }
        });
      });
  }
}

// Event listener for the filter dropdown
document.addEventListener("DOMContentLoaded", () => {
  const filterDropdown = document.querySelector("#order-status");
  let allOrders = []; // Store all orders here

  // Wait for firebase to be ready before fetching orders
  document.addEventListener("firebase-ready", async () => {
    allOrders = await fetchOrders();
    renderOrders(allOrders);
  });

  filterDropdown.addEventListener("change", (e) => {
    const selectedStatus = e.target.value;

    if (selectedStatus === "all") {
      renderOrders(allOrders);
    } else {
      const filteredOrders = allOrders.filter(
        (order) => order.status.toLowerCase() === selectedStatus.toLowerCase()
      );
      renderOrders(filteredOrders);
    }
  });
});
