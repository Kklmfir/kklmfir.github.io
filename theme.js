/* ==========================================================================
   Keefi Almer Firdaus — pengalih tema (ikut perangkat / terang / gelap)

   Tiga tombol terpisah, bukan satu tombol siklus: mode aktif selalu terlihat
   (aria-pressed + latar tombol) dan "ikut perangkat" punya ikon sendiri
   sehingga tidak pernah tampak sama dengan mode gelap/terang.

   Urutan keputusan:
   1. Pilihan manual pengunjung (localStorage "portfolio-theme") menang.
   2. Tanpa pilihan: ikut prefers-color-scheme perangkat, dan ikut berubah
      kalau pengaturan perangkat diubah saat halaman terbuka.

   Nilai pada <html>:
     data-theme dihapus      -> auto, CSS memakai media query
     data-theme="dark|light" -> pilihan eksplisit
     data-theme-resolved     -> tema yang benar-benar tampil (auto terpecahkan)
   ========================================================================== */
(function () {
  "use strict";

  var STORAGE_KEY = "portfolio-theme";
  var MODES = ["auto", "light", "dark"];
  var THEME_COLORS = { dark: "#212529", light: "#f8f9fa" };

  var root = document.documentElement;
  var media = window.matchMedia("(prefers-color-scheme: light)");
  var buttons = [];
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

    // Tandai tombol yang aktif. aria-label/title sudah ditangani i18n.js
    // lewat data-i18n-aria, jadi di sini cukup statusnya.
    buttons.forEach(function (btn) {
      var isActive = btn.getAttribute("data-theme-set") === mode;
      btn.setAttribute("aria-pressed", isActive ? "true" : "false");
    });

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

  function bind() {
    buttons = Array.prototype.slice.call(
      document.querySelectorAll("[data-theme-set]")
    );

    buttons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        apply(btn.getAttribute("data-theme-set"), true, true);
      });
    });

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

    // Penanda awal untuk CSS sebelum tombol sempat dipasangi status.
    if (!root.hasAttribute("data-theme-resolved")) {
      root.setAttribute("data-theme-resolved", media.matches ? "light" : "dark");
    }

    apply(readStored() || "auto", false, false);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
