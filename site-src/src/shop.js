const CONTACT_EMAIL = "garrett@urbangatecapital.com";

// Paste each Stripe Payment Link URL here when Garrett generates them.
// Leave a value as "" to show Coming Soon and keep the email-to-order fallback.
const STRIPE_PAYMENT_LINKS = {
  "blessing-kit": "",
  "warmup-kit": "",
  "heavyweight-hoodie": "",
  "heavyweight-tee": "",
  "lightweight-runner-tee": "",
  "runner-hat-stone": "",
  "training-shorts": "",
};

const COMING_SOON_LABEL = "Coming Soon";

const PRODUCTS = {
  "blessing-kit": {
    slug: "blessing-kit",
    title: "THE BLESSING KIT - HOODIE + HAT",
    price: "$88.00",
    note: "Heavyweight Hoodie + 5-Panel Runner Hat · Save $6 · Free US shipping",
    description:
      'The hoodie you pull on before sunrise and the hat you wear for the miles after. A heather grey heavyweight hoodie with a tiny centered "WHAT A BLESSING" chest logo, paired with a stone 5-panel nylon runner hat with bold red marker embroidery.',
    garment: "",
    image: "/images/shop/wab-bundle-blessing.png",
    button: "GET THE KIT",
  },
  "warmup-kit": {
    slug: "warmup-kit",
    title: "THE WARMUP KIT - TEE + HAT",
    price: "$68.00",
    note: "Heavyweight Tee + 5-Panel Runner Hat · Save $6 · Free US shipping",
    description:
      'For warmer miles and everything after. A heavyweight tee with a tiny centered "WHAT A BLESSING" chest logo, paired with a stone 5-panel nylon runner hat with bold red marker embroidery.',
    garment: "",
    image: "/images/shop/wab-bundle-warmup.png",
    button: "GET THE KIT",
  },
  "heavyweight-hoodie": {
    slug: "heavyweight-hoodie",
    title: "HEAVYWEIGHT HOODIE",
    price: "$62.00",
    note: "Heavy fleece, relaxed fit, tiny centered chest logo",
    description:
      'Heavy fleece with a relaxed fit and a tiny centered "WHAT A BLESSING" chest logo with a small red underline. Made to be worn on repeat, from the pre-run coffee to the end of the day.',
    garment: "Cotton Heritage heavyweight fleece",
    image: "/images/shop/wab-hoodie-grey.png",
    button: "BUY NOW",
  },
  "heavyweight-tee": {
    slug: "heavyweight-tee",
    title: "HEAVYWEIGHT TEE",
    price: "$42.00",
    note: "Soft heavyweight cotton, tiny centered chest logo",
    description:
      'Soft, broken-in heavyweight cotton with a tiny centered "WHAT A BLESSING" chest logo.',
    garment: "Comfort Colors 1717 garment-dyed",
    image: "/images/shop/wab-tee-olive.png",
    button: "BUY NOW",
  },
  "lightweight-runner-tee": {
    slug: "lightweight-runner-tee",
    title: "LIGHTWEIGHT RUNNER TEE",
    price: "$38.00",
    note: "Breathable moisture-wicking knit, tiny centered chest logo",
    description:
      'Breathable, moisture-wicking performance tee built for humid miles, tempo runs, and heavy sweat. Lightweight micro-mesh athletic fit with a tiny centered "WHAT A BLESSING" chest logo and red underline.',
    garment: "Lightweight moisture-wicking performance knit",
    image: "/images/shop/wab-runner-tee.jpg",
    button: "BUY NOW",
  },
  "runner-hat-stone": {
    slug: "runner-hat-stone",
    title: "RUNNER HAT - STONE",
    price: "$32.00",
    note: "Quick-dry 5-panel nylon with red marker embroidery",
    description:
      'Low-profile, lightweight, quick-dry 5-panel nylon that won\'t hold sweat. Bold red hand-drawn "WHAT A / BLESSING" embroidery on the front.',
    garment: "",
    image: "/images/shop/wab-hat-stone.png",
    button: "BUY NOW",
  },
  "training-shorts": {
    slug: "training-shorts",
    title: "TRAINING SHORTS",
    price: "$48.00",
    note: "Lightweight athletic shorts for runs, lifts, and long days",
    description: "Lightweight athletic shorts built for runs, lifts, and long days outside.",
    garment: "",
    image: "/images/shop/wab-shorts-black.png",
    button: "BUY NOW",
  },
};

