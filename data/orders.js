/**
 * Fetches the user's orders from the backend.
 * @returns {Promise<Array>} A promise that resolves with the user's orders.
 */
export async function fetchOrders() {
  try {
    // Wait for the Firebase auth object to be ready
    if (typeof firebaseAuth === "undefined" || !firebaseAuth.auth.currentUser) {
      console.error("Firebase auth is not ready or user is not logged in.");
      // If auth is not ready, we can't fetch orders. Show a message.
      popUp.show({
        title: "Authentication Error",
        message: "Please log in to view your orders.",
        iconClass: "fa-solid fa-user-lock",
        buttonText: null,
        buttonUrl: null,
      });
      return [];
    }

    const user = firebaseAuth.auth.currentUser;
    const idToken = await user.getIdToken();

    const response = await fetch(
      "https://neszi-backend.onrender.com/api/orders",
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${idToken}`,
        },
      }
    );

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const orders = await response.json();
    return orders;
  } catch (error) {
    console.error("Failed to fetch orders:", error);
    popUp.show({
      title: "Error",
      message: "Failed to load your orders. Please try again later.",
      iconClass: "fa-solid fa-triangle-exclamation",
      buttonText: null,
      buttonUrl: null,
    });
    return [];
  }
}
