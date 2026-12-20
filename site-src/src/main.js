const views = ["links", "resume", "pitch"];
const slides = Array.from(document.querySelectorAll(".slide"));
const dotsRoot = document.getElementById("deck-dots");
const deckCount = document.getElementById("deck-count");
const deckStage = document.getElementById("deck-stage");
const printButton = document.getElementById("print-resume");

let currentView = "links";
let currentSlide = 0;
let touchStartX = 0;

function pad(value) {
  return String(value).padStart(2, "0");
}

function setView(view, { updateHash = true } = {}) {
  if (!views.includes(view)) {
    view = "links";
  }

  currentView = view;
  document.body.classList.toggle("is-links-view", view === "links");

  document.querySelectorAll("[data-view-panel]").forEach((panel) => {
    const active = panel.dataset.viewPanel === view;
    panel.classList.toggle("is-active", active);
    panel.hidden = !active;
  });

  document.querySelectorAll("[data-view]").forEach((control) => {
    if (control.matches("button, .dock-tab, .view-tab")) {
      control.classList.toggle("is-active", control.dataset.view === view);
    }
  });

  if (updateHash) {
    const hash = view === "pitch" ? `#more/${currentSlide + 1}` : `#${view}`;
    if (location.hash !== hash) {
      history.replaceState(null, "", hash);
    }
  }

  window.scrollTo({ top: 0, behavior: "instant" in window ? "instant" : "auto" });
}

function renderDots() {
  dotsRoot.innerHTML = "";
  slides.forEach((_, index) => {
    const dot = document.createElement("button");
    dot.type = "button";
    dot.className = "deck-dot";
    dot.setAttribute("aria-label", `Go to slide ${index + 1}`);
    dot.addEventListener("click", () => setSlide(index));
    dotsRoot.appendChild(dot);
  });
}

function setSlide(index, { updateHash = true } = {}) {
  currentSlide = (index + slides.length) % slides.length;

  slides.forEach((slide, slideIndex) => {
    const active = slideIndex === currentSlide;
    slide.classList.toggle("is-active", active);
    slide.setAttribute("aria-hidden", active ? "false" : "true");
  });

  Array.from(dotsRoot.children).forEach((dot, dotIndex) => {
    dot.classList.toggle("is-active", dotIndex === currentSlide);
    dot.setAttribute("aria-current", dotIndex === currentSlide ? "true" : "false");
  });

  deckCount.textContent = `${pad(currentSlide + 1)} / ${pad(slides.length)}`;

  if (updateHash && currentView === "pitch") {
    history.replaceState(null, "", `#more/${currentSlide + 1}`);
  }

  if (currentView === "pitch" && window.matchMedia("(max-width: 859px)").matches) {
    const deckTop = document.querySelector(".deck-top");
    if (deckTop) {
      deckTop.scrollIntoView({ block: "start", behavior: "auto" });
    }
  }
}

function readHash() {
  const raw = location.hash.replace("#", "");
  if (!raw) {
    setView("links", { updateHash: false });
    setSlide(0, { updateHash: false });
    return;
  }

  const [view, slidePart] = raw.split("/");
  if (view === "pitch" || view === "media-kit" || view === "more") {
    const slideNumber = Number.parseInt(slidePart || "1", 10);
    setView("pitch", { updateHash: false });
    setSlide(Number.isFinite(slideNumber) ? slideNumber - 1 : 0, { updateHash: false });
    return;
  }

  if (views.includes(view)) {
    setView(view, { updateHash: false });
    return;
  }

  setView("links", { updateHash: false });
}

document.querySelectorAll("[data-view]").forEach((control) => {
  control.addEventListener("click", (event) => {
    const view = control.dataset.view;
    if (!view) {
      return;
    }
    if (control.tagName === "A") {
      event.preventDefault();
    }
    setView(view);
    if (view === "pitch") {
      setSlide(currentSlide);
    }
  });
});

document.querySelectorAll("[data-view-link]").forEach((link) => {
  link.addEventListener("click", (event) => {
    event.preventDefault();
    setView(link.dataset.viewLink);
  });
});

document.getElementById("deck-prev").addEventListener("click", () => setSlide(currentSlide - 1));
document.getElementById("deck-next").addEventListener("click", () => setSlide(currentSlide + 1));

document.addEventListener("keydown", (event) => {
  if (currentView !== "pitch") {
    return;
  }
  if (event.key === "ArrowRight") {
    setSlide(currentSlide + 1);
  }
  if (event.key === "ArrowLeft") {
    setSlide(currentSlide - 1);
  }
});

deckStage.addEventListener(
  "touchstart",
  (event) => {
    touchStartX = event.changedTouches[0].clientX;
  },
  { passive: true }
);

deckStage.addEventListener(
  "touchend",
  (event) => {
    const delta = event.changedTouches[0].clientX - touchStartX;
    if (Math.abs(delta) < 40) {
      return;
    }
    setSlide(currentSlide + (delta < 0 ? 1 : -1));
  },
  { passive: true }
);

printButton.addEventListener("click", () => {
  setView("resume");
  window.print();
});

window.addEventListener("hashchange", readHash);

renderDots();
readHash();
