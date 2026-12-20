const views = ["links", "lending", "investing", "running", "more"];
const printButton = document.getElementById("print-resume");

let currentView = "links";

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
    const hash = `#${view}`;
    if (location.hash !== hash) {
      history.replaceState(null, "", hash);
    }
  }

  window.scrollTo({ top: 0, behavior: "instant" in window ? "instant" : "auto" });
}

function readHash() {
  if (!document.querySelector("[data-view-panel]")) {
    return;
  }

  const params = new URLSearchParams(location.search);
  const tab = params.get("tab");
  const raw = location.hash.replace("#", "");

  if (!raw && tab && views.includes(tab)) {
    setView(tab, { updateHash: true });
    return;
  }

  if (!raw) {
    setView("links", { updateHash: false });
    return;
  }

  const [view] = raw.split("/");
  if (view === "resume" || view === "media-kit" || view === "pitch") {
    setView("more", { updateHash: true });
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
  });
});

document.querySelectorAll("[data-view-link]").forEach((link) => {
  link.addEventListener("click", (event) => {
    event.preventDefault();
    setView(link.dataset.viewLink);
  });
});

if (printButton) {
  printButton.addEventListener("click", () => {
    setView("more");
    window.print();
  });
}

window.addEventListener("hashchange", readHash);

readHash();
