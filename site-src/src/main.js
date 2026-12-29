// Add future More subpages here. The dropdown, #more hub cards, and More pill nav all read this list.
const MORE_PAGES = [
  {
    view: "goals",
    label: "Goals",
    kicker: "What I'm working toward",
    summary:
      "What Garrett is working toward across lending, investing, the 24-hour backyard ultra, aviation, personal brand, and community.",
  },
  {
    view: "saveknoxmuni",
    label: "#SaveKnoxMuni",
    kicker: "Community advocacy",
    summary:
      "Preserving Knoxville Municipal Golf Course, featured community Facebook posts, and the Schaad Rd redevelopment conversation.",
  },
  {
    view: "familypromise",
    label: "Family Promise of Knoxville",
    kicker: "Nonprofit board leadership",
    summary:
      "Growing the board and working toward a static-site facility so families can stay in one location and host church volunteers no longer have to stay overnight.",
  },
  {
    href: "/whatablessing",
    label: "What a Blessing Co",
    kicker: "Outdoor activewear and lifestyle",
    summary:
      "Outdoor activewear and lifestyle brand built for early miles, mountain trails, morning rounds, and everyday time outside.",
  },
  {
    href: "/clairehoweevents/",
    label: "Claire Howe Events",
    kicker: "Wedding planning",
    summary: "Wedding planning and coordination in Knoxville and East Tennessee.",
  },
];

const spaMorePages = MORE_PAGES.filter((page) => page.view);
const views = ["links", "lending", "investing", "running", "media", "more", ...spaMorePages.map((page) => page.view)];
const moreGroupViews = ["more", ...spaMorePages.map((page) => page.view)];
const parkedViews = ["resume", "media-kit", "pitch"];
const printButton = document.getElementById("print-resume");

let currentView = "links";

function isMoreGroupView(view) {
  return moreGroupViews.includes(view);
}

function isMainSite() {
  return Boolean(document.querySelector("[data-view-panel]"));
}

function morePageHref(page) {
  return page.href || `/${page.view}`;
}

function morePageControlMarkup(page, className, { menuItem = false } = {}) {
  const role = menuItem ? ' role="menuitem"' : "";
  if (page.href || !isMainSite()) {
    return `<a class="${className}"${role} href="${morePageHref(page)}">${page.label}</a>`;
  }
  return `<button class="${className}" type="button"${role} data-view="${page.view}">${page.label}</button>`;
}

function moreHubCardMarkup(page) {
  const inner = `
        <span class="goal-kicker">${page.kicker}</span>
        <span class="more-hub-title">${page.label}</span>
        <span class="more-hub-summary">${page.summary}</span>
        <span class="more-hub-cta">Open page</span>
      `;
  if (page.href) {
    return `<a class="more-hub-card" href="${page.href}">${inner}</a>`;
  }
  return `<button class="more-hub-card" type="button" data-view="${page.view}">${inner}</button>`;
}

function renderMoreNavigation() {
  document.querySelectorAll("[data-more-menu]").forEach((menu) => {
    const itemClass = menu.dataset.moreMenu === "dock" ? "dock-dropdown-item" : "view-dropdown-item";
    menu.innerHTML = MORE_PAGES.map((page) => morePageControlMarkup(page, itemClass, { menuItem: true })).join("");
  });

  document.querySelectorAll("[data-more-subnav]").forEach((nav) => {
    const pills = [{ view: "more", label: "More" }, ...MORE_PAGES];
    nav.innerHTML = pills
      .map((page) => {
        if (page.href) {
          return `<a class="goals-subnav-pill" href="${page.href}">${page.label}</a>`;
        }
        return `<button class="goals-subnav-pill" type="button" data-view="${page.view}">${page.label}</button>`;
      })
      .join("");
  });

  const hub = document.getElementById("more-hub-grid");
  if (!hub) {
    return;
  }

  hub.innerHTML = MORE_PAGES.map((page) => moreHubCardMarkup(page)).join("");
}

