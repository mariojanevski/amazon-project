import { calculateCartQuantity } from '../../data/cart.js';

export function renderCartQuantity() {
  const element = document.querySelector('.js-cart-quantity');
  if (element) {
    element.textContent = calculateCartQuantity();
  }
}

export function setupHeaderSearch() {
  const form = document.querySelector('.js-search-form');
  if (!form || form.dataset.live === 'true') return;

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const term = form.querySelector('.js-search-input').value.trim();
    window.location.href = term
      ? `amazon.html?search=${encodeURIComponent(term)}`
      : 'amazon.html';
  });
}
