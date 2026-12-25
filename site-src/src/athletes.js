import athleteCatalog from "./athlete-catalog.json";
import shopCatalog from "./shop-catalog.json?athletes";

const ACCESS_CODE = "BLESSEDTEAM";
const UNLOCK_KEY = "wab_athlete_unlocked";
const COMING_SOON_SLUGS = [
  "wab-reflective-hat",
  "wab-reflective-tee",
  "wab-reflective-hoodie",
  "wab-reflective-shorts",
  "wab-bundle-night-miles",
  "wab-bundle-reflective-full",
  "wab-bundle-daily-miles",
];

const COLLECTION_LABELS = {
  all: "All",
  bundles: "Bundles",
  hats: "Hats",
  hoodies: "Hoodies & Sweatpants",
  shirts: "Shirts & Shorts",
  gear: "Gear & Everyday",
};

const lockScreen = document.getElementById("athlete-lock");
const lockForm = document.getElementById("athlete-lock-form");
const lockInput = document.getElementById("athlete-access-code");
const lockError = document.getElementById("athlete-lock-error");
const athleteApp = document.getElementById("athlete-app");
const storefrontTemplate = document.getElementById("athlete-storefront-template");

let lastTrigger = null;
let activeCollection = "all";
let catalogMounted = false;
let productsBySlug = {};

function money(value) {
  return `$${Number(value).toFixed(2)}`;
}

function savingsPercent(retail, athlete) {
  if (!retail) {
    return 0;
  }
  return Math.round(((retail - athlete) / retail) * 100);
}

function sizingNote(item, shopProduct) {
  if (shopProduct?.garment === "One size") {
    return "One size";
  }
  if (shopProduct?.garment === "Sizes S-2XL" || item.has_size_dropdown) {
    return "Sizes S-2XL selected at checkout";
  }
  return "One size";
}

function shopProductFor(item) {
  return (
    shopCatalog.products.find((product) => product.slug === item.slug) ||
    shopCatalog.products.find((product) => product.slug === item.id) ||
    null
  );
}

function buildAthleteProducts() {
  return athleteCatalog.items
    .filter((item) => item.cost_exceeds_retail !== true)
    .map((item) => {
      const shopProduct = shopProductFor(item);
      if (!shopProduct) {
        return null;
      }
      return {
        id: item.id,
        slug: item.slug,
        title: shopProduct.title || item.name,
        description: shopProduct.description,
        image: shopProduct.image,
        alt: shopProduct.alt || shopProduct.title || item.name,
        collection: shopProduct.collection,
        retailPrice: item.retail_price,
        athletePrice: item.athlete_price,
        podCost: item.pod_cost,
        usShipping: item.us_shipping,
        cardFee: item.card_fee,
        paymentLink: item.athlete_payment_link_url,
        savingsPercent: savingsPercent(item.retail_price, item.athlete_price),
        sizing: sizingNote(item, shopProduct),
        preorder: item.preorder === true,
        preorderButton: item.preorder_button || "",
        preorderNote: item.preorder_note || "",
      };
    })
    .filter(Boolean);
}

function liveCollections(products) {
  const present = new Set(products.map((product) => product.collection));
  return ["all", "bundles", "hats", "hoodies", "shirts", "gear"]
    .filter((id) => id === "all" || present.has(id))
    .map((id) => ({ id, label: COLLECTION_LABELS[id] }));
}

function isUnlocked() {
  try {
    return sessionStorage.getItem(UNLOCK_KEY) === "1";
  } catch (_error) {
    return false;
  }
}

function setUnlocked(unlocked) {
  try {
    if (unlocked) {
      sessionStorage.setItem(UNLOCK_KEY, "1");
    } else {
      sessionStorage.removeItem(UNLOCK_KEY);
    }
  } catch (_error) {
    // Ignore storage failures and keep the in-memory gate.
  }
}

function showLockError(visible) {
  if (!lockError) {
    return;
  }
  lockError.hidden = !visible;
}

function checkoutLabel(product) {
  if (product.preorder && product.preorderButton) {
    return product.preorderButton;
  }
  return "ORDER AT COST";
}

function createCheckoutControl(product) {
  const label = checkoutLabel(product);
  const link = document.createElement("a");
  link.className = "shop-btn";
  link.href = product.paymentLink;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  link.dataset.checkout = product.slug;
  link.textContent = label;
  link.setAttribute("aria-label", `${label}: ${product.title}`);
  return link;
}

