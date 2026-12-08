/* =====================================================================
   Stayora - confirmation.js
   Shows a booking saved by booking.js: confirmation.html?ref=STY-...
   This page only READS the booking, so refreshing it can never create
   a second booking. A booking is only shown to the account that made it.
   ===================================================================== */

document.addEventListener("DOMContentLoaded", function () {
  const reference = UI.getParam("ref");
  const user = Store.getCurrentUser();
  const missing = document.getElementById("confirmation-missing");
  const missingText = document.getElementById("confirmation-missing-text");

  if (!user) {
    window.location.replace("auth.html?reason=account&return=" + encodeURIComponent("confirmation.html?ref=" + (reference || "")));
    return;
  }

  const booking = reference ? Store.getBookingByRef(reference) : null;
  if (!booking || booking.userId !== user.id) {
    missingText.textContent = reference
      ? "We could not find booking “" + reference + "” for your account."
      : "No booking reference was given.";
    missing.hidden = false;
    return;
  }

  const property = StayoraData.getProperty(booking.propertyId);
  const status = BookingRules.effectiveStatus(booking);
  document.getElementById("confirmation").hidden = false;
  document.title = "Booking " + booking.reference + " | Stayora";

  // Heading depends on the current status
  const heading = document.querySelector(".confirmation__head h1");
  if (status === "cancelled") heading.textContent = "This booking was cancelled";
  if (status === "completed") heading.textContent = "Thank you for staying with us";

  function text(id, value) { document.getElementById(id).textContent = value; }
  text("c-guest", booking.guestName);
  text("c-ref", booking.reference);
  text("c-property", booking.propertyName);
  text("c-location", property ? property.city + ", " + property.country + " · " + property.type : "");
  text("c-room", booking.roomName);
  text("c-name", booking.guestName);
  text("c-checkin", DateUtils.format(booking.checkIn) + (property ? " from " + property.checkInTime : ""));
  text("c-checkout", DateUtils.format(booking.checkOut) + (property ? " until " + property.checkOutTime : ""));
  text("c-nights", String(booking.nights));
  text("c-guests", booking.adults + (booking.adults === 1 ? " adult" : " adults") +
    (booking.children ? ", " + booking.children + (booking.children === 1 ? " child" : " children") : ""));
  text("c-payment", booking.payment);

  const statusBox = document.getElementById("c-status");
  statusBox.appendChild(UI.el("span", { className: "badge badge--" + status, text: status.charAt(0).toUpperCase() + status.slice(1) }));

  if (property) {
    const img = document.getElementById("c-image");
    img.src = StayoraData.photo(property.image, 640, 440);
    img.alt = property.imageAlt;
  }

  document.getElementById("c-prices").appendChild(UI.priceTable(booking.price, booking.propertyName, booking.roomName));

  const cancel = BookingRules.cancellationInfo(booking);
  text("c-cancellation", status === "confirmed"
    ? cancel.reason + " You can cancel from My Account. This is a demonstration: no real payment was taken and no refund is needed."
    : cancel.reason);

  // Native browser printing; the print stylesheet hides menus and buttons.
  document.getElementById("print-btn").addEventListener("click", function () { window.print(); });
});
