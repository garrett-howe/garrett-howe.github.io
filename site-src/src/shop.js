import catalog from "./shop-catalog.json";

const CONTACT_EMAIL = "garrett@urbangatecapital.com";

// Stripe Payment Link URLs keyed by catalog slug.
// Leave a value as "" to show Coming Soon and keep the email-to-order fallback.
const STRIPE_PAYMENT_LINKS = {
  "wab-bundle-night-miles": "https://buy.stripe.com/test_aFa8wQbRB3zzfxd08mes02W",
  "wab-bundle-reflective-full": "https://buy.stripe.com/test_fZueVe8Fpc6598P9IWes02Y",
  "wab-bundle-garretts-bundle": "https://buy.stripe.com/test_dRm9AU6xh9XXfxdcV8es037",
  "wab-bundle-outdoor-essentials": "https://buy.stripe.com/test_dRm3cw2h18TT70H7AOes030",
  "wab-bundle-daily-miles": "https://buy.stripe.com/test_aFa14o8Fpda94Sz4oCes032",
  "everyday-carry-bundle": "https://buy.stripe.com/test_6oUbJ28Fpeed3Ov08mes002",
  "runner-hat-stone": "https://buy.stripe.com/test_5kQcN66xh7PP98Pg7kes003",
  "hat-camo": "https://buy.stripe.com/test_6oU3cwdZJ8TT98P2gues004",
  "hat-black": "https://buy.stripe.com/test_3cI6oI8Fp1rr84Lf3ges005",
  "hat-olive": "https://buy.stripe.com/test_00w7sM7Blgmlet95sGes006",
  "hat-bone": "https://buy.stripe.com/test_7sY4gA9Jt8TTacT7AOes007",
  "hat-navy": "https://buy.stripe.com/test_28EcN65tdeed98P5sGes008",
  "sweatpants-charcoal": "https://buy.stripe.com/test_28E6oI9Jt6LLacT3kyes00e",
  "tee-black": "https://buy.stripe.com/test_cNibJ2bRBc65cl13kyes00g",
  "socks-pack": "https://buy.stripe.com/test_aFa00kbRB1rr3Ov7AOes00m",
  "backpack-black": "https://buy.stripe.com/test_cNi28sdZJ2vv98P3kyes00n",
  "bottle-black": "https://buy.stripe.com/test_6oUfZig7Rda9fxd9IWes00o",
  "notebook-black": "https://buy.stripe.com/test_14A28s8Fp3zzbgX4oCes00p",
  "pens-black": "https://buy.stripe.com/test_4gM7sM1cXgml70HcV8es00r",
  "hat-5p-forest-marker": "https://buy.stripe.com/test_6oU9AU6xh9XXbgX3kyes00q",
  "hat-5p-rust-block": "https://buy.stripe.com/test_4gMeVeaNxda9bgXcV8es00t",
  "hat-5p-cream-forest-2tone": "https://buy.stripe.com/test_9B66oIbRB1rr4Sz5sGes00u",
  "hat-5p-slate-minimal": "https://buy.stripe.com/test_eVqcN608T9XXgBhdZces00v",
  "hat-5p-charcoal-tonal": "https://buy.stripe.com/test_7sY4gA8Fpgmlfxdg7kes00w",
  "hat-5p-sand-black-2tone": "https://buy.stripe.com/test_cNi9AUf3Nb215WD3kyes00x",
  "hat-5p-burgundy-serif": "https://buy.stripe.com/test_9B64gA9JtgmlgBh08mes00y",
  "hat-5p-white-black-vented": "https://buy.stripe.com/test_cNi28sg7Rgmlcl16wKes00z",
  "hat-5p-sage-collegiate": "https://buy.stripe.com/test_14AfZidZJ7PPet93kyes00B",
  "hat-5p-ochre-marker": "https://buy.stripe.com/test_bJe8wQ2h1b2184L6wKes00C",
  "hat-5p-navy-red-2tone": "https://buy.stripe.com/test_14A00kcVF9XX70H2gues00D",
  "hat-5p-camo-tan-5p": "https://buy.stripe.com/test_6oU7sM2h18TT5WDaN0es00E",
  "hat-5p-black-rust-vented": "https://buy.stripe.com/test_5kQaEYg7R9XXgBh08mes00F",
  "hat-5p-stone-navy-2tone": "https://buy.stripe.com/test_cNi14o6xh4DD70Hg7kes00G",
  "hat-5p-espresso-cream-5p": "https://buy.stripe.com/test_3cI3cw2h14DDgBhf3ges00H",
  "bundle-hat-3pack": "https://buy.stripe.com/test_00wfZi5td1rrdp5aN0es00I",
  "tee-cream-serif": "https://buy.stripe.com/test_14A3cw2h15HHacT9IWes00M",
  "hat-beanie-black": "https://buy.stripe.com/test_bJe5kE1cX0nn84L7AOes00P",
  "hat-serif-forest": "https://buy.stripe.com/test_9B6cN66xhda94Szf3ges00Q",
  "hat-serif-navy": "https://buy.stripe.com/test_28E28scVF8TT5WD5sGes00R",
  "hat-block-black-white": "https://buy.stripe.com/test_eVqcN6dZJeedbgX8ESes00S",
  "hat-mesh-olive-trucker": "https://buy.stripe.com/test_8x28wQaNxeed84L8ESes00T",
  "hat-dad-washed-charcoal": "https://buy.stripe.com/test_4gM5kE1cX9XXfxddZces00U",
  "hat-dad-washed-khaki": "https://buy.stripe.com/test_6oU28s3l50nnbgX9IWes00V",
  "hat-reflective-night": "https://buy.stripe.com/test_5kQ3cwg7R5HHacT9IWes00W",
  "hat-bucket-stone": "https://buy.stripe.com/test_fZu7sMaNxda9et9bR4es00X",
  "crewneck-grey": "https://buy.stripe.com/test_4gM8wQ7Bl2vvbgX2gues00Y",
  "crewneck-forest": "https://buy.stripe.com/test_00wdRag7R2vv5WD8ESes00Z",
  "hoodie-navy-serif": "https://buy.stripe.com/test_fZu14of3Nb213Ovf3ges011",
  "hoodie-black-stealth": "https://buy.stripe.com/test_9B600kdZJ3zz2Kr5sGes010",
  "longsleeve-bone": "https://buy.stripe.com/test_cNicN68Fp4DD70H5sGes015",
  "sweatpants-bone": "https://buy.stripe.com/test_bJedRag7R7PP3OvdZces018",
  "sweatpants-forest": "https://buy.stripe.com/test_dRmfZi8Fp9XX4Sz08mes019",
  "gear-duffel-black": "https://buy.stripe.com/test_4gMfZi5td1rrdp56wKes036",
  "gear-sling-black": "https://buy.stripe.com/test_dRm8wQf3N6LL84LcV8es01b",
  "gear-tumbler-steel": "https://buy.stripe.com/test_28E6oIdZJfihcl1g7kes01c",
  "bundle-marathon-prep": "https://buy.stripe.com/test_14A4gAg7Rda92KraN0es01d",
  "hat-5p-teal-marker": "https://buy.stripe.com/test_aFa8wQ7Bl1rracT1cqes01e",
  "hat-5p-maroon-gold-2tone": "https://buy.stripe.com/test_eVq8wQ8Fp8TTgBhf3ges01f",
  "hat-5p-grey-black-2tone": "https://buy.stripe.com/test_7sYbJ22h1fih70H3kyes01h",
  "hat-serif-stone": "https://buy.stripe.com/test_9B63cwaNx1rr0Cj1cqes01i",
  "hat-corduroy-espresso": "https://buy.stripe.com/test_28E3cwf3N9XXacT6wKes01j",
  "hat-corduroy-forest": "https://buy.stripe.com/test_00wfZi1cX6LL84L9IWes01k",
  "qzip-charcoal": "https://buy.stripe.com/test_28EcN65td8TT5WD3kyes01m",
  "qzip-forest": "https://buy.stripe.com/test_eVq6oI08T6LLbgX08mes01n",
  "hoodie-washed-sage": "https://buy.stripe.com/test_cNi8wQ3l54DD3Ov7AOes01o",
  "hoodie-burgundy": "https://buy.stripe.com/test_bJe28sf3Nda9bgX5sGes01p",
  "tee-navy-block": "https://buy.stripe.com/test_fZu8wQ4p95HH3OvdZces01q",
  "tee-charcoal-runner": "https://buy.stripe.com/test_8x2cN6aNx6LLet908mes01r",
  "socks-black-crew": "https://buy.stripe.com/test_6oUfZiaNx6LLdp56wKes01x",
  "gear-pen-brass": "https://buy.stripe.com/test_7sY8wQ5tdc6570H4oCes01y",
  "gear-mug-ceramic": "https://buy.stripe.com/test_6oU6oIaNx0nnfxd08mes01A",
  "hat-5p-hunter-gold-2tone": "https://buy.stripe.com/test_4gMcN62h15HHet9cV8es01C",
  "hat-5p-chalk-olive-2tone": "https://buy.stripe.com/test_5kQdRa8Fpda998P8ESes01D",
  "hat-5p-midnight-tonal": "https://buy.stripe.com/test_fZueVe4p9eedbgXcV8es01E",
  "hat-5p-clay-marker": "https://buy.stripe.com/test_eVqbJ24p92vvacT6wKes01F",
  "hat-5p-ice-grey-vented": "https://buy.stripe.com/test_bJe8wQ7Bl7PP84LbR4es01G",
  "hat-5p-camel-navy-2tone": "https://buy.stripe.com/test_9B67sMf3N7PPfxd08mes01H",
  "hat-5p-steel-serif": "https://buy.stripe.com/test_7sY6oI2h15HHdp5g7kes01I",
  "wab-reflective-hat": "https://buy.stripe.com/test_4gMcN6f3N8TTgBhdZces01Q",
  "wab-reflective-tee": "https://buy.stripe.com/test_bJe9AU9Jtb210Cj1cqes01R",
  "wab-reflective-hoodie": "https://buy.stripe.com/test_5kQ8wQg7R6LL2Kr08mes01S",
  "wab-reflective-shorts": "https://buy.stripe.com/test_14A8wQaNxgml1GncV8es01T",
  "wab-fly-cap-cream-khaki": "https://buy.stripe.com/test_3cI6oIbRBgml4Szf3ges01K",
  "wab-fly-cap-black-gold": "https://buy.stripe.com/test_fZufZi6xh9XX70H8ESes01L",
  "wab-fly-cap-olive-stone": "https://buy.stripe.com/test_3cI5kE4p9c652Krf3ges01M",
  "wab-fly-cap-navy-cream": "https://buy.stripe.com/test_aFaaEYdZJ6LLdp5aN0es01N",
  "wab-fly-cap-khaki-forest": "https://buy.stripe.com/test_eVq8wQ3l55HHacT08mes01O",
  "wab-fly-cap-all-black": "https://buy.stripe.com/test_9B67sMg7R1rret9cV8es01P",
  "hoodie-tonal-puff-charcoal": "https://buy.stripe.com/test_28E00kdZJ3zz1Gn7AOes03l",
};

