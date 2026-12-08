/* =====================================================================
   Stayora - explore.js
   Search, filters, sorting, List / Map view for explore.html.

   The current search is stored in the URL (URLSearchParams), e.g.
   explore.html?q=paris&type=Hotel&sort=price-asc
   so a search can be bookmarked, refreshed or shared, and links from
   the homepage and the destinations page open filtered results.
   ===================================================================== */

document.addEventListener("DOMContentLoaded", function () {
  const params = new URLSearchParams(window.location.search);

  /* ---------- References to the form controls ---------- */
  const searchForm = document.getElementById("explore-search");
  const q = document.getElementById("q");
  const checkIn = document.getElementById("checkIn");
  const checkOut = document.getElementById("checkOut");
  const adults = document.getElementById("adults");
  const children = document.getElementById("children");
  const country = document.getElementById("f-country");
  const city = document.getElementById("f-city");
  const typesBox = document.getElementById("f-types");
  const minPrice = document.getElementById("f-min");
  const maxPrice = document.getElementById("f-max");
  const rating = document.getElementById("f-rating");
  const guests = document.getElementById("f-guests");
  const available = document.getElementById("f-available");
  const amenitiesBox = document.getElementById("f-amenities");
  const sort = document.getElementById("sort");
  const list = document.getElementById("results-list");
  const emptyState = document.getElementById("empty-state");
  const count = document.getElementById("results-count");
  const heading = document.getElementById("results-heading");
  const mapView = document.getElementById("map-view");
  const listBtn = document.getElementById("list-view-btn");
  const mapBtn = document.getElementById("map-view-btn");
  let view = "list";
  let mapReady = false;

  /* ---------- Build the filter options from data.js ---------- */
  StayoraData.countries.forEach(function (c) {
    country.appendChild(UI.el("option", { value: c.name, text: c.name }));
  });

  function fillCities() {
    const selected = country.value;
    const previous = city.value;
    city.innerHTML = "";
    city.appendChild(UI.el("option", { value: "", text: "All destinations" }));
    StayoraData.countries.forEach(function (c) {
      if (selected && c.name !== selected) return;
      c.cities.forEach(function (name) { city.appendChild(UI.el("option", { value: name, text: name })); });
    });
    city.value = Array.from(city.options).some(function (o) { return o.value === previous; }) ? previous : "";
  }

  function checkboxList(box, values, name) {
    values.forEach(function (value, index) {
      const id = name + "-" + index;
      box.appendChild(UI.el("label", { className: "checkbox", for: id }, [
        UI.el("input", { type: "checkbox", id: id, value: value, name: name }),
        value
      ]));
    });
  }
  checkboxList(typesBox, StayoraData.propertyTypes, "type");
  checkboxList(amenitiesBox, StayoraData.amenityList, "amenity");

  // Search suggestions
  const suggestions = document.getElementById("q-suggestions");
  const words = new Set();
  StayoraData.properties.forEach(function (p) { words.add(p.name); words.add(p.city); words.add(p.country); words.add(p.area); });
  words.forEach(function (w) { suggestions.appendChild(UI.el("option", { value: w })); });

  /* ---------- Read the URL into the form ---------- */
  function readParams() {
    q.value = params.get("q") || "";
    checkIn.value = params.get("checkIn") || "";
    checkOut.value = params.get("checkOut") || "";
    adults.value = params.get("adults") || "2";
    children.value = params.get("children") || "0";
    country.value = params.get("country") || "";
    fillCities();
    city.value = params.get("city") || "";
    const types = (params.get("type") || "").split(",");
    typesBox.querySelectorAll("input").forEach(function (box) { box.checked = types.indexOf(box.value) !== -1; });
    const amenities = (params.get("amenities") || "").split(",");
    amenitiesBox.querySelectorAll("input").forEach(function (box) { box.checked = amenities.indexOf(box.value) !== -1; });
    minPrice.value = params.get("min") || "";
    maxPrice.value = params.get("max") || "";
    rating.value = params.get("rating") || "0";
    guests.value = params.get("guests") || "";
    // If dates come from a search, show only available stays by default.
    available.checked = params.has("available") ? params.get("available") === "1" : Boolean(params.get("checkIn") && params.get("checkOut"));
    sort.value = params.get("sort") || "recommended";
    if (params.get("view") === "map") view = "map";
  }

  /* ---------- Write the form back into the URL ---------- */
  function writeParams() {
    const out = new URLSearchParams();
    if (q.value.trim()) out.set("q", q.value.trim());
    if (checkIn.value) out.set("checkIn", checkIn.value);
    if (checkOut.value) out.set("checkOut", checkOut.value);
    out.set("adults", adults.value || "2");
    out.set("children", children.value || "0");
    if (country.value) out.set("country", country.value);
    if (city.value) out.set("city", city.value);
    const types = checkedValues(typesBox);
    if (types.length) out.set("type", types.join(","));
    const amenities = checkedValues(amenitiesBox);
    if (amenities.length) out.set("amenities", amenities.join(","));
    if (minPrice.value) out.set("min", minPrice.value);
    if (maxPrice.value) out.set("max", maxPrice.value);
    if (rating.value !== "0") out.set("rating", rating.value);
    if (guests.value) out.set("guests", guests.value);
    out.set("available", available.checked ? "1" : "0");
    if (sort.value !== "recommended") out.set("sort", sort.value);
    if (view === "map") out.set("view", "map");
    history.replaceState(null, "", "explore.html?" + out.toString());
  }

  function checkedValues(box) {
    return Array.from(box.querySelectorAll("input:checked")).map(function (input) { return input.value; });
  }

  /* Do the dates in the search bar make a valid stay? */
  function validDates() {
    return DateUtils.isValidDate(checkIn.value) && DateUtils.isValidDate(checkOut.value) &&
      checkOut.value > checkIn.value && checkIn.value >= DateUtils.todayString();
  }

  /* ---------- The filtering itself ---------- */
  function matchesSearch(property, text) {
    if (!text) return true;
    const countryInfo = StayoraData.getCountry(property.country);
    // Case-insensitive search in name, country, city and area
    const haystack = [property.name, property.country, property.city, property.area, countryInfo ? countryInfo.id : ""]
      .join(" ").toLowerCase();
    return text.toLowerCase().split(/\s+/).every(function (word) { return haystack.indexOf(word) !== -1; });
  }

  function getResults() {
    const text = q.value.trim();
    const types = checkedValues(typesBox);
    const amenities = checkedValues(amenitiesBox);
    const min = minPrice.value === "" ? 0 : Number(minPrice.value);
    const max = maxPrice.value === "" ? Infinity : Number(maxPrice.value);
    const minRating = Number(rating.value);
    const guestCount = guests.value ? Number(guests.value) : Number(adults.value || 1) + Number(children.value || 0);
    const checkDates = available.checked && validDates();

    // Every condition must be true for a property to stay in the list.
    const results = StayoraData.properties.filter(function (p) {
      if (!matchesSearch(p, text)) return false;
      if (country.value && p.country !== country.value) return false;
      if (city.value && p.city !== city.value) return false;
      if (types.length && types.indexOf(p.type) === -1) return false;
      const usd = Money.toDemoUsd(p.priceFrom, p.currency);
      if (usd < min || usd > max) return false;
      if (Store.getRatingSummary(p.id).average < minRating) return false;
      if (!amenities.every(function (a) { return p.amenities.indexOf(a) !== -1; })) return false;
      const roomsForGroup = p.rooms.filter(function (r) { return r.maxGuests >= guestCount; });
      if (roomsForGroup.length === 0) return false;
      if (checkDates) {
        const free = roomsForGroup.some(function (room) {
          return BookingRules.checkAvailability(p, room, checkIn.value, checkOut.value).ok;
        });
        if (!free) return false;
      }
      return true;
    });

    // Sorting: prices are compared in demo US dollars (different currencies).
    results.sort(function (a, b) {
      switch (sort.value) {
        case "price-asc": return Money.toDemoUsd(a.priceFrom, a.currency) - Money.toDemoUsd(b.priceFrom, b.currency);
        case "price-desc": return Money.toDemoUsd(b.priceFrom, b.currency) - Money.toDemoUsd(a.priceFrom, a.currency);
        case "rating": return Store.getRatingSummary(b.id).average - Store.getRatingSummary(a.id).average || b.popularity - a.popularity;
        case "popular": return b.popularity - a.popularity;
        default: // recommended: featured stays first, then a mix of rating and popularity
          return (Number(b.featured) - Number(a.featured)) ||
            (Store.getRatingSummary(b.id).average * 20 + b.popularity) - (Store.getRatingSummary(a.id).average * 20 + a.popularity);
      }
    });
    return results;
  }

  /* Text added to "View details" links so dates and guests are kept. */
  function tripQuery() {
    const extra = new URLSearchParams();
    if (validDates()) { extra.set("checkIn", checkIn.value); extra.set("checkOut", checkOut.value); }
    extra.set("adults", adults.value || "2");
    extra.set("children", children.value || "0");
    return "&" + extra.toString();
  }

  /* ---------- Show the results ---------- */
  function render() {
    const results = getResults();
    const query = tripQuery();

    // Heading that describes the search
    if (q.value.trim()) heading.textContent = "Results for “" + q.value.trim() + "”";
    else if (city.value) heading.textContent = "Stays in " + city.value;
    else if (country.value) heading.textContent = "Stays in " + country.value;
    else heading.textContent = "All stays";
    count.textContent = results.length + (results.length === 1 ? " stay found" : " stays found");

    document.getElementById("f-available-hint").hidden = validDates();

    list.innerHTML = "";
    results.forEach(function (property) { list.appendChild(UI.stayCard(property, { query: query })); });

    const none = results.length === 0;
    emptyState.hidden = !none;
    list.hidden = view !== "list" || none;
    mapView.hidden = view !== "map";

    if (view === "map") {
      if (!mapReady) {
        StayMap.init(document.getElementById("map-canvas"), document.getElementById("map-preview"));
        mapReady = true;
      }
      StayMap.update(results, query);
    }
    writeParams();
  }

  function setView(next) {
    view = next;
    listBtn.classList.toggle("is-active", view === "list");
    mapBtn.classList.toggle("is-active", view === "map");
    listBtn.setAttribute("aria-pressed", String(view === "list"));
    mapBtn.setAttribute("aria-pressed", String(view === "map"));
    render();
  }

  /* ---------- Clear filters (keeps the search text and dates) ---------- */
  function clearFilters() {
    q.value = "";
    country.value = "";
    fillCities();
    city.value = "";
    typesBox.querySelectorAll("input").forEach(function (box) { box.checked = false; });
    amenitiesBox.querySelectorAll("input").forEach(function (box) { box.checked = false; });
    minPrice.value = "";
    maxPrice.value = "";
    rating.value = "0";
    guests.value = "";
    available.checked = false;
    sort.value = "recommended";
    render();
    UI.toast("Filters cleared.", "info");
  }

  /* ---------- Event listeners ---------- */
  searchForm.addEventListener("submit", function (event) {
    event.preventDefault();
    UI.clearErrors(searchForm);
    let ok = true;
    if (checkIn.value || checkOut.value) {
      if (!DateUtils.isValidDate(checkIn.value) || checkIn.value < DateUtils.todayString()) {
        UI.setFieldError(checkIn, "Choose a check-in date from today."); ok = false;
      }
      if (!DateUtils.isValidDate(checkOut.value) || checkOut.value <= checkIn.value) {
        UI.setFieldError(checkOut, "Check-out must be after check-in."); ok = false;
      }
    }
    if (Number(adults.value) < 1) { UI.setFieldError(adults, "At least 1 adult."); ok = false; }
    if (Number(children.value) < 0) { UI.setFieldError(children, "Cannot be negative."); ok = false; }
    if (!ok) return;
    if (validDates()) available.checked = true;
    render();
  });

  // Filters update the results immediately ("change" covers selects and checkboxes).
  document.getElementById("filters-panel").addEventListener("change", function (event) {
    if (event.target === country) fillCities();
    render();
  });
  [minPrice, maxPrice, guests].forEach(function (input) { input.addEventListener("input", render); });
  sort.addEventListener("change", render);
  document.getElementById("clear-filters").addEventListener("click", clearFilters);
  document.getElementById("empty-clear").addEventListener("click", clearFilters);
  listBtn.addEventListener("click", function () { setView("list"); });
  mapBtn.addEventListener("click", function () { setView("map"); });

  // Map controls
  document.querySelectorAll("[data-region]").forEach(function (button) {
    button.addEventListener("click", function () {
      document.querySelectorAll("[data-region]").forEach(function (b) {
        b.classList.toggle("is-active", b === button);
        b.setAttribute("aria-pressed", String(b === button));
      });
      StayMap.showRegion(button.getAttribute("data-region"));
    });
  });
  document.getElementById("zoom-in").addEventListener("click", function () { StayMap.zoom(0.7); });
  document.getElementById("zoom-out").addEventListener("click", function () { StayMap.zoom(1 / 0.7); });

  // Collapsible filters on small screens
  const filters = document.getElementById("filters");
  const toggle = document.getElementById("filters-toggle");
  toggle.addEventListener("click", function () {
    const open = !filters.classList.contains("is-open");
    filters.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.textContent = open ? "Hide filters" : "Show filters";
  });

  // Dates: no past dates; check-out after check-in
  checkIn.min = DateUtils.todayString();
  checkIn.addEventListener("change", function () {
    if (DateUtils.isValidDate(checkIn.value)) checkOut.min = DateUtils.addDays(checkIn.value, 1);
  });

  // When a heart is clicked, nothing else needs to change on this page.
  readParams();
  setView(view);
});