function normalizeView(view) {
  if (view === "home") {
    return "links";
  }
  return view;
}

const HOME_VIEW = "links";
const LEGACY_HOME_HASHES = ["links", "home"];

function isHomeView(view) {
  return normalizeView(view) === HOME_VIEW;
}

function normalizePathname(pathname) {
  let path = String(pathname || "/");
  path = path.replace(/\/index\.html$/i, "");
  path = path.replace(/\/+$/, "");
  return path || "/";
}

function pathSegment(pathname = location.pathname) {
  const path = normalizePathname(pathname);
  if (path === "/") {
    return "";
  }
  return path.replace(/^\//, "").split("/")[0] || "";
}

function cleanedSearch() {
  const params = new URLSearchParams(location.search);
  if (!params.has("tab")) {
    return location.search;
  }
  params.delete("tab");
  const search = params.toString();
  return search ? `?${search}` : "";
}

function urlForView(view) {
  const search = cleanedSearch();
  return isHomeView(view) ? `/${search}` : `/${view}${search}`;
}

function currentPageUrl() {
  return `${normalizePathname(location.pathname)}${location.search}${location.hash}`;
}

function viewFromPath(pathname = location.pathname) {
  const segment = pathSegment(pathname);
  if (!segment || segment === "index.html") {
    return HOME_VIEW;
  }
  return normalizeView(segment);
}

function syncViewUrl(view, historyMode) {
  if (historyMode === "none") {
    return;
  }

  const nextUrl = urlForView(view);
  if (currentPageUrl() === nextUrl) {
    return;
  }

  if (historyMode === "push") {
    history.pushState({ view }, "", nextUrl);
    return;
  }

  history.replaceState({ view }, "", nextUrl);
}

function setView(view, { historyMode = "push" } = {}) {
  view = normalizeView(view);
  if (!views.includes(view)) {
    view = HOME_VIEW;
  }

  currentView = view;
  document.body.classList.toggle("is-links-view", view === HOME_VIEW);

  document.querySelectorAll("[data-view-panel]").forEach((panel) => {
    const active = panel.dataset.viewPanel === view;
    panel.classList.toggle("is-active", active);
    panel.hidden = !active;
  });

  document.querySelectorAll("[data-view]").forEach((control) => {
    if (control.matches("button, a, .dock-tab, .view-tab, .view-dropdown-item, .dock-dropdown-item, .goals-subnav-pill, .community-card-link, .more-hub-card")) {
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
    control.classList.toggle("is-active", group === "more" && isMoreGroupView(view));
  });

  closeAllDropdowns();
  syncViewUrl(view, historyMode);

  window.scrollTo({ top: 0, behavior: "instant" in window ? "instant" : "auto" });
}

function hashViewName() {
  const raw = location.hash.replace(/^#/, "");
  if (!raw) {
    return "";
  }
  return raw.split("/")[0];
}

function applyResolvedView(view, { replace = false } = {}) {
  const historyMode = replace ? "replace" : "none";
  setView(view, { historyMode });
  document.documentElement.classList.add("route-ready");
  document.body.classList.add("route-ready");
}

function isClaireHoweEventsPath(pathname = location.pathname) {
  const path = normalizePathname(pathname);
  return path === "/clairehoweevents" || path.startsWith("/clairehoweevents/");
}

function readRoute() {
  if (!document.querySelector("[data-view-panel]")) {
    return;
  }

  if (isClaireHoweEventsPath()) {
    return;
  }

  const params = new URLSearchParams(location.search);
  const tab = params.get("tab");
  const rawHash = hashViewName();

  if (rawHash === "main") {
    document.documentElement.classList.add("route-ready");
    document.body.classList.add("route-ready");
    return;
  }

  if (rawHash) {
    const hashedView = normalizeView(rawHash);
    if (LEGACY_HOME_HASHES.includes(rawHash) || parkedViews.includes(rawHash)) {
      applyResolvedView(HOME_VIEW, { replace: true });
      return;
    }
    if (views.includes(hashedView)) {
      applyResolvedView(hashedView, { replace: true });
      return;
    }
  }

  if (tab && (views.includes(tab) || tab === "home" || LEGACY_HOME_HASHES.includes(tab))) {
    applyResolvedView(tab, { replace: true });
    return;
  }

  const pathView = viewFromPath();
  if (parkedViews.includes(pathSegment()) || pathSegment() === "shop") {
    if (pathSegment() === "shop") {
      window.location.replace("/whatablessing");
      return;
    }
    applyResolvedView(HOME_VIEW, { replace: true });
    return;
  }

  if (views.includes(pathView)) {
    const canonicalPath = isHomeView(pathView) ? "/" : `/${pathView}`;
    const needsCleanUrl =
      Boolean(location.hash) ||
      location.pathname !== canonicalPath ||
      new URLSearchParams(location.search).has("tab");
    applyResolvedView(pathView, { replace: needsCleanUrl });
    return;
  }

  applyResolvedView(HOME_VIEW, { replace: true });
}

renderMoreNavigation();

document.addEventListener("click", (event) => {
  const control = event.target.closest("[data-view]");
  if (!control || !isMainSite()) {
    return;
  }
  const view = normalizeView(control.dataset.view);
  if (!view) {
    return;
  }
  if (control.tagName === "A") {
    event.preventDefault();
  }
  setView(view, { historyMode: "push" });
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

    trigger.addEventListener("click", () => {
      closeDropdown(dropdown);
    });

    trigger.addEventListener("keydown", (event) => {
      if (event.key === "ArrowDown") {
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
    setView(link.dataset.viewLink, { historyMode: "push" });
  });
});

if (printButton) {
  printButton.addEventListener("click", () => {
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

const SAVE_KNOX_MUNI_GROUP_URL = "https://www.facebook.com/groups/1120189260933583/";

const SAVE_KNOX_MUNI_POSTS = [
  {
    id: "garrett-why-redevelop",
    author: {
      name: "Garrett Howe",
      avatar: "/images/hero-portrait.jpg",
      verified: true,
      role: "Admin",
    },
    meta: "SaveKnoxMuni · Facebook Group",
    href: SAVE_KNOX_MUNI_GROUP_URL,
    body: [
      {
        type: "p",
        text: "Some local golfers in the community are pushing back against the SaveKnoxMuni movement and making the case that the course should be redeveloped. So I'll lead with the main question: **why?**",
      },
      {
        type: "p",
        text: "Local golfers who support redevelopment, please explain. Do you want higher rates at the surrounding private courses? Taking ~35,000 available rounds out of the market will almost certainly do that. If you're a private course owner, why *wouldn't* you raise rates when 35,000 displaced rounds suddenly need somewhere to go?",
      },
      {
        type: "p",
        text: "I also want to address a couple of specific claims I've heard from a local golfer recently.",
      },
      {
        type: "p",
        text: "One was that if the course were nicer, it wouldn't be on the table for redevelopment. The near-record number of rounds says otherwise. The city's own numbers show roughly 34,000 to 35,000 rounds in a recent fiscal year. That's strong demand. People are using it. A full tee sheet doesn't usually signal a course that needs to be eliminated.",
      },
      {
        type: "p",
        text: "The same golfer claimed Knoxville Municipal is just as expensive as private courses like Avalon and Dead Horse Lake. That's not true. Current published rates (with cart) are roughly:",
      },
      {
        type: "ul",
        items: [
          "Knoxville Municipal: $42 weekday / $49 weekend",
          "Dead Horse Lake: $50 weekday / $60 weekend",
          "Avalon: $55 to $68 midweek / $85 weekend",
        ],
      },
      {
        type: "p",
        text: "It's a municipal course. It's not perfect, and it was never supposed to be a private club. It's a place to learn the game and learn to love the game.",
      },
      {
        type: "p",
        text: "You don't take your kids to Avalon and let them hack balls down the fairway for $85 each. You do it at Knox Municipal, and that's why this course matters. It's a vital, affordable option for the local golf community, especially for beginners, juniors, and people who just want to play without paying private-course rates.",
      },
      {
        type: "p",
        text: "If you think the better path is redevelopment, *make the case*. But the volume of play and the rate comparison don't support the idea that this course is underused or overpriced relative to the alternatives.",
      },
    ],
    engagement: {
      reactions: 19,
      comments: 10,
      shares: 4,
    },
    featuredComments: [
      {
        author: "Shane Miller",
        text: "Played muni Sunday. Course was in good shape. Hate to see them do away with it.",
        likes: 2,
      },
      {
        author: "Stephen Alred",
        text: "Sounds like this golfer thinks he is too good to play muni. I play some courses where I pay $175 but still come back to muni.",
        likes: 3,
      },
    ],
  },
  {
    id: "garrett-personal-join",
    author: {
      name: "Garrett Howe",
      avatar: "/images/hero-portrait.jpg",
      verified: true,
    },
    meta: "Personal Post · Shared Save Knox Muni",
    href: SAVE_KNOX_MUNI_GROUP_URL,
    body: [
      {
        type: "p",
        text: "KNOXVILLE GOLFERS: Please consider joining the Facebook page I started to #saveknoxmuni. If you know me, you know I can be pretty frugal (sometimes). Most of my rounds are only 9 holes, and I generally shoot in the 90s. If it's up to me, we're playing at Knox Muni and saving a couple bucks. I spent years working at a championship course (WindRiver), so I appreciate a beautiful course more than most. I've done almost all the work your average golfer wouldn't even notice. I love the game because I love being outside and spending time with my friends. I'm focused on staying active and making memories, and THAT is why I love Knox Muni.",
      },
      {
        type: "p",
        text: "Stop comparing it to Dead Horse or Egwani. They're not the same type of course and they shouldn't be treated like they are. Private and higher-end public courses serve a purpose, but municipal courses do something different and important for the community when it comes to growing the game.",
      },
      {
        type: "p",
        text: "When I pay $100 to play somewhere and end up stuck behind a father and son learning the game together, it can be easy to get frustrated. The frustrating part isn't really the pace of play. It's the setting.",
      },
      {
        type: "p",
        text: "Everyone paid the same price to be out there, so it's not fair to slow down every group behind a couple of learners who are still figuring it out.",
      },
      {
        type: "p",
        text: "In my opinion, that's one of the biggest benefits courses like Knox Muni bring. They're an intentional place for people to learn the game without clogging up the more expensive tracks. Taking this course away hurts everyone in the golf community. It displaces future rounds, it will raise the price of rounds elsewhere, it takes away a place for spending time with friends and family, and it takes away a spot for young people to learn the game without inconveniencing everyone else.",
      },
    ],
    engagement: {
      reactions: 2,
      shares: 1,
    },
  },
  {
    id: "garrett-bob-fischer-council",
    author: {
      name: "Garrett Howe",
      avatar: "/images/hero-portrait.jpg",
      verified: true,
      role: "Admin",
    },
    meta: "Save Knox Muni · Facebook Group",
    href: SAVE_KNOX_MUNI_GROUP_URL,
    body: [
      {
        type: "p",
        text: "Big thank you to Bob Fischer for showing up and speaking to City Council on December 8 on behalf of Knox Muni. He only got three minutes before the timer cut him off, and he still packed a ton of truth into it.",
      },
      {
        type: "p",
        text: "If you want to watch it yourself, he starts at 1:47:48 here: https://www.youtube.com/watch?v=4J41U5GfzEE&t=6468s",
      },
      {
        type: "p",
        text: "For anyone who couldn't watch the video, here's what Bob shared with Council:",
      },
      {
        type: "quote",
        text: "I've come to address ladies and gentlemen on the City Council about this. This is the 2023 golf study. We paid $44,800 for 100-200 pages of cut and paste from old greenskeeper magazines, pretty basic stuff about the purpose of golf courses without really looking at what the town of Knoxville is. We don't have championship golf courses here like he's demanding we have. We don't have a Torrey Pines like they've got in La Jolla where we're developing Tiger Woods on the national scene.",
      },
      {
        type: "quote",
        text: "Folks, what we have in Knoxville for public golf courses is basically six training courses designed to take our kids from three years old all the way to high school. We can get them through to a championship level at Three Ridges, but we can't train them without every facility we have. We just have six public, affordable courses.",
      },
      {
        type: "quote",
        text: "Any one of those that is pulled collapses our junior system. With the par threes, you're collapsing grade school golf. Once you start going after Knox Municipal, you're cutting the knees out from your middle school and high school programs. And our kids don't even represent the 35,000 rounds a year that are played at Knox Municipal that are going to have to be replaced by the market somewhere, and remember, these are the most affordable rounds in East Tennessee.",
      },
      {
        type: "quote",
        text: "This golf course serves its mission better than any operating course in town because it serves average golfers who have nowhere else to go. Folks, 35,000 rounds is a lot of rounds. Holston runs 30,000 a year. This is a successful operation, and we've been bushwhacked. The soccer parents came from out of nowhere, got a hold of somebody, something's going on behind the scenes at the Sports Authority and Visit Knoxville.",
      },
      {
        type: "quote",
        text: "The idea that we're going to shut down this golf course and build a soccer complex is ludicrous. They haven't even brought a cost analysis.",
      },
      {
        type: "p",
        text: "(Timer ran out at 3 minutes. Bob closed with: \"I have a lot more. We'll be back.\")",
      },
      {
        type: "p",
        text: "Quick take: Bob nailed the core issue in under three minutes: 35,000 affordable rounds a year, junior and high school golf pipelines, and a push to replace a working public course without even putting a cost analysis on the table. Three minutes isn't enough for one person to tell the whole story, which is why we need a big turnout of our own. Mark your calendars for the public comment forum on February 4, 2027 (written comments due February 11, 2027). Let's make sure Council hears from a lot more of us next time.",
      },
    ],
    linkPreview: {
      href: "https://www.youtube.com/watch?v=4J41U5GfzEE&t=6468s",
      domain: "YOUTUBE.COM",
      title: "City Council R 265 261208",
      description: "Knoxville City Council (December 8, 2026) · Starts at 1:47:48",
      kind: "youtube",
    },
    engagement: {
      reactions: 7,
      shares: 1,
    },
  },
  {
    id: "garrett-muni-poll",
    author: {
      name: "Garrett Howe",
      avatar: "/images/hero-portrait.jpg",
      verified: true,
      role: "Admin",
    },
    meta: "Save Knox Muni · November 12",
    href: SAVE_KNOX_MUNI_GROUP_URL,
    headline: "What do you think should happen to Knoxville Municipal Golf Course?",
    body: [
      {
        type: "p",
        text: "Should we preserve the existing 18-hole public golf course, or change it to make room for new athletic fields?",
      },
    ],
    poll: {
      question: "Should Knoxville Municipal Golf Course be redeveloped for athletic fields?",
      options: [
        { label: "Yes", percent: 4, selected: false },
        { label: "No", percent: 96, selected: true },
      ],
    },
    engagement: {
      reactions: 5,
      comments: 14,
      shares: 1,
    },
    featuredComments: [
      { author: "Jerome T Jarnigan", text: "No", likes: 2 },
      { author: "Danny Agoglia", text: "Leave the golf course alone.", likes: 1 },
      { author: "Dave Jones", text: "No!!!!", likes: 1 },
      { author: "Mark Baumann", text: "Only if you rebuild the BMX Track. Better than ever !!" },
    ],
    moreCommentsNote: "+ 10 more comments in the group",
  },
  {
    id: "bob-fischer-campaign-update",
    author: {
      name: "Bob Fischer",
      initials: "BF",
    },
    meta: "Save Knox Muni · Facebook Group",
    href: SAVE_KNOX_MUNI_GROUP_URL,
    body: [
      {
        type: "p",
        text: "For those wondering how our campaign to save Knoxville Municipal Golf Course is going. We are getting traffic built up and are getting the message out to over a thousand people. It was two hundred this time last week. I'm sure we still don't have the juice the soccer parents that are trying to steal it from us have, but we are beginning to see more and more people responding to just leave us alone. This ambush is likely to turn into an ugly all out war between parents groups and it is no way to conduct government business. You don't go after one group of children to show preference to others. The City should be ashamed of themselves and should disband and disassociate itself from VisitKnoxville for pulling a stunt like this. Government has enough ethical problems without pulling crap like this on children.",
      },
    ],
    engagement: {
      reactions: 13,
      shares: 1,
    },
  },
  {
    id: "stephen-alred-petition",
    author: {
      name: "Stephen Alred",
      initials: "SA",
    },
    meta: "Save Knox Muni · November 23",
    href: SAVE_KNOX_MUNI_GROUP_URL,
    body: [
      {
        type: "p",
        text: "https://www.openpetition.org/us/petition/online/save-our-golf-course",
      },
    ],
    linkPreview: {
      href: "https://www.openpetition.org/us/petition/online/save-our-golf-course",
      domain: "OPENPETITION.ORG",
      title: "Save Our Golf Course - Online petition",
      description: "Sign the petition to keep Knoxville Municipal Golf Course open.",
      kind: "petition",
    },
    engagement: {
      reactions: 5,
    },
  },
];

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function linkify(html) {
  return html.replace(
    /(https?:\/\/[^\s<]+)/g,
    '<a href="$1" target="_blank" rel="noopener noreferrer">$1</a>'
  );
}

function formatInline(text) {
  return linkify(
    escapeHtml(text)
      .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
      .replace(/\*(.+?)\*/g, "<em>$1</em>")
  );
}

function initialsFromName(name, fallback) {
  if (fallback) {
    return fallback;
  }

  return String(name || "")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");
}

function avatarMarkup(name, src, tone, initials) {
  if (src) {
    return `<img class="fb-avatar" src="${escapeHtml(src)}" alt="" width="40" height="40" />`;
  }

  return `<span class="fb-avatar fb-avatar-fallback" style="background:${tone}" aria-hidden="true">${escapeHtml(initialsFromName(name, initials))}</span>`;
}

function renderPostBody(blocks) {
  return (blocks || [])
    .map((block) => {
      if (block.type === "ul") {
        const items = (block.items || []).map((item) => `<li>${formatInline(item)}</li>`).join("");
        return `<ul>${items}</ul>`;
      }

      if (block.type === "image" && block.src) {
        return `<img class="fb-post-image" src="${escapeHtml(block.src)}" alt="${escapeHtml(block.alt || "")}" />`;
      }

      if (block.type === "quote") {
        return `<blockquote class="fb-post-quote"><p>${formatInline(block.text || "")}</p></blockquote>`;
      }

      return `<p>${formatInline(block.text || "")}</p>`;
    })
    .join("");
}

function renderLinkPreview(preview) {
  if (!preview || !preview.href) {
    return "";
  }

  const kind = preview.kind === "petition" ? "petition" : "youtube";
  return `
    <a class="fb-link-preview fb-link-preview-${kind}" href="${escapeHtml(preview.href)}" target="_blank" rel="noopener noreferrer">
      <span class="fb-link-preview-banner" aria-hidden="true"></span>
      <span class="fb-link-preview-copy">
        <span class="fb-link-preview-domain">${escapeHtml(preview.domain || "")}</span>
        <span class="fb-link-preview-title">${escapeHtml(preview.title || "")}</span>
        <span class="fb-link-preview-desc">${escapeHtml(preview.description || "")}</span>
      </span>
    </a>
  `;
}

function renderPoll(poll) {
  if (!poll || !poll.options) {
    return "";
  }

  const options = poll.options
    .map((option) => {
      const percent = Math.max(0, Math.min(100, Number(option.percent) || 0));
      const selected = option.selected ? " is-selected" : "";
      return `
        <div class="fb-poll-option${selected}">
          <span class="fb-poll-radio" aria-hidden="true"></span>
          <span class="fb-poll-label">${escapeHtml(option.label || "")}</span>
          <span class="fb-poll-pct">${escapeHtml(String(percent))}%</span>
          <span class="fb-poll-bar" style="width:${percent}%"></span>
        </div>
      `;
    })
    .join("");

  return `
    <div class="fb-poll">
      <p class="fb-poll-question">${escapeHtml(poll.question || "")}</p>
      ${options}
    </div>
  `;
}

function renderEngagementCounts(engagement) {
  const reactions = engagement.reactions ?? 0;
  const extras = [];
  if (engagement.comments != null) {
    extras.push(`${engagement.comments} comments`);
  }
  if (engagement.shares != null) {
    extras.push(`${engagement.shares} ${engagement.shares === 1 ? "share" : "shares"}`);
  }

  return `
    <div class="fb-engage-counts">
      <span class="fb-engage-reactions">
        <span class="fb-react-icons" aria-hidden="true">
          <span class="fb-react-icon fb-react-like">👍</span>
          <span class="fb-react-icon fb-react-love">❤</span>
        </span>
        <span>${escapeHtml(String(reactions))}</span>
      </span>
      <span>${escapeHtml(extras.join(" · "))}</span>
    </div>
  `;
}

function renderFeaturedComments(comments) {
  if (!comments || !comments.length) {
    return "";
  }

  const tones = ["#8a6a3b", "#3d6b58", "#4d5d86"];
  return `<div class="fb-comments">${comments
    .map((comment, index) => {
      const likes = comment.likes == null ? null : Number(comment.likes) || 0;
      const likeLabel = likes == null ? "" : likes === 1 ? "1 like" : `${likes} likes`;
      const likesMarkup = likeLabel ? `<p class="fb-comment-likes">${escapeHtml(likeLabel)}</p>` : "";
      return `
        <article class="fb-comment">
          ${avatarMarkup(comment.author, comment.avatar, tones[index % tones.length], comment.initials)}
          <div>
            <div class="fb-comment-bubble">
              <p class="fb-comment-author">${escapeHtml(comment.author)}</p>
              <p class="fb-comment-text">${formatInline(comment.text)}</p>
            </div>
            ${likesMarkup}
          </div>
        </article>
      `;
    })
    .join("")}</div>`;
}

function renderFacebookPost(post) {
  const author = post.author || {};
  const engagement = post.engagement || {};
  const verified = author.verified
    ? `<span class="fb-verified" title="Verified" aria-label="Verified">
        <svg viewBox="0 0 16 16" width="14" height="14" focusable="false" aria-hidden="true">
          <path fill="currentColor" d="M8 0.8 9.7 2l2-.3.8 1.9 1.9.8-.3 2L15.2 8l-1.1 1.6.3 2-1.9.8-.8 1.9-2-.3L8 15.2 6.3 14l-2 .3-.8-1.9-1.9-.8.3-2L.8 8l1.1-1.6-.3-2 1.9-.8.8-1.9 2 .3L8 .8Zm-.2 9.7 3.5-3.6-1.1-1.1-2.4 2.5-1.2-1.2-1.1 1.1 2.3 2.3Z"/>
        </svg>
      </span>`
    : "";
  const role = author.role
    ? `<span class="fb-admin-pill">${escapeHtml(author.role)}</span>`
    : "";

  return `
    <article class="fb-post-card" data-post-id="${escapeHtml(post.id || "")}">
      <header class="fb-post-head">
        ${avatarMarkup(author.name, author.avatar, "#8a6a3b", author.initials)}
        <div class="fb-post-identity">
          <div class="fb-post-author-row">
            <p class="fb-post-author">${escapeHtml(author.name || "")}</p>
            ${verified}
            ${role}
          </div>
          <p class="fb-post-meta">${escapeHtml(post.meta || "SaveKnoxMuni · Facebook Group")}</p>
        </div>
      </header>
      <div class="fb-post-body">
        ${post.headline ? `<p class="fb-post-headline">${formatInline(post.headline)}</p>` : ""}
        ${renderPostBody(post.body)}
        ${renderPoll(post.poll)}
        ${renderLinkPreview(post.linkPreview)}
      </div>
      ${renderEngagementCounts(engagement)}
      <div class="fb-engage-actions" aria-hidden="true">
        <span class="fb-engage-action">Like</span>
        <span class="fb-engage-action">Comment</span>
        <span class="fb-engage-action">Share</span>
      </div>
      ${renderFeaturedComments(post.featuredComments)}
      ${post.moreCommentsNote ? `<p class="fb-more-comments">${escapeHtml(post.moreCommentsNote)}</p>` : ""}
    </article>
  `;
}

function renderSaveKnoxMuniFeed() {
  const feed = document.getElementById("saveknox-fb-feed");
  if (!feed) {
    return;
  }

  const posts = SAVE_KNOX_MUNI_POSTS.map(renderFacebookPost).join("");
  feed.innerHTML = `
    <div class="fb-feed-appbar">
      <div class="fb-feed-appbar-brand">
        <span class="fb-feed-appbar-mark" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="16" height="16" focusable="false">
            <path fill="currentColor" d="M14.5 8.5V6.8c0-.8.2-1.3 1.4-1.3H17V3h-2.1C12.2 3 11 4.5 11 6.7v1.8H9v2.7h2V21h3.5v-9.8h2.3l.4-2.7h-2.7Z"/>
          </svg>
        </span>
        <div class="fb-feed-appbar-copy">
          <p class="fb-feed-appbar-name">SaveKnoxMuni</p>
          <p class="fb-feed-appbar-meta">Facebook Group</p>
        </div>
      </div>
      <p class="fb-feed-scroll-hint">Scroll inside to read</p>
    </div>
    <div class="fb-feed-stack">
      ${posts}
      <aside class="fb-join-card">
        <h3>Join the discussion</h3>
        <p>See more posts and join the discussion in the SaveKnoxMuni Facebook group.</p>
        <a class="fb-join-link" href="${SAVE_KNOX_MUNI_GROUP_URL}" target="_blank" rel="noopener noreferrer">Open the Facebook group</a>
      </aside>
    </div>
  `;
}

function updatePhoneClock() {
  const clock = document.querySelector("[data-fb-phone-time]");
  if (!clock) {
    return;
  }

  const now = new Date();
  const hours = now.getHours() % 12 || 12;
  const minutes = String(now.getMinutes()).padStart(2, "0");
  clock.textContent = `${hours}:${minutes}`;
}

function containFeedScroll(feed) {
  if (!feed) {
    return;
  }

  feed.addEventListener(
    "wheel",
    (event) => {
      const atTop = feed.scrollTop <= 0;
      const atBottom = feed.scrollTop + feed.clientHeight >= feed.scrollHeight - 1;
      if ((event.deltaY < 0 && atTop) || (event.deltaY > 0 && atBottom)) {
        event.preventDefault();
      }
    },
    { passive: false }
  );
}

renderSaveKnoxMuniFeed();
containFeedScroll(document.getElementById("saveknox-fb-feed"));
updatePhoneClock();

window.addEventListener("hashchange", readRoute);
window.addEventListener("popstate", readRoute);

readRoute();
