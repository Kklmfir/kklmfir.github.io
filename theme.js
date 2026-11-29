/* ==========================================================================
   Keefi Almer Firdaus — pengalih tema (gelap / terang / ikut perangkat)

   Urutan keputusan:
   1. Pilihan manual pengunjung (localStorage "portfolio-theme") menang.
   2. Tanpa pilihan: ikut prefers-color-scheme perangkat, dan berubah otomatis
      kalau pengaturan perangkat diubah saat halaman terbuka.

   Nilai yang dipakai pada <html data-theme>:
     (atribut dihapus) -> auto, CSS memakai media query
     "dark" / "light"  -> pilihan eksplisit

   Skrip ini juga menyetel <meta name="theme-color"> supaya bilah browser
   (Android/iOS) ikut warna tema yang sedang aktif.
   ========================================================================== */
(function () {
  "use strict";

  var STORAGE_KEY = "portfolio-theme";
  var MODES = ["auto", "light", "dark"];
  var THEME_COLORS = { dark: "#212529", light: "#f8f9fa" };

  var root = document.documentElement;
  var media = window.matchMedia("(prefers-color-scheme: light)");
  var button = null;
  var currentMode = "auto";

  function isMode(value) {
    return MODES.indexOf(value) !== -1;
  }

  function readStored() {
    try {
      var value = window.localStorage.getItem(STORAGE_KEY);
      return isMode(value) ? value : null;
    } catch (error) {
      return null;
    }
  }

  function writeStored(mode) {
    try {
      if (mode === "auto") {
        // "Ikut perangkat" = tidak ada pilihan tersimpan.
        window.localStorage.removeItem(STORAGE_KEY);
      } else {
        window.localStorage.setItem(STORAGE_KEY, mode);
      }
    } catch (error) {
      /* mode privat: pilihan tetap berlaku untuk sesi ini */
    }
  }

  // Tema yang benar-benar tampil, dipakai untuk tema bilah browser.
  function resolvedTheme(mode) {
    if (mode === "light" || mode === "dark") {
      return mode;
    }
    return media.matches ? "light" : "dark";
  }

  function syncMetaColor(theme) {
    var meta = document.querySelector('meta[name="theme-color"]');
    if (!meta) {
      meta = document.createElement("meta");
      meta.setAttribute("name", "theme-color");
      document.head.appendChild(meta);
    }
    meta.setAttribute("content", THEME_COLORS[theme] || THEME_COLORS.dark);
  }

  function label(mode) {
    var dict = (window.PORTFOLIO_I18N && window.PORTFOLIO_I18N[
      root.getAttribute("data-lang") === "en" ? "en" : "id"
    ]) || {};
    return dict["theme." + mode] || mode;
  }

  function paint(mode, animate) {
    currentMode = mode;

    // Transisi dipasang SEBELUM atribut berubah, dan dilepas setelah selesai.
    if (animate) {
      root.setAttribute("data-theme-transition", "");
    }

    if (mode === "auto") {
      root.removeAttribute("data-theme");
    } else {
      root.setAttribute("data-theme", mode);
    }

    var theme = resolvedTheme(mode);
    syncMetaColor(theme);
    root.setAttribute("data-theme-resolved", theme);

    if (button) {
      button.setAttribute("data-theme-mode", mode);
      button.setAttribute("aria-pressed", mode === "auto" ? "false" : "true");
      button.setAttribute("aria-label", label(mode));
      button.setAttribute("title", label(mode));
    }

    if (animate) {
      // Paksa hitung gaya sekali, lalu lepas agar klik berikutnya tidak
      // mewarisi nilai transisi yang tertahan.
      void root.offsetHeight;
      window.setTimeout(function () {
        root.removeAttribute("data-theme-transition");
      }, 320);
    }
  }

  function apply(mode, persist, animate) {
    if (!isMode(mode)) {
      mode = "auto";
    }
    if (persist) {
      writeStored(mode);
    }
    paint(mode, animate);
  }

  function cycle() {
    // auto -> gelap -> terang -> auto
    var next = { auto: "dark", dark: "light", light: "auto" }[currentMode] || "auto";
    apply(next, true, true);
  }

  function bind() {
    button = document.getElementById("themeToggle");
    if (button) {
      button.addEventListener("click", cycle);
    }

    // Ikuti perubahan pengaturan perangkat selama pengunjung belum memilih.
    var onChange = function () {
      if (currentMode === "auto") {
        paint("auto", true);
      }
    };

    if (typeof media.addEventListener === "function") {
      media.addEventListener("change", onChange);
    } else if (typeof media.addListener === "function") {
      media.addListener(onChange);
    }
  }

  function init() {
    bind();
    apply(readStored() || "auto", false, false);

    // Label tombol ikut berubah saat bahasa diganti.
    window.addEventListener("portfolio:langchange", function () {
      if (button) {
        button.setAttribute("aria-label", label(currentMode));
        button.setAttribute("title", label(currentMode));
      }
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
