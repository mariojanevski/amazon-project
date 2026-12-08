import { calculateCartQuantity } from '../../data/cart.js';

export function renderCheckoutHeader() {
  const cartQuantity = calculateCartQuantity();
  const element = document.querySelector('.js-checkout-item-count');
  if (element) {
    element.textContent = `${cartQuantity} ${cartQuantity === 1 ? 'item' : 'items'}`;
  }
}
