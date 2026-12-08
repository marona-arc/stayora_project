/* =====================================================================
   Stayora - storage.js
   ---------------------------------------------------------------------
   Reading and writing the demo "database" in localStorage.

   IMPORTANT: localStorage is a DEMONSTRATION mechanism only. It lives
   in this browser, can be edited by anyone using the developer tools,
   and is not a secure or shared database.

   Keys used:
     stayora_users            array of registered demo users
     stayora_session          { userId, loggedInAt } of the logged-in user
     stayora_favorites        { guest: [ids], <userId>: [ids] }
     stayora_bookings         array of all bookings (each has a userId)
     stayora_reviews          array of reviews written by users
     stayora_theme            "light" or "dark"
     stayora_pending_booking  booking draft kept while the user logs in

   Exposes ONE global object: Store.
   ===================================================================== */

const Store = (function () {
  const KEYS = {
    users: "stayora_users",
    session: "stayora_session",
    favorites: "stayora_favorites",
    bookings: "stayora_bookings",
    reviews: "stayora_reviews",
    theme: "stayora_theme",
    pending: "stayora_pending_booking"
  };

  /* ---------- Generic helpers ---------- */

  /* Read a JSON value. If the key is missing OR the JSON is corrupted,
     return the fallback value instead of crashing the page. */
  function read(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (raw === null) return fallback;
      const value = JSON.parse(raw);
      return value === null ? fallback : value;
    } catch (error) {
      console.warn("Stayora: could not read " + key + ", using default.", error);
      return fallback;
    }
  }

  function write(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (error) {
      console.warn("Stayora: could not save " + key + ".", error);
      return false;
    }
  }

  function remove(key) {
    localStorage.removeItem(key);
  }

  /* Read a value that must be an array (protects against corrupted data). */
  function readArray(key) {
    const value = read(key, []);
    return Array.isArray(value) ? value : [];
  }

  /* Create a reasonably unique id such as "u-lq3k9z-4f8a". */
  function makeId(prefix) {
    return prefix + "-" + Date.now().toString(36) + "-" +
      Math.random().toString(36).slice(2, 6);
  }

  /* ---------- Password hashing (demo only) ---------- */

  function bytesToHex(buffer) {
    return Array.from(new Uint8Array(buffer))
      .map(function (b) { return b.toString(16).padStart(2, "0"); })
      .join("");
  }

  function randomSalt() {
    const bytes = new Uint8Array(16);
    crypto.getRandomValues(bytes);
    return bytesToHex(bytes);
  }

  /* Turn a password into a salted PBKDF2 verifier with the browser's
     Web Crypto API. We never store the plain password.
     Web Crypto needs a secure context (http://localhost via Live Server
     is fine). If it is missing we throw a clear error. */
  async function hashPassword(password, salt) {
    if (!window.crypto || !window.crypto.subtle) {
      throw new Error("Your browser blocked the Web Crypto API. Please open the site through VS Code Live Server (http://127.0.0.1).");
    }
    const encoder = new TextEncoder();
    const keyMaterial = await crypto.subtle.importKey(
      "raw", encoder.encode(password), "PBKDF2", false, ["deriveBits"]
    );
    const bits = await crypto.subtle.deriveBits(
      { name: "PBKDF2", salt: encoder.encode(salt), iterations: 100000, hash: "SHA-256" },
      keyMaterial, 256
    );
    return bytesToHex(bits);
  }

  /* ---------- Users and session ---------- */

  function getUsers() { return readArray(KEYS.users); }

  function findUserByEmail(email) {
    const wanted = String(email).trim().toLowerCase();
    return getUsers().find(function (u) { return u.email === wanted; });
  }

  function getUserById(id) {
    return getUsers().find(function (u) { return u.id === id; });
  }

  /* Register a new user. Returns { ok, error, user }. */
  async function registerUser(name, email, password) {
    const cleanEmail = String(email).trim().toLowerCase();
    if (findUserByEmail(cleanEmail)) {
      return { ok: false, error: "An account with this email already exists. Please log in instead." };
    }
    const salt = randomSalt();
    const passwordHash = await hashPassword(password, salt);
    const user = {
      id: makeId("u"),
      name: String(name).trim(),
      email: cleanEmail,
      phone: "",
      salt: salt,
      passwordHash: passwordHash,
      createdAt: new Date().toISOString()
    };
    const users = getUsers();
    users.push(user); // add ONE user, keep everybody else
    write(KEYS.users, users);
    return { ok: true, user: user };
  }

  /* Check an email + password. Returns the user or null. */
  async function verifyLogin(email, password) {
    const user = findUserByEmail(email);
    if (!user) return null;
    const hash = await hashPassword(password, user.salt);
    return hash === user.passwordHash ? user : null;
  }

  /* Update only the given fields of one user. */
  function updateUser(userId, changes) {
    const users = getUsers();
    const index = users.findIndex(function (u) { return u.id === userId; });
    if (index === -1) return null;
    users[index] = Object.assign({}, users[index], changes);
    write(KEYS.users, users);
    return users[index];
  }

  function login(user) {
    write(KEYS.session, { userId: user.id, loggedInAt: new Date().toISOString() });
    mergeGuestFavorites(user.id);
  }

  function logout() { remove(KEYS.session); }

  /* Returns the logged-in user object, or null for guests. */
  function getCurrentUser() {
    const session = read(KEYS.session, null);
    if (!session || !session.userId) return null;
    const user = getUserById(session.userId);
    if (!user) { logout(); return null; } // session for a deleted user
    return user;
  }

  /* ---------- Favorites ---------- */

  /* Favorites are stored per owner: "guest" for visitors who are not
     logged in, or the user id. A user only ever sees their own list. */
  function favoritesOwner() {
    const user = getCurrentUser();
    return user ? user.id : "guest";
  }

  function getAllFavorites() {
    const value = read(KEYS.favorites, {});
    return (value && typeof value === "object" && !Array.isArray(value)) ? value : {};
  }

  function getFavorites() {
    const list = getAllFavorites()[favoritesOwner()];
    return Array.isArray(list) ? list : [];
  }

  function isFavorite(propertyId) {
    return getFavorites().indexOf(propertyId) !== -1;
  }

  /* Add or remove a property. Returns true if it is now saved. */
  function toggleFavorite(propertyId) {
    const all = getAllFavorites();
    const owner = favoritesOwner();
    const list = Array.isArray(all[owner]) ? all[owner] : [];
    const index = list.indexOf(propertyId);
    if (index === -1) list.push(propertyId); else list.splice(index, 1);
    all[owner] = list;
    write(KEYS.favorites, all);
    return index === -1;
  }

  /* After login, move the guest wishlist into the user's list (no duplicates). */
  function mergeGuestFavorites(userId) {
    const all = getAllFavorites();
    const guestList = Array.isArray(all.guest) ? all.guest : [];
    if (guestList.length === 0) return;
    const userList = Array.isArray(all[userId]) ? all[userId] : [];
    guestList.forEach(function (id) {
      if (userList.indexOf(id) === -1) userList.push(id);
    });
    all[userId] = userList;
    all.guest = [];
    write(KEYS.favorites, all);
  }

  /* ---------- Reviews ---------- */

  function getUserReviews() { return readArray(KEYS.reviews); }

  /* Predefined + user reviews for one property, newest first. */
  function getReviewsFor(propertyId) {
    const predefined = StayoraData.reviews.filter(function (r) { return r.propertyId === propertyId; });
    const saved = getUserReviews().filter(function (r) { return r.propertyId === propertyId; });
    return predefined.concat(saved).sort(function (a, b) {
      return a.date < b.date ? 1 : -1;
    });
  }

  /* Average rating (1 decimal) and count, always computed from the
     reviews that are actually shown, so the numbers stay consistent. */
  function getRatingSummary(propertyId) {
    const list = getReviewsFor(propertyId);
    if (list.length === 0) return { average: 0, count: 0 };
    const total = list.reduce(function (sum, r) { return sum + Number(r.rating); }, 0);
    return { average: Math.round((total / list.length) * 10) / 10, count: list.length };
  }

  /* One review per user per property: saving again edits it. */
  function saveReview(propertyId, user, rating, comment) {
    const reviews = getUserReviews();
    const existing = reviews.find(function (r) {
      return r.propertyId === propertyId && r.userId === user.id;
    });
    const today = DateUtils.todayString();
    if (existing) {
      existing.rating = rating;
      existing.comment = comment;
      existing.date = today;
      existing.edited = true;
    } else {
      reviews.push({
        id: makeId("rv"), propertyId: propertyId, userId: user.id,
        author: user.name, rating: rating, comment: comment, date: today
      });
    }
    write(KEYS.reviews, reviews);
    return !existing;
  }

  function getMyReview(propertyId, userId) {
    return getUserReviews().find(function (r) {
      return r.propertyId === propertyId && r.userId === userId;
    });
  }

  /* ---------- Bookings ---------- */

  function getBookings() { return readArray(KEYS.bookings); }

  function saveBookings(list) { write(KEYS.bookings, list); }

  function getBookingsForUser(userId) {
    return getBookings().filter(function (b) { return b.userId === userId; });
  }

  function getBookingByRef(reference) {
    return getBookings().find(function (b) { return b.reference === reference; });
  }

  /* Booking reference such as "STY-261207-K4QZ". Guaranteed unique
     among the stored bookings. */
  function makeReference() {
    const letters = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    const now = new Date();
    const datePart = String(now.getFullYear()).slice(2) +
      String(now.getMonth() + 1).padStart(2, "0") +
      String(now.getDate()).padStart(2, "0");
    let reference;
    do {
      let random = "";
      for (let i = 0; i < 4; i++) {
        random += letters[Math.floor(Math.random() * letters.length)];
      }
      reference = "STY-" + datePart + "-" + random;
    } while (getBookingByRef(reference));
    return reference;
  }

  function addBooking(booking) {
    const list = getBookings();
    list.push(booking);
    saveBookings(list);
  }

  function updateBooking(reference, changes) {
    const list = getBookings();
    const index = list.findIndex(function (b) { return b.reference === reference; });
    if (index === -1) return null;
    list[index] = Object.assign({}, list[index], changes);
    saveBookings(list);
    return list[index];
  }

  /* ---------- Pending booking (kept while the user logs in) ---------- */

  function getPendingBooking() { return read(KEYS.pending, null); }
  function savePendingBooking(draft) { write(KEYS.pending, draft); }
  function clearPendingBooking() { remove(KEYS.pending); }

  /* ---------- Theme ---------- */

  function getTheme() {
    const value = read(KEYS.theme, "light");
    return value === "dark" ? "dark" : "light";
  }
  function saveTheme(theme) { write(KEYS.theme, theme); }

  return {
    KEYS: KEYS,
    read: read, write: write, makeId: makeId,
    registerUser: registerUser, verifyLogin: verifyLogin, updateUser: updateUser,
    findUserByEmail: findUserByEmail, getCurrentUser: getCurrentUser,
    login: login, logout: logout,
    getFavorites: getFavorites, isFavorite: isFavorite, toggleFavorite: toggleFavorite,
    getReviewsFor: getReviewsFor, getRatingSummary: getRatingSummary,
    saveReview: saveReview, getMyReview: getMyReview,
    getBookings: getBookings, getBookingsForUser: getBookingsForUser,
    getBookingByRef: getBookingByRef, makeReference: makeReference,
    addBooking: addBooking, updateBooking: updateBooking,
    getPendingBooking: getPendingBooking, savePendingBooking: savePendingBooking,
    clearPendingBooking: clearPendingBooking,
    getTheme: getTheme, saveTheme: saveTheme
  };
})();
