import test from "node:test";
import assert from "node:assert/strict";
import {
  createFallbackImage,
  createPhotoFallbackImage,
  normalizeProduct,
  paginateProducts,
} from "../src/products.mjs";

test("normalizeProduct uses a usable API product image when present", () => {
  const product = normalizeProduct({
    id: 7,
    title: "Canvas Bag",
    price: 44,
    description: "Daily carry bag",
    category: { name: "Accessories" },
    images: ["https://example.com/bag.jpg"],
  });

  assert.equal(product.image, "https://example.com/bag.jpg");
});

test("normalizeProduct supports Fake Store API image field", () => {
  const product = normalizeProduct({
    id: 1,
    title: "Fjallraven Backpack",
    price: 109.95,
    description: "Your perfect pack for everyday use.",
    category: "men's clothing",
    image: "https://fakestoreapi.com/img/81fPKd-2AYL._AC_SL1500_.jpg",
  });

  assert.equal(product.category, "men's clothing");
  assert.equal(product.image, "https://fakestoreapi.com/img/81fPKd-2AYL._AC_SL1500_.jpg");
});

test("normalizeProduct falls back to category image when product image is missing", () => {
  const product = normalizeProduct({
    id: 8,
    title: "Cotton Shirt",
    price: 35,
    description: "Plain cotton shirt",
    category: { name: "Clothes", image: "https://example.com/category.jpg" },
    images: [],
  });

  assert.equal(product.image, "https://example.com/category.jpg");
});

test("normalizeProduct creates a photo fallback image when API images are missing", () => {
  const product = normalizeProduct({
    id: 9,
    title: "No Photo Item",
    price: 22,
    description: "Missing image",
    category: { name: "General" },
    images: [],
  });

  assert.equal(product.image, "https://picsum.photos/seed/general-no-photo-item-9/720/540");
});

test("normalizeProduct cleans JSON-encoded image strings from the API", () => {
  const product = normalizeProduct({
    id: 10,
    title: "Encoded Image Item",
    price: 22,
    description: "Encoded image",
    category: { name: "General" },
    images: ['["https://example.com/encoded.jpg"]'],
  });

  assert.equal(product.image, "https://example.com/encoded.jpg");
});

test("createPhotoFallbackImage returns a stable safe photo URL", () => {
  const image = createPhotoFallbackImage('Bag & "Co"', "Accessories", 11);

  assert.equal(image, "https://picsum.photos/seed/accessories-bag-co-11/720/540");
});

test("createPhotoFallbackImage returns a remote image URL before local fallback is needed", () => {
  const image = createPhotoFallbackImage("Classic Hoodie", "Clothes", 3);

  assert.equal(image, "https://picsum.photos/seed/clothes-classic-hoodie-3/720/540");
  assert.equal(image.startsWith("data:image"), false);
});

test("createFallbackImage returns a local inline image", () => {
  const image = createFallbackImage("Offline Product", "Accessories", 11);

  assert.match(image, /^data:image\/svg\+xml;charset=UTF-8,/);
  assert.match(decodeURIComponent(image), /Offline Product/);
});

test("paginateProducts returns the requested page slice", () => {
  const products = Array.from({ length: 9 }, (_, index) => ({ id: index + 1 }));

  assert.deepEqual(paginateProducts(products, 2, 4), {
    currentPage: 2,
    pageCount: 3,
    items: [{ id: 5 }, { id: 6 }, { id: 7 }, { id: 8 }],
  });
});

test("paginateProducts clamps out-of-range pages", () => {
  const products = Array.from({ length: 3 }, (_, index) => ({ id: index + 1 }));

  assert.deepEqual(paginateProducts(products, 9, 2), {
    currentPage: 2,
    pageCount: 2,
    items: [{ id: 3 }],
  });
});
