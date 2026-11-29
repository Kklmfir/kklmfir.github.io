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
  // request sama sekali; host lain diverifikasi lewat probe HEAD.
  var isKnownNonVercel =
    /\.github\.io$/i.test(window.location.hostname) ||
    /^(localhost|127\.0\.0\.1|\[::1\])$/i.test(window.location.hostname) ||
    window.location.protocol === "file:";

  if (isKnownNonVercel) {
    return;
  }

  function inject() {
    if (document.querySelector("script[data-vercel-insights]")) {
      return;
    }

    var script = document.createElement("script");
    script.src = SRC;
    script.defer = true;
    script.setAttribute("data-vercel-insights", "");
    document.head.appendChild(script);
  }

  // Probe dulu supaya host non-Vercel lain tidak menghasilkan 404 di console.
  if (typeof fetch !== "function") {
    inject();
    return;
  }

  fetch(SRC, { method: "HEAD", cache: "no-store" })
    .then(function (response) {
      if (response && response.ok) {
        inject();
      }
    })
    .catch(function () {
      // Diamkan: analytics bersifat opsional.
    });
})();
