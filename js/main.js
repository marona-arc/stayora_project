/* =====================================================================
   Stayora - main.js
   ---------------------------------------------------------------------
   Shared code loaded on EVERY page (after data.js and storage.js):
     - DateUtils      date-only calculations (no daylight-saving bugs)
     - Money          currency formatting with Intl.NumberFormat
     - BookingRules   prices, availability, statuses and cancellation
     - UI             theme switch, header/menu, toasts, favorites,
                      property cards and image fallbacks
   ===================================================================== */

/* ---------------------------------------------------------------------
   DateUtils
   Dates are stored as plain "YYYY-MM-DD" strings. To count nights we
   convert them with Date.UTC, which has no daylight-saving changes, so
   every day is exactly 24 hours long.
   --------------------------------------------------------------------- */
const DateUtils = (function () {
  const DAY_MS = 24 * 60 * 60 * 1000;

  function pad(n) { return String(n).padStart(2, "0"); }

  /* Today's date in the visitor's own time zone, as "YYYY-MM-DD". */
  function todayString() {
    const now = new Date();
    return now.getFullYear() + "-" + pad(now.getMonth() + 1) + "-" + pad(now.getDate());
  }

  /* Check that a string is a real calendar date like "2027-02-28". */
  function isValidDate(value) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(value))) return false;
    const parts = value.split("-").map(Number);
    const d = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2]));
    return d.getUTCFullYear() === parts[0] && d.getUTCMonth() === parts[1] - 1 && d.getUTCDate() === parts[2];
  }

  /* Number of whole days since 1970 for a "YYYY-MM-DD" string. */
  function dayNumber(value) {
    const parts = value.split("-").map(Number);
    return Math.round(Date.UTC(parts[0], parts[1] - 1, parts[2]) / DAY_MS);
  }

  /* Nights = check-out date - check-in date. */
  function nightsBetween(checkIn, checkOut) {
    return dayNumber(checkOut) - dayNumber(checkIn);
  }

  function addDays(value, days) {
    const parts = value.split("-").map(Number);
    const d = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2] + days));
    return d.getUTCFullYear() + "-" + pad(d.getUTCMonth() + 1) + "-" + pad(d.getUTCDate());
  }

  /* Human readable date, e.g. "Mon, 14 Dec 2026". */
  function format(value) {
    if (!isValidDate(value)) return value;
    const parts = value.split("-").map(Number);
    const d = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2]));
    return d.toLocaleDateString("en-GB", {
      weekday: "short", day: "numeric", month: "short", year: "numeric", timeZone: "UTC"
    });
  }

  /* How many minutes a time zone is ahead of UTC at a given moment. */
  function zoneOffsetMinutes(timeZone, utcMillis) {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone: timeZone, hourCycle: "h23",
      year: "numeric", month: "2-digit", day: "2-digit",
      hour: "2-digit", minute: "2-digit", second: "2-digit"
    }).formatToParts(new Date(utcMillis));
    const map = {};
    parts.forEach(function (p) { map[p.type] = p.value; });
    const asUtc = Date.UTC(+map.year, +map.month - 1, +map.day, +map.hour, +map.minute, +map.second);
    return Math.round((asUtc - utcMillis) / 60000);
  }

  /* Convert a local date + time in a destination time zone
     (e.g. "2027-01-10", "14:00", "Europe/Paris") to a real moment
     in time (milliseconds since 1970, UTC). */
  function zonedToUtc(dateValue, timeValue, timeZone) {
    const d = dateValue.split("-").map(Number);
    const t = timeValue.split(":").map(Number);
    const guess = Date.UTC(d[0], d[1] - 1, d[2], t[0], t[1]);
    // First estimate, then correct once in case the offset changed (DST).
    let result = guess - zoneOffsetMinutes(timeZone, guess) * 60000;
    result = guess - zoneOffsetMinutes(timeZone, result) * 60000;
    return result;
  }

  /* Today's date in another time zone, as "YYYY-MM-DD". */
  function todayInZone(timeZone) {
    return new Intl.DateTimeFormat("en-CA", {
      timeZone: timeZone, year: "numeric", month: "2-digit", day: "2-digit"
    }).format(new Date());
  }

  return {
    todayString: todayString, isValidDate: isValidDate, nightsBetween: nightsBetween,
    addDays: addDays, format: format, zonedToUtc: zonedToUtc,
    todayInZone: todayInZone, dayNumber: dayNumber
  };
})();