const COMING_SOON_LABEL = "Coming Soon";
const COMING_SOON_SLUGS = [
  "wab-reflective-hat",
  "wab-reflective-tee",
  "wab-reflective-hoodie",
  "wab-reflective-shorts",
  "wab-bundle-night-miles",
  "wab-bundle-reflective-full",
  "wab-bundle-daily-miles",
  "hoodie-tonal-puff-charcoal",
];

const PRODUCTS = Object.fromEntries(catalog.products.map((product) => [product.slug, product]));

const productGrid = document.getElementById("product-grid");
const comingSoonGrid = document.getElementById("coming-soon-grid");
const filterBar = document.getElementById("shop-filters");
const productModal = document.getElementById("product-modal");
const fallbackModal = document.getElementById("fallback-modal");
const productImage = document.getElementById("product-modal-image");
const productTitle = document.getElementById("product-modal-title");
const productPrice = document.getElementById("product-modal-price");
const productNote = document.getElementById("product-modal-note");
const productShipping = document.getElementById("product-modal-shipping");
const productPreorder = document.getElementById("product-modal-preorder");
const productCopy = document.getElementById("product-modal-copy");
const productGarment = document.getElementById("product-modal-garment");
const fallbackTitle = document.getElementById("fallback-modal-title");
const fallbackCopy = document.getElementById("fallback-modal-copy");
const fallbackEmail = document.getElementById("fallback-modal-email");
const fallbackMail = document.getElementById("fallback-modal-mail");
const orderSuccessBanner = document.getElementById("order-success-banner");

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
  const product = PRODUCTS[slug];
  return String(product?.paymentLink || STRIPE_PAYMENT_LINKS[slug] || "").trim();
}

