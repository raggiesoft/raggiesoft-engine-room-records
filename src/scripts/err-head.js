/**
 * @license MIT
 * ============================================================================
 * src/scripts/err-head.js — Synchronous Head Theme & Telemetry Bootstrap
 * Domain: https://engineroom.raggiesoft.com (Engine Room Records)
 * ============================================================================
 * PLAIN-ENGLISH OVERVIEW (100-LEVEL JAVASCRIPT & CSP SECURITY GUIDE):
 * What is this file, and why is it loaded in `<head>` without `defer`?
 *   1. Zero-Flash Theme Initialization (Before First Paint):
 *      When a returning visitor prefers Dark Mode or Light Mode, the browser
 *      needs to set `<meta name="color-scheme">` and `<html data-bs-theme="...">`
 *      BEFORE painting `<body>`—otherwise the screen flashes white for a split
 *      second ("Flash of Unstyled Content" / FOUC).
 *   2. Strict Content-Security-Policy (Zero `'unsafe-inline'` in `script-src`):
 *      Many websites paste inline `<script>...</script>` blocks into `<head>`
 *      for theme detection and Google Analytics, which forces their server's
 *      `Content-Security-Policy` to allow `'unsafe-inline'` JavaScript. By
 *      placing those startup routines inside this dedicated external `/assets/err-head.js`
 *      file on `'self'`, `engineroom.raggiesoft.com` enforces a strict
 *      `script-src` policy with **ZERO `'unsafe-inline'`**!
 *   3. Untrusted `localStorage` Validation:
 *      Browser storage (`localStorage`) is treated strictly as untrusted input:
 *      only the exact literal tokens `'light'` and `'dark'` are accepted. Any
 *      other value is ignored and safely falls back to `'light dark'`.
 * ============================================================================
 */
(function () {
  'use strict';

  // --- 1. SYNCHRONOUS LIGHT / DARK SCHEME ALLOWLIST BOOTSTRAP ---
  try {
    var storedScheme = localStorage.getItem('color-scheme');
    var validScheme = storedScheme === 'light' || storedScheme === 'dark' ? storedScheme : null;
    var meta = document.querySelector('meta[name="color-scheme"]');
    if (meta) {
      meta.content = validScheme || 'light dark';
    }
    var resolvedBsTheme = validScheme
      ? validScheme
      : window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches
        ? 'light'
        : 'dark';
    if (document.documentElement) {
      document.documentElement.setAttribute('data-bs-theme', resolvedBsTheme);
    }
  } catch (e) {
    // Sandboxed iframes or strict browser privacy modes may block `localStorage`;
    // swallowing `SecurityError` ensures the page still renders cleanly using OS defaults.
  }

  // --- 2. GOOGLE ANALYTICS 4 (GA4) QUEUE & SOCIAL CLICK-ID ATTRIBUTION ---
  // Initialize the global `window.dataLayer` event queue consumed by `gtag.js`.
  window.dataLayer = window.dataLayer || [];
  function gtag() {
    window.dataLayer.push(arguments);
  }
  window.gtag = gtag;
  gtag('js', new Date());

  var cfg = {};
  var socialEvt = null;
  try {
    var u = new URL(window.location.href);
    var sp = u.searchParams;
    var ref = (document.referrer || '').toLowerCase();
    var fbSrc =
      ref.indexOf('instagram.com') !== -1
        ? 'instagram'
        : ref.indexOf('threads.net') !== -1
          ? 'threads'
          : 'facebook';
    var clickMap = [
      ['fbclid', fbSrc, 'social'],
      ['mibextid', 'facebook', 'social'],
      ['sfnsn', 'facebook', 'social'],
      ['fb_source', 'facebook', 'social'],
      ['fb_ref', 'facebook', 'social'],
      ['igshid', 'instagram', 'social'],
      ['igsh', 'instagram', 'social'],
      ['ttclid', 'tiktok', 'social'],
      ['li_fat_id', 'linkedin', 'social'],
      ['twclid', 'x', 'social'],
      ['rdt_cid', 'reddit', 'social'],
      ['msclkid', 'bing', 'cpc']
    ];
    for (var i = 0; i < clickMap.length; i++) {
      if (sp.has(clickMap[i][0])) {
        if (!sp.has('utm_source')) cfg.campaign_source = clickMap[i][1];
        if (!sp.has('utm_medium')) cfg.campaign_medium = clickMap[i][2];
        if (!sp.has('utm_campaign')) cfg.campaign_name = clickMap[i][1] + '_share';
        socialEvt = {
          social_network: clickMap[i][1],
          click_id_param: clickMap[i][0],
          landing_path: u.pathname || '/'
        };
        break;
      }
    }
    var noiseKeys = [
      'fbclid',
      'mibextid',
      'sfnsn',
      'fb_action_ids',
      'fb_action_types',
      'fb_source',
      'fb_ref',
      'igshid',
      'igsh',
      'ttclid',
      'li_fat_id',
      'twclid',
      'rdt_cid',
      'msclkid'
    ];
    var stripped = false;
    for (var j = 0; j < noiseKeys.length; j++) {
      if (sp.has(noiseKeys[j])) {
        sp.delete(noiseKeys[j]);
        stripped = true;
      }
    }
    if (stripped) {
      var cleanQuery = sp.toString();
      var cleanRel = u.pathname + (cleanQuery ? '?' + cleanQuery : '') + u.hash;
      cfg.page_location = u.origin + cleanRel;
      var cleanBar = function () {
        try {
          if (window.history && typeof window.history.replaceState === 'function') {
            window.history.replaceState(window.history.state, '', cleanRel);
          }
        } catch (e2) {}
      };
      if (document.readyState === 'complete') {
        cleanBar();
      } else {
        window.addEventListener('load', cleanBar, { once: true });
      }
    }
  } catch (e) {}

  gtag('config', 'G-P9RG9JVYB6', cfg);
  if (socialEvt) {
    gtag('event', 'social_click_arrival', socialEvt);
  }
})();
