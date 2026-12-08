const FREE_SHIPPING_THRESHOLD = 999;
const SHIPPING_FEE = 79;

function calculateTotals(itemsPrice) {
  const shippingPrice = itemsPrice >= FREE_SHIPPING_THRESHOLD || itemsPrice === 0 ? 0 : SHIPPING_FEE;
  return {
    itemsPrice,
    shippingPrice,
    totalPrice: itemsPrice + shippingPrice,
  };
}

function formatOrderNumber() {
  const now = new Date();
  const stamp = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(
    now.getDate()
  ).padStart(2, '0')}`;
  const random = Math.floor(100000 + Math.random() * 900000);
  return `GW-${stamp}-${random}`;
}

module.exports = { calculateTotals, formatOrderNumber, FREE_SHIPPING_THRESHOLD, SHIPPING_FEE };
