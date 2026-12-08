/* =====================================================================
   Stayora - auth.js
   Login and registration on auth.html (demo authentication).

   auth.html?return=<page>&reason=booking
     return  page to open after a successful login (only pages of this
             site are accepted, to avoid redirecting to other websites)
     reason  shows a short explanation (booking / review / account)
   ===================================================================== */

document.addEventListener("DOMContentLoaded", function () {
  const params = new URLSearchParams(window.location.search);
  const returnTo = safeReturn(params.get("return"));

  /* Only allow simple relative links to our own .html pages. */
  function safeReturn(value) {
    if (!value) return "account.html";
    if (/^[a-z]+\.html([?#][^\s]*)?$/i.test(value)) return value;
    return "account.html";
  }

  // Already logged in? Go straight to the intended page.
  if (Store.getCurrentUser()) {
    window.location.replace(returnTo);
    return;
  }

  const reasons = {
    booking: "Your booking is saved. Log in or create an account to confirm it; we will bring you back to checkout.",
    review: "Log in to write a review.",
    account: "Please log in to see your account and bookings."
  };
  const reasonBox = document.getElementById("auth-reason");
  if (reasons[params.get("reason")]) {
    reasonBox.textContent = reasons[params.get("reason")];
    reasonBox.hidden = false;
  }

  /* ---------- Tabs (Log in / Create account) ---------- */
  const tabs = [document.getElementById("tab-login"), document.getElementById("tab-register")];
  function selectTab(tab) {
    tabs.forEach(function (t) {
      const selected = t === tab;
      t.setAttribute("aria-selected", String(selected));
      t.tabIndex = selected ? 0 : -1;
      document.getElementById(t.getAttribute("aria-controls")).hidden = !selected;
    });
  }
  tabs.forEach(function (tab, index) {
    tab.addEventListener("click", function () { selectTab(tab); });
    // Left / right arrow keys move between tabs (WAI-ARIA tabs pattern).
    tab.addEventListener("keydown", function (event) {
      if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
        const next = tabs[(index + 1) % tabs.length];
        selectTab(next);
        next.focus();
      }
    });
  });
  if (params.get("mode") === "register") selectTab(tabs[1]);

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  function finishLogin(user, message) {
    Store.login(user);
    UI.toast(message);
    window.setTimeout(function () { window.location.replace(returnTo); }, 700);
  }

  /* ---------- Login ---------- */
  const loginForm = document.getElementById("login-form");
  const loginError = document.getElementById("login-error");
  loginForm.addEventListener("submit", async function (event) {
    event.preventDefault();
    UI.clearErrors(loginForm);
    loginError.hidden = true;
    const email = document.getElementById("login-email");
    const password = document.getElementById("login-password");
    let ok = true;
    if (!emailPattern.test(email.value.trim())) { UI.setFieldError(email, "Enter a valid email address."); ok = false; }
    if (!password.value) { UI.setFieldError(password, "Enter your password."); ok = false; }
    if (!ok) return;

    const button = loginForm.querySelector("button[type='submit']");
    button.disabled = true;
    try {
      const user = await Store.verifyLogin(email.value, password.value);
      if (!user) {
        loginError.textContent = "The email or password is incorrect. Please try again or create an account.";
        loginError.hidden = false;
        password.value = "";
        password.focus();
        return;
      }
      finishLogin(user, "Welcome back, " + user.name + "!");
    } catch (error) {
      loginError.textContent = error.message;
      loginError.hidden = false;
    } finally {
      button.disabled = false;
    }
  });

  /* ---------- Registration ---------- */
  const registerForm = document.getElementById("register-form");
  const registerError = document.getElementById("register-error");
  registerForm.addEventListener("submit", async function (event) {
    event.preventDefault();
    UI.clearErrors(registerForm);
    registerError.hidden = true;
    const name = document.getElementById("reg-name");
    const email = document.getElementById("reg-email");
    const password = document.getElementById("reg-password");
    const confirm = document.getElementById("reg-confirm");
    let ok = true;

    if (name.value.trim().length < 2) { UI.setFieldError(name, "Enter your full name."); ok = false; }
    if (!emailPattern.test(email.value.trim())) { UI.setFieldError(email, "Enter a valid email address, e.g. name@example.com."); ok = false; }
    if (password.value.length < 8 || !/[A-Za-z]/.test(password.value) || !/[0-9]/.test(password.value)) {
      UI.setFieldError(password, "Use at least 8 characters, including a letter and a number."); ok = false;
    }
    if (!confirm.value) { UI.setFieldError(confirm, "Please repeat your password."); ok = false; }
    else if (confirm.value !== password.value) { UI.setFieldError(confirm, "The passwords do not match."); ok = false; }
    if (!ok) return;

    const button = registerForm.querySelector("button[type='submit']");
    button.disabled = true;
    try {
      const result = await Store.registerUser(name.value, email.value, password.value);
      if (!result.ok) {
        registerError.textContent = result.error;
        registerError.hidden = false;
        UI.setFieldError(email, "This email is already registered.");
        return;
      }
      finishLogin(result.user, "Account created. Welcome to Stayora, " + result.user.name + "!");
    } catch (error) {
      registerError.textContent = error.message;
      registerError.hidden = false;
    } finally {
      button.disabled = false;
    }
  });
});
