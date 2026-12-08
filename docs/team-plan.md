# Team plan (6–7 members)

This is a suggested split of the work, so every member owns pages and features and can explain their part in the discussion. Change the names in the table to your own.

## Roles

| Member | Role | Owns (files) | Responsibilities |
|---|---|---|---|
| 1 | Team lead and homepage | `index.html`, `css/home.css`, `js/home.js` | Figma recreation of the homepage (light and dark), search dialog, sliders, FAQ. Checks the homepage against Figma and records the differences. Merges everyone's work. |
| 2 | Design system and responsive | `css/themes.css`, `css/style.css`, `css/responsive.css` | Colour tokens, the theme toggle, shared components (header, footer, buttons, cards, forms) and all breakpoints. Runs the no-horizontal-scroll checks. |
| 3 | Data and storage | `js/data.js`, `js/storage.js` | The 12 fictional properties, rooms, reviews, demo rates and image IDs; localStorage helpers, password hashing, favorites merge. |
| 4 | Explore and map | `explore.html`, `js/explore.js`, `js/map.js`, explore/map part of `css/pages.css` | Search, filters, sorting, URL state, empty state and the SVG map. |
| 5 | Details and reviews | `details.html`, `js/details.js`, `js/reviews.js`, `destinations.html`, `js/destinations.js` | Gallery, rooms, quick booking, reviews (one per account, safe rendering) and the destinations page. |
| 6 | Booking and payment flow | `booking.html`, `js/booking.js`, `confirmation.html`, `js/confirmation.js`, `BookingRules` in `js/main.js` | Date, capacity and availability rules, price formula, pending booking through login, demo payment, reference and duplicate prevention. |
| 7 (or shared by 3 and 6) | Accounts, QA and documentation | `auth.html`, `js/auth.js`, `account.html`, `js/account.js`, `favorites.html`, `about.html`, `docs/` | Login and registration, account page, cancellation rule, favorites page. Keeps `docs/testing.md` up to date with real results, and writes the diagrams. |

With 6 members, member 7's work is split: member 3 takes auth and account, and member 6 takes testing and documentation.

## Schedule (suggested, 4 weeks)

| Week | Goal |
|---|---|
| 1 | Agree on the data model (`docs/diagrams.md`, entity diagram) and shared components. Homepage at 1280 px in light mode. |
| 2 | Explore, details and booking pages working with the shared data. Dark theme. |
| 3 | Auth, account, favorites, reviews, map. Responsive pass at all 6 widths. |
| 4 | Testing (fill in `docs/testing.md` with real results), accessibility pass, fixes, README, final zip. |

## Working rules

- One person changes each shared file (`main.js`, `style.css`, `data.js`) at a time; announce it in the team chat first.
- Before handing in, every member runs through the manual checks in `docs/testing.md` on their own pages.
- Nobody writes "passed" in the test document for a test that was not run.