function checkoutLabel(product) {
  return paymentLinkFor(product.slug) ? product.button : COMING_SOON_LABEL;
}

function savingsLabel(note) {
  const match = String(note || "").match(/Save \$(\d+)/);
  return match ? `Save $${match[1]}` : "";
}

function parsePriceAmount(price) {
  return Number(String(price || "").replace(/[^0-9.]/g, ""));
}

function shippingNoteFor(product) {
  const amount = parsePriceAmount(product?.price);
  if (product?.collection === "bundles" || amount >= 75) {
    return "Free US shipping";
  }
  return "$5.99 flat US shipping under $75 · Free US shipping on orders $75+";
}

function createCheckoutControl(product, { gold = false } = {}) {
  const paymentLink = paymentLinkFor(product.slug);
  const live = Boolean(paymentLink);

  if (live) {
    const link = document.createElement("a");
    link.className = gold ? "shop-btn shop-btn-gold" : "shop-btn";
    link.href = paymentLink;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.dataset.checkout = product.slug;
    link.textContent = product.button;
    link.setAttribute("aria-label", `${product.button}: ${product.title}`);
    return link;
  }

  const button = document.createElement("button");
  button.className = "shop-btn is-coming-soon";
  button.type = "button";
  button.dataset.checkout = product.slug;
  button.textContent = COMING_SOON_LABEL;
  button.setAttribute("aria-label", `Coming Soon: ${product.title}`);
  return button;
}

