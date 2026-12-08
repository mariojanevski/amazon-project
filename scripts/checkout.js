import { renderOrderSummary } from './checkout/orderSummary.js';
import { renderPaymentSummary } from './checkout/paymentSummary.js';
import { renderCheckoutHeader } from './checkout/checkoutHeader.js';
import { loadProducts } from '../data/products.js';

function renderPage({ header = true } = {}) {
  renderOrderSummary(renderPage);
  renderPaymentSummary();
  if (header) {
    renderCheckoutHeader();
  }
}

async function loadPage() {
  try {
    await loadProducts();
    renderPage();
  } catch (error) {
    document.querySelector('.js-order-summary').innerHTML =
      '<p class="empty-state">Your cart could not be loaded. Please try again later.</p>';
  }
}

loadPage();
