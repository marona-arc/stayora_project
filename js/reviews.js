/* =====================================================================
   Stayora - reviews.js
   Customer reviews on details.html:
     - list of predefined + user reviews
     - average rating and count (calculated, see Store.getRatingSummary)
     - review form for logged-in users (one review per account per
       property; submitting again edits it)
   User text is always inserted with textContent, never innerHTML,
   so nobody can inject HTML or scripts through a review.
   Exposes ONE global object: Reviews.
   ===================================================================== */

const Reviews = (function () {
  let property = null;
  let onChange = null;

  function render(prop, changedCallback) {
    property = prop;
    onChange = changedCallback;
    renderSummary();
    renderForm();
    renderList();
  }

  function renderSummary() {
    const summary = Store.getRatingSummary(property.id);
    const box = document.getElementById("reviews-summary");
    box.innerHTML = "";
    box.appendChild(UI.el("strong", { text: summary.average.toFixed(1) }));
    box.appendChild(UI.stars(summary.average));
    box.appendChild(UI.el("span", { className: "muted", text: summary.count + " reviews" }));
  }

  function renderList() {
    const listBox = document.getElementById("review-list");
    const user = Store.getCurrentUser();
    listBox.innerHTML = "";
    Store.getReviewsFor(property.id).forEach(function (review) {
      const mine = user && review.userId === user.id;
      listBox.appendChild(UI.el("li", { className: "review-item" + (mine ? " is-mine" : "") }, [
        UI.el("div", { className: "review-item__head" }, [
          UI.el("span", null, [
            UI.el("span", { className: "review-item__author", text: review.author }),
            mine ? UI.el("span", { className: "badge", text: "Your review" }) : null
          ]),
          UI.el("span", { className: "muted", text: DateUtils.format(review.date) + (review.edited ? " (edited)" : "") })
        ]),
        UI.stars(review.rating),
        UI.el("p", { text: review.comment })
      ]));
    });
  }

  /* Star rating input made of 5 radio buttons (keyboard accessible). */
  function starInput(selected) {
    const fieldset = UI.el("fieldset", { className: "star-input", id: "review-rating" }, [UI.el("legend", { text: "Your rating" })]);
    const row = UI.el("div", { style: "display:flex;gap:4px" });
    for (let i = 1; i <= 5; i++) {
      const input = UI.el("input", { type: "radio", name: "rating", value: i, id: "star-" + i, "aria-label": i + (i === 1 ? " star" : " stars") });
      if (i === selected) input.checked = true;
      row.appendChild(UI.el("label", { for: "star-" + i, className: i <= selected ? "is-on" : "" }, [input, UI.el("span", { html: UI.ICONS.star })]));
    }
    fieldset.appendChild(row);
    // Colour the stars up to the chosen one.
    fieldset.addEventListener("change", function () {
      const value = Number((fieldset.querySelector("input:checked") || {}).value || 0);
      fieldset.querySelectorAll("label").forEach(function (label, index) { label.classList.toggle("is-on", index < value); });
    });
    return fieldset;
  }

  function renderForm() {
    const box = document.getElementById("review-form-box");
    box.innerHTML = "";
    const user = Store.getCurrentUser();

    if (!user) {
      const back = "details.html?id=" + property.id + "#reviews";
      box.appendChild(UI.el("p", { className: "notice notice--info" }, [
        "Stayed here? ",
        UI.el("a", { href: "auth.html?return=" + encodeURIComponent(back) + "&reason=review", text: "Log in to write a review" }),
        "."
      ]));
      return;
    }

    const existing = Store.getMyReview(property.id, user.id);
    const textarea = UI.el("textarea", { id: "review-comment", maxlength: "600", required: true, placeholder: "What did you enjoy? What could be better?" });
    textarea.value = existing ? existing.comment : "";

    const form = UI.el("form", { className: "panel", novalidate: true }, [
      UI.el("h3", { text: existing ? "Edit your review" : "Write a review" }),
      starInput(existing ? existing.rating : 0),
      UI.el("div", { className: "field" }, [
        UI.el("label", { for: "review-comment", text: "Your review" }),
        textarea,
        UI.el("p", { className: "hint", text: "10 to 600 characters. Posting as " + user.name + "." })
      ]),
      UI.el("button", { className: "btn btn--primary", type: "submit", text: existing ? "Update review" : "Post review" })
    ]);

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      UI.clearErrors(form);
      const checked = form.querySelector("input[name='rating']:checked");
      const rating = checked ? Number(checked.value) : 0;
      const comment = textarea.value.trim();
      let ok = true;
      if (rating < 1 || rating > 5) {
        UI.setFieldError(form.querySelector("#review-rating"), "Choose a rating from 1 to 5 stars.");
        ok = false;
      }
      if (comment.length < 10) {
        UI.setFieldError(textarea, "Please write at least 10 characters.");
        ok = false;
      }
      if (!ok) return;
      const isNew = Store.saveReview(property.id, user, rating, comment);
      UI.toast(isNew ? "Thank you! Your review has been posted." : "Your review has been updated.");
      render(property, onChange);
      if (onChange) onChange();
    });

    box.appendChild(form);
  }

  return { render: render };
})();
