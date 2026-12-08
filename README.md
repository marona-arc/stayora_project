# Stayora: Premium Stays (university project)

Stayora is a demo website for finding and booking premium accommodation. It was built for the Web Programming course at Alexandria University (Fall 2026).

> **Everything here is a demonstration.** The 12 properties, their prices, rooms and reviews are fictional. No real booking is made and no payment is processed. Accounts are stored only in your browser's `localStorage`, which is **not** a secure way to handle authentication. A real site needs a server, HTTPS and a proper database.

## How to run

The site is plain HTML, CSS and JavaScript. There is no build step and nothing to install.

1. Open the `Stayora` folder in VS Code.
2. Install the **Live Server** extension (by Ritwick Dey) if you don't have it.
3. Right-click `index.html` and choose **Open with Live Server**. The site opens at `http://127.0.0.1:5500/index.html`.

Opening `index.html` directly from disk (`file://`) also works, because the scripts are classic `<script>` tags rather than ES modules. Live Server is still recommended.

You need an internet connection for the photos, which are loaded from Unsplash. If a photo can't load, a local placeholder (`assets/images/fallback.svg`) is shown instead.

## Pages

| Page | File | What it does |
|---|---|---|
| Home | `index.html` | Recreation of the Figma "Premium Stays" landing page, light and dark. Search dialog, stay types, FAQ, testimonials slider, destinations slider. |
| Explore | `explore.html` | Search, filters (country, type, amenities, price, rating, guests, availability), sorting, list and map views. The filters are kept in the URL. |
| Stay details | `details.html?id=stay-05` | Gallery, rooms, amenities, house rules, location, reviews, and a quick booking form. |
| Booking | `booking.html` | Dates, room, guests, contact details, demo payment choice and a live price summary. |
| Log in / Register | `auth.html` | Login and registration with validation. Passwords are hashed with PBKDF2. |
| Destinations | `destinations.html` | The 6 countries, their cities, currency and number of stays. |
| About | `about.html` | About the project, contact section and privacy note. |
| Favorites | `favorites.html` | Saved stays (works for guests and for logged-in users). |
| My account | `account.html` | Profile, and bookings grouped as Upcoming, Completed and Cancelled, with cancellation. |
| Confirmation | `confirmation.html?ref=…` | Booking reference, details and price breakdown. Printable. |

## Main features

- **Search, filters and sorting.** Search matches the stay name, city, area and country, ignoring case. Filters combine with each other. Prices are compared across currencies with fixed **demo** USD rates (see `js/data.js`). These rates are only for sorting and are not real exchange rates.
- **Map.** A custom SVG map (no Google Maps or other map API). Markers follow the active filters, and you can zoom into regions.
- **Booking rules.**
  - Check-in can't be in the past, and check-out must come after check-in.
  - Guests must fit the room's capacity, and at least 1 adult is required.
  - Each room has an inventory, counted per night. Cancelled bookings don't count towards it.
  - Some dates are blocked: stay-02 1–3 Feb 2027, stay-04 10–14 Mar 2027, stay-10 20–25 Apr 2027.
  - Price = nights × nightly rate, plus 10% tax and a 5% service fee, in the property's currency.
- **Login during booking.** If a guest confirms a booking, the booking is saved as "pending" and the guest is sent to log in. After login they come back to the same booking with everything filled in.
- **Demo payment.** The booking page states: "This is a demonstration. No real payment will be processed." There are no card number or CVV fields.
- **Duplicate prevention.** Each booking form has a draft id, and submitting the same draft twice opens the existing booking. The confirmation page only reads data, so refreshing it or pressing Back never creates a second booking.
- **Cancellation.** Allowed up to 24 hours before check-in, measured in the property's local time zone.
- **Favorites.** Work without an account. When you log in, a guest's favorites are merged into the account.
- **Reviews.** One review per account per stay; posting again edits your review. Review text is always rendered with `textContent`, so HTML in a review is shown as text and never run.
- **Theme.** Light or dark, saved in `localStorage` and applied before the page draws, so there is no flash.
- **Responsive.** Tested at 1920, 1440, 1024, 768, 390 and 360 px wide, with no horizontal scrolling.
- **Accessibility.**
  - Semantic landmarks, a skip link and labelled form controls.
  - Error messages are linked with `aria-describedby`, and focus is visible.
  - Dialogs can be used with the keyboard, and `prefers-reduced-motion` is respected.

