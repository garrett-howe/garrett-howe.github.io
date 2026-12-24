import catalog from "./shop-catalog.json";

const CONTACT_EMAIL = "garrett@urbangatecapital.com";

// Paste each Stripe Payment Link URL here when Garrett generates them.
// Leave a value as "" to show Coming Soon and keep the email-to-order fallback.
// New catalog slugs default to Coming Soon until a link is added below.
const STRIPE_PAYMENT_LINKS = {
  "blessing-kit": "",
  "warmup-kit": "",
  "everyday-carry-bundle": "",
  "runner-hat-stone": "",
  "hat-camo": "",
  "hat-black": "",
  "hat-olive": "",
  "hat-bone": "",
  "hat-navy": "",
  "hat-twotone": "",
  "heavyweight-hoodie": "",
  "hoodie-brown": "",
  "hoodie-bone": "",
  "hoodie-blue": "",
  "sweatpants-charcoal": "",
  "heavyweight-tee": "",
  "tee-brown": "",
  "tee-black": "",
  "lightweight-runner-tee": "",
  "tank-white": "",
  "training-shorts": "",
  "shorts-stone": "",
  "shorts-olive": "",
  "socks-pack": "",
  "backpack-black": "",
  "bottle-black": "",
  "notebook-black": "",
  "pens-black": "",
  "hat-5p-forest-marker": "",
  "hat-5p-rust-block": "",
  "hat-5p-cream-forest-2tone": "",
  "hat-5p-slate-minimal": "",
  "hat-5p-charcoal-tonal": "",
  "hat-5p-sand-black-2tone": "",
  "hat-5p-burgundy-serif": "",
  "hat-5p-white-black-vented": "",
  "hat-5p-cobalt-rise": "",
  "hat-5p-sage-collegiate": "",
  "hat-5p-ochre-marker": "",
  "hat-5p-navy-red-2tone": "",
  "hat-5p-camo-tan-5p": "",
  "hat-5p-black-rust-vented": "",
  "hat-5p-stone-navy-2tone": "",
  "hat-5p-espresso-cream-5p": "",
  "bundle-hat-3pack": "",
  "bundle-race-day": "",
  "hoodie-forest": "",
  "hoodie-charcoal-rise": "",
  "tee-cream-serif": "",
  "tank-black-runner": "",
  "shorts-navy": "",
  "hat-beanie-black": "",
  "hat-serif-forest": "",
  "hat-serif-navy": "",
  "hat-block-black-white": "",
  "hat-mesh-olive-trucker": "",
  "hat-dad-washed-charcoal": "",
  "hat-dad-washed-khaki": "",
  "hat-reflective-night": "",
  "hat-bucket-stone": "",
  "crewneck-grey": "",
  "crewneck-forest": "",
  "hoodie-navy-serif": "",
  "hoodie-black-stealth": "",
  "tee-forest-marker": "",
  "tee-slate-rise": "",
  "longsleeve-charcoal": "",
  "longsleeve-bone": "",
  "shorts-forest": "",
  "shorts-charcoal": "",
  "sweatpants-bone": "",
  "sweatpants-forest": "",
  "gear-duffel-black": "",
  "gear-sling-black": "",
  "gear-tumbler-steel": "",
  "bundle-marathon-prep": "",
  "hat-5p-teal-marker": "",
  "hat-5p-maroon-gold-2tone": "",
  "hat-5p-olive-orange-vented": "",
  "hat-5p-grey-black-2tone": "",
  "hat-serif-stone": "",
  "hat-corduroy-espresso": "",
  "hat-corduroy-forest": "",
  "hat-visor-white": "",
  "qzip-charcoal": "",
  "qzip-forest": "",
  "hoodie-washed-sage": "",
  "hoodie-burgundy": "",
  "tee-navy-block": "",
  "tee-charcoal-runner": "",
  "tank-olive-runner": "",
  "longsleeve-forest": "",
  "shorts-grey-5in": "",
  "shorts-rust-5in": "",
  "joggers-black-tech": "",
  "socks-black-crew": "",
  "gear-pen-brass": "",
  "gear-tote-canvas": "",
  "gear-mug-ceramic": "",
  "bundle-complete-runner": "",
  "hat-5p-hunter-gold-2tone": "",
  "hat-5p-chalk-olive-2tone": "",
  "hat-5p-midnight-tonal": "",
  "hat-5p-clay-marker": "",
  "hat-5p-ice-grey-vented": "",
  "hat-5p-camel-navy-2tone": "",
  "hat-5p-steel-serif": "",
  "hat-5p-black-gold-rise": "",
};

