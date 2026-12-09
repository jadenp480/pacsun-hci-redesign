
/*
  CSE 463 — PacSun Shopping Redesign
  Milestone 2 Revised Prototype

  S1: Homepage
  S2: Product Listings
  S3: Product Details
  S4: Product Selection
  S5: Unavailable Size and Recovery
  S6: Shopping Cart
  S7: Checkout and Order Review
  S8: Order Confirmation

  All inventory, prices, taxes, and orders are simulated.
*/

// ========================================
// PRODUCT DATA
// ========================================

const app = document.getElementById("app");

const products = [
  {
    id: 1,
    name: "Dylan Baggy Jeans",
    wash: "Light Indigo",
    price: 59.95,
    image: "images/dylan.webp",
    description: "Relaxed, everyday denim in a light wash."
  },
  {
    id: 2,
    name: "Ryan Baggy Jeans",
    wash: "Dark Indigo",
    price: 64.95,
    image: "images/ryan.webp",
    description: "Oversized denim in a deep indigo wash."
  },
  {
    id: 3,
    name: "Blake Baggy Jeans",
    wash: "Medium Indigo",
    price: 54.95,
    image: "images/blake.webp",
    description: "Comfortable baggy jeans in a medium wash."
  }
];

const sizes = ["28", "30", "32", "34", "36"];
const lengths = ["28", "30", "32"];

// ========================================
// APPLICATION STATE
// ========================================

const emptyCheckout = () => ({
  first: "",
  last: "",
  email: "",
  address: "",
  city: "",
  state: "",
  zip: ""
});

const state = {
  currentScreen: "S1",
  productId: null,
  size: "",
  length: "30",
  quantity: 1,
  cart: [],
  cartError: "",
  cartNotice: "",
  checkout: emptyCheckout(),
  checkoutErrors: {},
  reviewMode: false,
  confirmedOrder: null
};

// ========================================
// HELPERS
// ========================================

const money = amount => "$" + amount.toFixed(2);

const productById = id =>
  products.find(product => product.id === Number(id));

const selectedProduct = () =>
  productById(state.productId);

function isUnavailable(product, size) {
  return product?.wash === "Dark Indigo" && size === "32";
}

function hasUnavailableCartItems() {
  return state.cart.some(item =>
    isUnavailable(productById(item.productId), item.size)
  );
}

function cartCount() {
  return state.cart.reduce(
    (total, item) => total + item.quantity,
    0
  );
}

function subtotal() {
  return state.cart.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );
}

function shipping() {
  return subtotal() >= 50 ? 0 : 5;
}

// Simulated tax, not an actual tax calculation.
function tax() {
  return Math.round(subtotal() * 0.08 * 100) / 100;
}

function grandTotal() {
  return subtotal() + shipping() + tax();
}

function updateBag() {
  const bag = document.getElementById("bag-button");

  if (bag) {
    bag.textContent = `Bag (${cartCount()})`;
  }
}

function show(html, screen) {
  state.currentScreen = screen;
  app.innerHTML = html;
  updateBag();
  window.scrollTo(0, 0);
}

function btn(text, id, secondary = false, disabled = false) {
  const className = secondary ? "secondary-btn" : "primary-btn";

  return `
    <button
      type="button"
      id="${id}"
      class="${className}"
      ${disabled ? "disabled" : ""}
    >
      ${text}
    </button>
  `;
}

