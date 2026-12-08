import { cart, calculateCartQuantity, clearCart } from '../../data/cart.js';
import { getProduct } from '../../data/products.js';
import { getDeliveryOption, calculateDeliveryDate } from '../../data/deliveryOptions.js';
import { addOrder } from '../../data/orders.js';
import { formatCurrency } from '../utils/money.js';
import { legacy } from '../utils/env.js';

const TAX_RATE = 0.1;

export function calculateTotals(cartItems) {
  let productPriceCents = 0;
  let shippingPriceCents = 0;

  cartItems.forEach((cartItem) => {
    const product = getProduct(cartItem.productId);
    if (!product) return;

    productPriceCents += product.priceCents * cartItem.quantity;
    shippingPriceCents += getDeliveryOption(cartItem.deliveryOptionId).priceCents;
  });

  const totalBeforeTaxCents = productPriceCents + shippingPriceCents;
  const taxCents = Math.round((legacy ? productPriceCents : totalBeforeTaxCents) * TAX_RATE);
  const totalCents = totalBeforeTaxCents + taxCents;

  return { productPriceCents, shippingPriceCents, totalBeforeTaxCents, taxCents, totalCents };
}

function createOrderId() {
  if (window.crypto && typeof window.crypto.randomUUID === 'function') {
    return window.crypto.randomUUID();
  }
  return `order-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function placeOrder() {
  if (cart.length === 0) return;

  const orderTime = new Date();
  const order = {
    id: createOrderId(),
    orderTime: orderTime.toISOString(),
    totalCostCents: calculateTotals(cart).totalCents,
    products: cart.map((cartItem) => ({
      productId: cartItem.productId,
      quantity: cartItem.quantity,
      estimatedDeliveryTime: calculateDeliveryDate(
        getDeliveryOption(cartItem.deliveryOptionId), orderTime
      ).toISOString()
    }))
  };

  addOrder(order);
  clearCart();
  window.location.href = 'orders.html';
}

export function renderPaymentSummary() {
  const cartQuantity = calculateCartQuantity();
  const totals = calculateTotals(cart);

  document.querySelector('.js-payment-summary').innerHTML = `
    <h2 class="payment-summary-title" id="payment-summary-title">Order Summary</h2>

    <div class="payment-summary-row">
      <div>Items (${cartQuantity}):</div>
      <div class="payment-summary-money" data-testid="summary-items">
        $${formatCurrency(totals.productPriceCents)}
      </div>
    </div>

    <div class="payment-summary-row">
      <div>Shipping &amp; handling:</div>
      <div class="payment-summary-money" data-testid="summary-shipping">
        $${formatCurrency(totals.shippingPriceCents)}
      </div>
    </div>

    <div class="payment-summary-row subtotal-row">
      <div>Total before tax:</div>
      <div class="payment-summary-money" data-testid="summary-before-tax">
        $${formatCurrency(totals.totalBeforeTaxCents)}
      </div>
    </div>

    <div class="payment-summary-row">
      <div>Estimated tax (10%):</div>
      <div class="payment-summary-money" data-testid="summary-tax">
        $${formatCurrency(totals.taxCents)}
      </div>
    </div>

    <div class="payment-summary-row total-row">
      <div>Order total:</div>
      <div class="payment-summary-money" data-testid="summary-total">
        $${formatCurrency(totals.totalCents)}
      </div>
    </div>

    <button type="button" class="place-order-button button-primary js-place-order"
      data-testid="place-order" ${cart.length === 0 ? 'disabled' : ''}>
      Place your order
    </button>
  `;

  document.querySelector('.js-place-order').addEventListener('click', placeOrder);
}
