const navLinks = document.querySelectorAll(".nav-link");
const topbar = document.querySelector(".topbar");
const themeToggleBtn = document.querySelector(".theme-toggle-btn");
const themeIcon = themeToggleBtn?.querySelector(".theme-icon");
const root = document.body;
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const themeStorageKey = "wots-theme";
const postedEventsStorageKey = "wots-posted-events";
const adminSessionStorageKey = "wots-admin-session";
const userAccountsStorageKey = "wots-user-accounts";
const userSessionStorageKey = "wots-user-session";
const postEventDraftStorageKey = "wots-post-event-draft";
const pendingLoginRedirectStorageKey = "wots-pending-login-redirect";
const previewAccountSeededStorageKey = "wots-preview-account-seeded";
const previewEventSeededStorageKey = "wots-preview-event-seeded";
const postedEventsResetStorageKey = "wots-posted-events-reset-2026-04-01";
const cartStorageKey = "wots-cart";
const defaultEventImage = "img/header.png";
const footerBrandLogoPath = "img/logo-for-now-2.png";
const adminAccounts = [
  "admin@wordonthestreet.net",
];
const adminPassword = "wordonthestreet123";

navLinks.forEach((link) => {
  link.addEventListener("click", (event) => {
    const href = link.getAttribute("href");

    if (!href || href === "#") {
      event.preventDefault();
    }

    navLinks.forEach((item) => item.classList.remove("is-active"));
    link.classList.add("is-active");
  });
});

const setTheme = (theme) => {
  const nextTheme = theme === "light" ? "light" : "dark";
  const nextLabel =
    nextTheme === "dark" ? "Switch to light mode" : "Switch to dark mode";
  const iconClass = nextTheme === "dark" ? "fa-sun" : "fa-moon";
  const oldIconClass = nextTheme === "dark" ? "fa-moon" : "fa-sun";

  root.dataset.theme = nextTheme;

  if (themeToggleBtn) {
    themeToggleBtn.setAttribute("aria-label", nextLabel);
    themeToggleBtn.setAttribute("title", nextLabel);
  }

  if (themeIcon) {
    themeIcon.classList.remove(oldIconClass);
    themeIcon.classList.add(iconClass);
  }

  window.localStorage.setItem(themeStorageKey, nextTheme);
};

const savedTheme = window.localStorage.getItem(themeStorageKey);

if (savedTheme) {
  setTheme(savedTheme);
}

if (!window.localStorage.getItem(postedEventsResetStorageKey)) {
  window.localStorage.setItem(postedEventsStorageKey, JSON.stringify([]));
  window.localStorage.setItem(previewEventSeededStorageKey, "true");
  window.localStorage.setItem(postedEventsResetStorageKey, "true");
}

const animateThemeChange = (nextTheme) => {
  if (
    !themeToggleBtn ||
    typeof document.startViewTransition !== "function" ||
    prefersReducedMotion.matches
  ) {
    setTheme(nextTheme);
    return;
  }

  const buttonRect = themeToggleBtn.getBoundingClientRect();
  const originX = buttonRect.left + buttonRect.width / 2;
  const originY = buttonRect.top + buttonRect.height / 2;
  const maxRadius = Math.hypot(
    Math.max(originX, window.innerWidth - originX),
    Math.max(originY, window.innerHeight - originY)
  );

  const transition = document.startViewTransition(() => {
    setTheme(nextTheme);
  });

  transition.ready.then(() => {
    document.documentElement.animate(
      {
        clipPath: [
          `circle(0px at ${originX}px ${originY}px)`,
          `circle(${maxRadius}px at ${originX}px ${originY}px)`,
        ],
      },
      {
        duration: 600,
        easing: "cubic-bezier(0.22, 1, 0.36, 1)",
        pseudoElement: "::view-transition-new(root)",
      }
    );
  });
};

if (themeToggleBtn) {
  themeToggleBtn.addEventListener("click", () => {
    const currentTheme = root.dataset.theme === "light" ? "light" : "dark";
    const nextTheme = currentTheme === "dark" ? "light" : "dark";

    animateThemeChange(nextTheme);
  });
}

const syncTopbarScrollState = () => {
  if (!topbar) {
    return;
  }

  topbar.classList.toggle("is-scrolled", window.scrollY > 24);
};

syncTopbarScrollState();
window.addEventListener("scroll", syncTopbarScrollState, { passive: true });

const upgradeFooterBranding = () => {
  const legacyFooterLogos = document.querySelectorAll(".site-footer-logo");

  legacyFooterLogos.forEach((legacyLogo) => {
    const brandSection = legacyLogo.closest(".site-footer-brand");

    if (!brandSection || brandSection.querySelector(".site-footer-brand-logo")) {
      legacyLogo.remove();
      return;
    }

    const brandImage = document.createElement("img");
    brandImage.src = footerBrandLogoPath;
    brandImage.alt = "Word On The Street";
    brandImage.className = "site-footer-brand-logo";
    brandSection.insertBefore(brandImage, legacyLogo);
    legacyLogo.remove();
  });
};

upgradeFooterBranding();

const syncFooterYear = () => {
  const footerYears = document.querySelectorAll(".site-footer-year");
  const currentYear = new Date().getFullYear();

  footerYears.forEach((yearNode) => {
    yearNode.textContent = String(currentYear);
  });
};

syncFooterYear();

const readAdminSession = () => {
  try {
    const storedSession = window.localStorage.getItem(adminSessionStorageKey);
    const parsedSession = storedSession ? JSON.parse(storedSession) : null;

    if (!parsedSession || typeof parsedSession.email !== "string") {
      return null;
    }

    const normalizedEmail = parsedSession.email.trim().toLowerCase();

    return adminAccounts.includes(normalizedEmail)
      ? { email: normalizedEmail }
      : null;
  } catch (error) {
    return null;
  }
};

const writeAdminSession = (email) => {
  window.localStorage.setItem(
    adminSessionStorageKey,
    JSON.stringify({ email: String(email || "").trim().toLowerCase() })
  );
};

const clearAdminSession = () => {
  window.localStorage.removeItem(adminSessionStorageKey);
};

const readUserAccounts = () => {
  try {
    const storedAccounts = window.localStorage.getItem(userAccountsStorageKey);
    const parsedAccounts = storedAccounts ? JSON.parse(storedAccounts) : [];

    return Array.isArray(parsedAccounts)
      ? parsedAccounts.filter(
          (account) =>
            account &&
            typeof account.email === "string" &&
            typeof account.password === "string"
        )
      : [];
  } catch (error) {
    return [];
  }
};

const writeUserAccounts = (accounts) => {
  window.localStorage.setItem(userAccountsStorageKey, JSON.stringify(accounts));
};

const readUserSession = () => {
  try {
    const storedSession = window.localStorage.getItem(userSessionStorageKey);
    const parsedSession = storedSession ? JSON.parse(storedSession) : null;

    if (!parsedSession || typeof parsedSession.email !== "string") {
      return null;
    }

    return {
      email: String(parsedSession.email || "").trim().toLowerCase(),
      name: String(parsedSession.name || "").trim(),
      profileImage: String(parsedSession.profileImage || "").trim(),
    };
  } catch (error) {
    return null;
  }
};

const writeUserSession = (account) => {
  window.localStorage.setItem(
    userSessionStorageKey,
    JSON.stringify({
      email: String(account?.email || "").trim().toLowerCase(),
      name: String(account?.name || "").trim(),
      profileImage: String(account?.profileImage || "").trim(),
    })
  );
};

const clearUserSession = () => {
  window.localStorage.removeItem(userSessionStorageKey);
};

const readCartItems = () => {
  try {
    const storedCart = window.localStorage.getItem(cartStorageKey);
    const parsedCart = storedCart ? JSON.parse(storedCart) : [];

    return Array.isArray(parsedCart)
      ? parsedCart.filter(
          (item) =>
            item &&
            typeof item.eventId === "string" &&
            typeof item.ticketId === "string" &&
            Number.isFinite(Number(item.quantity))
        )
      : [];
  } catch (error) {
    return [];
  }
};

const writeCartItems = (items) => {
  window.localStorage.setItem(cartStorageKey, JSON.stringify(items));
};

const getCartItemCount = () =>
  readCartItems().reduce((total, item) => total + Math.max(0, Number(item.quantity) || 0), 0);

const syncCartButtons = () => {
  const itemCount = getCartItemCount();

  document.querySelectorAll(".cart-btn").forEach((button) => {
    let badge = button.querySelector(".cart-count-badge");

    if (!badge) {
      badge = document.createElement("span");
      badge.className = "cart-count-badge";
      badge.hidden = true;
      button.appendChild(badge);
    }

    badge.textContent = String(itemCount);
    badge.hidden = itemCount < 1;
  });
};

const addItemToCart = (cartItem) => {
  const nextItem = {
    eventId: String(cartItem?.eventId || "").trim(),
    eventTitle: String(cartItem?.eventTitle || "").trim(),
    eventImage: String(cartItem?.eventImage || "").trim(),
    ticketId: String(cartItem?.ticketId || "").trim(),
    ticketType: String(cartItem?.ticketType || "").trim(),
    ticketPrice: String(cartItem?.ticketPrice || "").trim(),
    organizerName: String(cartItem?.organizerName || "").trim(),
    quantity: Math.max(1, Number(cartItem?.quantity) || 1),
  };

  if (!nextItem.eventId || !nextItem.ticketId) {
    return;
  }

  const cartItems = readCartItems();
  const existingItemIndex = cartItems.findIndex(
    (item) => item.eventId === nextItem.eventId && item.ticketId === nextItem.ticketId
  );

  if (existingItemIndex >= 0) {
    cartItems[existingItemIndex] = {
      ...cartItems[existingItemIndex],
      quantity: Math.max(1, Number(cartItems[existingItemIndex].quantity) || 1) + nextItem.quantity,
    };
  } else {
    cartItems.push(nextItem);
  }

  writeCartItems(cartItems);
  syncCartButtons();
};

const removeCartItem = (eventId, ticketId) => {
  const remainingItems = readCartItems().filter(
    (item) => !(item.eventId === String(eventId || "").trim() && item.ticketId === String(ticketId || "").trim())
  );

  writeCartItems(remainingItems);
  syncCartButtons();
};

const updateCartItemQuantity = (eventId, ticketId, quantity) => {
  const normalizedEventId = String(eventId || "").trim();
  const normalizedTicketId = String(ticketId || "").trim();
  const nextQuantity = Math.max(1, Number(quantity) || 1);
  const cartItems = readCartItems();
  const itemIndex = cartItems.findIndex(
    (item) => item.eventId === normalizedEventId && item.ticketId === normalizedTicketId
  );

  if (itemIndex < 0) {
    return;
  }

  cartItems[itemIndex] = {
    ...cartItems[itemIndex],
    quantity: nextQuantity,
  };

  writeCartItems(cartItems);
  syncCartButtons();
};

const clearCartItems = () => {
  writeCartItems([]);
  syncCartButtons();
};

syncCartButtons();

const getUserAvatarFallback = (account) => {
  const source = String(account?.name || account?.email || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join("");

  return source || "M";
};

const syncProfileButtons = () => {
  const activeUserSession = readUserSession();

  document.querySelectorAll('.profile-btn[data-auth-trigger="true"]').forEach((button) => {
    if (!activeUserSession) {
      button.innerHTML = `
        <svg class="profile-icon" viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="8" r="3.5"></circle>
          <path d="M5 19c1.6-3 4-4.5 7-4.5s5.4 1.5 7 4.5"></path>
        </svg>
      `;
      return;
    }

    const fallback = getUserAvatarFallback(activeUserSession);
    button.innerHTML = activeUserSession.profileImage
      ? `<img src="${activeUserSession.profileImage}" alt="${fallback} profile picture" class="profile-avatar">`
      : `<span class="profile-avatar-fallback" aria-hidden="true">${fallback}</span>`;
  });
};

syncProfileButtons();

const savePostEventDraft = (draft) => {
  window.localStorage.setItem(postEventDraftStorageKey, JSON.stringify(draft));
};

const readPostEventDraft = () => {
  try {
    const storedDraft = window.localStorage.getItem(postEventDraftStorageKey);
    const parsedDraft = storedDraft ? JSON.parse(storedDraft) : null;
    return parsedDraft && typeof parsedDraft === "object" ? parsedDraft : null;
  } catch (error) {
    return null;
  }
};

const optimizeImageForStorage = async (file, options = {}) => {
  if (!file) {
    return "";
  }

  const imageUrl = URL.createObjectURL(file);

  try {
    const image = await new Promise((resolve, reject) => {
      const nextImage = new Image();
      nextImage.onload = () => resolve(nextImage);
      nextImage.onerror = () => reject(new Error("Unable to read image."));
      nextImage.src = imageUrl;
    });

    const maxWidth = Number(options.maxWidth) > 0 ? Number(options.maxWidth) : 900;
    const quality = Number(options.quality) > 0 ? Number(options.quality) : 0.72;
    const scale = Math.min(1, maxWidth / image.width);
    const targetWidth = Math.max(1, Math.round(image.width * scale));
    const targetHeight = Math.max(1, Math.round(image.height * scale));
    const canvas = document.createElement("canvas");
    canvas.width = targetWidth;
    canvas.height = targetHeight;

    const context = canvas.getContext("2d");

    if (!context) {
      throw new Error("Unable to process image.");
    }

    context.drawImage(image, 0, 0, targetWidth, targetHeight);

    return canvas.toDataURL("image/webp", quality);
  } finally {
    URL.revokeObjectURL(imageUrl);
  }
};

const clearPostEventDraft = () => {
  window.localStorage.removeItem(postEventDraftStorageKey);
};

const writePendingLoginRedirect = (path) => {
  window.localStorage.setItem(
    pendingLoginRedirectStorageKey,
    String(path || "").trim() || "post-event.html"
  );
};

const readPendingLoginRedirect = () =>
  String(window.localStorage.getItem(pendingLoginRedirectStorageKey) || "").trim();

const clearPendingLoginRedirect = () => {
  window.localStorage.removeItem(pendingLoginRedirectStorageKey);
};

let authModalShell = null;
let authModalNotice = null;
let authModalLoginError = null;
let authModalCreateError = null;
let authModalLoginForm = null;
let authModalCreateForm = null;
let authModalLastTrigger = null;
let authModalEmailStageForm = null;
let authModalEmailStageInput = null;
let authModalStageShell = null;
let authModalCredentialShell = null;
let authModalCredentialTitle = null;
let authModalCredentialCopy = null;
let authModalCredentialEmail = null;
let authModalCredentialSwitch = null;
let authModalCredentialForm = null;
let authModalCredentialPassword = null;
let authModalCredentialButton = null;
let authModalCredentialMode = "create";

const getCurrentPagePath = () => {
  const pathName = String(window.location.pathname || "").replace(/\\/g, "/");
  const segments = pathName.split("/").filter(Boolean);
  return (segments[segments.length - 1] || "index.html").toLowerCase();
};

const closeAuthModal = () => {
  if (!authModalShell) {
    return;
  }

  authModalShell.hidden = true;
  document.body.classList.remove("auth-modal-open");
  authModalLastTrigger?.focus();
};

const completeMemberAuth = () => {
  const pendingRedirect = readPendingLoginRedirect();
  const currentPagePath = getCurrentPagePath();
  syncProfileButtons();

  if (pendingRedirect && String(pendingRedirect).trim().toLowerCase() === currentPagePath) {
    clearPendingLoginRedirect();
    closeAuthModal();
    window.dispatchEvent(
      new CustomEvent("wots:auth-success", {
        detail: {
          redirectPath: pendingRedirect,
        },
      })
    );
    return;
  }

  if (pendingRedirect) {
    const targetUrl = new URL(pendingRedirect, window.location.href);

    if (String(pendingRedirect).trim().toLowerCase() === "post-event.html") {
      targetUrl.searchParams.set("draft", "restored");
    }

    clearPendingLoginRedirect();
    window.location.href = `${targetUrl.pathname}${targetUrl.search}${targetUrl.hash}`;
    return;
  }

  closeAuthModal();
};

const openAuthModal = (options = {}) => {
  if (!authModalShell) {
    return;
  }

  const intent = String(options.intent || "").trim().toLowerCase();
  const noticeMessage =
    intent === "post-event"
      ? "You need an account to post an event. Log in or create one, and we'll keep your event draft right here."
      : "";

  if (authModalNotice) {
    authModalNotice.textContent = noticeMessage;
    authModalNotice.hidden = !noticeMessage;
  }

  if (authModalLoginError) {
    authModalLoginError.hidden = true;
    authModalLoginError.textContent = "";
  }

  if (authModalCreateError) {
    authModalCreateError.hidden = true;
    authModalCreateError.textContent = "";
  }

  authModalEmailStageForm?.reset();
  if (authModalStageShell) {
    authModalStageShell.hidden = false;
  }
  if (authModalCredentialShell) {
    authModalCredentialShell.hidden = true;
  }
  if (authModalCredentialEmail) {
    authModalCredentialEmail.textContent = "";
  }
  authModalShell.hidden = false;
  document.body.classList.add("auth-modal-open");
  window.setTimeout(() => {
    authModalEmailStageInput?.focus();
  }, 20);
};

const readPostedEvents = () => {
  try {
    const storedEvents = window.localStorage.getItem(postedEventsStorageKey);
    const parsedEvents = storedEvents ? JSON.parse(storedEvents) : [];

    return Array.isArray(parsedEvents) ? parsedEvents : [];
  } catch (error) {
    return [];
  }
};

const writePostedEvents = (events) => {
  window.localStorage.setItem(postedEventsStorageKey, JSON.stringify(events));
};

const isQuotaExceededError = (error) =>
  error instanceof DOMException &&
  (
    error.name === "QuotaExceededError" ||
    error.name === "NS_ERROR_DOM_QUOTA_REACHED"
  );

const escapeHtml = (value) =>
  String(value ?? "").replace(/[&<>"']/g, (character) => {
    const entityMap = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };

    return entityMap[character];
  });

const formatEventDate = (dateValue) => {
  if (!dateValue) {
    return {
      monthDay: "Date TBA",
      time: "Time TBA",
    };
  }

  const parsedDate = new Date(dateValue);

  if (Number.isNaN(parsedDate.getTime())) {
    return {
      monthDay: "Date TBA",
      time: "Time TBA",
    };
  }

  return {
    monthDay: parsedDate.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    }),
    time: parsedDate.toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
    }),
  };
};

const isEventExpired = (eventItem) => {
  const referenceDateValue = eventItem.endDate || eventItem.startDate;

  if (!referenceDateValue) {
    return false;
  }

  const referenceDate = new Date(referenceDateValue);

  if (Number.isNaN(referenceDate.getTime())) {
    return false;
  }

  const expiryDate = new Date(referenceDate);
  expiryDate.setDate(expiryDate.getDate() + 2);
  expiryDate.setHours(23, 59, 59, 999);

  return Date.now() > expiryDate.getTime();
};

const normalizeDedupeValue = (value) =>
  String(value || "").trim().toLowerCase();

const normalizeDedupeTitle = (eventItem) => {
  const title = normalizeDedupeValue(getEventTitle(eventItem));
  return title === "untitled event" ? "" : title;
};

const getEventDeduplicationKeys = (eventItem) => {
  const title = normalizeDedupeTitle(eventItem);
  const type = normalizeDedupeValue(getEventType(eventItem));
  const startDate = normalizeDedupeValue(eventItem?.startDate);
  const endDate = normalizeDedupeValue(eventItem?.endDate);
  const location = normalizeDedupeValue(getEventLocation(eventItem));
  const organizer = normalizeDedupeValue(eventItem?.organizerName);
  const image = normalizeDedupeValue(getEventImage(eventItem));

  return [
    [title, type, startDate, endDate, location, organizer].filter(Boolean).join("::"),
    [title, startDate, location].filter(Boolean).join("::"),
    [image, startDate, location].filter(Boolean).join("::"),
    [image, startDate].filter(Boolean).join("::"),
  ].filter((key) => key && key !== "::");
};

const dedupePostedEvents = (events) => {
  const uniqueEvents = [];
  const seenKeys = new Set();

  events
    .slice()
    .reverse()
    .forEach((eventItem) => {
      const dedupeKeys = getEventDeduplicationKeys(eventItem);

      if (!dedupeKeys.length) {
        uniqueEvents.unshift(eventItem);
        return;
      }

      if (dedupeKeys.some((dedupeKey) => seenKeys.has(dedupeKey))) {
        return;
      }

      dedupeKeys.forEach((dedupeKey) => {
        seenKeys.add(dedupeKey);
      });
      uniqueEvents.unshift(eventItem);
    });

  return uniqueEvents;
};

const getEventCreatedTimestamp = (eventItem) => {
  const createdAtValue = String(eventItem?.createdAt || "").trim();
  const parsedCreatedAt = createdAtValue ? new Date(createdAtValue) : null;

  if (parsedCreatedAt && !Number.isNaN(parsedCreatedAt.getTime())) {
    return parsedCreatedAt.getTime();
  }

  const idMatch = String(eventItem?.id || "").match(/event-(\d+)/);

  if (idMatch) {
    const numericIdTime = Number(idMatch[1]);

    if (Number.isFinite(numericIdTime)) {
      return numericIdTime;
    }
  }

  return 0;
};