function escapeHTML(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

// ========================================
// S1 — HOMEPAGE
// ========================================

function renderHome() {
  show(`
    <section class="hero">
      <p>MEN'S DENIM COLLECTION</p>

      <h1>Find Your Perfect Fit.</h1>

      <p>
        Explore jeans with clear sizing,
        meaningful choices, and an easy
        path to checkout.
      </p>

      ${btn("Shop Baggy Jeans", "shop-jeans")}
    </section>
  `, "S1");

  document.getElementById("shop-jeans").onclick = () => {
    renderProducts();
  };
}

// ========================================
// S2 — PRODUCT LISTINGS
// ========================================

function renderProducts(filter = "All") {
  const visible = filter === "All"
    ? products
    : products.filter(p => p.wash === filter);

  show(`
    <section class="catalog">
      <p class="eyebrow">Men / Jeans</p>

      <h1>Men's Baggy Jeans</h1>

      <p class="muted">
        Compare wash and price before choosing your fit.
      </p>

      <div class="filter-row">
        <label for="wash-filter">Filter by wash</label>

        <select id="wash-filter">
          <option value="All">All washes</option>

          ${products.map(p => `
            <option value="${p.wash}">
              ${p.wash}
            </option>
          `).join("")}
        </select>
      </div>

      <div class="product-grid">
        ${visible.map(p => `
          <article class="product-card">
            <img
              src="${p.image}"
              alt="${p.name} in ${p.wash}"
            >

            <h2>${p.name}</h2>
            <p>${p.wash}</p>
            <p class="price">${money(p.price)}</p>

            <button
              type="button"
              class="primary-btn full"
              data-product="${p.id}"
            >
              View Details
            </button>
          </article>
        `).join("")}
      </div>
    </section>
  `, "S2");

  const filterSelect = document.getElementById("wash-filter");
  filterSelect.value = filter;

  filterSelect.onchange = event => {
    renderProducts(event.target.value);
  };

  document.querySelectorAll("[data-product]").forEach(button => {
    button.onclick = () => {
      state.productId = Number(button.dataset.product);

      // Milestone 2 revision:
      // Preserve previously selected waist, inseam,
      // and quantity when comparing another product.
      renderDetails("S3");
    };
  });
}

// ========================================
// S3 / S4 / S5 — PRODUCT SELECTION
// ========================================

function renderDetails(requestedScreen = "S4") {
  const product = selectedProduct();

  if (!product) {
    renderProducts();
    return;
  }

  const outOfStock = isUnavailable(product, state.size);
  const screen = outOfStock ? "S5" : requestedScreen;

  show(`
    <section class="catalog">
      <p class="eyebrow">
        Men / Jeans / ${product.name}
      </p>

      <div class="details-layout">
        <div class="details-image">
          <img
            src="${product.image}"
            alt="${product.name}, ${product.wash}"
          >

          <p class="muted">
            ${product.wash} · Illustrative product imagery
          </p>
        </div>

        <div class="details-info">
          <h1>${product.name}</h1>

          <p>${product.description}</p>

          <p class="detail-price">
            ${money(product.price)}
          </p>

          <fieldset class="option-group">
            <legend>Wash</legend>

            <div class="option-buttons">
              ${products.map(p => `
                <button
                  type="button"
                  data-wash="${p.id}"
                  class="option-btn ${
                    p.id === product.id ? "selected" : ""
                  }"
                  aria-pressed="${p.id === product.id}"
                >
                  ${p.wash}
                </button>
              `).join("")}
            </div>
          </fieldset>

          <fieldset class="option-group">
            <legend>Waist size</legend>

            <div class="option-buttons">
              ${sizes.map(size => `
                <button
                  type="button"
                  data-size="${size}"
                  class="option-btn ${
                    state.size === size ? "selected" : ""
                  }"
                  aria-pressed="${state.size === size}"
                >
                  ${size}
                </button>
              `).join("")}
            </div>
          </fieldset>

          <div class="option-group">
            <label for="length-select">Inseam</label>

            <select id="length-select">
              ${lengths.map(length => `
                <option
                  value="${length}"
                  ${state.length === length ? "selected" : ""}
                >
                  ${length} inches
                </option>
              `).join("")}
            </select>
          </div>

          <div class="option-group">
            <label for="quantity-select">Quantity</label>

            <select id="quantity-select">
              ${[1, 2, 3, 4, 5].map(qty => `
                <option
                  value="${qty}"
                  ${state.quantity === qty ? "selected" : ""}
                >
                  ${qty}
                </option>
              `).join("")}
            </select>
          </div>

          <div class="status" role="status" aria-live="polite">
            ${outOfStock ? `
              <div class="unavailable-box" role="alert">
                <h2>Size Unavailable</h2>

                <p>
                  Waist 32 in Dark Indigo is unavailable
                  in this simulated inventory.
                </p>

                <p>
                  Your selected wash, waist, inseam,
                  and quantity have been kept.
                  Choose another wash or waist size
                  before adding to your bag.
                </p>

                ${btn(
                  "Switch to Medium Indigo",
                  "recover"
                )}
              </div>
            ` : state.size ? `
              <p class="available-message">
                This combination is available.
              </p>
            ` : `
              <p class="muted">
                Choose a waist size to check availability.
              </p>
            `}
          </div>

          <div class="selection-summary">
            <h2>Your Selection</h2>

            <p>
              <strong>Product:</strong> ${product.name}
            </p>

            <p>
              <strong>Wash:</strong> ${product.wash}
            </p>

            <p>
              <strong>Waist:</strong>
              ${state.size || "Not selected"}
            </p>

            <p>
              <strong>Inseam:</strong>
              ${state.length} inches
            </p>

            <p>
              <strong>Quantity:</strong>
              ${state.quantity}
            </p>

            <p>
              <strong>Subtotal:</strong>
              ${money(product.price * state.quantity)}
            </p>
          </div>

          ${btn(
            outOfStock ? "Unavailable — Change Selection" : "Add to Bag",
            "add-to-bag",
            false,
            !state.size || outOfStock
          )}

          ${btn(
            "Back to Products",
            "back-products",
            true
          )}
        </div>
      </div>
    </section>
  `, screen);

  // Preserve size when changing wash.
  // An unavailable choice stays selected and
  // Add to Bag becomes disabled.
  document.querySelectorAll("[data-wash]").forEach(button => {
    button.onclick = () => {
      state.productId = Number(button.dataset.wash);
      renderDetails("S4");
    };
  });

  // Preserve wash when changing size.
  // An unavailable choice stays selected.
  document.querySelectorAll("[data-size]").forEach(button => {
    button.onclick = () => {
      state.size = button.dataset.size;
      renderDetails("S4");
    };
  });

  document.getElementById("length-select").onchange = event => {
    state.length = event.target.value;
    renderDetails("S4");
  };

  document.getElementById("quantity-select").onchange = event => {
    state.quantity = Number(event.target.value);
    renderDetails("S4");
  };

  document.getElementById("back-products").onclick = () => {
    renderProducts();
  };

  if (outOfStock) {
    document.getElementById("recover").onclick = () => {
      // Change only the wash, retaining other options.
      state.productId = 3;
      renderDetails("S4");
    };
  }

  document.getElementById("add-to-bag").onclick = () => {
    if (!state.size || isUnavailable(selectedProduct(), state.size)) {
      return;
    }

    const p = selectedProduct();

    const matchingItem = state.cart.find(item =>
      item.productId === p.id &&
      item.size === state.size &&
      item.length === state.length
    );

    if (matchingItem) {
      matchingItem.quantity += state.quantity;
    } else {
      state.cart.push({
        productId: p.id,
        name: p.name,
        wash: p.wash,
        image: p.image,
        price: p.price,
        size: state.size,
        length: state.length,
        quantity: state.quantity
      });
    }

    state.cartError = "";
    state.cartNotice = "";

    renderCart();
  };
}

