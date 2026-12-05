/**
 * Error monitoring (Sentry) — optional.
 * Does nothing until SENTRY_DSN below is filled in, so the game works the same without it.
 * Privacy: pupils are young children, so no personal data, no session replay,
 * no IP/user info, and no console/breadcrumb text is sent. Only the error, the
 * page, and the device type (phone / tablet / big screen).
 */
(function () {
  'use strict';

  // Paste the DSN from Sentry (Project Settings > Client Keys). Leave empty to disable.
  var SENTRY_DSN = '';
  var SENTRY_SDK = 'https://browser.sentry-cdn.com/8.55.0/bundle.min.js';
  var RELEASE = 'animal-rescue-academy@2026-12-05';

  if (!SENTRY_DSN) return;

  // Only report from the real site (and not while developing locally).
  var host = location.hostname;
  if (host === 'localhost' || host === '127.0.0.1' || host === '' ) return;

  function deviceKind() {
    var w = Math.max(screen.width || 0, screen.height || 0);
    var touch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    if (w >= 1600) return 'big-screen';        // smart board / projector
    if (w >= 900) return touch ? 'tablet' : 'desktop';
    return 'phone';
  }

  var s = document.createElement('script');
  s.src = SENTRY_SDK;
  s.crossOrigin = 'anonymous';
  s.async = true;
  s.onload = function () {
    if (!window.Sentry) return;
    Sentry.init({
      dsn: SENTRY_DSN,
      release: RELEASE,
      environment: 'production',
      sendDefaultPii: false,
      tracesSampleRate: 0,
      // Keep noise down: browser-extension and cross-origin script errors aren't ours.
      ignoreErrors: ['ResizeObserver loop', 'Script error.', 'Non-Error promise rejection captured'],
      denyUrls: [/extensions\//i, /^chrome:\/\//i, /^moz-extension:\/\//i],
      beforeBreadcrumb: function (b) { return b.category === 'console' || b.category === 'ui.input' ? null : b; },
      beforeSend: function (event) {
        if (event.user) delete event.user;
        if (event.request) { delete event.request.cookies; delete event.request.headers; }
        return event;
      }
    });
    Sentry.setTag('device', deviceKind());
    Sentry.setTag('viewport', window.innerWidth + 'x' + window.innerHeight);
    Sentry.setTag('touch', String('ontouchstart' in window || navigator.maxTouchPoints > 0));
  };
  document.head.appendChild(s);
})();
