/* ===================================================================
   api.js — HarvardArtAPI
   A small ES6 class that wraps the Harvard Art Museums REST API.
   Docs: https://github.com/harvardartmuseums/api-docs
   It builds requests, normalises the messy real-world data into a
   clean shape, and throws clear errors the UI can show to the user.
   =================================================================== */

class HarvardArtAPI {
  constructor(config) {
    this.key = config.apiKey;
    this.base = config.apiBase;
  }

  /* True only when the user has pasted a real-looking key. */
  hasKey() {
    return (
      typeof this.key === "string" &&
      this.key.length > 10 &&
      this.key !== "PASTE_YOUR_API_KEY_HERE"
    );
  }

  /* Build a full request URL from a params object. */
  buildUrl(resource, params = {}) {
    const url = new URL(`${this.base}/${resource}`);
    url.searchParams.set("apikey", this.key);
    Object.entries(params).forEach(([k, v]) => {
      if (v !== "" && v !== null && v !== undefined) {
        url.searchParams.set(k, v);
      }
    });
    return url.toString();
  }

  /*
    Search objects (artworks).
    Returns { records: [normalised...], page, totalPages, totalRecords }.
    Throws an Error with a friendly message on failure.
  */
  async searchObjects({ keyword = "", classification = "", page = 1, size = 12 } = {}) {
    if (!this.hasKey()) {
      throw new Error("NO_KEY");
    }

    const url = this.buildUrl("object", {
      keyword,
      classification,
      page,
      size,
      hasimage: 1,            // bias toward records that actually have a picture
      sort: "rank",
      sortorder: "asc",
      fields:
        "id,title,dated,century,classification,culture,medium,primaryimageurl,url,people,division",
    });

    let response;
    try {
      response = await fetch(url);
    } catch (networkErr) {
      // fetch only rejects on network/CORS problems
      throw new Error("NETWORK");
    }

    if (response.status === 401) throw new Error("BAD_KEY");
    if (!response.ok) throw new Error("HTTP_" + response.status);

    const data = await response.json();
    const info = data.info || {};
    const records = (data.records || []).map((r) => this.normalise(r));

    return {
      records,
      page: info.page || page,
      totalPages: info.pages || 0,
      totalRecords: info.totalrecords || 0,
    };
  }

  /* Turn one raw API record into the clean shape our cards expect. */
  normalise(r) {
    const artist =
      Array.isArray(r.people) && r.people.length
        ? r.people.map((p) => p.name).join(", ")
        : "Maker unknown";

    return {
      id: r.id,
      title: r.title || "Untitled",
      artist,
      date: r.dated || "Date unknown",
      classification: r.classification || "Artwork",
      culture: r.culture || "",
      medium: r.medium || "",
      image: r.primaryimageurl || "",
      // Harvard's terms require linking back to the object's page:
      link: r.url || "https://harvardartmuseums.org",
    };
  }
}
