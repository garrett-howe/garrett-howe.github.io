const views = ["links", "lending", "investing", "running", "media", "goals"];
const parkedViews = ["more", "resume", "media-kit", "pitch"];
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