const getFreshDropsDisplayKey = (eventItem) => {
  const eventDate = formatEventDate(eventItem?.startDate);
  const normalizedTitle = normalizeDedupeTitle(eventItem);

  return [
    normalizeDedupeValue(getEventType(eventItem)),
    normalizeDedupeValue(eventDate.monthDay),
    normalizeDedupeValue(eventDate.time),
    normalizeDedupeValue(getEventPrice(eventItem)),
    normalizedTitle,
    normalizeDedupeValue(getEventLocation(eventItem)),
  ]
    .filter(Boolean)
    .join("::");
};

const dedupeFreshDropsEvents = (events) => {
  const uniqueEvents = [];
  const seenDisplayKeys = new Set();

  events.forEach((eventItem) => {
    const displayKey = getFreshDropsDisplayKey(eventItem);

    if (!displayKey) {
      uniqueEvents.push(eventItem);
      return;
    }

    if (seenDisplayKeys.has(displayKey)) {
      return;
    }

    seenDisplayKeys.add(displayKey);
    uniqueEvents.push(eventItem);
  });

  return uniqueEvents;
};

const getLatestPostedEvents = (limit = 8) =>
  dedupeFreshDropsEvents(
    pruneExpiredPostedEvents()
      .slice()
      .sort((firstEvent, secondEvent) =>
        getEventCreatedTimestamp(secondEvent) - getEventCreatedTimestamp(firstEvent)
      )
  ).slice(0, limit);

const pruneExpiredPostedEvents = () => {
  const postedEvents = readPostedEvents();

  if (!postedEvents.length) {
    return [];
  }

  const activeEvents = dedupePostedEvents(
    postedEvents.filter((eventItem) => !isEventExpired(eventItem))
  );

  if (activeEvents.length !== postedEvents.length) {
    writePostedEvents(activeEvents);
  }

  return activeEvents;
};

const buildEventCardMarkup = (eventItem) => {
  const eventDate = formatEventDate(eventItem.startDate);
  const eventType = getEventType(eventItem);
  const title = getEventTitle(eventItem);
  const location = getEventLocation(eventItem);
  const price = getEventPrice(eventItem);
  const imageSrc = getEventImage(eventItem);
  const eventUrl = getEventDetailUrl(eventItem.id);

  return `
    <a
      class="event-feature-card"
      href="${escapeHtml(eventUrl)}"
      aria-label="View ${escapeHtml(title)}"
      data-search-content="${escapeHtml(getEventSearchContent(eventItem))}"
      data-start-date="${escapeHtml(String(eventItem.startDate || "").trim())}"
      data-end-date="${escapeHtml(String(eventItem.endDate || eventItem.startDate || "").trim())}"
      data-price="${escapeHtml(String(getEventPriceValue(eventItem)))}"
      data-event-style="${escapeHtml(normalizeSearchText(String(eventItem.style || "").trim()))}"
    >
      <div class="event-feature-media">
        <span class="event-feature-type">${escapeHtml(eventType)}</span>
        <img src="${escapeHtml(imageSrc)}" alt="${escapeHtml(title)} cover image" class="event-feature-image">
        <span class="event-feature-price">${escapeHtml(price)}</span>
      </div>

      <div class="event-feature-body">
        <p class="event-feature-meta">
          <i class="fa-regular fa-calendar" aria-hidden="true"></i>
          <span>${escapeHtml(eventDate.monthDay)}</span>
          <span class="event-feature-meta-dot" aria-hidden="true">&bull;</span>
          <span>${escapeHtml(eventDate.time)}</span>
        </p>

        <h2 class="event-feature-title">${escapeHtml(title)}</h2>

        <p class="event-feature-location">
          <i class="fa-solid fa-location-dot" aria-hidden="true"></i>
          <span>${escapeHtml(location)}</span>
        </p>
      </div>
    </a>
  `;
};

const getEventTitle = (eventItem) =>
  String(
    eventItem?.title ||
    eventItem?.eventTitle ||
    eventItem?.["event-title"] ||
    ""
  ).trim() || "Untitled Event";

const getEventType = (eventItem) =>
  String(eventItem?.type || "Event").trim() || "Event";

const getEventLocation = (eventItem) =>
  eventItem?.venueCity || eventItem?.fullAddress || "Location TBA";

const getEventTickets = (eventItem) =>
  (Array.isArray(eventItem?.tickets) ? eventItem.tickets : [])
    .map((ticket, index) => ({
      id: String(ticket?.id || `ticket-${index}`).trim(),
      type: String(ticket?.type || "").trim(),
      price: String(ticket?.price || "").trim(),
    }))
    .filter((ticket) => ticket.type && ticket.price);

const getTicketNumericPrice = (ticket) => {
  const normalizedPrice = Number(String(ticket?.price || "").replace(/[^0-9.]+/g, "").trim());
  return Number.isFinite(normalizedPrice) ? normalizedPrice : null;
};

const formatEventCurrency = (value) => {
  const normalizedValue = Number(value);
  return Number.isFinite(normalizedValue) ? `$${normalizedValue.toFixed(2)}` : "$0.00";
};

const getEventPriceValue = (eventItem) => {
  const ticketPrices = getEventTickets(eventItem)
    .map((ticket) => getTicketNumericPrice(ticket))
    .filter((price) => price !== null);

  if (ticketPrices.length) {
    return Math.min(...ticketPrices);
  }

  const eventPrice = Number(String(eventItem?.price || "").replace(/[^0-9.]+/g, "").trim());
  return Number.isFinite(eventPrice) ? eventPrice : 0;
};

const getEventPrice = (eventItem) => formatEventCurrency(getEventPriceValue(eventItem));

const getEventImage = (eventItem) =>
  eventItem?.image || defaultEventImage;

const getEventDetailUrl = (eventId) =>
  `event-detail.html?id=${encodeURIComponent(String(eventId || ""))}`;

const getEventSearchContent = (eventItem) =>
  [
    getEventTitle(eventItem),
    getEventType(eventItem),
    String(eventItem?.style || "").trim(),
    getEventLocation(eventItem),
    String(eventItem?.fullAddress || "").trim(),
    String(eventItem?.organizerName || "").trim(),
    String(eventItem?.description || "").trim(),
  ]
    .join(" ")
    .toLowerCase();

const normalizeSearchText = (value) =>
  String(value || "")
    .toLowerCase()
    .replace(/[^a-z0-9\s]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const parseDateInputValue = (value) => parseCalendarDate(String(value || "").trim());
const citySearchEndpoint = "https://geocoding-api.open-meteo.com/v1/search";

const parseCalendarDate = (dateValue) => {
  if (!dateValue) {
    return null;
  }

  const match = String(dateValue).trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);

  if (!match) {
    return null;
  }

  const [, yearValue, monthValue, dayValue] = match;
  const year = Number(yearValue);
  const month = Number(monthValue);
  const day = Number(dayValue);
  const parsedDate = new Date(year, month - 1, day);

  if (
    Number.isNaN(parsedDate.getTime()) ||
    parsedDate.getFullYear() !== year ||
    parsedDate.getMonth() !== month - 1 ||
    parsedDate.getDate() !== day
  ) {
    return null;
  }

  return parsedDate;
};

const formatCalendarDateKey = (dateValue) => {
  const year = dateValue.getFullYear();
  const month = String(dateValue.getMonth() + 1).padStart(2, "0");
  const day = String(dateValue.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const formatCalendarDetailTitle = (dateValue) => {
  const weekday = dateValue.toLocaleDateString("en-US", { weekday: "short" }).toUpperCase();
  const month = dateValue.toLocaleDateString("en-US", { month: "short" }).toUpperCase();
  const day = dateValue.getDate();
  const modTen = day % 10;
  const modHundred = day % 100;
  const suffix =
    modTen === 1 && modHundred !== 11
      ? "ST"
      : modTen === 2 && modHundred !== 12
        ? "ND"
        : modTen === 3 && modHundred !== 13
          ? "RD"
          : "TH";

  return `${weekday}, ${month} ${day}${suffix}`;
};

const formatCalendarEventDateRange = (eventItem) => {
  const startDate = parseCalendarDate(eventItem.startDate);
  const endDate = parseCalendarDate(eventItem.endDate || eventItem.startDate);

  if (!startDate) {
    return "Date TBA";
  }

  const startLabel = startDate.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });

  if (!endDate || formatCalendarDateKey(startDate) === formatCalendarDateKey(endDate)) {
    return startLabel;
  }

  const endLabel = endDate.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });

  return `${startLabel} - ${endLabel}`;
};

const formatFullEventDate = (dateValue) => {
  const parsedDate = parseCalendarDate(dateValue);

  if (!parsedDate) {
    return "Date TBA";
  }

  return parsedDate.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
};

const formatFullEventDateRange = (eventItem) => {
  const startDate = parseCalendarDate(eventItem?.startDate);
  const endDate = parseCalendarDate(eventItem?.endDate || eventItem?.startDate);

  if (!startDate) {
    return "Date TBA";
  }

  const startLabel = formatFullEventDate(formatCalendarDateKey(startDate));

  if (!endDate || formatCalendarDateKey(startDate) === formatCalendarDateKey(endDate)) {
    return startLabel;
  }

  return `${startLabel} - ${formatFullEventDate(formatCalendarDateKey(endDate))}`;
};

const getEventDateRange = (eventItem) => {
  const startDate = parseCalendarDate(eventItem.startDate);
  const endDate = parseCalendarDate(eventItem.endDate || eventItem.startDate);

  if (!startDate) {
    return null;
  }

  if (!endDate || endDate < startDate) {
    return {
      startDate,
      endDate: startDate,
    };
  }

  return { startDate, endDate };
};

const eventOccursOnDate = (eventItem, dateValue) => {
  const eventRange = getEventDateRange(eventItem);

  if (!eventRange) {
    return false;
  }

  const targetTime = new Date(
    dateValue.getFullYear(),
    dateValue.getMonth(),
    dateValue.getDate()
  ).getTime();

  return (
    targetTime >= eventRange.startDate.getTime() &&
    targetTime <= eventRange.endDate.getTime()
  );
};

const getStartOfWeek = (dateValue) => {
  const nextDate = new Date(dateValue.getFullYear(), dateValue.getMonth(), dateValue.getDate());
  const dayOfWeek = nextDate.getDay();
  const mondayOffset = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
  nextDate.setDate(nextDate.getDate() + mondayOffset);
  nextDate.setHours(0, 0, 0, 0);
  return nextDate;
};

const formatTimetableWeekRange = (weekStartDate) => {
  const weekEndDate = new Date(weekStartDate);
  weekEndDate.setDate(weekEndDate.getDate() + 6);
  const sameMonth = weekStartDate.getMonth() === weekEndDate.getMonth();

  if (sameMonth) {
    return `${weekStartDate.toLocaleDateString("en-US", {
      month: "short",
    })} ${weekStartDate.getDate()} - ${weekEndDate.getDate()}`;
  }

  return `${weekStartDate.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  })} - ${weekEndDate.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  })}`;
};

const buildCalendarEventMarkup = (eventItem) => {
  const title = getEventTitle(eventItem);
  const eventType = getEventType(eventItem);
  const location = getEventLocation(eventItem);
  const price = getEventPrice(eventItem);
  const dateRange = formatCalendarEventDateRange(eventItem);
  const eventUrl = getEventDetailUrl(eventItem.id);
  const imageSrc = getEventImage(eventItem);

  return `
    <a
      class="calendar-event-item"
      href="${escapeHtml(eventUrl)}"
      data-event-id="${escapeHtml(eventItem.id || "")}"
      aria-label="Open ${escapeHtml(title)}"
    >
      <div class="calendar-event-item-media">
        <img src="${escapeHtml(imageSrc)}" alt="${escapeHtml(title)} poster" class="calendar-event-item-image">
      </div>
      <div class="calendar-event-item-body">
        <div class="calendar-event-item-top">
          <span class="calendar-event-tag">${escapeHtml(eventType)}</span>
          <span class="calendar-event-price">${escapeHtml(price)}</span>
        </div>
        <h3 class="calendar-event-item-title">${escapeHtml(title)}</h3>
        <p class="calendar-event-item-meta">
          <i class="fa-regular fa-calendar" aria-hidden="true"></i>
          <span>${escapeHtml(dateRange)}</span>
        </p>
        <p class="calendar-event-item-meta">
          <i class="fa-solid fa-location-dot" aria-hidden="true"></i>
          <span>${escapeHtml(location)}</span>
        </p>
      </div>
    </a>
  `;
};

const getEventCreatorProfile = (eventItem) => {
  const creatorEmail = String(eventItem?.createdByEmail || "").trim().toLowerCase();
  const matchingAccount = creatorEmail
    ? readUserAccounts().find(
        (account) => String(account?.email || "").trim().toLowerCase() === creatorEmail
      )
    : null;

  const name =
    String(eventItem?.createdByName || "").trim() ||
    String(matchingAccount?.name || "").trim() ||
    creatorEmail.split("@")[0] ||
    "Member";

  return {
    name,
    email: creatorEmail || String(matchingAccount?.email || "").trim().toLowerCase(),
    profileImage:
      String(eventItem?.createdByProfileImage || "").trim() ||
      String(matchingAccount?.profileImage || "").trim(),
    fallback: getUserAvatarFallback({
      name,
      email: creatorEmail || String(matchingAccount?.email || "").trim().toLowerCase(),
    }),
  };
};

const initializeEventDetailPage = () => {
  const eventDetailShell = document.querySelector(".event-detail-shell");

  if (!eventDetailShell) {
    return;
  }

  const searchParams = new URLSearchParams(window.location.search);
  const eventId = String(searchParams.get("id") || "").trim();
  const eventItem = readPostedEvents().find((storedEvent) => String(storedEvent?.id || "") === eventId);

  if (!eventItem) {
    eventDetailShell.innerHTML = `
      <section class="event-detail-missing">
        <p class="event-detail-missing-kicker">Event Not Found</p>
        <h1 class="event-detail-missing-title">We couldn't find that event.</h1>
        <p class="event-detail-missing-copy">The event may have been removed, expired, or the link is incomplete.</p>
        <a href="event.html" class="hero-btn hero-btn-primary">Back To Events</a>
      </section>
    `;
    return;
  }

  const title = getEventTitle(eventItem);
  const type = getEventType(eventItem);
  const price = getEventPrice(eventItem);
  const location = getEventLocation(eventItem);
  const imageSrc = getEventImage(eventItem);
  const fullAddress = String(eventItem.fullAddress || "").trim() || "Address TBA";
  const organizerName = String(eventItem.organizerName || "").trim() || "Organizer TBA";
  const description = String(eventItem.description || "").trim() || "No description provided yet.";
  const dateRange = formatFullEventDateRange(eventItem);
  const creatorProfile = getEventCreatorProfile(eventItem);
  const hasCreatorProfile = Boolean(creatorProfile.email || creatorProfile.name);
  const eventTickets = getEventTickets(eventItem);
  const displayPrice = eventTickets.length ? `From ${price}` : price;
  const ticketSectionMarkup = eventTickets.length
    ? `
        <section class="event-detail-side-card">
          <p class="event-detail-section-kicker">Tickets</p>
          <h2 class="event-detail-side-title">Choose Your Entry</h2>
          <div class="event-detail-ticket-list">
            ${eventTickets
              .map((ticket) => {
                return `
                  <article class="event-detail-ticket-card">
                    <div class="event-detail-ticket-copy">
                      <p class="event-detail-ticket-name">${escapeHtml(ticket.type)}</p>
                      <p class="event-detail-ticket-price">${escapeHtml(getEventPrice({ price: ticket.price }))}</p>
                    </div>
                    <button
                      class="event-detail-ticket-buy"
                      type="button"
                      data-add-to-cart="true"
                      data-ticket-id="${escapeHtml(ticket.id)}"
                    >
                      Add to Cart
                    </button>
                  </article>
                `;
              })
              .join("")}
          </div>
        </section>
      `
    : "";

  document.title = `${title} | Word On The Street`;

  eventDetailShell.innerHTML = `
    <section class="event-detail-hero-card">
      <div class="event-detail-image-wrap">
        <img src="${escapeHtml(imageSrc)}" alt="${escapeHtml(title)} flyer" class="event-detail-image">
      </div>

      <div class="event-detail-hero-body">
        <a href="event.html" class="event-detail-back-link">
          <i class="fa-solid fa-arrow-left" aria-hidden="true"></i>
          <span>Back to Events</span>
        </a>

        <div class="event-detail-badges">
          <span class="event-detail-type">${escapeHtml(type)}</span>
          <span class="event-detail-price">${escapeHtml(displayPrice)}</span>
        </div>

        <h1 class="event-detail-title">${escapeHtml(title)}</h1>

        <div class="event-detail-hero-meta">
          <p class="event-detail-hero-meta-item">
            <i class="fa-regular fa-calendar" aria-hidden="true"></i>
            <span>${escapeHtml(dateRange)}</span>
          </p>
          <p class="event-detail-hero-meta-item">
            <i class="fa-solid fa-location-dot" aria-hidden="true"></i>
            <span>${escapeHtml(location)}</span>
          </p>
          <p class="event-detail-hero-meta-item">
            <i class="fa-solid fa-user-group" aria-hidden="true"></i>
            <span>${escapeHtml(organizerName)}</span>
          </p>
        </div>

        ${hasCreatorProfile ? `
          <button class="event-detail-creator-trigger" type="button" aria-label="View ${escapeHtml(creatorProfile.name)} profile">
            <span class="event-detail-creator-avatar" aria-hidden="true">
              ${creatorProfile.profileImage
                ? `<img src="${escapeHtml(creatorProfile.profileImage)}" alt="" class="event-detail-creator-image">`
                : `<span class="event-detail-creator-fallback">${escapeHtml(creatorProfile.fallback)}</span>`}
            </span>
            <span class="event-detail-creator-copy">
              <span class="event-detail-creator-label">Posted By</span>
              <span class="event-detail-creator-name">${escapeHtml(creatorProfile.name)}</span>
            </span>
          </button>
        ` : ""}
      </div>
    </section>

    <section class="event-detail-layout">
      <article class="event-detail-panel">
        <p class="event-detail-section-kicker">About Event</p>
        <h2 class="event-detail-section-title">Full Details</h2>
        <p class="event-detail-description">${escapeHtml(description)}</p>
      </article>

      <aside class="event-detail-sidebar">
        <section class="event-detail-side-card">
          <p class="event-detail-section-kicker">Event Info</p>
          <dl class="event-detail-facts">
            <div class="event-detail-fact-row">
              <dt>Date</dt>
              <dd>${escapeHtml(dateRange)}</dd>
            </div>
            <div class="event-detail-fact-row">
              <dt>Type</dt>
              <dd>${escapeHtml(type)}</dd>
            </div>
            <div class="event-detail-fact-row">
              <dt>Entry</dt>
              <dd>${escapeHtml(displayPrice)}</dd>
            </div>
            <div class="event-detail-fact-row">
              <dt>Venue / City</dt>
              <dd>${escapeHtml(location)}</dd>
            </div>
            <div class="event-detail-fact-row">
              <dt>Address</dt>
              <dd>${escapeHtml(fullAddress)}</dd>
            </div>
            <div class="event-detail-fact-row">
              <dt>Organizer</dt>
              <dd>${escapeHtml(organizerName)}</dd>
            </div>
          </dl>
        </section>
        ${ticketSectionMarkup}
      </aside>
    </section>
  `;

  const creatorTrigger = document.querySelector(".event-detail-creator-trigger");
  const creatorModal = document.querySelector(".event-creator-modal");
  const creatorModalImage = document.querySelector(".event-creator-modal-image");
  const creatorModalFallback = document.querySelector(".event-creator-modal-fallback");
  const creatorModalName = document.querySelector(".event-creator-modal-name");
  const creatorModalEmail = document.querySelector(".event-creator-modal-email");

  eventDetailShell.querySelectorAll("[data-add-to-cart='true']").forEach((button) => {
    button.addEventListener("click", () => {
      const ticketId = String(button.getAttribute("data-ticket-id") || "").trim();
      const matchedTicket = eventTickets.find((ticket) => ticket.id === ticketId);

      if (!matchedTicket) {
        return;
      }

      addItemToCart({
        eventId: String(eventItem.id || "").trim(),
        eventTitle: title,
        eventImage: imageSrc,
        ticketId: matchedTicket.id,
        ticketType: matchedTicket.type,
        ticketPrice: matchedTicket.price,
        organizerName,
        quantity: 1,
      });

      const originalLabel = button.textContent;
      button.textContent = "Added";
      button.disabled = true;

      window.setTimeout(() => {
        button.textContent = originalLabel;
        button.disabled = false;
      }, 900);
    });
  });

  const openCreatorModal = () => {
    if (!creatorModal) {
      return;
    }

    if (creatorModalName) {
      creatorModalName.textContent = creatorProfile.name;
    }

    if (creatorModalEmail) {
      creatorModalEmail.textContent = creatorProfile.email || "Email unavailable";
    }

    if (creatorModalImage && creatorModalFallback) {
      const hasProfileImage = Boolean(creatorProfile.profileImage);
      creatorModalImage.hidden = !hasProfileImage;
      creatorModalImage.src = hasProfileImage ? creatorProfile.profileImage : "";
      creatorModalImage.alt = hasProfileImage ? `${creatorProfile.name} profile picture` : "";
      creatorModalFallback.hidden = hasProfileImage;
      creatorModalFallback.textContent = creatorProfile.fallback;
    }

    creatorModal.hidden = false;
  };

  const closeCreatorModal = () => {
    if (creatorModal) {
      creatorModal.hidden = true;
    }
  };

  creatorTrigger?.addEventListener("click", openCreatorModal);

  creatorModal?.addEventListener("click", (event) => {
    const closeTrigger = event.target.closest("[data-event-creator-close='true']");
    const clickedInsideDialog = event.target.closest(".event-creator-modal-dialog");

    if (closeTrigger || !clickedInsideDialog) {
      closeCreatorModal();
    }
  });
};

