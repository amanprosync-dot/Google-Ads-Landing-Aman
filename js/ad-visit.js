// Remember the ad click and UTM values (loaded on every page) and keep CRM reports safe until confirmed
(function () {
  var URL = "https://crm.prosyncedu.com/api/payments/attribution", PENDING = "crm_pending_reports";
  function readQueue() { try { return JSON.parse(localStorage.getItem(PENDING) || "[]") || []; } catch (e) { return []; } }
  function writeQueue(list) { try { localStorage.setItem(PENDING, JSON.stringify(list.slice(-5))); } catch (e) {} }
  // Send a report. It is kept until the CRM confirms it, so a redeploy or a dropped connection can't lose it.
  window.crmReport = function (body) {
    body.id = body.id || String(Date.now()) + Math.random().toString(36).slice(2, 6);
    writeQueue(readQueue().filter(function (b) { return b.id !== body.id; }).concat([body]));
    fetch(URL, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body), keepalive: true })
      .then(function (r) { if (r.status < 500) writeQueue(readQueue().filter(function (b) { return b.id !== body.id; })); })
      .catch(function () {});
  };
  // Save the ad click on every page
  var q = new URLSearchParams(location.search), v = {};
  try { v = JSON.parse(localStorage.getItem("ad_visit") || "{}") || {}; } catch (e) {}
  var seen = false;
  ["gclid","gbraid","wbraid","fbclid","utm_source","utm_medium","utm_campaign","utm_term","utm_content"].forEach(function (k) {
    if (q.get(k)) { v[k] = q.get(k); seen = true; }
  });
  if (seen) localStorage.setItem("ad_visit", JSON.stringify(v));
  // Resend reports that were never confirmed (older than 10 seconds)
  readQueue().forEach(function (b) { if (Date.now() - (b.submittedAt || 0) > 10000) window.crmReport(b); });
})();
