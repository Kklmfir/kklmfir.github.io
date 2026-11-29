/* ==========================================================================
   Keefi Almer Firdaus — Portfolio interactions
   - Sticky header state
   - Mobile navigation drawer
   - Scroll spy
   - Back-to-top button
   - Current year
   ========================================================================== */
(function () {
  "use strict";

  var header = document.getElementById("site-header");
  var nav = document.getElementById("site-nav");
  var navToggle = document.getElementById("navToggle");
  var navBackdrop = document.getElementById("navBackdrop");
  var backToTop = document.getElementById("backToTop");
  var navLinks = Array.prototype.slice.call(
    document.querySelectorAll('.site-nav a[href^="#"]')
  );
  var sections = navLinks
    .map(function (link) {
      return document.querySelector(link.getAttribute("href"));
    })
    .filter(Boolean);

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  var mobileNav = window.matchMedia("(max-width: 860px)");
  var ticking = false;

  /* ------------------------------------------------------------------------
     Mobile navigation drawer
     ------------------------------------------------------------------------ */
  function isNavOpen() {
    return nav.classList.contains("is-open");
  }

  function setNav(open) {
    nav.classList.toggle("is-open", open);
    navBackdrop.classList.toggle("is-visible", open);
    navToggle.classList.toggle("is-active", open);
    navToggle.setAttribute("aria-expanded", String(open));
    navToggle.setAttribute("aria-label", open ? "Tutup menu navigasi" : "Buka menu navigasi");
    document.body.classList.toggle("nav-open", open);

    if (open) {
      var firstLink = nav.querySelector("a");
      if (firstLink) {
        window.setTimeout(function () {
          firstLink.focus({ preventScroll: true });
        }, 120);
      }
    } else if (nav.contains(document.activeElement)) {
      navToggle.focus({ preventScroll: true });
    }
  }

  navToggle.addEventListener("click", function () {
    setNav(!isNavOpen());
  });

  navBackdrop.addEventListener("click", function () {
    setNav(false);
  });

  navLinks.forEach(function (link) {
    link.addEventListener("click", function () {
      if (isNavOpen()) {
        setNav(false);
      }
    });
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && isNavOpen()) {
      setNav(false);
      return;
    }

    if (event.key !== "Tab" || !isNavOpen() || !nav.contains(document.activeElement)) {
      return;
    }

    var focusable = Array.prototype.slice.call(nav.querySelectorAll("a"));
    if (!focusable.length) {
      return;
    }

    var first = focusable[0];
    var last = focusable[focusable.length - 1];

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });

  function handleViewportChange(event) {
    if (!event.matches && isNavOpen()) {
      setNav(false);
    }
  }

  if (typeof mobileNav.addEventListener === "function") {
    mobileNav.addEventListener("change", handleViewportChange);
  } else if (typeof mobileNav.addListener === "function") {
    mobileNav.addListener(handleViewportChange);
  }

  /* ------------------------------------------------------------------------
     Self-link guard
     ------------------------------------------------------------------------
     Situs ini disajikan dari tiga host berbeda (domain utama, Vercel, GitHub
     Pages). Tautan internal wajib relatif agar pengunjung tidak terlempar ke
     host lain saat mengklik nama/nav. Guard ini menormalkan tautan absolut
     yang menunjuk ke mirror menjadi tautan relatif, sehingga perubahan di masa
     depan tidak diam-diam memindahkan host pengunjung.
     ------------------------------------------------------------------------ */
  var MIRROR_HOSTS = ["almerkeefi.my.id", "almerkeefi.vercel.app", "kklmfir.github.io"];

  function normalizeSelfLinks() {
    var anchors = document.querySelectorAll('a[href^="http"]');

    Array.prototype.forEach.call(anchors, function (anchor) {
      var url;
      try {
        url = new URL(anchor.href, window.location.href);
      } catch (error) {
        return;
      }

      if (url.host !== window.location.host && MIRROR_HOSTS.indexOf(url.host) === -1) {
        return;
      }

      if (url.pathname !== "/" && url.pathname !== "/index.html") {
        return;
      }

      anchor.setAttribute("href", (url.hash || "#top"));
    });
  }

  normalizeSelfLinks();

  /* ------------------------------------------------------------------------
     Scroll spy
     ------------------------------------------------------------------------ */
  function updateActiveLink() {
    var offset = header.offsetHeight + 96;
    var doc = document.documentElement;
    var atPageEnd = window.innerHeight + (window.pageYOffset || doc.scrollTop) >= doc.scrollHeight - 2;
    var current = atPageEnd ? sections[sections.length - 1] : null;

    if (!atPageEnd) {
      sections.forEach(function (section) {
        if (section.getBoundingClientRect().top <= offset) {
          current = section;
        }
      });
    }

    navLinks.forEach(function (link) {
      var isActive = Boolean(current) && link.getAttribute("href") === "#" + current.id;
      link.classList.toggle("is-active", isActive);

      if (isActive) {
        link.setAttribute("aria-current", "true");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  }

  /* ------------------------------------------------------------------------
     Scroll state (header shadow + back-to-top)
     ------------------------------------------------------------------------ */
  function onScroll() {
    if (ticking) {
      return;
    }

    ticking = true;
    window.requestAnimationFrame(function () {
      var y = window.pageYOffset || document.documentElement.scrollTop;

      header.classList.toggle("is-scrolled", y > 8);
      backToTop.classList.toggle("is-visible", y > 400);
      updateActiveLink();
      ticking = false;
    });
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);

  backToTop.addEventListener("click", function () {
    window.scrollTo({
      top: 0,
      behavior: reduceMotion.matches ? "auto" : "smooth"
    });
  });

  /* ------------------------------------------------------------------------
     Current year
     ------------------------------------------------------------------------ */
  var yearNodes = document.querySelectorAll("[data-year]");
  var currentYear = String(new Date().getFullYear());

  Array.prototype.forEach.call(yearNodes, function (node) {
    node.textContent = currentYear;
  });

  /* Initial state */
  onScroll();
})();
