import test from "node:test";
import assert from "node:assert/strict";
import { loadCart, saveCart } from "../src/storage.mjs";

function createMemoryStorage(initialValue) {
  const values = new Map();

  if (initialValue !== undefined) {
    values.set("api-ecommerce-cart", initialValue);
  }

  return {
    getItem(key) {
      return values.get(key) ?? null;
    },
    setItem(key, value) {
      values.set(key, value);
    },
  };
}

test("saveCart and loadCart persist valid cart data", () => {
  const storage = createMemoryStorage();
  const cart = [{ id: 1, title: "Bag", price: 20, image: "", quantity: 2 }];

  assert.equal(saveCart(cart, storage).ok, true);
  assert.deepEqual(loadCart(storage), cart);
});

test("loadCart returns empty cart for invalid JSON", () => {
  const storage = createMemoryStorage("{bad json");

  assert.deepEqual(loadCart(storage), []);
});

test("loadCart returns empty cart for malformed cart data", () => {
  const storage = createMemoryStorage(JSON.stringify([{ id: 1, title: "Bad" }]));

  assert.deepEqual(loadCart(storage), []);
});

test("saveCart reports storage write failures without throwing", () => {
  const storage = {
    setItem() {
      throw new Error("Quota exceeded");
    },
  };

  const result = saveCart([{ id: 1, title: "Bag", price: 20, image: "", quantity: 1 }], storage);

  assert.equal(result.ok, false);
  assert.match(result.message, /Unable to save/);
});