function createProductCard(product, { featured = false } = {}) {
  const article = document.createElement("article");
  article.className = featured ? "product product-featured" : "product";
  article.dataset.collection = product.collection;
  article.dataset.slug = product.slug;
  if (product.preorder) {
    article.dataset.preorder = "true";
  }

  const media = document.createElement("button");
  media.className = "product-media";
  media.type = "button";
  media.dataset.productOpen = product.slug;
  media.setAttribute("aria-label", `View ${product.title}`);

  const image = document.createElement("img");
  image.src = product.image;
  image.alt = product.alt;
  image.width = 1024;
  image.height = 1024;
  image.loading = featured ? "eager" : "lazy";
  image.decoding = "async";
  media.append(image);

  const badges = document.createElement("div");
  badges.className = "product-badges";
  if (product.preorder) {
    const preorderBadge = document.createElement("span");
    preorderBadge.className = "product-badge product-badge-preorder";
    preorderBadge.textContent = "PRE-ORDER";
    badges.append(preorderBadge);
  }
  const badge = document.createElement("span");
  badge.className = "product-badge product-badge-save";
  badge.textContent = `SAVE ${product.savingsPercent}%`;
  badges.append(badge);
  media.append(badges);

  const title = document.createElement("h2");
  title.className = "product-title";
  const titleButton = document.createElement("button");
  titleButton.type = "button";
  titleButton.dataset.productOpen = product.slug;
  titleButton.textContent = product.title;
  title.append(titleButton);

  const price = document.createElement("p");
  price.className = "product-price";
  const retail = document.createElement("span");
  retail.className = "product-price-retail";
  retail.textContent = money(product.retailPrice);
  const athlete = document.createElement("span");
  athlete.className = "product-price-athlete";
  athlete.textContent = money(product.athletePrice);
  price.append(retail, athlete);

  const actions = document.createElement("div");
  actions.className = "product-actions";
  actions.append(createCheckoutControl(product));

  if (product.preorder && product.preorderNote) {
    const preorder = document.createElement("p");
    preorder.className = "product-preorder";
    preorder.textContent = product.preorderNote;
    article.append(media, title, price, preorder, actions);
    return article;
  }

  article.append(media, title, price, actions);
  return article;
}

function renderCatalog(products) {
  const productGrid = document.getElementById("product-grid");
  if (!productGrid) {
    return;
  }
  const fragment = document.createDocumentFragment();
  products.forEach((product) => {
    if (product.preorder) {
      return;
    }
    fragment.append(createProductCard(product));
  });
  productGrid.replaceChildren(fragment);
}

function renderComingSoon() {
  const comingSoonGrid = document.getElementById("coming-soon-grid");
  if (!comingSoonGrid) {
    return;
  }
  const fragment = document.createDocumentFragment();
  COMING_SOON_SLUGS.forEach((slug) => {
    const product = productsBySlug[slug];
    if (!product) {
      return;
    }
    fragment.append(createProductCard(product, { featured: true }));
  });
  comingSoonGrid.replaceChildren(fragment);
}

