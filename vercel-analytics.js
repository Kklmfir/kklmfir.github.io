// Vercel Web Analytics — zero-dependency loader
//
// Kenapa bukan `import("@vercel/analytics")`?
// Situs ini statis (tanpa build step), jadi `node_modules/` tidak pernah ikut
// ter-deploy. Import langsung ke node_modules menghasilkan 404 dan analytics
// tidak pernah aktif. Vercel menyajikan skrip yang sudah di-bundle di
// `/_vercel/insights/script.js`, jadi cukup panggil endpoint itu.
//
// Di host non-Vercel (GitHub Pages) endpoint tersebut 404 → loader berhenti
// diam-diam, tanpa error di console dan tanpa request sia-sia.

(function () {
  "use strict";

  var SRC = "/_vercel/insights/script.js";

  // Antrean standar Vercel: event yang masuk sebelum skrip siap akan di-flush.
  window.va =
    window.va ||
    function () {
      (window.vaq = window.vaq || []).push(arguments);
    };

  // Host yang jelas bukan Vercel (GitHub Pages, localhost) dilewati tanpa
  // request sama sekali.
  var isKnownNonVercel =
    /\.github\.io$/i.test(window.location.hostname) ||
    /^(localhost|127\.0\.0\.1|\[::1\])$/i.test(window.location.hostname) ||
    window.location.protocol === "file:";

  if (isKnownNonVercel) {
    return;
  }

  if (document.querySelector("script[data-vercel-insights]")) {
    return;
  }

  // Satu GET saja: dulu ada probe HEAD lalu GET, dua request untuk satu berkas.
  var script = document.createElement("script");
  script.src = SRC;
  script.defer = true;
  script.setAttribute("data-vercel-insights", "");

  // Analitik opsional: kalau endpoint tidak ada (host lain, atau fitur analytics
  // dijeda di dashboard), buang tag-nya tanpa mengganggu halaman.
  script.onerror = function () {
    if (script.parentNode) {
      script.parentNode.removeChild(script);
    }
  };

  document.head.appendChild(script);
})();
