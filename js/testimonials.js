/* ===================================================================
   testimonials.js
   ★★★  UNIQUE FRONT-END REQUIREMENT — Rebecca Choucair  ★★★
   "Include a testimonials section styled with Bootstrap cards."

   How this satisfies the requirement:
   - The Testimonials class renders a responsive grid using Bootstrap's
     grid classes (.row / .col-*) and Bootstrap's CARD component
     (.card / .card-body) for every testimonial.
   - Custom theming (the brass quote mark, avatar, dark panel) is added
     on top via the .t-card classes in css/styles.css, but the
     underlying component is a genuine Bootstrap card.
   =================================================================== */

class Testimonials {
  constructor(containerId) {
    this.$container = document.getElementById(containerId);
    this.data = Testimonials.DATA;
    this.render();
  }

  // initials for the round avatar (e.g. "Maya Renaud" -> "MR")
  static initials(name) {
    return name.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase();
  }

  static stars(n) {
    return "★".repeat(n) + "☆".repeat(5 - n);
  }

  render() {
    this.$container.className = "row g-4"; // Bootstrap grid row with gutters
    this.$container.innerHTML = "";

    this.data.forEach((t, i) => {
      // ---- Bootstrap column ----
      const col = document.createElement("div");
      col.className = "col-12 col-md-6 col-lg-4 reveal";
      col.style.transitionDelay = `${i * 80}ms`;

      // ---- Bootstrap CARD (.card + .card-body) ----
      col.innerHTML = `
        <div class="card t-card border-0">
          <div class="card-body">
            <div class="t-quote-mark">&ldquo;</div>
            <div class="t-stars" aria-label="${t.rating} out of 5 stars">${Testimonials.stars(t.rating)}</div>
            <p class="t-quote card-text">${t.quote}</p>
            <div class="t-foot">
              <div class="t-avatar">${Testimonials.initials(t.name)}</div>
              <div>
                <div class="t-name">${t.name}</div>
                <div class="t-role">${t.role}</div>
              </div>
            </div>
          </div>
        </div>`;
      this.$container.appendChild(col);

      // register this freshly-added card with the global reveal observer
      if (window.CurioReveal) window.CurioReveal.observe(col);
    });
  }
}

/* Realistic, specific testimonials (no lorem ipsum). */
Testimonials.DATA = [
  { name: "Maya Renaud", role: "Art History student, Sorbonne", rating: 5,
    quote: "I use Curio to prep for seminars — searching the Harvard collection by classification saves me hours, and the placard layout mirrors how real museum labels read." },
  { name: "Daniel Osei", role: "Secondary school art teacher", rating: 5,
    quote: "My students actually explore on their own now. The movement filter on the collection page makes the jump from Baroque to Impressionism click instantly." },
  { name: "Sofia Marchetti", role: "Independent gallery curator", rating: 4,
    quote: "Clean, fast, and reverent to the work. It feels less like a database and more like walking a quiet gallery at night." },
  { name: "James Whitlock", role: "Museum studies postgrad", rating: 5,
    quote: "The link back to each Harvard object record is the detail that sold me — it's honest about its sources and easy to verify anything." },
  { name: "Aïcha Benali", role: "Illustrator & art collector", rating: 5,
    quote: "I came for The Great Wave and stayed an hour. The hover spotlight on each frame is a lovely touch that respects the art." },
  { name: "Lucas Pereira", role: "UX designer & weekend painter", rating: 4,
    quote: "Genuinely responsive — I browsed the whole collection on my phone during a commute with zero friction. Rare for a student project." },
];

document.addEventListener("DOMContentLoaded", () => {
  if (document.getElementById("testimonialGrid")) {
    new Testimonials("testimonialGrid");
  }
});