const productModal = document.getElementById("product-modal");
const fallbackModal = document.getElementById("fallback-modal");
const productImage = document.getElementById("product-modal-image");
const productTitle = document.getElementById("product-modal-title");
const productPrice = document.getElementById("product-modal-price");
const productNote = document.getElementById("product-modal-note");
const productCopy = document.getElementById("product-modal-copy");
const productGarment = document.getElementById("product-modal-garment");
const productBuy = document.getElementById("product-modal-buy");
const fallbackTitle = document.getElementById("fallback-modal-title");
const fallbackCopy = document.getElementById("fallback-modal-copy");
const fallbackEmail = document.getElementById("fallback-modal-email");
const fallbackMail = document.getElementById("fallback-modal-mail");

let lastTrigger = null;
let activeProduct = null;

function encodeMailValue(value) {
  return encodeURIComponent(value).replace(/[!'()*]/g, (char) => {
    return `%${char.charCodeAt(0).toString(16).toUpperCase()}`;
  });
}

function orderDraft(product) {
  const subject = `What a Blessing order: ${product.title}`;
  const body = [
    "Hi Garrett,",
    "",
    `I would like to reserve or order ${product.title} (${product.price}) from garretthowe.co/shop.`,
    "",
    "Size:",
    "Quantity:",
    "Shipping address:",
    "",
    "Thank you!",
  ].join("\n");

  return {
    subject,
    body,
    href: `mailto:${CONTACT_EMAIL}?subject=${encodeMailValue(subject)}&body=${encodeMailValue(body)}`,
  };
}

function paymentLinkFor(slug) {
  return String(STRIPE_PAYMENT_LINKS[slug] || "").trim();
}

function checkoutLabel(product) {
  return paymentLinkFor(product.slug) ? product.button : COMING_SOON_LABEL;
}

function applyCheckoutButton(button, product) {
  if (!button || !product) {
    return;
  }

  const live = Boolean(paymentLinkFor(product.slug));
  button.textContent = checkoutLabel(product);
  button.dataset.checkout = product.slug;
  button.classList.toggle("is-coming-soon", !live);
  button.setAttribute("aria-label", live ? `${product.button}: ${product.title}` : `Coming Soon: ${product.title}`);
}

function syncCheckoutButtons() {
  document.querySelectorAll("[data-checkout]").forEach((button) => {
    applyCheckoutButton(button, PRODUCTS[button.dataset.checkout]);
  });
}

function openModal(modal, trigger) {
  lastTrigger = trigger || document.activeElement;
  modal.hidden = false;
  document.body.classList.add("shop-modal-open");
  const closeButton = modal.querySelector("[data-shop-close]");
  if (closeButton) {
    closeButton.focus();
  }
}

function closeModals() {
  [productModal, fallbackModal].forEach((modal) => {
    if (modal) {
      modal.hidden = true;
    }
  });
  document.body.classList.remove("shop-modal-open");
  if (lastTrigger && typeof lastTrigger.focus === "function") {
    lastTrigger.focus();
  }
  lastTrigger = null;
}

function fillProductModal(product) {
  activeProduct = product;
  productImage.src = product.image;
  productImage.alt = product.title;
  productTitle.textContent = product.title;
  productPrice.textContent = product.price;
  productNote.textContent = product.note;
  productCopy.textContent = product.description;
  productGarment.textContent = product.garment;
  productGarment.hidden = !product.garment;
  applyCheckoutButton(productBuy, product);
}

function openProductModal(slug, trigger) {
  const product = PRODUCTS[slug];
  if (!product || !productModal) {
    return;
  }
  fillProductModal(product);
  openModal(productModal, trigger);
}

function openFallbackModal(product, trigger) {
  const draft = orderDraft(product);
  fallbackTitle.textContent = `Order ${product.title}`;
  fallbackCopy.textContent = `Checkout for this item is not live yet. Email ${CONTACT_EMAIL} to reserve or order ${product.title} (${product.price}).`;
  fallbackEmail.textContent = CONTACT_EMAIL;
  fallbackEmail.href = draft.href;
  fallbackMail.href = draft.href;
  if (productModal && !productModal.hidden) {
    productModal.hidden = true;
  }
  openModal(fallbackModal, trigger);
}

function startCheckout(slug, trigger) {
  const product = PRODUCTS[slug];
  if (!product) {
    return;
  }

  const paymentLink = paymentLinkFor(slug);
  if (paymentLink) {
    window.location.href = paymentLink;
    return;
  }

  openFallbackModal(product, trigger);
}

document.addEventListener("click", (event) => {
  const opener = event.target.closest("[data-product-open]");
  if (opener) {
    openProductModal(opener.dataset.productOpen, opener);
    return;
  }

  const checkout = event.target.closest("[data-checkout]");
  if (checkout) {
    startCheckout(checkout.dataset.checkout, checkout);
    return;
  }

  if (event.target.closest("[data-shop-close]")) {
    closeModals();
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeModals();
  }
});

syncCheckoutButtons();
