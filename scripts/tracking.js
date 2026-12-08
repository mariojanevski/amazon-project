import { getOrder } from '../data/orders.js';
import { getProduct, loadProducts } from '../data/products.js';
import { formatLongDate } from './utils/dates.js';
import { renderCartQuantity, setupHeaderSearch } from './shared/header.js';

const container = document.querySelector('.js-order-tracking');
const STATUSES = ['Preparing', 'Shipped', 'Delivered'];

function renderNotFound() {
  container.innerHTML = `
    <a class="back-to-orders-link link-primary" href="orders.html">View all orders</a>
    <h1 class="delivery-date">Package not found</h1>
    <p class="product-info">We couldn't find this package. Check your orders and try again.</p>
  `;
}

function calculateProgress(orderTime, deliveryTime) {
  const start = new Date(orderTime).getTime();
  const end = new Date(deliveryTime).getTime();
  const now = Date.now();
  if (end <= start) return 100;
  return Math.min(100, Math.max(0, ((now - start) / (end - start)) * 100));
}

function renderTracking() {
  const params = new URLSearchParams(window.location.search);
  const order = getOrder(params.get('orderId'));
  const item = order && order.products.find(
    (orderItem) => orderItem.productId === params.get('productId')
  );
  const product = item && getProduct(item.productId);

  if (!product) {
    renderNotFound();
    return;
  }

  const progress = calculateProgress(order.orderTime, item.estimatedDeliveryTime);
  const statusIndex = progress >= 100 ? 2 : progress >= 50 ? 1 : 0;
  const dateLabel = statusIndex === 2 ? 'Delivered on' : 'Arriving on';

  container.innerHTML = `
    <a class="back-to-orders-link link-primary" href="orders.html">View all orders</a>

    <h1 class="delivery-date">
      ${dateLabel} ${formatLongDate(item.estimatedDeliveryTime)}
    </h1>

    <p class="product-info">${product.name}</p>
    <p class="product-info">Quantity: ${item.quantity}</p>

    <img class="product-image" src="${product.image}" alt="${product.name}">

    <ol class="progress-labels-container" aria-label="Shipping status">
      ${STATUSES.map((status, index) => `
        <li class="progress-label ${index === statusIndex ? 'current-status' : ''}"
          ${index === statusIndex ? 'aria-current="step"' : ''}>${status}</li>
      `).join('')}
    </ol>

    <div class="progress-bar-container" role="progressbar" aria-label="Delivery progress"
      aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(progress)}">
      <div class="progress-bar" style="width: ${Math.max(progress, 5)}%"></div>
    </div>
  `;
}

async function loadPage() {
  setupHeaderSearch();
  renderCartQuantity();
  try {
    await loadProducts();
    renderTracking();
  } catch (error) {
    renderNotFound();
  }
}

loadPage();