// ========================================
// S6 — SHOPPING CART
// ========================================

function renderCart() {
  const empty = state.cart.length === 0;
  const hasUnavailableSelection = hasUnavailableCartItems();

  show(`
    <section class="catalog">
      <p class="eyebrow">Men / Shopping Bag</p>

      <h1>Your Shopping Bag</h1>

      <p class="muted">
        Review and edit the wash, waist, inseam,
        and quantity without removing an item.
        Your other selections are preserved.
      </p>

      ${state.cartNotice && !hasUnavailableSelection ? `
        <p
          class="available-message"
          role="status"
          aria-live="polite"
        >
          ${state.cartNotice}
        </p>
      ` : ""}

      ${hasUnavailableSelection ? `
        <div
          role="alert"
          class="unavailable-box"
        >
          <h2>Selection Unavailable</h2>

          <p>
            Waist 32 in Dark Indigo is unavailable.
          </p>

          <p>
            Your selection has been preserved.
            Change the wash or waist to an available
            combination before continuing to checkout.
          </p>
        </div>
      ` : state.cartError ? `
        <div
          role="alert"
          class="unavailable-box"
        >
          <h2>Selection Notice</h2>
          <p>${state.cartError}</p>
        </div>
      ` : ""}

      ${empty ? `
        <div class="empty-cart">
          <h2>Your bag is empty.</h2>

          ${btn(
            "Shop Baggy Jeans",
            "continue-shopping"
          )}
        </div>
      ` : `
        <div class="cart-layout">
          <div class="cart-items">
            ${state.cart.map((item, index) => `
              <article class="cart-item">
                <img
                  src="${item.image}"
                  alt="${item.name}"
                >

                <div>
                  <h2>${item.name}</h2>

                  <p class="price">
                    ${money(item.price)}
                  </p>

                  <div class="cart-fields">
                    <label>
                      Wash

                      <select
                        data-index="${index}"
                        data-field="productId"
                      >
                        ${products.map(p => `
                          <option
                            value="${p.id}"
                            ${p.id === item.productId
                              ? "selected" : ""}
                          >
                            ${p.wash}
                          </option>
                        `).join("")}
                      </select>
                    </label>

                    <label>
                      Waist

                      <select
                        data-index="${index}"
                        data-field="size"
                      >
                        ${sizes.map(size => `
                          <option
                            value="${size}"
                            ${item.size === size
                              ? "selected" : ""}
                          >
                            ${size}
                          </option>
                        `).join("")}
                      </select>
                    </label>

                    <label>
                      Inseam

                      <select
                        data-index="${index}"
                        data-field="length"
                      >
                        ${lengths.map(length => `
                          <option
                            value="${length}"
                            ${item.length === length
                              ? "selected" : ""}
                          >
                            ${length} inches
                          </option>
                        `).join("")}
                      </select>
                    </label>

                    <label>
                      Quantity

                      <select
                        data-index="${index}"
                        data-field="quantity"
                      >
                        ${[1, 2, 3, 4, 5].map(qty => `
                          <option
                            value="${qty}"
                            ${item.quantity === qty
                              ? "selected" : ""}
                          >
                            ${qty}
                          </option>
                        `).join("")}
                      </select>
                    </label>
                  </div>

                  <p>
                    Item total:
                    <strong>
                      ${money(item.price * item.quantity)}
                    </strong>
                  </p>

                  <button
                    type="button"
                    class="remove-btn"
                    data-remove="${index}"
                  >
                    Remove Item
                  </button>
                </div>
              </article>
            `).join("")}
          </div>

          <aside class="order-box">
            <h2>Order Summary</h2>

            ${summaryHTML(false)}

            <p class="muted">
              All pricing is simulated.
              Tax is shown at checkout.
            </p>

            ${btn(
              hasUnavailableSelection
                ? "Resolve Unavailable Selection"
                : "Continue to Checkout",
              "checkout",
              false,
              hasUnavailableSelection
            )}

            ${hasUnavailableSelection ? `
              <p class="form-error" role="alert">
                Checkout is unavailable until
                the selected size and wash are available.
              </p>
            ` : ""}

            ${btn(
              "Continue Shopping",
              "continue-shopping",
              true
            )}
          </aside>
        </div>
      `}
    </section>
  `, "S6");

  document.querySelectorAll("[data-field]").forEach(select => {
    select.onchange = () => {
      editCart(
        Number(select.dataset.index),
        select.dataset.field,
        select.value
      );
    };
  });

  document.querySelectorAll("[data-remove]").forEach(button => {
    button.onclick = () => {
      state.cart.splice(Number(button.dataset.remove), 1);
      state.cartError = "";
      state.cartNotice = "";
      renderCart();
    };
  });

  document.getElementById("continue-shopping").onclick = () => {
    state.cartError = "";
    state.cartNotice = "";

    if (state.cart.length > 0) {
      const item = state.cart[0];

      state.size = item.size;
      state.length = item.length;
      state.quantity = item.quantity;
    }

    renderProducts();
  };

  if (!empty) {
    document.getElementById("checkout").onclick = () => {
      if (hasUnavailableCartItems()) {
        renderCart();
        return;
      }

      state.checkoutErrors = {};
      state.reviewMode = false;
      renderCheckout();
    };
  }
}