function applyCheckoutButton(control, product) {
  if (!control || !product) {
    return control;
  }

  const next = createCheckoutControl(product, {
    gold: control.id === "product-modal-buy" || Boolean(control.classList?.contains("shop-btn-gold")),
  });
  if (control.id) {
    next.id = control.id;
  }
  control.replaceWith(next);
  return next;
}

function syncCheckoutButtons() {
  document.querySelectorAll("[data-checkout]").forEach((control) => {
    applyCheckoutButton(control, PRODUCTS[control.dataset.checkout]);
  });
}

function appendProductBadges(media, product, badgeLabel = "") {
  const wrap = document.createElement("div");
  wrap.className = "product-badges";
  let hasBadge = false;

  if (product.preorder) {
    const badge = document.createElement("span");
    badge.className = "product-badge product-badge-preorder";
    badge.textContent = "PRE-ORDER";
    wrap.append(badge);
    hasBadge = true;
  } else if (badgeLabel) {
    const badge = document.createElement("span");
    badge.className = "product-badge product-badge-reflective";
    badge.textContent = badgeLabel;
    wrap.append(badge);
    hasBadge = true;
  }

  const savings = savingsLabel(product.note);
  if (savings && (!badgeLabel || product.preorder)) {
    const badge = document.createElement("span");
    badge.className = "product-badge";
    badge.textContent = savings;
    wrap.append(badge);
    hasBadge = true;
  }

  if (hasBadge) {
    media.append(wrap);
  }
}