function renderFilters(products) {
  const filterBar = document.getElementById("shop-filters");
  if (!filterBar) {
    return;
  }
  const fragment = document.createDocumentFragment();
  liveCollections(products).forEach((collection, index) => {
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

function collectionMatches(cardCollection, active) {
  if (active === "all") {
    return true;
  }
  if (active === "apparel") {
    return cardCollection === "hoodies" || cardCollection === "shirts";
  }
  return cardCollection === active;
}

function applyCollectionFilter(collectionId) {
  activeCollection = collectionId || "all";
  const filterBar = document.getElementById("shop-filters");
  const productGrid = document.getElementById("product-grid");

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
    card.hidden = !collectionMatches(card.dataset.collection, activeCollection);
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
  const productModal = document.getElementById("product-modal");
  if (productModal) {
    productModal.hidden = true;
  }
  document.body.classList.remove("shop-modal-open");
  if (lastTrigger && typeof lastTrigger.focus === "function") {
    lastTrigger.focus();
  }
  lastTrigger = null;
}

function fillProductModal(product) {
  const productImage = document.getElementById("product-modal-image");
  const productTitle = document.getElementById("product-modal-title");
  const productPrice = document.getElementById("product-modal-price");
  const productNote = document.getElementById("product-modal-note");
  const productPreorder = document.getElementById("product-modal-preorder");
  const productCopy = document.getElementById("product-modal-copy");
  const productBreakdown = document.getElementById("product-modal-breakdown");
  const buy = document.getElementById("product-modal-buy");

  productImage.src = product.image;
  productImage.alt = product.alt;
  productTitle.textContent = product.title;
  productPrice.replaceChildren();
  const retail = document.createElement("span");
  retail.className = "product-price-retail";
  retail.textContent = money(product.retailPrice);
  const athlete = document.createElement("span");
  athlete.className = "product-price-athlete";
  athlete.textContent = money(product.athletePrice);
  productPrice.append(retail, athlete);
  productNote.textContent = product.sizing;
  if (productPreorder) {
    const preorderNote = product.preorder ? String(product.preorderNote || "").trim() : "";
    productPreorder.textContent = preorderNote;
    productPreorder.hidden = !preorderNote;
  }
  productCopy.textContent = product.description;
  productBreakdown.textContent = `POD Cost: ${money(product.podCost)} · US Shipping: ${money(product.usShipping)} · Card Fee: ${money(product.cardFee)} · Athlete Total: ${money(product.athletePrice)} · Retail: ${money(product.retailPrice)}`;
  const label = checkoutLabel(product);
  buy.href = product.paymentLink;
  buy.target = "_blank";
  buy.rel = "noopener noreferrer";
  buy.dataset.checkout = product.slug;
  buy.textContent = label;
  buy.setAttribute("aria-label", `${label}: ${product.title}`);
}

function openProductModal(slug, trigger) {
  const product = productsBySlug[slug];
  const productModal = document.getElementById("product-modal");
  if (!product || !productModal) {
    return;
  }
  fillProductModal(product);
  openModal(productModal, trigger);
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
  const orderSuccessBanner = document.getElementById("order-success-banner");
  if (!orderSuccessBanner) {
    return;
  }
  const params = new URLSearchParams(window.location.search);
  orderSuccessBanner.hidden = params.get("order") !== "success";
}

function dismissOrderSuccessBanner() {
  const orderSuccessBanner = document.getElementById("order-success-banner");
  if (orderSuccessBanner) {
    orderSuccessBanner.hidden = true;
  }
  stripOrderSuccessParam();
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

function lockPortal() {
  setUnlocked(false);
  catalogMounted = false;
  productsBySlug = {};
  closeModals();
  if (athleteApp) {
    athleteApp.replaceChildren();
    athleteApp.hidden = true;
  }
  if (lockScreen) {
    lockScreen.hidden = false;
  }
  document.body.classList.add("is-locked");
  document.body.classList.remove("is-unlocked");
  if (lockInput) {
    lockInput.value = "";
    lockInput.focus();
  }
  showLockError(false);
}

function mountStorefront() {
  if (!athleteApp || !storefrontTemplate || catalogMounted) {
    return;
  }

  const products = buildAthleteProducts();
  productsBySlug = Object.fromEntries(products.map((product) => [product.slug, product]));

  athleteApp.replaceChildren(storefrontTemplate.content.cloneNode(true));
  athleteApp.hidden = false;
  if (lockScreen) {
    lockScreen.hidden = true;
  }
  document.body.classList.remove("is-locked");
  document.body.classList.add("is-unlocked");

  const readyProducts = products.filter((product) => !product.preorder);
  renderFilters(readyProducts);
  renderCatalog(products);
  renderComingSoon();
  applyCollectionFilter("all");
  showOrderSuccessBanner();
  catalogMounted = true;
}

function unlockPortal() {
  setUnlocked(true);
  showLockError(false);
  mountStorefront();
}

function handleUnlockSubmit(event) {
  event.preventDefault();
  const entered = String(lockInput?.value || "").trim();
  if (entered.toUpperCase() === ACCESS_CODE) {
    unlockPortal();
    return;
  }
  showLockError(true);
}

if (lockForm) {
  lockForm.addEventListener("submit", handleUnlockSubmit);
}

document.addEventListener("click", (event) => {
  if (!catalogMounted) {
    return;
  }

  const collectionNav = event.target.closest("[data-collection-nav]");
  if (collectionNav) {
    event.preventDefault();
    applyCollectionFilter(collectionNav.dataset.collectionNav);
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

  if (event.target.closest("[data-order-banner-close]")) {
    dismissOrderSuccessBanner();
    return;
  }

  if (event.target.closest("[data-athlete-lock]")) {
    lockPortal();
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

if (isUnlocked()) {
  mountStorefront();
} else if (lockInput) {
  lockInput.focus();
}