// ========================================
// CART EDITING
// ========================================

function editCart(index, field, value) {
  const item = state.cart[index];

  if (!item) return;

  // Apply the user's selection without reverting it.
  if (field === "productId") {
    const product = productById(value);

    if (!product) return;

    item.productId = product.id;
    item.name = product.name;
    item.wash = product.wash;
    item.image = product.image;
    item.price = product.price;

  } else if (field === "quantity") {
    item.quantity = Number(value);

  } else {
    item[field] = value;
  }

  // Keep the chosen combination even if unavailable.
  const product = productById(item.productId);
  const unavailable = isUnavailable(product, item.size);

  if (unavailable) {
    state.cartError =
      "Waist 32 in Dark Indigo is unavailable. " +
      "Change the wash or waist before checkout.";

    state.cartNotice = "";
  } else {
    state.cartError = "";

    if (field === "productId") {
      state.cartNotice =
        `Wash updated to ${item.wash}. ` +
        `Waist ${item.size}, inseam ${item.length}, ` +
        `and quantity ${item.quantity} preserved.`;
    } else {
      state.cartNotice =
        "Selection updated. Your other options were preserved.";
    }
  }

  renderCart();
}

// ========================================
// ORDER TOTALS
// ========================================

function summaryHTML(includeTax = true) {
  return `
    <div class="summary-row">
      <span>Subtotal</span>
      <strong>${money(subtotal())}</strong>
    </div>

    <div class="summary-row">
      <span>Shipping</span>
      <span>
        ${shipping() === 0 ? "Free" : money(shipping())}
      </span>
    </div>

    ${includeTax ? `
      <div class="summary-row">
        <span>Simulated Tax (8%)</span>
        <span>${money(tax())}</span>
      </div>

      <div class="summary-row total">
        <span>Total</span>
        <span>${money(grandTotal())}</span>
      </div>
    ` : `
      <div class="summary-row total">
        <span>Total Before Tax</span>
        <span>${money(subtotal() + shipping())}</span>
      </div>
    `}
  `;
}

