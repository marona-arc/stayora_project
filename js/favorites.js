/* =====================================================================
   Stayora - favorites.js
   Wishlist page (favorites.html). Guests have a temporary list in this
   browser; logged-in users see only their own list.
   ===================================================================== */

document.addEventListener("DOMContentLoaded", function () {
  const list = document.getElementById("favorites-list");
  const empty = document.getElementById("favorites-empty");
  const intro = document.getElementById("favorites-intro");
  const user = Store.getCurrentUser();

  document.getElementById("guest-favorites-note").hidden = Boolean(user);

  function render() {
    // Keep only ids that still exist in the data.
    const saved = Store.getFavorites()
      .map(function (id) { return StayoraData.getProperty(id); })
      .filter(Boolean);

    list.innerHTML = "";
    saved.forEach(function (property) {
      list.appendChild(UI.stayCard(property, { bookButton: true }));
    });
    empty.hidden = saved.length > 0;
    list.hidden = saved.length === 0;
    intro.textContent = saved.length
      ? "You have saved " + saved.length + (saved.length === 1 ? " stay" : " stays") + (user ? ", " + user.name.split(" ")[0] : "") + "."
      : "Stays you save with the heart button appear here.";
  }

  // When a heart is clicked on this page, remove the card straight away.
  document.addEventListener("favorites:changed", render);
  render();
});
