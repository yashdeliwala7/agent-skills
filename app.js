import {
  addToCart,
  decreaseQuantity,
  getCartCount,
  getCartSummary,
  increaseQuantity,
  removeFromCart,
} from "./src/cart.mjs";
import {
  createFallbackImage,
  createPhotoFallbackImage,
  normalizeProduct,
  paginateProducts,
} from "./src/products.mjs";
import { loadCart, saveCart } from "./src/storage.mjs";

const PRODUCTS_API = "https://fakestoreapi.com/products";
const PRODUCT_LIMIT = 20;
const PAGE_SIZE = 8;
const app = document.querySelector("#app");

let products = [];
let cart = loadCart();
let isLoading = true;
let loadError = "";
let notice = "";
let currentPage = 1;

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function formatCurrency(value) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(value);
}

function getRoute() {
  const hash = window.location.hash || "#/";
  return ["#/", "#/cart", "#/checkout"].includes(hash) ? hash : "#/";
}

function getCartItem(productId) {
  return cart.find((item) => item.id === Number(productId));
}

async function fetchProducts() {
  isLoading = true;
  loadError = "";
  render();

  try {
    const response = await fetch(PRODUCTS_API);

    if (!response.ok) {
      throw new Error(`Products request failed with ${response.status}`);
    }

    const data = await response.json();
    products = Array.isArray(data)
      ? data.map(normalizeProduct).filter(Boolean).slice(0, PRODUCT_LIMIT)
      : [];
  } catch {
    loadError = "Products could not be loaded. Please check the connection and try again.";
  } finally {
    isLoading = false;
    render();
  }
}

function persistCart() {
  const result = saveCart(cart);
  notice = result.ok ? "" : result.message;
}

function renderHeader(route) {
  const cartCount = getCartCount(cart);

  return `
    <header class="site-header">
      <div class="top-bar">
        <a class="brand" href="#/" aria-label="Market Lane home">
          <span class="brand-mark" aria-hidden="true">ML</span>
          <span>Market Lane</span>
        </a>
        <form class="search-shell" role="search" aria-label="Product search">
          <label class="sr-only" for="product-search">Search products</label>
          <input id="product-search" type="search" value="Search is coming soon" disabled />
          <button type="button" disabled aria-label="Search">Search</button>
        </form>
        <nav aria-label="Primary navigation">
          <a href="#/" class="${route === "#/" ? "is-active" : ""}">Home</a>
          <a href="#/cart" class="${route === "#/cart" ? "is-active" : ""}">Cart <strong>${cartCount}</strong></a>
          <a href="#/checkout" class="${route === "#/checkout" ? "is-active" : ""}">Checkout</a>
        </nav>
      </div>
      <div class="sub-bar">
        <span>Today&apos;s picks</span>
        <span>Free demo delivery</span>
        <span>Secure local cart</span>
      </div>
    </header>
  `;
}

function renderHome() {
  if (isLoading) {
    return `
      <section class="state-panel" aria-live="polite" aria-busy="true">
        <h1>Loading products</h1>
        <p>Fetching the latest storefront items.</p>
      </section>
    `;
  }

  if (loadError) {
    return `
      <section class="state-panel" role="alert">
        <h1>Products unavailable</h1>
        <p>${escapeHtml(loadError)}</p>
        <button class="primary-button" type="button" data-action="retry-products">Retry</button>
      </section>
    `;
  }

  if (products.length === 0) {
    return `
      <section class="state-panel" role="status">
        <h1>No products found</h1>
        <p>The products API returned no usable products.</p>
      </section>
    `;
  }

  const paginated = paginateProducts(products, currentPage, PAGE_SIZE);

  return `
    <section class="home-layout" aria-labelledby="home-title">
      <div class="page-heading">
        <p>Fake Store API storefront</p>
        <h1 id="home-title">Shop deals inspired by your day</h1>
        <span>${products.length} products available</span>
      </div>
      <div class="product-grid">
        ${paginated.items.map(renderProductCard).join("")}
      </div>
      ${renderPagination(paginated)}
    </section>
  `;
}

