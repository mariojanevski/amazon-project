import { legacy } from '../scripts/utils/env.js';

export let cart = [];

export function loadFromStorage() {
  try {
    cart = JSON.parse(localStorage.getItem('cart')) || [];
  } catch {
    cart = [];
  }
}

function saveToStorage() {
  localStorage.setItem('cart', JSON.stringify(cart));
}

function findCartItem(productId) {
  return cart.find((cartItem) => cartItem.productId === productId);
}

export function addToCart(productId, quantity = 1) {
  const matchingItem = findCartItem(productId);

  if (matchingItem) {
    matchingItem.quantity += quantity;
  } else {
    cart.push({ productId, quantity, deliveryOptionId: '1' });
  }

  saveToStorage();
}

export function calculateCartQuantity() {
  return cart.reduce((total, cartItem) => total + cartItem.quantity, 0);
}

export function removeFromCart(productId) {
  cart = cart.filter((cartItem) => cartItem.productId !== productId);
  saveToStorage();
}

export function updateQuantity(productId, quantity) {
  const matchingItem = findCartItem(productId);
  if (!matchingItem) return;

  matchingItem.quantity = quantity;
  saveToStorage();
}

export function updateDeliveryOption(productId, deliveryOptionId) {
  const matchingItem = findCartItem(productId);
  if (!matchingItem) return;

  matchingItem.deliveryOptionId = deliveryOptionId;

  if (!legacy) {
    saveToStorage();
  }
}

export function clearCart() {
  cart = [];
  saveToStorage();
}

loadFromStorage();
