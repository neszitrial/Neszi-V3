class PopUp extends HTMLElement {
  connectedCallback() {
    this.render();
  }

  render() {
    this.innerHTML = `
      <div id="popup-modal" class="popup-container draggable" style="display:none;">
        <div class="popup-header">
          <h3 class="popup-title"></h3>
          <button class="close-popup-btn">&times;</button>
        </div>
        <div class="popup-content">
          <i class="popup-icon" style="font-size: 3vw;"></i>
          <p class="popup-message"></p>
          <div class="popup-actions">
            <a href="/pages/shop.html" class="popup-action-btn secondary-btn" style="display:none;">Continue Shopping</a>
            <a href="#" class="popup-action-btn primary-btn" style="display:none;"></a>
          </div>
        </div>
      </div>
    `;

    this.addDragFunctionality();

    this.querySelector(".close-popup-btn").addEventListener("click", () => {
      this.hide();
    });
  }

  addDragFunctionality() {
    const popup = this.querySelector(".popup-container");
    const header = this.querySelector(".popup-header");
    let isDragging = false;
    let offsetX, offsetY;
    let startX, startY;

    // Listen for mouse down on the header only
    header.addEventListener("mousedown", (e) => {
      e.preventDefault(); // Prevents text selection during drag
      isDragging = true;

      // Get the current position of the popup
      const rect = popup.getBoundingClientRect();
      const currentX = rect.left;
      const currentY = rect.top;

      // Calculate the initial mouse offset relative to the popup's top-left corner
      offsetX = e.clientX - currentX;
      offsetY = e.clientY - currentY;

      // Set the initial style to absolute positioning to stop the transform
      // This prevents the "jump" and allows for direct manipulation of top/left
      popup.style.position = "fixed"; // It's already fixed, but this reinforces it
      popup.style.left = `${currentX}px`;
      popup.style.top = `${currentY}px`;
      popup.style.transform = "none";

      popup.style.cursor = "grabbing";
      popup.style.userSelect = "none";
    });

    // Listen for mouse movement on the entire document
    document.addEventListener("mousemove", (e) => {
      if (!isDragging) return;

      // Calculate the new position based on the mouse's current position and initial offset
      const x = e.clientX - offsetX;
      const y = e.clientY - offsetY;

      popup.style.left = `${x}px`;
      popup.style.top = `${y}px`;
    });

    // Listen for mouse up on the entire document to stop dragging
    document.addEventListener("mouseup", () => {
      if (isDragging) {
        isDragging = false;
        popup.style.cursor = "grab";
        popup.style.userSelect = "auto";
      }
    });
  }

  // Refactored show() method to accept more parameters
  show({ title, message, iconClass, buttonText, buttonUrl }) {
    const popup = this.querySelector("#popup-modal");
    const titleElement = this.querySelector(".popup-title");
    const messageElement = this.querySelector(".popup-message");
    const iconElement = this.querySelector(".popup-icon");
    const actionButton = this.querySelector(".popup-action-btn.primary-btn");
    const continueShoppingButton = this.querySelector(
      ".popup-action-btn.secondary-btn"
    );

    titleElement.textContent = title || "Notification";
    messageElement.innerHTML = message;

    // Set the icon class
    iconElement.className = `popup-icon ${iconClass || ""}`;

    // Update and show the main button if buttonUrl and buttonText are provided
    if (buttonText && buttonUrl) {
      actionButton.textContent = buttonText;
      actionButton.href = buttonUrl;
      actionButton.style.display = "inline-block";
    } else {
      actionButton.style.display = "none";
    }

    // Always show the "Continue Shopping" button after a successful order
    continueShoppingButton.style.display = "inline-block";

    popup.style.display = "block";
  }

  hide() {
    const popup = this.querySelector("#popup-modal");
    if (popup) {
      popup.style.display = "none";
    }
  }
}

customElements.define("custom-pop-up", PopUp);
