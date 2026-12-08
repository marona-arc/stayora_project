/* =====================================================================
   Stayora - home.js
   Behaviour of the homepage (index.html):
     1. "Book Now" search dialog -> explore.html with the search values
     2. FAQ accordion
     3. Testimonials carousel (arrows + dots)
     4. Destination slider (previous / next / open destination)
     5. Share button in the footer
   ===================================================================== */

document.addEventListener("DOMContentLoaded", function () {
  initSearchDialog();
  initFaq();
  initTestimonials();
  initDestinationSlider();
  initShareButton();
});

/* ---------- 1. Search dialog ---------- */
function initSearchDialog() {
  const dialog = document.getElementById("search-dialog");
  const openButton = document.getElementById("open-search");
  const closeButton = document.getElementById("close-search");
  const form = document.getElementById("search-form");
  const checkIn = document.getElementById("search-checkin");
  const checkOut = document.getElementById("search-checkout");

  // Suggestions: countries, cities and property names from data.js
  const suggestions = new Set();
  StayoraData.countries.forEach(function (c) {
    suggestions.add(c.name);
    c.cities.forEach(function (city) { suggestions.add(city); });
  });
  StayoraData.properties.forEach(function (p) { suggestions.add(p.name); });
  const list = document.getElementById("search-suggestions");
  suggestions.forEach(function (value) { list.appendChild(UI.el("option", { value: value })); });

  // Dates cannot be in the past.
  const today = DateUtils.todayString();
  checkIn.min = today;
  checkOut.min = DateUtils.addDays(today, 1);
  checkIn.addEventListener("change", function () {
    if (DateUtils.isValidDate(checkIn.value)) checkOut.min = DateUtils.addDays(checkIn.value, 1);
  });

  openButton.addEventListener("click", function () {
    dialog.showModal();
    document.getElementById("search-destination").focus();
  });
  closeButton.addEventListener("click", function () { dialog.close(); });
  // Clicking the dark backdrop closes the dialog too.
  dialog.addEventListener("click", function (event) {
    if (event.target === dialog) dialog.close();
  });

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    UI.clearErrors(form);
    const adults = document.getElementById("search-adults");
    const children = document.getElementById("search-children");
    let valid = true;

    // Dates are optional, but if one is given both must be valid.
    if (checkIn.value || checkOut.value) {
      if (!DateUtils.isValidDate(checkIn.value)) {
        UI.setFieldError(checkIn, "Choose a check-in date."); valid = false;
      } else if (checkIn.value < today) {
        UI.setFieldError(checkIn, "Check-in cannot be in the past."); valid = false;
      }
      if (!DateUtils.isValidDate(checkOut.value)) {
        UI.setFieldError(checkOut, "Choose a check-out date."); valid = false;
      } else if (DateUtils.isValidDate(checkIn.value) && checkOut.value <= checkIn.value) {
        UI.setFieldError(checkOut, "Check-out must be at least one night after check-in."); valid = false;
      }
    }
    const adultCount = Number(adults.value);
    const childCount = Number(children.value);
    if (!Number.isInteger(adultCount) || adultCount < 1 || adultCount > 10) {
      UI.setFieldError(adults, "At least 1 adult (maximum 10)."); valid = false;
    }
    if (!Number.isInteger(childCount) || childCount < 0 || childCount > 10) {
      UI.setFieldError(children, "Enter 0 to 10 children."); valid = false;
    }
    if (!valid) return;

    // Keep the search in the URL so Explore (and the back button) can read it.
    const params = new URLSearchParams();
    const query = document.getElementById("search-destination").value.trim();
    if (query) params.set("q", query);
    if (checkIn.value) params.set("checkIn", checkIn.value);
    if (checkOut.value) params.set("checkOut", checkOut.value);
    params.set("adults", adultCount);
    params.set("children", childCount);
    window.location.href = "explore.html?" + params.toString();
  });
}

/* ---------- 2. FAQ accordion ---------- */
function initFaq() {
  document.querySelectorAll(".h-faq__q button").forEach(function (button) {
    button.addEventListener("click", function () {
      const answer = document.getElementById(button.getAttribute("aria-controls"));
      const open = button.getAttribute("aria-expanded") === "true";
      button.setAttribute("aria-expanded", String(!open));
      answer.hidden = open;
    });
  });
}

/* ---------- 3. Testimonials ---------- */

/* A round avatar with the reviewer's initials, drawn as an SVG image.
   (We do not use photos of real people for fictional reviewers.) */
function initialsAvatar(name, colorIndex) {
  const colors = ["#C79A4B", "#6E8B74", "#7B6FA8", "#C46A5A", "#4F7EA8", "#8C7A5B", "#5D9C9C", "#B0687F"];
  const initials = name.split(" ").map(function (part) { return part.charAt(0); }).join("").slice(0, 2).toUpperCase();
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="150" height="150" viewBox="0 0 150 150">' +
    '<rect width="150" height="150" fill="' + colors[colorIndex % colors.length] + '"/>' +
    '<text x="75" y="92" font-family="Georgia, serif" font-size="52" fill="#FFFFFF" text-anchor="middle">' + initials + "</text></svg>";
  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
}

/* "6 months ago" style text from a YYYY-MM-DD date. */
function timeAgo(dateValue) {
  const days = DateUtils.dayNumber(DateUtils.todayString()) - DateUtils.dayNumber(dateValue);
  if (days < 1) return "today";
  if (days < 30) return days + (days === 1 ? " day ago" : " days ago");
  const months = Math.round(days / 30);
  if (months < 12) return months + (months === 1 ? " month ago" : " months ago");
  const years = Math.round(months / 12);
  return years + (years === 1 ? " year ago" : " years ago");
}

