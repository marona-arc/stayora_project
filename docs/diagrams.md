# Stayora: diagrams

These diagrams are written in **Mermaid**. They render on GitHub and in VS Code with the "Markdown Preview Mermaid Support" extension. You can also paste them into https://mermaid.live to export them as PNG or SVG.

## 1. Sitemap

```mermaid
flowchart TD
    Home[index.html<br/>Home]
    Explore[explore.html<br/>Explore: list + map]
    Details["details.html?id=…<br/>Stay details"]
    Booking[booking.html<br/>Booking]
    Auth[auth.html<br/>Log in / Register]
    Confirm["confirmation.html?ref=…<br/>Confirmation"]
    Dest[destinations.html<br/>Destinations]
    About[about.html<br/>About, contact, privacy]
    Fav[favorites.html<br/>Favorites]
    Account[account.html<br/>My account]

    Home --> Explore
    Home --> Dest
    Home --> About
    Home --> Fav
    Home --> Auth
    Dest --> Explore
    Explore --> Details
    Fav --> Details
    Details --> Booking
    Booking -- guest --> Auth
    Auth -- return --> Booking
    Booking --> Confirm
    Confirm --> Account
    Auth --> Account
    Account --> Confirm
```

## 2. Use case diagram

Mermaid has no use-case diagram type, so actors are shown as rounded boxes and use cases as stadium shapes.

```mermaid
flowchart LR
    Guest([Guest])
    User([Registered user])
    User -. inherits .-> Guest

    subgraph Stayora
        UC1([Search and filter stays])
        UC2([View map])
        UC3([View stay details and reviews])
        UC4([Save favorite])
        UC5([Switch theme])
        UC6([Register / Log in])
        UC7([Book a room])
        UC8([View confirmation])
        UC9([View and cancel bookings])
        UC10([Write or edit review])
        UC11([Edit profile])
    end

    Guest --- UC1
    Guest --- UC2
    Guest --- UC3
    Guest --- UC4
    Guest --- UC5
    Guest --- UC6
    Guest --- UC7
    User --- UC8
    User --- UC9
    User --- UC10
    User --- UC11
    UC7 -. "include (if guest)" .-> UC6
```

## 3. Activity diagram: booking

```mermaid
flowchart TD
    A([Open booking page]) --> B[Choose room, dates and guests]
    B --> C{Dates valid?<br/>not past, check-out after check-in}
    C -- no --> E1[Show date error] --> B
    C -- yes --> D{Guests within room capacity<br/>and at least 1 adult?}
    D -- no --> E2[Show guest error] --> B
    D -- yes --> F{Available?<br/>no blocked dates,<br/>inventory left each night}
    F -- no --> E3[Show 'unavailable / fully booked'] --> B
    F -- yes --> G[Show price: nights x rate + 10% tax + 5% fee]
    G --> H[Enter name, email, phone,<br/>accept demo terms]
    H --> I{Contact details valid?}
    I -- no --> E4[Show field errors] --> H
    I -- yes --> J{Logged in?}
    J -- no --> K[Save pending booking] --> L[Log in or register] --> M[Restore booking] --> J
    J -- yes --> N{Draft already booked?}
    N -- yes --> P[Open existing confirmation]
    N -- no --> O[Create booking with reference STY-YYMMDD-XXXX<br/>clear pending booking]
    O --> Q([Confirmation page])
    P --> Q
```

## 4. Sequence diagram: guest books a room

```mermaid
sequenceDiagram
    actor G as Guest
    participant B as booking.js
    participant R as BookingRules (main.js)
    participant S as Store (storage.js)
    participant A as auth.js
    participant C as confirmation.js

    G->>B: Fill form and press Confirm
    B->>R: checkAvailability(property, room, dates)
    R->>S: getBookings()
    S-->>R: existing bookings
    R-->>B: available
    B->>S: getCurrentUser()
    S-->>B: null (guest)
    B->>S: savePendingBooking(draft)
    B->>A: redirect auth.html?reason=booking&return=booking.html?resume=1
    G->>A: Log in
    A->>S: verifyLogin(email, password) (PBKDF2 hash compare)
    S-->>A: user
    A->>S: login(user), merge guest favorites
    A->>B: redirect booking.html?resume=1
    B->>S: getPendingBooking()
    S-->>B: draft (fields restored)
    G->>B: Confirm
    B->>R: calculatePrice(property, room, nights)
    R-->>B: subtotal, tax, fee, total
    B->>S: addBooking(booking), clearPendingBooking()
    B->>C: location.replace(confirmation.html?ref=…)
    C->>S: getBookingByRef(ref)
    S-->>C: booking (owned by current user)
    C-->>G: Show reference and price breakdown
```

## 5. Entity diagram (data stored in the browser)

`Country`, `Property`, `Room` and `Review` (seed) are fixed data in `js/data.js`. `User`, `Booking`, `Favorites` and user reviews are saved in `localStorage` by `js/storage.js`.

```mermaid
erDiagram
    COUNTRY ||--o{ PROPERTY : has
    PROPERTY ||--|{ ROOM : offers
    PROPERTY ||--o{ REVIEW : receives
    USER ||--o{ BOOKING : makes
    USER ||--o{ REVIEW : writes
    USER ||--o{ FAVORITE : saves
    PROPERTY ||--o{ FAVORITE : "is saved as"
    ROOM ||--o{ BOOKING : "is booked in"

    COUNTRY {
        string id PK
        string name
        string currency "EGP EUR AED MVR CHF IDR"
        string region
    }
    PROPERTY {
        string id PK "stay-01 .. stay-12"
        string name
        string type "Hotel Resort Apartment Villa"
        string country FK "country name"
        string city
        string currency
        string timeZone "IANA, e.g. Africa/Cairo"
        object coordinates "lat, lng"
        string[] amenities
        object[] blockedDates "from, to, reason"
    }
    ROOM {
        string id PK "stay-05-r1"
        string name
        number price "per night, local currency"
        number maxGuests
        number inventory
    }
    USER {
        string id PK
        string name
        string email "unique, lower case"
        string phone
        string salt
        string passwordHash "PBKDF2-SHA256"
    }
    BOOKING {
        string reference PK "STY-YYMMDD-XXXX"
        string draftId "duplicate protection"
        string userId FK
        string propertyId FK
        string roomId FK
        date checkIn
        date checkOut
        number adults
        number children
        object price "subtotal tax fee total"
        string status "confirmed cancelled completed"
    }
    REVIEW {
        string propertyId FK
        string userId FK "one per user per property"
        number rating "1-5"
        string text
        date date
    }
    FAVORITE {
        string owner "guest or userId"
        string propertyId FK
    }
```
