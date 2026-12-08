/* =====================================================================
   Stayora - map.js
   ---------------------------------------------------------------------
   A small, self-made ILLUSTRATIVE map drawn with SVG (no map library,
   no map tiles, no API key).

   - Land shapes are rough hand-drawn outlines in longitude/latitude,
     projected with a simple "equirectangular" projection:
         x = (longitude + 12) * 6        y = (55 - latitude) * 6
   - Region buttons and zoom change the SVG viewBox.
   - Markers are created from the current search results, so the map
     always shows exactly the stays listed in List View.
   Exposes ONE global object: StayMap.
   ===================================================================== */

const StayMap = (function () {
  const SVG_NS = "http://www.w3.org/2000/svg";
  const WORLD = { x: 0, y: 0, w: 822, h: 420 };

  /* Named regions (viewBox rectangles in projected units). */
  const REGIONS = {
    all: WORLD,
    europe: { x: 20, y: 30, w: 230, h: 118 },
    egypt: { x: 222, y: 118, w: 108, h: 74 },
    gulf: { x: 330, y: 150, w: 110, h: 66 },
    asia: { x: 440, y: 160, w: 382, h: 260 }
  };

  /* Where to draw the price label relative to the dot (screen px),
     chosen by hand so nearby labels do not overlap. */
  const LABEL_OFFSETS = {
    "stay-01": [-86, -30], "stay-02": [-84, 4], "stay-03": [-30, 16], "stay-04": [14, -26],
    "stay-05": [-40, -32], "stay-06": [10, 6], "stay-07": [8, -30], "stay-08": [10, 10],
    "stay-09": [12, -10], "stay-10": [-84, 6], "stay-11": [10, -28], "stay-12": [-130, -32]
  };

  /* Rough outlines (longitude, latitude). Hand-made for this demo. */
  const LAND = [
    // Europe
    [[-12, 55], [-6, 53.5], [-5, 50.2], [-1.5, 48.8], [-4.5, 48], [-1.2, 46], [-1.8, 43.4], [-9.3, 43.2], [-9, 38.7], [-6, 36.6], [-2, 36.7], [0.3, 39], [3.2, 42], [3.5, 43.3], [7.5, 43.8], [9, 44.3], [10.2, 43.9], [12.4, 41.7], [15.6, 40], [15.7, 38], [16.1, 38.1], [17.1, 39], [16.5, 39.8], [18.5, 40.2], [15.9, 41.6], [14.1, 42.5], [12.3, 44.5], [13.6, 45.7], [15.8, 43.6], [19.4, 41.8], [20.2, 39.5], [22.5, 36.5], [24, 38], [23, 40], [26, 40.8], [29, 41.2], [35, 42], [41.5, 41.5], [41.5, 47], [55, 47], [55, 55]],
    // Africa (north of 15 degrees south)
    [[-17, 21], [-16.5, 15], [-17.5, 14.7], [-15, 11], [-13, 8], [-8, 4.5], [-2, 4.8], [5, 6], [9, 4], [9.5, 1], [12, -5], [13.5, -11], [12.5, -15], [40, -15], [40.5, -10.5], [39.5, -6], [39, -4], [41, -1.5], [43, 1.5], [46, 3], [49, 7], [51.2, 11.8], [48, 11.2], [44, 10.4], [43.3, 11.8], [43.4, 12.6], [42, 15], [39, 15.8], [37.5, 18.5], [36, 22], [35.5, 24], [34, 26.5], [32.6, 29.9], [33.6, 28], [34.3, 27.8], [34.9, 29.5], [34.2, 31.3], [32.3, 31.2], [30, 31.5], [29.5, 31], [25, 31.6], [20, 30.8], [19.5, 30.3], [15.5, 31.5], [11, 33], [10.2, 36.8], [9.5, 37.3], [3, 36.8], [-1, 35.3], [-5.9, 35.8], [-9.8, 30.5], [-13, 27.5]],
    // Turkey, Middle East, Arabia, Iran, India, South-East Asia
    [[26, 40.8], [26.2, 39.5], [27, 37], [30, 36.2], [36, 36.6], [35.8, 34.6], [35, 33], [34.2, 31.3], [34.9, 29.5], [36.5, 28], [39, 22], [41, 17.5], [42.8, 14.5], [43.5, 12.7], [45, 12.8], [49, 14], [52, 15.8], [55.5, 17.5], [57.7, 19], [59.8, 22.5], [58.5, 23.6], [56.4, 24.9], [56.3, 26.3], [55.5, 25.5], [54.4, 24.4], [52, 24], [51.5, 25.5], [51, 26], [50, 26.6], [48, 29.5], [50.5, 30], [51.5, 27.9], [54, 26.5], [56.5, 27], [58, 25.6], [61.6, 25.2], [66.5, 25.4], [68.5, 23.5], [70, 22.5], [72.8, 21], [73, 17], [74.5, 14], [76.2, 10], [77.5, 8.1], [78.2, 9], [80, 10.5], [80.3, 13.5], [82, 16.5], [86.5, 20], [88, 22], [90, 22], [92.3, 20.7], [94, 18], [94.3, 16], [97.6, 16.5], [98.5, 13], [98.6, 9], [98.3, 8], [100.3, 6.4], [103.4, 1.3], [104.2, 1.4], [103.5, 4.5], [102, 6.2], [100.5, 13.4], [102.5, 12], [105, 9], [106.7, 10.4], [109.2, 12], [108.8, 15.5], [106.5, 18], [106, 20], [108, 21.5], [110, 21], [113, 22.2], [117, 23.5], [120, 26.5], [122, 30], [121, 32], [122.5, 37.5], [125, 40], [125, 55], [55, 55], [55, 47], [41.5, 47], [41.5, 41.5], [35, 42], [29, 41.2]],
    // Islands
    [[-5.5, 50], [1.5, 51], [1.7, 52.8], [-0.3, 54], [-3, 55], [-5, 55], [-3, 53.5], [-5, 51.7]],
    [[-10, 51.6], [-6, 52.2], [-6, 54], [-8, 55], [-10, 54]],
    [[8.6, 43], [9.5, 42.9], [9.3, 41.4], [8.7, 41.7]],
    [[8.4, 41], [9.7, 40.9], [9.5, 39], [8.4, 39]],
    [[12.4, 38], [15.6, 38.2], [15.1, 36.7], [12.5, 37.6]],
    [[23.5, 35.5], [26.3, 35.3], [26, 35], [23.6, 35.2]],
    [[32.3, 35], [34.5, 35.6], [34, 34.6], [32.7, 34.6]],
    [[79.8, 9.8], [80.2, 6], [81.8, 7], [81, 9.5]],
    [[95.3, 5.6], [98, 4], [104, -2], [106, -5.9], [104.5, -5.9], [101, -2], [97.5, 2], [95.5, 4.5]],
    [[105.2, -6.8], [108, -6.3], [111, -6.5], [114.5, -7.7], [114.4, -8.7], [110, -8.1], [106, -7.3]],
    [[114.5, -8.1], [115.7, -8.4], [115.2, -8.85], [114.6, -8.6]],
    [[116, -8.3], [119, -8.5], [124, -8.2], [125, -9], [119, -9.5], [116, -9]],
    [[109, 1.5], [110, -1.5], [111, -3], [114.5, -4], [116.5, -3.5], [118, 1], [119, 5], [117, 7], [115.5, 5], [113, 3.2], [111, 1.8]],
    [[119.5, -5.5], [120.5, -2], [121.5, 1], [125, 1.5], [123, -1], [122, -4.5]],
    [[49.5, -12], [50.4, -15], [47, -15], [48.7, -13.5]]
  ];

  /* Inland seas drawn on top of the land. */
  const SEAS = [
    [[28, 41.2], [28.6, 43.5], [29.8, 45.2], [33.5, 44.5], [36.5, 45.3], [39, 44.5], [41.5, 41.6], [36, 41.7], [31, 41.1]],
    [[47, 45], [53, 45], [54, 40], [53, 37], [49, 37.5], [49.5, 40.5]]
  ];

  const LABELS = [
    { text: "Europe", lng: 14, lat: 50 }, { text: "Africa", lng: 15, lat: 15 },
    { text: "Arabia", lng: 45, lat: 22 }, { text: "Indian Ocean", lng: 72, lat: -6 },
    { text: "Asia", lng: 95, lat: 35 }, { text: "Mediterranean", lng: 17, lat: 36 }
  ];

  let svg, markerLayer, preview, current = Object.assign({}, WORLD), selectedId = null, lastQuery = "";

  function project(lng, lat) { return { x: (lng + 12) * 6, y: (55 - lat) * 6 }; }

  function pathFrom(points) {
    return points.map(function (p, i) {
      const pt = project(p[0], p[1]);
      return (i === 0 ? "M" : "L") + pt.x.toFixed(1) + " " + pt.y.toFixed(1);
    }).join(" ") + " Z";
  }

  function svgEl(tag, attrs) {
    const node = document.createElementNS(SVG_NS, tag);
    Object.keys(attrs || {}).forEach(function (k) { node.setAttribute(k, attrs[k]); });
    return node;
  }

  /* Draw the background once. */
  function init(container, previewBox) {
    preview = previewBox;
    svg = svgEl("svg", { viewBox: viewBoxText(), role: "group", "aria-label": "Illustrative map of Stayora destinations" });
    svg.appendChild(svgEl("rect", { class: "map-sea", x: -100, y: -100, width: 1100, height: 700 }));
    for (let x = 0; x <= 822; x += 60) svg.appendChild(svgEl("line", { class: "map-grid", x1: x, y1: 0, x2: x, y2: 420 }));
    for (let y = 0; y <= 420; y += 60) svg.appendChild(svgEl("line", { class: "map-grid", x1: 0, y1: y, x2: 822, y2: y }));
    LAND.forEach(function (shape) { svg.appendChild(svgEl("path", { class: "map-land", d: pathFrom(shape) })); });
    SEAS.forEach(function (shape) { svg.appendChild(svgEl("path", { class: "map-sea", d: pathFrom(shape) })); });
    // Maldives atolls: a few tiny dots
    [[73.2, 6.5], [73.4, 5.2], [73.1, 4.2], [73.5, 3], [73.2, 1.8]].forEach(function (p) {
      const pt = project(p[0], p[1]);
      svg.appendChild(svgEl("circle", { class: "map-land", cx: pt.x, cy: pt.y, r: 1.4 }));
    });
    LABELS.forEach(function (label) {
      const pt = project(label.lng, label.lat);
      const text = svgEl("text", { class: "map-label", x: pt.x, y: pt.y, "text-anchor": "middle", "aria-hidden": "true" });
      text.textContent = label.text;
      svg.appendChild(text);
    });
    markerLayer = svgEl("g", { class: "map-markers" });
    svg.appendChild(markerLayer);
    container.appendChild(svg);
  }

  function viewBoxText() { return current.x + " " + current.y + " " + current.w + " " + current.h; }

  /* Markers keep the same size on screen whatever the zoom level. */
  function markerScale() { return current.w / WORLD.w; }

  /* Re-create the markers for the given list of properties. */
  function update(properties, query) {
    lastQuery = query || "";
    while (markerLayer.firstChild) markerLayer.removeChild(markerLayer.firstChild);
    if (!properties.some(function (p) { return p.id === selectedId; })) closePreview();
    const scale = markerScale();

    properties.forEach(function (property) {
      const pt = project(property.coordinates.lng, property.coordinates.lat);
      const label = Money.format(property.priceFrom, property.currency);
      const offset = LABEL_OFFSETS[property.id] || [10, -10];
      const width = label.length * 6.4 + 16;

      const group = svgEl("g", {
        class: "map-marker" + (property.id === selectedId ? " is-selected" : ""),
        transform: "translate(" + pt.x + " " + pt.y + ") scale(" + scale + ")",
        tabindex: "0", role: "button",
        "aria-label": property.name + ", " + property.city + ", from " + label + " per night"
      });
      group.appendChild(svgEl("line", { x1: 0, y1: 0, x2: offset[0] + width / 2, y2: offset[1] + 10, stroke: "currentColor", "stroke-width": 1, opacity: 0.5 }));
      group.appendChild(svgEl("rect", { class: "map-marker__pill", x: offset[0], y: offset[1], width: width, height: 20, rx: 10 }));
      const text = svgEl("text", { class: "map-marker__text", x: offset[0] + width / 2, y: offset[1] + 14, "text-anchor": "middle", "font-size": 11 });
      text.textContent = label;
      group.appendChild(text);
      group.appendChild(svgEl("circle", { class: "map-marker__dot", cx: 0, cy: 0, r: 5 }));

      function choose() { select(property); }
      group.addEventListener("click", choose);
      group.addEventListener("keydown", function (event) {
        if (event.key === "Enter" || event.key === " ") { event.preventDefault(); choose(); }
      });
      markerLayer.appendChild(group);
    });
  }

  /* Show the preview card for one property and highlight its marker. */
  function select(property) {
    selectedId = property.id;
    markerLayer.querySelectorAll(".map-marker").forEach(function (m) { m.classList.remove("is-selected"); });
    const index = Array.from(markerLayer.children).findIndex(function (m) { return m.getAttribute("aria-label").indexOf(property.name + ",") === 0; });
    if (index !== -1) {
      const marker = markerLayer.children[index];
      marker.classList.add("is-selected");
      markerLayer.appendChild(marker); // bring to front
    }
    const summary = Store.getRatingSummary(property.id);
    preview.innerHTML = "";
    preview.appendChild(UI.image(property.image, 240, 200, property.imageAlt));
    preview.appendChild(UI.el("div", null, [
      UI.el("h3", { text: property.name }),
      UI.el("p", { className: "muted", text: property.city + ", " + property.country + " · " + property.type }),
      UI.el("p", null, [UI.el("strong", { text: summary.average.toFixed(1) + " ★" }), " (" + summary.count + " reviews) · from ",
        UI.el("strong", { text: Money.format(property.priceFrom, property.currency) }), " / night"]),
      UI.el("a", { className: "btn btn--primary btn--sm", href: "details.html?id=" + property.id + lastQuery, text: "View details" })
    ]));
    preview.appendChild(UI.el("button", { type: "button", className: "map-preview__close", "aria-label": "Close preview", text: "×", onclick: closePreview }));
    preview.hidden = false;
  }

  function closePreview() {
    selectedId = null;
    if (preview) preview.hidden = true;
    if (markerLayer) markerLayer.querySelectorAll(".map-marker").forEach(function (m) { m.classList.remove("is-selected"); });
  }

  function applyView(view) {
    current = Object.assign({}, view);
    svg.setAttribute("viewBox", viewBoxText());
    const scale = markerScale();
    markerLayer.querySelectorAll(".map-marker").forEach(function (m) {
      m.setAttribute("transform", m.getAttribute("transform").replace(/scale\([^)]*\)/, "scale(" + scale + ")"));
    });
  }

  function showRegion(name) { applyView(REGIONS[name] || WORLD); }

  /* Zoom around the centre; never wider than the whole map. */
  function zoom(factor) {
    const w = Math.min(WORLD.w, Math.max(80, current.w * factor));
    const h = w * (WORLD.h / WORLD.w);
    const cx = current.x + current.w / 2;
    const cy = current.y + current.h / 2;
    applyView({
      x: Math.min(WORLD.w - w, Math.max(0, cx - w / 2)),
      y: Math.min(WORLD.h - h, Math.max(0, cy - h / 2)),
      w: w, h: h
    });
  }

  return { init: init, update: update, showRegion: showRegion, zoom: zoom };
})();
