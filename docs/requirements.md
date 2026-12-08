# Stayora: requirements

Stayora is a demo website where visitors discover premium stays in 6 countries, save favorites, book rooms and manage their bookings. All data is fictional, and no real payment is processed.

**Constraints:** HTML5, CSS3 and vanilla JavaScript only. No frameworks, no build step, no map APIs and no backend. Data is kept in `localStorage`.

## Actors

| Actor | Description |
|---|---|
| Guest | A visitor who is not logged in. Can browse, search, use the map, save favorites and start a booking. |
| Registered user | Can do everything a guest can, and also confirm bookings, cancel them, write reviews and edit their profile. |
| System | The browser scripts: validation, price calculation, availability and persistence. |

## Functional requirements

| ID | Requirement | Where |
|---|---|---|
| FR-01 | Homepage recreates the Figma "Premium Stays" landing page in light and dark themes (only text and photos changed). | `index.html`, `css/home.css` |
| FR-02 | 12 fictional properties in 6 countries, priced in local currencies (EGP, EUR, AED, MVR, CHF, IDR), with 3–5 reviews each. | `js/data.js` |
| FR-03 | Search by stay name, city, area or country, ignoring case. | Explore |
| FR-04 | Filters for country, type, amenities, max price (demo USD), minimum rating, guests and availability. All filters combine, and the state is kept in the URL. | Explore |
| FR-05 | Sorting by recommended, price low to high, price high to low and rating. Prices in different currencies are compared with fixed demo USD rates. | Explore |
| FR-06 | Empty state with a "Clear filters" action. | Explore |
| FR-07 | Custom SVG map whose markers follow the results. It has region zoom and a preview card that links to the details page. | Explore (map view) |
| FR-08 | Details page loaded from `?id=`, with gallery, rooms, amenities, rules, location and reviews. An invalid id shows a friendly message. | `details.html` |
| FR-09 | Booking form: dates, room, adults and children, name, email, phone, requests, demo payment method and terms. | `booking.html` |
| FR-10 | Date rules: check-in not in the past, and check-out after check-in. | Booking |
| FR-11 | Capacity rule: guests must not exceed the room's maximum, with at least 1 adult. | Booking |
| FR-12 | Availability: blocked dates and per-night room inventory. Cancelled bookings free the inventory. | Booking, Explore |
| FR-13 | Price = nights × nightly rate, plus 10% tax and a 5% service fee, shown in the property's currency. | Booking, Confirmation |
| FR-14 | A guest who confirms is sent to log in, and the booking is kept and restored afterwards. | Booking, Auth |
| FR-15 | Demo payment only, with the notice "This is a demonstration. No real payment will be processed." No card number or CVV fields. | Booking |
| FR-16 | Unique booking reference `STY-YYMMDD-XXXX`. Refreshing, going Back or submitting twice never creates a duplicate. | Booking, Confirmation |
| FR-17 | Registration and login with validation. Passwords are salted and hashed (PBKDF2-SHA256, Web Crypto), and duplicate emails are rejected. | `auth.html` |
| FR-18 | Account page: profile editing, and bookings grouped as Upcoming, Completed and Cancelled. | `account.html` |
| FR-19 | Cancellation allowed until 24 hours before check-in, in the property's local time zone, after a confirmation dialog. | Account |
| FR-20 | Favorites for guests and users. Guest favorites are merged into the account at login. | All cards, `favorites.html` |
| FR-21 | Reviews: logged-in users only, one per account per stay (edits replace it). Rating and count update, and text is rendered safely. | Details |
| FR-22 | Light and dark theme toggle, kept across pages and refreshes. | All pages |
| FR-23 | Destinations page listing countries, cities, currency and number of stays, linking to filtered Explore. | `destinations.html` |
| FR-24 | About page with project information, a contact section and a privacy note. | `about.html` |

## Non-functional requirements

| ID | Requirement |
|---|---|
| NFR-01 | Responsive at 1920, 1440, 1024, 768, 390 and 360 px with no horizontal scrolling. |
| NFR-02 | Accessibility: semantic landmarks, skip link, labels, errors linked with `aria-describedby`, keyboard-usable dialogs and menus, visible focus, alt text, and `prefers-reduced-motion`. |
| NFR-03 | Security within the limits of a static demo. No plaintext passwords, all user text written with `textContent` (never `innerHTML`), only same-site page names accepted as `return=` targets, and corrupted `localStorage` handled without crashing. localStorage authentication is **not** secure and is clearly stated as a demo. |
| NFR-04 | No real personal or payment data is requested, stored or sent. |
| NFR-05 | Runs with VS Code Live Server with no install or build. Also works from `file://`. |
| NFR-06 | Readable code with comments aimed at students. One global object per script file. |
| NFR-07 | Every photo has a documented source and licence, and a local fallback if it fails to load. |
| NFR-08 | Fictional properties are clearly labelled as fictional. |

## Out of scope

Real payments, a real backend or database, email sending, real exchange rates, and live map tiles.
