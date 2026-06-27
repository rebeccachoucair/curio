/* ===================================================================
   explore.js — ExploreController
   Drives the API page: keyword SEARCH + classification FILTER +
   PAGINATION, with proper LOADING / ERROR / EMPTY states.
   (The brief asks for at least one of search/filter/pagination —
    this page implements all three.)
   =================================================================== */

class ExploreController {
  constructor(config) {
    this.api = new HarvardArtAPI(config);
    this.size = config.pageSize || 12;

    // state
    this.keyword = "";
    this.classification = "";
    this.page = 1;
    this.totalPages = 0;

    // cache DOM
    this.$form = document.getElementById("searchForm");
    this.$input = document.getElementById("keyword");
    this.$filter = document.getElementById("classification");
    this.$grid = document.getElementById("grid");
    this.$count = document.getElementById("resultCount");
    this.$loading = document.getElementById("state-loading");
    this.$error = document.getElementById("state-error");
    this.$errorMsg = document.getElementById("state-error-msg");
    this.$empty = document.getElementById("state-empty");
    this.$pager = document.getElementById("pager");
    this.$prev = document.getElementById("prevBtn");
    this.$next = document.getElementById("nextBtn");
    this.$pageStatus = document.getElementById("pageStatus");

    this.debounceTimer = null;
    this.bindEvents();
    this.load(); // initial load
  }

  bindEvents() {
    // submit (Enter / button)
    this.$form.addEventListener("submit", (e) => {
      e.preventDefault();
      this.keyword = this.$input.value.trim();
      this.page = 1;
      this.load();
    });

    // live search with debounce so we don't hammer the API on each keystroke
    this.$input.addEventListener("input", () => {
      clearTimeout(this.debounceTimer);
      this.debounceTimer = setTimeout(() => {
        this.keyword = this.$input.value.trim();
        this.page = 1;
        this.load();
      }, 450);
    });

    // filter dropdown
    this.$filter.addEventListener("change", () => {
      this.classification = this.$filter.value;
      this.page = 1;
      this.load();
    });

    // pagination
    this.$prev.addEventListener("click", () => {
      if (this.page > 1) { this.page--; this.load(); this.scrollToTop(); }
    });
    this.$next.addEventListener("click", () => {
      if (this.page < this.totalPages) { this.page++; this.load(); this.scrollToTop(); }
    });
  }

  scrollToTop() {
    document.getElementById("explore-top").scrollIntoView({ behavior: "smooth" });
  }

  /* show exactly one state at a time */
  setState(state) {
    this.$loading.hidden = state !== "loading";
    this.$error.hidden = state !== "error";
    this.$empty.hidden = state !== "empty";
    this.$grid.hidden = state !== "results";
    this.$pager.hidden = state !== "results";
    if (state !== "results") this.$count.textContent = "";
  }

  async load() {
    this.setState("loading");
    try {
      const { records, page, totalPages, totalRecords } =
        await this.api.searchObjects({
          keyword: this.keyword,
          classification: this.classification,
          page: this.page,
          size: this.size,
        });

      if (!records.length) {
        this.setState("empty");
        return;
      }

      this.page = page;
      this.totalPages = totalPages;
      this.renderGrid(records);
      this.renderMeta(totalRecords);
      this.renderPager();
      this.setState("results");
    } catch (err) {
      this.showError(err.message);
    }
  }

  renderGrid(records) {
    this.$grid.innerHTML = "";
    const fragment = document.createDocumentFragment();
    records.forEach((rec) => {
      const card = new ArtworkCard(rec).render();
      fragment.appendChild(card);
    });
    this.$grid.appendChild(fragment);
  }

  renderMeta(total) {
    const what = this.keyword ? `“${this.keyword}”` : "the collection";
    this.$count.textContent = `${total.toLocaleString()} works found in ${what}`;
  }

  renderPager() {
    this.$prev.disabled = this.page <= 1;
    this.$next.disabled = this.page >= this.totalPages;
    this.$pageStatus.textContent = `Page ${this.page} of ${this.totalPages}`;
  }

  /* Translate error codes from the API class into human messages. */
  showError(code) {
    const messages = {
      NO_KEY:
        "No API key found. Open js/config.js and paste your free Harvard Art Museums key, then refresh.",
      BAD_KEY:
        "That API key was rejected (401). Double-check the key in js/config.js.",
      NETWORK:
        "Couldn't reach the museum. Check your internet connection and try again.",
    };
    this.$errorMsg.textContent =
      messages[code] || "Something went wrong while loading artworks. Please try again.";
    this.setState("error");
  }
}

document.addEventListener("DOMContentLoaded", () => {
  new ExploreController(CURIO_CONFIG);
});
