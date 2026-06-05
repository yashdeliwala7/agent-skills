# Implementation Plan: API Ecommerce App

## Overview

Build a small ecommerce frontend using plain HTML, CSS, and JavaScript. The Home view fetches products from `https://fakestoreapi.com/products`, users can add products to a persistent `localStorage` cart, and Cart plus Checkout views let users manage items and review totals. The app stays static and framework-free.

## Architecture Decisions

- Use one `index.html` with hash navigation: `#/`, `#/cart`, and `#/checkout`.
- Use plain CSS and JavaScript with no dependencies.
- Use the Fake Store API only for reading products.
- Show all valid Fake Store API products initially.
- Use an 8% demo tax rate for checkout totals.
- Keep pure cart and storage logic in `src/cart.js` and `src/storage.js` for Node tests.
- Keep browser rendering and API work in root `app.js` to preserve the simple HTML/CSS/JS project shape.
- Store cart items in `localStorage` with only display-safe fields: `id`, `title`, `price`, `image`, and `quantity`.

## Dependency Graph

```text
project scripts and static shell
  |
  |-- cart domain logic
  |     |
  |     |-- cart tests
  |
  |-- storage adapter
  |     |
  |     |-- storage tests
  |
  |-- API client / product normalization
  |     |
  |     |-- Home view rendering
  |
  |-- hash navigation
        |
        |-- Cart view
        |-- Checkout view
        |-- responsive/accessibility polish
```

## Task List

### Phase 1: Foundation

## Task 1: Add Static App Scaffold and Scripts

**Description:** Create the browser entry files and minimal npm scripts for local development, build sanity checks, tests, and linting.

**Acceptance criteria:**
- [ ] `index.html` loads `styles.css` and `app.js`.
- [ ] `package.json` has `dev`, `build`, `test`, and `lint` scripts.
- [ ] Build check verifies required app files exist.
- [ ] Dev server can serve the static app locally.

**Verification:**
- [ ] Build succeeds: `npm run build`.
- [ ] Lint succeeds: `npm run lint`.
- [ ] Manual check: local dev URL loads a basic app shell.

**Dependencies:** None.

**Files likely touched:**
- `package.json`
- `index.html`
- `app.js`
- `styles.css`
- `scripts/dev-server.js`
- `scripts/check-app.js`
- `scripts/lint.js`

**Estimated scope:** Medium: 5+ files, but each file is small and foundational.

## Task 2: Implement Cart Logic with Tests

**Description:** Add pure cart functions for adding products, increasing/decreasing quantity, removing items, counting items, and calculating subtotal/tax/total.

**Acceptance criteria:**
- [ ] Adding a product creates a cart item with quantity `1`.
- [ ] Adding the same product increments quantity.
- [ ] Quantity decrease never goes below `1`.
- [ ] Removing an item deletes it from the cart.
- [ ] Summary returns subtotal, tax, and total using the 8% tax rate.

**Verification:**
- [ ] Cart tests pass: `npm test`.
- [ ] Build succeeds: `npm run build`.

**Dependencies:** Task 1.

**Files likely touched:**
- `src/cart.js`
- `tests/cart.test.js`

**Estimated scope:** Small: 2 files.

## Task 3: Implement Cart Storage with Tests

**Description:** Add `localStorage` save/load helpers that persist cart state and safely recover from invalid or unavailable storage.

**Acceptance criteria:**
- [ ] Cart saves under one stable storage key.
- [ ] Valid stored cart data loads correctly.
- [ ] Invalid JSON falls back to an empty cart.
- [ ] Non-array or malformed cart data falls back to an empty cart.
- [ ] Storage write failures return a safe result without crashing.

**Verification:**
- [ ] Storage tests pass: `npm test`.
- [ ] Build succeeds: `npm run build`.

**Dependencies:** Task 2.

**Files likely touched:**
- `src/storage.js`
- `tests/storage.test.js`

**Estimated scope:** Small: 2 files.

### Checkpoint: Foundation and Logic