## Folder structure

```
Stayora/
├── index.html, explore.html, details.html, booking.html, auth.html,
│   destinations.html, about.html, favorites.html, account.html, confirmation.html
├── css/
│   ├── themes.css       colour tokens for light and dark
│   ├── style.css        shared components (header, buttons, cards, forms, footer)
│   ├── home.css         homepage layout taken from the Figma measurements
│   ├── pages.css        styles for the other pages, plus print styles
│   └── responsive.css   breakpoints for the homepage and the other pages
├── js/
│   ├── data.js          fictional properties, countries, reviews, demo rates
│   ├── storage.js       Store: users, session, favorites, bookings, reviews (localStorage)
│   ├── main.js          DateUtils, Money, BookingRules, UI helpers, theme, header
│   ├── map.js           SVG map
│   ├── reviews.js       review list and form
│   └── home.js, explore.js, details.js, booking.js, auth.js,
│       destinations.js, favorites.js, account.js, confirmation.js
├── assets/
│   ├── fonts/           self-hosted fonts (all SIL Open Font License)
│   ├── images/          fallback.svg
│   └── logo/            logo and favicon
└── docs/
    ├── requirements.md  functional and non-functional requirements
    ├── testing.md       test plan and the actual results
    ├── diagrams.md      sitemap, use case, activity, sequence and entity diagrams (Mermaid)
    ├── image-sources.md every photo used and its licence
    └── team-plan.md     how a team of 6–7 can split the work
```

Scripts load in this order on every page: `data.js` → `storage.js` → `main.js` → the page's own script.

## Demo account

There is no built-in account. Register on `auth.html` with any email; it is stored only in your browser. To reset everything, open the browser console and run `localStorage.clear()`.

## Differences from the Figma design

The homepage follows the Figma frame measurements (1280 × 4888, light and dark) taken from our measurement workbook. The Figma file itself could not be opened from the environment where this was built, so the following could **not** be checked against the design and should be compared by eye:

- **Font:** "Roslindale Deck Narrow" is a commercial font, so it was replaced by **DM Serif Display** (free, closest in width). The headings therefore look slightly different.
- **Corner radii:** not in the workbook; assumed square (0).
- **Icon artwork:** the icons, arrow and chevron style, and social icons were redrawn as simple SVGs.
- **Testimonial card fill:** the Figma card uses an image fill that the workbook does not describe.
- **"Rectangle 1" in the hero:** has no fill in the workbook, so it was left out.
- **"Ghost" row in the About section:** hidden, because shown at its measured position it overlapped the text.
- **Content:** text and photos were changed to Stayora content, as the brief allows.

At 1280 px and wider the homepage keeps the Figma positions exactly. Below that it switches to a flowing layout, because the design has no mobile frame.

## Known limitations

- `localStorage` authentication is for demonstration only. Anyone with access to the browser can read or change the data.
- The demo USD rates are fixed and not real.
- Photos need an internet connection to Unsplash.
- Data is stored per browser; another browser or device starts empty.

## Credits

- Design: "Premium Stays website Template (Community)" on Figma.
- Photos: Unsplash, under the Unsplash License. The full list is in `docs/image-sources.md`.
- Fonts: Manrope, Raleway, EB Garamond, Playfair Display SC, Old Standard TT and DM Serif Display, all under the SIL Open Font License, self-hosted from the @fontsource packages.