function renderProductCard(product) {
  const cartItem = getCartItem(product.id);

  return `
    <article class="product-card">
      <div class="product-media">
        ${
          `<img src="${escapeHtml(product.image)}" alt="${escapeHtml(product.title)}" loading="lazy" data-image-fallback="photo" data-title="${escapeHtml(product.title)}" data-category="${escapeHtml(product.category)}" data-id="${product.id}" />`
        }
      </div>
      <div class="product-body">
        <div>
          <p class="eyebrow">${escapeHtml(product.category)}</p>
          <h2>${escapeHtml(product.title)}</h2>
        </div>
        <div class="rating-row" aria-label="Demo rating">
          <span aria-hidden="true">★★★★☆</span>
          <small>Prime demo</small>
        </div>
        <p>${escapeHtml(product.description.slice(0, 118))}${product.description.length > 118 ? "..." : ""}</p>
        <div class="product-footer">
          <div>
            <strong>${formatCurrency(product.price)}</strong>
            ${cartItem ? `<span class="in-cart">${cartItem.quantity} in cart</span>` : ""}
          </div>
          <button class="primary-button cart-button" type="button" data-action="add" data-id="${product.id}">
            ${cartItem ? "Add another" : "Add to cart"}
          </button>
        </div>
      </div>
    </article>
  `;
}

function renderPagination(paginated) {
  if (paginated.pageCount <= 1) {
    return "";
  }

  const pages = Array.from({ length: paginated.pageCount }, (_, index) => index + 1);

  return `
    <nav class="pagination" aria-label="Product pagination">
      <button type="button" data-action="page" data-page="${paginated.currentPage - 1}" ${
        paginated.currentPage === 1 ? "disabled" : ""
      }>Previous</button>
      ${pages
        .map(
          (page) => `
            <button type="button" data-action="page" data-page="${page}" class="${
              page === paginated.currentPage ? "is-current" : ""
            }" aria-label="Page ${page}" ${page === paginated.currentPage ? 'aria-current="page"' : ""}>
              ${page}
            </button>
          `,
        )
        .join("")}
      <button type="button" data-action="page" data-page="${paginated.currentPage + 1}" ${
        paginated.currentPage === paginated.pageCount ? "disabled" : ""
      }>Next</button>
    </nav>
  `;
}

function renderCart() {
  const summary = getCartSummary(cart);

  if (cart.length === 0) {
    return renderEmptyCart("Your cart is empty", "Add products from Home before reviewing your cart.");
  }

  return `
    <section class="cart-layout" aria-labelledby="cart-title">
      <div class="page-heading">
        <p>${summary.itemCount} item${summary.itemCount === 1 ? "" : "s"} selected</p>
        <h1 id="cart-title">Cart</h1>
      </div>
      <div class="cart-grid">
        <div class="cart-items">
          ${cart.map(renderCartItem).join("")}
        </div>
        <aside class="summary-panel" aria-labelledby="cart-summary-title">
          <h2 id="cart-summary-title">Cart summary</h2>
          ${renderSummaryRows(summary)}
          <a class="primary-link" href="#/checkout">Go to checkout</a>
        </aside>
      </div>
    </section>
  `;
}

function renderCartItem(item) {
  return `
    <article class="cart-item">
      <div class="cart-image">
        ${
          `<img src="${escapeHtml(item.image || createPhotoFallbackImage(item.title, "Cart", item.id))}" alt="${escapeHtml(item.title)}" loading="lazy" data-image-fallback="photo" data-title="${escapeHtml(item.title)}" data-category="Cart" data-id="${item.id}" />`
        }
      </div>
      <div class="cart-details">
        <h2>${escapeHtml(item.title)}</h2>
        <p>${formatCurrency(item.price)} each</p>
        <div class="quantity-controls" aria-label="Quantity controls for ${escapeHtml(item.title)}">
          <button type="button" data-action="decrease" data-id="${item.id}" aria-label="Decrease ${escapeHtml(item.title)} quantity">-</button>
          <span>${item.quantity}</span>
          <button type="button" data-action="increase" data-id="${item.id}" aria-label="Increase ${escapeHtml(item.title)} quantity">+</button>
        </div>
      </div>
      <div class="cart-total">
        <strong>${formatCurrency(item.price * item.quantity)}</strong>
        <button class="text-button danger" type="button" data-action="remove" data-id="${item.id}">
          Remove
        </button>
      </div>
    </article>
  `;
}