- [ ] `npm test` passes.
- [ ] `npm run build` passes.
- [ ] `npm run lint` passes.
- [ ] Cart and storage behavior are test-covered before UI wiring.

### Phase 2: API Products and Home View

## Task 4: Fetch and Normalize API Products

**Description:** Add API loading in `app.js`, normalize product data for rendering, and handle loading, empty, and error states.

**Acceptance criteria:**
- [ ] App fetches from `https://fakestoreapi.com/products`.
- [ ] API products are normalized with fallback values for missing title, price, category, description, and image.
- [ ] Home view shows a loading state while fetching.
- [ ] Home view shows an error state if fetching fails.
- [ ] Home view renders valid Fake Store API products.

**Verification:**
- [ ] Build succeeds: `npm run build`.
- [ ] Lint succeeds: `npm run lint`.
- [ ] Manual check: products load from the API in the browser.
- [ ] Manual check: simulated fetch failure shows an error state.

**Dependencies:** Task 1.

**Files likely touched:**
- `app.js`
- `styles.css`

**Estimated scope:** Small: 2 files.

## Task 5: Render Home Product Cards and Add to Cart

**Description:** Render product cards with image, title, price, category, short description, and add-to-cart behavior wired to the tested cart and storage modules.

**Acceptance criteria:**
- [ ] Each visible product card has image, title, price, category, short description, and add button.
- [ ] Add-to-cart updates cart state immediately.
- [ ] Cart count in navigation updates after adding.
- [ ] Cart persists after every add action.
- [ ] Broken or missing product images do not break layout.

**Verification:**
- [ ] Tests pass: `npm test`.
- [ ] Build succeeds: `npm run build`.
- [ ] Manual check: add a product and confirm cart count changes.
- [ ] Manual check: refresh page and confirm cart count persists.

**Dependencies:** Tasks 2, 3, and 4.

**Files likely touched:**
- `app.js`
- `styles.css`

**Estimated scope:** Small: 2 files.

### Checkpoint: Home Flow

- [ ] `npm test` passes.
- [ ] `npm run build` passes.
- [ ] Home fetches API products and add-to-cart works.

### Phase 3: Cart and Checkout Views

## Task 6: Add Hash Navigation

**Description:** Implement simple hash routing for Home, Cart, and Checkout views using navigation links and route-aware rendering.

**Acceptance criteria:**
- [ ] `#/` renders Home.
- [ ] `#/cart` renders Cart.
- [ ] `#/checkout` renders Checkout.
- [ ] Navigation links update active state.
- [ ] Unknown hash routes fall back to Home.

**Verification:**
- [ ] Build succeeds: `npm run build`.
- [ ] Lint succeeds: `npm run lint`.
- [ ] Manual check: navigation works without page reload.

**Dependencies:** Task 5.

**Files likely touched:**
- `app.js`
- `styles.css`

**Estimated scope:** Small: 2 files.

## Task 7: Build Cart View

**Description:** Render cart items with quantity controls, remove action, line totals, subtotal, and empty-cart state.

**Acceptance criteria:**
- [ ] Cart view lists selected products with title, image, price, quantity, and line total.
- [ ] Increase and decrease controls update quantity.
- [ ] Decrease never takes quantity below `1`.
- [ ] Remove action deletes the item.
- [ ] Empty cart state appears when cart has no items.
- [ ] Cart state saves after every cart-changing action.

**Verification:**
- [ ] Tests pass: `npm test`.
- [ ] Build succeeds: `npm run build`.
- [ ] Manual check: update quantity, remove item, and refresh to confirm persistence.

**Dependencies:** Task 6.

**Files likely touched:**
- `app.js`
- `styles.css`

**Estimated scope:** Small: 2 files.

## Task 8: Build Checkout View

**Description:** Render checkout summary with subtotal, estimated tax, total, item count, and empty-cart guidance.