const initializeCartPage = () => {
  const cartPage = document.querySelector(".cart-page");
  const cartShell = document.querySelector(".cart-shell");

  if (!cartPage || !cartShell) {
    return;
  }

  const renderCartPage = () => {
    const cartItems = readCartItems();

    if (!cartItems.length) {
      cartShell.innerHTML = `
        <div class="cart-header">
          <p class="cart-kicker">Ticket Cart</p>
          <h1 id="cart-title" class="cart-title">Your Cart</h1>
          <p class="cart-copy">Review tickets you want to purchase before checkout.</p>
        </div>

        <section class="cart-card cart-empty-state" aria-label="Empty cart">
          <div class="cart-empty-icon" aria-hidden="true">
            <i class="fa-solid fa-bag-shopping"></i>
          </div>
          <h2 class="cart-empty-title">Your cart is empty</h2>
          <p class="cart-empty-copy">Add tickets from an event page and they will appear here.</p>
          <div class="cart-empty-actions">
            <a href="event.html" class="hero-btn hero-btn-primary">Browse Events</a>
            <a href="index.html" class="hero-btn hero-btn-secondary">Back Home</a>
          </div>
        </section>
      `;
      return;
    }

    const totalItems = cartItems.reduce((sum, item) => sum + Math.max(0, Number(item.quantity) || 0), 0);
    const totalAmount = cartItems.reduce((sum, item) => {
      const numericPrice = Number(String(item.ticketPrice || "").replace(/[^0-9.]+/g, "").trim());
      const quantity = Math.max(0, Number(item.quantity) || 0);
      return sum + (Number.isFinite(numericPrice) ? numericPrice * quantity : 0);
    }, 0);

    cartShell.innerHTML = `
      <div class="cart-header">
        <p class="cart-kicker">Ticket Cart</p>
        <h1 id="cart-title" class="cart-title">Your Cart</h1>
        <p class="cart-copy">${escapeHtml(`${totalItems} item${totalItems === 1 ? "" : "s"} ready for checkout.`)}</p>
      </div>

      <section class="cart-layout" aria-label="Cart items">
        <div class="cart-items-list">
          ${cartItems
            .map(
              (item) => `
                <article class="cart-item-card">
                  <div class="cart-item-media">
                    <img src="${escapeHtml(item.eventImage || defaultEventImage)}" alt="${escapeHtml(item.eventTitle)} flyer" class="cart-item-image">
                  </div>
                  <div class="cart-item-body">
                    <p class="cart-item-event">${escapeHtml(item.eventTitle)}</p>
                    <h2 class="cart-item-ticket">${escapeHtml(item.ticketType)}</h2>
                    <p class="cart-item-meta">${escapeHtml(item.organizerName || "Organizer TBA")}</p>
                    <div class="cart-item-footer">
                      <div
                        class="cart-item-quantity-controls"
                        aria-label="Ticket quantity controls"
                      >
                        <button
                          class="cart-item-quantity-btn"
                          type="button"
                          data-cart-quantity="decrease"
                          data-event-id="${escapeHtml(item.eventId)}"
                          data-ticket-id="${escapeHtml(item.ticketId)}"
                          aria-label="Decrease quantity"
                        >
                          -
                        </button>
                        <span class="cart-item-quantity-value">Qty ${escapeHtml(String(item.quantity || 1))}</span>
                        <button
                          class="cart-item-quantity-btn"
                          type="button"
                          data-cart-quantity="increase"
                          data-event-id="${escapeHtml(item.eventId)}"
                          data-ticket-id="${escapeHtml(item.ticketId)}"
                          aria-label="Increase quantity"
                        >
                          +
                        </button>
                      </div>
                      <p class="cart-item-price">${escapeHtml(formatEventCurrency((Number(String(item.ticketPrice || "").replace(/[^0-9.]+/g, "").trim()) || 0) * (Math.max(0, Number(item.quantity) || 0))) )}</p>
                    </div>
                  </div>
                  <button
                    class="cart-item-remove"
                    type="button"
                    data-cart-remove="true"
                    data-event-id="${escapeHtml(item.eventId)}"
                    data-ticket-id="${escapeHtml(item.ticketId)}"
                  >
                    Remove
                  </button>
                </article>
              `
            )
            .join("")}
        </div>

        <aside class="cart-summary-card">
          <p class="cart-summary-kicker">Summary</p>
          <h2 class="cart-summary-title">Order Total</h2>
          <div class="cart-summary-facts">
            <div class="cart-summary-row">
              <span>Items</span>
              <strong>${escapeHtml(String(totalItems))}</strong>
            </div>
            <div class="cart-summary-row">
              <span>Total</span>
              <strong>${escapeHtml(formatEventCurrency(totalAmount))}</strong>
            </div>
          </div>
          <div class="cart-summary-actions">
            <a href="event.html" class="hero-btn hero-btn-secondary">Add More</a>
            <a href="payment.html" class="hero-btn hero-btn-primary">Pay Now</a>
          </div>
        </aside>
      </section>
    `;

    cartShell.querySelectorAll("[data-cart-remove='true']").forEach((button) => {
      button.addEventListener("click", () => {
        removeCartItem(
          button.getAttribute("data-event-id"),
          button.getAttribute("data-ticket-id")
        );
        renderCartPage();
      });
    });

    cartShell.querySelectorAll("[data-cart-quantity]").forEach((button) => {
      button.addEventListener("click", () => {
        const eventId = button.getAttribute("data-event-id");
        const ticketId = button.getAttribute("data-ticket-id");
        const action = button.getAttribute("data-cart-quantity");
        const matchedItem = readCartItems().find(
          (item) =>
            item.eventId === String(eventId || "").trim() &&
            item.ticketId === String(ticketId || "").trim()
        );

        if (!matchedItem) {
          return;
        }

        const currentQuantity = Math.max(1, Number(matchedItem.quantity) || 1);
        const nextQuantity =
          action === "decrease"
            ? Math.max(1, currentQuantity - 1)
            : currentQuantity + 1;

        updateCartItemQuantity(eventId, ticketId, nextQuantity);
        renderCartPage();
      });
    });

  };

  renderCartPage();
};

const initializePaymentPage = () => {
  const paymentPage = document.querySelector(".payment-page");
  const summaryList = document.querySelector("[data-payment-summary-list='true']");
  const summaryFacts = document.querySelector("[data-payment-summary-facts='true']");
  const summaryNote = document.querySelector("[data-payment-summary-note='true']");

  if (!paymentPage || !summaryList || !summaryFacts || !summaryNote) {
    return;
  }

  const cartItems = readCartItems();

  if (!cartItems.length) {
    summaryList.innerHTML = `
      <article class="payment-summary-empty">
        <p class="payment-summary-empty-title">No items ready for payment.</p>
        <p class="payment-summary-empty-copy">Add tickets to your cart first, then come back here to complete checkout.</p>
        <a href="event.html" class="hero-btn hero-btn-primary">Browse Events</a>
      </article>
    `;
    summaryFacts.innerHTML = "";
    summaryNote.textContent = "Your cart is currently empty.";
    return;
  }

  const subtotal = cartItems.reduce((sum, item) => {
    const numericPrice = Number(String(item.ticketPrice || "").replace(/[^0-9.]+/g, "").trim());
    const quantity = Math.max(0, Number(item.quantity) || 0);
    return sum + (Number.isFinite(numericPrice) ? numericPrice * quantity : 0);
  }, 0);
  const fees = 0;
  const total = subtotal + fees;

  summaryList.innerHTML = cartItems
    .map((item) => {
      const quantity = Math.max(1, Number(item.quantity) || 1);
      const itemTotal =
        (Number(String(item.ticketPrice || "").replace(/[^0-9.]+/g, "").trim()) || 0) * quantity;

      return `
        <article class="payment-summary-item">
          <div class="payment-summary-item-media">
            <img src="${escapeHtml(item.eventImage || defaultEventImage)}" alt="${escapeHtml(item.eventTitle)} poster" class="payment-summary-item-image">
          </div>
          <div class="payment-summary-item-body">
            <p class="payment-summary-item-event">${escapeHtml(item.eventTitle)}</p>
            <p class="payment-summary-item-title">${escapeHtml(item.ticketType)}</p>
            <p class="payment-summary-item-copy">${escapeHtml(`${quantity} ticket${quantity === 1 ? "" : "s"}`)}</p>
          </div>
          <p class="payment-summary-item-price">${escapeHtml(formatEventCurrency(itemTotal))}</p>
        </article>
      `;
    })
    .join("");

  summaryFacts.innerHTML = `
    <div class="payment-summary-row">
      <span>Subtotal</span>
      <strong>${escapeHtml(formatEventCurrency(subtotal))}</strong>
    </div>
    <div class="payment-summary-row">
      <span>Fees</span>
      <strong>${escapeHtml(formatEventCurrency(fees))}</strong>
    </div>
    <div class="payment-summary-row is-total">
      <span>Total</span>
      <strong>${escapeHtml(formatEventCurrency(total))}</strong>
    </div>
  `;

  summaryNote.textContent = "Review your event posters, ticket types, and totals before placing your order.";
};

const initializeAdminLoginPage = () => {
  const adminLoginForm = document.querySelector(".admin-login-form");
  const adminLoginError = document.querySelector(".admin-login-error");
  const adminDemoLoginButton = document.querySelector(".admin-demo-login-btn");

  if (!adminLoginForm) {
    return;
  }

  const existingSession = readAdminSession();

  if (existingSession) {
    window.location.href = "admin.html";
    return;
  }

  const setAdminLoginError = (message) => {
    if (!adminLoginError) {
      return;
    }

    adminLoginError.textContent = message;
    adminLoginError.hidden = !message;
  };

  adminLoginForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const formData = new FormData(adminLoginForm);
    const email = String(formData.get("email") || "").trim().toLowerCase();
    const password = String(formData.get("password") || "");

    if (!adminAccounts.includes(email) || password !== adminPassword) {
      setAdminLoginError("Invalid admin email or password.");
      return;
    }

    writeAdminSession(email);
    window.location.href = "admin.html";
  });

  adminDemoLoginButton?.addEventListener("click", () => {
    setAdminLoginError("");
    writeAdminSession("admin@wordonthestreet.net");
    window.location.href = "admin.html";
  });
};

const initializeAuthModal = () => {
  if (authModalShell) {
    return;
  }

  const modalMarkup = `
    <div class="auth-modal" hidden>
      <div class="auth-modal-backdrop" data-auth-close="true"></div>
      <div class="auth-modal-dialog" role="dialog" aria-modal="true" aria-labelledby="auth-modal-title">
        <button class="auth-modal-close" type="button" data-auth-close="true" aria-label="Close account modal">
          <i class="fa-solid fa-xmark" aria-hidden="true"></i>
        </button>
        <div class="auth-modal-stage">
          <img src="${escapeHtml(footerBrandLogoPath)}" alt="Word On The Street" class="auth-modal-logo">
          <div class="login-notice auth-modal-notice" hidden></div>
          <form class="auth-modal-email-form">
            <label class="login-field auth-modal-email-field">
              <span class="login-label auth-modal-email-label">Email</span>
              <input class="login-input auth-modal-email-input" type="email" name="email" placeholder="ENTER YOUR EMAIL" required>
            </label>
            <button class="auth-modal-continue-btn" type="submit">Continue</button>
          </form>
          <p class="auth-modal-divider">Or continue with</p>
          <div class="auth-modal-provider-row">
            <button class="auth-modal-provider-btn" type="button" data-auth-provider="google">
              <i class="fa-brands fa-google" aria-hidden="true"></i>
              <span>Google</span>
            </button>
            <button class="auth-modal-provider-btn" type="button" data-auth-provider="password">
              <i class="fa-solid fa-lock" aria-hidden="true"></i>
              <span>Password</span>
            </button>
          </div>
        </div>
        <div class="auth-modal-credentials" hidden>
          <div class="auth-modal-credential-stage">
            <img src="${escapeHtml(footerBrandLogoPath)}" alt="Word On The Street" class="auth-modal-logo">
            <div class="auth-modal-header auth-modal-header-centered">
              <p class="auth-modal-kicker">Member Access</p>
              <h2 id="auth-modal-title" class="auth-modal-title auth-modal-credential-title">Create Your Account</h2>
            </div>
            <div class="auth-modal-account-row">
              <div class="auth-modal-account-chip">
                <i class="fa-solid fa-user" aria-hidden="true"></i>
                <span class="auth-modal-account-email"></span>
              </div>
              <button class="auth-modal-switch-btn" type="button">Switch account</button>
            </div>
            <p class="auth-modal-credential-copy">Enter your password to continue.</p>
            <div class="login-error auth-login-error" role="alert" hidden></div>
            <div class="login-error auth-create-error" role="alert" hidden></div>
            <form class="auth-modal-credential-form">
              <label class="login-field auth-modal-password-field">
                <span class="login-label">Password</span>
                <div class="auth-modal-password-wrap">
                  <i class="fa-solid fa-lock auth-modal-password-icon" aria-hidden="true"></i>
                  <input class="login-input auth-modal-password-input" type="password" name="password" placeholder="Your new password" required>
                </div>
              </label>
              <button class="auth-modal-create-btn" type="submit">Create Account</button>
            </form>
          </div>
        </div>
      </div>
    </div>
  `;

  document.body.insertAdjacentHTML("beforeend", modalMarkup);

  authModalShell = document.querySelector(".auth-modal");
  authModalNotice = document.querySelector(".auth-modal-notice");
  authModalLoginError = document.querySelector(".auth-login-error");
  authModalCreateError = document.querySelector(".auth-create-error");
  authModalEmailStageForm = document.querySelector(".auth-modal-email-form");
  authModalEmailStageInput = document.querySelector(".auth-modal-email-input");
  authModalStageShell = document.querySelector(".auth-modal-stage");
  authModalCredentialShell = document.querySelector(".auth-modal-credentials");
  authModalCredentialTitle = document.querySelector(".auth-modal-credential-title");
  authModalCredentialCopy = document.querySelector(".auth-modal-credential-copy");
  authModalCredentialEmail = document.querySelector(".auth-modal-account-email");
  authModalCredentialSwitch = document.querySelector(".auth-modal-switch-btn");
  authModalCredentialForm = document.querySelector(".auth-modal-credential-form");
  authModalCredentialPassword = document.querySelector(".auth-modal-password-input");
  authModalCredentialButton = document.querySelector(".auth-modal-create-btn");

  const setMessage = (element, message) => {
    if (!element) {
      return;
    }

    element.textContent = message;
    element.hidden = !message;
  };

  const showCredentialStage = (email = "") => {
    const normalizedEmail = String(email || "").trim().toLowerCase();
    const matchingAccount = readUserAccounts().find(
      (account) => String(account.email || "").trim().toLowerCase() === normalizedEmail
    );
    authModalCredentialMode = matchingAccount ? "login" : "create";

    if (authModalStageShell) {
      authModalStageShell.hidden = true;
    }

    if (authModalCredentialShell) {
      authModalCredentialShell.hidden = false;
    }

    if (authModalCredentialTitle) {
      authModalCredentialTitle.textContent = matchingAccount
        ? "Welcome Back"
        : "Create Your Account";
    }

    if (authModalCredentialCopy) {
      authModalCredentialCopy.textContent = matchingAccount
        ? "Enter your password to log in to your account."
        : "Enter your password to create an account.";
    }

    if (authModalCredentialEmail) {
      authModalCredentialEmail.textContent = normalizedEmail;
    }

    if (authModalCredentialPassword) {
      authModalCredentialPassword.value = "";
      authModalCredentialPassword.placeholder = matchingAccount
        ? "Your password"
        : "Your new password";
    }

    if (authModalCredentialButton) {
      authModalCredentialButton.textContent = matchingAccount ? "Login" : "Create Account";
    }

    window.setTimeout(() => {
      authModalCredentialPassword?.focus();
    }, 20);
  };

  document.querySelectorAll('.profile-btn[data-auth-trigger="true"]').forEach((trigger) => {
    trigger.addEventListener("click", (event) => {
      event.preventDefault();
      const activeUserSession = readUserSession();

      if (activeUserSession) {
        window.location.href = "dashboard.html";
        return;
      }

      writePendingLoginRedirect("dashboard.html");
      authModalLastTrigger = trigger;
      openAuthModal({ intent: "profile" });
    });
  });

  authModalShell?.addEventListener("click", (event) => {
    const closeTrigger = event.target.closest("[data-auth-close='true']");
    const clickedInsideDialog = event.target.closest(".auth-modal-dialog");

    if (closeTrigger || !clickedInsideDialog) {
      closeAuthModal();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && authModalShell && !authModalShell.hidden) {
      closeAuthModal();
    }
  });

  authModalEmailStageForm?.addEventListener("submit", (event) => {
    event.preventDefault();
    const email = String(new FormData(authModalEmailStageForm).get("email") || "").trim();

    if (!email) {
      return;
    }

    showCredentialStage(email);
  });

  authModalShell?.querySelector('[data-auth-provider="google"]')?.addEventListener("click", () => {
    setMessage(
      authModalNotice,
      "Google sign-in is a placeholder for now. Use Continue or Password while we wire that up next."
    );
  });

  authModalShell?.querySelector('[data-auth-provider="password"]')?.addEventListener("click", () => {
    const email = String(authModalEmailStageInput?.value || "").trim();
    showCredentialStage(email);
  });

  authModalCredentialSwitch?.addEventListener("click", () => {
    if (authModalCredentialShell) {
      authModalCredentialShell.hidden = true;
    }

    if (authModalStageShell) {
      authModalStageShell.hidden = false;
    }

    authModalCredentialPassword && (authModalCredentialPassword.value = "");
    window.setTimeout(() => {
      authModalEmailStageInput?.focus();
    }, 20);
  });

  authModalCredentialForm?.addEventListener("submit", (event) => {
    event.preventDefault();
    setMessage(authModalLoginError, "");
    setMessage(authModalCreateError, "");

    const email = String(authModalCredentialEmail?.textContent || "").trim().toLowerCase();
    const password = String(authModalCredentialPassword?.value || "");
    const existingAccounts = readUserAccounts();

    if (!email || !password) {
      setMessage(
        authModalCredentialMode === "login" ? authModalLoginError : authModalCreateError,
        "Please enter your password to continue."
      );
      return;
    }

    if (password.length < 8) {
      setMessage(authModalCreateError, "Choose a password with at least 8 characters.");
      return;
    }

    if (authModalCredentialMode === "login") {
      const matchingAccount = existingAccounts.find(
        (account) =>
          String(account.email || "").trim().toLowerCase() === email &&
          String(account.password || "") === password
      );

      if (!matchingAccount) {
        setMessage(authModalLoginError, "We couldn't match that email and password. Try again or switch account.");
        return;
      }

      writeUserSession(matchingAccount);
      completeMemberAuth();
      return;
    }

    const nextAccount = {
      name: email.split("@")[0] || "Member",
      email,
      password,
      createdAt: new Date().toISOString(),
    };

    existingAccounts.push(nextAccount);
    writeUserAccounts(existingAccounts);
    writeUserSession(nextAccount);
    completeMemberAuth();
  });
};

