const views = ["links", "lending", "investing", "running", "media", "more"];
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

function clampPercent(value) {
  return Math.min(100, Math.max(0, value));
}

function readSliderPercent(slider) {
  const raw = slider.style.getPropertyValue("--pos") || "50%";
  const parsed = Number.parseFloat(raw);
  return Number.isFinite(parsed) ? clampPercent(parsed) : 50;
}

function setSliderPercent(slider, value) {
  const percent = clampPercent(value);
  slider.style.setProperty("--pos", `${percent}%`);
  slider.setAttribute("aria-valuenow", String(Math.round(percent)));
}

function percentFromPointer(slider, clientX) {
  const rect = slider.getBoundingClientRect();
  if (!rect.width) {
    return readSliderPercent(slider);
  }
  return ((clientX - rect.left) / rect.width) * 100;
}

function initBeforeAfterSliders() {
  document.querySelectorAll(".ba-slider").forEach((slider) => {
    setSliderPercent(slider, readSliderPercent(slider));

    slider.addEventListener("pointerdown", (event) => {
      if (event.pointerType === "mouse" && event.button !== 0) {
        return;
      }
      slider.setPointerCapture(event.pointerId);
      setSliderPercent(slider, percentFromPointer(slider, event.clientX));
    });

    slider.addEventListener("pointermove", (event) => {
      if (!slider.hasPointerCapture(event.pointerId)) {
        return;
      }
      setSliderPercent(slider, percentFromPointer(slider, event.clientX));
    });

    const endDrag = (event) => {
      if (slider.hasPointerCapture(event.pointerId)) {
        slider.releasePointerCapture(event.pointerId);
      }
    };

    slider.addEventListener("pointerup", endDrag);
    slider.addEventListener("pointercancel", endDrag);

    slider.addEventListener("keydown", (event) => {
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        setSliderPercent(slider, readSliderPercent(slider) - 5);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        setSliderPercent(slider, readSliderPercent(slider) + 5);
      } else if (event.key === "Home") {
        event.preventDefault();
        setSliderPercent(slider, 0);
      } else if (event.key === "End") {
        event.preventDefault();
        setSliderPercent(slider, 100);
      }
    });
  });
}

initBeforeAfterSliders();

window.addEventListener("hashchange", readHash);

readHash();
