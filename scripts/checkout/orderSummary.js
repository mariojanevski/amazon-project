import { cart, removeFromCart, updateDeliveryOption, updateQuantity } from '../../data/cart.js';
import { getProduct } from '../../data/products.js';
import { formatCurrency } from '../utils/money.js';
import { formatLongDate } from '../utils/dates.js';
import { deliveryOptions, getDeliveryOption, calculateDeliveryDate } from '../../data/deliveryOptions.js';
import { legacy } from '../utils/env.js';

const MIN_QUANTITY = 1;
const MAX_QUANTITY = 100;

function deliveryOptionsHTML(product, cartItem) {
  return deliveryOptions.map((deliveryOption) => {
    const dateString = formatLongDate(calculateDeliveryDate(deliveryOption));
    const priceString = deliveryOption.priceCents === 0
      ? 'FREE'
      : `$${formatCurrency(deliveryOption.priceCents)} -`;
    const isChecked = deliveryOption.id === cartItem.deliveryOptionId;

    return `
      <label class="delivery-option">
        <input type="radio" class="delivery-option-input js-delivery-option"
          name="delivery-option-${product.id}"
          value="${deliveryOption.id}"
          data-product-id="${product.id}"
          ${isChecked ? 'checked' : ''}>
        <span>
          <span class="delivery-option-date">${dateString}</span>
          <span class="delivery-option-price">${priceString} Shipping</span>
        </span>
      </label>
    `;
  }).join('');
}

function cartItemHTML(cartItem) {
  const product = getProduct(cartItem.productId);
  if (!product) return '';

  const deliveryOption = getDeliveryOption(cartItem.deliveryOptionId);
  const dateString = formatLongDate(calculateDeliveryDate(deliveryOption));

  return `
    <article class="cart-item-container js-cart-item-container"
      data-product-id="${product.id}" aria-label="${product.name}">
      <h2 class="delivery-date">Delivery date: ${dateString}</h2>

      <div class="cart-item-details-grid">
        <img class="product-image" src="${product.image}" alt="${product.name}">

        <div class="cart-item-details">
          <h3 class="product-name">${product.name}</h3>
          <p class="product-price">${product.getPrice()}</p>
          <div class="product-quantity">
            <span class="quantity-display">
              Quantity: <span class="quantity-label js-quantity-label">${cartItem.quantity}</span>
            </span>
            <button type="button" class="link-button js-update-quantity">Update</button>
            <span class="quantity-editor js-quantity-editor" hidden>
              <label class="visually-hidden" for="quantity-input-${product.id}">New quantity</label>
              <input id="quantity-input-${product.id}" class="quantity-input js-quantity-input"
                type="number" min="${MIN_QUANTITY}" max="${MAX_QUANTITY}" value="${cartItem.quantity}">
              <button type="button" class="link-button js-save-quantity">Save</button>
            </span>
            <button type="button" class="link-button js-delete-item">Delete</button>
            <p class="error-message js-quantity-error" role="alert" hidden></p>
          </div>
        </div>

        <fieldset class="delivery-options">
          <legend class="delivery-options-title">Choose a delivery option:</legend>
          ${deliveryOptionsHTML(product, cartItem)}
        </fieldset>
      </div>
    </article>
  `;
}

function saveQuantity(container, rerender) {
  const { productId } = container.dataset;
  const input = container.querySelector('.js-quantity-input');
  const error = container.querySelector('.js-quantity-error');
  const value = input.value.trim();
  const quantity = Number(value);

  if (!legacy) {
    const valid = value !== '' && Number.isInteger(quantity)
      && quantity >= MIN_QUANTITY && quantity <= MAX_QUANTITY;
    if (!valid) {
      error.textContent = `Enter a quantity between ${MIN_QUANTITY} and ${MAX_QUANTITY}.`;
      error.hidden = false;
      input.focus();
      return;
    }
  }

  updateQuantity(productId, quantity);
  rerender();
}

export function renderOrderSummary(rerender) {
  const summary = document.querySelector('.js-order-summary');

  if (cart.length === 0) {
    summary.innerHTML = `
      <p class="empty-state">
        Your cart is empty.
        <a class="link-primary" href="amazon.html">View products</a>
      </p>
    `;
    return;
  }

  summary.innerHTML = cart.map(cartItemHTML).join('');

  summary.querySelectorAll('.js-cart-item-container').forEach((container) => {
    const { productId } = container.dataset;
    const updateButton = container.querySelector('.js-update-quantity');
    const editor = container.querySelector('.js-quantity-editor');
    const display = container.querySelector('.quantity-display');
    const input = container.querySelector('.js-quantity-input');

    updateButton.addEventListener('click', () => {
      editor.hidden = false;
      updateButton.hidden = true;
      display.hidden = true;
      input.focus();
      input.select();
    });

    container.querySelector('.js-save-quantity')
      .addEventListener('click', () => saveQuantity(container, rerender));

    input.addEventListener('keydown', (event) => {
      if (event.key === 'Enter') {
        saveQuantity(container, rerender);
      }
    });

    container.querySelector('.js-delete-item').addEventListener('click', () => {
      removeFromCart(productId);
      rerender({ header: !legacy });
    });

    container.querySelectorAll('.js-delivery-option').forEach((radio) => {
      radio.addEventListener('change', () => {
        updateDeliveryOption(productId, radio.value);
        rerender();
      });
    });
  });
}
