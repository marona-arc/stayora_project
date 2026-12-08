/* =====================================================================
   Stayora - booking.js
   Simulated reservation on booking.html.

   Flow:
     details.html -> booking.html?id=..&room=..&checkIn=..&checkOut=..
     1. fill the form from the URL (or from a saved pending booking)
     2. recalculate availability and price whenever something changes
     3. on submit: validate everything
        - guest?  save the draft (stayora_pending_booking) and go to
                  auth.html; after login the user comes back here with
                  ?resume=1 and the draft is restored
        - user?   create the booking ONCE, then open confirmation.html
   ===================================================================== */

document.addEventListener("DOMContentLoaded", function () {
  const params = new URLSearchParams(window.location.search);
  const pending = Store.getPendingBooking();
  const resume = params.get("resume") === "1" && pending;

  // Where do the values come from? The URL, or the saved draft after login.
  const source = resume ? pending : {
    propertyId: params.get("id"),
    roomId: params.get("room"),
    checkIn: params.get("checkIn") || "",
    checkOut: params.get("checkOut") || "",
    adults: params.get("adults") || "2",
    children: params.get("children") || "0"
  };

  const property = source.propertyId ? StayoraData.getProperty(source.propertyId) : null;
  if (!property) {
    document.getElementById("booking-missing").hidden = false;
    return;
  }

  const form = document.getElementById("booking-form");
  form.hidden = false;

  // A draft id makes every booking attempt unique. If the same draft is
  // submitted twice (double click, refresh, back button) no second
  // booking is created.
  const draftId = (resume && pending.draftId) ? pending.draftId : Store.makeId("draft");

  const roomSelect = document.getElementById("b-room");
  const checkIn = document.getElementById("b-checkin");
  const checkOut = document.getElementById("b-checkout");
  const adults = document.getElementById("b-adults");
  const children = document.getElementById("b-children");
  const fullName = document.getElementById("b-name");
  const email = document.getElementById("b-email");
  const phone = document.getElementById("b-phone");
  const requests = document.getElementById("b-requests");
  const terms = document.getElementById("b-terms");
  const availabilityBox = document.getElementById("availability");
  const summary = document.getElementById("summary-body");
  const confirmButton = document.getElementById("confirm-btn");
  const user = Store.getCurrentUser();

  /* ---------- Fill the form ---------- */
  property.rooms.forEach(function (room) {
    roomSelect.appendChild(UI.el("option", {
      value: room.id,
      text: room.name + " (up to " + room.maxGuests + " guests) - " + Money.format(room.price, property.currency) + " / night"
    }));
  });
  roomSelect.value = property.rooms.some(function (r) { return r.id === source.roomId; }) ? source.roomId : property.rooms[0].id;

  const today = DateUtils.todayString();
  checkIn.min = today;
  checkOut.min = DateUtils.addDays(today, 1);
  checkIn.value = source.checkIn || "";
  checkOut.value = source.checkOut || "";
  adults.value = source.adults || "2";
  children.value = source.children || "0";
  fullName.value = source.fullName || (user ? user.name : "");
  email.value = source.email || (user ? user.email : "");
  phone.value = source.phone || (user ? user.phone : "");
  requests.value = source.requests || "";
  if (source.payment) {
    const radio = form.querySelector("input[name='payment'][value='" + source.payment + "']");
    if (radio) radio.checked = true;
  }
  if (resume) terms.checked = true;

  document.getElementById("login-notice").hidden = Boolean(user);
  if (resume && user) UI.toast("Welcome back, " + user.name + ". Your booking details were restored.");

  // Stay summary at the top of step 1
  const stayBox = document.getElementById("booking-stay");
  stayBox.appendChild(UI.image(property.image, 280, 200, property.imageAlt, false));
  stayBox.appendChild(UI.el("div", null, [
    UI.el("h3", { text: property.name }),
    UI.el("p", { className: "muted", text: property.type + " · " + property.city + ", " + property.country }),
    UI.el("p", { className: "muted", text: "Check-in from " + property.checkInTime + " · Check-out until " + property.checkOutTime + " (local time)" }),
    UI.el("a", { href: "details.html?id=" + property.id, text: "View stay details" })
  ]));

  function currentRoom() {
    return property.rooms.find(function (r) { return r.id === roomSelect.value; });
  }

  function datesValid() {
    return DateUtils.isValidDate(checkIn.value) && DateUtils.isValidDate(checkOut.value) &&
      checkIn.value >= today && checkOut.value > checkIn.value;
  }

  /* ---------- Live availability + price breakdown ---------- */
  function update() {
    const room = currentRoom();
    summary.innerHTML = "";
    summary.appendChild(UI.el("div", { className: "summary-stay" }, [
      UI.image(room.image, 144, 112, room.name, false),
      UI.el("div", null, [UI.el("p", null, [UI.el("strong", { text: property.name })]), UI.el("p", { className: "muted", text: room.name })])
    ]));

    availabilityBox.hidden = true;
    availabilityBox.className = "notice";
    if (!datesValid()) {
      summary.appendChild(UI.el("p", { className: "muted", text: "Choose valid dates to see the total price." }));
      return;
    }
    const nights = DateUtils.nightsBetween(checkIn.value, checkOut.value);
    const guestCount = Number(adults.value) + Number(children.value);
    const availability = BookingRules.checkAvailability(property, room, checkIn.value, checkOut.value);

    availabilityBox.hidden = false;
    if (guestCount > room.maxGuests) {
      availabilityBox.classList.add("notice--error");
      availabilityBox.textContent = "The " + room.name + " sleeps up to " + room.maxGuests + " guests. Please choose a larger room or fewer guests.";
    } else if (!availability.ok) {
      availabilityBox.classList.add("notice--error");
      availabilityBox.textContent = availability.reason;
    } else {
      availabilityBox.classList.add("notice--success");
      availabilityBox.textContent = "Good news: the " + room.name + " is available for " + nights + (nights === 1 ? " night" : " nights") +
        " (" + DateUtils.format(checkIn.value) + " to " + DateUtils.format(checkOut.value) + ").";
    }
    summary.appendChild(UI.priceTable(BookingRules.calculatePrice(property, room, nights), null, null));
  }

  [roomSelect, checkIn, checkOut, adults, children].forEach(function (input) {
    input.addEventListener("change", update);
    input.addEventListener("input", update);
  });
  checkIn.addEventListener("change", function () {
    if (DateUtils.isValidDate(checkIn.value)) checkOut.min = DateUtils.addDays(checkIn.value, 1);
  });
  update();

  /* ---------- Validation ---------- */
  function validate() {
    UI.clearErrors(form);
    const errors = [];
    function fail(input, message) { UI.setFieldError(input, message); errors.push(input); }
    const room = currentRoom();
    const adultCount = Number(adults.value);
    const childCount = Number(children.value);

    if (!DateUtils.isValidDate(checkIn.value)) fail(checkIn, "Choose a check-in date.");
    else if (checkIn.value < today) fail(checkIn, "Check-in cannot be in the past.");
    if (!DateUtils.isValidDate(checkOut.value)) fail(checkOut, "Choose a check-out date.");
    else if (DateUtils.isValidDate(checkIn.value) && checkOut.value <= checkIn.value) fail(checkOut, "Check-out must be at least one night after check-in.");
    if (!Number.isInteger(adultCount) || adultCount < 1) fail(adults, "At least 1 adult is required.");
    if (!Number.isInteger(childCount) || childCount < 0) fail(children, "Enter 0 or more children.");
    if (errors.length === 0 && adultCount + childCount > room.maxGuests) fail(adults, "Too many guests: this room sleeps up to " + room.maxGuests + ".");
    if (errors.length === 0) {
      const availability = BookingRules.checkAvailability(property, room, checkIn.value, checkOut.value);
      if (!availability.ok) fail(checkOut, availability.reason);
    }
    if (fullName.value.trim().length < 2) fail(fullName, "Enter the guest's full name.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.value.trim())) fail(email, "Enter a valid email address, e.g. name@example.com.");
    if (!/^\+?[0-9][0-9\s-]{6,18}$/.test(phone.value.trim())) fail(phone, "Enter a phone number using digits, spaces or dashes.");
    if (!terms.checked) fail(terms, "Please confirm that you understand this is a simulated booking.");

    if (errors.length) {
      errors[0].focus();
      UI.toast("Please check the highlighted fields.", "error");
    }
    return errors.length === 0;
  }

  /* Everything we need to restore the booking after login. */
  function draft() {
    return {
      draftId: draftId, propertyId: property.id, roomId: roomSelect.value,
      checkIn: checkIn.value, checkOut: checkOut.value, adults: adults.value, children: children.value,
      fullName: fullName.value.trim(), email: email.value.trim(), phone: phone.value.trim(),
      requests: requests.value.trim(), payment: form.querySelector("input[name='payment']:checked").value
    };
  }

  /* ---------- Submit ---------- */
  form.addEventListener("submit", function (event) {
    event.preventDefault();
    if (confirmButton.disabled) return;          // already submitting
    if (!validate()) return;

    const currentUser = Store.getCurrentUser();
    if (!currentUser) {
      // Not logged in: keep the booking and send the user to log in.
      Store.savePendingBooking(draft());
      window.location.href = "auth.html?reason=booking&return=" + encodeURIComponent("booking.html?resume=1");
      return;
    }

    // Duplicate protection: this draft was already turned into a booking.
    const existing = Store.getBookings().find(function (b) { return b.draftId === draftId; });
    if (existing) {
      window.location.replace("confirmation.html?ref=" + encodeURIComponent(existing.reference));
      return;
    }

    confirmButton.disabled = true;
    confirmButton.textContent = "Confirming...";

    const room = currentRoom();
    const d = draft();
    const nights = DateUtils.nightsBetween(d.checkIn, d.checkOut);
    const price = BookingRules.calculatePrice(property, room, nights);
    const booking = {
      reference: Store.makeReference(),
      draftId: draftId,
      userId: currentUser.id,
      propertyId: property.id,
      roomId: room.id,
      propertyName: property.name,
      roomName: room.name,
      checkIn: d.checkIn,
      checkOut: d.checkOut,
      nights: nights,
      adults: Number(d.adults),
      children: Number(d.children),
      guestName: d.fullName,
      email: d.email,
      phone: d.phone,
      requests: d.requests,
      payment: d.payment === "demo-card" ? "Demo card ending 0000 (simulated, nothing charged)" : "Pay at the property (simulated)",
      price: price,
      currency: property.currency,
      status: "confirmed",
      createdAt: new Date().toISOString()
    };
    Store.addBooking(booking);
    Store.clearPendingBooking();
    // replace() so the Back button does not return to the submitted form.
    window.location.replace("confirmation.html?ref=" + encodeURIComponent(booking.reference));
  });
});
