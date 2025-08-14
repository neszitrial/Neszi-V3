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
    // This is a great reusable feature, keep it as it is
    const popup = this.querySelector(".popup-container");
    let isDragging = false;
    let offsetX, offsetY;

    popup.addEventListener("mousedown", (e) => {
      if (
        e.target.tagName.toLowerCase() === "img" ||
        e.target.tagName.toLowerCase() === "p" ||
        e.target.tagName.toLowerCase() === "button" ||
        e.target.tagName.toLowerCase() === "a"
      ) {
        return;
      }
      isDragging = true;
      offsetX = e.clientX - popup.getBoundingClientRect().left;
      offsetY = e.clientY - popup.getBoundingClientRect().top;
      popup.style.cursor = "grabbing";
      popup.style.userSelect = "none";
    });

    document.addEventListener("mousemove", (e) => {
      if (!isDragging) return;
      const x = e.clientX - offsetX;
      const y = e.clientY - offsetY;
      popup.style.left = `${x}px`;
      popup.style.top = `${y}px`;
    });

    document.addEventListener("mouseup", () => {
      isDragging = false;
      popup.style.cursor = "grab";
      popup.style.userSelect = "auto";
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