**Acceptance criteria:**
- [ ] Checkout shows subtotal, 8% estimated tax, and final total.
- [ ] Checkout shows total item count.
- [ ] Checkout handles empty cart with a link back to Home.
- [ ] Checkout does not make payment or network calls.

**Verification:**
- [ ] Tests pass: `npm test`.
- [ ] Build succeeds: `npm run build`.
- [ ] Manual check: checkout totals match cart quantities and prices.

**Dependencies:** Task 7.

**Files likely touched:**
- `app.js`
- `styles.css`

**Estimated scope:** Small: 2 files.

### Checkpoint: Core App

- [ ] `npm test` passes.
- [ ] `npm run build` passes.
- [ ] User can navigate Home, Cart, and Checkout.
- [ ] Cart persists across refresh.

### Phase 4: Polish and Final Verification

## Task 9: Responsive and Accessibility Polish

**Description:** Make the app feel like a compact, usable ecommerce tool across mobile and desktop, with keyboard-accessible controls and readable states.

**Acceptance criteria:**
- [ ] Layout works at mobile and desktop widths.
- [ ] Buttons and links are keyboard accessible.
- [ ] Focus states are visible.
- [ ] Text does not overlap or overflow cards/buttons.
- [ ] Product images have useful alt text or safe fallback text.
- [ ] Loading, error, empty cart, and checkout-empty states are clear.

**Verification:**
- [ ] Lint succeeds: `npm run lint`.
- [ ] Build succeeds: `npm run build`.
- [ ] Manual check: tab through Home, Cart, and Checkout controls.
- [ ] Manual check: inspect layout at narrow and wide widths.

**Dependencies:** Tasks 4-8.

**Files likely touched:**
- `styles.css`
- `app.js`

**Estimated scope:** Small: 2 files.

## Task 10: Final Verification

**Description:** Run all automated checks and complete the manual happy-path test for the API ecommerce app.

**Acceptance criteria:**
- [ ] All automated checks pass.
- [ ] Products load from Fake Store API.
- [ ] Add, increase, decrease, remove, and checkout summary work.
- [ ] Cart persists after refresh.
- [ ] No backend, auth, payment, or product mutation behavior is present.

**Verification:**
- [ ] Tests pass: `npm test`.
- [ ] Build succeeds: `npm run build`.
- [ ] Lint succeeds: `npm run lint`.
- [ ] Manual check: Home -> add product -> Cart -> update quantity -> Checkout -> refresh.

**Dependencies:** Tasks 1-9.

**Files likely touched:**
- Only files needed for targeted verification fixes.

**Estimated scope:** Small: verification plus focused fixes.

### Checkpoint: Complete

- [ ] All success criteria from `SPEC.md` are met.
- [ ] Automated checks pass.
- [ ] Manual browser checks pass.
- [ ] Ready for `/review`.

## Risks and Mitigations

| Risk | Impact | Mitigation |
|------|--------|------------|
| API data is unstable or messy | Medium | Normalize products, add fallbacks for missing images/category/description, and limit to 12 valid products. |
| Network/API failure blocks Home | Medium | Add loading and error states; keep cart views usable from stored data. |
| Single-file app becomes hard to test | Medium | Keep pure cart/storage logic in `src/` modules while preserving simple user-facing files. |
| Adding `package.json` may affect existing repo scripts | Medium | Avoid `"type": "module"` if it breaks existing CommonJS scripts, or use `.mjs` only for new scripts. Verify existing validator still works. |
| Scope expands into production ecommerce | Medium | Follow `SPEC.md`: no backend, auth, payments, product mutations, search/filter in v1. |

## Parallelization Opportunities

- Cart/storage tests can be written independently after Task 1.
- Styling polish can proceed after the major markup structure stabilizes.
- Review can split into UI accessibility, cart correctness, and API/error handling perspectives.

## Open Questions Resolved for Build

- Use one `index.html` with hash navigation instead of separate HTML files.
- Use 8% demo tax.
- Show all valid products from the Fake Store API.
- Keep search/filtering out of scope for the first version.
