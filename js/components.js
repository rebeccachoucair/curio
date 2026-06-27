/* ===================================================================
   components.js — ArtworkCard (the signature "placard" component)
   One reusable ES6 class builds the museum-placard card used by BOTH
   the API Explore grid and the curated Collection grid.
   It also handles broken/missing images gracefully (graceful
   degradation -> a styled fallback frame, never a broken-image icon).
   =================================================================== */

class ArtworkCard {
  /*
    data = {
      title, artist, date, classification, culture, medium,
      image (url or ""), link (optional url), movement (optional),
      museum (optional)
    }
  */
  constructor(data) {
    this.data = data;
  }

  /* Escape user/api text before putting it in the DOM (basic XSS safety). */
  static escape(str) {
    return String(str ?? "").replace(/[&<>"']/g, (ch) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
    }[ch]));
  }

  /* Returns a Bootstrap grid column element containing the card. */
  render() {
    const d = this.data;
    const col = document.createElement("div");
    col.className = "col-12 col-sm-6 col-lg-4 col-xl-3";

    const tag = d.movement || d.classification || "Artwork";
    const metaBits = [d.date, d.culture, d.medium].filter(Boolean);
    const meta = metaBits.length
      ? metaBits.map((m) => `<span>${ArtworkCard.escape(m)}</span>`).join("")
      : `<span>Details unavailable</span>`;

    const linkLabel = d.linkLabel || "View record";
    const linkHtml = d.link
      ? `<a class="placard__link" href="${ArtworkCard.escape(d.link)}" target="_blank" rel="noopener">${ArtworkCard.escape(linkLabel)}</a>`
      : "";

    // The image is added separately so we can attach an onerror fallback.
    col.innerHTML = `
      <article class="placard h-100">
        <div class="placard__frame"></div>
        <div class="placard__plaque">
          <span class="placard__tag">${ArtworkCard.escape(tag)}</span>
          <h3 class="placard__title">${ArtworkCard.escape(d.title)}</h3>
          <p class="placard__artist">${ArtworkCard.escape(d.artist)}</p>
          <div class="placard__meta">${meta}</div>
          ${linkHtml}
        </div>
      </article>`;

    const frame = col.querySelector(".placard__frame");
    if (d.image) {
      const img = document.createElement("img");
      img.className = "placard__img";
      img.loading = "lazy";
      img.alt = `${d.title} by ${d.artist}`;
      img.src = d.image;
      // graceful degradation if the image 404s / is blocked:
      img.addEventListener("error", () => {
        img.remove();
        frame.appendChild(this.buildFallback());
      });
      frame.appendChild(img);
    } else {
      frame.appendChild(this.buildFallback());
    }

    return col;
  }

  /* Styled fallback shown when there is no usable image. */
  buildFallback() {
    const d = this.data;
    const div = document.createElement("div");
    div.className = "placard__fallback";
    div.innerHTML = `
      <span class="ph-title">${ArtworkCard.escape(d.title)}</span>
      <span class="ph-artist">${ArtworkCard.escape(d.artist)}</span>
      <span class="ph-mark">Image unavailable</span>`;
    return div;
  }
}