/* ---------------------------------------------------------------------
   Money
   --------------------------------------------------------------------- */
const Money = (function () {
  /* Format a NUMBER as money in a local currency, e.g. "EGP 4,800". */
  function format(amount, currency) {
    const decimals = (currency === "IDR" || currency === "EGP") ? 0 : 2;
    const showDecimals = decimals > 0 && Math.round(amount) !== amount;
    return new Intl.NumberFormat("en", {
      style: "currency", currency: currency, currencyDisplay: "code",
      minimumFractionDigits: showDecimals ? decimals : 0,
      maximumFractionDigits: showDecimals ? decimals : 0
    }).format(amount).replace(/ /g, " ");
  }

  /* Convert to US dollars using the FIXED demo values in data.js.
     Only used to compare prices (sorting / filter). Not live rates. */
  function toDemoUsd(amount, currency) {
    const rate = StayoraData.demoUsdRates[currency] || 1;
    return amount * rate;
  }

  /* Round to the currency's precision (no cents for EGP and IDR). */
  function round(amount, currency) {
    const factor = (currency === "IDR" || currency === "EGP") ? 1 : 100;
    return Math.round(amount * factor) / factor;
  }

  return { format: format, toDemoUsd: toDemoUsd, round: round };
})();

/* ---------------------------------------------------------------------
   BookingRules - shared by booking, confirmation and account pages
   --------------------------------------------------------------------- */
const BookingRules = (function () {
  /* Subtotal = price per night x nights
     Taxes = subtotal x demo tax rate
     Service fee = subtotal x demo service fee rate
     Total = subtotal + taxes + service fee
     All values are numbers in the property's local currency. */
  function calculatePrice(property, room, nights) {
    const currency = property.currency;
    const subtotal = Money.round(room.price * nights, currency);
    const taxes = Money.round(subtotal * property.taxRate, currency);
    const serviceFee = Money.round(subtotal * property.serviceFeeRate, currency);
    return {
      pricePerNight: room.price, nights: nights, subtotal: subtotal,
      taxes: taxes, serviceFee: serviceFee,
      total: Money.round(subtotal + taxes + serviceFee, currency),
      currency: currency
    };
  }

  /* Do two stays share at least one night? (check-out day is free) */
  function rangesOverlap(startA, endA, startB, endB) {
    return startA < endB && startB < endA; // works with YYYY-MM-DD strings
  }

  /* Check demo availability for one room and date range.
     - blocked dates of the property (maintenance / events)
     - inventory: how many identical units exist. Every night must have
       fewer active bookings than units. Cancelled bookings do not count,
       so cancelling releases the room again. */
  function checkAvailability(property, room, checkIn, checkOut) {
    for (const block of property.blockedDates) {
      // blocked "to" date is inclusive, so compare with the day after
      if (rangesOverlap(checkIn, checkOut, block.from, DateUtils.addDays(block.to, 1))) {
        return { ok: false, reason: "This property is unavailable from " + DateUtils.format(block.from) + " to " + DateUtils.format(block.to) + " (" + block.reason + "). Please choose other dates." };
      }
    }
    const activeBookings = Store.getBookings().filter(function (b) {
      return b.roomId === room.id && b.status !== "cancelled";
    });
    let night = checkIn;
    while (night < checkOut) {
      const nextDay = DateUtils.addDays(night, 1);
      const taken = activeBookings.filter(function (b) {
        return rangesOverlap(night, nextDay, b.checkIn, b.checkOut);
      }).length;
      if (taken >= room.inventory) {
        return { ok: false, reason: "Sorry, the " + room.name + " is fully booked on " + DateUtils.format(night) + " (demo inventory: " + room.inventory + "). Try other dates or another room." };
      }
      night = nextDay;
    }
    return { ok: true };
  }

  /* Status shown to the user. A confirmed booking automatically becomes
     "completed" after its check-out date (destination time zone).
     A cancelled booking always stays cancelled. */
  function effectiveStatus(booking) {
    if (booking.status === "cancelled") return "cancelled";
    const property = StayoraData.getProperty(booking.propertyId);
    const zone = property ? property.timeZone : "UTC";
    const checkOutMoment = DateUtils.zonedToUtc(booking.checkOut, property ? property.checkOutTime : "12:00", zone);
    return Date.now() >= checkOutMoment ? "completed" : "confirmed";
  }

  /* Free cancellation until 24 hours before check-in, using the
     destination's local check-in time and time zone. */
  function cancellationInfo(booking) {
    const property = StayoraData.getProperty(booking.propertyId);
    const status = effectiveStatus(booking);
    if (!property) return { allowed: false, reason: "Property not found." };
    const checkInMoment = DateUtils.zonedToUtc(booking.checkIn, property.checkInTime, property.timeZone);
    const deadline = checkInMoment - 24 * 60 * 60 * 1000;
    const deadlineText = new Date(deadline).toLocaleString("en-GB", {
      timeZone: property.timeZone, day: "numeric", month: "short", year: "numeric",
      hour: "2-digit", minute: "2-digit"
    }) + " (" + property.city + " time)";
    if (status === "cancelled") return { allowed: false, reason: "This booking was cancelled.", deadlineText: deadlineText };
    if (status === "completed") return { allowed: false, reason: "This stay is completed.", deadlineText: deadlineText };
    if (Date.now() > deadline) {
      return { allowed: false, reason: "Free cancellation ended 24 hours before check-in (" + deadlineText + ").", deadlineText: deadlineText };
    }
    return { allowed: true, reason: "Free cancellation until " + deadlineText + ".", deadlineText: deadlineText };
  }

  return {
    calculatePrice: calculatePrice, checkAvailability: checkAvailability,
    effectiveStatus: effectiveStatus, cancellationInfo: cancellationInfo
  };
})();

