// Vercel Web Analytics initialization
// This file loads and initializes Vercel Analytics using the modern @vercel/analytics package.
// The package is only available when dependencies are installed (for example on Vercel),
// so the import is guarded to keep the static site error-free on GitHub Pages.

import("./node_modules/@vercel/analytics/dist/index.mjs")
  .then(function (analytics) {
    analytics.inject();
  })
  .catch(function () {
    // Analytics is optional; silently skip when the package is not installed.
  });