// ========================================
// S7 — CHECKOUT
// ========================================

const checkoutFields = [
  {
    id: "first",
    label: "First Name",
    autocomplete: "given-name"
  },
  {
    id: "last",
    label: "Last Name",
    autocomplete: "family-name"
  },
  {
    id: "email",
    label: "Email",
    autocomplete: "email"
  },
  {
    id: "address",
    label: "Street Address",
    autocomplete: "street-address"
  },
  {
    id: "city",
    label: "City",
    autocomplete: "address-level2"
  },
  {
    id: "state",
    label: "State (2 letters)",
    autocomplete: "address-level1"
  },
  {
    id: "zip",
    label: "ZIP Code",
    autocomplete: "postal-code"
  }
];

function renderCheckout() {
  if (!state.cart.length) {
    renderCart();
    return;
  }

  // Prevent checkout if an invalid combination remains.
  if (hasUnavailableCartItems()) {
    renderCart();
    return;
  }

  const formFields = checkoutFields.map(field => `
    <label
      class="${field.id === "address" ? "wide" : ""}"
      for="field-${field.id}"
    >
      ${field.label}

      <input
        id="field-${field.id}"
        name="${field.id}"
        autocomplete="${field.autocomplete}"
        value="${escapeHTML(state.checkout[field.id])}"
        aria-invalid="${Boolean(state.checkoutErrors[field.id])}"
        required
      >

      ${state.checkoutErrors[field.id] ? `
        <span class="form-error">
          ${state.checkoutErrors[field.id]}
        </span>
      ` : ""}
    </label>
  `).join("");

  const shippingForm = `
    <h2>Shipping Information</h2>

    <p class="muted">
      Use fictional information only.
      All fields are required.
    </p>

    <form id="shipping-form" novalidate>
      <div class="form-grid">
        ${formFields}
      </div>

      <div class="button-row">
        <button class="primary-btn" type="submit">
          Review Order
        </button>
      </div>
    </form>
  `;

  const checkout = state.checkout;

  const orderReview = `
    <h2>Review Your Order</h2>

    <p>
      <strong>Shipping to:</strong>
      ${escapeHTML(checkout.first)}
      ${escapeHTML(checkout.last)},
      ${escapeHTML(checkout.address)},
      ${escapeHTML(checkout.city)},
      ${escapeHTML(checkout.state)}
      ${escapeHTML(checkout.zip)}
    </p>

    <p>
      <strong>Email:</strong>
      ${escapeHTML(checkout.email)}
    </p>

    <ul class="review-list">
      ${state.cart.map(item => `
        <li>
          <img
            src="${item.image}"
            alt="${item.name}"
          >

          <span>
            ${item.name}<br>
            ${item.wash} · Waist ${item.size} ·
            Inseam ${item.length}<br>
            Quantity ${item.quantity} ·
            ${money(item.price * item.quantity)}
          </span>
        </li>
      `).join("")}
    </ul>

    <p class="notice">
      No real payment is collected or processed.
      Confirming creates a simulated order only.
    </p>

    ${btn(
      "Confirm Simulated Order",
      "confirm"
    )}

    ${btn(
      "Edit Shipping Details",
      "edit-shipping",
      true
    )}
  `;

  show(`
    <section class="catalog">
      <p class="eyebrow">
        Checkout / ${state.reviewMode
          ? "Order Review"
          : "Shipping"}
      </p>

      <h1>Simulated Checkout</h1>

      <div class="checkout-layout">
        <div>
          ${state.reviewMode ? orderReview : shippingForm}

          ${btn(
            "Back to Bag",
            "back-to-bag",
            true
          )}
        </div>

        <aside class="order-box">
          <h2>Order Summary</h2>

          ${summaryHTML(true)}

          <p class="muted">
            Demo tax rate only.
            Not based on a real shipping address.
          </p>
        </aside>
      </div>
    </section>
  `, "S7");

  document.getElementById("back-to-bag").onclick = () => {
    state.reviewMode = false;
    renderCart();
  };

  if (state.reviewMode) {
    document.getElementById("edit-shipping").onclick = () => {
      state.reviewMode = false;
      renderCheckout();
    };

    document.getElementById("confirm").onclick = confirmOrder;
  } else {
    checkoutFields.forEach(field => {
      document.getElementById("field-" + field.id).oninput = event => {
        state.checkout[field.id] = event.target.value;
      };
    });

    document.getElementById("shipping-form").onsubmit = event => {
      event.preventDefault();
      validateCheckout();
    };
  }
}

