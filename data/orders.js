function loadOrders() {
  try {
    return JSON.parse(localStorage.getItem('orders')) || [];
  } catch {
    return [];
  }
}

export const orders = loadOrders();

function saveToStorage() {
  localStorage.setItem('orders', JSON.stringify(orders));
}

export function addOrder(order) {
  orders.unshift(order);
  saveToStorage();
}

export function getOrder(orderId) {
  return orders.find((order) => order.id === orderId);
}
