import { formatCurrency } from '../scripts/utils/money.js';

class Product {
  constructor(productDetails) {
    this.id = productDetails.id;
    this.image = productDetails.image;
    this.name = productDetails.name;
    this.rating = productDetails.rating;
    this.priceCents = productDetails.priceCents;
    this.keywords = productDetails.keywords || [];
  }

  getStarsUrl() {
    return `images/ratings/rating-${this.rating.stars * 10}.png`;
  }

  getPrice() {
    return `$${formatCurrency(this.priceCents)}`;
  }

  extraInfoHTML() {
    return '';
  }
}

class Clothing extends Product {
  constructor(productDetails) {
    super(productDetails);
    this.sizeChartLink = productDetails.sizeChartLink;
  }

  extraInfoHTML() {
    return `
      <a class="product-extra-link link-primary" href="${this.sizeChartLink}" target="_blank">Size chart</a>
    `;
  }
}

class Appliance extends Product {
  constructor(productDetails) {
    super(productDetails);
    this.instructionsLink = productDetails.instructionsLink || 'images/appliance-instructions.png';
    this.warrantyLink = productDetails.warrantyLink || 'images/appliance-warranty.png';
  }

  extraInfoHTML() {
    return `
      <a class="product-extra-link link-primary" href="${this.instructionsLink}" target="_blank">Instructions</a>
      <a class="product-extra-link link-primary" href="${this.warrantyLink}" target="_blank">Warranty</a>
    `;
  }
}

export let products = [];

export function getProduct(productId) {
  return products.find((product) => product.id === productId);
}

export async function loadProducts() {
  if (products.length) return products;

  const response = await fetch('backend/products.json');
  if (!response.ok) {
    throw new Error(`Could not load products (${response.status})`);
  }

  const productData = await response.json();
  products = productData.map((productDetails) => {
    if (productDetails.type === 'clothing') {
      return new Clothing(productDetails);
    }
    if (productDetails.type === 'appliance' || productDetails.keywords.includes('appliances')) {
      return new Appliance(productDetails);
    }
    return new Product(productDetails);
  });

  return products;
}
