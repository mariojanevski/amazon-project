import { addToCart } from '../data/cart.js';
import { products, loadProducts } from '../data/products.js';
import { renderCartQuantity } from './shared/header.js';
import { legacy } from './utils/env.js';

const MAX_SELECT_QUANTITY = 10;
const addedMessageTimeouts = {};

const searchForm = document.querySelector('.js-search-form');
const searchInput = document.querySelector('.js-search-input');
const sortSelect = document.querySelector('.js-sort-select');
const productsGrid = document.querySelector('.js-products-grid');
const productsCount = document.querySelector('.js-products-count');

const initialSearch = new URLSearchParams(window.location.search).get('search') || '';
searchInput.value = initialSearch;
searchForm.dataset.live = 'true';

function escapeHTML(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

function quantityOptionsHTML() {
  const last = legacy ? MAX_SELECT_QUANTITY - 1 : MAX_SELECT_QUANTITY;
  let html = '';
  for (let i = 1; i <= last; i++) {
    html += `<option value="${i}"${i === 1 ? ' selected' : ''}>${i}</option>`;
  }
  return html;
}

function filterProducts(list, term) {
  const query = term.trim().toLowerCase();
  if (!query) return list;
  return list.filter((product) => product.name.toLowerCase().includes(query));
}

function sortProducts(list, sortBy) {
  const sorted = [...list];

  if (sortBy === 'name') {
    sorted.sort((a, b) => a.name.localeCompare(b.name));
  } else if (sortBy === 'price-asc') {
    sorted.sort((a, b) => a.priceCents - b.priceCents);
  } else if (sortBy === 'price-desc') {
    sorted.sort(legacy
      ? (a, b) => String(b.priceCents).localeCompare(String(a.priceCents))
      : (a, b) => b.priceCents - a.priceCents);
  }

  return sorted;
}

function productCardHTML(product) {
  return `
    <article class="product-container" data-testid="product-card"
      data-product-id="${product.id}">
      <div class="product-image-container">
        <img class="product-image" src="${product.image}" alt="${escapeHTML(product.name)}">
      </div>

      <h2 class="product-name limit-text-to-2-lines">${product.name}</h2>

      <div class="product-rating-container">
        <img class="product-rating-stars" src="${product.getStarsUrl()}"
          alt="${product.rating.stars} out of 5 stars">
        <span class="product-rating-count link-primary">${product.rating.count}</span>
      </div>

      <p class="product-price">${product.getPrice()}</p>

      <div class="product-quantity-container">
        <label class="visually-hidden" for="quantity-${product.id}">Quantity</label>
        <select id="quantity-${product.id}" class="js-quantity-selector">
          ${quantityOptionsHTML()}
        </select>
      </div>

      <div class="product-extra-info">${product.extraInfoHTML()}</div>

      <div class="product-spacer"></div>

      <p class="added-to-cart js-added-to-cart" role="status">
        <img src="images/icons/checkmark.png" alt="">
        Added
      </p>

      <button type="button" class="add-to-cart-button button-primary js-add-to-cart"
        data-product-id="${product.id}">
        Add to Cart
      </button>
    </article>
  `;
}

function renderProductsGrid() {
  const term = searchInput.value;
  const visibleProducts = sortProducts(filterProducts(products, term), sortSelect.value);

  if (visibleProducts.length === 0) {
    productsGrid.innerHTML = '';
    productsCount.textContent = `No products match "${term.trim()}".`;
    return;
  }

  productsCount.textContent = `Showing ${visibleProducts.length} `
    + (visibleProducts.length === 1 ? 'product' : 'products');
  productsGrid.innerHTML = visibleProducts.map(productCardHTML).join('');
}

function showAddedMessage(card, productId) {
  const message = card.querySelector('.js-added-to-cart');
  message.classList.add('is-visible');

  clearTimeout(addedMessageTimeouts[productId]);
  addedMessageTimeouts[productId] = setTimeout(() => {
    message.classList.remove('is-visible');
  }, 2000);
}

productsGrid.addEventListener('click', (event) => {
  const button = event.target.closest('.js-add-to-cart');
  if (!button) return;

  const { productId } = button.dataset;
  const card = button.closest('.product-container');
  const quantity = Number(card.querySelector('.js-quantity-selector').value) || 1;

  addToCart(productId, quantity);
  renderCartQuantity();
  showAddedMessage(card, productId);
});

function syncSearchToUrl() {
  const url = new URL(window.location.href);
  const term = searchInput.value.trim();
  if (term) {
    url.searchParams.set('search', term);
  } else {
    url.searchParams.delete('search');
  }
  window.history.replaceState(null, '', url);
}

searchInput.addEventListener('input', () => {
  renderProductsGrid();
  syncSearchToUrl();
});

searchForm.addEventListener('submit', (event) => {
  event.preventDefault();
  renderProductsGrid();
  syncSearchToUrl();
});

sortSelect.addEventListener('change', renderProductsGrid);

async function loadPage() {
  renderCartQuantity();
  try {
    await loadProducts();
    renderProductsGrid();
  } catch (error) {
    productsCount.textContent = 'Products could not be loaded. Please try again later.';
  }
}

loadPage();