function initTestimonials() {
  const track = document.getElementById("testimonial-track");
  const dotsBox = document.getElementById("testimonial-dots");
  // Eight five-star reviews from the demo data (one per property, short ones).
  const picked = [];
  StayoraData.properties.forEach(function (property) {
    const review = StayoraData.reviews.find(function (r) {
      return r.propertyId === property.id && r.rating === 5 && r.comment.length <= 105;
    });
    if (review && picked.length < 8) picked.push({ review: review, property: property });
  });
  const pageCount = Math.ceil(picked.length / 2);
  // The Figma design shows the third page as active (pill in third position).
  let current = Math.min(2, pageCount - 1);

  const quoteIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 18v-5.5C4 8.4 6.3 6 10 5.5v2.6C8.1 8.6 7.2 9.7 7.1 11.5H10V18H4zm10 0v-5.5c0-4.1 2.3-6.5 6-7v2.6c-1.9.5-2.8 1.6-2.9 3.4H20V18h-6z"/></svg>';

  function renderPage() {
    track.innerHTML = "";
    picked.slice(current * 2, current * 2 + 2).forEach(function (item, index) {
      const starsBox = UI.el("span", { className: "h-tcard__stars", role: "img", "aria-label": item.review.rating + " out of 5 stars" });
      for (let i = 0; i < 5; i++) starsBox.appendChild(UI.el("span", { html: UI.ICONS.star }));
      track.appendChild(UI.el("article", { className: "h-tcard" }, [
        UI.el("img", { className: "h-tcard__avatar", src: initialsAvatar(item.review.author, current * 2 + index), alt: "", width: "74", height: "74" }),
        UI.el("h3", { className: "h-tcard__name", text: item.review.author }),
        UI.el("p", { className: "h-tcard__meta" }, [
          "Stayed in " + item.property.city,
          UI.el("strong", { text: item.property.type })
        ]),
        starsBox,
        UI.el("p", { className: "h-tcard__time", text: timeAgo(item.review.date) }),
        UI.el("p", { className: "h-tcard__quote", text: item.review.comment }),
        UI.el("a", { className: "h-tcard__badge", href: "details.html?id=" + item.property.id + "#reviews",
          "aria-label": "Read reviews of " + item.property.name, html: quoteIcon })
      ]));
    });
    dotsBox.querySelectorAll(".h-dot").forEach(function (dot, index) {
      dot.setAttribute("aria-current", String(index === current));
    });
  }

  for (let i = 0; i < pageCount; i++) {
    dotsBox.appendChild(UI.el("button", {
      type: "button", className: "h-dot", "aria-label": "Show testimonials page " + (i + 1),
      onclick: function () { current = i; renderPage(); }
    }));
  }
  document.getElementById("testimonial-prev").addEventListener("click", function () {
    current = (current - 1 + pageCount) % pageCount; renderPage();
  });
  document.getElementById("testimonial-next").addEventListener("click", function () {
    current = (current + 1) % pageCount; renderPage();
  });
  renderPage();
}

/* ---------- 4. Destination slider ---------- */
function initDestinationSlider() {
  const countries = StayoraData.countries;
  let index = 1; // France in the centre, like the Figma composition (indicator at x = 304)
  const mainLink = document.getElementById("slider-main");
  const mainImg = document.getElementById("slider-main-img");
  const prevImg = document.getElementById("slider-prev-img");
  const nextImg = document.getElementById("slider-next-img");
  const name = document.getElementById("slider-name");
  const indicator = document.getElementById("slider-indicator");
  const prevButton = document.getElementById("slider-prev");
  const nextButton = document.getElementById("slider-next");

  function at(offset) {
    return countries[(index + offset + countries.length) % countries.length];
  }

  function render() {
    const country = at(0);
    mainImg.src = StayoraData.photo(country.image, 663, 467);
    mainImg.alt = country.imageAlt;
    mainImg.removeAttribute("data-fallback-used");
    prevImg.src = StayoraData.photo(at(-1).image, 451, 317);
    prevImg.removeAttribute("data-fallback-used");
    nextImg.src = StayoraData.photo(at(1).image, 663, 467);
    nextImg.removeAttribute("data-fallback-used");
    name.textContent = country.id === "uae" ? "UAE" : country.name;
    mainLink.href = "explore.html?country=" + encodeURIComponent(country.name);
    mainLink.setAttribute("aria-label", "Explore stays in " + country.name);
    prevButton.setAttribute("aria-label", "Previous destination: " + at(-1).name);
    nextButton.setAttribute("aria-label", "Next destination: " + at(1).name);
    // Indicator positions along the line: 88, 304, 520 ... (216 px apart)
    indicator.style.left = (88 + index * 216) + "px";
  }

  prevButton.addEventListener("click", function () { index = (index - 1 + countries.length) % countries.length; render(); });
  nextButton.addEventListener("click", function () { index = (index + 1) % countries.length; render(); });
  render();
}

/* ---------- 5. Share button ---------- */
function initShareButton() {
  const button = document.getElementById("share-page");
  button.addEventListener("click", function () {
    const url = window.location.href.split("#")[0];
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(url).then(function () {
        UI.toast("Link copied to your clipboard.");
      }, function () {
        UI.toast("Copy this link: " + url, "info");
      });
    } else {
      UI.toast("Copy this link: " + url, "info");
    }
  });
}
