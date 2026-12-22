const views = ["links", "lending", "investing", "running", "media", "goals", "saveknoxmuni", "familypromise"];
const goalsGroupViews = ["goals", "saveknoxmuni", "familypromise"];
const parkedViews = ["more", "resume", "media-kit", "pitch"];
const printButton = document.getElementById("print-resume");

let currentView = "links";

function isGoalsGroupView(view) {
  return goalsGroupViews.includes(view);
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
    if (control.matches("button, a, .dock-tab, .view-tab, .view-dropdown-item, .dock-dropdown-item, .goals-subnav-pill, .community-card-link")) {
      const active = control.dataset.view === view;
      control.classList.toggle("is-active", active);
      if (control.getAttribute("role") === "menuitem") {
        if (active) {
          control.setAttribute("aria-current", "page");
        } else {
          control.removeAttribute("aria-current");
        }
      }
    }
  });

  document.querySelectorAll("[data-nav-group]").forEach((control) => {
    const group = control.dataset.navGroup;
    control.classList.toggle("is-active", group === "goals" && isGoalsGroupView(view));
  });

  closeAllDropdowns();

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
  if (parkedViews.includes(view)) {
    setView("links", { updateHash: true });
    return;
  }

  if (views.includes(view)) {
    setView(view, { updateHash: false });
    return;
  }

  setView("links", { updateHash: true });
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

const dropdownCloseTimers = new WeakMap();

function getDropdownParts(dropdown) {
  return {
    trigger: dropdown.querySelector("[data-nav-group]"),
    menu: dropdown.querySelector("[role='menu']"),
    items: [...dropdown.querySelectorAll("[role='menuitem']")],
  };
}

function isDropdownOpen(dropdown) {
  return dropdown.classList.contains("is-open");
}

function openDropdown(dropdown, source = "click") {
  const { trigger, menu } = getDropdownParts(dropdown);
  if (!trigger || !menu) {
    return;
  }

  closeAllDropdowns(dropdown);
  dropdown.classList.add("is-open");
  dropdown.dataset.openSource = source;
  trigger.setAttribute("aria-expanded", "true");
  menu.hidden = false;
}

function closeDropdown(dropdown) {
  const { trigger, menu } = getDropdownParts(dropdown);
  if (!trigger || !menu) {
    return;
  }

  const timer = dropdownCloseTimers.get(dropdown);
  if (timer) {
    window.clearTimeout(timer);
    dropdownCloseTimers.delete(dropdown);
  }

  dropdown.classList.remove("is-open");
  delete dropdown.dataset.openSource;
  trigger.setAttribute("aria-expanded", "false");
  menu.hidden = true;
}

function closeAllDropdowns(except) {
  document.querySelectorAll("[data-nav-dropdown]").forEach((dropdown) => {
    if (dropdown !== except) {
      closeDropdown(dropdown);
    }
  });
}

function scheduleCloseDropdown(dropdown) {
  const existing = dropdownCloseTimers.get(dropdown);
  if (existing) {
    window.clearTimeout(existing);
  }

  const timer = window.setTimeout(() => {
    closeDropdown(dropdown);
    dropdownCloseTimers.delete(dropdown);
  }, 140);
  dropdownCloseTimers.set(dropdown, timer);
}

function focusDropdownItem(dropdown, index) {
  const { items } = getDropdownParts(dropdown);
  if (!items.length) {
    return;
  }
  const nextIndex = (index + items.length) % items.length;
  items[nextIndex].focus();
}

