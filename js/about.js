/* ===================================================================
   about.js — ContactForm
   ES6 class providing real-time, client-side validation with clear
   inline error messages and a success state. No page reload, no jQuery.
   =================================================================== */

class ContactForm {
  constructor(formId) {
    this.$form = document.getElementById(formId);
    if (!this.$form) return;
    this.$success = document.getElementById("formSuccess");

    // each field: input id -> validation rule + message
    this.rules = {
      name: {
        test: (v) => v.trim().length >= 2,
        message: "Please enter your name (at least 2 characters).",
      },
      email: {
        test: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()),
        message: "Please enter a valid email address.",
      },
      message: {
        test: (v) => v.trim().length >= 10,
        message: "Tell us a little more — at least 10 characters.",
      },
    };

    this.bind();
  }

  bind() {
    // validate live as the user types / leaves a field
    Object.keys(this.rules).forEach((id) => {
      const input = document.getElementById(id);
      input.addEventListener("blur", () => this.validateField(id));
      input.addEventListener("input", () => {
        // only re-validate live once a field has been marked invalid
        const field = document.getElementById(id).closest(".field");
        if (field.classList.contains("is-invalid")) this.validateField(id);
      });
    });

    this.$form.addEventListener("submit", (e) => {
      e.preventDefault();
      this.handleSubmit();
    });
  }

  validateField(id) {
    const input = document.getElementById(id);
    const field = input.closest(".field");
    const errorEl = field.querySelector(".field__error");
    const rule = this.rules[id];
    const ok = rule.test(input.value);

    field.classList.toggle("is-invalid", !ok);
    field.classList.toggle("is-valid", ok);
    errorEl.textContent = ok ? "" : rule.message;
    return ok;
  }

  handleSubmit() {
    const results = Object.keys(this.rules).map((id) => this.validateField(id));
    const allValid = results.every(Boolean);

    if (!allValid) {
      this.$success.hidden = true;
      // move focus to the first invalid field for accessibility
      const firstInvalid = this.$form.querySelector(".field.is-invalid input, .field.is-invalid textarea");
      if (firstInvalid) firstInvalid.focus();
      return;
    }

    // Front-end only: there's no backend, so we simulate a successful send.
    const name = document.getElementById("name").value.trim();
    this.$success.textContent = `Thank you, ${name}. Your message has been received — we'll reply to your inbox soon.`;
    this.$success.hidden = false;
    this.$form.reset();
    this.$form.querySelectorAll(".field").forEach((f) => f.classList.remove("is-valid", "is-invalid"));
  }
}

document.addEventListener("DOMContentLoaded", () => new ContactForm("contactForm"));
