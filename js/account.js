/* =====================================================================
   Stayora - account.js
   My Account (account.html): profile, booking history, cancellation.
   Only logged-in users can see this page.
   ===================================================================== */

document.addEventListener("DOMContentLoaded", function () {
  const user = Store.getCurrentUser();
  if (!user) {
    // Private page: send guests to the login page and come back afterwards.
    window.location.replace("auth.html?reason=account&return=account.html");
    return;
  }
  document.getElementById("account-root").hidden = false;
  document.getElementById("account-title").textContent = "Hello, " + user.name.split(" ")[0];

  /* ---------- Profile ---------- */
  const profileForm = document.getElementById("profile-form");
  const editButton = document.getElementById("edit-profile-btn");
  const nameInput = document.getElementById("pf-name");
  const phoneInput = document.getElementById("pf-phone");

  function showProfile(u) {
    document.getElementById("p-name").textContent = u.name;
    document.getElementById("p-email").textContent = u.email;
    document.getElementById("p-phone").textContent = u.phone || "Not added";
    document.getElementById("profile-avatar").textContent = u.name.charAt(0).toUpperCase();
  }
  showProfile(user);

  function toggleEdit(open) {
    profileForm.hidden = !open;
    editButton.hidden = open;
    editButton.setAttribute("aria-expanded", String(open));
    if (open) {
      const fresh = Store.getCurrentUser();
      nameInput.value = fresh.name;
      phoneInput.value = fresh.phone || "";
      nameInput.focus();
    } else {
      UI.clearErrors(profileForm);
      editButton.focus();
    }
  }
  editButton.addEventListener("click", function () { toggleEdit(true); });
  document.getElementById("cancel-profile").addEventListener("click", function () { toggleEdit(false); });

  profileForm.addEventListener("submit", function (event) {
    event.preventDefault();
    UI.clearErrors(profileForm);
    let ok = true;
    if (nameInput.value.trim().length < 2) { UI.setFieldError(nameInput, "Enter your full name."); ok = false; }
    const phone = phoneInput.value.trim();
    if (phone && !/^\+?[0-9][0-9\s-]{6,18}$/.test(phone)) { UI.setFieldError(phoneInput, "Use digits, spaces or dashes only."); ok = false; }
    if (!ok) return;
    const updated = Store.updateUser(user.id, { name: nameInput.value.trim(), phone: phone });
    showProfile(updated);
    toggleEdit(false);
    UI.toast("Your profile has been updated.");
  });

  /* ---------- Bookings ---------- */
  const tabs = Array.from(document.querySelectorAll(".tab"));
  const listBox = document.getElementById("booking-items");
  let activeStatus = "confirmed";
  let bookingToCancel = null;

  function myBookings() {
    // Save "completed" status for stays whose check-out has passed
    // (cancelled bookings are never changed).
    Store.getBookingsForUser(user.id).forEach(function (b) {
      if (b.status === "confirmed" && BookingRules.effectiveStatus(b) === "completed") {
        Store.updateBooking(b.reference, { status: "completed" });
      }
    });
    return Store.getBookingsForUser(user.id).map(function (b) {
      return Object.assign({}, b, { shownStatus: BookingRules.effectiveStatus(b) });
    });
  }

  function statusBadge(status) {
    const names = { confirmed: "Confirmed", completed: "Completed", cancelled: "Cancelled" };
    return UI.el("span", { className: "badge badge--" + status, text: names[status] });
  }

  function render() {
    const bookings = myBookings();
    ["confirmed", "completed", "cancelled"].forEach(function (status) {
      document.getElementById("count-" + status).textContent =
        bookings.filter(function (b) { return b.shownStatus === status; }).length;
    });

    const shown = bookings
      .filter(function (b) { return b.shownStatus === activeStatus; })
      .sort(function (a, b) { return activeStatus === "confirmed" ? (a.checkIn < b.checkIn ? -1 : 1) : (a.checkIn < b.checkIn ? 1 : -1); });

    listBox.innerHTML = "";
    if (shown.length === 0) {
      const messages = {
        confirmed: "You have no upcoming stays. Find your next one!",
        completed: "Completed stays will appear here after check-out.",
        cancelled: "You have no cancelled bookings."
      };
      listBox.appendChild(UI.el("li", { className: "empty-state" }, [
        UI.el("p", { text: messages[activeStatus] }),
        activeStatus === "confirmed" ? UI.el("a", { className: "btn btn--primary", href: "explore.html", text: "Explore stays" }) : null
      ]));
      return;
    }

    shown.forEach(function (b) {
      const property = StayoraData.getProperty(b.propertyId);
      const cancel = BookingRules.cancellationInfo(b);
      const guestsText = b.adults + (b.adults === 1 ? " adult" : " adults") +
        (b.children ? ", " + b.children + (b.children === 1 ? " child" : " children") : "");

      const actions = UI.el("div", { className: "form-actions" }, [
        UI.el("a", { className: "btn btn--ghost btn--sm", href: "confirmation.html?ref=" + encodeURIComponent(b.reference), text: "View Details" })
      ]);
      if (b.shownStatus === "confirmed") {
        actions.appendChild(UI.el("button", {
          type: "button", className: "btn btn--danger btn--sm", text: "Cancel Booking",
          disabled: !cancel.allowed, "aria-disabled": String(!cancel.allowed),
          onclick: function () { openCancelDialog(b); }
        }));
      }

      listBox.appendChild(UI.el("li", { className: "booking-item" }, [
        UI.el("div", { className: "booking-item__media" }, [property ? UI.image(property.image, 400, 300, property.imageAlt) : null]),
        UI.el("div", { className: "booking-item__body" }, [
          UI.el("div", { className: "booking-item__top" }, [
            UI.el("div", null, [
              UI.el("p", { className: "muted", text: "Ref. " + b.reference }),
              UI.el("h3", null, [UI.el("a", { href: "details.html?id=" + b.propertyId, text: b.propertyName })])
            ]),
            statusBadge(b.shownStatus)
          ]),
          UI.el("dl", { className: "booking-item__facts" }, [
            fact("Room", b.roomName),
            fact("Check-in", DateUtils.format(b.checkIn)),
            fact("Check-out", DateUtils.format(b.checkOut)),
            fact("Guests", guestsText),
            fact("Total", Money.format(b.price.total, b.currency))
          ]),
          b.shownStatus === "confirmed" ? UI.el("p", { className: "booking-item__note", text: cancel.reason }) : null,
          actions
        ])
      ]));
    });
  }

  function fact(label, value) {
    return UI.el("div", null, [UI.el("dt", { text: label }), UI.el("dd", { text: value })]);
  }

  /* Tabs: Upcoming / Completed / Cancelled */
  tabs.forEach(function (tab, index) {
    tab.addEventListener("click", function () {
      activeStatus = tab.getAttribute("data-status");
      tabs.forEach(function (t) {
        t.setAttribute("aria-selected", String(t === tab));
        t.tabIndex = t === tab ? 0 : -1;
      });
      document.getElementById("booking-panel").setAttribute("aria-labelledby", tab.id);
      render();
    });
    tab.addEventListener("keydown", function (event) {
      if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
      const next = tabs[(index + (event.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length];
      next.click();
      next.focus();
    });
  });

  /* ---------- Cancellation dialog ---------- */
  const dialog = document.getElementById("cancel-dialog");
  function openCancelDialog(booking) {
    bookingToCancel = booking;
    document.getElementById("cancel-text").textContent = "Booking " + booking.reference + " at " + booking.propertyName +
      " (" + DateUtils.format(booking.checkIn) + " to " + DateUtils.format(booking.checkOut) + ") will be cancelled free of charge.";
    dialog.showModal();
  }
  dialog.querySelectorAll("[data-close-dialog]").forEach(function (button) {
    button.addEventListener("click", function () { dialog.close(); });
  });
  document.getElementById("confirm-cancel").addEventListener("click", function () {
    if (!bookingToCancel) return;
    // Check the 24-hour rule again at the moment of cancelling.
    const fresh = Store.getBookingByRef(bookingToCancel.reference);
    const info = BookingRules.cancellationInfo(fresh);
    dialog.close();
    if (!info.allowed) {
      UI.toast(info.reason, "error");
    } else {
      Store.updateBooking(fresh.reference, { status: "cancelled", cancelledAt: new Date().toISOString() });
      UI.toast("Booking " + fresh.reference + " has been cancelled. The room is available again.");
    }
    bookingToCancel = null;
    render();
  });

  render();
});
