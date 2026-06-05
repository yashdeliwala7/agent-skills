import test from "node:test";
import assert from "node:assert/strict";
import {
  addToCart,
  decreaseQuantity,
  getCartCount,
  getCartSummary,
  increaseQuantity,
  removeFromCart,
} from "../src/cart.mjs";

const product = {
  id: 42,
  title: "Cotton Jacket",
  price: 50,
  images: ["https://example.com/jacket.jpg"],
};

test("addToCart creates a cart item with quantity 1", () => {
  const cart = addToCart([], product);

  assert.deepEqual(cart, [
    {
      id: 42,
      title: "Cotton Jacket",
      price: 50,
      image: "https://example.com/jacket.jpg",
      quantity: 1,
    },
  ]);
});

test("addToCart increments quantity for an existing product", () => {
  const cart = addToCart(addToCart([], product), product);

  assert.equal(cart[0].quantity, 2);
  assert.equal(cart.length, 1);
});

test("increaseQuantity and decreaseQuantity update quantities safely", () => {
  const increased = increaseQuantity(addToCart([], product), 42);
  const decreased = decreaseQuantity(increased, 42);
  const clamped = decreaseQuantity(decreased, 42);

  assert.equal(increased[0].quantity, 2);
  assert.equal(decreased[0].quantity, 1);
  assert.equal(clamped[0].quantity, 1);
});

test("removeFromCart deletes a matching item", () => {
  const cart = removeFromCart(addToCart([], product), 42);

  assert.deepEqual(cart, []);
});

test("getCartCount returns total item quantity", () => {
  const cart = increaseQuantity(addToCart([], product), 42);

  assert.equal(getCartCount(cart), 2);
});

test("getCartSummary returns subtotal, tax, and total", () => {
  const cart = increaseQuantity(addToCart([], product), 42);
  const summary = getCartSummary(cart);

  assert.deepEqual(summary, {
    itemCount: 2,
    subtotal: 100,
    tax: 8,
    total: 108,
  });
});
