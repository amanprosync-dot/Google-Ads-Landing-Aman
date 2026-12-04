// Remember the ad click and UTM values (loaded on every page)
(function () {
  var q = new URLSearchParams(location.search), v = {};
  try { v = JSON.parse(localStorage.getItem("ad_visit") || "{}") || {}; } catch (e) {}
  var seen = false;
  ["gclid", "gbraid", "wbraid", "fbclid", "utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content"].forEach(function (k) {
    if (q.get(k)) { v[k] = q.get(k); seen = true; }
  });
  if (seen) localStorage.setItem("ad_visit", JSON.stringify(v));
})();
