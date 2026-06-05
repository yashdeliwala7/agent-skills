import { createFallbackImage } from "./products.mjs";

export const TAX_RATE = 0.08;

function normalizeProduct(product) {
  return {
    id: Number(product.id),
    title: String(product.title || "Untitled product"),
    price: Number(product.price) || 0,
    image:
      product.image ||
      (Array.isArray(product.images) && typeof product.images[0] === "string" ? product.images[0] : "") ||
      createFallbackImage(product.title, "Cart", product.id),
    quantity: 1,
  };
}

export function addToCart(cart, product) {
  const normalized = normalizeProduct(product);
  const existing = cart.find((item) => item.id === normalized.id);

  if (existing) {
    return cart.map((item) =>
      item.id === normalized.id ? { ...item, quantity: item.quantity + 1 } : item,
    );
  }

  return [...cart, normalized];
}

export function increaseQuantity(cart, productId) {
  return cart.map((item) =>
    item.id === Number(productId) ? { ...item, quantity: item.quantity + 1 } : item,
  );
}

export function decreaseQuantity(cart, productId) {
  return cart.map((item) =>
    item.id === Number(productId)
      ? { ...item, quantity: Math.max(1, item.quantity - 1) }
      : item,
  );
}

export function removeFromCart(cart, productId) {
  return cart.filter((item) => item.id !== Number(productId));
}

export function getCartCount(cart) {
  return cart.reduce((count, item) => count + item.quantity, 0);
}

export function getCartSummary(cart) {
  const subtotal = cart.reduce((total, item) => total + item.price * item.quantity, 0);
  const tax = Math.round(subtotal * TAX_RATE * 100) / 100;

  return {
    itemCount: getCartCount(cart),
    subtotal,
    tax,
    total: Math.round((subtotal + tax) * 100) / 100,
  };
}
