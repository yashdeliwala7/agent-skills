# Spec: API Ecommerce App

## Objective

Build a simple ecommerce project using plain HTML, CSS, and JavaScript. The app should fetch products from the Fake Store API, let users add products to a cart, persist the cart in `localStorage`, and provide Home, Cart, and Checkout pages/views.

Primary users:

- Developers testing the Agent Skills lifecycle on a small real-API frontend project.
- Shoppers using a demo storefront with product browsing, cart management, and checkout summary.

Source API:

```text
GET https://fakestoreapi.com/products
```

Expected product fields from the API include `id`, `title`, `price`, `description`, `category`, `image`, and `rating`.

Core user stories:

- As a shopper, I can open the Home page and see products loaded from the API.
- As a shopper, I can add a product to my cart.
- As a shopper, I can open the Cart page and see selected products.
- As a shopper, I can increase, decrease, or remove cart items.
- As a shopper, I can open the Checkout page and see subtotal, estimated tax, and total.
- As a shopper, my cart remains after refreshing or reopening the app.

Out of scope for version one:

- User login or registration.
- Real payment processing.
- Backend server or database.
- Admin product management.
- Order history.
- Product creation, update, or deletion through the API.

## Tech Stack

- HTML: single `index.html` file.
- CSS: single `styles.css` file.
- JavaScript: single `app.js` file unless tests require small separated modules.
- Data: Fake Store API.
- State: browser state plus `localStorage` for cart persistence.
- Tests: Node test runner or a minimal test setup if implementation separates cart logic.

No frontend framework is required. Avoid dependencies unless they are explicitly approved.

## Commands

Expected commands once implementation exists:

```bash
npm run dev
npm run build
npm test
npm run lint
```

If no npm project exists yet, add minimal scripts that:

- Start a local static server for development.
- Run a build/sanity check that required files exist.
- Run tests for cart and storage logic.
- Run a lint or formatting sanity check.

## Project Structure

Recommended simple structure:

```text
index.html          # App shell with Home, Cart, and Checkout views
styles.css          # All app styling
app.js              # Product fetching, routing/view state, cart UI, localStorage
tests/
  cart.test.js      # Cart behavior tests if cart logic is separated/exported
scripts/
  dev-server.js     # Optional local static server
  check-app.js      # Optional build/sanity check
```

If testability becomes awkward with one JavaScript file, it is acceptable to split pure logic into:

```text
src/cart.js
src/storage.js
```

But the user-facing app should still remain simple HTML, CSS, and JavaScript.

## Code Style

Keep the implementation readable and beginner-friendly. Use plain functions and avoid unnecessary abstractions.

Example style:

```js
function addToCart(cart, product) {
  const existingItem = cart.find((item) => item.id === product.id);

  if (existingItem) {
    return cart.map((item) =>
      item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item,
    );
  }

  return [
    ...cart,
    {
      id: product.id,
      title: product.title,
      price: product.price,
        image: product.image || "",
      quantity: 1,
    },
  ];
}
```

Conventions:

- Use camelCase for variables and functions.
- Use clear function names such as `fetchProducts`, `renderHome`, `renderCart`, `renderCheckout`, `saveCart`, and `loadCart`.
- Store only the cart data needed for display and totals.
- Treat API data as untrusted: handle missing images, missing category names, long descriptions, and failed requests.
- Use price values consistently as numbers from the API.
- Keep DOM event handling centralized and easy to follow.

## Testing Strategy

Required behavior to test:

- Adding a product creates a cart item with quantity `1`.
- Adding the same product again increments quantity.
- Increasing and decreasing quantity updates totals.
- Quantity never goes below `1`.
- Removing an item deletes it from the cart.
- Cart subtotal, tax, and total are calculated correctly.
- Cart saves to and loads from `localStorage`.
- Invalid stored cart data falls back to an empty cart.

Manual browser checks:

- Home page loads products from `https://fakestoreapi.com/products`.
- API loading state is visible while fetching.
- API error state is shown if products cannot load.
- Product cards show image, title, price, category, and add-to-cart button.
- Cart page shows cart items and quantity controls.
- Checkout page shows summary totals.
- Cart persists after refresh.
- Navigation between Home, Cart, and Checkout works.
- Layout works on mobile and desktop widths.

Recommended verification:

```bash
npm test
npm run build
npm run lint
```

## Boundaries

Always:

- Keep the app simple and framework-free.
- Use the Fake Store API only for reading products.
- Persist cart state in `localStorage`.
- Handle API loading, empty, and error states.
- Handle missing or broken product images gracefully.
- Keep Home, Cart, and Checkout available as separate pages/views.
- Run tests and build checks before calling implementation complete.

Ask first:

- Adding any dependency.
- Splitting into a framework project such as React or Vue.
- Adding backend code.
- Adding authentication.
- Adding real payment flow.
- Changing repository-level CI, hooks, or existing Agent Skills files.

Never:

- Store secrets, card details, or payment information.
- Make real purchase/payment calls.
- Mutate products through the Fake Store API.
- Remove failing tests to pass verification.
- Replace this repository's existing skill, agent, docs, or hook content.

## Functional Requirements

- The Home view fetches and displays products from the API.
- The Home view includes navigation to Cart and Checkout.
- Each product card includes image, title, price, category name, short description, and add-to-cart button.
- Users can add products to the cart from Home.
- The Cart view displays cart items with quantity controls, remove buttons, line totals, and cart subtotal.
- The Checkout view displays subtotal, estimated tax, and final total.
- Cart count is visible in navigation.
- Cart state is saved after every cart change.
- Cart state is restored on page load.
- Empty cart state is shown on Cart and Checkout views when needed.

## Non-Functional Requirements

- The app should run locally as static files.
- The UI should be responsive for mobile and desktop.
- The UI should be clear, compact, and easy to scan.
- Buttons and navigation should be keyboard accessible.
- The app should not crash when the API returns unexpected product data.
- Network failures should show a helpful error state.

## Success Criteria

- `SPEC.md` clearly defines an API-backed ecommerce app ready for `/plan`, `/build`, and `/test`.
- Future implementation uses the Fake Store API for Home products.
- Future implementation uses `localStorage` for cart persistence.
- Future implementation includes Home, Cart, and Checkout views.
- Future implementation avoids backend, auth, and real payment scope.
- Future implementation can be verified with automated cart/storage tests and manual browser checks.

## Open Questions

- Should Home, Cart, and Checkout be separate HTML files, or separate views inside one `index.html` using hash navigation like `#/cart`?
- What tax rate should checkout use for the demo?
- How many products should be shown initially: all API products or a limited first page such as 12 products?
- Should product search/filtering be included, or kept out of scope for this first version?
