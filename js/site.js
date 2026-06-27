/* ===================================================================
   site.js — shared "chrome" used on every page
   ES6 class that handles cross-cutting UI: active nav highlighting,
   scroll-reveal animations, and the dynamic footer year.
   =================================================================== */

class SiteChrome {
  constructor() {
    this.init();
  }

  init() {
    this.highlightActiveNav();
    this.setFooterYear();
    this.setupScrollReveal();
  }

  /* Mark the current page's nav link as active (manual anchor routing) */
  highlightActiveNav() {
    // current file name, e.g. "explore.html" (default to index.html)
    const path = window.location.pathname.split("/").pop() || "index.html";
    const links = document.querySelectorAll(".curio-nav .nav-link");
    links.forEach((link) => {
      const href = link.getAttribute("href");
      if (href === path) link.classList.add("active");
    });
  }

  /* Fill any [data-year] element with the current year */
  setFooterYear() {
    const year = new Date().getFullYear();
    document.querySelectorAll("[data-year]").forEach((el) => {
      el.textContent = year;
    });
  }

  /* Reveal .reveal elements as they scroll into view (IntersectionObserver).
     The observer is stored on window.CurioReveal so dynamically-injected
     content (e.g. testimonial cards) can register itself later. */
  setupScrollReveal() {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reduced || !("IntersectionObserver" in window)) {
      // no animation: just show everything, now and in the future
      window.CurioReveal = { observe: (el) => el.classList.add("is-in") };
      document.querySelectorAll(".reveal").forEach((el) => el.classList.add("is-in"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );

    // expose for later-added nodes
    window.CurioReveal = { observe: (el) => observer.observe(el) };

    document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));
  }
}

// boot once the DOM is ready
document.addEventListener("DOMContentLoaded", () => new SiteChrome());