function createProductCard(product, index, { badgeLabel = "", featured = false } = {}) {
  const article = document.createElement("article");
  article.className = featured ? "product product-featured" : "product";
  article.dataset.collection = product.collection;
  if (product.slug) {
    article.dataset.slug = product.slug;
  }
  if (product.preorder) {
    article.dataset.preorder = "true";
  }
  if (product.collection === "bundles" && index === 0 && !product.preorder) {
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
  image.loading = featured ? "eager" : "lazy";
  image.decoding = "async";
  media.append(image);
  appendProductBadges(media, product, badgeLabel);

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
  actions.append(createCheckoutControl(product));

  if (product.preorder && product.preorderNote) {
    const preorder = document.createElement("p");
    preorder.className = "product-preorder";
    preorder.textContent = product.preorderNote;
    article.append(media, title, price, note, preorder, actions);
    return article;
  }

  article.append(media, title, price, note, actions);
  return article;
}

function renderCatalog() {
  if (!productGrid) {
    return;
  }

  const fragment = document.createDocumentFragment();
  let readyIndex = 0;
  catalog.products.forEach((product) => {
    if (product.preorder) {
      return;
    }
    fragment.append(createProductCard(product, readyIndex));
    readyIndex += 1;
  });
  productGrid.replaceChildren(fragment);
}

function renderComingSoon() {
  if (!comingSoonGrid) {
    return;
  }

  const fragment = document.createDocumentFragment();
  COMING_SOON_SLUGS.forEach((slug) => {
    const product = PRODUCTS[slug];
    if (!product) {
      return;
    }
    fragment.append(createProductCard(product, -1, { featured: true }));
  });
  comingSoonGrid.replaceChildren(fragment);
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

  const separator = document.createElement("span");
  separator.className = "shop-filter-sep";
  separator.setAttribute("aria-hidden", "true");
  separator.textContent = "·";
  fragment.append(separator);

  const comingSoonJump = document.createElement("a");
  comingSoonJump.className = "shop-filter shop-filter-jump";
  comingSoonJump.href = "#coming-soon";
  comingSoonJump.dataset.comingSoonJump = "true";
  comingSoonJump.textContent = "COMING SOON";
  fragment.append(comingSoonJump);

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

  document.querySelectorAll("[data-collection-nav]").forEach((link) => {
    const isActive = link.dataset.collectionNav === activeCollection;
    link.classList.toggle("is-active", isActive);
  });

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
  if (productShipping) {
    productShipping.textContent = shippingNoteFor(product);
  }
  if (productPreorder) {
    const preorderNote = product.preorder ? String(product.preorderNote || "").trim() : "";
    productPreorder.textContent = preorderNote;
    productPreorder.hidden = !preorderNote;
  }
  productCopy.textContent = product.description;
  productGarment.textContent = product.garment;
  productGarment.hidden = !product.garment;
  applyCheckoutButton(document.getElementById("product-modal-buy"), product);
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
    window.open(paymentLink, "_blank", "noopener,noreferrer");
    return;
  }

  openFallbackModal(product, trigger);
}

function isLiveCheckoutLink(control) {
  if (!control || control.tagName !== "A") {
    return false;
  }
  const href = String(control.getAttribute("href") || "").trim();
  return href.startsWith("https://buy.stripe.com/");
}

function stripOrderSuccessParam() {
  const url = new URL(window.location.href);
  if (url.searchParams.get("order") !== "success") {
    return;
  }
  url.searchParams.delete("order");
  const search = url.searchParams.toString();
  const next = `${url.pathname}${search ? `?${search}` : ""}${url.hash}`;
  window.history.replaceState({}, "", next);
}

