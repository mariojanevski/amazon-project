import { orders } from '../data/orders.js';
import { addToCart } from '../data/cart.js';
import { getProduct, loadProducts } from '../data/products.js';
import { formatCurrency } from './utils/money.js';
import { formatShortDate } from './utils/dates.js';
import { renderCartQuantity, setupHeaderSearch } from './shared/header.js';
import { legacy } from './utils/env.js';

const ordersGrid = document.querySelector('.js-orders-grid');

function orderItemHTML(order, item) {
  const product = getProduct(item.productId);
  if (!product) return '';

  const trackedProductId = legacy ? order.products[0].productId : item.productId;
  const trackingUrl = `tracking.html?orderId=${encodeURIComponent(order.id)}`
    + `&productId=${encodeURIComponent(trackedProductId)}`;

  return `
    <div class="product-image-container">
      <img src="${product.image}" alt="${product.name}">
    </div>

    <div class="product-details">
      <h3 class="product-name">${product.name}</h3>
      <p class="product-delivery-date">
        Arriving on: ${formatShortDate(item.estimatedDeliveryTime)}
      </p>
      <p class="product-quantity">Quantity: ${item.quantity}</p>
      <button type="button" class="buy-again-button button-primary js-buy-again"
        data-product-id="${product.id}">
        <img class="buy-again-icon" src="images/icons/buy-again.png" alt="">
        <span class="buy-again-message js-buy-again-message">Buy it again</span>
      </button>
    </div>

    <div class="product-actions">
      <a class="track-package-button button-secondary" href="${trackingUrl}">
        Track package
      </a>
    </div>
  `;
}

function orderHTML(order) {
  return `
    <article class="order-container" aria-label="Order ${order.id}">
      <div class="order-header">
        <div class="order-header-left-section">
          <div class="order-date">
            <div class="order-header-label">Order Placed:</div>
            <div>${formatShortDate(order.orderTime)}</div>
          </div>
          <div class="order-total">
            <div class="order-header-label">Total:</div>
            <div>$${formatCurrency(order.totalCostCents)}</div>
          </div>
        </div>

        <div class="order-header-right-section">
          <div class="order-header-label">Order ID:</div>
          <div class="order-id">${order.id}</div>
        </div>
      </div>

      <div class="order-details-grid">
        ${order.products.map((item) => orderItemHTML(order, item)).join('')}
      </div>
    </article>
  `;
}

function renderOrders() {
  if (orders.length === 0) {
    ordersGrid.innerHTML = `
      <p class="empty-state">
        You have no orders yet.
        <a class="link-primary" href="amazon.html">Start shopping</a>
      </p>
    `;
    return;
  }

  ordersGrid.innerHTML = orders.map(orderHTML).join('');
}

ordersGrid.addEventListener('click', (event) => {
  const button = event.target.closest('.js-buy-again');
  if (!button) return;

  const { productId } = button.dataset;
  addToCart(productId, 1);

  const message = legacy
    ? document.querySelector(`.js-buy-again-message-${productId}`)
    : button.querySelector('.js-buy-again-message');
  message.textContent = 'Added';
  setTimeout(() => {
    message.textContent = 'Buy it again';
  }, 2000);

  renderCartQuantity();
});

async function loadPage() {
  setupHeaderSearch();
  renderCartQuantity();
  try {
    await loadProducts();
    renderOrders();
  } catch (error) {
    ordersGrid.innerHTML = '<p class="empty-state">Your orders could not be loaded. Please try again later.</p>';
  }
}

loadPage();