const initializeAdminDashboardPage = () => {
  const adminDashboard = document.querySelector(".admin-dashboard");
  const adminDashboardEmail = document.querySelector(".admin-dashboard-email");
  const adminLogoutButton = document.querySelector(".admin-logout-btn");
  const adminMenuItems = document.querySelectorAll("[data-admin-tab]");
  const adminTabPanels = document.querySelectorAll("[data-admin-panel]");
  const adminAccountSearch = document.querySelector('.admin-search-input[name="admin-account-search"]');
  const adminAccountsList = document.querySelector(".admin-accounts-list");
  const adminPaymentsList = document.querySelector(".admin-payments-list");
  const adminAccountModal = document.querySelector(".admin-account-modal");
  const adminAccountModalContent = document.querySelector(".admin-account-modal-content");
  const adminPaymentModal = document.querySelector(".admin-payment-modal");
  const adminPaymentModalContent = document.querySelector(".admin-payment-modal-content");
  const adminConfirmModal = document.querySelector(".admin-confirm-modal");
  const adminConfirmDeleteButton = document.querySelector(".admin-confirm-delete");
  const adminConfirmInput = document.querySelector('.admin-confirm-input[name="admin-delete-confirm"]');
  const adminConfirmCopy = document.querySelector(".admin-confirm-modal-copy");
  let pendingDeleteTarget = null;

  if (!adminDashboard) {
    return;
  }

  const activeSession = readAdminSession();

  if (!activeSession) {
    window.location.href = "admin-login.html";
    return;
  }

  if (adminDashboardEmail) {
    adminDashboardEmail.textContent = activeSession.email;
  }

  const fakePayments = [
    {
      id: "pay-preview-001",
      eventTitle: "Open Floor Friday",
      customerName: "Akira Preview",
      customerEmail: "akira.preview@wordonthestreet.net",
      amount: "$15.00",
      status: "Paid",
      paidAt: "Apr 14, 2026",
    },
    {
      id: "pay-preview-002",
      eventTitle: "Summer Jam Battle Vol. 4",
      customerName: "Jordan Miles",
      customerEmail: "jordan.miles@example.com",
      amount: "$25.00",
      status: "Pending",
      paidAt: "Apr 09, 2026",
    },
    {
      id: "pay-preview-003",
      eventTitle: "Hip Hop Chorey Class",
      customerName: "Maya Chen",
      customerEmail: "maya.chen@example.com",
      amount: "$10.00",
      status: "Paid",
      paidAt: "Apr 02, 2026",
    },
    {
      id: "pay-preview-004",
      eventTitle: "Loose Change",
      customerName: "Akira Preview",
      customerEmail: "akira.preview@wordonthestreet.net",
      amount: "$10.00",
      status: "Paid",
      paidAt: "Apr 18, 2026",
    },
  ];

  const existingAccounts = readUserAccounts();
  const hasPreviewAccount = existingAccounts.some(
    (account) => String(account.email || "").trim().toLowerCase() === "akira.preview@wordonthestreet.net"
  );

  if (!hasPreviewAccount && !window.localStorage.getItem(previewAccountSeededStorageKey)) {
    existingAccounts.push({
      name: "Akira Preview",
      email: "akira.preview@wordonthestreet.net",
      password: "preview123",
      createdAt: "2026-03-28T09:30:00.000Z",
    });
    writeUserAccounts(existingAccounts);
    window.localStorage.setItem(previewAccountSeededStorageKey, "true");
  }

  const existingPostedEvents = readPostedEvents();
  const hasPreviewEvent = existingPostedEvents.some(
    (eventItem) => String(eventItem?.id || "").trim() === "preview-event-akira-open-floor"
  );

  if (!hasPreviewEvent && !window.localStorage.getItem(previewEventSeededStorageKey)) {
    existingPostedEvents.push({
      id: "preview-event-akira-open-floor",
      title: "Open Floor Friday",
      type: "Parties",
      style: "Open Styles",
      price: "15",
      startDate: "2026-04-18",
      endDate: "2026-04-18",
      venueCity: "Auckland",
      fullAddress: "Kinetic Dance Studios, Auckland",
      organizerName: "Akira Preview",
      description: "Preview event for the admin accounts design.",
      image: defaultEventImage,
      createdByEmail: "akira.preview@wordonthestreet.net",
      createdByName: "Akira Preview",
      createdByProfileImage: "",
    });
    writePostedEvents(existingPostedEvents);
    window.localStorage.setItem(previewEventSeededStorageKey, "true");
  }

  const closeAdminAccountModal = () => {
    if (!adminAccountModal) {
      return;
    }

    adminAccountModal.hidden = true;
    document.body.classList.remove("auth-modal-open");
  };

  const closeAdminPaymentModal = () => {
    if (!adminPaymentModal) {
      return;
    }

    adminPaymentModal.hidden = true;
    document.body.classList.remove("auth-modal-open");
  };

  const closeAdminConfirmModal = () => {
    if (!adminConfirmModal) {
      return;
    }

    const confirmTarget = pendingDeleteTarget ? { ...pendingDeleteTarget } : null;

    adminConfirmModal.hidden = true;
    pendingDeleteTarget = null;
    if (adminConfirmInput) {
      adminConfirmInput.value = "";
    }
    if (adminConfirmDeleteButton) {
      adminConfirmDeleteButton.disabled = true;
    }
    document.body.classList.remove("auth-modal-open");

    if (confirmTarget?.kind === "account" && confirmTarget.email) {
      openAdminAccountModal(confirmTarget.email);
    }

    if (confirmTarget?.kind === "event" && confirmTarget.accountEmail) {
      openAdminAccountModal(confirmTarget.accountEmail);
    }
  };

  const openAdminConfirmModal = (target) => {
    if (!adminConfirmModal) {
      return;
    }

    pendingDeleteTarget = target;
    adminConfirmModal.hidden = false;
    if (adminConfirmCopy) {
      adminConfirmCopy.textContent =
        target?.kind === "event"
          ? "This event will be removed from the posted events list."
          : "This account will be removed from the member list.";
    }
    if (adminConfirmInput) {
      adminConfirmInput.value = "";
      adminConfirmInput.focus();
    }
    if (adminConfirmDeleteButton) {
      adminConfirmDeleteButton.disabled = true;
    }
    document.body.classList.add("auth-modal-open");
  };

  const openAdminAccountModal = (accountEmail) => {
    if (!adminAccountModal || !adminAccountModalContent) {
      return;
    }

    const allAccounts = readUserAccounts();
    const normalizedEmail = String(accountEmail || "").trim().toLowerCase();
    const matchingAccount = allAccounts.find(
      (account) => String(account.email || "").trim().toLowerCase() === normalizedEmail
    );

    if (!matchingAccount) {
      return;
    }

    const createdDate = String(matchingAccount.createdAt || "").trim()
      ? new Date(matchingAccount.createdAt).toLocaleDateString("en-NZ", {
          year: "numeric",
          month: "long",
          day: "numeric",
        })
      : "Date unavailable";
    const createdEvents = pruneExpiredPostedEvents().filter(
      (eventItem) =>
        String(eventItem?.createdByEmail || "").trim().toLowerCase() === normalizedEmail
    );

    adminAccountModalContent.innerHTML = `
      <p class="admin-account-modal-kicker">Account Preview</p>
      <h2 id="admin-account-modal-title" class="admin-account-modal-title">${escapeHtml(String(matchingAccount.name || "Member").trim() || "Member")}</h2>
      <div class="admin-account-modal-grid">
        <section class="admin-account-modal-panel">
          <h3 class="admin-account-modal-panel-title">Details</h3>
          <div class="admin-account-modal-facts">
            <div>
              <span class="admin-account-modal-fact-label">Email</span>
              <p class="admin-account-modal-fact-value">${escapeHtml(normalizedEmail)}</p>
            </div>
            <div>
              <span class="admin-account-modal-fact-label">Created</span>
              <p class="admin-account-modal-fact-value">${escapeHtml(createdDate)}</p>
            </div>
            <div>
              <span class="admin-account-modal-fact-label">Account Type</span>
              <p class="admin-account-modal-fact-value">${escapeHtml(normalizedEmail.endsWith("@wordonthestreet.net") ? "Preview" : "Member")}</p>
            </div>
            <div>
              <span class="admin-account-modal-fact-label">Events Created</span>
              <p class="admin-account-modal-fact-value">${escapeHtml(String(createdEvents.length))}</p>
            </div>
          </div>
        </section>
        <section class="admin-account-modal-panel">
          <h3 class="admin-account-modal-panel-title">Created Events</h3>
          <div class="admin-account-created-events">
            ${
              createdEvents.length
                ? createdEvents
                    .map((eventItem) => `
                      <article class="admin-account-created-event">
                        <p class="admin-account-created-event-title">${escapeHtml(getEventTitle(eventItem))}</p>
                        <p class="admin-account-created-event-copy">${escapeHtml(formatFullEventDateRange(eventItem))}</p>
                        <p class="admin-account-created-event-copy">${escapeHtml(getEventLocation(eventItem))}</p>
                        <div class="admin-account-created-event-actions">
                          <button class="admin-account-created-event-delete" type="button" data-event-delete="${escapeHtml(String(eventItem.id || ""))}">Delete Event</button>
                        </div>
                      </article>
                    `)
                    .join("")
                : '<p class="admin-account-created-empty">No events from this account yet. New posts will appear here once they are submitted while signed in.</p>'
            }
          </div>
        </section>
      </div>
      <div class="admin-account-modal-actions">
        <button class="admin-account-modal-delete" type="button" data-account-delete="${escapeHtml(normalizedEmail)}">Delete Account</button>
      </div>
    `;

    adminAccountModal.hidden = false;
    document.body.classList.add("auth-modal-open");

    adminAccountModalContent.querySelector("[data-account-delete]")?.addEventListener("click", () => {
      closeAdminAccountModal();
      openAdminConfirmModal({
        kind: "account",
        email: normalizedEmail,
      });
    });

    adminAccountModalContent.querySelectorAll("[data-event-delete]").forEach((button) => {
      button.addEventListener("click", () => {
        const eventId = String(button.getAttribute("data-event-delete") || "").trim();

        if (!eventId) {
          return;
        }

        closeAdminAccountModal();
        openAdminConfirmModal({
          kind: "event",
          eventId,
          accountEmail: normalizedEmail,
        });
      });
    });
  };

  const openAdminPaymentModal = (customerEmail) => {
    if (!adminPaymentModal || !adminPaymentModalContent) {
      return;
    }

    const normalizedEmail = String(customerEmail || "").trim().toLowerCase();
    const matchingPayments = fakePayments.filter(
      (payment) => String(payment.customerEmail || "").trim().toLowerCase() === normalizedEmail
    );
    const leadPayment = matchingPayments[0];

    if (!leadPayment) {
      return;
    }

    const totalAmount = matchingPayments.reduce((sum, payment) => {
      const numericAmount = Number(String(payment.amount || "").replace(/[^0-9.]+/g, ""));
      return sum + (Number.isFinite(numericAmount) ? numericAmount : 0);
    }, 0);

    adminPaymentModalContent.innerHTML = `
      <p class="admin-payment-modal-kicker">Payment Preview</p>
      <h2 id="admin-payment-modal-title" class="admin-payment-modal-title">${escapeHtml(leadPayment.customerName)}</h2>
      <div class="admin-payment-modal-grid">
        <section class="admin-payment-modal-panel">
          <h3 class="admin-payment-modal-panel-title">Details</h3>
          <div class="admin-payment-modal-facts">
            <div>
              <span class="admin-payment-modal-fact-label">Customer</span>
              <p class="admin-payment-modal-fact-value">${escapeHtml(leadPayment.customerName)}</p>
            </div>
            <div>
              <span class="admin-payment-modal-fact-label">Email</span>
              <p class="admin-payment-modal-fact-value">${escapeHtml(leadPayment.customerEmail)}</p>
            </div>
            <div>
              <span class="admin-payment-modal-fact-label">Payments</span>
              <p class="admin-payment-modal-fact-value">${escapeHtml(String(matchingPayments.length))}</p>
            </div>
            <div>
              <span class="admin-payment-modal-fact-label">Total Paid</span>
              <p class="admin-payment-modal-fact-value">$${escapeHtml(totalAmount.toFixed(2))}</p>
            </div>
          </div>
        </section>
        <section class="admin-payment-modal-panel">
          <h3 class="admin-payment-modal-panel-title">Payment List</h3>
          <div class="admin-payment-modal-items">
            ${matchingPayments
              .map(
                (payment) => `
                  <article class="admin-payment-modal-item">
                    <p class="admin-payment-title">${escapeHtml(payment.eventTitle)}</p>
                    <p class="admin-payment-copy">Received ${escapeHtml(payment.paidAt)}</p>
                    <p class="admin-payment-copy">Paid ${escapeHtml(payment.amount)} - ${escapeHtml(payment.status)}</p>
                  </article>
                `
              )
              .join("")}
          </div>
        </section>
      </div>
    `;

    adminPaymentModal.hidden = false;
    document.body.classList.add("auth-modal-open");
  };

  const renderAccounts = () => {
    if (!adminAccountsList) {
      return;
    }

    const searchTerm = normalizeSearchText(adminAccountSearch?.value || "");
    const filteredAccounts = readUserAccounts()
      .slice()
      .reverse()
      .filter((account) => {
        const searchableText = normalizeSearchText(
          [
            String(account?.name || "").trim(),
            String(account?.email || "").trim(),
          ].join(" ")
        );

        return !searchTerm || searchableText.includes(searchTerm);
      });

    adminAccountsList.innerHTML = filteredAccounts.length
      ? filteredAccounts
          .map((account) => {
            const accountName = String(account?.name || "").trim() || "Member";
            const accountEmail = String(account?.email || "").trim() || "No email";
            const createdAt = String(account?.createdAt || "").trim();
            const createdDate = createdAt
              ? new Date(createdAt).toLocaleDateString("en-NZ", {
                  year: "numeric",
                  month: "short",
                  day: "numeric",
                })
              : "Date unavailable";
            const badgeLabel = accountEmail.endsWith("@wordonthestreet.net") ? "Preview" : "Member";

            return `
              <article class="admin-account-row">
                <div class="admin-account-primary">
                  <h3 class="admin-account-name">${escapeHtml(accountName)}</h3>
                  <p class="admin-account-email">${escapeHtml(accountEmail)}</p>
                </div>
                <div class="admin-account-secondary">
                  <p class="admin-account-date">Created ${escapeHtml(createdDate)}</p>
                </div>
                <button class="admin-account-badge" type="button" data-account-preview="${escapeHtml(accountEmail)}">${escapeHtml(badgeLabel)}</button>
              </article>
            `;
          })
          .join("")
      : `<div class="admin-accounts-empty">No accounts match that search yet.</div>`;

    adminAccountsList.querySelectorAll("[data-account-preview]").forEach((button) => {
      button.addEventListener("click", () => {
        openAdminAccountModal(button.getAttribute("data-account-preview"));
      });
    });
  };

  const renderPayments = () => {
    if (!adminPaymentsList) {
      return;
    }

    const groupedPayments = Array.from(
      fakePayments.reduce((collection, payment) => {
        const emailKey = String(payment.customerEmail || "").trim().toLowerCase();

        if (!collection.has(emailKey)) {
          collection.set(emailKey, {
            customerName: payment.customerName,
            customerEmail: payment.customerEmail,
            count: 0,
            total: 0,
            latestPaidAt: payment.paidAt,
          });
        }

        const entry = collection.get(emailKey);
        const numericAmount = Number(String(payment.amount || "").replace(/[^0-9.]+/g, ""));
        entry.count += 1;
        entry.total += Number.isFinite(numericAmount) ? numericAmount : 0;
        entry.latestPaidAt = payment.paidAt;
        return collection;
      }, new Map()).values()
    );

    adminPaymentsList.innerHTML = groupedPayments
      .map((paymentGroup) => `
        <article class="admin-payment-row">
          <div>
            <p class="admin-payment-title">${escapeHtml(paymentGroup.customerName)}</p>
            <p class="admin-payment-copy">${escapeHtml(paymentGroup.customerEmail)}</p>
          </div>
          <div>
            <p class="admin-payment-count">${escapeHtml(String(paymentGroup.count))} Payments</p>
            <p class="admin-payment-copy">Latest ${escapeHtml(paymentGroup.latestPaidAt)}</p>
          </div>
          <p class="admin-payment-amount">$${escapeHtml(paymentGroup.total.toFixed(2))}</p>
          <button class="admin-payment-preview" type="button" data-payment-preview="${escapeHtml(paymentGroup.customerEmail)}">Preview</button>
        </article>
      `)
      .join("");

    adminPaymentsList.querySelectorAll("[data-payment-preview]").forEach((button) => {
      button.addEventListener("click", () => {
        openAdminPaymentModal(button.getAttribute("data-payment-preview"));
      });
    });
  };

  const setActiveAdminTab = (tabName) => {
    const normalizedTab = String(tabName || "accounts").trim().toLowerCase();

    adminMenuItems.forEach((item) => {
      item.classList.toggle(
        "is-active",
        String(item.getAttribute("data-admin-tab") || "").trim().toLowerCase() === normalizedTab
      );
    });

    adminTabPanels.forEach((panel) => {
      const isActive =
        String(panel.getAttribute("data-admin-panel") || "").trim().toLowerCase() === normalizedTab;
      panel.hidden = !isActive;
      panel.classList.toggle("is-active", isActive);
    });
  };

  adminAccountSearch?.addEventListener("input", renderAccounts);
  renderAccounts();
  renderPayments();
  setActiveAdminTab("accounts");

  adminMenuItems.forEach((item) => {
    item.addEventListener("click", (event) => {
      event.preventDefault();
      setActiveAdminTab(item.getAttribute("data-admin-tab"));
    });
  });

  adminAccountModal?.addEventListener("click", (event) => {
    if (
      event.target.closest("[data-admin-account-close='true']") ||
      !event.target.closest(".admin-account-modal-dialog")
    ) {
      closeAdminAccountModal();
    }
  });

  adminPaymentModal?.addEventListener("click", (event) => {
    if (
      event.target.closest("[data-admin-payment-close='true']") ||
      !event.target.closest(".admin-payment-modal-dialog")
    ) {
      closeAdminPaymentModal();
    }
  });

  adminConfirmModal?.addEventListener("click", (event) => {
    if (
      event.target.closest("[data-admin-confirm-close='true']") ||
      !event.target.closest(".admin-confirm-modal-dialog")
    ) {
      closeAdminConfirmModal();
    }
  });

  adminConfirmInput?.addEventListener("input", () => {
    if (!adminConfirmDeleteButton) {
      return;
    }

    adminConfirmDeleteButton.disabled =
      String(adminConfirmInput.value || "").trim().toUpperCase() !== "DELETE";
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && adminAccountModal && !adminAccountModal.hidden) {
      closeAdminAccountModal();
    }

    if (event.key === "Escape" && adminPaymentModal && !adminPaymentModal.hidden) {
      closeAdminPaymentModal();
    }

    if (event.key === "Escape" && adminConfirmModal && !adminConfirmModal.hidden) {
      closeAdminConfirmModal();
    }
  });

  adminConfirmDeleteButton?.addEventListener("click", () => {
    if (!pendingDeleteTarget) {
      closeAdminConfirmModal();
      return;
    }

    const deleteTarget = { ...pendingDeleteTarget };

    if (deleteTarget.kind === "event") {
      const targetEventId = String(deleteTarget.eventId || "").trim();
      const nextEvents = readPostedEvents().filter(
        (eventItem) => String(eventItem?.id || "").trim() !== targetEventId
      );
      writePostedEvents(nextEvents);
    } else {
      const targetEmail = String(deleteTarget.email || "").trim().toLowerCase();
      const nextAccounts = readUserAccounts().filter(
        (account) => String(account.email || "").trim().toLowerCase() !== targetEmail
      );

      writeUserAccounts(nextAccounts);

      if (
        adminAccountModal &&
        !adminAccountModal.hidden &&
        adminAccountModalContent?.textContent?.toLowerCase().includes(targetEmail)
      ) {
        closeAdminAccountModal();
      }
    }

    closeAdminConfirmModal();
    renderAccounts();

    if (deleteTarget.kind === "event" && deleteTarget.accountEmail) {
      openAdminAccountModal(deleteTarget.accountEmail);
    }
  });

  adminLogoutButton?.addEventListener("click", () => {
    clearAdminSession();
    window.location.href = "admin-login.html";
  });
};

