# Image sources

All photographs come from **Unsplash** (https://unsplash.com) and are used under the **Unsplash License** (https://unsplash.com/license). The licence allows free use, including for this project, without asking permission. Credit is appreciated but not required. Selling the photos unchanged and building a competing image service are not allowed.

## How the photos were chosen

Each photo ID below was taken from Unsplash search result pages, which were read during development. No ID was guessed or made up. The photos are loaded ("hot-linked") from `images.unsplash.com` at the size each slot needs:

```
https://images.unsplash.com/photo-<ID>?auto=format&fit=crop&w=<width>&h=<height>&q=70
```

The URL is built by `StayoraData.photo(id, width, height)` in `js/data.js`, or written directly in the HTML for the homepage, About and Log in pages.

The photos only show the *kind* of stay or place. They are **not** photos of the fictional Stayora properties, which do not exist.

**If a photo fails to load** (offline, blocked, or removed by its author), the page swaps in `assets/images/fallback.svg`, a simple drawing made for this project.

**Checked so far:** the build environment could not reach `images.unsplash.com`, so the photos have not been looked at on the finished page. Open the site once with a normal internet connection and check that every photo matches its alt text. Replace any that don't.

## Photo list

Photographer names were not recorded with the IDs. The `photo-…` ID is the image-file ID, not the address of the Unsplash photo page, so to credit a photographer, open the image, find it on Unsplash by searching for its subject, and copy the name from its page.

| # | Unsplash photo ID | Used in |
|---|---|---|
| 1 | `photo-1445019980597-93fa8acb246c` | index.html |
| 2 | `photo-1484154218962-a197022b5858` | js/data.js (stay-06) |
| 3 | `photo-1499856871958-5b9627545d1a` | js/data.js (stay-05) |
| 4 | `photo-1502602898657-3e91760cbb34` | js/data.js (stay-05) |
| 5 | `photo-1502640403806-cf2ac7a5d37a` | js/data.js (stay-01) |
| 6 | `photo-1502672260266-1c1ef2d93688` | js/data.js (stay-06), js/data.js (stay-08) |
| 7 | `photo-1503696967350-ad1874122058` | js/data.js (stay-06) |
| 8 | `photo-1509439581779-6298f75bf6e5` | index.html, js/data.js (france) |
| 9 | `photo-1512453979798-5ea266f8880c` | js/data.js (stay-07) |
| 10 | `photo-1512632578888-169bbbc64f33` | js/data.js (stay-08) |
| 11 | `photo-1512918728675-ed5a9ecdebfd` | js/data.js (stay-10) |
| 12 | `photo-1514282401047-d79a71a590e8` | js/data.js (stay-09) |
| 13 | `photo-1515488764276-beab7607c1e6` | js/data.js (stay-11) |
| 14 | `photo-1518684079-3c830dcef090` | index.html, js/data.js (uae) |
| 15 | `photo-1520250497591-112f2f40a3f4` | js/data.js (stay-01) |
| 16 | `photo-1522708323590-d24dbb6b0267` | index.html, js/data.js (stay-06) |
| 17 | `photo-1527095655060-4026c4af2b25` | js/data.js (stay-10) |
| 18 | `photo-1527668752968-14dc70a27c95` | js/data.js (switzerland) |
| 19 | `photo-1537996194471-e657df975ab4` | js/data.js (stay-12) |
| 20 | `photo-1539768942893-daf53e448371` | index.html, js/data.js (egypt) |
| 21 | `photo-1540541338287-41700207dee6` | js/data.js (stay-03) |
| 22 | `photo-1544644181-1484b3fdfc62` | js/data.js (indonesia) |
| 23 | `photo-1546412414-e1885259563a` | js/data.js (stay-07) |
| 24 | `photo-1547528114-f4daa226e256` | js/data.js (stay-09) |
| 25 | `photo-1549294413-26f195200c16` | js/data.js (stay-04) |
| 26 | `photo-1551882547-ff40c63fe5fa` | index.html |
| 27 | `photo-1554190914-99eb5365e613` | js/data.js (stay-04) |
| 28 | `photo-1555400038-63f5ba517a47` | js/data.js (stay-12) |
| 29 | `photo-1560448204-e02f11c3d0e2` | js/data.js (stay-06), js/data.js (stay-08) |
| 30 | `photo-1564078516393-cf04bd966897` | js/data.js (stay-08), js/data.js (stay-10), js/data.js (stay-11) |
| 31 | `photo-1568575621216-ca74d9a8c687` | js/data.js (stay-03) |
| 32 | `photo-1568605114967-8130f3a36994` | js/data.js (stay-10) |
| 33 | `photo-1572252009286-268acec5ca0a` | js/data.js (stay-02) |
| 34 | `photo-1573137785546-9d19e4f33f87` | js/data.js (stay-11) |
| 35 | `photo-1573843981267-be1999ff37cd` | js/data.js (stay-09) |
| 36 | `photo-1578683010236-d716f9a3f461` | js/data.js (stay-01), js/data.js (stay-03), js/data.js (stay-05) |
| 37 | `photo-1580587771525-78b9dba3b914` | js/data.js (stay-12) |
| 38 | `photo-1580674684081-7617fbf3d745` | js/data.js (stay-07) |
| 39 | `photo-1582268611958-ebfd161ef9cf` | js/data.js (stay-12) |
| 40 | `photo-1582623838120-455da222cdc7` | js/data.js (stay-03) |
| 41 | `photo-1583847268964-b28dc8f51f92` | js/data.js (stay-02), js/data.js (stay-04), js/data.js (stay-05), js/data.js (stay-07) |
| 42 | `photo-1584132967334-10e028bd69f7` | about.html, auth.html |
| 43 | `photo-1586023492125-27b2c045efd7` | js/data.js (stay-11) |
| 44 | `photo-1586495985096-787fb4a54ac0` | js/data.js (maldives) |
| 45 | `photo-1590523277543-a94d2e4eb00b` | js/data.js (stay-09) |
| 46 | `photo-1594069758873-e79e9075eb7d` | js/data.js (stay-10) |
| 47 | `photo-1600596542815-ffad4c1539a9` | index.html, js/data.js (stay-12) |
| 48 | `photo-1602002418816-5c0aeef426aa` | js/data.js (stay-04) |
| 49 | `photo-1603565095944-2a6f33bb517c` | js/data.js (stay-08) |
| 50 | `photo-1610641818989-c2051b5e2cfd` | index.html |
| 51 | `photo-1611892440504-42a792e24d32` | index.html, js/data.js (stay-03), js/data.js (stay-07) |
| 52 | `photo-1613977257365-aaae5a9817ff` | js/data.js (stay-12) |
| 53 | `photo-1618773928121-c32242e63f39` | js/data.js (stay-01), js/data.js (stay-05) |
| 54 | `photo-1621293954908-907159247fc8` | js/data.js (stay-01), js/data.js (stay-02) |
| 55 | `photo-1628592102751-ba83b0314276` | js/data.js (stay-11) |
| 56 | `photo-1629140727571-9b5c6f6267b4` | js/data.js (stay-03) |
| 57 | `photo-1631049307264-da0ec9d70304` | js/data.js (stay-01) |
| 58 | `photo-1631049552057-403cdb8f0658` | js/data.js (stay-02), js/data.js (stay-04) |
| 59 | `photo-1643914729809-4aa59fdc4c17` | js/data.js (stay-06) |
| 60 | `photo-1711059985570-4c32ed12a12c` | js/data.js (stay-05) |
| 61 | `photo-1719659018185-8a239c35fb4a` | js/data.js (stay-02) |

## Other assets

| Asset | Source | Licence |
|---|---|---|
| `assets/images/fallback.svg` | Drawn for this project | Project's own |
| `assets/logo/stayora-logo.svg`, `favicon.svg` | Drawn for this project | Project's own |
| Icons (inline SVG in `js/main.js` and the HTML) | Drawn for this project | Project's own |
| SVG world map shapes (`js/map.js`) | Simplified outlines drawn for this project (not to scale) | Project's own |
| Fonts in `assets/fonts/` | Google Fonts families, via the @fontsource npm packages | SIL Open Font License 1.1 |