// ========================================
// CHECKOUT VALIDATION
// ========================================

function validateCheckout() {
  const checkout = state.checkout;
  const errors = {};

  checkoutFields.forEach(field => {
    if (!checkout[field.id].trim()) {
      errors[field.id] = "Required field";
    }
  });

  if (
    checkout.email &&
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(checkout.email)
  ) {
    errors.email = "Enter a valid email";
  }

  if (
    checkout.state &&
    !/^[a-zA-Z]{2}$/.test(checkout.state.trim())
  ) {
    errors.state = "Use a two-letter state code";
  }

  if (
    checkout.zip &&
    !/^\d{5}$/.test(checkout.zip.trim())
  ) {
    errors.zip = "Enter a five-digit ZIP code";
  }

  state.checkoutErrors = errors;

  if (Object.keys(errors).length) {
    renderCheckout();

    document
      .querySelector('[aria-invalid="true"]')
      ?.focus();

    return;
  }

  state.reviewMode = true;
  renderCheckout();
}

// ========================================
// S8 — CONFIRMATION
// ========================================

function confirmOrder() {
  if (!state.cart.length || hasUnavailableCartItems()) {
    renderCart();
    return;
  }

  state.confirmedOrder = {
    items: state.cart.map(item => ({ ...item })),
    total: grandTotal(),
    email: state.checkout.email,
    number: "DEMO-" + Math.floor(
      100000 + Math.random() * 900000
    )
  };

  state.cart = [];
  state.cartError = "";
  state.cartNotice = "";
  state.reviewMode = false;

  renderConfirmation();
}

function renderConfirmation() {
  const order = state.confirmedOrder;

  if (!order) {
    renderHome();
    return;
  }

  show(`
    <section class="confirmation">
      <div class="check" aria-hidden="true">
        ✓
      </div>

      <p class="eyebrow">
        S8 / Simulated Completion
      </p>

      <h1>Order Confirmed</h1>

      <p>
        Your simulated purchase is complete.
        No payment was made and no items will ship.
      </p>

      <div class="order-box">
        <h2>Confirmation ${order.number}</h2>

        <p>
          <strong>Email:</strong>
          ${escapeHTML(order.email)}
        </p>

        ${order.items.map(item => `
          <p>
            ${item.quantity} × ${item.name} ·
            ${item.wash} ·
            Waist ${item.size} ·
            Inseam ${item.length}
          </p>
        `).join("")}

        <p>
          <strong>
            Simulated Total: ${money(order.total)}
          </strong>
        </p>
      </div>

      ${btn(
        "Reset Prototype for Next Participant",
        "reset"
      )}
    </section>
  `, "S8");

  document.getElementById("reset").onclick = resetPrototype;
}

// ========================================
// RESET PROTOTYPE
// ========================================

function resetPrototype() {
  state.productId = null;
  state.size = "";
  state.length = "30";
  state.quantity = 1;
  state.cart = [];
  state.cartError = "";
  state.cartNotice = "";
  state.checkout = emptyCheckout();
  state.checkoutErrors = {};
  state.reviewMode = false;
  state.confirmedOrder = null;

  renderHome();
}

// ========================================
// GLOBAL NAVIGATION
// ========================================

document.getElementById("home-link").onclick = event => {
  event.preventDefault();
  renderHome();
};

document.getElementById("nav-men").onclick = () => {
  renderProducts();
};

document.getElementById("nav-jeans").onclick = () => {
  renderProducts();
};

document.getElementById("bag-button").onclick = () => {
  state.cartError = "";
  state.cartNotice = "";
  renderCart();
};

// ========================================
// START APPLICATION
// ========================================

renderHome();
