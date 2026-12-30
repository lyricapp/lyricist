(function () {
  try {
    var UMAMI_WEBSITE_ID = "fed94917-7184-42a9-bfc7-4b34c4bad581";
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(UMAMI_WEBSITE_ID)) return;
    window.umamiConfig = {
      websiteId: UMAMI_WEBSITE_ID,
      hostUrl: "https://cloud.umami.is",
      excludeSearch: true,
      excludeHash: true,
      doNotTrack: true
    };
    var s = document.createElement("script");
    s.defer = true;
    s.src = "https://cloud.umami.is/script.js";
    s.setAttribute("data-website-id", UMAMI_WEBSITE_ID);
    s.setAttribute("data-exclude-search", "true");
    s.setAttribute("data-exclude-hash", "true");
    s.setAttribute("data-do-not-track", "true");
    s.onerror = function () {  };
    document.head.appendChild(s);
  } catch (e) {  }
})();
