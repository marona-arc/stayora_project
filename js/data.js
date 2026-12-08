/* =====================================================================
   Stayora - data.js
   ---------------------------------------------------------------------
   The "database" of the demo. Everything here is FICTIONAL demo data:
   the twelve properties, their rooms, prices and reviews do not describe
   real establishments. Photographs come from Unsplash (see
   docs/image-sources.md) and only illustrate the type of stay.

   This file is loaded with a normal <script> tag before the other
   scripts, so it exposes ONE global object: StayoraData.
   ===================================================================== */

const StayoraData = (function () {
  /* Build an Unsplash image URL with the exact size we need.
     "fit=crop" + w + h returns an image with the right aspect ratio,
     so the photo fills its slot without being stretched. */
  function photo(id, width, height) {
    return "https://images.unsplash.com/photo-" + id +
      "?auto=format&fit=crop&w=" + width + "&h=" + height + "&q=70";
  }

  /* Country information. "currency" is the local currency used for
     every price of a property in that country. */
  const countries = [
    {
      id: "egypt", name: "Egypt", currency: "EGP", region: "Africa & Middle East",
      cities: ["Alexandria", "Cairo", "Hurghada", "Sharm El Sheikh"],
      image: "1539768942893-daf53e448371",
      imageAlt: "Camel riders crossing the desert beside the Giza pyramids",
      description: "From the Mediterranean breeze of Alexandria to the coral reefs of the Red Sea, Egypt mixes five thousand years of history with relaxed beach living."
    },
    {
      id: "france", name: "France", currency: "EUR", region: "Europe",
      cities: ["Paris", "Nice"],
      image: "1509439581779-6298f75bf6e5",
      imageAlt: "The Arc de Triomphe in Paris",
      description: "Boulevards, museums and café terraces in Paris, then the turquoise coastline of the French Riviera in Nice."
    },
    {
      id: "uae", name: "United Arab Emirates", currency: "AED", region: "Africa & Middle East",
      cities: ["Dubai", "Abu Dhabi"],
      image: "1518684079-3c830dcef090",
      imageAlt: "A sail-shaped tower on the Dubai coastline",
      description: "Futuristic skylines, desert adventures and calm Arabian Gulf beaches, with world-class dining in Dubai and Abu Dhabi."
    },
    {
      id: "maldives", name: "Maldives", currency: "MVR", region: "Asia & Indian Ocean",
      cities: ["Baa Atoll"],
      image: "1586495985096-787fb4a54ac0",
      imageAlt: "A wooden jetty over clear blue water in the Maldives",
      description: "Overwater villas, white sandbanks and some of the clearest water on the planet - the classic island escape."
    },
    {
      id: "switzerland", name: "Switzerland", currency: "CHF", region: "Europe",
      cities: ["Interlaken", "Zurich"],
      image: "1527668752968-14dc70a27c95",
      imageAlt: "Alpine houses below a snowy Swiss mountain",
      description: "Alpine lakes, mountain railways and elegant lakeside cities, with fresh air in every season."
    },
    {
      id: "indonesia", name: "Indonesia", currency: "IDR", region: "Asia & Indian Ocean",
      cities: ["Bali"],
      image: "1544644181-1484b3fdfc62",
      imageAlt: "Pura Ulun Danu Bratan temple on a lake in Bali",
      description: "Rice terraces, jungle valleys and temple-lined coastlines on the island of Bali."
    }
  ];

  /* Fixed DEMO conversion values to US dollars.
     They are used ONLY to compare prices in different currencies
     (sorting and the price filter). They are NOT live exchange rates. */
  const demoUsdRates = {
    EGP: 0.02, EUR: 1.08, AED: 0.27, MVR: 0.065, CHF: 1.12, IDR: 0.000062
  };

  /* All twelve fictional properties. Prices are per night, in the
     property's local currency, as plain numbers (never strings). */
  const properties = [
    {
      id: "stay-01", name: "Azure Bay Hotel", type: "Hotel",
      country: "Egypt", city: "Alexandria", area: "Corniche, Stanley",
      address: "Approx. location: Corniche Road near Stanley Bridge, Alexandria",
      coordinates: { lat: 31.235, lng: 29.95 },
      currency: "EGP", priceFrom: 4800, popularity: 88, featured: true,
      maxGuests: 4, checkInTime: "14:00", checkOutTime: "12:00",
      timeZone: "Africa/Cairo", taxRate: 0.10, serviceFeeRate: 0.05,
      cancellationPolicy: "Free cancellation up to 24 hours before check-in (14:00 local time).",
      shortDescription: "A bright seafront hotel on the Alexandria Corniche with Mediterranean views.",
      description: "Azure Bay Hotel sits on the Alexandria Corniche, a short walk from Stanley Bridge and the city's seafood restaurants. Rooms are decorated in soft sand and sea-blue tones, many with balconies facing the Mediterranean. Start the day with an Egyptian breakfast on the terrace, spend the afternoon by the rooftop pool and finish with a sunset walk along the bay.",
      amenities: ["Free Wi-Fi", "Swimming pool", "Restaurant", "Breakfast", "Air conditioning", "Sea view", "Parking"],
      image: "1520250497591-112f2f40a3f4", imageAlt: "Sun loungers beside a hotel swimming pool",
      gallery: [
        { id: "1618773928121-c32242e63f39", alt: "Hotel bed with white linen and throw pillows" },
        { id: "1621293954908-907159247fc8", alt: "Modern hotel lobby with designer furniture" },
        { id: "1502640403806-cf2ac7a5d37a", alt: "A white sailboat on calm blue water" }
      ],
      blockedDates: [],
      rooms: [
        { id: "stay-01-r1", name: "Classic City Room", bed: "1 queen bed", maxGuests: 2, price: 4800, inventory: 4,
          image: "1631049307264-da0ec9d70304", description: "A calm 24 m² room facing the city, with a work desk and rain shower.",
          amenities: ["Free Wi-Fi", "Air conditioning", "Breakfast"] },
        { id: "stay-01-r2", name: "Deluxe Sea View Room", bed: "1 king bed", maxGuests: 2, price: 6200, inventory: 2,
          image: "1618773928121-c32242e63f39", description: "A 30 m² room with a private balcony looking over the Mediterranean.",
          amenities: ["Free Wi-Fi", "Sea view", "Balcony", "Breakfast"] },
        { id: "stay-01-r3", name: "Family Corner Suite", bed: "1 king bed + 2 single beds", maxGuests: 4, price: 8900, inventory: 1,
          image: "1578683010236-d716f9a3f461", description: "A 48 m² corner suite with a separate lounge, ideal for families.",
          amenities: ["Free Wi-Fi", "Sea view", "Family rooms", "Breakfast"] }
      ]
    },
    {
      id: "stay-02", name: "Nile Crown Suites", type: "Hotel",
      country: "Egypt", city: "Cairo", area: "Zamalek",
      address: "Approx. location: Nile riverside, Zamalek, Cairo",
      coordinates: { lat: 30.06, lng: 31.22 },
      currency: "EGP", priceFrom: 6500, popularity: 92, featured: true,
      maxGuests: 3, checkInTime: "15:00", checkOutTime: "12:00",
      timeZone: "Africa/Cairo", taxRate: 0.10, serviceFeeRate: 0.05,
      cancellationPolicy: "Free cancellation up to 24 hours before check-in (15:00 local time).",
      shortDescription: "Elegant suites on Zamalek island with views across the Nile.",
      description: "Nile Crown Suites is a calm address on Zamalek island, close to galleries, cafés and the Cairo Opera House. Spacious suites look over the river, and the hotel can help arrange early-morning visits to the Giza pyramids and the Egyptian Museum. In the evening, the riverside restaurant serves modern Egyptian dishes.",
      amenities: ["Free Wi-Fi", "Gym", "Spa", "Restaurant", "Breakfast", "Air conditioning", "Airport shuttle"],
      image: "1621293954908-907159247fc8", imageAlt: "Modern hotel lobby with wood walls and designer seating",
      gallery: [
        { id: "1631049552057-403cdb8f0658", alt: "Bedroom with white linen and soft light" },
        { id: "1719659018185-8a239c35fb4a", alt: "A felucca sailing on the Nile with Cairo Tower behind" },
        { id: "1572252009286-268acec5ca0a", alt: "Historic mosques in Cairo" }
      ],
      blockedDates: [{ from: "2027-02-01", to: "2027-02-03", reason: "Private event" }],
      rooms: [
        { id: "stay-02-r1", name: "Junior Nile Suite", bed: "1 king bed", maxGuests: 2, price: 6500, inventory: 3,
          image: "1631049552057-403cdb8f0658", description: "A 40 m² suite with a sitting area and partial Nile view.",
          amenities: ["Free Wi-Fi", "Air conditioning", "Breakfast"] },
        { id: "stay-02-r2", name: "Executive River Suite", bed: "1 king bed + sofa bed", maxGuests: 3, price: 9400, inventory: 1,
          image: "1583847268964-b28dc8f51f92", description: "A 62 m² suite with floor-to-ceiling windows over the river and lounge access.",
          amenities: ["Free Wi-Fi", "Spa", "Breakfast", "Airport shuttle"] }
      ]
    },
    {
      id: "stay-03", name: "Coral Haven Resort", type: "Resort",
      country: "Egypt", city: "Hurghada", area: "Sahl Hasheesh",
      address: "Approx. location: Sahl Hasheesh bay, south of Hurghada",
      coordinates: { lat: 27.05, lng: 33.88 },
      currency: "EGP", priceFrom: 7200, popularity: 85, featured: true,
      maxGuests: 5, checkInTime: "14:00", checkOutTime: "11:00",
      timeZone: "Africa/Cairo", taxRate: 0.10, serviceFeeRate: 0.05,
      cancellationPolicy: "Free cancellation up to 24 hours before check-in (14:00 local time).",
      shortDescription: "A Red Sea beach resort with a private reef and lagoon pools.",
      description: "Coral Haven Resort stretches along a quiet bay in Sahl Hasheesh. Snorkel straight from the jetty onto the house reef, relax in one of three lagoon pools, or join a day trip to the Giftun islands. Rooms open onto gardens or the sea, and the kids' club keeps younger guests busy.",
      amenities: ["Free Wi-Fi", "Swimming pool", "Beach access", "Restaurant", "Breakfast", "Family rooms", "Spa", "Air conditioning"],
      image: "1540541338287-41700207dee6", imageAlt: "Resort swimming pool overlooking the sea",
      gallery: [
        { id: "1582623838120-455da222cdc7", alt: "A school of fish over a reef" },
        { id: "1629140727571-9b5c6f6267b4", alt: "White bed with grey pillows" },
        { id: "1568575621216-ca74d9a8c687", alt: "Calm turquoise sea water" }
      ],
      blockedDates: [],
      rooms: [
        { id: "stay-03-r1", name: "Garden Room", bed: "1 king bed or 2 single beds", maxGuests: 2, price: 7200, inventory: 5,
          image: "1629140727571-9b5c6f6267b4", description: "A ground-floor room opening onto tropical gardens.",
          amenities: ["Free Wi-Fi", "Air conditioning", "Breakfast"] },
        { id: "stay-03-r2", name: "Sea View Room", bed: "1 king bed", maxGuests: 3, price: 8600, inventory: 3,
          image: "1611892440504-42a792e24d32", description: "Upper-floor room with a terrace facing the Red Sea.",
          amenities: ["Free Wi-Fi", "Sea view", "Beach access", "Breakfast"] },
        { id: "stay-03-r3", name: "Family Lagoon Suite", bed: "1 king bed + bunk beds", maxGuests: 5, price: 11800, inventory: 2,
          image: "1578683010236-d716f9a3f461", description: "Two connected rooms with direct steps into the lagoon pool.",
          amenities: ["Free Wi-Fi", "Family rooms", "Swimming pool", "Breakfast"] }
      ]
    },
    {
      id: "stay-04", name: "Sapphire Beach Resort", type: "Resort",
      country: "Egypt", city: "Sharm El Sheikh", area: "Naama Bay",
      address: "Approx. location: Naama Bay beachfront, Sharm El Sheikh",
      coordinates: { lat: 27.91, lng: 34.33 },
      currency: "EGP", priceFrom: 8900, popularity: 80, featured: false,
      maxGuests: 4, checkInTime: "14:00", checkOutTime: "12:00",
      timeZone: "Africa/Cairo", taxRate: 0.10, serviceFeeRate: 0.05,
      cancellationPolicy: "Free cancellation up to 24 hours before check-in (14:00 local time).",
      shortDescription: "Palm-shaded pools and a sandy beach on Naama Bay.",
      description: "Sapphire Beach Resort combines a lively beachfront with peaceful palm gardens. Dive centres, the Naama Bay promenade and Ras Mohammed day trips are all close by. After a day in the water, enjoy the spa's hammam or a dinner of fresh fish on the sand.",
      amenities: ["Free Wi-Fi", "Swimming pool", "Beach access", "Spa", "Gym", "Restaurant", "Airport shuttle", "Air conditioning"],
      image: "1549294413-26f195200c16", imageAlt: "Wooden lounge chairs by a pool under palm trees",
      gallery: [
        { id: "1554190914-99eb5365e613", alt: "A wooden dock over the sea" },
        { id: "1631049552057-403cdb8f0658", alt: "Bedroom with white linen" },
        { id: "1602002418816-5c0aeef426aa", alt: "Two lounge chairs on white sand under palm trees" }
      ],
      blockedDates: [{ from: "2027-03-10", to: "2027-03-14", reason: "Pool renovation" }],
      rooms: [
        { id: "stay-04-r1", name: "Palm Garden Room", bed: "1 queen bed", maxGuests: 2, price: 8900, inventory: 4,
          image: "1631049552057-403cdb8f0658", description: "A bright room surrounded by palm gardens, steps from the pool.",
          amenities: ["Free Wi-Fi", "Air conditioning", "Swimming pool"] },
        { id: "stay-04-r2", name: "Beachfront Junior Suite", bed: "1 king bed + sofa bed", maxGuests: 4, price: 12500, inventory: 2,
          image: "1583847268964-b28dc8f51f92", description: "A suite with a lounge and terrace directly on the beach.",
          amenities: ["Free Wi-Fi", "Beach access", "Sea view", "Breakfast"] }
      ]
    },
    {
      id: "stay-05", name: "Maison Lumière Hotel", type: "Hotel",
      country: "France", city: "Paris", area: "7th arrondissement",
      address: "Approx. location: near the Champ de Mars, Paris 7e",
      coordinates: { lat: 48.856, lng: 2.30 },
      currency: "EUR", priceFrom: 320, popularity: 97, featured: true,
      maxGuests: 3, checkInTime: "15:00", checkOutTime: "11:00",
      timeZone: "Europe/Paris", taxRate: 0.10, serviceFeeRate: 0.05,
      cancellationPolicy: "Free cancellation up to 24 hours before check-in (15:00 local time).",
      shortDescription: "A boutique Parisian hotel a few streets from the Eiffel Tower.",
      description: "Maison Lumière is a small boutique hotel in a classic Haussmann building. Rooms combine parquet floors and marble bathrooms with modern comforts, and several look towards the Eiffel Tower. Breakfast is served with fresh pastries from the bakery next door.",
      amenities: ["Free Wi-Fi", "Breakfast", "Air conditioning", "Restaurant", "Airport shuttle"],
      image: "1502602898657-3e91760cbb34", imageAlt: "The Eiffel Tower above Parisian rooftops",
      gallery: [
        { id: "1578683010236-d716f9a3f461", alt: "Bedroom with sofa and white mattress" },
        { id: "1711059985570-4c32ed12a12c", alt: "Bed with white sheets and pillows" },
        { id: "1499856871958-5b9627545d1a", alt: "Pont Alexandre III bridge illuminated at night" }
      ],
      blockedDates: [],
      rooms: [
        { id: "stay-05-r1", name: "Chambre Classique", bed: "1 double bed", maxGuests: 2, price: 320, inventory: 3,
          image: "1711059985570-4c32ed12a12c", description: "A cosy 18 m² room overlooking the inner courtyard.",
          amenities: ["Free Wi-Fi", "Air conditioning"] },
        { id: "stay-05-r2", name: "Chambre Tour Eiffel", bed: "1 king bed", maxGuests: 2, price: 480, inventory: 1,
          image: "1618773928121-c32242e63f39", description: "A 25 m² room with a small balcony and a view of the tower.",
          amenities: ["Free Wi-Fi", "Air conditioning", "Breakfast"] },
        { id: "stay-05-r3", name: "Suite Lumière", bed: "1 king bed + sofa bed", maxGuests: 3, price: 690, inventory: 1,
          image: "1583847268964-b28dc8f51f92", description: "A 40 m² suite with a living room and tall windows.",
          amenities: ["Free Wi-Fi", "Breakfast", "Air conditioning"] }
      ]
    },
    {
      id: "stay-06", name: "Riviera Pearl Apartments", type: "Apartment",
      country: "France", city: "Nice", area: "Promenade des Anglais",
      address: "Approx. location: two streets behind the Promenade des Anglais, Nice",
      coordinates: { lat: 43.695, lng: 7.26 },
      currency: "EUR", priceFrom: 210, popularity: 78, featured: false,
      maxGuests: 6, checkInTime: "16:00", checkOutTime: "10:00",
      timeZone: "Europe/Paris", taxRate: 0.10, serviceFeeRate: 0.05,
      cancellationPolicy: "Free cancellation up to 24 hours before check-in (16:00 local time).",
      shortDescription: "Light-filled serviced apartments steps from the Riviera seafront.",
      description: "Riviera Pearl offers serviced apartments with fully equipped kitchens, ideal for longer stays on the Côte d'Azur. The beach, the flower market of the old town and the tram to the airport are all within walking distance.",
      amenities: ["Free Wi-Fi", "Air conditioning", "Family rooms", "Parking", "Sea view"],
      image: "1643914729809-4aa59fdc4c17", imageAlt: "Aerial view of a coastal city next to the sea",
      gallery: [
        { id: "1522708323590-d24dbb6b0267", alt: "Tidy apartment living room" },
        { id: "1484154218962-a197022b5858", alt: "Modern apartment kitchen" },
        { id: "1503696967350-ad1874122058", alt: "Beach next to a seaside road" }
      ],
      blockedDates: [],
      rooms: [
        { id: "stay-06-r1", name: "Studio Apartment", bed: "1 double bed", maxGuests: 2, price: 210, inventory: 3,
          image: "1502672260266-1c1ef2d93688", description: "An open-plan 32 m² studio with kitchenette. The whole apartment is yours.",
          amenities: ["Free Wi-Fi", "Air conditioning"] },
        { id: "stay-06-r2", name: "One-Bedroom Apartment", bed: "1 king bed + sofa bed", maxGuests: 4, price: 290, inventory: 2,
          image: "1522708323590-d24dbb6b0267", description: "A 55 m² apartment with a separate bedroom and full kitchen.",
          amenities: ["Free Wi-Fi", "Air conditioning", "Family rooms"] },
        { id: "stay-06-r3", name: "Two-Bedroom Sea View Apartment", bed: "1 king bed + 2 single beds + sofa bed", maxGuests: 6, price: 420, inventory: 1,
          image: "1560448204-e02f11c3d0e2", description: "An 85 m² apartment with a balcony looking towards the sea.",
          amenities: ["Free Wi-Fi", "Sea view", "Family rooms", "Parking"] }
      ]
    },
    {
      id: "stay-07", name: "Golden Horizon Hotel", type: "Hotel",
      country: "United Arab Emirates", city: "Dubai", area: "Downtown Dubai",
      address: "Approx. location: Downtown Dubai, near the Dubai Fountain",
      coordinates: { lat: 25.197, lng: 55.274 },
      currency: "AED", priceFrom: 1450, popularity: 95, featured: true,
      maxGuests: 4, checkInTime: "15:00", checkOutTime: "12:00",
      timeZone: "Asia/Dubai", taxRate: 0.10, serviceFeeRate: 0.05,
      cancellationPolicy: "Free cancellation up to 24 hours before check-in (15:00 local time).",
      shortDescription: "A high-rise hotel in Downtown Dubai with skyline views.",
      description: "Golden Horizon Hotel rises above Downtown Dubai with views of the city's most famous skyline. Guests enjoy an infinity pool on the 40th floor, a full spa and direct access to the mall and metro. The concierge can arrange desert safaris and dhow dinner cruises.",
      amenities: ["Free Wi-Fi", "Swimming pool", "Gym", "Spa", "Restaurant", "Parking", "Airport shuttle", "Air conditioning"],
      image: "1512453979798-5ea266f8880c", imageAlt: "Dubai skyline with a tall tower above a highway",
      gallery: [
        { id: "1583847268964-b28dc8f51f92", alt: "Living room with a large window" },
        { id: "1546412414-e1885259563a", alt: "A sail-shaped tower on the Dubai coast during the day" },
        { id: "1580674684081-7617fbf3d745", alt: "High-rise buildings beside the water" }
      ],
      blockedDates: [],
      rooms: [
        { id: "stay-07-r1", name: "Deluxe Skyline Room", bed: "1 king bed", maxGuests: 2, price: 1450, inventory: 5,
          image: "1611892440504-42a792e24d32", description: "A 38 m² room with floor-to-ceiling windows over the city.",
          amenities: ["Free Wi-Fi", "Air conditioning", "Gym"] },
        { id: "stay-07-r2", name: "Fountain View Suite", bed: "1 king bed + sofa bed", maxGuests: 4, price: 2600, inventory: 2,
          image: "1583847268964-b28dc8f51f92", description: "A 70 m² suite facing the fountain, with a dining area.",
          amenities: ["Free Wi-Fi", "Breakfast", "Spa", "Family rooms"] }
      ]
    },
    {
      id: "stay-08", name: "Oasis Residence", type: "Apartment",
      country: "United Arab Emirates", city: "Abu Dhabi", area: "Corniche",
      address: "Approx. location: Abu Dhabi Corniche, near the public beach",
      coordinates: { lat: 24.47, lng: 54.34 },
      currency: "AED", priceFrom: 980, popularity: 72, featured: false,
      maxGuests: 6, checkInTime: "15:00", checkOutTime: "11:00",
      timeZone: "Asia/Dubai", taxRate: 0.10, serviceFeeRate: 0.05,
      cancellationPolicy: "Free cancellation up to 24 hours before check-in (15:00 local time).",
      shortDescription: "Spacious serviced apartments on the Abu Dhabi Corniche.",
      description: "Oasis Residence offers serviced apartments with kitchens and Gulf views, popular with families and business travellers. The Corniche beach is across the road, and the Sheikh Zayed Grand Mosque and Louvre Abu Dhabi are a short drive away.",
      amenities: ["Free Wi-Fi", "Swimming pool", "Gym", "Parking", "Family rooms", "Air conditioning"],
      image: "1603565095944-2a6f33bb517c", imageAlt: "City skyline across the sea during the day",
      gallery: [
        { id: "1502672260266-1c1ef2d93688", alt: "Grey loveseat beside a wooden table" },
        { id: "1560448204-e02f11c3d0e2", alt: "Beige couch and armchair" },
        { id: "1512632578888-169bbbc64f33", alt: "Sheikh Zayed Grand Mosque reflected in a pool" }
      ],
      blockedDates: [],
      rooms: [
        { id: "stay-08-r1", name: "One-Bedroom Residence", bed: "1 king bed", maxGuests: 3, price: 980, inventory: 3,
          image: "1560448204-e02f11c3d0e2", description: "A 65 m² apartment with living room and kitchen. The whole unit is yours.",
          amenities: ["Free Wi-Fi", "Air conditioning"] },
        { id: "stay-08-r2", name: "Two-Bedroom Gulf View Residence", bed: "1 king bed + 2 single beds + sofa bed", maxGuests: 6, price: 1520, inventory: 2,
          image: "1564078516393-cf04bd966897", description: "A 110 m² apartment with Gulf views and two bathrooms.",
          amenities: ["Free Wi-Fi", "Sea view", "Family rooms", "Parking"] }
      ]
    },
    {
      id: "stay-09", name: "Ocean Bliss Villas", type: "Villa",
      country: "Maldives", city: "Baa Atoll", area: "Baa Atoll",
      address: "Approx. location: private island in Baa Atoll (seaplane transfer from Malé)",
      coordinates: { lat: 5.2, lng: 73.0 },
      currency: "MVR", priceFrom: 14500, popularity: 90, featured: true,
      maxGuests: 4, checkInTime: "14:00", checkOutTime: "12:00",
      timeZone: "Indian/Maldives", taxRate: 0.10, serviceFeeRate: 0.05,
      cancellationPolicy: "Free cancellation up to 24 hours before check-in (14:00 local time).",
      shortDescription: "Overwater and beach villas on a private island lagoon.",
      description: "Ocean Bliss Villas is a collection of thatched villas spread over a calm lagoon. Each villa has its own deck with steps into the water, and the house reef is home to turtles and reef sharks. Dine on the sandbank, take a sunset dolphin cruise or simply do nothing at all.",
      amenities: ["Free Wi-Fi", "Private pool", "Beach access", "Spa", "Restaurant", "Breakfast", "Sea view", "Airport shuttle"],
      image: "1514282401047-d79a71a590e8", imageAlt: "Overwater bungalows connected by wooden walkways",
      gallery: [
        { id: "1573843981267-be1999ff37cd", alt: "Aerial view of resort villas and an island" },
        { id: "1590523277543-a94d2e4eb00b", alt: "Wooden cottage over blue water" },
        { id: "1547528114-f4daa226e256", alt: "Coconut palms leaning over the shore" }
      ],
      blockedDates: [],
      rooms: [
        { id: "stay-09-r1", name: "Beach Villa", bed: "1 king bed", maxGuests: 2, price: 14500, inventory: 3,
          image: "1547528114-f4daa226e256", description: "A private villa on the sand with an outdoor shower. The whole villa is yours.",
          amenities: ["Beach access", "Breakfast", "Free Wi-Fi"] },
        { id: "stay-09-r2", name: "Overwater Pool Villa", bed: "1 king bed + daybed", maxGuests: 3, price: 21800, inventory: 2,
          image: "1590523277543-a94d2e4eb00b", description: "An overwater villa with a plunge pool and glass floor panel.",
          amenities: ["Private pool", "Sea view", "Breakfast", "Free Wi-Fi"] },
        { id: "stay-09-r3", name: "Two-Bedroom Family Villa", bed: "2 king beds", maxGuests: 4, price: 29500, inventory: 1,
          image: "1573843981267-be1999ff37cd", description: "A beachfront villa with two bedrooms and a large private pool.",
          amenities: ["Private pool", "Family rooms", "Beach access", "Breakfast"] }
      ]
    },
    {
      id: "stay-10", name: "Alpine Serenity Lodge", type: "Hotel",
      country: "Switzerland", city: "Interlaken", area: "Bernese Oberland",
      address: "Approx. location: hillside above Interlaken, Bernese Oberland",
      coordinates: { lat: 46.686, lng: 7.86 },
      currency: "CHF", priceFrom: 390, popularity: 86, featured: true,
      maxGuests: 4, checkInTime: "15:00", checkOutTime: "11:00",
      timeZone: "Europe/Zurich", taxRate: 0.10, serviceFeeRate: 0.05,
      cancellationPolicy: "Free cancellation up to 24 hours before check-in (15:00 local time).",
      shortDescription: "A wooden mountain lodge with views of the Jungfrau peaks.",
      description: "Alpine Serenity Lodge is a timber chalet-style hotel between Lake Thun and Lake Brienz. Wake up to views of the Jungfrau, take the train into the mountains, then warm up by the fireplace or in the panoramic sauna. Breakfast features Swiss cheese, bread and local honey.",
      amenities: ["Free Wi-Fi", "Spa", "Restaurant", "Breakfast", "Parking", "Family rooms"],
      image: "1568605114967-8130f3a36994", imageAlt: "A brown and black wooden house",
      gallery: [
        { id: "1527095655060-4026c4af2b25", alt: "Oeschinensee lake surrounded by snowy mountains" },
        { id: "1594069758873-e79e9075eb7d", alt: "Wooden houses below a mountain" },
        { id: "1512918728675-ed5a9ecdebfd", alt: "Wooden bed frame with white cover" }
      ],
      blockedDates: [{ from: "2027-04-20", to: "2027-04-25", reason: "Seasonal maintenance" }],
      rooms: [
        { id: "stay-10-r1", name: "Alpine Double Room", bed: "1 double bed", maxGuests: 2, price: 390, inventory: 4,
          image: "1512918728675-ed5a9ecdebfd", description: "A warm pine-panelled room with a mountain-facing window.",
          amenities: ["Free Wi-Fi", "Breakfast"] },
        { id: "stay-10-r2", name: "Jungfrau Balcony Suite", bed: "1 king bed + sofa bed", maxGuests: 4, price: 640, inventory: 1,
          image: "1564078516393-cf04bd966897", description: "A suite with a large balcony facing the Jungfrau massif.",
          amenities: ["Free Wi-Fi", "Breakfast", "Spa", "Family rooms"] }
      ]
    },
    {
      id: "stay-11", name: "Lakeview Residence", type: "Apartment",
      country: "Switzerland", city: "Zurich", area: "Seefeld",
      address: "Approx. location: Seefeld district, near the lake promenade, Zurich",
      coordinates: { lat: 47.36, lng: 8.55 },
      currency: "CHF", priceFrom: 280, popularity: 74, featured: false,
      maxGuests: 4, checkInTime: "15:00", checkOutTime: "10:00",
      timeZone: "Europe/Zurich", taxRate: 0.10, serviceFeeRate: 0.05,
      cancellationPolicy: "Free cancellation up to 24 hours before check-in (15:00 local time).",
      shortDescription: "Design apartments near Lake Zurich's promenade.",
      description: "Lakeview Residence offers calm, design-led apartments in the leafy Seefeld district. Walk to the lake for a swim in summer, or take the tram into the old town in ten minutes. Each apartment has a kitchen, washing machine and fast Wi-Fi for remote work.",
      amenities: ["Free Wi-Fi", "Air conditioning", "Parking", "Family rooms"],
      image: "1573137785546-9d19e4f33f87", imageAlt: "Zurich riverside buildings under a white sky",
      gallery: [
        { id: "1564078516393-cf04bd966897", alt: "Grey chaise couch beside a window" },
        { id: "1586023492125-27b2c045efd7", alt: "Yellow padded chair in a living room" },
        { id: "1515488764276-beab7607c1e6", alt: "City landscape by the water" }
      ],
      blockedDates: [],
      rooms: [
        { id: "stay-11-r1", name: "City Studio", bed: "1 queen bed", maxGuests: 2, price: 280, inventory: 2,
          image: "1586023492125-27b2c045efd7", description: "A 35 m² studio with kitchenette and work corner. The whole studio is yours.",
          amenities: ["Free Wi-Fi", "Air conditioning"] },
        { id: "stay-11-r2", name: "Lake View Apartment", bed: "1 king bed + sofa bed", maxGuests: 4, price: 410, inventory: 1,
          image: "1628592102751-ba83b0314276", description: "A 70 m² apartment with a lake-facing balcony.",
          amenities: ["Free Wi-Fi", "Family rooms", "Parking"] }
      ]
    },
    {
      id: "stay-12", name: "Emerald Jungle Villas", type: "Villa",
      country: "Indonesia", city: "Bali", area: "Ubud",
      address: "Approx. location: Ayung river valley, near Ubud, Bali",
      coordinates: { lat: -8.5, lng: 115.26 },
      currency: "IDR", priceFrom: 4200000, popularity: 89, featured: true,
      maxGuests: 6, checkInTime: "14:00", checkOutTime: "12:00",
      timeZone: "Asia/Makassar", taxRate: 0.10, serviceFeeRate: 0.05,
      cancellationPolicy: "Free cancellation up to 24 hours before check-in (14:00 local time).",
      shortDescription: "Private pool villas in the jungle valleys of Ubud.",
      description: "Emerald Jungle Villas hides above the Ayung river valley, surrounded by rice terraces and rainforest. Every villa has its own pool and open-air living space. Join a morning yoga class, explore Ubud's temples and markets, or book a Balinese massage at the riverside spa.",
      amenities: ["Free Wi-Fi", "Private pool", "Spa", "Breakfast", "Airport shuttle", "Restaurant", "Air conditioning"],
      image: "1582268611958-ebfd161ef9cf", imageAlt: "Modern villa with glass walls beside a swimming pool",
      gallery: [
        { id: "1555400038-63f5ba517a47", alt: "Green rice terraces with palm trees" },
        { id: "1537996194471-e657df975ab4", alt: "Temple reflected in a calm lake" },
        { id: "1613977257365-aaae5a9817ff", alt: "White villa with a swimming pool" }
      ],
      blockedDates: [],
      rooms: [
        { id: "stay-12-r1", name: "One-Bedroom Pool Villa", bed: "1 king bed", maxGuests: 2, price: 4200000, inventory: 3,
          image: "1613977257365-aaae5a9817ff", description: "A private villa with plunge pool and outdoor bathtub. The whole villa is yours.",
          amenities: ["Private pool", "Breakfast", "Free Wi-Fi"] },
        { id: "stay-12-r2", name: "Two-Bedroom Valley Villa", bed: "2 king beds", maxGuests: 4, price: 6900000, inventory: 2,
          image: "1600596542815-ffad4c1539a9", description: "A villa with two pavilions and an infinity pool over the valley.",
          amenities: ["Private pool", "Family rooms", "Breakfast"] },
        { id: "stay-12-r3", name: "Three-Bedroom Family Estate", bed: "3 king beds", maxGuests: 6, price: 9800000, inventory: 1,
          image: "1580587771525-78b9dba3b914", description: "A large estate with garden, private chef on request and a 15 m pool.",
          amenities: ["Private pool", "Family rooms", "Airport shuttle"] }
      ]
    }
  ];

  /* Predefined fictional reviews (3-5 per property).
     The average rating and review count shown on the site are
     calculated from these reviews plus any reviews saved by users. */
  const reviews = [
    { id: "rv-01a", propertyId: "stay-01", author: "Mariam K.", rating: 5, date: "2026-10-14", comment: "The sea view from our balcony was beautiful and breakfast on the terrace was a great start to every day." },
    { id: "rv-01b", propertyId: "stay-01", author: "Daniel R.", rating: 4, date: "2026-09-02", comment: "Friendly staff and a perfect location on the Corniche. Traffic noise at night on the city side." },
    { id: "rv-01c", propertyId: "stay-01", author: "Hana S.", rating: 5, date: "2026-07-21", comment: "Spotless rooms and the rooftop pool is lovely at sunset." },
    { id: "rv-01d", propertyId: "stay-01", author: "Omar F.", rating: 4, date: "2026-05-30", comment: "Good value for Alexandria. Seafood restaurants within walking distance." },

    { id: "rv-02a", propertyId: "stay-02", author: "Laura M.", rating: 5, date: "2026-11-01", comment: "Waking up to the Nile was unforgettable. The concierge organised a perfect pyramids morning." },
    { id: "rv-02b", propertyId: "stay-02", author: "Youssef A.", rating: 5, date: "2026-08-18", comment: "Very quiet for central Cairo, and the suite was huge." },
    { id: "rv-02c", propertyId: "stay-02", author: "Chen W.", rating: 4, date: "2026-06-09", comment: "Excellent restaurant. The gym is small but well equipped." },

    { id: "rv-03a", propertyId: "stay-03", author: "Sophie L.", rating: 5, date: "2026-10-27", comment: "The house reef is amazing - we saw a turtle on our first snorkel!" },
    { id: "rv-03b", propertyId: "stay-03", author: "Ahmed N.", rating: 4, date: "2026-09-15", comment: "Great for families, the kids loved the lagoon pools. Buffet could have more variety." },
    { id: "rv-03c", propertyId: "stay-03", author: "Petra V.", rating: 4, date: "2026-04-04", comment: "Calm bay and very helpful dive centre." },
    { id: "rv-03d", propertyId: "stay-03", author: "James T.", rating: 5, date: "2026-02-19", comment: "Our sea view room had the best sunrise view I have ever seen." },

    { id: "rv-04a", propertyId: "stay-04", author: "Nour E.", rating: 4, date: "2026-11-11", comment: "Lovely gardens and the beach is right there. Rooms are a little dated." },
    { id: "rv-04b", propertyId: "stay-04", author: "Marco P.", rating: 5, date: "2026-08-23", comment: "The spa hammam was the highlight of our trip." },
    { id: "rv-04c", propertyId: "stay-04", author: "Emily J.", rating: 4, date: "2026-03-12", comment: "Easy airport shuttle and very kind staff." },

    { id: "rv-05a", propertyId: "stay-05", author: "Isabelle D.", rating: 5, date: "2026-10-05", comment: "Charming hotel, and the view of the Eiffel Tower from our room was magical." },
    { id: "rv-05b", propertyId: "stay-05", author: "Kareem H.", rating: 5, date: "2026-09-19", comment: "Best croissants in Paris at breakfast! Small rooms but beautifully designed." },
    { id: "rv-05c", propertyId: "stay-05", author: "Anna B.", rating: 5, date: "2026-06-28", comment: "Quiet street, excellent service, perfect location for walking." },
    { id: "rv-05d", propertyId: "stay-05", author: "Tom G.", rating: 4, date: "2026-03-03", comment: "Lovely stay. The lift is tiny, so pack light." },
    { id: "rv-05e", propertyId: "stay-05", author: "Salma R.", rating: 5, date: "2026-01-17", comment: "The suite felt like a real Parisian apartment." },

    { id: "rv-06a", propertyId: "stay-06", author: "Lukas F.", rating: 4, date: "2026-09-08", comment: "Spacious apartment and a five-minute walk to the beach." },
    { id: "rv-06b", propertyId: "stay-06", author: "Rana M.", rating: 5, date: "2026-07-14", comment: "Kitchen had everything we needed for a two-week family stay." },
    { id: "rv-06c", propertyId: "stay-06", author: "Giulia C.", rating: 4, date: "2026-05-02", comment: "Bright and clean. Street parking can be difficult." },

    { id: "rv-07a", propertyId: "stay-07", author: "Fatima Z.", rating: 5, date: "2026-11-20", comment: "Infinity pool with the skyline view is incredible at night." },
    { id: "rv-07b", propertyId: "stay-07", author: "Michael O.", rating: 5, date: "2026-10-02", comment: "Seamless check-in and great access to the metro." },
    { id: "rv-07c", propertyId: "stay-07", author: "Priya S.", rating: 4, date: "2026-07-30", comment: "Excellent spa. The restaurant is pricey but very good." },
    { id: "rv-07d", propertyId: "stay-07", author: "Hassan B.", rating: 5, date: "2026-04-26", comment: "We watched the fountain show from our suite. Highly recommended." },

    { id: "rv-08a", propertyId: "stay-08", author: "Sara L.", rating: 4, date: "2026-10-19", comment: "Great for a family - two bathrooms made life easy." },
    { id: "rv-08b", propertyId: "stay-08", author: "Ibrahim K.", rating: 4, date: "2026-06-21", comment: "Comfortable apartment for a business trip, quiet and well located." },
    { id: "rv-08c", propertyId: "stay-08", author: "Olivia N.", rating: 5, date: "2026-02-08", comment: "Beach across the road and a lovely pool." },

    { id: "rv-09a", propertyId: "stay-09", author: "Leila A.", rating: 5, date: "2026-11-03", comment: "Paradise. We swam with turtles right from our villa deck." },
    { id: "rv-09b", propertyId: "stay-09", author: "Ryan C.", rating: 5, date: "2026-08-12", comment: "Perfect honeymoon. The sandbank dinner was unforgettable." },
    { id: "rv-09c", propertyId: "stay-09", author: "Mei T.", rating: 5, date: "2026-05-25", comment: "Staff remembered our names from the first day." },
    { id: "rv-09d", propertyId: "stay-09", author: "Karim S.", rating: 4, date: "2026-01-30", comment: "Stunning, although the seaplane transfer depends on the weather." },

    { id: "rv-10a", propertyId: "stay-10", author: "Eva K.", rating: 5, date: "2026-10-10", comment: "Waking up to the Jungfrau from bed - wonderful." },
    { id: "rv-10b", propertyId: "stay-10", author: "Mostafa E.", rating: 4, date: "2026-08-04", comment: "Cosy lodge and excellent breakfast. Steep walk up from the station." },
    { id: "rv-10c", propertyId: "stay-10", author: "Chloe W.", rating: 5, date: "2026-02-14", comment: "The sauna after a day of skiing was perfect." },

    { id: "rv-11a", propertyId: "stay-11", author: "Jonas H.", rating: 4, date: "2026-09-27", comment: "Quiet, stylish apartment, close to the lake." },
    { id: "rv-11b", propertyId: "stay-11", author: "Aya M.", rating: 4, date: "2026-07-07", comment: "Good base for exploring Zurich. Compact studio." },
    { id: "rv-11c", propertyId: "stay-11", author: "Ben S.", rating: 5, date: "2026-03-19", comment: "Fast Wi-Fi - ideal for working remotely for a week." },

    { id: "rv-12a", propertyId: "stay-12", author: "Nadia F.", rating: 5, date: "2026-11-15", comment: "Our private pool overlooked the jungle. Pure peace." },
    { id: "rv-12b", propertyId: "stay-12", author: "Lucas M.", rating: 5, date: "2026-09-01", comment: "The morning yoga and riverside spa were highlights." },
    { id: "rv-12c", propertyId: "stay-12", author: "Ayesha R.", rating: 4, date: "2026-06-16", comment: "Beautiful villa, but expect a few insects - it is the jungle after all." },
    { id: "rv-12d", propertyId: "stay-12", author: "Tim D.", rating: 5, date: "2026-04-11", comment: "The staff arranged a great driver for the temples tour." }
  ];

  /* The full list of amenities that can be used as filters. */
  const amenityList = [
    "Free Wi-Fi", "Swimming pool", "Parking", "Gym", "Spa", "Restaurant",
    "Air conditioning", "Breakfast", "Beach access", "Airport shuttle",
    "Family rooms", "Private pool", "Sea view"
  ];

  const propertyTypes = ["Hotel", "Resort", "Apartment", "Villa"];

  /* Small helper: find one property by its id (returns undefined if missing). */
  function getProperty(id) {
    return properties.find(function (p) { return p.id === id; });
  }

  /* Small helper: find a country object by its display name. */
  function getCountry(name) {
    return countries.find(function (c) { return c.name === name || c.id === name; });
  }

  return {
    photo: photo,
    countries: countries,
    properties: properties,
    reviews: reviews,
    amenityList: amenityList,
    propertyTypes: propertyTypes,
    demoUsdRates: demoUsdRates,
    getProperty: getProperty,
    getCountry: getCountry
  };
})();
