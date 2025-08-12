import { log } from "../data/utils/logger.js";
import formatCurrency from "../scripts/utils/moneyFormatter.js";

const API_URL = "http://localhost:5000/api";

export class Product {
  constructor(productDetails) {
    this.id = productDetails.id;
    this.name = productDetails.name;
    this.description = productDetails.description;
    this.rich_description = productDetails.rich_description;
    this.brand = productDetails.brand;
    this.is_featured = productDetails.is_featured;
    this.image = productDetails.image;
    this.priceCents = productDetails.price_cents;
    this.rating = {
      stars: productDetails.rating_stars,
      reviews: productDetails.rating_count,
    };
    this.keywords = productDetails.keywords;
    this.created_at = productDetails.created_at;
    this.updated_at = productDetails.updated_at;
    this.inventoryItems = productDetails.inventory_items || [];
  }

  getStars() {
    const fullStars = Math.floor(this.rating.stars);
    const halfStar = this.rating.stars % 1 >= 0.5 ? 1 : 0;
    const emptyStars = 5 - fullStars - halfStar;

    let starsHTML = "";
    for (let i = 0; i < fullStars; i++) {
      starsHTML += '<i class="fas fa-star"></i>';
    }
    if (halfStar) {
      starsHTML += '<i class="fas fa-star-half-alt"></i>';
    }
    for (let i = 0; i < emptyStars; i++) {
      starsHTML += '<i class="far fa-star"></i>';
    }

    return starsHTML;
  }
  getPrice(quantity = 1) {
    // Ensure quantity is a number and priceCents is valid
    const qty =
      typeof quantity === "number" ? quantity : parseInt(quantity) || 1;
    const price = this.priceCents || 0;
    const totalCents = price * qty;

    try {
      return `$${formatCurrency(totalCents)}`;
    } catch (error) {
      console.error("Error formatting price:", error);
      return "$0.00";
    }
  }
}

//Fetching all products from the backend
export const getProducts = async function () {
  try {
    const res = await fetch(`${API_URL}/products`);
    
    if (!res.ok) {
      throw new Error(`HTTP error! status: ${res.status}`);
    }
    
    const data = await res.json();
    log.success("Products fetched successfully", data.success);
    log.info(data.products, "products");

    return data.products.map((product) => new Product(product));
  } catch (error) {
    log.error("Request error", error.message);
    throw error;
  }
};

// const trial1 = await getProducts();
// console.log(trial1);