function initNavDropdowns() {
  document.querySelectorAll("[data-nav-dropdown]").forEach((dropdown) => {
    const { trigger, menu, items } = getDropdownParts(dropdown);
    if (!trigger || !menu) {
      return;
    }

    dropdown.addEventListener("pointerenter", (event) => {
      if (event.pointerType !== "mouse") {
        return;
      }
      const timer = dropdownCloseTimers.get(dropdown);
      if (timer) {
        window.clearTimeout(timer);
        dropdownCloseTimers.delete(dropdown);
      }
      openDropdown(dropdown, "hover");
    });

    dropdown.addEventListener("pointerleave", (event) => {
      if (event.pointerType !== "mouse") {
        return;
      }
      scheduleCloseDropdown(dropdown);
    });

    trigger.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      if (isDropdownOpen(dropdown) && dropdown.dataset.openSource === "click") {
        closeDropdown(dropdown);
        return;
      }
      openDropdown(dropdown, "click");
    });

    trigger.addEventListener("keydown", (event) => {
      if (event.key === "ArrowDown" || event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        openDropdown(dropdown, "keyboard");
        focusDropdownItem(dropdown, 0);
      } else if (event.key === "ArrowUp") {
        event.preventDefault();
        openDropdown(dropdown, "keyboard");
        focusDropdownItem(dropdown, items.length - 1);
      }
    });

    trigger.addEventListener("focus", () => {
      if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
        openDropdown(dropdown, "focus");
      }
    });

    menu.addEventListener("keydown", (event) => {
      const currentIndex = items.indexOf(document.activeElement);
      if (event.key === "ArrowDown") {
        event.preventDefault();
        focusDropdownItem(dropdown, currentIndex + 1);
      } else if (event.key === "ArrowUp") {
        event.preventDefault();
        focusDropdownItem(dropdown, currentIndex - 1);
      } else if (event.key === "Home") {
        event.preventDefault();
        focusDropdownItem(dropdown, 0);
      } else if (event.key === "End") {
        event.preventDefault();
        focusDropdownItem(dropdown, items.length - 1);
      } else if (event.key === "Escape") {
        event.preventDefault();
        closeDropdown(dropdown);
        trigger.focus();
      } else if (event.key === "Tab") {
        closeDropdown(dropdown);
      }
    });
  });

  document.addEventListener("click", (event) => {
    if (!event.target.closest("[data-nav-dropdown]")) {
      closeAllDropdowns();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") {
      return;
    }
    const openDropdownEl = document.querySelector("[data-nav-dropdown].is-open");
    if (!openDropdownEl) {
      return;
    }
    const { trigger } = getDropdownParts(openDropdownEl);
    closeAllDropdowns();
    if (trigger) {
      trigger.focus();
    }
  });
}

initNavDropdowns();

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

const EMAIL_TO = "garrett@urbangatecapital.com";
const DEFAULT_EMAIL_SUBJECT = "Message for Garrett Howe";
const DEFAULT_EMAIL_BODY = [
  "Hi Garrett,",
  "",
  "I wanted to reach out and connect. Here are a few details:",
  "",
  "Looking forward to hearing from you!",
].join("\n");

const emailModal = document.getElementById("email-modal");
const emailToInput = document.getElementById("email-modal-to");
const emailSubjectInput = document.getElementById("email-modal-subject");
const emailBodyInput = document.getElementById("email-modal-body");
const emailCopyToButton = document.getElementById("email-copy-to");
const emailCopyDraftButton = document.getElementById("email-copy-draft");
const emailOpenGmailButton = document.getElementById("email-open-gmail");
const emailOpenMailButton = document.getElementById("email-open-mail");

let emailModalTrigger = null;
let copyResetTimers = new WeakMap();

function encodeMailValue(value) {
  return encodeURIComponent(value).replace(/[!'()*]/g, (char) => {
    return `%${char.charCodeAt(0).toString(16).toUpperCase()}`;
  });
}

function parseMailto(href) {
  const raw = String(href || "").replace(/^mailto:/i, "");
  const queryIndex = raw.indexOf("?");
  const addressPart = queryIndex === -1 ? raw : raw.slice(0, queryIndex);
  const query = queryIndex === -1 ? "" : raw.slice(queryIndex + 1);
  const params = new URLSearchParams(query);
  let to = EMAIL_TO;

  try {
    to = decodeURIComponent(addressPart).trim() || EMAIL_TO;
  } catch {
    to = addressPart.trim() || EMAIL_TO;
  }

  return {
    to,
    subject: params.get("subject") || DEFAULT_EMAIL_SUBJECT,
    body: params.get("body") || DEFAULT_EMAIL_BODY,
  };
}

