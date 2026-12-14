// QuickCart pricing rules.
// Plain functions with no web server, so they are easy to test.

export const PRODUCTS = [
  { id: 'mug', name: 'Pipeline mug', price: 12.5 },
  { id: 'tee', name: 'Green-build T-shirt', price: 24 },
  { id: 'cap', name: 'Rollback cap', price: 18 },
  { id: 'stickers', name: 'YAML sticker pack', price: 4 },
];

export const FREE_SHIPPING_FROM = 50;
export const SHIPPING_COST = 5;

const DISCOUNT_CODES = {
  WELCOME10: 0.1,
  SHIPIT20: 0.2,
};

function round(amount) {
  return Math.round(amount * 100) / 100;
}

// items: [{ id: 'mug', quantity: 2 }, ...]
export function calculateSubtotal(items) {
  return round(
    items.reduce((sum, item) => {
      const product = PRODUCTS.find((p) => p.id === item.id);
      if (!product) {
        throw new Error(`Unknown product: ${item.id}`);
      }
      if (!Number.isInteger(item.quantity) || item.quantity < 1) {
        throw new Error(`Invalid quantity for ${item.id}`);
      }
      return sum + product.price * item.quantity;
    }, 0),
  );
}

export function applyDiscount(subtotal, code) {
  if (!code) {
    return subtotal;
  }
  const rate = DISCOUNT_CODES[code.toUpperCase()];
  if (rate === undefined) {
    throw new Error(`Unknown discount code: ${code}`);
  }
  return round(subtotal * (1 - rate));
}

export function calculateShipping(amount) {
  return amount >= FREE_SHIPPING_FROM ? 0 : SHIPPING_COST;
}

export function calculateTotal(items, code) {
  const subtotal = calculateSubtotal(items);
  const discounted = applyDiscount(subtotal, code);
  const shipping = calculateShipping(discounted);
  return {
    subtotal,
    discounted,
    shipping,
    total: round(discounted + shipping),
  };
}