const COMING_SOON_LABEL = "Coming Soon";

const PRODUCTS = Object.fromEntries(catalog.products.map((product) => [product.slug, product]));

const productGrid = document.getElementById("product-grid");
const filterBar = document.getElementById("shop-filters");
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
let activeCollection = "all";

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
    `I would like to reserve or order ${product.title} (${product.price}) from garretthowe.co/whatablessing.`,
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

function createProductCard(product, index) {
  const article = document.createElement("article");
  article.className = "product";
  article.dataset.collection = product.collection;
  if (product.collection === "bundles" && index === 0) {
    article.id = "bundles";
  }

  const media = document.createElement("button");
  media.className = "product-media";
  media.type = "button";
  media.dataset.productOpen = product.slug;
  media.setAttribute("aria-label", `View ${product.title}`);

  const image = document.createElement("img");
  image.src = product.image;
  image.alt = product.alt || product.title;
  image.width = 1024;
  image.height = 1024;
  image.loading = "lazy";
  image.decoding = "async";
  media.append(image);

  const title = document.createElement("h2");
  title.className = "product-title";
  const titleButton = document.createElement("button");
  titleButton.type = "button";
  titleButton.dataset.productOpen = product.slug;
  titleButton.textContent = product.title;
  title.append(titleButton);

  const price = document.createElement("p");
  price.className = "product-price";
  price.textContent = product.price;

  const note = document.createElement("p");
  note.className = "product-note";
  note.textContent = product.note;

  const actions = document.createElement("div");
  actions.className = "product-actions";
  const checkout = document.createElement("button");
  checkout.className = "shop-btn is-coming-soon";
  checkout.type = "button";
  checkout.dataset.checkout = product.slug;
  checkout.textContent = COMING_SOON_LABEL;
  actions.append(checkout);

  article.append(media, title, price, note, actions);
  return article;
}

function renderCatalog() {
  if (!productGrid) {
    return;
  }

  const fragment = document.createDocumentFragment();
  catalog.products.forEach((product, index) => {
    fragment.append(createProductCard(product, index));
  });
  productGrid.replaceChildren(fragment);
}

function renderFilters() {
  if (!filterBar) {
    return;
  }

  const fragment = document.createDocumentFragment();
  catalog.collections.forEach((collection, index) => {
    if (index > 0) {
      const separator = document.createElement("span");
      separator.className = "shop-filter-sep";
      separator.setAttribute("aria-hidden", "true");
      separator.textContent = "·";
      fragment.append(separator);
    }

    const button = document.createElement("button");
    button.className = "shop-filter";
    button.type = "button";
    button.dataset.collectionFilter = collection.id;
    button.textContent = collection.label;
    fragment.append(button);
  });
  filterBar.replaceChildren(fragment);
}

function applyCollectionFilter(collectionId) {
  activeCollection = collectionId || "all";

  if (filterBar) {
    filterBar.querySelectorAll("[data-collection-filter]").forEach((button) => {
      const isActive = button.dataset.collectionFilter === activeCollection;
      button.classList.toggle("is-active", isActive);
      button.setAttribute("aria-pressed", isActive ? "true" : "false");
    });
  }

  if (!productGrid) {
    return;
  }

  productGrid.classList.add("is-filtering");
  productGrid.querySelectorAll(".product").forEach((card) => {
    const matches = activeCollection === "all" || card.dataset.collection === activeCollection;
    card.hidden = !matches;
  });

  window.requestAnimationFrame(() => {
    productGrid.classList.remove("is-filtering");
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
  productImage.alt = product.alt || product.title;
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
  const filter = event.target.closest("[data-collection-filter]");
  if (filter) {
    applyCollectionFilter(filter.dataset.collectionFilter);
    return;
  }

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

renderFilters();
renderCatalog();
applyCollectionFilter("all");
syncCheckoutButtons();