function renderCheckout() {
  const summary = getCartSummary(cart);

  if (cart.length === 0) {
    return renderEmptyCart("Checkout is waiting", "Your cart is empty. Add a product to see checkout totals.");
  }

  return `
    <section class="checkout-layout" aria-labelledby="checkout-title">
      <div class="page-heading">
        <p>No payment will be collected</p>
        <h1 id="checkout-title">Checkout summary</h1>
      </div>
      <div class="checkout-card">
        <div>
          <h2>Order items</h2>
          <ul class="checkout-list">
            ${cart
              .map(
                (item) => `
                  <li>
                    <span>${escapeHtml(item.title)} x ${item.quantity}</span>
                    <strong>${formatCurrency(item.price * item.quantity)}</strong>
                  </li>
                `,
              )
              .join("")}
          </ul>
        </div>
        <aside class="summary-panel" aria-labelledby="checkout-summary-title">
          <h2 id="checkout-summary-title">Total</h2>
          ${renderSummaryRows(summary)}
          <p class="fine-print">Demo checkout only. No order or payment request is sent.</p>
        </aside>
      </div>
    </section>
  `;
}

function renderSummaryRows(summary) {
  return `
    <dl class="summary-rows">
      <div>
        <dt>Subtotal</dt>
        <dd>${formatCurrency(summary.subtotal)}</dd>
      </div>
      <div>
        <dt>Estimated tax</dt>
        <dd>${formatCurrency(summary.tax)}</dd>
      </div>
      <div class="summary-total">
        <dt>Total</dt>
        <dd>${formatCurrency(summary.total)}</dd>
      </div>
    </dl>
  `;
}

function renderEmptyCart(title, message) {
  return `
    <section class="state-panel" role="status">
      <h1>${escapeHtml(title)}</h1>
      <p>${escapeHtml(message)}</p>
      <a class="primary-link" href="#/">Browse products</a>
    </section>
  `;
}

function renderView(route) {
  if (route === "#/cart") {
    return renderCart();
  }

  if (route === "#/checkout") {
    return renderCheckout();
  }

  return renderHome();
}

function render() {
  const route = getRoute();

  app.innerHTML = `
    <main class="app-shell">
      ${renderHeader(route)}
      ${notice ? `<p class="notice" role="status">${escapeHtml(notice)}</p>` : ""}
      ${renderView(route)}
    </main>
  `;
}

function handleClick(event) {
  const button = event.target.closest("button");

  if (!button) {
    return;
  }

  const { action, id } = button.dataset;

  if (action === "retry-products") {
    fetchProducts();
    return;
  }

  if (action === "add") {
    const product = products.find((candidate) => candidate.id === Number(id));
    if (product) {
      cart = addToCart(cart, product);
      persistCart();
      render();
    }
  }

  if (action === "page") {
    currentPage = Number(button.dataset.page) || 1;
    render();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  if (action === "increase") {
    cart = increaseQuantity(cart, id);
    persistCart();
    render();
  }

  if (action === "decrease") {
    cart = decreaseQuantity(cart, id);
    persistCart();
    render();
  }

  if (action === "remove") {
    cart = removeFromCart(cart, id);
    persistCart();
    render();
  }
}

function handleImageError(event) {
  const image = event.target;

  if (!image.matches("[data-image-fallback]")) {
    return;
  }

  if (image.dataset.imageFallback === "photo") {
    image.dataset.imageFallback = "local";
    image.src = createPhotoFallbackImage(
      image.dataset.title || image.alt,
      image.dataset.category,
      image.dataset.id,
    );
    return;
  }

  image.src = createFallbackImage(
    image.dataset.title || image.alt,
    image.dataset.category,
    image.dataset.id,
  );
  image.removeAttribute("data-image-fallback");
}

app.addEventListener("click", handleClick);
app.addEventListener("error", handleImageError, true);
window.addEventListener("hashchange", render);

fetchProducts();
