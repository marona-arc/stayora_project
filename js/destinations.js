/* =====================================================================
   Stayora - destinations.js
   Builds one card per country (destinations.html). The number of stays
   is counted from data.js, so it always matches the real dataset.
   ===================================================================== */

document.addEventListener("DOMContentLoaded", function () {
  const box = document.getElementById("destination-list");

  StayoraData.countries.forEach(function (country) {
    const stays = StayoraData.properties.filter(function (p) { return p.country === country.name; });
    const types = Array.from(new Set(stays.map(function (p) { return p.type + "s"; }))).join(", ");
    const exploreUrl = "explore.html?country=" + encodeURIComponent(country.name);

    box.appendChild(UI.el("article", { className: "destination-card", id: country.id }, [
      UI.el("div", { className: "destination-card__media" }, [UI.image(country.image, 900, 620, country.imageAlt)]),
      UI.el("div", { className: "destination-card__body" }, [
        UI.el("p", { className: "eyebrow", text: country.region }),
        UI.el("h2", { text: country.name }),
        UI.el("p", { className: "muted", text: country.description }),
        UI.el("p", { className: "destination-card__count",
          text: stays.length + (stays.length === 1 ? " stay" : " stays") + " · " + types + " · prices in " + country.currency }),
        UI.el("ul", { className: "destination-card__cities", "aria-label": "Cities in " + country.name },
          country.cities.map(function (city) {
            return UI.el("li", null, [UI.el("a", { href: exploreUrl + "&city=" + encodeURIComponent(city), text: city })]);
          })),
        UI.el("a", { className: "btn btn--primary", href: exploreUrl, text: "Explore Stays in " + (country.id === "uae" ? "the UAE" : country.name) })
      ])
    ]));
  });
});