function currentEmailDraft() {
  return {
    to: (emailToInput && emailToInput.value.trim()) || EMAIL_TO,
    subject: emailSubjectInput ? emailSubjectInput.value : DEFAULT_EMAIL_SUBJECT,
    body: emailBodyInput ? emailBodyInput.value : DEFAULT_EMAIL_BODY,
  };
}

function buildMailtoHref({ to, subject, body }) {
  return `mailto:${to}?subject=${encodeMailValue(subject)}&body=${encodeMailValue(body)}`;
}

function buildGmailHref({ to, subject, body }) {
  return `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeMailValue(to)}&su=${encodeMailValue(subject)}&body=${encodeMailValue(body)}`;
}

function setCopyFeedback(button, copied) {
  if (!button) {
    return;
  }

  const original = button.dataset.label || button.textContent;
  button.dataset.label = original;
  button.textContent = copied ? "Copied!" : original;

  const existing = copyResetTimers.get(button);
  if (existing) {
    window.clearTimeout(existing);
  }

  if (copied) {
    const timer = window.setTimeout(() => {
      button.textContent = original;
      copyResetTimers.delete(button);
    }, 1600);
    copyResetTimers.set(button, timer);
  }
}

async function copyText(text, button) {
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
    } else {
      const helper = document.createElement("textarea");
      helper.value = text;
      helper.setAttribute("readonly", "");
      helper.style.position = "fixed";
      helper.style.left = "-9999px";
      document.body.appendChild(helper);
      helper.select();
      document.execCommand("copy");
      helper.remove();
    }
    setCopyFeedback(button, true);
  } catch {
    setCopyFeedback(button, false);
  }
}

function openEmailModal(draft, trigger) {
  if (!emailModal || !emailToInput || !emailSubjectInput || !emailBodyInput) {
    return;
  }

  emailModalTrigger = trigger || null;
  emailToInput.value = draft.to || EMAIL_TO;
  emailSubjectInput.value = draft.subject || DEFAULT_EMAIL_SUBJECT;
  emailBodyInput.value = draft.body || DEFAULT_EMAIL_BODY;
  emailModal.hidden = false;
  document.body.classList.add("email-modal-open");
  emailSubjectInput.focus();
}

function closeEmailModal() {
  if (!emailModal || emailModal.hidden) {
    return;
  }

  emailModal.hidden = true;
  document.body.classList.remove("email-modal-open");
  if (emailModalTrigger && typeof emailModalTrigger.focus === "function") {
    emailModalTrigger.focus();
  }
  emailModalTrigger = null;
}

if (emailModal) {
  document.addEventListener("click", (event) => {
    const link = event.target.closest('a[href^="mailto:"]');
    if (!link) {
      return;
    }
    event.preventDefault();
    openEmailModal(parseMailto(link.getAttribute("href")), link);
  });

  emailModal.addEventListener("click", (event) => {
    if (event.target.closest("[data-email-close]")) {
      closeEmailModal();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeEmailModal();
    }
  });

  if (emailCopyToButton) {
    emailCopyToButton.addEventListener("click", () => {
      copyText(currentEmailDraft().to, emailCopyToButton);
    });
  }

  if (emailCopyDraftButton) {
    emailCopyDraftButton.addEventListener("click", () => {
      copyText(currentEmailDraft().body, emailCopyDraftButton);
    });
  }

  if (emailOpenGmailButton) {
    emailOpenGmailButton.addEventListener("click", () => {
      window.open(buildGmailHref(currentEmailDraft()), "_blank", "noopener");
    });
  }

  if (emailOpenMailButton) {
    emailOpenMailButton.addEventListener("click", () => {
      window.location.href = buildMailtoHref(currentEmailDraft());
    });
  }
}

window.addEventListener("hashchange", readHash);

readHash();
