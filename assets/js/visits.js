/* Visit counting with GoatCounter (no cookies, stores no IP addresses; see legal.html#privacy).
   Only on the live site, and not when the browser asks not to be tracked (Do Not Track, Global Privacy Control).
   assets/js/count.js is GoatCounter's own script (ISC license), served from this site. */
(() => {
  if (location.hostname !== "leela-logit-lens.github.io" || navigator.globalPrivacyControl || navigator.doNotTrack === "1") return;
  const s = document.createElement("script");
  s.async = true;
  s.dataset.goatcounter = "https://leela-logit-lens.goatcounter.com/count";
  s.src = "assets/js/count.js";
  document.head.appendChild(s);
})();
