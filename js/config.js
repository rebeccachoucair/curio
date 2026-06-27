/* ===================================================================
   config.js — central configuration
   -------------------------------------------------------------------
   PASTE YOUR HARVARD ART MUSEUMS API KEY BELOW.
   Get a free key (takes ~2 minutes) at:
   https://www.harvardartmuseums.org/collections/api

   Note: because this is a static front-end site (no server), the key
   lives in client-side code. That is expected for this kind of project.
   The Harvard key is free, rate-limited, and can be regenerated anytime.
   =================================================================== */

const CURIO_CONFIG = {
  // 🔑 Replace the placeholder string with your real key:
  apiKey: "43f47131-f23a-4400-916e-50c1d258096b" ,
  apiBase: "https://api.harvardartmuseums.org",
  pageSize: 12, // artworks per page on the Explore page
};
