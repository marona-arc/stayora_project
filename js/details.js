/* =====================================================================
   Stayora - details.js
   One reusable page for every stay: details.html?id=stay-01
   The id is read from the URL and the stay is loaded from data.js.
   ===================================================================== */

document.addEventListener("DOMContentLoaded", function () {
  const id = UI.getParam("id");
  const property = id ? StayoraData.getProperty(id) : null;

  // Missing or invalid id: show a friendly message instead of a blank page.
  if (!property) {
    document.getElementById("details-not-found").hidden = false;
    document.title = "Stay not found | Stayora";
    return;
  }
  document.getElementById("details").hidden = false;
  document.title = property.name + " | Stayora";

  const params = new URLSearchParams(window.location.search);
  let selectedRoomId = params.get("room") && property.rooms.some(function (r) { return r.id === params.get("room"); })
    ? params.get("room") : property.rooms[0].id;

  /* ---------- Header ---------- */
  function text(idName, value) { document.getElementById(idName).textContent = value; }
  text("crumb-name", property.name);
  const crumbCountry = document.getElementById("crumb-country");
  crumbCountry.textContent = property.country;
  crumbCountry.href = "explore.html?country=" + encodeURIComponent(property.country);
  text("d-type", property.type + " · " + property.area);
  text("d-name", property.name);

  const location = document.getElementById("d-location");
  location.innerHTML = UI.ICONS.pin;
  location.appendChild(document.createTextNode(property.city + ", " + property.country));

  function refreshRating() {
    const ratingBox = document.getElementById("d-rating");
    ratingBox.innerHTML = "";
    ratingBox.appendChild(UI.ratingBadge(property.id));
  }
  refreshRating();

  const actions = document.getElementById("d-actions");
  actions.appendChild(UI.heartButton(property));
  actions.appendChild(UI.el("a", { className: "btn btn--primary", href: "#book-title", text: "Book Now" }));

  /* ---------- Gallery ---------- */
  const photos = [{ id: property.image, alt: property.imageAlt }].concat(property.gallery);
  const mainImg = document.getElementById("gallery-main");
  const thumbs = document.getElementById("gallery-thumbs");
  const counter = document.getElementById("gallery-counter");
  let photoIndex = 0;

  photos.forEach(function (photo, index) {
    const button = UI.el("button", {
      type: "button", className: "gallery__thumb", "aria-label": "Show photo " + (index + 1) + ": " + photo.alt,
      onclick: function () { showPhoto(index); }
    }, [UI.image(photo.id, 240, 150, "")]);
    thumbs.appendChild(button);
  });

  function showPhoto(index) {
    photoIndex = (index + photos.length) % photos.length;
    mainImg.removeAttribute("data-fallback-used");
    mainImg.src = StayoraData.photo(photos[photoIndex].id, 1100, 700);
    mainImg.alt = photos[photoIndex].alt;
    counter.textContent = (photoIndex + 1) + " / " + photos.length;
    thumbs.querySelectorAll(".gallery__thumb").forEach(function (t, i) {
      t.setAttribute("aria-current", String(i === photoIndex));
    });
  }
  document.getElementById("gallery-prev").addEventListener("click", function () { showPhoto(photoIndex - 1); });
  document.getElementById("gallery-next").addEventListener("click", function () { showPhoto(photoIndex + 1); });
  // Arrow keys also change the photo while the gallery has focus.
  document.querySelector(".gallery").addEventListener("keydown", function (event) {
    if (event.key === "ArrowLeft") showPhoto(photoIndex - 1);
    if (event.key === "ArrowRight") showPhoto(photoIndex + 1);
  });
  showPhoto(0);

  /* ---------- Description, amenities, policies ---------- */
  text("d-description", property.description);
  text("d-address", property.address);
  const amenityList = document.getElementById("d-amenities");
  property.amenities.forEach(function (a) { amenityList.appendChild(UI.el("li", { text: a })); });
  text("d-currency", property.currency + " (" + StayoraData.getCountry(property.country).name + ")");
  text("d-checkin", "From " + property.checkInTime + " (local time)");
  text("d-checkout", "Until " + property.checkOutTime + " (local time)");
  text("d-cancellation", property.cancellationPolicy);
  text("d-maxguests", "Up to " + property.maxGuests + " guests per room or unit (see each option)");
  text("d-timezone", property.timeZone.replace("_", " "));

  /* ---------- Rooms ---------- */
  const roomList = document.getElementById("room-list");
  const roomSelect = document.getElementById("qb-room");

  property.rooms.forEach(function (room) {
    roomSelect.appendChild(UI.el("option", { value: room.id, text: room.name + " - " + Money.format(room.price, property.currency) }));
    const card = UI.el("article", { className: "room-card", "data-room": room.id }, [
      UI.el("div", { className: "room-card__media" }, [UI.image(room.image, 440, 330, room.name)]),
      UI.el("div", { className: "room-card__body" }, [
        UI.el("h3", { text: room.name }),
        UI.el("p", { className: "muted", text: room.description }),
        UI.el("p", { className: "room-card__facts" }, [
          UI.el("span", { text: "Bed: " + room.bed }),
          UI.el("span", null, [UI.el("span", { html: UI.ICONS.guests }), "Up to " + room.maxGuests + " guests"])
        ]),
        UI.el("ul", { className: "card__amenities", "aria-label": "Room amenities" },
          room.amenities.map(function (a) { return UI.el("li", { text: a }); })),
        UI.el("div", { className: "room-card__footer" }, [
          UI.el("p", { className: "room-card__price" }, [
            UI.el("strong", { text: Money.format(room.price, property.currency) }),
            UI.el("span", { className: "muted", text: " per night" })
          ]),
          UI.el("button", {
            type: "button", className: "btn btn--dark btn--sm room-select", "data-room": room.id,
            onclick: function () { selectRoom(room.id, true); }
          })
        ])
      ])
    ]);
    roomList.appendChild(card);
  });

  /* Selecting a room updates the cards, the select box and the estimate. */
  function selectRoom(roomId, announce) {
    selectedRoomId = roomId;
    roomSelect.value = roomId;
    roomList.querySelectorAll(".room-card").forEach(function (card) {
      const chosen = card.getAttribute("data-room") === roomId;
      card.classList.toggle("is-selected", chosen);
      const button = card.querySelector(".room-select");
      button.textContent = chosen ? "Selected" : "Select Room";
      button.setAttribute("aria-pressed", String(chosen));
    });
    updateEstimate();
    if (announce) {
      const room = property.rooms.find(function (r) { return r.id === roomId; });
      UI.toast(room.name + " selected.", "info");
    }
  }
  roomSelect.addEventListener("change", function () { selectRoom(roomSelect.value, false); });

  /* ---------- Quick booking box ---------- */
  const form = document.getElementById("quick-book");
  const checkIn = document.getElementById("qb-checkin");
  const checkOut = document.getElementById("qb-checkout");
  const adults = document.getElementById("qb-adults");
  const children = document.getElementById("qb-children");
  const estimate = document.getElementById("qb-estimate");

  const today = DateUtils.todayString();
  checkIn.min = today;
  checkOut.min = DateUtils.addDays(today, 1);
  checkIn.value = params.get("checkIn") || "";
  checkOut.value = params.get("checkOut") || "";
  adults.value = params.get("adults") || "2";
  children.value = params.get("children") || "0";

  function currentRoom() {
    return property.rooms.find(function (r) { return r.id === selectedRoomId; });
  }

  /* Show the price breakdown as soon as the dates make sense. */
  function updateEstimate() {
    estimate.innerHTML = "";
    const room = currentRoom();
    if (DateUtils.isValidDate(checkIn.value) && DateUtils.isValidDate(checkOut.value) && checkOut.value > checkIn.value) {
      const nights = DateUtils.nightsBetween(checkIn.value, checkOut.value);
      estimate.appendChild(UI.priceTable(BookingRules.calculatePrice(property, room, nights), null, room.name));
    } else {
      estimate.appendChild(UI.el("p", { className: "muted", text: "Choose dates to see the full price for the " + room.name + "." }));
    }
  }
  [checkIn, checkOut, adults, children].forEach(function (input) { input.addEventListener("change", updateEstimate); });
  checkIn.addEventListener("change", function () {
    if (DateUtils.isValidDate(checkIn.value)) checkOut.min = DateUtils.addDays(checkIn.value, 1);
  });

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    UI.clearErrors(form);
    const room = currentRoom();
    const adultCount = Number(adults.value);
    const childCount = Number(children.value);
    let ok = true;

    if (!DateUtils.isValidDate(checkIn.value)) { UI.setFieldError(checkIn, "Choose a check-in date."); ok = false; }
    else if (checkIn.value < today) { UI.setFieldError(checkIn, "Check-in cannot be in the past."); ok = false; }
    if (!DateUtils.isValidDate(checkOut.value)) { UI.setFieldError(checkOut, "Choose a check-out date."); ok = false; }
    else if (DateUtils.isValidDate(checkIn.value) && checkOut.value <= checkIn.value) { UI.setFieldError(checkOut, "Stay at least one night."); ok = false; }
    if (!Number.isInteger(adultCount) || adultCount < 1) { UI.setFieldError(adults, "At least 1 adult is required."); ok = false; }
    if (!Number.isInteger(childCount) || childCount < 0) { UI.setFieldError(children, "Enter 0 or more children."); ok = false; }
    if (ok && adultCount + childCount > room.maxGuests) {
      UI.setFieldError(adults, "The " + room.name + " sleeps up to " + room.maxGuests + " guests. Choose a larger room or fewer guests.");
      ok = false;
    }
    if (ok) {
      const availability = BookingRules.checkAvailability(property, room, checkIn.value, checkOut.value);
      if (!availability.ok) { UI.setFieldError(checkOut, availability.reason); ok = false; }
    }
    if (!ok) return;

    // Pass property, room, dates and guests to the booking page.
    const next = new URLSearchParams({
      id: property.id, room: room.id, checkIn: checkIn.value, checkOut: checkOut.value,
      adults: String(adultCount), children: String(childCount)
    });
    window.location.href = "booking.html?" + next.toString();
  });

  selectRoom(selectedRoomId, false);

  /* ---------- Reviews ---------- */
  Reviews.render(property, refreshRating);
});
