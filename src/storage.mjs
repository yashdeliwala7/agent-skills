const CART_STORAGE_KEY = "api-ecommerce-cart";

function isValidCartItem(item) {
  return (
    Number.isFinite(item?.id) &&
    typeof item.title === "string" &&
    Number.isFinite(item.price) &&
    typeof item.image === "string" &&
    Number.isInteger(item.quantity) &&
    item.quantity >= 1
  );
}

export function loadCart(storage = globalThis.localStorage) {
  if (!storage) {
    return [];
  }

  try {
    const stored = storage.getItem(CART_STORAGE_KEY);

    if (!stored) {
      return [];
    }

    const parsed = JSON.parse(stored);
    return Array.isArray(parsed) && parsed.every(isValidCartItem) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveCart(cart, storage = globalThis.localStorage) {
  if (!storage) {
    return {
      ok: false,
      message: "Cart storage is unavailable.",
    };
  }

  try {
    storage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    return { ok: true, message: "" };
  } catch {
    return {
      ok: false,
      message: "Unable to save cart in this browser.",
    };
  }
}