/* ---------------------------------------------------------------------
   UI helpers
   --------------------------------------------------------------------- */
const UI = (function () {
  const FALLBACK_IMAGE = "assets/images/fallback.svg";

  /* Tiny helper to create an element with attributes and children.
     Text is always added with textContent / text nodes, so data typed
     by users can never inject HTML. */
  function el(tag, attributes, children) {
    const node = document.createElement(tag);
    if (attributes) {
      Object.keys(attributes).forEach(function (name) {
        const value = attributes[name];
        if (value === null || value === undefined || value === false) return;
        if (name === "className") node.className = value;
        else if (name === "text") node.textContent = value;
        else if (name === "html") node.innerHTML = value; // only used with our own constant SVG icons
        else if (name.indexOf("on") === 0 && typeof value === "function") node.addEventListener(name.slice(2), value);
        else node.setAttribute(name, value === true ? "" : value);
      });
    }
    (children || []).forEach(function (child) {
      if (child === null || child === undefined) return;
      node.appendChild(typeof child === "string" ? document.createTextNode(child) : child);
    });
    return node;
  }

  /* Constant SVG icons used by the shared components. */
  const ICONS = {
    heart: '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M12 20.5s-7.5-4.6-9.3-9.2C1.5 8 3.6 4.5 7.1 4.5c2 0 3.5 1.1 4.9 2.9 1.4-1.8 2.9-2.9 4.9-2.9 3.5 0 5.6 3.5 4.4 6.8-1.8 4.6-9.3 9.2-9.3 9.2z"/></svg>',
    star: '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M12 2.8l2.8 5.8 6.4.9-4.6 4.5 1.1 6.3L12 17.3 6.3 20.3l1.1-6.3L2.8 9.5l6.4-.9z"/></svg>',
    pin: '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M12 22s7-6.1 7-12a7 7 0 1 0-14 0c0 5.9 7 12 7 12z" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="10" r="2.6" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>',
    guests: '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><circle cx="9" cy="8" r="3.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M2.5 20c.6-3.6 3.3-5.5 6.5-5.5s5.9 1.9 6.5 5.5M16 4.8a3.5 3.5 0 0 1 0 6.4M18 14.8c2 .7 3.2 2.5 3.5 5.2" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>'
  };

  /* ---------- Theme ---------- */

  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    document.querySelectorAll("[data-theme-toggle]").forEach(function (button) {
      const isDark = theme === "dark";
      button.setAttribute("aria-pressed", String(isDark));
      button.setAttribute("aria-label", isDark ? "Switch to light theme" : "Switch to dark theme");
      button.setAttribute("title", isDark ? "Light theme" : "Dark theme");
    });
  }

  function initTheme() {
    applyTheme(Store.getTheme());
    // Event delegation: any element with data-theme-toggle switches the theme.
    document.addEventListener("click", function (event) {
      const button = event.target.closest("[data-theme-toggle]");
      if (!button) return;
      const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
      Store.saveTheme(next);
      applyTheme(next);
    });
  }

  /* ---------- Header: active link, mobile menu, account state ---------- */

  function initHeader() {
    // 1. Highlight the link of the current page.
    const page = document.body.getAttribute("data-page");
    document.querySelectorAll("[data-nav]").forEach(function (link) {
      if (link.getAttribute("data-nav") === page) {
        link.classList.add("is-active");
        link.setAttribute("aria-current", "page");
      }
    });

    // 2. Hamburger menu for small screens.
    document.querySelectorAll("[data-menu-toggle]").forEach(function (button) {
      const menu = document.getElementById(button.getAttribute("aria-controls"));
      if (!menu) return;
      button.addEventListener("click", function () {
        const open = button.getAttribute("aria-expanded") !== "true";
        button.setAttribute("aria-expanded", String(open));
        button.setAttribute("aria-label", open ? "Close menu" : "Open menu");
        menu.classList.toggle("is-open", open);
        document.body.classList.toggle("menu-open", open);
      });
      // Close the menu with the Escape key.
      document.addEventListener("keydown", function (event) {
        if (event.key === "Escape" && menu.classList.contains("is-open")) {
          button.click();
          button.focus();
        }
      });
    });

    // 3. Account links: "Log in" for guests, "My Account" for users.
    const user = Store.getCurrentUser();
    document.querySelectorAll("[data-account-link]").forEach(function (link) {
      const label = link.querySelector("[data-account-label]");
      if (user) {
        link.setAttribute("href", "account.html");
        if (label) label.textContent = "My Account";
        link.setAttribute("aria-label", "My Account (" + user.name + ")");
        link.setAttribute("title", "My Account");
      } else {
        link.setAttribute("href", "auth.html");
        if (label) label.textContent = "Log in";
        link.setAttribute("aria-label", "Log in or create an account");
        link.setAttribute("title", "Log in");
      }
    });

    // 4. Logout buttons are only shown to logged-in users.
    document.querySelectorAll("[data-logout]").forEach(function (button) {
      button.hidden = !user;
      button.addEventListener("click", function () {
        Store.logout();
        toast("You have been logged out.", "info");
        window.setTimeout(function () { window.location.href = "index.html"; }, 600);
      });
    });

    // 5. Footer year.
    document.querySelectorAll("[data-year]").forEach(function (node) {
      node.textContent = new Date().getFullYear();
    });
  }

  /* ---------- Toast messages (instead of alert pop-ups) ---------- */

  function toast(message, type) {
    let region = document.getElementById("toast-region");
    if (!region) {
      region = el("div", { id: "toast-region", className: "toast-region", role: "status", "aria-live": "polite" });
      document.body.appendChild(region);
    }
    const item = el("div", { className: "toast toast--" + (type || "success"), text: message });
    region.appendChild(item);
    window.setTimeout(function () { item.classList.add("is-leaving"); }, 3200);
    window.setTimeout(function () { item.remove(); }, 3600);
  }

  /* ---------- Favorites (heart buttons) ---------- */

  function updateHeart(button, saved) {
    const name = button.getAttribute("data-fav-name") || "this stay";
    button.classList.toggle("is-saved", saved);
    button.setAttribute("aria-pressed", String(saved));
    button.setAttribute("aria-label", (saved ? "Remove " : "Save ") + name + (saved ? " from favorites" : " to favorites"));
  }

  /* Refresh every heart on the page (keeps all copies in sync). */
  function refreshHearts() {
    document.querySelectorAll("[data-fav-id]").forEach(function (button) {
      updateHeart(button, Store.isFavorite(button.getAttribute("data-fav-id")));
    });
  }

  function heartButton(property, extraClass) {
    const button = el("button", {
      type: "button", className: "fav-btn " + (extraClass || ""),
      "data-fav-id": property.id, "data-fav-name": property.name, html: ICONS.heart
    });
    updateHeart(button, Store.isFavorite(property.id));
    return button;
  }

  function initFavorites() {
    document.addEventListener("click", function (event) {
      const button = event.target.closest("[data-fav-id]");
      if (!button) return;
      event.preventDefault();
      const id = button.getAttribute("data-fav-id");
      const saved = Store.toggleFavorite(id);
      refreshHearts();
      const name = button.getAttribute("data-fav-name") || "Stay";
      toast(saved ? name + " saved to your favorites." : name + " removed from favorites.", saved ? "success" : "info");
      document.dispatchEvent(new CustomEvent("favorites:changed", { detail: { id: id, saved: saved } }));
    });
  }

  /* ---------- Images ---------- */

  function useFallback(img) {
    // Stop if the placeholder itself failed, so we never loop.
    if (img.src.indexOf(FALLBACK_IMAGE) !== -1) return;
    img.setAttribute("data-fallback-used", "true");
    img.loading = "eager"; // a lazy image below the screen would otherwise stay blank
    img.src = FALLBACK_IMAGE;
  }

  /* If a photo cannot load (offline, blocked network), show a neat
     local placeholder instead of a broken-image icon. */
  function initImageFallbacks() {
    document.addEventListener("error", function (event) {
      if (event.target && event.target.tagName === "IMG") useFallback(event.target);
    }, true);
    // Images that already failed before this script ran:
    document.querySelectorAll("img").forEach(function (img) {
      if (img.complete && img.naturalWidth === 0 && img.getAttribute("src")) useFallback(img);
    });
  }

  function image(id, width, height, alt, lazy) {
    return el("img", {
      src: StayoraData.photo(id, width, height), alt: alt || "",
      width: width, height: height, loading: lazy === false ? "eager" : "lazy", decoding: "async"
    });
  }

  /* ---------- Ratings ---------- */

  function stars(rating) {
    const wrapper = el("span", { className: "stars", "aria-label": rating + " out of 5 stars", role: "img" });
    for (let i = 1; i <= 5; i++) {
      wrapper.appendChild(el("span", { className: "stars__star" + (i <= Math.round(rating) ? " is-on" : ""), html: ICONS.star }));
    }
    return wrapper;
  }

  function ratingBadge(propertyId) {
    const summary = Store.getRatingSummary(propertyId);
    return el("span", { className: "rating-badge" }, [
      el("span", { className: "rating-badge__icon", html: ICONS.star }),
      el("strong", { text: summary.average.toFixed(1) }),
      el("span", { className: "muted", text: "(" + summary.count + " reviews)" })
    ]);
  }

  /* ---------- Property card (Explore, Favorites, Destinations) ---------- */

  function stayCard(property, options) {
    const opts = options || {};
    const detailsUrl = "details.html?id=" + encodeURIComponent(property.id) + (opts.query || "");
    const amenities = el("ul", { className: "card__amenities", "aria-label": "Key amenities" },
      property.amenities.slice(0, 3).map(function (a) { return el("li", { text: a }); }));

    const actions = [
      el("a", { className: "btn btn--primary btn--sm", href: detailsUrl, text: "View Details",
        "aria-label": "View details of " + property.name })
    ];
    if (opts.bookButton) {
      actions.push(el("a", { className: "btn btn--ghost btn--sm", href: "booking.html?id=" + property.id + "&room=" + property.rooms[0].id,
        text: "Book Now", "aria-label": "Book " + property.name }));
    }

    return el("article", { className: "stay-card", "data-id": property.id }, [
      el("div", { className: "stay-card__media" }, [
        el("a", { href: detailsUrl, tabindex: "-1", "aria-hidden": "true" }, [image(property.image, 640, 440, property.imageAlt)]),
        el("span", { className: "stay-card__type", text: property.type }),
        heartButton(property, "stay-card__fav")
      ]),
      el("div", { className: "stay-card__body" }, [
        el("p", { className: "stay-card__location" }, [
          el("span", { html: ICONS.pin }), property.city + ", " + property.country
        ]),
        el("h3", { className: "stay-card__title" }, [el("a", { href: detailsUrl, text: property.name })]),
        ratingBadge(property.id),
        amenities,
        el("div", { className: "stay-card__footer" }, [
          el("p", { className: "stay-card__price" }, [
            el("span", { className: "muted", text: "from " }),
            el("strong", { text: Money.format(property.priceFrom, property.currency) }),
            el("span", { className: "muted", text: " / night" })
          ]),
          el("div", { className: "stay-card__actions" }, actions)
        ])
      ])
    ]);
  }

  /* Read the query string, e.g. ?id=stay-01 -> getParam("id") = "stay-01". */
  function getParam(name) {
    return new URLSearchParams(window.location.search).get(name);
  }

  /* Show a message under a form field and mark it invalid. */
  function setFieldError(input, message) {
    const id = input.id + "-error";
    let box = document.getElementById(id);
    if (!box) {
      box = el("p", { id: id, className: "field-error", role: "alert" });
      input.closest(".field") ? input.closest(".field").appendChild(box) : input.insertAdjacentElement("afterend", box);
    }
    box.textContent = message || "";
    box.hidden = !message;
    if (message) {
      input.setAttribute("aria-invalid", "true");
      input.setAttribute("aria-describedby", id);
    } else {
      input.removeAttribute("aria-invalid");
    }
  }

  function clearErrors(form) {
    form.querySelectorAll(".field-error").forEach(function (box) { box.textContent = ""; box.hidden = true; });
    form.querySelectorAll("[aria-invalid]").forEach(function (input) { input.removeAttribute("aria-invalid"); });
  }

  /* Price breakdown table used on details, booking and confirmation.
     "price" is the object returned by BookingRules.calculatePrice. */
  function priceTable(price, propertyName, roomName) {
    const c = price.currency;
    function row(label, value, className) {
      return el("tr", { className: className || null }, [el("th", { scope: "row", text: label }), el("td", { text: value })]);
    }
    const rows = [];
    if (propertyName) rows.push(row("Property", propertyName));
    if (roomName) rows.push(row("Room", roomName));
    rows.push(row("Price per night", Money.format(price.pricePerNight, c)));
    rows.push(row("Nights", String(price.nights)));
    rows.push(row("Subtotal", Money.format(price.subtotal, c)));
    rows.push(row("Taxes (demo 10%)", Money.format(price.taxes, c)));
    rows.push(row("Service fee (demo 5%)", Money.format(price.serviceFee, c)));
    rows.push(row("Total (" + c + ")", Money.format(price.total, c), "total"));
    return el("table", { className: "price-table" }, [
      el("caption", { className: "visually-hidden", text: "Price breakdown in " + c }),
      el("tbody", null, rows)
    ]);
  }

  return {
    el: el, ICONS: ICONS, toast: toast, priceTable: priceTable, image: image, stars: stars,
    ratingBadge: ratingBadge, stayCard: stayCard, heartButton: heartButton,
    refreshHearts: refreshHearts, getParam: getParam,
    setFieldError: setFieldError, clearErrors: clearErrors,
    initTheme: initTheme, initHeader: initHeader, initFavorites: initFavorites,
    initImageFallbacks: initImageFallbacks
  };
})();

/* Start the shared behaviour as soon as the page structure is ready. */
document.addEventListener("DOMContentLoaded", function () {
  UI.initTheme();
  UI.initHeader();
  UI.initFavorites();
  UI.initImageFallbacks();
  UI.refreshHearts();
});