const initializeMemberDashboardPage = () => {
  const memberDashboard = document.querySelector(".member-dashboard");
  const memberNameInput = document.querySelector(".member-dashboard-name-input");
  const memberEmailInput = document.querySelector(".member-dashboard-email-input");
  const memberPasswordInput = document.querySelector(".member-dashboard-password-input");
  const memberNameEditButton = document.querySelector(".member-dashboard-edit-btn");
  const memberPasswordEditButton = document.querySelector(".member-dashboard-password-edit-btn");
  const memberTabButtons = document.querySelectorAll("[data-member-tab]");
  const memberTabPanels = document.querySelectorAll("[data-member-panel]");
  const memberEventsList = document.querySelector(".member-dashboard-events-list");
  const memberEventEditModal = document.querySelector(".member-event-edit-modal");
  const memberEventEditForm = document.querySelector(".member-event-edit-form");
  const memberEventEditError = document.querySelector(".member-event-edit-error");
  const memberEventEditUploadTrigger = document.querySelector(".member-event-edit-upload");
  const memberEventEditUploadCopy = document.querySelector(".member-event-edit-upload-copy");
  const memberEventEditImageInput = document.querySelector(".member-event-edit-image-input");
  const memberEventEditTicketButton = document.querySelector(".member-event-edit-ticket-btn");
  const memberEventEditTicketCopy = document.querySelector(".member-event-edit-ticket-copy");
  const memberEventEditTicketList = document.querySelector(".member-event-edit-ticket-list");
  const memberEventEditStartDateInput = memberEventEditForm?.querySelector('input[name="start-date"]');
  const memberEventEditEndDateInput = memberEventEditForm?.querySelector('input[name="end-date"]');
  const memberEventEditDateInputs = memberEventEditForm?.querySelectorAll(".post-event-date-native") || [];
  const memberProfilePreview = document.querySelector(".member-dashboard-profile-preview");
  const memberProfileImage = document.querySelector(".member-dashboard-profile-image");
  const memberProfileFallback = document.querySelector(".member-dashboard-profile-fallback");
  const memberProfileInput = document.querySelector(".member-dashboard-profile-input");
  const memberProfileUploadButton = document.querySelector(".member-dashboard-upload-btn");
  const memberProfileRemoveButton = document.querySelector(".member-dashboard-remove-btn");
  const profileImageModal = document.querySelector(".profile-image-modal");
  const profileImageModalPreview = document.querySelector(".profile-image-modal-preview");
  const profileImageModalImage = document.querySelector(".profile-image-modal-image");
  const profileImageModalSaveButton = document.querySelector(".profile-image-modal-save");
  const memberForm = document.querySelector(".member-dashboard-form");
  const memberError = document.querySelector(".member-dashboard-error");
  const dashboardLogoutButton = document.querySelector(".member-dashboard-logout-btn");

  if (!memberDashboard) {
    return;
  }

  const activeUserSession = readUserSession();
  let selectedProfileImage = String(activeUserSession?.profileImage || "");
  let profileEditorState = null;
  let profileDragState = null;
  let pendingProfileImage = null;
  let editingEventId = "";
  let editingEventImageData = "";
  let memberEventTicketEntries = [];

  if (!activeUserSession) {
    window.location.href = "index.html";
    return;
  }

  const setDashboardError = (message = "") => {
    if (!memberError) {
      return;
    }

    memberError.textContent = message;
    memberError.hidden = !message;
  };

  const getProfileFallbackText = () => {
    const source = String(memberNameInput?.value || activeUserSession.name || activeUserSession.email || "")
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part.charAt(0))
      .join("");

    return source || "M";
  };

  const clampProfileOffsets = (editorState) => {
    if (!editorState) {
      return;
    }

    const maxOffsetX = Math.max(0, (editorState.scaledWidth - editorState.previewSize) / 2);
    const maxOffsetY = Math.max(0, (editorState.scaledHeight - editorState.previewSize) / 2);

    editorState.offsetX = Math.min(maxOffsetX, Math.max(-maxOffsetX, editorState.offsetX));
    editorState.offsetY = Math.min(maxOffsetY, Math.max(-maxOffsetY, editorState.offsetY));
  };

  const syncProfileEditorMetrics = (editorState) => {
    if (!editorState) {
      return;
    }

    editorState.scaledWidth = editorState.baseWidth;
    editorState.scaledHeight = editorState.baseHeight;
    clampProfileOffsets(editorState);
  };

  const applyProfileImageTransform = (imageElement, editorState) => {
    if (!imageElement) {
      return;
    }

    if (!editorState) {
      imageElement.style.width = "100%";
      imageElement.style.height = "100%";
      imageElement.style.transform = "translate(-50%, -50%)";
      imageElement.style.objectFit = "cover";
      return;
    }

    imageElement.style.objectFit = "fill";
    imageElement.style.width = `${editorState.scaledWidth}px`;
    imageElement.style.height = `${editorState.scaledHeight}px`;
    imageElement.style.transform = `translate(calc(-50% + ${editorState.offsetX}px), calc(-50% + ${editorState.offsetY}px))`;
  };

  const updateDashboardProfilePreview = () => {
    applyProfileImageTransform(memberProfileImage, null);
  };

  const updateProfileModalPreview = () => {
    if (!profileImageModalPreview) {
      return;
    }

    profileImageModalPreview.classList.toggle("is-dragging", Boolean(profileDragState));
    applyProfileImageTransform(profileImageModalImage, profileEditorState);
  };

  const renderProfileImageToDataUrl = () => {
    if (!profileEditorState) {
      return selectedProfileImage;
    }

    const canvasSize = 640;
    const canvas = document.createElement("canvas");
    canvas.width = canvasSize;
    canvas.height = canvasSize;

    const context = canvas.getContext("2d");

    if (!context) {
      throw new Error("Unable to prepare profile image.");
    }

    const scale = canvasSize / profileEditorState.previewSize;
    const drawWidth = profileEditorState.scaledWidth * scale;
    const drawHeight = profileEditorState.scaledHeight * scale;
    const drawX = (canvasSize - drawWidth) / 2 + profileEditorState.offsetX * scale;
    const drawY = (canvasSize - drawHeight) / 2 + profileEditorState.offsetY * scale;

    context.drawImage(profileEditorState.image, drawX, drawY, drawWidth, drawHeight);
    return canvas.toDataURL("image/webp", 0.82);
  };

  const beginProfileImageAdjustment = (image, sourceDataUrl) => {
    const previewSize = profileImageModalPreview?.clientWidth || 96;
    const baseScale = Math.max(previewSize / image.naturalWidth, previewSize / image.naturalHeight);

    profileEditorState = {
      image,
      sourceDataUrl,
      previewSize,
      baseWidth: image.naturalWidth * baseScale,
      baseHeight: image.naturalHeight * baseScale,
      offsetX: 0,
      offsetY: 0,
      scaledWidth: image.naturalWidth * baseScale,
      scaledHeight: image.naturalHeight * baseScale,
    };

    syncProfileEditorMetrics(profileEditorState);
    profileDragState = null;

    if (profileImageModal && profileImageModalImage) {
      profileImageModal.hidden = false;
      profileImageModalImage.src = sourceDataUrl;
      profileImageModalImage.alt = `${String(memberNameInput?.value || activeUserSession.name || "Member").trim() || "Member"} profile picture`;
    }

    updateProfileModalPreview();
  };

  const closeProfileImageModal = () => {
    if (profileImageModal) {
      profileImageModal.hidden = true;
    }

    if (profileImageModalPreview) {
      profileImageModalPreview.classList.remove("is-dragging");
    }

    profileDragState = null;
  };

  const renderProfileImage = () => {
    if (memberProfileFallback) {
      memberProfileFallback.textContent = getProfileFallbackText();
    }

    if (!memberProfilePreview || !memberProfileImage) {
      return;
    }

    const hasProfileImage = Boolean(selectedProfileImage);
    memberProfilePreview.classList.toggle("has-image", hasProfileImage);
    memberProfileImage.src = hasProfileImage
      ? profileEditorState?.sourceDataUrl || selectedProfileImage
      : "";
    memberProfileImage.alt = hasProfileImage
      ? `${String(memberNameInput?.value || activeUserSession.name || "Member").trim() || "Member"} profile picture`
      : "";

    if (memberProfileRemoveButton) {
      memberProfileRemoveButton.disabled = !hasProfileImage;
    }

    updateDashboardProfilePreview();
  };

  const setMemberEventEditError = (message = "") => {
    if (!memberEventEditError) {
      return;
    }

    memberEventEditError.textContent = message;
    memberEventEditError.hidden = !message;
  };

  const syncMemberEventEditDateDisplays = () => {
    memberEventEditDateInputs.forEach((input) => {
      const dateFieldWrap = input.closest(".post-event-date-input-wrap");
      const displayInput = dateFieldWrap?.querySelector(".post-event-date-display");

      if (!displayInput) {
        return;
      }

      if (!input.value) {
        displayInput.value = "";
        return;
      }

      const [year, month, day] = String(input.value).split("-");
      displayInput.value = `${day}/${month}/${year}`;
      displayInput.classList.remove("is-invalid");
    });
  };

  const syncMemberEventEditDateRange = () => {
    if (!memberEventEditStartDateInput || !memberEventEditEndDateInput) {
      return;
    }

    const startDateValue = String(memberEventEditStartDateInput.value || "").trim();
    memberEventEditEndDateInput.min = startDateValue;

    if (!startDateValue) {
      return;
    }

    if (
      !memberEventEditEndDateInput.value ||
      memberEventEditEndDateInput.value < startDateValue
    ) {
      memberEventEditEndDateInput.value = startDateValue;
      syncMemberEventEditDateDisplays();
    }
  };

  const updateMemberEventEditUploadCopy = () => {
    if (!memberEventEditUploadCopy) {
      return;
    }

    memberEventEditUploadCopy.textContent = editingEventImageData
      ? "Flyer ready"
      : "Click to upload flyer";
  };

  const formatTicketPrice = (value) => {
    const rawValue = String(value || "").trim();

    if (!rawValue) {
      return "$0";
    }

    const normalizedValue = Number(rawValue);
    return Number.isFinite(normalizedValue)
      ? `$${normalizedValue.toFixed(2)}`
      : `$${rawValue}`;
  };

  const renderMemberEventTicketEntries = () => {
    if (!memberEventEditTicketList || !memberEventEditTicketCopy) {
      return;
    }

    memberEventEditTicketCopy.hidden = memberEventTicketEntries.length > 0;
    memberEventEditTicketList.hidden = memberEventTicketEntries.length === 0;

    if (!memberEventTicketEntries.length) {
      memberEventEditTicketList.innerHTML = "";
      return;
    }

    memberEventEditTicketList.innerHTML = memberEventTicketEntries
      .map((ticket) => {
        if (ticket.isEditing) {
          return `
            <div class="post-event-ticket-row" data-member-event-ticket-id="${escapeHtml(ticket.id)}">
              <label class="post-event-ticket-field">
                <span class="post-event-ticket-field-label">Ticket Type</span>
                <input class="post-event-input post-event-ticket-input" type="text" data-member-event-ticket-type-input="${escapeHtml(ticket.id)}" value="${escapeHtml(ticket.type)}" placeholder="E.G. Battle Registration">
              </label>
              <label class="post-event-ticket-field">
                <span class="post-event-ticket-field-label">Price</span>
                <input class="post-event-input post-event-ticket-input" type="number" min="0" step="0.01" data-member-event-ticket-price-input="${escapeHtml(ticket.id)}" value="${escapeHtml(ticket.price)}" placeholder="0.00">
              </label>
              <button class="post-event-ticket-done" type="button" data-member-event-ticket-done="${escapeHtml(ticket.id)}">Done</button>
            </div>
          `;
        }

        return `
          <div class="post-event-ticket-row" data-member-event-ticket-id="${escapeHtml(ticket.id)}">
            <div class="post-event-ticket-summary">
              <p class="post-event-ticket-name">${escapeHtml(ticket.type)}</p>
              <p class="post-event-ticket-price">${escapeHtml(formatTicketPrice(ticket.price))}</p>
            </div>
          </div>
        `;
      })
      .join("");
  };

  const addMemberEventTicketEntry = () => {
    const ticketId = `member-ticket-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    memberEventTicketEntries.push({
      id: ticketId,
      type: "",
      price: "",
      isEditing: true,
    });
    renderMemberEventTicketEntries();
    memberEventEditTicketList?.querySelector(`[data-member-event-ticket-type-input="${ticketId}"]`)?.focus();
  };

  const saveMemberEventTicketEntry = (ticketId) => {
    const normalizedTicketId = String(ticketId || "").trim();
    const ticketIndex = memberEventTicketEntries.findIndex(
      (ticket) => String(ticket.id || "").trim() === normalizedTicketId
    );

    if (ticketIndex === -1) {
      return;
    }

    const typeInput = memberEventEditTicketList?.querySelector(
      `[data-member-event-ticket-type-input="${normalizedTicketId}"]`
    );
    const priceInput = memberEventEditTicketList?.querySelector(
      `[data-member-event-ticket-price-input="${normalizedTicketId}"]`
    );
    const nextType = String(typeInput?.value || "").trim();
    const nextPrice = String(priceInput?.value || "").trim();

    if (!nextType || !nextPrice) {
      setMemberEventEditError("Please enter a ticket type and price before saving the ticket.");
      return;
    }

    memberEventTicketEntries[ticketIndex] = {
      ...memberEventTicketEntries[ticketIndex],
      type: nextType,
      price: nextPrice,
      isEditing: false,
    };

    setMemberEventEditError("");
    renderMemberEventTicketEntries();
  };

  const closeMemberEventEditModal = () => {
    editingEventId = "";
    editingEventImageData = "";
    memberEventTicketEntries = [];
    memberEventEditModal.hidden = true;
    memberEventEditForm?.reset();
    if (memberEventEditImageInput) {
      memberEventEditImageInput.value = "";
    }
    updateMemberEventEditUploadCopy();
    renderMemberEventTicketEntries();
    syncMemberEventEditDateDisplays();
    setMemberEventEditError("");
  };

  const openMemberEventEditModal = (eventId) => {
    const normalizedEventId = String(eventId || "").trim();
    const eventItem = readPostedEvents().find(
      (storedEvent) => String(storedEvent?.id || "").trim() === normalizedEventId
    );

    if (!eventItem || !memberEventEditForm || !memberEventEditModal) {
      return;
    }

    editingEventId = normalizedEventId;
    editingEventImageData = String(eventItem.image || "").trim();

    const setValue = (selector, value) => {
      const field = memberEventEditForm.querySelector(selector);

      if (field) {
        field.value = String(value || "");
      }
    };

    setValue('input[name="event-title"]', getEventTitle(eventItem));
    setValue('select[name="type-category"]', getEventType(eventItem));
    setValue('select[name="style-category"]', String(eventItem.style || "Any").trim() || "Any");
    setValue('input[name="start-date"]', String(eventItem.startDate || "").trim());
    setValue('input[name="end-date"]', String(eventItem.endDate || eventItem.startDate || "").trim());
    setValue('input[name="venue-city"]', String(eventItem.venueCity || "").trim());
    setValue('input[name="full-address"]', String(eventItem.fullAddress || "").trim());
    setValue('input[name="organizer-name"]', String(eventItem.organizerName || "").trim());
    setValue('textarea[name="description"]', String(eventItem.description || "").trim());
    memberEventTicketEntries = Array.isArray(eventItem.tickets)
      ? eventItem.tickets.map((ticket, index) => ({
          id: String(ticket?.id || `member-ticket-${index}`),
          type: String(ticket?.type || "").trim(),
          price: String(ticket?.price || "").trim(),
          isEditing: false,
        }))
      : [];

    if (memberEventEditImageInput) {
      memberEventEditImageInput.value = "";
    }

    updateMemberEventEditUploadCopy();
    renderMemberEventTicketEntries();
    syncMemberEventEditDateRange();
    syncMemberEventEditDateDisplays();
    setMemberEventEditError("");
    memberEventEditModal.hidden = false;
    memberEventEditForm.querySelector('input[name="event-title"]')?.focus();
  };

  const renderMemberEventsList = () => {
    if (!memberEventsList) {
      return;
    }

    const currentEmail = String(activeUserSession.email || "").trim().toLowerCase();
    const memberEvents = readPostedEvents()
      .filter(
        (eventItem) =>
          String(eventItem?.createdByEmail || "").trim().toLowerCase() === currentEmail
      )
      .sort(
        (firstEvent, secondEvent) =>
          getEventCreatedTimestamp(secondEvent) - getEventCreatedTimestamp(firstEvent)
      );

    if (!memberEvents.length) {
      memberEventsList.innerHTML = `
        <div class="member-dashboard-events-empty">
          <h2 class="member-dashboard-events-empty-title">No Events Yet</h2>
          <p class="member-dashboard-events-empty-copy">Post your first event and it will appear here in your dashboard list.</p>
        </div>
      `;
      return;
    }

    memberEventsList.innerHTML = memberEvents
      .map((eventItem) => {
        const dateRange = formatFullEventDateRange(eventItem);
        const location = getEventLocation(eventItem);
        const type = getEventType(eventItem);
        const title = getEventTitle(eventItem);

        return `
          <article class="member-dashboard-event-item">
            <div class="member-dashboard-event-top">
              <h2 class="member-dashboard-event-title">${escapeHtml(title)}</h2>
              <span class="member-dashboard-event-type">${escapeHtml(type)}</span>
            </div>
            <p class="member-dashboard-event-meta">
              <span>
                <i class="fa-regular fa-calendar" aria-hidden="true"></i>
                <span>${escapeHtml(dateRange)}</span>
              </span>
              <span>
                <i class="fa-solid fa-location-dot" aria-hidden="true"></i>
                <span>${escapeHtml(location)}</span>
              </span>
            </p>
            <div class="member-dashboard-event-actions">
              <button class="member-dashboard-event-edit-btn" type="button" data-member-event-edit="${escapeHtml(String(eventItem.id || ""))}">Edit</button>
            </div>
          </article>
        `;
      })
      .join("");
  };

  const switchMemberDashboardTab = (tabName = "details") => {
    memberTabButtons.forEach((button) => {
      button.classList.toggle(
        "is-active",
        String(button.getAttribute("data-member-tab") || "").trim() === tabName
      );
    });

    memberTabPanels.forEach((panel) => {
      const panelName = String(panel.getAttribute("data-member-panel") || "").trim();
      panel.hidden = panelName !== tabName;
    });
  };

  const saveMemberDetails = ({ savePassword = false } = {}) => {
    setDashboardError("");

    const nextName = String(memberNameInput?.value || "").trim();
    const nextEmail = String(memberEmailInput?.value || "").trim().toLowerCase();
    const nextPassword = String(memberPasswordInput?.value || "");

    if (!nextName || !nextEmail) {
      setDashboardError("Please complete your name and email before saving.");
      return false;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(nextEmail)) {
      setDashboardError("Please enter a valid email address.");
      return false;
    }

    if (savePassword && nextPassword.length < 8) {
      setDashboardError("Choose a password with at least 8 characters.");
      return false;
    }

    const allAccounts = readUserAccounts();
    const currentEmail = String(activeUserSession.email || "").trim().toLowerCase();
    const accountIndex = allAccounts.findIndex(
      (account) => String(account.email || "").trim().toLowerCase() === currentEmail
    );

    if (accountIndex === -1) {
      setDashboardError("We couldn't find your account details to update them.");
      return false;
    }

    const emailTaken = allAccounts.some(
      (account, index) =>
        index !== accountIndex &&
        String(account.email || "").trim().toLowerCase() === nextEmail
    );

    if (emailTaken) {
      setDashboardError("That email is already being used by another account.");
      return false;
    }

    const updatedAccount = {
      ...allAccounts[accountIndex],
      name: nextName,
      email: nextEmail,
      profileImage: selectedProfileImage,
      password: savePassword ? nextPassword : String(allAccounts[accountIndex]?.password || ""),
    };

    allAccounts[accountIndex] = updatedAccount;

    const updatedPostedEvents = readPostedEvents().map((eventItem) => {
      if (
        String(eventItem?.createdByEmail || "").trim().toLowerCase() !== currentEmail
      ) {
        return eventItem;
      }

      return {
        ...eventItem,
        createdByEmail: nextEmail,
        createdByName: nextName,
        createdByProfileImage: selectedProfileImage,
      };
    });

    try {
      writeUserAccounts(allAccounts);
      writePostedEvents(updatedPostedEvents);
      writeUserSession(updatedAccount);
    } catch (error) {
      setDashboardError(
        "That photo is a little too large to save right now. Try a smaller image and save again."
      );
      return false;
    }

    activeUserSession.name = nextName;
    activeUserSession.email = nextEmail;
    activeUserSession.profileImage = selectedProfileImage;
    syncProfileButtons();
    renderMemberEventsList();

    if (memberNameInput) {
      memberNameInput.readOnly = true;
    }

    if (memberEmailInput) {
      memberEmailInput.readOnly = true;
    }

    if (savePassword && memberPasswordInput) {
      memberPasswordInput.readOnly = true;
      memberPasswordInput.value = "";
    }

    syncMemberNameEditState();
    syncMemberPasswordEditState();
    renderProfileImage();
    return true;
  };

  if (memberNameInput) {
    memberNameInput.value =
      activeUserSession.name || activeUserSession.email.split("@")[0] || "Member";
    memberNameInput.readOnly = true;
  }

  const syncMemberNameEditState = () => {
    if (!memberNameInput || !memberNameEditButton) {
      return;
    }

    memberNameEditButton.textContent = memberNameInput.readOnly ? "Edit" : "Done";
  };

  const syncMemberPasswordEditState = () => {
    if (!memberPasswordInput || !memberPasswordEditButton) {
      return;
    }

    memberPasswordEditButton.textContent = memberPasswordInput.readOnly ? "Edit" : "Done";
  };

  const closeMemberPasswordEditor = () => {
    if (!memberPasswordInput) {
      return;
    }

    memberPasswordInput.readOnly = true;
    memberPasswordInput.value = "";
    syncMemberPasswordEditState();
    memberPasswordInput.blur();
    setDashboardError("");
  };

  if (memberEmailInput) {
    memberEmailInput.value = activeUserSession.email;
    memberEmailInput.readOnly = true;
  }

  if (memberPasswordInput) {
    memberPasswordInput.value = "";
    memberPasswordInput.readOnly = true;
  }

  syncMemberNameEditState();
  syncMemberPasswordEditState();
  renderProfileImage();
  renderMemberEventsList();
  switchMemberDashboardTab("details");

  memberEventEditDateInputs.forEach((input) => {
    const dateFieldWrap = input.closest(".post-event-date-input-wrap");
    const displayInput = dateFieldWrap?.querySelector(".post-event-date-display");

    const openDatePicker = () => {
      if (typeof input.showPicker === "function") {
        input.showPicker();
      }
    };

    input.addEventListener("change", syncMemberEventEditDateDisplays);
    input.addEventListener("focus", openDatePicker);
    input.addEventListener("click", openDatePicker);
    displayInput?.addEventListener("click", openDatePicker);
    displayInput?.addEventListener("focus", openDatePicker);
  });

  memberEventEditStartDateInput?.addEventListener("change", syncMemberEventEditDateRange);
  memberEventEditStartDateInput?.addEventListener("input", syncMemberEventEditDateRange);
  memberEventEditEndDateInput?.addEventListener("focus", syncMemberEventEditDateRange);
  memberEventEditEndDateInput?.addEventListener("click", syncMemberEventEditDateRange);

  memberEventEditUploadTrigger?.addEventListener("click", () => {
    memberEventEditImageInput?.click();
  });

  memberEventEditTicketButton?.addEventListener("click", addMemberEventTicketEntry);

  memberEventEditUploadTrigger?.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      memberEventEditImageInput?.click();
    }
  });

  memberEventEditTicketList?.addEventListener("click", (event) => {
    const doneButton = event.target.closest("[data-member-event-ticket-done]");

    if (!doneButton) {
      return;
    }

    saveMemberEventTicketEntry(doneButton.getAttribute("data-member-event-ticket-done"));
  });

  memberEventEditImageInput?.addEventListener("change", async () => {
    const [selectedFile] = memberEventEditImageInput.files || [];

    if (!selectedFile) {
      updateMemberEventEditUploadCopy();
      return;
    }

    setMemberEventEditError("");

    try {
      editingEventImageData = await optimizeImageForStorage(selectedFile);
      updateMemberEventEditUploadCopy();
    } catch (error) {
      setMemberEventEditError("We couldn't process that image. Please try another file.");
    }
  });

  memberEventsList?.addEventListener("click", (event) => {
    const editButton = event.target.closest("[data-member-event-edit]");

    if (!editButton) {
      return;
    }

    openMemberEventEditModal(editButton.getAttribute("data-member-event-edit"));
  });

  document.querySelectorAll("[data-member-event-edit-close]").forEach((closeTrigger) => {
    closeTrigger.addEventListener("click", () => {
      closeMemberEventEditModal();
    });
  });

  memberEventEditForm?.addEventListener("submit", (event) => {
    event.preventDefault();

    const eventTitle = String(
      memberEventEditForm.querySelector('input[name="event-title"]')?.value || ""
    ).trim();
    const type = String(
      memberEventEditForm.querySelector('select[name="type-category"]')?.value || "Event"
    ).trim();
    const style = String(
      memberEventEditForm.querySelector('select[name="style-category"]')?.value || "Any"
    ).trim();
    const startDate = String(
      memberEventEditForm.querySelector('input[name="start-date"]')?.value || ""
    ).trim();
    const endDate = String(
      memberEventEditForm.querySelector('input[name="end-date"]')?.value || ""
    ).trim();
    const venueCity = String(
      memberEventEditForm.querySelector('input[name="venue-city"]')?.value || ""
    ).trim();
    const fullAddress = String(
      memberEventEditForm.querySelector('input[name="full-address"]')?.value || ""
    ).trim();
    const organizerName = String(
      memberEventEditForm.querySelector('input[name="organizer-name"]')?.value || ""
    ).trim();
    const description = String(
      memberEventEditForm.querySelector('textarea[name="description"]')?.value || ""
    ).trim();

    const missingLabels = [];

    if (!eventTitle) {
      missingLabels.push("Event Title");
    }
    if (!type) {
      missingLabels.push("Type");
    }
    if (!style) {
      missingLabels.push("Style");
    }
    if (!startDate) {
      missingLabels.push("Start Date");
    }
    if (!endDate) {
      missingLabels.push("End Date");
    }
    if (!venueCity) {
      missingLabels.push("City");
    }
    if (!fullAddress) {
      missingLabels.push("Full Address");
    }
    if (!organizerName) {
      missingLabels.push("Organizer Name");
    }
    if (!description) {
      missingLabels.push("Description");
    }

    if (missingLabels.length) {
      setMemberEventEditError(`Please fill in: ${missingLabels.join(", ")}.`);
      return;
    }

    const nextEvents = readPostedEvents().map((eventItem) => {
      if (String(eventItem?.id || "").trim() !== editingEventId) {
        return eventItem;
      }

      return {
        ...eventItem,
        title: eventTitle,
        type,
        style,
        startDate,
        endDate,
        venueCity,
        fullAddress,
        organizerName,
        description,
        tickets: memberEventTicketEntries
          .filter((ticket) => !ticket.isEditing)
          .map((ticket) => ({
            id: String(ticket.id || "").trim(),
            type: String(ticket.type || "").trim(),
            price: String(ticket.price || "").trim(),
          })),
        image: editingEventImageData || String(eventItem.image || "").trim() || defaultEventImage,
      };
    });

    try {
      writePostedEvents(nextEvents);
      renderMemberEventsList();
      closeMemberEventEditModal();
    } catch (error) {
      setMemberEventEditError(
        "We couldn't save that event right now. Try a smaller image or update fewer fields."
      );
    }
  });

  memberTabButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const tabName = String(button.getAttribute("data-member-tab") || "").trim();

      if (!tabName) {
        return;
      }

      switchMemberDashboardTab(tabName);
    });
  });

  dashboardLogoutButton?.addEventListener("click", () => {
    clearUserSession();
    syncProfileButtons();
    window.location.href = "index.html";
  });

  memberNameEditButton?.addEventListener("mousedown", (event) => {
    event.preventDefault();
  });

  memberPasswordEditButton?.addEventListener("mousedown", (event) => {
    event.preventDefault();
  });

  memberNameEditButton?.addEventListener("click", () => {
    if (!memberNameInput) {
      return;
    }

    const isEditingName = !memberNameInput.readOnly;
    if (!isEditingName) {
      memberNameInput.readOnly = false;
      syncMemberNameEditState();
      memberNameInput.focus();
      memberNameInput.select();
      return;
    }

    saveMemberDetails();
    memberNameInput.blur();
  });

  memberNameInput?.addEventListener("input", () => {
    renderProfileImage();
  });

  memberNameInput?.addEventListener("keydown", (event) => {
    if (event.key !== "Enter" || memberNameInput.readOnly) {
      return;
    }

    event.preventDefault();
    saveMemberDetails();
    memberNameInput.blur();
  });

  memberPasswordEditButton?.addEventListener("click", () => {
    if (!memberPasswordInput) {
      return;
    }

    const isEditingPassword = !memberPasswordInput.readOnly;

    if (!isEditingPassword) {
      memberPasswordInput.readOnly = false;
      memberPasswordInput.value = "";
      syncMemberPasswordEditState();
      memberPasswordInput.focus();
      return;
    }

    closeMemberPasswordEditor();
  });

  memberPasswordInput?.addEventListener("keydown", (event) => {
    if (event.key !== "Enter" || memberPasswordInput.readOnly) {
      return;
    }

    event.preventDefault();

    if (saveMemberDetails({ savePassword: true })) {
      memberPasswordInput.blur();
    }
  });

  memberProfileUploadButton?.addEventListener("click", () => {
    memberProfileInput?.click();
  });

  memberProfileInput?.addEventListener("change", async () => {
    const [selectedFile] = memberProfileInput.files || [];

    if (!selectedFile) {
      return;
    }

    setDashboardError("");

    try {
      const sourceDataUrl = await optimizeImageForStorage(selectedFile, {
        maxWidth: 1200,
        quality: 0.9,
      });
      const profileEditorImage = await new Promise((resolve, reject) => {
        const nextImage = new Image();
        nextImage.onload = () => resolve(nextImage);
        nextImage.onerror = () => reject(new Error("Unable to read image."));
        nextImage.src = sourceDataUrl;
      });

      pendingProfileImage = sourceDataUrl;
      beginProfileImageAdjustment(profileEditorImage, sourceDataUrl);
    } catch (error) {
      pendingProfileImage = null;
      profileEditorState = null;
      closeProfileImageModal();
      renderProfileImage();
      setDashboardError("We couldn't process that photo. Please try a PNG, JPG, GIF, or WebP image.");
    } finally {
      memberProfileInput.value = "";
    }
  });

  profileImageModal?.addEventListener("click", (event) => {
    const closeTrigger = event.target.closest("[data-profile-image-close='true']");
    const clickedInsideDialog = event.target.closest(".profile-image-modal-dialog");

    if (closeTrigger || !clickedInsideDialog) {
      pendingProfileImage = null;
      profileEditorState = null;
      closeProfileImageModal();
    }
  });

  profileImageModalPreview?.addEventListener("pointerdown", (event) => {
    if (!profileEditorState) {
      return;
    }

    event.preventDefault();
    profileDragState = {
      startX: event.clientX,
      startY: event.clientY,
      offsetX: profileEditorState.offsetX,
      offsetY: profileEditorState.offsetY,
    };

    profileImageModalPreview.classList.add("is-dragging");
    profileImageModalPreview.setPointerCapture?.(event.pointerId);
  });

  profileImageModalPreview?.addEventListener("pointermove", (event) => {
    if (!profileEditorState || !profileDragState) {
      return;
    }

    profileEditorState.offsetX =
      profileDragState.offsetX + (event.clientX - profileDragState.startX);
    profileEditorState.offsetY =
      profileDragState.offsetY + (event.clientY - profileDragState.startY);
    clampProfileOffsets(profileEditorState);
    updateProfileModalPreview();
  });

  const finishProfileDrag = (event) => {
    if (!profileDragState || !profileImageModalPreview) {
      return;
    }

    profileDragState = null;
    profileImageModalPreview.classList.remove("is-dragging");

    if (typeof event?.pointerId === "number") {
      profileImageModalPreview.releasePointerCapture?.(event.pointerId);
    }
  };

  profileImageModalPreview?.addEventListener("pointerup", finishProfileDrag);
  profileImageModalPreview?.addEventListener("pointercancel", finishProfileDrag);
  profileImageModalPreview?.addEventListener("pointerleave", finishProfileDrag);

  profileImageModalSaveButton?.addEventListener("click", () => {
    if (!profileEditorState || !pendingProfileImage) {
      closeProfileImageModal();
      return;
    }

    try {
      selectedProfileImage = renderProfileImageToDataUrl();
      pendingProfileImage = null;
      profileEditorState = null;
      closeProfileImageModal();
      renderProfileImage();
      setDashboardError("");
      saveMemberDetails();
    } catch (error) {
      setDashboardError("We couldn't save that profile crop. Please try uploading the image again.");
    }
  });

  memberProfileRemoveButton?.addEventListener("click", () => {
    selectedProfileImage = "";
    profileEditorState = null;
    profileDragState = null;
    pendingProfileImage = null;
    closeProfileImageModal();
    renderProfileImage();
    setDashboardError("");
    saveMemberDetails();
  });

  memberForm?.addEventListener("submit", (event) => {
    event.preventDefault();
    saveMemberDetails();
  });
};

const initializeCalendarPage = () => {
  const calendarGrid = document.querySelector(".calendar-main-grid");
  const calendarMonthLabel = document.querySelector(".calendar-month-label");
  const previousMonthButton = document.querySelector(".calendar-month-prev");
  const nextMonthButton = document.querySelector(".calendar-month-next");
  const detailTitle = document.querySelector(".calendar-detail-title");
  const eventCount = document.querySelector(".calendar-event-count");
  const detailPanel = document.querySelector(".calendar-detail-panel");

  if (
    !calendarGrid ||
    !calendarMonthLabel ||
    !previousMonthButton ||
    !nextMonthButton ||
    !detailTitle ||
    !eventCount ||
    !detailPanel
  ) {
    return;
  }

  const monthLabels = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];
  const weekdayLabels = ["SU", "MO", "TU", "WE", "TH", "FR", "SA"];
  const today = new Date();
  let selectedDate = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  let displayedMonth = new Date(today.getFullYear(), today.getMonth(), 1);

  const syncDetailPanel = () => {
    const activeEvents = pruneExpiredPostedEvents()
      .filter((eventItem) => eventOccursOnDate(eventItem, selectedDate))
      .sort((firstEvent, secondEvent) => {
        const firstRange = getEventDateRange(firstEvent);
        const secondRange = getEventDateRange(secondEvent);
        return (firstRange?.startDate.getTime() || 0) - (secondRange?.startDate.getTime() || 0);
      });

    detailTitle.textContent = formatCalendarDetailTitle(selectedDate);
    eventCount.textContent = `${activeEvents.length} EVENT${activeEvents.length === 1 ? "" : "S"}`;

    if (!activeEvents.length) {
      detailPanel.innerHTML = `
        <div class="calendar-empty-state">
          <p class="calendar-empty-title">No events scheduled for this day.</p>
          <p class="calendar-empty-copy">Try another date or post a new event to populate the calendar.</p>
        </div>
      `;
      return;
    }

    detailPanel.innerHTML = `
      <div class="calendar-event-list">
        ${activeEvents.map((eventItem) => buildCalendarEventMarkup(eventItem)).join("")}
      </div>
    `;
  };

  const renderMonth = () => {
    const activeEvents = pruneExpiredPostedEvents();
    const displayedYear = displayedMonth.getFullYear();
    const displayedMonthIndex = displayedMonth.getMonth();
    const monthLabel = monthLabels[displayedMonthIndex];
    const firstDayOfMonth = new Date(displayedYear, displayedMonthIndex, 1);
    const daysInMonth = new Date(displayedYear, displayedMonthIndex + 1, 0).getDate();
    const leadingBlankDays = firstDayOfMonth.getDay();
    const dayButtons = [];

    calendarMonthLabel.textContent = `${monthLabel} ${displayedYear}`;

    for (let weekdayIndex = 0; weekdayIndex < weekdayLabels.length; weekdayIndex += 1) {
      dayButtons.push(
        `<div class="calendar-weekday" role="columnheader">${weekdayLabels[weekdayIndex]}</div>`
      );
    }

    for (let blankIndex = 0; blankIndex < leadingBlankDays; blankIndex += 1) {
      dayButtons.push('<span class="calendar-day calendar-day-placeholder" aria-hidden="true"></span>');
    }

    for (let day = 1; day <= daysInMonth; day += 1) {
      const currentDate = new Date(displayedYear, displayedMonthIndex, day);
      const currentDateKey = formatCalendarDateKey(currentDate);
      const isSelected = currentDateKey === formatCalendarDateKey(selectedDate);
      const isToday = currentDateKey === formatCalendarDateKey(today);
      const dayEvents = activeEvents.filter((eventItem) =>
        eventOccursOnDate(eventItem, currentDate)
      );
      const classNames = [
        "calendar-day",
        "calendar-day-button",
        isSelected ? "is-selected" : "",
        isToday ? "is-today" : "",
        dayEvents.length ? "has-events" : "",
      ]
        .filter(Boolean)
        .join(" ");

      dayButtons.push(`
        <button
          class="${classNames}"
          type="button"
          data-date="${currentDateKey}"
          aria-pressed="${isSelected ? "true" : "false"}"
          aria-label="${monthLabel} ${day}, ${displayedYear}${dayEvents.length ? `, ${dayEvents.length} event${dayEvents.length === 1 ? "" : "s"}` : ""}"
        >
          <span class="calendar-day-number">${day}</span>
          ${dayEvents.length ? `<span class="calendar-day-dot" aria-hidden="true"></span>` : ""}
        </button>
      `);
    }

    calendarGrid.setAttribute("aria-label", `${monthLabel} ${displayedYear}`);
    calendarGrid.innerHTML = dayButtons.join("");

    calendarGrid.querySelectorAll(".calendar-day-button").forEach((button) => {
      button.addEventListener("click", () => {
        const nextDate = parseCalendarDate(button.dataset.date);

        if (!nextDate) {
          return;
        }

        selectedDate = nextDate;
        displayedMonth = new Date(nextDate.getFullYear(), nextDate.getMonth(), 1);
        renderMonth();
        syncDetailPanel();
      });
    });
  };

  const syncSelectedDateToDisplayedMonth = () => {
    const nextDay = Math.min(
      selectedDate.getDate(),
      new Date(displayedMonth.getFullYear(), displayedMonth.getMonth() + 1, 0).getDate()
    );
    selectedDate = new Date(displayedMonth.getFullYear(), displayedMonth.getMonth(), nextDay);
  };

  previousMonthButton.addEventListener("click", () => {
    displayedMonth = new Date(displayedMonth.getFullYear(), displayedMonth.getMonth() - 1, 1);
    syncSelectedDateToDisplayedMonth();
    renderMonth();
    syncDetailPanel();
  });

  nextMonthButton.addEventListener("click", () => {
    displayedMonth = new Date(displayedMonth.getFullYear(), displayedMonth.getMonth() + 1, 1);
    syncSelectedDateToDisplayedMonth();
    renderMonth();
    syncDetailPanel();
  });

  renderMonth();
  syncDetailPanel();
};

const initializeTimetablePage = () => {
  const timetableBoard = document.querySelector(".timetable-board");
  const weekRangeLabel = document.querySelector(".timetable-week-range");
  const heroCopy = document.querySelector(".timetable-hero-copy");
  const previousWeekButton = document.querySelector(".timetable-nav-prev");
  const nextWeekButton = document.querySelector(".timetable-nav-next");

  if (
    !timetableBoard ||
    !weekRangeLabel ||
    !heroCopy ||
    !previousWeekButton ||
    !nextWeekButton
  ) {
    return;
  }

  const today = new Date();
  let currentWeekStart = getStartOfWeek(today);
  const weekdayLabels = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"];

  const buildTimetableEventMarkup = (eventItem) => {
    const title = getEventTitle(eventItem);
    const type = getEventType(eventItem);
    const style = String(eventItem.style || "").trim();
    const location = getEventLocation(eventItem);
    const eventUrl = getEventDetailUrl(eventItem.id);

    return `
      <a class="timetable-event-item" href="${escapeHtml(eventUrl)}" aria-label="View ${escapeHtml(title)}">
        <div class="timetable-event-tag-row">
          <span class="timetable-event-type">${escapeHtml(type)}</span>
          <span class="timetable-event-style">${escapeHtml(style || "Open Styles")}</span>
        </div>
        <h3 class="timetable-event-title">${escapeHtml(title)}</h3>
        <p class="timetable-event-meta">
          <i class="fa-solid fa-location-dot" aria-hidden="true"></i>
          <span>${escapeHtml(location)}</span>
        </p>
      </a>
    `;
  };

  const renderWeek = () => {
    const weekDays = Array.from({ length: 7 }, (_, index) => {
      const nextDate = new Date(currentWeekStart);
      nextDate.setDate(currentWeekStart.getDate() + index);
      return nextDate;
    });
    const postedEvents = pruneExpiredPostedEvents();

    weekRangeLabel.textContent = formatTimetableWeekRange(currentWeekStart);
    heroCopy.innerHTML = `
      <span class="hero-slashes">//</span>
      Classes and workshops happening this week (${escapeHtml(formatTimetableWeekRange(currentWeekStart))}).
    `;

    timetableBoard.innerHTML = weekDays
      .map((dateValue, index) => {
        const dateKey = formatCalendarDateKey(dateValue);
        const isToday = dateKey === formatCalendarDateKey(today);
        const dayEvents = postedEvents.filter((eventItem) =>
          eventOccursOnDate(eventItem, dateValue)
        );

        return `
          <article class="timetable-day${isToday ? " is-active" : ""}">
            <h2 class="timetable-day-name">${weekdayLabels[index]}</h2>
            <p class="timetable-date">${dateValue.getDate()}</p>
            <div class="timetable-rule" aria-hidden="true"></div>
            ${
              dayEvents.length
                ? `<div class="timetable-event-list">${dayEvents
                    .map((eventItem) => buildTimetableEventMarkup(eventItem))
                    .join("")}</div>`
                : '<div class="timetable-empty-slot">NO SCHEDULE</div>'
            }
          </article>
        `;
      })
      .join("");
  };

  previousWeekButton.addEventListener("click", () => {
    currentWeekStart = new Date(currentWeekStart);
    currentWeekStart.setDate(currentWeekStart.getDate() - 7);
    renderWeek();
  });

  nextWeekButton.addEventListener("click", () => {
    currentWeekStart = new Date(currentWeekStart);
    currentWeekStart.setDate(currentWeekStart.getDate() + 7);
    renderWeek();
  });

  renderWeek();
};

const initializeEventsPage = () => {
  const eventsPage = document.querySelector(".events-page");
  const eventsGrid = eventsPage?.querySelector(".events-card-grid");
  const searchParams = new URLSearchParams(window.location.search);
  const searchInput = document.querySelector('.events-input[name="search"]');
  const searchResults = document.querySelector(".events-search-results");
  const startDateInput = document.querySelector('.events-date-native[name="start-date"]');
  const endDateInput = document.querySelector('.events-date-native[name="end-date"]');
  const dateGoButton = document.querySelector(".events-date-go-btn");
  const sortSelect = document.querySelector(".events-sort");
  const typeSelect = document.querySelector('.events-select[name="type"]');
  const locationSelect = document.querySelector('.events-select[name="location"]');
  const styleSelect = document.querySelector('.events-select[name="style"]');
  const minPriceInput = document.querySelector('.events-input[name="min-price"]');
  const maxPriceInput = document.querySelector('.events-input[name="max-price"]');
  const styleControl = document.querySelector(".events-style-control");
  const styleTrigger = document.querySelector(".events-style-trigger");
  const styleTriggerLabel = document.querySelector(".events-style-trigger-label");
  const styleMenu = document.querySelector(".events-style-menu");
  const styleOptions = document.querySelectorAll(".events-style-option");
  const dateControls = document.querySelectorAll('.events-date-range .events-control');

  if (!eventsPage || !eventsGrid) {
    return;
  }

  const postedEvents = pruneExpiredPostedEvents();

  if (postedEvents.length) {
    const renderedCards = postedEvents
      .slice()
      .reverse()
      .map((eventItem) => buildEventCardMarkup(eventItem))
      .join("");

    eventsGrid.insertAdjacentHTML("afterbegin", renderedCards);
  }

  const emptyState = document.createElement("div");
  emptyState.className = "events-empty-state";
  emptyState.hidden = true;
  emptyState.innerHTML = `
    <p class="events-empty-title">No events match that search.</p>
    <p class="events-empty-copy">Try another keyword like a city, event type, organizer, or style.</p>
  `;
  eventsGrid.insertAdjacentElement("afterend", emptyState);
  let appliedStartDate = null;
  let appliedEndDate = null;

  const getEventCards = () => Array.from(eventsGrid.querySelectorAll(".event-feature-card"));

  const getCardTimestamp = (card) => {
    const startDate = parseDateInputValue(card.getAttribute("data-start-date"));
    return startDate ? startDate.getTime() : Number.POSITIVE_INFINITY;
  };

  const getCardPrice = (card) => {
    const rawPrice =
      card.getAttribute("data-price") ||
      card.querySelector(".event-feature-price")?.textContent ||
      "0";
    const normalizedPrice = Number(String(rawPrice).replace(/[^0-9.]+/g, ""));

    return Number.isFinite(normalizedPrice) ? normalizedPrice : 0;
  };

  const parsePriceInputValue = (value) => {
    const sanitizedValue = String(value || "").replace(/[^0-9.]+/g, "").trim();

    if (!sanitizedValue) {
      return null;
    }

    const normalizedValue = Number(sanitizedValue);
    return Number.isFinite(normalizedValue) ? normalizedValue : null;
  };

  const populateLocationOptions = () => {
    if (!locationSelect) {
      return;
    }

    const uniqueLocations = Array.from(
      new Set(
        postedEvents
          .map((eventItem) => String(eventItem?.venueCity || "").trim())
          .filter(Boolean)
      )
    ).sort((firstLocation, secondLocation) =>
      firstLocation.localeCompare(secondLocation)
    );

    const existingValue = String(locationSelect.value || "ALL LOCATIONS").trim().toUpperCase();

    locationSelect.innerHTML = [
      '<option>ALL LOCATIONS</option>',
      ...uniqueLocations.map((location) => `<option>${escapeHtml(location.toUpperCase())}</option>`),
    ].join("");

    const nextValue = uniqueLocations.some(
      (location) => location.toUpperCase() === existingValue
    )
      ? existingValue
      : "ALL LOCATIONS";

    locationSelect.value = nextValue;
  };

  const sortEventCards = () => {
    const sortValue = String(sortSelect?.value || "DATE: SOONEST").trim().toUpperCase();
    const sortedCards = getEventCards().slice().sort((firstCard, secondCard) => {
      if (sortValue === "DATE: LATEST") {
        return getCardTimestamp(secondCard) - getCardTimestamp(firstCard);
      }

      if (sortValue === "PRICE: LOW TO HIGH") {
        return getCardPrice(firstCard) - getCardPrice(secondCard);
      }

      if (sortValue === "PRICE: HIGH TO LOW") {
        return getCardPrice(secondCard) - getCardPrice(firstCard);
      }

      return getCardTimestamp(firstCard) - getCardTimestamp(secondCard);
    });

    sortedCards.forEach((card) => {
      eventsGrid.appendChild(card);
    });
  };

  const seedStaticCardSearchContent = () => {
    getEventCards().forEach((card) => {
      if (card.getAttribute("data-search-content")) {
        return;
      }

      const title = String(card.querySelector(".event-feature-title")?.textContent || "").trim();
      const type = String(card.querySelector(".event-feature-type")?.textContent || "").trim();
      const location = String(card.querySelector(".event-feature-location span")?.textContent || "").trim();
      const meta = String(card.querySelector(".event-feature-meta")?.textContent || "").trim();
      const metaDateText = String(card.querySelector(".event-feature-meta span")?.textContent || "").trim();
      const priceText = String(card.querySelector(".event-feature-price")?.textContent || "").trim();

      card.setAttribute(
        "data-search-content",
        escapeHtml(normalizeSearchText([title, type, location, meta].join(" ")))
      );

      if (!card.getAttribute("data-price") && priceText) {
        card.setAttribute("data-price", priceText.replace(/[^0-9.]+/g, ""));
      }

      if (!card.getAttribute("data-event-type") && type) {
        card.setAttribute("data-event-type", normalizeSearchText(type));
      }

      if (!card.getAttribute("data-event-location") && location) {
        card.setAttribute("data-event-location", normalizeSearchText(location));
      }

      if (!card.getAttribute("data-event-style")) {
        card.setAttribute("data-event-style", "");
      }

      if (!card.getAttribute("data-start-date") && metaDateText) {
        const inferredDate = new Date(`${metaDateText} ${new Date().getFullYear()}`);

        if (!Number.isNaN(inferredDate.getTime())) {
          const inferredDateKey = formatCalendarDateKey(inferredDate);
          card.setAttribute("data-start-date", inferredDateKey);
          card.setAttribute("data-end-date", inferredDateKey);
        }
      }
    });
  };

  const buildSearchSuggestionMarkup = (card) => {
    const title = String(
      card.querySelector(".event-feature-title")?.textContent || "Untitled Event"
    ).trim();
    const imageSrc = String(
      card.querySelector(".event-feature-image")?.getAttribute("src") || defaultEventImage
    ).trim();
    const href = card.getAttribute("href");
    const tagName = href ? "a" : "div";
    const hrefAttribute = href ? ` href="${escapeHtml(href)}"` : "";

    return `
      <${tagName} class="events-search-result-item"${hrefAttribute} aria-label="Open ${escapeHtml(title)}">
        <img src="${escapeHtml(imageSrc)}" alt="${escapeHtml(title)} cover image" class="events-search-result-image">
        <span class="events-search-result-title">${escapeHtml(title)}</span>
      </${tagName}>
    `;
  };

  const syncSearchResults = () => {
    const normalizedSearch = normalizeSearchText(searchInput?.value || "");
    const selectedType = normalizeSearchText(typeSelect?.value || "ALL TYPES");
    const selectedLocation = normalizeSearchText(locationSelect?.value || "ALL LOCATIONS");
    const selectedStyle = normalizeSearchText(styleSelect?.value || "ALL");
    const minPrice = parsePriceInputValue(minPriceInput?.value);
    const maxPrice = parsePriceInputValue(maxPriceInput?.value);
    const keywords = normalizedSearch
      .trim()
      .split(/\s+/)
      .filter(Boolean);
    const eventCards = getEventCards();

    let visibleCount = 0;
    const matchedCards = [];

    eventCards.forEach((card) => {
      const searchContent = normalizeSearchText(
        card.getAttribute("data-search-content") || card.textContent || ""
      );
      const cardStartDate = parseDateInputValue(card.getAttribute("data-start-date"));
      const cardEndDate =
        parseDateInputValue(card.getAttribute("data-end-date")) ||
        cardStartDate;
      const cardType = normalizeSearchText(
        card.getAttribute("data-event-type") ||
        card.querySelector(".event-feature-type")?.textContent ||
        ""
      );
      const cardLocation = normalizeSearchText(
        card.getAttribute("data-event-location") ||
        card.querySelector(".event-feature-location span")?.textContent ||
        ""
      );
      const cardStyle = normalizeSearchText(
        card.getAttribute("data-event-style") || ""
      );
      const cardPrice = getCardPrice(card);
      const matchesSearch =
        !keywords.length ||
        searchContent.includes(normalizedSearch) ||
        keywords.every((keyword) => searchContent.includes(keyword));
      const matchesType =
        !selectedType ||
        selectedType === "all types" ||
        cardType === selectedType;
      const matchesLocation =
        !selectedLocation ||
        selectedLocation === "all locations" ||
        cardLocation === selectedLocation;
      const matchesStyle =
        !selectedStyle ||
        selectedStyle === "all" ||
        cardStyle === selectedStyle;
      const matchesPrice =
        (minPrice === null || cardPrice >= minPrice) &&
        (maxPrice === null || cardPrice <= maxPrice);
      const matchesDate =
        (!appliedStartDate && !appliedEndDate) ||
        (
          !!cardStartDate &&
          (!appliedStartDate || (cardEndDate || cardStartDate) >= appliedStartDate) &&
          (!appliedEndDate || cardStartDate <= appliedEndDate)
        );
      const matches =
        matchesSearch &&
        matchesType &&
        matchesLocation &&
        matchesStyle &&
        matchesPrice &&
        matchesDate;

      card.hidden = !matches;
      card.style.display = matches ? "" : "none";

      if (matches) {
        visibleCount += 1;
        matchedCards.push(card);
      }
    });

    emptyState.hidden = visibleCount !== 0;

    if (!searchResults) {
      return;
    }

    if (!keywords.length) {
      searchResults.innerHTML = "";
      searchResults.hidden = true;
      return;
    }

    if (!matchedCards.length) {
      searchResults.innerHTML = `
        <div class="events-search-no-results">No matching events found.</div>
      `;
      searchResults.hidden = false;
      return;
    }

    searchResults.innerHTML = matchedCards
      .slice(0, 6)
      .map((card) => buildSearchSuggestionMarkup(card))
      .join("");
    searchResults.hidden = false;
  };

  populateLocationOptions();
  seedStaticCardSearchContent();
  sortEventCards();
  const closeStyleMenu = () => {
    if (!styleMenu || !styleTrigger) {
      return;
    }

    styleMenu.hidden = true;
    styleTrigger.setAttribute("aria-expanded", "false");
  };

  const syncStyleDropdown = () => {
    const currentValue = String(styleSelect?.value || "ALL").trim().toUpperCase();

    if (styleTriggerLabel) {
      styleTriggerLabel.textContent = currentValue;
    }

    styleOptions.forEach((option) => {
      option.classList.toggle(
        "is-selected",
        String(option.getAttribute("data-value") || "").trim().toUpperCase() === currentValue
      );
    });
  };

  styleTrigger?.addEventListener("click", () => {
    if (!styleMenu || !styleTrigger) {
      return;
    }

    const isOpening = styleMenu.hidden;
    styleMenu.hidden = !isOpening;
    styleTrigger.setAttribute("aria-expanded", isOpening ? "true" : "false");
  });

  styleOptions.forEach((option) => {
    option.addEventListener("click", () => {
      const nextValue = String(option.getAttribute("data-value") || "ALL").trim().toUpperCase();

      if (styleSelect) {
        styleSelect.value = nextValue;
      }

      syncStyleDropdown();
      closeStyleMenu();
      syncSearchResults();
    });
  });

  document.addEventListener("click", (event) => {
    if (!styleControl?.contains(event.target)) {
      closeStyleMenu();
    }
  });

  syncStyleDropdown();

  const initialTypeFilter = String(searchParams.get("type") || "").trim().toUpperCase();

  if (
    initialTypeFilter &&
    typeSelect &&
    Array.from(typeSelect.options).some(
      (option) => String(option.value || option.textContent || "").trim().toUpperCase() === initialTypeFilter
    )
  ) {
    typeSelect.value = initialTypeFilter;
  }

  dateControls.forEach((control) => {
    const dateInput = control.querySelector('.events-date-native[type="date"]');
    const displayInput = control.querySelector(".events-date-display");

    if (!dateInput) {
      return;
    }

    const syncDisplayValue = () => {
      if (!displayInput) {
        return;
      }

      if (!dateInput.value) {
        displayInput.value = "";
        return;
      }

      const [year, month, day] = dateInput.value.split("-");
      displayInput.value = `${day}/${month}/${year}`;
    };

    const openDatePicker = () => {
      dateInput.focus();

      if (typeof dateInput.showPicker === "function") {
        dateInput.showPicker();
      }
    };

    control.addEventListener("click", (event) => {
      if (event.target === dateInput) {
        return;
      }

      openDatePicker();
    });

    dateInput.addEventListener("change", syncDisplayValue);
    dateInput.addEventListener("focus", openDatePicker);
    dateInput.addEventListener("click", openDatePicker);
    displayInput?.addEventListener("click", openDatePicker);
    displayInput?.addEventListener("focus", openDatePicker);

    control.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        openDatePicker();
      }
    });

    syncDisplayValue();
  });
  sortSelect?.addEventListener("change", () => {
    sortEventCards();
    syncSearchResults();
  });
  typeSelect?.addEventListener("change", syncSearchResults);
  locationSelect?.addEventListener("change", syncSearchResults);
  styleSelect?.addEventListener("change", () => {
    syncStyleDropdown();
    syncSearchResults();
  });
  minPriceInput?.addEventListener("input", syncSearchResults);
  maxPriceInput?.addEventListener("input", syncSearchResults);
  dateGoButton?.addEventListener("click", () => {
    const nextStartDate = parseDateInputValue(startDateInput?.value);
    const nextEndDate = parseDateInputValue(endDateInput?.value);

    appliedStartDate = nextStartDate;
    appliedEndDate = nextEndDate;

    syncSearchResults();
  });
  searchInput?.addEventListener("input", syncSearchResults);
  searchInput?.addEventListener("blur", () => {
    window.setTimeout(() => {
      if (searchResults) {
        searchResults.hidden = true;
      }
    }, 120);
  });
  searchInput?.addEventListener("focus", syncSearchResults);
  syncSearchResults();
};

const initializeFreshDropsSection = () => {
  const freshDropsGrid = document.querySelector(".fresh-drops-grid");

  if (!freshDropsGrid) {
    return;
  }

  const latestEvents = getLatestPostedEvents(8);

  if (!latestEvents.length) {
    freshDropsGrid.innerHTML = `
      <div class="fresh-drops-empty">No fresh drops yet. Post a new event and it will show up here.</div>
    `;
    return;
  }

  freshDropsGrid.innerHTML = latestEvents
    .map((eventItem) => buildEventCardMarkup(eventItem))
    .join("");
};

const initializePostEventPage = () => {
  const postEventForm = document.querySelector(".post-event-form");
  const submitButton = document.querySelector(".post-event-submit");
  const uploadTrigger = document.querySelector(".post-event-upload");
  const fileInput = document.querySelector('input[name="cover-image"]');
  const uploadCopy = document.querySelector(".post-event-upload-copy");
  const uploadPreview = document.querySelector(".post-event-upload-preview");
  const dateInputs = document.querySelectorAll(".post-event-date-native");
  const postEventStartDateInput = postEventForm?.querySelector('input[name="start-date"]');
  const postEventEndDateInput = postEventForm?.querySelector('input[name="end-date"]');
  const noticeBox = document.querySelector(".post-event-notice");
  const errorBox = document.querySelector(".post-event-error");
  const cityInput = document.querySelector(".post-event-city-input");
  const cityResults = document.querySelector(".post-event-city-results");
  const ticketInfoButton = document.querySelector(".post-event-ticket-info-btn");
  const ticketInfoModal = document.querySelector(".post-event-ticket-info-modal");
  const addTicketButton = document.querySelector(".post-event-ticket-btn");
  const ticketCopy = document.querySelector(".post-event-ticket-copy");
  const ticketList = document.querySelector(".post-event-ticket-list");
  let isSubmittingEvent = false;

  if (!postEventForm) {
    return;
  }

  let selectedImageData = "";
  let selectedCity = null;
  let ticketEntries = [];
  let citySearchController = null;
  let citySearchDebounce = null;
  const searchParams = new URLSearchParams(window.location.search);

  const setErrorMessage = (message) => {
    if (!errorBox) {
      return;
    }

    errorBox.textContent = message;
    errorBox.hidden = !message;
  };

  const setNoticeMessage = (message) => {
    if (!noticeBox) {
      return;
    }

    noticeBox.textContent = message;
    noticeBox.hidden = !message;
  };

  const closeTicketInfoModal = () => {
    if (!ticketInfoModal) {
      return;
    }

    ticketInfoModal.hidden = true;
  };

  const openTicketInfoModal = () => {
    if (!ticketInfoModal) {
      return;
    }

    ticketInfoModal.hidden = false;
  };

  const buildDraftPayload = () => ({
    title: String(postEventForm.querySelector('input[name="event-title"]')?.value || "").trim(),
    type: String(postEventForm.querySelector('select[name="type-category"]')?.value || "Event").trim(),
    style: String(postEventForm.querySelector('select[name="style-category"]')?.value || "Open Styles").trim(),
    startDate: String(postEventForm.querySelector('input[name="start-date"]')?.value || "").trim(),
    endDate: String(postEventForm.querySelector('input[name="end-date"]')?.value || "").trim(),
    venueCity: String(cityInput?.value || "").trim(),
    venueCityLabel: String(selectedCity?.label || cityInput?.value || "").trim(),
    fullAddress: String(postEventForm.querySelector('input[name="full-address"]')?.value || "").trim(),
    organizerName: String(postEventForm.querySelector('input[name="organizer-name"]')?.value || "").trim(),
    description: String(postEventForm.querySelector('textarea[name="description"]')?.value || "").trim(),
    image: selectedImageData || "",
    tickets: ticketEntries
      .filter((ticket) => !ticket.isEditing)
      .map((ticket) => ({
        id: String(ticket.id || "").trim(),
        type: String(ticket.type || "").trim(),
        price: String(ticket.price || "").trim(),
      })),
  });

  const formatTicketPrice = (value) => {
    const rawValue = String(value || "").trim();

    if (!rawValue) {
      return "$0";
    }

    const normalizedValue = Number(rawValue);
    return Number.isFinite(normalizedValue)
      ? `$${normalizedValue.toFixed(2)}`
      : `$${rawValue}`;
  };

  const renderTicketEntries = () => {
    if (!ticketList || !ticketCopy) {
      return;
    }

    const savedTickets = ticketEntries.filter((ticket) => !ticket.isEditing);
    ticketCopy.hidden = ticketEntries.length > 0;
    ticketList.hidden = ticketEntries.length === 0;

    if (!ticketEntries.length) {
      ticketList.innerHTML = "";
      return;
    }

    ticketList.innerHTML = ticketEntries
      .map((ticket) => {
        if (ticket.isEditing) {
          return `
            <div class="post-event-ticket-row" data-ticket-id="${escapeHtml(ticket.id)}">
              <label class="post-event-ticket-field">
                <span class="post-event-ticket-field-label">Ticket Type</span>
                <input class="post-event-input post-event-ticket-input" type="text" data-ticket-type-input="${escapeHtml(ticket.id)}" value="${escapeHtml(ticket.type)}" placeholder="E.G. Battle Registration">
              </label>
              <label class="post-event-ticket-field">
                <span class="post-event-ticket-field-label">Price</span>
                <input class="post-event-input post-event-ticket-input" type="number" min="0" step="0.01" data-ticket-price-input="${escapeHtml(ticket.id)}" value="${escapeHtml(ticket.price)}" placeholder="0.00">
              </label>
              <button class="post-event-ticket-done" type="button" data-ticket-done="${escapeHtml(ticket.id)}">Done</button>
            </div>
          `;
        }

        return `
          <div class="post-event-ticket-row" data-ticket-id="${escapeHtml(ticket.id)}">
            <div class="post-event-ticket-summary">
              <p class="post-event-ticket-name">${escapeHtml(ticket.type)}</p>
              <p class="post-event-ticket-price">${escapeHtml(formatTicketPrice(ticket.price))}</p>
            </div>
          </div>
        `;
      })
      .join("");

    if (savedTickets.length && !ticketEntries.some((ticket) => ticket.isEditing)) {
      setErrorMessage("");
    }
  };

  const addTicketEntry = () => {
    const ticketId = `ticket-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    ticketEntries.push({
      id: ticketId,
      type: "",
      price: "",
      isEditing: true,
    });
    renderTicketEntries();
    ticketList?.querySelector(`[data-ticket-type-input="${ticketId}"]`)?.focus();
  };

  const saveTicketEntry = (ticketId) => {
    const normalizedTicketId = String(ticketId || "").trim();
    const ticketIndex = ticketEntries.findIndex(
      (ticket) => String(ticket.id || "").trim() === normalizedTicketId
    );

    if (ticketIndex === -1) {
      return;
    }

    const typeInput = ticketList?.querySelector(`[data-ticket-type-input="${normalizedTicketId}"]`);
    const priceInput = ticketList?.querySelector(`[data-ticket-price-input="${normalizedTicketId}"]`);
    const nextType = String(typeInput?.value || "").trim();
    const nextPrice = String(priceInput?.value || "").trim();

    if (!nextType || !nextPrice) {
      setErrorMessage("Please enter a ticket type and price before saving the ticket.");
      return;
    }

    ticketEntries[ticketIndex] = {
      ...ticketEntries[ticketIndex],
      type: nextType,
      price: nextPrice,
      isEditing: false,
    };

    setErrorMessage("");
    renderTicketEntries();
  };

  const discardEditingTicketEntries = () => {
    const hasEditingTickets = ticketEntries.some((ticket) => ticket.isEditing);

    if (!hasEditingTickets) {
      return;
    }

    ticketEntries = ticketEntries.filter((ticket) => !ticket.isEditing);
    setErrorMessage("");
    renderTicketEntries();
  };

  const restoreDraft = (draft) => {
    if (!draft) {
      return;
    }

    const setValue = (selector, value) => {
      const field = postEventForm.querySelector(selector);

      if (field) {
        field.value = String(value || "");
      }
    };

    setValue('input[name="event-title"]', draft.title);
    setValue('select[name="type-category"]', draft.type || "Event");
    setValue('select[name="style-category"]', draft.style || "Open Styles");
    setValue('input[name="start-date"]', draft.startDate);
    setValue('input[name="end-date"]', draft.endDate);
    setValue('input[name="full-address"]', draft.fullAddress);
    setValue('input[name="organizer-name"]', draft.organizerName);
    setValue('textarea[name="description"]', draft.description);

    if (cityInput) {
      cityInput.value = String(draft.venueCity || "");
    }

    if (draft.venueCity) {
      selectedCity = {
        name: String(draft.venueCity || "").trim(),
        label: String(draft.venueCityLabel || draft.venueCity || "").trim(),
      };
    }

    if (draft.image) {
      selectedImageData = String(draft.image);
      renderUploadPreview(selectedImageData, "Flyer saved in your draft");
    } else {
      renderUploadPreview("", "Click to upload flyer");
    }

    ticketEntries = Array.isArray(draft.tickets)
      ? draft.tickets.map((ticket, index) => ({
          id: String(ticket?.id || `ticket-draft-${index}`),
          type: String(ticket?.type || "").trim(),
          price: String(ticket?.price || "").trim(),
          isEditing: false,
        }))
      : [];
    renderTicketEntries();

    dateInputs.forEach((input) => {
      input.dispatchEvent(new Event("change"));
    });
  };

  const syncPostEventDateRange = () => {
    if (!postEventStartDateInput || !postEventEndDateInput) {
      return;
    }

    const startDateValue = String(postEventStartDateInput.value || "").trim();
    postEventEndDateInput.min = startDateValue;

    if (!startDateValue) {
      return;
    }

    if (!postEventEndDateInput.value || postEventEndDateInput.value < startDateValue) {
      postEventEndDateInput.value = startDateValue;
      postEventEndDateInput.dispatchEvent(new Event("change"));
    }
  };

  const validationTargets = [
    {
      name: "event-title",
      label: "Event Title",
      element: postEventForm.querySelector('input[name="event-title"]'),
      isMissing: () =>
        !String(postEventForm.querySelector('input[name="event-title"]')?.value || "").trim(),
    },
    {
      name: "type-category",
      label: "Type",
      element: postEventForm.querySelector('select[name="type-category"]'),
      isMissing: () =>
        !String(postEventForm.querySelector('select[name="type-category"]')?.value || "").trim(),
    },
    {
      name: "style-category",
      label: "Style",
      element: postEventForm.querySelector('select[name="style-category"]'),
      isMissing: () =>
        !String(postEventForm.querySelector('select[name="style-category"]')?.value || "").trim(),
    },
    {
      name: "start-date",
      label: "Start Date",
      element: postEventForm.querySelector('input[name="start-date"]')?.closest(".post-event-date-input-wrap")?.querySelector(".post-event-date-display"),
      isMissing: () =>
        !String(postEventForm.querySelector('input[name="start-date"]')?.value || "").trim(),
    },
    {
      name: "end-date",
      label: "End Date",
      element: postEventForm.querySelector('input[name="end-date"]')?.closest(".post-event-date-input-wrap")?.querySelector(".post-event-date-display"),
      isMissing: () =>
        !String(postEventForm.querySelector('input[name="end-date"]')?.value || "").trim(),
    },
    {
      name: "venue-city",
      label: "City",
      element: cityInput,
      isMissing: () =>
        !String(cityInput?.value || "").trim() || !selectedCity,
    },
    {
      name: "full-address",
      label: "Full Address",
      element: postEventForm.querySelector('input[name="full-address"]'),
      isMissing: () =>
        !String(postEventForm.querySelector('input[name="full-address"]')?.value || "").trim(),
    },
    {
      name: "organizer-name",
      label: "Organizer Name",
      element: postEventForm.querySelector('input[name="organizer-name"]'),
      isMissing: () =>
        !String(postEventForm.querySelector('input[name="organizer-name"]')?.value || "").trim(),
    },
    {
      name: "cover-image",
      label: "Cover Image",
      element: uploadTrigger,
      isMissing: () => !(fileInput?.files?.length || selectedImageData),
    },
    {
      name: "description",
      label: "Description",
      element: postEventForm.querySelector('textarea[name="description"]'),
      isMissing: () =>
        !String(postEventForm.querySelector('textarea[name="description"]')?.value || "").trim(),
    },
  ];

  const clearValidationState = () => {
    validationTargets.forEach(({ element }) => {
      element?.classList.remove("is-invalid");
    });

    setErrorMessage("");
  };

  const showValidationErrors = (missingFields) => {
    clearValidationState();

    missingFields.forEach(({ element }) => {
      element?.classList.add("is-invalid");
    });

    if (!errorBox || !missingFields.length) {
      return;
    }

    const labels = missingFields.map(({ label }) => label).join(", ");
    setErrorMessage(`Please fill in: ${labels}.`);
  };

  const optimizeImageForStorage = async (file) => {
    if (!file) {
      return "";
    }

    const imageUrl = URL.createObjectURL(file);

    try {
      const image = await new Promise((resolve, reject) => {
        const nextImage = new Image();
        nextImage.onload = () => resolve(nextImage);
        nextImage.onerror = () => reject(new Error("Unable to read image."));
        nextImage.src = imageUrl;
      });

      const maxWidth = 900;
      const scale = Math.min(1, maxWidth / image.width);
      const targetWidth = Math.max(1, Math.round(image.width * scale));
      const targetHeight = Math.max(1, Math.round(image.height * scale));
      const canvas = document.createElement("canvas");
      canvas.width = targetWidth;
      canvas.height = targetHeight;

      const context = canvas.getContext("2d");

      if (!context) {
        throw new Error("Unable to process image.");
      }

      context.drawImage(image, 0, 0, targetWidth, targetHeight);

      const optimizedDataUrl = canvas.toDataURL("image/webp", 0.72);
      return optimizedDataUrl;
    } finally {
      URL.revokeObjectURL(imageUrl);
    }
  };

  const openFilePicker = () => {
    fileInput?.click();
  };

  const renderUploadPreview = (imageSource, copyText) => {
    if (uploadCopy) {
      uploadCopy.textContent = copyText;
    }

    if (!uploadTrigger || !uploadPreview) {
      return;
    }

    const hasPreview = Boolean(String(imageSource || "").trim());
    uploadTrigger.classList.toggle("has-preview", hasPreview);
    uploadPreview.hidden = !hasPreview;
    uploadPreview.src = hasPreview ? String(imageSource) : "";
  };

  if (uploadTrigger && fileInput) {
    uploadTrigger.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        openFilePicker();
      }
    });

    fileInput.addEventListener("change", async () => {
      const [selectedFile] = fileInput.files || [];

      if (!selectedFile) {
        selectedImageData = "";
        uploadTrigger?.classList.remove("is-invalid");
        renderUploadPreview("", "Click to upload flyer");

        return;
      }

      uploadTrigger?.classList.remove("is-invalid");
      setErrorMessage("");

      try {
        selectedImageData = await optimizeImageForStorage(selectedFile);
        renderUploadPreview(selectedImageData, selectedFile.name);
      } catch (error) {
        selectedImageData = "";
        renderUploadPreview("", "Click to upload flyer");
        setErrorMessage("We couldn't process that image. Please try another file.");
      }
    });
  }

  ticketInfoButton?.addEventListener("click", openTicketInfoModal);
  addTicketButton?.addEventListener("click", addTicketEntry);

  document.querySelectorAll("[data-post-event-ticket-info-close]").forEach((closeTrigger) => {
    closeTrigger.addEventListener("click", closeTicketInfoModal);
  });

  ticketList?.addEventListener("click", (event) => {
    const doneButton = event.target.closest("[data-ticket-done]");

    if (!doneButton) {
      return;
    }

    saveTicketEntry(doneButton.getAttribute("data-ticket-done"));
  });

  document.addEventListener("click", (event) => {
    if (!ticketEntries.some((ticket) => ticket.isEditing)) {
      return;
    }

    const clickedInsideEditingTicket = event.target.closest(".post-event-ticket-row");
    const clickedAddTicketButton = event.target.closest(".post-event-ticket-btn");

    if (clickedInsideEditingTicket || clickedAddTicketButton) {
      return;
    }

    discardEditingTicketEntries();
  });

  const closeCityResults = () => {
    if (!cityResults) {
      return;
    }

    cityResults.hidden = true;
    cityResults.innerHTML = "";
  };

  const renderCityResults = (cities) => {
    if (!cityResults) {
      return;
    }

    if (!cities.length) {
      cityResults.innerHTML = `
        <div class="post-event-city-empty">No matching cities found. Please choose a valid city from the list.</div>
      `;
      cityResults.hidden = false;
      return;
    }

    cityResults.innerHTML = cities
      .map((city) => {
        const resultTitle = city.name || "Unknown City";
        const resultCopy = [city.admin1, city.country].filter(Boolean).join(", ");

        return `
          <button
            class="post-event-city-result"
            type="button"
            data-city-name="${escapeHtml(city.name || "")}"
            data-city-label="${escapeHtml(resultCopy ? `${resultTitle}, ${resultCopy}` : resultTitle)}"
          >
            <span class="post-event-city-result-title">${escapeHtml(resultTitle)}</span>
            <span class="post-event-city-result-copy">${escapeHtml(resultCopy || "Select this city")}</span>
          </button>
        `;
      })
      .join("");
    cityResults.hidden = false;

    cityResults.querySelectorAll(".post-event-city-result").forEach((resultButton) => {
      resultButton.addEventListener("click", () => {
        const cityName = String(resultButton.getAttribute("data-city-name") || "").trim();
        const cityLabel = String(resultButton.getAttribute("data-city-label") || cityName).trim();

        if (!cityName) {
          return;
        }

        selectedCity = {
          name: cityName,
          label: cityLabel,
        };

        if (cityInput) {
          cityInput.value = cityName;
          cityInput.classList.remove("is-invalid");
        }

        setErrorMessage("");
        closeCityResults();
      });
    });
  };

  const fetchCitySuggestions = async (query) => {
    const trimmedQuery = String(query || "").trim();

    if (trimmedQuery.length < 2) {
      closeCityResults();
      return;
    }

    citySearchController?.abort();
    citySearchController = new AbortController();

    const requestUrl = new URL(citySearchEndpoint);
    requestUrl.searchParams.set("name", trimmedQuery);
    requestUrl.searchParams.set("count", "6");
    requestUrl.searchParams.set("language", "en");
    requestUrl.searchParams.set("format", "json");

    try {
      const response = await fetch(requestUrl.toString(), {
        signal: citySearchController.signal,
      });

      if (!response.ok) {
        throw new Error("Unable to search cities.");
      }

      const payload = await response.json();
      const results = Array.isArray(payload?.results) ? payload.results : [];
      const filteredResults = results.filter((result) =>
        String(result?.feature_code || "").toUpperCase().startsWith("PPL")
      );

      renderCityResults(filteredResults);
    } catch (error) {
      if (error.name === "AbortError") {
        return;
      }

      if (cityResults) {
        cityResults.innerHTML = `
          <div class="post-event-city-empty">We couldn't load city suggestions right now. Please try again.</div>
        `;
        cityResults.hidden = false;
      }
    }
  };

  cityInput?.addEventListener("input", () => {
    selectedCity = null;
    cityInput.classList.remove("is-invalid");

    if (citySearchDebounce) {
      window.clearTimeout(citySearchDebounce);
    }

    citySearchDebounce = window.setTimeout(() => {
      fetchCitySuggestions(cityInput.value);
    }, 250);
  });

  cityInput?.addEventListener("focus", () => {
    if (String(cityInput.value || "").trim().length >= 2) {
      fetchCitySuggestions(cityInput.value);
    }
  });

  cityInput?.addEventListener("blur", () => {
    window.setTimeout(() => {
      closeCityResults();

      if (cityInput.value.trim() && !selectedCity) {
        cityInput.classList.add("is-invalid");
        setErrorMessage("Please select a valid city from the suggested options.");
      }
    }, 150);
  });

  postEventStartDateInput?.addEventListener("change", syncPostEventDateRange);
  postEventStartDateInput?.addEventListener("input", syncPostEventDateRange);
  postEventEndDateInput?.addEventListener("focus", syncPostEventDateRange);
  postEventEndDateInput?.addEventListener("click", syncPostEventDateRange);

  dateInputs.forEach((input) => {
    const dateFieldWrap = input.closest(".post-event-date-input-wrap");
    const displayInput = dateFieldWrap?.querySelector(".post-event-date-display");

    const syncDisplayValue = () => {
      if (!displayInput) {
        return;
      }

      if (!input.value) {
        displayInput.value = "";
        return;
      }

      const [year, month, day] = input.value.split("-");
      displayInput.value = `${day}/${month}/${year}`;
      displayInput.classList.remove("is-invalid");
    };

    const openDatePicker = () => {
      if (typeof input.showPicker === "function") {
        input.showPicker();
      }
    };

    syncDisplayValue();

    input.addEventListener("change", syncDisplayValue);
    input.addEventListener("focus", openDatePicker);
    input.addEventListener("click", openDatePicker);

    displayInput?.addEventListener("click", openDatePicker);
    displayInput?.addEventListener("focus", openDatePicker);
  });

  const savedDraft = readPostEventDraft();

  if (savedDraft) {
    restoreDraft(savedDraft);
  }

  renderTicketEntries();
  syncPostEventDateRange();

  if (searchParams.get("draft") === "restored") {
    setNoticeMessage("Your event draft is ready. Finish anything you need, then submit when you're ready.");
  }

  window.addEventListener("wots:auth-success", () => {
    setNoticeMessage("You're signed in now. Your event draft is still here, ready to submit.");
  });

  validationTargets.forEach(({ element }) => {
    if (!element) {
      return;
    }

    const clearFieldError = () => {
      element.classList.remove("is-invalid");

      if (errorBox && !postEventForm.querySelector(".is-invalid")) {
        setErrorMessage("");
      }
    };

    element.addEventListener("input", clearFieldError);
    element.addEventListener("change", clearFieldError);
  });

  postEventForm.addEventListener("submit", (event) => {
    event.preventDefault();

    if (isSubmittingEvent) {
      return;
    }

    if (!readUserSession()) {
      savePostEventDraft(buildDraftPayload());
      writePendingLoginRedirect("post-event.html");
      authModalLastTrigger = document.querySelector(".post-event-submit");
      openAuthModal({ intent: "post-event" });
      return;
    }

    const missingFields = validationTargets.filter(({ isMissing }) => isMissing());

    if (missingFields.length) {
      showValidationErrors(missingFields);
      missingFields[0].element?.focus();
      return;
    }

    clearValidationState();

    const formData = new FormData(postEventForm);
    const eventTitleInput = postEventForm.querySelector('input[name="event-title"]');
    const activeUserSession = readUserSession();
    const nextEvent = {
      id: `event-${Date.now()}`,
      createdAt: new Date().toISOString(),
      title: String(
        formData.get("event-title") ||
        eventTitleInput?.value ||
        ""
      ).trim(),
      type: String(formData.get("type-category") || "Event").trim(),
      style: String(formData.get("style-category") || "Open Styles").trim(),
      price: "0",
      startDate: String(formData.get("start-date") || "").trim(),
      endDate: String(formData.get("end-date") || "").trim(),
      venueCity: String(selectedCity?.name || formData.get("venue-city") || "").trim(),
      fullAddress: String(formData.get("full-address") || "").trim(),
      organizerName: String(formData.get("organizer-name") || "").trim(),
      description: String(formData.get("description") || "").trim(),
      image: selectedImageData || defaultEventImage,
      tickets: ticketEntries
        .filter((ticket) => !ticket.isEditing)
        .map((ticket) => ({
          id: String(ticket.id || "").trim(),
          type: String(ticket.type || "").trim(),
          price: String(ticket.price || "").trim(),
        })),
      createdByEmail: String(activeUserSession?.email || "").trim().toLowerCase(),
      createdByName: String(activeUserSession?.name || "").trim(),
      createdByProfileImage: String(activeUserSession?.profileImage || "").trim(),
    };

    const sameEventAlreadySaved = readPostedEvents().some((eventItem) => {
      const sameOwner =
        normalizeDedupeValue(eventItem?.createdByEmail) ===
        normalizeDedupeValue(nextEvent.createdByEmail);
      const sameTitle =
        normalizeDedupeValue(getEventTitle(eventItem)) ===
        normalizeDedupeValue(nextEvent.title);
      const sameType =
        normalizeDedupeValue(getEventType(eventItem)) ===
        normalizeDedupeValue(nextEvent.type);
      const sameStartDate =
        normalizeDedupeValue(eventItem?.startDate) ===
        normalizeDedupeValue(nextEvent.startDate);
      const sameEndDate =
        normalizeDedupeValue(eventItem?.endDate) ===
        normalizeDedupeValue(nextEvent.endDate);
      const sameLocation =
        normalizeDedupeValue(getEventLocation(eventItem)) ===
        normalizeDedupeValue(nextEvent.venueCity || nextEvent.fullAddress);

      return sameOwner && sameTitle && sameType && sameStartDate && sameEndDate && sameLocation;
    });

    if (sameEventAlreadySaved) {
      setNoticeMessage("That event is already posted. We kept the existing listing instead of creating a duplicate.");
      return;
    }

    isSubmittingEvent = true;
    if (submitButton) {
      submitButton.disabled = true;
      submitButton.textContent = "SUBMITTING...";
    }

    const postedEvents = dedupePostedEvents([...readPostedEvents(), nextEvent]);

    try {
      writePostedEvents(postedEvents);
    } catch (error) {
      isSubmittingEvent = false;
      if (submitButton) {
        submitButton.disabled = false;
        submitButton.textContent = "SUBMIT EVENT";
      }
      if (isQuotaExceededError(error)) {
        try {
          const fallbackEvents = postedEvents.map((eventItem, index) =>
            index === postedEvents.length - 1
              ? { ...eventItem, image: defaultEventImage }
              : eventItem
          );

          writePostedEvents(fallbackEvents);
        } catch (fallbackError) {
          isSubmittingEvent = false;
          if (submitButton) {
            submitButton.disabled = false;
            submitButton.textContent = "SUBMIT EVENT";
          }
          setErrorMessage(
            "Storage is full. Clear older posted events or use a smaller image, then try again."
          );
          return;
        }
      } else {
        setErrorMessage("We couldn't save your event. Please try again.");
        return;
      }
    }

    clearPostEventDraft();
    window.location.href = "event.html";
  });
};

initializeAuthModal();
initializeFreshDropsSection();
initializePostEventPage();
initializeEventsPage();
initializeCalendarPage();
initializeTimetablePage();
initializeEventDetailPage();
initializeCartPage();
initializePaymentPage();
initializeAdminLoginPage();
initializeAdminDashboardPage();
initializeMemberDashboardPage();
pruneExpiredPostedEvents();

