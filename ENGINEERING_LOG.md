# Engineering Log — Curio

A record of the key technical decisions, trade-offs, and challenges behind this
project. (Counts toward the "engineering documentation" criterion.)

---

## 1. Decisions & rationale

### Choice of API — Harvard Art Museums
I needed a free, **key-based** public API (per the brief) that was rich enough for
search, filtering, and pagination. The Harvard Art Museums API fit perfectly:
- 200,000+ JSON objects via the `/object` endpoint.
- Native support for `keyword` (search), `classification` (filter), and
  `page`/`size` (pagination) — so I could implement **all three** required
  interactions, not just one.
- A `fields` parameter to request only what I render (smaller, faster responses).
- A `url` field per object so I can link back to the source record, satisfying the
  API's attribution terms.

### Architecture — one class per responsibility
The brief requires **ES6 classes only**. I split the JS so each class has a single
job, which keeps the code readable and testable:
| Class | Responsibility |
|------|----------------|
| `SiteChrome` | active-nav highlighting, footer year, scroll-reveal |
| `HarvardArtAPI` | build requests, fetch, normalise data, throw typed errors |
| `ArtworkCard` | build one "placard" card (shared by Explore + Collection) |
| `ExploreController` | search/filter/pagination + loading/error/empty states |
| `CuratedCollection` | curated data + movement filtering |
| `Testimonials` | the unique requirement (Bootstrap cards) |
| `ContactForm` | real-time form validation |

`ArtworkCard` is deliberately reused by both the live API grid and the curated grid
so the card UI is defined once.

### Design — avoiding the "generic museum" look
The obvious art-site theme is cream + serif + terracotta. I intentionally avoided
that and built around **Prussian blue** (a real pigment — the blue in Hokusai's
*Great Wave*), gallery-plaster light, and an antique-brass accent. The signature
element is the **museum placard** card with a spotlight hover, which ties the whole
UI back to the subject (looking at art in a gallery).

### Data normalisation
Real museum data is messy: missing artists, null images, blank dates. `HarvardArtAPI.normalise()`
collapses each raw record into a predictable shape with sensible fallbacks
("Maker unknown", "Date unknown") so the UI never renders `undefined`.

---

## 2. Challenges & how I solved them

### Challenge 1 — dynamically-injected cards never animated in
The scroll-reveal `IntersectionObserver` ran on page load, but the testimonial
cards are injected by JS *after* that. They kept their initial `opacity: 0` and the
section looked empty.
**Fix:** exposed the observer as `window.CurioReveal` so any later-added element can
register itself (`window.CurioReveal.observe(card)`).

### Challenge 2 — broken images from external sources
Curated images are hot-linked from Wikimedia Commons by file name; a few don't
resolve. A broken-image icon would wreck the polished look.
**Fix:** `ArtworkCard` attaches an `onerror` handler that swaps the failed image for
a styled fallback frame showing the title + artist — graceful degradation.

### Challenge 3 — API key in a static site
A pure front-end site has no server to hide the key, so it lives in `js/config.js`
and ships in the deployed bundle.
**Decision:** accepted this as inherent to static hosting (the Harvard key is free,
rate-limited, and regenerable). Documented it honestly in `config.js` and the README
rather than pretending to "secure" it.

### Challenge 4 — empty results vs. errors
A search that returns zero records is *not* an error. I separated the two: the
controller shows a distinct **empty state** ("No works match…") versus an **error
state** (network/bad-key), each with its own message, so users always know what
happened and what to do next.

---

## 3. Responsive strategy
- Bootstrap grid for the major column behaviour (cards go 4-up → 2-up → 1-up).
- Hand-written media queries in `styles.css` for spacing, the controls bar, and the
  hero on small screens.
- Tested at mobile (~375px), tablet (~768px), and desktop (~1280px) widths.

## 4. Accessibility floor
- Visible keyboard focus (`:focus-visible`) everywhere.
- `aria-live` on form errors; focus moves to the first invalid field on submit.
- `prefers-reduced-motion` disables animations and reveals all content immediately.
- Alt text on every artwork image.

---

## 5. Suggested commit sequence (incremental, descriptive)
The brief asks for incremental commits, not one bulk upload. A sensible order:

1. `chore: project scaffold (folders, .gitignore, README skeleton)`
2. `feat: base HTML pages with shared Bootstrap navbar + footer`
3. `style: hand-written CSS design system (tokens, placard card)`
4. `feat: SiteChrome class (active nav, footer year, scroll reveal)`
5. `feat: HarvardArtAPI wrapper + ArtworkCard component`
6. `feat: Explore page — search, filter, pagination, states`
7. `feat: curated Collection with movement filter (18 works)`
8. `feat: testimonials section using Bootstrap cards (custom requirement)`
9. `feat: contact form with real-time validation`
10. `fix: register dynamic testimonial cards with scroll-reveal observer`
11. `fix: graceful image fallback for missing artwork images`
12. `docs: README, engineering log, AI-use appendix`
13. `chore: add API key, final responsive + a11y polish`

> Tip: commit in roughly this order as you review each part, writing the message
> in your own words. Your commit history should tell the same story as your AI
> appendix.