function showOrderSuccessBanner() {
  if (!orderSuccessBanner) {
    return;
  }
  const params = new URLSearchParams(window.location.search);
  if (params.get("order") !== "success") {
    orderSuccessBanner.hidden = true;
    return;
  }
  orderSuccessBanner.hidden = false;
}

function dismissOrderSuccessBanner() {
  if (orderSuccessBanner) {
    orderSuccessBanner.hidden = true;
  }
  stripOrderSuccessParam();
}

const LAUNCH_PROMO_CODE = "LAUNCH15";
const launchCopyButton = document.querySelector("[data-copy-launch-code]");
const launchCopyStatus = document.querySelector("[data-launch-copy-status]");
let launchCopyResetTimer = 0;

function copyTextWithFallback(text) {
  const field = document.createElement("textarea");
  field.value = text;
  field.setAttribute("readonly", "");
  field.style.position = "fixed";
  field.style.top = "0";
  field.style.left = "-9999px";
  document.body.append(field);
  field.select();
  field.setSelectionRange(0, field.value.length);
  let copied = false;
  try {
    copied = document.execCommand("copy");
  } catch (_error) {
    copied = false;
  }
  field.remove();
  return copied;
}

async function copyLaunchPromoCode() {
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      await navigator.clipboard.writeText("LAUNCH15");
      return true;
    }
  } catch (_error) {
    // Fall through to the execCommand path when clipboard access is blocked.
  }
  return copyTextWithFallback(LAUNCH_PROMO_CODE);
}

function showLaunchCodeCopied() {
  if (!launchCopyButton) {
    return;
  }
  launchCopyButton.textContent = "COPIED";
  if (launchCopyStatus) {
    launchCopyStatus.textContent = "Promo code LAUNCH15 copied";
  }
  window.clearTimeout(launchCopyResetTimer);
  launchCopyResetTimer = window.setTimeout(() => {
    launchCopyButton.textContent = "LAUNCH15";
    if (launchCopyStatus) {
      launchCopyStatus.textContent = "";
    }
  }, 1800);
}

async function handleLaunchCodeCopy() {
  const copied = await copyLaunchPromoCode();
  if (copied) {
    showLaunchCodeCopied();
  }
}

function scrollToShopGrid() {
  const shop = document.getElementById("shop");
  if (shop) {
    shop.scrollIntoView({ behavior: "smooth", block: "start" });
  }
}

function scrollToComingSoon() {
  const comingSoon = document.getElementById("coming-soon");
  if (comingSoon) {
    comingSoon.scrollIntoView({ behavior: "smooth", block: "start" });
  }
}

document.addEventListener("click", (event) => {
  const collectionNav = event.target.closest("[data-collection-nav]");
  if (collectionNav) {
    event.preventDefault();
    applyCollectionFilter(collectionNav.dataset.collectionNav);
    scrollToShopGrid();
    return;
  }

  const shopJump = event.target.closest("[data-shop-jump]");
  if (shopJump) {
    event.preventDefault();
    applyCollectionFilter("all");
    scrollToShopGrid();
    return;
  }

  const comingSoonJump = event.target.closest("[data-coming-soon-jump]");
  if (comingSoonJump) {
    event.preventDefault();
    scrollToComingSoon();
    return;
  }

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
    if (isLiveCheckoutLink(checkout)) {
      return;
    }
    startCheckout(checkout.dataset.checkout, checkout);
    return;
  }

  if (event.target.closest("[data-order-banner-close]")) {
    dismissOrderSuccessBanner();
    return;
  }

  if (event.target.closest("[data-copy-launch-code]")) {
    handleLaunchCodeCopy();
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
renderComingSoon();
applyCollectionFilter("all");
syncCheckoutButtons();
showOrderSuccessBanner();
