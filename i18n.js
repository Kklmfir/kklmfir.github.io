/* ==========================================================================
   Keefi Almer Firdaus — i18n (ID / EN)

   Urutan keputusan bahasa:
   1. Pilihan manual pengunjung (localStorage) — selalu menang.
   2. Sinyal otomatis: negara IP (ipwho.is) DAN bahasa browser.

        di Indonesia  ATAU  bahasa Indonesia      -> Indonesia
        bukan Indonesia DAN bahasa bukan Indonesia -> Inggris

   Default kalau lokasi tidak terdeteksi: ikut bahasa browser, jatuh ke Inggris.
   ========================================================================== */
(function () {
  "use strict";

  var STORAGE_KEY = "portfolio-lang";
  var HTML_LANG = { id: "id", en: "en" };
  var DEFAULT_LANG = "id";

  var dict = window.PORTFOLIO_I18N || {};
  var root = document.documentElement;

  function isSupported(value) {
    return value === "id" || value === "en";
  }

  function readStored() {
    try {
      var value = window.localStorage.getItem(STORAGE_KEY);
      return isSupported(value) ? value : null;
    } catch (error) {
      return null;
    }
  }

  function writeStored(lang) {
    try {
      window.localStorage.setItem(STORAGE_KEY, lang);
    } catch (error) {
      /* Mode privat: abaikan, pilihan tetap berlaku untuk sesi ini. */
    }
  }

  /* ---------------------------------------------------------------------
     Sinyal bahasa
     --------------------------------------------------------------------- */
  var GEO_KEY = "portfolio-geo";

  // "id" kalau bahasa browser Indonesia, "en" kalau Inggris, null kalau lain.
  function fromNavigator() {
    var list = navigator.languages && navigator.languages.length
      ? navigator.languages
      : [navigator.language || ""];

    for (var i = 0; i < list.length; i += 1) {
      var tag = String(list[i] || "").toLowerCase();
      if (tag.indexOf("id") === 0) {
        return "id";
      }
      if (tag.indexOf("en") === 0) {
        return "en";
      }
    }
    return null;
  }

  function readGeoCache() {
    try {
      var value = window.sessionStorage.getItem(GEO_KEY);
      return value ? String(value).toUpperCase() : null;
    } catch (error) {
      return null;
    }
  }

  function writeGeoCache(code) {
    try {
      window.sessionStorage.setItem(GEO_KEY, code);
    } catch (error) {
      /* abaikan */
    }
  }

  // Kode negara (ISO 3166-1 alpha-2) dari IP, di-cache per sesi.
  function fromGeo() {
    var cached = readGeoCache();
    if (cached) {
      return Promise.resolve(cached);
    }

    if (typeof fetch !== "function") {
      return Promise.resolve(null);
    }

    return fetch("https://ipwho.is/?fields=country_code", {
      cache: "no-store",
      credentials: "omit"
    })
      .then(function (response) {
        return response.ok ? response.json() : null;
      })
      .then(function (data) {
        if (!data || data.success === false || !data.country_code) {
          return null;
        }
        var code = String(data.country_code).toUpperCase();
        writeGeoCache(code);
        return code;
      })
      .catch(function () {
        return null;
      });
  }

  /* ---------------------------------------------------------------------
     Aturan keputusan

       di Indonesia  ATAU  bahasa Indonesia   -> Indonesia
       bukan Indonesia DAN bukan Indonesia    -> Inggris

     Artinya Indonesia dipilih kalau salah satu sinyal menunjuk Indonesia;
     Inggris hanya kalau kedua sinyal sama-sama bukan Indonesia.
     --------------------------------------------------------------------- */
  function decide(geoCountry, browserLang) {
    if (geoCountry === "ID" || browserLang === "id") {
      return "id";
    }
    if (geoCountry && geoCountry !== "ID" && browserLang !== "id") {
      return "en";
    }
    // Lokasi tidak diketahui: ikuti bahasa browser, default Inggris karena
    // pengunjung yang tidak terlacak biasanya datang dari luar Indonesia.
    return browserLang === "id" ? "id" : "en";
  }

  /* ---------------------------------------------------------------------
     Terapkan terjemahan
     --------------------------------------------------------------------- */
  function translate(lang) {
    var table = dict[lang] || dict[DEFAULT_LANG] || {};

    Array.prototype.forEach.call(
      document.querySelectorAll("[data-i18n]"),
      function (node) {
        var value = table[node.getAttribute("data-i18n")];
        if (typeof value === "string") {
          node.textContent = value;
        }
      }
    );

    Array.prototype.forEach.call(
      document.querySelectorAll("[data-i18n-html]"),
      function (node) {
        var value = table[node.getAttribute("data-i18n-html")];
        if (typeof value === "string") {
          node.innerHTML = value;
        }
      }
    );

    Array.prototype.forEach.call(
      document.querySelectorAll("[data-i18n-aria]"),
      function (node) {
        var value = table[node.getAttribute("data-i18n-aria")];
        if (typeof value === "string") {
          node.setAttribute("aria-label", value);
          if (node.hasAttribute("title")) {
            node.setAttribute("title", value);
          }
        }
      }
    );

    // Atribut <html> dan <body>
    root.setAttribute("lang", HTML_LANG[lang] || lang);

    Array.prototype.forEach.call(
      document.querySelectorAll("[data-i18n-content]"),
      function (node) {
        var value = table[node.getAttribute("data-i18n-content")];
        if (typeof value === "string") {
          node.setAttribute("content", value);
        }
      }
    );

    // Judul dokumen ikut bahasa aktif
    if (table["meta.title"]) {
      document.title = table["meta.title"];
    }

    // Structured data: cukup satu deskripsi, ikut bahasa aktif
    var ld = document.querySelector('script[type="application/ld+json"]');
    if (ld && table["meta.desc"]) {
      try {
        var data = JSON.parse(ld.textContent);
        data.description = table["meta.desc"];
        data.inLanguage = HTML_LANG[lang] || lang;
        ld.textContent = JSON.stringify(data, null, 2);
      } catch (error) {
        /* Biarkan JSON asli kalau tidak bisa diparse. */
      }
    }

    // Status tombol bahasa
    Array.prototype.forEach.call(
      document.querySelectorAll("[data-lang-toggle]"),
      function (button) {
        button.setAttribute("aria-label", table["lang.switchTo"] || "");
        var active = button.querySelector("[data-lang-active]");
        if (active) {
          active.textContent = String(lang).toUpperCase();
        }
      }
    );

    // Fallback kalau JS mati: id="no-js" tidak dipakai, tapi penanda ini
    // membuat CSS bisa membedakan keadaan sebelum/sesudah terjemahan.
    root.setAttribute("data-lang", lang);
    window.dispatchEvent(
      new CustomEvent("portfolio:langchange", { detail: { lang: lang } })
    );
  }

  /* ---------------------------------------------------------------------
     Resolusi + pemasangan kontrol
     --------------------------------------------------------------------- */
  var current = null;
  var userChose = false;

  function apply(lang, persist) {
    current = lang;
    if (persist) {
      userChose = true;
      writeStored(lang);
    }
    translate(lang);
  }

  function bindToggles() {
    Array.prototype.forEach.call(
      document.querySelectorAll("[data-lang-toggle]"),
      function (button) {
        button.addEventListener("click", function () {
          apply(current === "id" ? "en" : "id", true);
        });
      }
    );
  }

  function init() {
    bindToggles();

    // 1. Pilihan manual selalu menang.
    var stored = readStored();
    if (stored) {
      apply(stored, false);
      return;
    }

    // 2. Terapkan tebakan tercepat dulu supaya tidak ada layar kosong,
    //    lalu koreksi setelah lokasi diketahui.
    var browserLang = fromNavigator();
    var provisional = browserLang === "id" ? "id" : "en";
    apply(provisional, false);

    fromGeo().then(function (geoCountry) {
      if (userChose) {
        return; // pengunjung sudah memilih saat permintaan berjalan
      }
      apply(decide(geoCountry, browserLang), false);
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
