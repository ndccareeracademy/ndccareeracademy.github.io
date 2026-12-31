/* NDC Visitor Analytics V1.0 — approved public visitor measurement */
(function () {
  "use strict";
  var id = "G-MHNCHMJM96";
  if (location.protocol !== "https:" || !["ndcacademy.id","www.ndcacademy.id","ndccareeracademy.github.io"].includes(location.hostname)) return;
  if (window.__ndcVisitorAnalyticsV1 || document.querySelector('script[src*="gtag/js?id=' + id + '"]')) return;
  window.__ndcVisitorAnalyticsV1 = true;
  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = window.gtag || gtag;
  var referrer = "";
  try { if (document.referrer) { var ref = new URL(document.referrer); if (ref.protocol === "https:" || ref.protocol === "http:") referrer = ref.origin + "/"; } } catch (_) {}
  gtag("js", new Date());
  gtag("config", id, {
    page_location: location.origin + location.pathname,
    page_referrer: referrer,
    allow_google_signals: false,
    allow_ad_personalization_signals: false
  });
  var script = document.createElement("script");
  script.async = true;
  script.src = "https://www.googletagmanager.com/gtag/js?id=" + id;
  document.head.appendChild(script);
})();
