/**
 * @license MIT
 * ============================================================================
 * src/scripts/err-client.js — Client-Side Progressive Enhancement
 * Domain: https://engineroom.raggiesoft.com (Engine Room Records)
 * ============================================================================
 * PLAIN-ENGLISH OVERVIEW (100-LEVEL JAVASCRIPT & WEB SECURITY GUIDE):
 * What is this file?
 *   This browser JavaScript file runs on every page of `engineroom.raggiesoft.com`
 *   (loaded with the HTML `defer` attribute so it waits until the webpage HTML
 *   finishes parsing and never slows down the initial paint). During `npm run build`,
 *   `scripts/build.mjs` syntax-checks this file and copies it 1:1 to BOTH:
 *     1. `./dist/assets/err-client.js` (served directly by `engineroom.raggiesoft.com`)
 *     2. `raggiesoft-assets/engine-room-records/js/err-client.js` (Spaces CDN mirror)
 *
 * Six Interactive & Security-Hardened Features Powered by This Script:
 *   1. Accessible Mobile Navigation Drawer: Opens and closes `#primary-navigation`
 *      on narrow screens and dismisses cleanly when the visitor presses `Escape`.
 *   2. Two-State Light / Dark Mode Toggle: Switches between Light Mode and Dark Mode
 *      using an explicit allowlist (`'light'` or `'dark'` only) so untrusted storage
 *      values can never inject arbitrary strings into `<meta name="color-scheme">`.
 *   3. CSP-Safe Print Dossier Button (`[data-dsp-print]`): Triggers `window.print()`
 *      via `addEventListener` instead of inline `onclick="..."` HTML attributes,
 *      allowing Nginx to enforce a strict `Content-Security-Policy` with zero
 *      `'unsafe-inline'` scripts and `script-src-attr 'none'`.
 *   4. Server-Authoritative DSP Verification Ledger (`/dsp-verification`):
 *      - Reads ONLY from the build-time-generated, frozen JSON registry embedded in
 *        `<script id="err-dsp-trusted-registry" type="application/json">`.
 *      - Hardcodes and freezes the sole legal claimant (`Michael P. Ragsdale`,
 *        `dsp.operations@engineroom-records.com`, US ISRC Prefix `QTAHP`, Reg. `#185611`)
 *        so URL parameters, `localStorage`, and DOM attributes can NEVER alter the
 *        claimant identity or inject unverified artist/release/track claims.
 *      - Hydrates an immediate per-artist **Verified Live Commercial DSP Releases**
 *        table (UPC, release date, P/C-line credits, and direct Spotify, Apple Music,
 *        Amazon Music, and YouTube Music store links) for human DSP reviewers, and
 *        sets `html[data-dsp-scoped-artist]` so printed single-artist PDFs hide
 *        unrelated bands' notes.
 *      - Displays authoritative version-qualified titles (distinguishing e.g.
 *        *"The Promise (Corporate Demo)"* [`QZTBA2678359`] from
 *        *"The Promise (Sabotage Demo)"* [`QZTBA2678360`]), globally unique composite
 *        entry keys (`artistSlug/albumSlug/trackSlug`), and a 1-click **Commercial
 *        DSP Releases Only (With UPC)** filter toggle.
 *      - Prevents **Reflected DOM-Based XSS (`CWE-79`)** via pure `createElement` /
 *        `createTextNode` DOM construction (zero `.innerHTML`!) and prevents
 *        **Legal-Affidavit Spoofing (`CWE-345`)** by rendering an explicit `"Not Found"`
 *        non-claim notice on any unknown, malformed, or prototype-key slug.
 *   5. Interactive ISRC & ERR Catalog Decoder (`/isrc`): Parses 12-character ISO 3901
 *      ISRCs (`QTAHP2600046`) and release-scoped `ERR` catalog numbers
 *      (`ERR-001-1997-101`), cleanly distinguishing Single-ISRC multi-release masters
 *      from distinct same-era releases that share an era-positional `ERR-ID`!
 *   6. Jessica Miller Center Live PST Telemetry (`/jessica-miller-center`): Updates
 *      in-universe circadian lighting & quiet-hour indicators externally via `textContent`
 *      so zero pages in `ported-pages.json` require inline `<script>` tags.
 * ============================================================================
 */

(function () {
  'use strict';

  // Immutable legal claimant constants — NEVER derived from URL parameters, storage, or DOM!
  var LEGAL_CLAIMANT_NAME = 'Michael P. Ragsdale';
  var LEGAL_CLAIMANT_EMAIL = 'dsp.operations@engineroom-records.com';
  var LEGAL_ISRC_PREFIX = 'QTAHP';
  var LEGAL_ISRC_REGISTRANT_ID = '185611';

  // --- 1. DOM ELEMENT LOOKUPS FOR HEADER, PRINT & THEME CONTROLS ---
  var meta = document.querySelector('meta[name="color-scheme"]');
  var toggleBtn = document.getElementById('theme-toggle');
  var toggleLabel = document.getElementById('theme-toggle-label');
  var mobileToggle = document.getElementById('mobile-menu-toggle');
  var primaryNav = document.getElementById('primary-navigation');
  var printButtons = document.querySelectorAll('[data-dsp-print]');

  for (var pIdx = 0; pIdx < printButtons.length; pIdx++) {
    printButtons[pIdx].addEventListener('click', function () {
      window.print();
    });
  }

  // --- 2. ACCESSIBLE MOBILE HAMBURGER MENU DRAWER ---
  if (mobileToggle && primaryNav) {
    mobileToggle.addEventListener('click', function () {
      var expanded = mobileToggle.getAttribute('aria-expanded') === 'true';
      mobileToggle.setAttribute('aria-expanded', expanded ? 'false' : 'true');
      primaryNav.classList.toggle('is-open', !expanded);
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && primaryNav.classList.contains('is-open')) {
        mobileToggle.setAttribute('aria-expanded', 'false');
        primaryNav.classList.remove('is-open');
        mobileToggle.focus();
      }
    });
  }

  // --- 3. TWO-STATE LIGHT / DARK THEME TOGGLE (STRICT SCHEMA ALLOWLIST) ---
  function isAllowedScheme(val) {
    return val === 'light' || val === 'dark';
  }

  function getSystemScheme() {
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
      ? 'dark'
      : 'light';
  }

  function getRenderedScheme() {
    var stored = null;
    try {
      stored = localStorage.getItem('color-scheme');
    } catch (e) {}
    if (isAllowedScheme(stored)) {
      return stored;
    }
    return getSystemScheme();
  }

  function updateButtonLabel() {
    var current = getRenderedScheme();
    document.documentElement.setAttribute('data-bs-theme', current);
    if (!toggleLabel) return;
    toggleLabel.textContent = current === 'dark' ? '🌙 Dark' : '☀️ Light';
  }

  if (toggleBtn && meta) {
    updateButtonLabel();
    toggleBtn.addEventListener('click', function () {
      var current = getRenderedScheme();
      var target = current === 'dark' ? 'light' : 'dark';
      var sys = getSystemScheme();
      try {
        if (target === sys) {
          localStorage.removeItem('color-scheme');
          meta.content = 'light dark';
        } else {
          localStorage.setItem('color-scheme', target);
          meta.content = target;
        }
      } catch (e) {
        meta.content = target;
      }
      updateButtonLabel();
    });

    window.addEventListener('storage', function (e) {
      if (e.key === 'color-scheme') {
        meta.content = isAllowedScheme(e.newValue) ? e.newValue : 'light dark';
        updateButtonLabel();
      }
    });
  }

  // --- SHARED SAFE DOM CONSTRUCTION HELPERS (ZERO `.innerHTML` ANYWHERE!) ---
  function createDomNode(tagName, attrs, children) {
    var node = document.createElement(tagName);
    if (attrs) {
      var keys = Object.keys(attrs);
      for (var k = 0; k < keys.length; k++) {
        var key = keys[k];
        var val = attrs[key];
        if (val === null || val === undefined) continue;
        if (/^on/i.test(key)) continue;
        if ((key === 'href' || key === 'src') && !isSafeHref(String(val))) continue;
        if (key === 'className') {
          node.className = String(val);
        } else {
          node.setAttribute(key, String(val));
        }
      }
    }
    if (Array.isArray(children)) {
      for (var c = 0; c < children.length; c++) {
        var child = children[c];
        if (child === null || child === undefined || child === '') continue;
        if (typeof child === 'string') {
          node.appendChild(document.createTextNode(child));
        } else {
          node.appendChild(child);
        }
      }
    }
    return node;
  }

  function clearDomChildren(container) {
    while (container.firstChild) {
      container.removeChild(container.firstChild);
    }
  }

  function isSafeHref(url) {
    if (!url) return false;
    if (url.charAt(0) === '/' && url.charAt(1) !== '/') return true;
    return /^https:\/\/[a-z0-9.-]+(?:\:[0-9]+)?(?:\/|$)/i.test(url);
  }

  function stripDiscTrackPrefix(slug) {
    return String(slug || '')
      .toLowerCase()
      .replace(/\.mp3$/i, '')
      .replace(/^\d+-\d+-/, '')
      .replace(/^\d+-/, '');
  }

  function sanitizeSlugParam(rawValue) {
    if (rawValue === null || rawValue === undefined) return '';
    var trimmed = String(rawValue).trim().toLowerCase();
    if (!trimmed || trimmed.length > 120) return '';
    if (!/^[a-z0-9][a-z0-9._-]{0,119}$/.test(trimmed)) return '';
    return trimmed;
  }

  // --- 4. SERVER-AUTHORITATIVE DSP VERIFICATION LEDGER (/dsp-verification) ---
  var searchInput = document.getElementById('dsp-search');
  var commercialOnlyToggle = document.getElementById('dsp-commercial-only-toggle');
  var table = document.getElementById('dsp-ledger-table');
  var trustedRegistryEl = document.getElementById('err-dsp-trusted-registry');
  var visibleCountEl = document.getElementById('dsp-visible-count');
  var resetBtn = document.getElementById('dsp-reset-filter-btn');
  var unverifiedSection = document.getElementById('dsp-unverified-query-section');
  var unverifiedTitle = document.getElementById('dsp-unverified-query-title');
  var unverifiedBody = document.getElementById('dsp-unverified-query-body');
  var artistClaimSection = document.getElementById('dsp-artist-claim-section');
  var artistClaimTitle = document.getElementById('dsp-artist-claim-title');
  var artistClaimBody = document.getElementById('dsp-artist-claim-body');
  var artistReleasesBox = document.getElementById('dsp-artist-releases-box');
  var trackAffidavitSection = document.getElementById('dsp-track-affidavit-section');
  var trackAffidavitTitle = document.getElementById('dsp-affidavit-track-title');
  var trackAffidavitSubtitle = document.getElementById('dsp-affidavit-subtitle');
  var trackAffidavitDetails = document.getElementById('dsp-affidavit-details');

  function normalizeArtistSlug(slug) {
    var s = sanitizeSlugParam(slug);
    if (!s) return '';
    if (s === 'stardust-engine' || s === 'thestardustengine') return 'the-stardust-engine';
    if (s === 'fracturedprisms') return 'fractured-prisms';
    if (s === 'paper-wall' || s === 'mirage' || s === 'thepaperwall') return 'the-paper-wall';
    if (s === 'arctic-symphony-project' || s === 'winter-palace' || s === 'the-winter-palace') return 'the-arctic-symphony-project';
    if (s === 'crimsonnode') return 'crimson-node';
    if (s === 'manacanvas') return 'mana-canvas';
    if (s === 'hoshizora-ensemble' || s === 'hoshizora' || s === 'thehoshizoraensemble') return 'the-hoshizora-ensemble';
    return s;
  }

  var TRUSTED_ARTISTS = Object.create(null);
  TRUSTED_ARTISTS['the-stardust-engine'] = 'The Stardust Engine';
  TRUSTED_ARTISTS['fractured-prisms'] = 'Fractured Prisms';
  TRUSTED_ARTISTS['the-paper-wall'] = 'The Paper Wall';
  TRUSTED_ARTISTS['the-arctic-symphony-project'] = 'The Arctic Symphony Project';
  TRUSTED_ARTISTS['crimson-node'] = 'Crimson Node';
  TRUSTED_ARTISTS['mana-canvas'] = 'Mana Canvas';
  TRUSTED_ARTISTS['the-hoshizora-ensemble'] = 'The Hoshizora Ensemble';
  TRUSTED_ARTISTS['firelight'] = 'Firelight';
  Object.freeze(TRUSTED_ARTISTS);

  /**
   * Builds the per-artist Verified Live Commercial DSP Releases table via pure DOM
   * nodes (zero `.innerHTML`), giving Spotify/Apple/Amazon/YouTube reviewers 1-click
   * UPC, credit, and store links right inside the top claim card.
   */
  function renderArtistDspReleasesDom(container, artistSlug, artistDisplayName, allDspReleases, albumFilterSlug) {
    if (!container || !artistSlug || !artistDisplayName) return;
    clearDomChildren(container);

    var matchingReleases = [];
    for (var i = 0; i < allDspReleases.length; i++) {
      var rel = allDspReleases[i];
      if (rel.artistSlug === artistSlug && (!albumFilterSlug || rel.albumSlug === albumFilterSlug)) {
        matchingReleases.push(rel);
      }
    }

    if (matchingReleases.length === 0) {
      var webOnlyNotice = createDomNode(
        'div',
        {
          className: 'card',
          style: 'padding: 0.85rem; margin-top: 0.75rem; font-size: 0.85rem; color: var(--text-secondary);'
        },
        [
          createDomNode('strong', null, ['Commercial DSP Delivery Status: ']),
          albumFilterSlug
            ? 'The selected release is a first-party web archive hosted directly on '
            : createDomNode('em', null, [artistDisplayName]),
          albumFilterSlug
            ? ''
            : ' is currently distributed directly as a first-party web archive on ',
          createDomNode('a', { href: 'https://music.raggiesoft.com/' + encodeURIComponent(artistSlug) }, [
            'music.raggiesoft.com'
          ]),
          ' (registered under US ISRC Prefix ',
          createDomNode('code', null, [LEGAL_ISRC_PREFIX]),
          ') with zero external commercial DSP barcode assigned to this selection yet.'
        ]
      );
      container.appendChild(webOnlyNotice);
      return;
    }

    var tbody = createDomNode('tbody', null, []);
    for (var r = 0; r < matchingReleases.length; r++) {
      var item = matchingReleases[r];
      var storeLinks = [];
      if (item.spotifyUrl) {
        storeLinks.push(
          createDomNode(
            'a',
            {
              href: item.spotifyUrl,
              className: 'btn',
              style: 'padding: 0.22rem 0.55rem; font-size: 0.75rem;',
              target: '_blank',
              rel: 'noopener noreferrer'
            },
            ['🟢 Spotify ↗']
          )
        );
      }
      if (item.appleUrl) {
        storeLinks.push(
          createDomNode(
            'a',
            {
              href: item.appleUrl,
              className: 'btn',
              style: 'padding: 0.22rem 0.55rem; font-size: 0.75rem;',
              target: '_blank',
              rel: 'noopener noreferrer'
            },
            ['🍎 Apple ↗']
          )
        );
      }
      if (item.amazonUrl) {
        storeLinks.push(
          createDomNode(
            'a',
            {
              href: item.amazonUrl,
              className: 'btn',
              style: 'padding: 0.22rem 0.55rem; font-size: 0.75rem;',
              target: '_blank',
              rel: 'noopener noreferrer'
            },
            ['🛒 Amazon ↗']
          )
        );
      }
      if (item.youtubeUrl) {
        storeLinks.push(
          createDomNode(
            'a',
            {
              href: item.youtubeUrl,
              className: 'btn',
              style: 'padding: 0.22rem 0.55rem; font-size: 0.75rem;',
              target: '_blank',
              rel: 'noopener noreferrer'
            },
            ['▶️ YouTube ↗']
          )
        );
      }

      var itemRelDate = item.releaseDate || String(new Date().getFullYear());
      var itemYrMatch = String(itemRelDate).match(/^(\d{4})/);
      var itemPAndCYr = itemYrMatch ? itemYrMatch[1] : String(new Date().getFullYear());

      var trNode = createDomNode('tr', null, [
        createDomNode('td', null, [
          createDomNode('strong', null, [item.albumTitle]),
          createDomNode('div', { style: 'font-size: 0.75rem; color: var(--text-secondary);' }, [
            String(item.trackCount) + ' Tracks • Released ' + itemRelDate
          ])
        ]),
        createDomNode('td', null, [createDomNode('code', null, [item.upc])]),
        createDomNode('td', { style: 'font-size: 0.78rem; color: var(--text-secondary);' }, [
          'Songwriter: ',
          createDomNode('strong', null, [LEGAL_CLAIMANT_NAME]),
          createDomNode('br', null, []),
          '© & ℗ ' + itemPAndCYr + ' Engine Room Records'
        ]),
        createDomNode('td', { className: 'no-print', style: 'display: flex; gap: 0.3rem; flex-wrap: wrap;' }, storeLinks)
      ]);
      tbody.appendChild(trNode);
    }

    var wrapper = createDomNode('div', { style: 'margin-top: 0.85rem;' }, [
      createDomNode(
        'div',
        {
          style:
            'font-size: 0.8rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.04em; color: var(--accent-amber); margin-bottom: 0.4rem;'
        },
        [
          'Verified Live Commercial DSP Releases for ' +
            artistDisplayName +
            ' (' +
            matchingReleases.length +
            (matchingReleases.length === 1 ? ' Release' : ' Releases') +
            ')'
        ]
      ),
      createDomNode('div', { className: 'table-wrap' }, [
        createDomNode('table', null, [
          createDomNode('thead', null, [
            createDomNode('tr', null, [
              createDomNode('th', { scope: 'col' }, ['Release Title & Date']),
              createDomNode('th', { scope: 'col' }, ['12-Digit UPC']),
              createDomNode('th', { scope: 'col' }, ['DSP Credits & P/C-Line']),
              createDomNode('th', { scope: 'col', className: 'no-print' }, ['Live Store Links'])
            ])
          ]),
          tbody
        ])
      ])
    ]);
    container.appendChild(wrapper);
  }

  if (table) {
    var trustedTracks = [];
    var trustedDspReleases = [];
    if (trustedRegistryEl) {
      try {
        var parsedReg = JSON.parse(trustedRegistryEl.textContent || '{}');
        var rawTracks = Array.isArray(parsedReg)
          ? parsedReg
          : parsedReg && Array.isArray(parsedReg.tracks)
            ? parsedReg.tracks
            : [];
        var rawReleases =
          parsedReg && !Array.isArray(parsedReg) && Array.isArray(parsedReg.dspReleases)
            ? parsedReg.dspReleases
            : [];

        trustedTracks = rawTracks.map(function (entry) {
          var aSlug = String(entry.artistSlug || '').toLowerCase();
          var alSlug = String(entry.albumSlug || '').toLowerCase();
          var trSlug = String(entry.trackSlug || '').toLowerCase();
          return Object.freeze({
            entryKey: String(entry.entryKey || aSlug + '/' + alSlug + '/' + trSlug),
            artistSlug: aSlug,
            artistName: String(entry.artistName || ''),
            albumSlug: alSlug,
            albumTitle: String(entry.albumTitle || ''),
            trackSlug: trSlug,
            trackTitle: String(entry.trackTitle || ''),
            trackVersion: String(entry.trackVersion || ''),
            errId: String(entry.errId || 'ERR'),
            isrc: String(entry.isrc || 'Pending'),
            upc: String(entry.upc || ''),
            distributor: String(entry.distributor || 'DistroKid'),
            clearance: String(entry.clearance || 'Suno Commercial Pro Plan'),
            releaseDate: String(entry.releaseDate || '')
          });
        });

        trustedDspReleases = rawReleases.map(function (rel) {
          return Object.freeze({
            artistSlug: String(rel.artistSlug || '').toLowerCase(),
            artistName: String(rel.artistName || ''),
            albumSlug: String(rel.albumSlug || '').toLowerCase(),
            albumTitle: String(rel.albumTitle || ''),
            upc: String(rel.upc || ''),
            releaseDate: String(rel.releaseDate || ''),
            trackCount: Number(rel.trackCount || 0),
            spotifyUrl: String(rel.spotifyUrl || ''),
            appleUrl: String(rel.appleUrl || ''),
            amazonUrl: String(rel.amazonUrl || ''),
            youtubeUrl: String(rel.youtubeUrl || '')
          });
        });
      } catch (e) {
        trustedTracks = [];
        trustedDspReleases = [];
      }
    }
    Object.freeze(trustedTracks);
    Object.freeze(trustedDspReleases);

    var rows = Array.prototype.slice.call(table.querySelectorAll('tbody tr'));
    var params = new URLSearchParams(window.location.search);

    var rawArtistInput = (params.get('artist') || '').trim();
    var rawAlbumInput = (params.get('album') || '').trim();
    var rawTrackInput = (params.get('track') || '').trim();
    var hasAnyQueryFilter = Boolean(rawArtistInput || rawAlbumInput || rawTrackInput);

    var normArtist = rawArtistInput ? normalizeArtistSlug(rawArtistInput) : '';
    var paramAlbum = rawAlbumInput ? sanitizeSlugParam(rawAlbumInput) : '';
    var paramTrack = rawTrackInput ? sanitizeSlugParam(rawTrackInput) : '';
    var paramTrackCanonical = paramTrack ? stripDiscTrackPrefix(paramTrack) : '';

    var artistSyntaxInvalid = Boolean(rawArtistInput) && !normArtist;
    var albumSyntaxInvalid = Boolean(rawAlbumInput) && !paramAlbum;
    var trackSyntaxInvalid = Boolean(rawTrackInput) && !paramTrack;
    var hasSyntaxViolation = artistSyntaxInvalid || albumSyntaxInvalid || trackSyntaxInvalid;

    var isRegisteredArtistSlug = !normArtist || Boolean(TRUSTED_ARTISTS[normArtist]);

    if (hasAnyQueryFilter && resetBtn) {
      resetBtn.style.display = 'inline-flex';
    }

    function trackSlugMatches(candidateTrackSlug) {
      if (!paramTrack) return true;
      var lower = String(candidateTrackSlug || '').toLowerCase();
      return lower === paramTrack || stripDiscTrackPrefix(lower) === paramTrackCanonical;
    }

    var matchedAlbumRecord = null;
    var matchedTrackRecord = null;
    var anyRecordMatchedAllParams = false;

    if (!hasSyntaxViolation && isRegisteredArtistSlug && hasAnyQueryFilter) {
      for (var tIdx = 0; tIdx < trustedTracks.length; tIdx++) {
        var rec = trustedTracks[tIdx];
        var artistOk = !normArtist || rec.artistSlug === normArtist;
        var albumOk = !paramAlbum || rec.albumSlug === paramAlbum;
        var trackOk = trackSlugMatches(rec.trackSlug);

        if (artistOk && albumOk && !matchedAlbumRecord) {
          matchedAlbumRecord = rec;
        }
        if (artistOk && albumOk && trackOk) {
          anyRecordMatchedAllParams = true;
          if (paramTrack && !matchedTrackRecord) {
            matchedTrackRecord = rec;
          }
        }
      }
    }

    var isArtistOnlyVerified =
      !hasSyntaxViolation &&
      Boolean(normArtist) &&
      Boolean(TRUSTED_ARTISTS[normArtist]) &&
      !paramAlbum &&
      !paramTrack;

    var isQueryVerified =
      hasAnyQueryFilter &&
      !hasSyntaxViolation &&
      isRegisteredArtistSlug &&
      (anyRecordMatchedAllParams || isArtistOnlyVerified);

    // Helper syncing single-artist print & screen scope (`html[data-dsp-scoped-artist]`)
    // so unrelated artists' notes (like The Stardust Engine's "Horizon Line" remaster note)
    // hide automatically when a reviewer is verifying a different artist!
    function applyArtistScopeAttribute(scopedSlug) {
      if (!document.documentElement) return;
      if (scopedSlug) {
        document.documentElement.setAttribute('data-dsp-scoped-artist', scopedSlug);
      } else {
        document.documentElement.removeAttribute('data-dsp-scoped-artist');
      }
      var stardustNotes = document.querySelectorAll
        ? document.querySelectorAll('[data-stardust-only-note="true"]')
        : [];
      for (var s = 0; s < stardustNotes.length; s++) {
        stardustNotes[s].style.display =
          scopedSlug && scopedSlug !== 'the-stardust-engine' ? 'none' : '';
      }
    }

    // 4A. Explicit "Artist Not Found" / "Recording Not Found" Response for Unknown or Malformed Slugs
    if (hasAnyQueryFilter && !isQueryVerified) {
      applyArtistScopeAttribute('');
      if (artistClaimSection) artistClaimSection.style.display = 'none';
      if (trackAffidavitSection) trackAffidavitSection.style.display = 'none';
      if (unverifiedSection) {
        if (unverifiedTitle) {
          if (Boolean(rawArtistInput) && (!normArtist || !TRUSTED_ARTISTS[normArtist])) {
            unverifiedTitle.textContent =
              'Artist Not Found in Official Engine Room Records Registry — No Claim Asserted';
          } else if (Boolean(rawTrackInput)) {
            unverifiedTitle.textContent =
              'Recording Not Found in Official Engine Room Records Registry — No Claim Asserted';
          } else {
            unverifiedTitle.textContent =
              'Release Not Found in Official Engine Room Records Registry — No Claim Asserted';
          }
        }
        if (unverifiedBody) {
          unverifiedBody.textContent =
            'The requested URL parameter does not match an existing registered artist persona, release, or sound recording in the authoritative Engine Room Records master catalog. ' +
            LEGAL_CLAIMANT_NAME +
            ' / Engine Room Records asserts NO claim of ownership, authorship, or distribution authority over unrecognized or third-party artist identities, releases, or recordings.';
        }
        unverifiedSection.style.display = 'block';
      }
    }

    // 4B. Populate Authoritative Artist / Release Claim Banner + Live DSP Releases Table
    if (isQueryVerified && (normArtist || paramAlbum) && artistClaimSection && artistClaimTitle && artistClaimBody) {
      var authoritativeSource = matchedTrackRecord || matchedAlbumRecord;
      var resolvedArtistSlug =
        normArtist || (authoritativeSource && authoritativeSource.artistSlug) || '';
      var verifiedArtistName =
        TRUSTED_ARTISTS[resolvedArtistSlug] ||
        (authoritativeSource && authoritativeSource.artistName) ||
        '';
      var verifiedAlbumTitle =
        paramAlbum && authoritativeSource ? authoritativeSource.albumTitle : '';
      var verifiedUpc =
        paramAlbum && authoritativeSource ? authoritativeSource.upc : '';

      if (verifiedArtistName) {
        applyArtistScopeAttribute(resolvedArtistSlug);

        artistClaimTitle.textContent = verifiedAlbumTitle
          ? 'Direct Release & Artist Claim Verification: ' + verifiedArtistName + ' — ' + verifiedAlbumTitle
          : 'Direct Artist Profile Claim Verification: ' + verifiedArtistName;

        var claimTargetNodes = [verifiedArtistName];
        if (verifiedAlbumTitle) {
          claimTargetNodes.push(' — ');
          claimTargetNodes.push(createDomNode('em', null, [verifiedAlbumTitle]));
          if (verifiedUpc && verifiedUpc !== 'N/A') {
            claimTargetNodes.push(' (UPC: ');
            claimTargetNodes.push(createDomNode('code', null, [verifiedUpc]));
            claimTargetNodes.push(')');
          }
        }

        clearDomChildren(artistClaimBody);
        artistClaimBody.appendChild(
          createDomNode('strong', null, [
            'Notice to Platform Verification Teams (DistroKid, Apple Music for Artists, Spotify for Artists, Amazon Music for Artists, YouTube Music):'
          ])
        );
        artistClaimBody.appendChild(
          document.createTextNode(
            ' You have been routed to this official Engine Room Records verification ledger via an authenticated domain or claim link for '
          )
        );
        artistClaimBody.appendChild(createDomNode('strong', null, claimTargetNodes));
        artistClaimBody.appendChild(document.createTextNode('. This confirms that '));
        artistClaimBody.appendChild(createDomNode('strong', null, [LEGAL_CLAIMANT_NAME]));
        artistClaimBody.appendChild(document.createTextNode(' ('));
        artistClaimBody.appendChild(createDomNode('code', null, [LEGAL_CLAIMANT_EMAIL]));
        artistClaimBody.appendChild(
          document.createTextNode(
            ') is the sole human creator, songwriter, producer, and 100% legal rights holder authorized to claim, distribute, and administer the official artist profile and catalog for '
          )
        );
        artistClaimBody.appendChild(createDomNode('strong', null, [verifiedArtistName]));
        artistClaimBody.appendChild(document.createTextNode(' via DistroKid across all DSPs.'));

        renderArtistDspReleasesDom(
          artistReleasesBox,
          resolvedArtistSlug,
          verifiedArtistName,
          trustedDspReleases,
          paramAlbum
        );

        artistClaimSection.style.display = 'block';
      }
    }

    // 4C. Populate Authoritative Single-Track Affidavit (with Version & Globally Unique Composite Key)
    if (
      isQueryVerified &&
      paramTrack &&
      matchedTrackRecord &&
      trackAffidavitSection &&
      trackAffidavitTitle &&
      trackAffidavitSubtitle &&
      trackAffidavitDetails
    ) {
      var recArtistName = TRUSTED_ARTISTS[matchedTrackRecord.artistSlug] || matchedTrackRecord.artistName;
      applyArtistScopeAttribute(matchedTrackRecord.artistSlug);

      trackAffidavitTitle.textContent =
        'Verified Recording: "' + matchedTrackRecord.trackTitle + '" — ' + recArtistName;
      trackAffidavitSubtitle.textContent =
        'Album: ' +
        matchedTrackRecord.albumTitle +
        ' • Catalog ID: ' +
        matchedTrackRecord.errId +
        ' • ISRC: ' +
        matchedTrackRecord.isrc;

      var makeDetailLine = function (label, valueNodeOrText, suffixText) {
        var children = [createDomNode('strong', null, [label + ':']), ' ', valueNodeOrText];
        if (suffixText) children.push(suffixText);
        return createDomNode('div', null, children);
      };

      var leftLines = [
        makeDetailLine('ISRC Code', createDomNode('code', null, [matchedTrackRecord.isrc]))
      ];
      if (matchedTrackRecord.trackVersion) {
        leftLines.push(
          makeDetailLine('Recording Version', createDomNode('span', { className: 'badge' }, [matchedTrackRecord.trackVersion]))
        );
      }
      leftLines.push(
        makeDetailLine(
          'Release UPC',
          matchedTrackRecord.upc
            ? createDomNode('code', null, [matchedTrackRecord.upc])
            : 'Web-Only Archive (Non-DSP)'
        )
      );
      leftLines.push(
        makeDetailLine('Catalog ID (Release-Scoped)', createDomNode('code', null, [matchedTrackRecord.errId]))
      );
      leftLines.push(
        makeDetailLine('Composite Entry Key', createDomNode('code', null, [matchedTrackRecord.entryKey]))
      );
      leftLines.push(makeDetailLine('Release Date', matchedTrackRecord.releaseDate));

      var leftCard = createDomNode('div', { className: 'card', style: 'padding: 0.9rem;' }, leftLines);

      var ownerLine = createDomNode('div', null, [
        createDomNode('strong', null, ['Legal Owner:']),
        ' ' + LEGAL_CLAIMANT_NAME + ' (',
        createDomNode('code', null, [LEGAL_CLAIMANT_EMAIL]),
        ')'
      ]);
      var prefixLine = createDomNode('div', null, [
        createDomNode('strong', null, ['US ISRC Agency Prefix:']),
        ' ',
        createDomNode('code', null, [LEGAL_ISRC_PREFIX]),
        ' (Registrant ID ',
        createDomNode('code', null, [LEGAL_ISRC_REGISTRANT_ID]),
        ')'
      ]);

      var rightCard = createDomNode('div', { className: 'card', style: 'padding: 0.9rem;' }, [
        ownerLine,
        prefixLine,
        makeDetailLine('Artist Persona', recArtistName, ' (Fictitious Project)'),
        makeDetailLine('Aggregator', matchedTrackRecord.distributor),
        makeDetailLine('Commercial AI Clearance', matchedTrackRecord.clearance)
      ]);

      clearDomChildren(trackAffidavitDetails);
      trackAffidavitDetails.appendChild(leftCard);
      trackAffidavitDetails.appendChild(rightCard);
      trackAffidavitSection.style.display = 'block';
    }

    // 4D. Table Row Filter (URL Params + Live Search + Commercial DSP Only Toggle)
    function filterByParamsAndSearch(q) {
      var needle = String(q || '').trim().slice(0, 120).toLowerCase();
      var commercialOnly = Boolean(commercialOnlyToggle && commercialOnlyToggle.checked);
      var shown = 0;
      rows.forEach(function (row) {
        if (commercialOnly && row.getAttribute('data-has-upc') !== 'true') {
          row.style.display = 'none';
          return;
        }

        var rArtist = (row.getAttribute('data-artist') || '').toLowerCase();
        var rAlbum = (row.getAttribute('data-album') || '').toLowerCase();
        var rTrack = (row.getAttribute('data-track') || '').toLowerCase();

        if (!needle && hasAnyQueryFilter) {
          if (!isQueryVerified) {
            row.style.display = 'none';
            return;
          }
          var matchArtist = !normArtist || rArtist === normArtist;
          var matchAlbum = !paramAlbum || rAlbum === paramAlbum;
          var matchTrack = trackSlugMatches(rTrack);
          var ok = matchArtist && matchAlbum && matchTrack;
          row.style.display = ok ? '' : 'none';
          if (ok) shown++;
          return;
        }

        if (!needle) {
          row.style.display = '';
          shown++;
          return;
        }
        var text = (row.textContent || '').toLowerCase();
        var attrs = [
          row.getAttribute('data-entry-key') || '',
          rArtist,
          rAlbum,
          rTrack,
          row.getAttribute('data-track-version') || '',
          row.getAttribute('data-isrc') || '',
          row.getAttribute('data-upc') || ''
        ]
          .join(' ')
          .toLowerCase();
        var match = text.indexOf(needle) !== -1 || attrs.indexOf(needle) !== -1;
        row.style.display = match ? '' : 'none';
        if (match) shown++;
      });
      if (visibleCountEl) visibleCountEl.textContent = String(shown);
    }

    if (searchInput && isQueryVerified) {
      var verifiedLabel =
        (matchedTrackRecord && matchedTrackRecord.trackSlug) ||
        (matchedAlbumRecord && paramAlbum && matchedAlbumRecord.albumSlug) ||
        normArtist;
      searchInput.placeholder =
        'Filtered by verified registry slug (' + verifiedLabel + ') — type here to search all tracks...';
    }
    filterByParamsAndSearch('');

    if (searchInput) {
      searchInput.addEventListener('input', function (e) {
        filterByParamsAndSearch(e.target.value);
      });
    }
    if (commercialOnlyToggle) {
      commercialOnlyToggle.addEventListener('change', function () {
        filterByParamsAndSearch(searchInput ? searchInput.value : '');
      });
    }
  }

  // --- 5. INTERACTIVE ISRC & ERR CATALOG ID DECODER (/isrc — ZERO `.innerHTML`) ---
  var decoderInput = document.getElementById('isrc-decoder-input');
  var decoderBtn = document.getElementById('isrc-decoder-btn');
  var decoderResult = document.getElementById('isrc-decoder-result');
  var catalogDataEl = document.getElementById('err-isrc-catalog-data');

  if (decoderInput && decoderResult && catalogDataEl) {
    var catalogList = [];
    try {
      var parsedCatalog = JSON.parse(catalogDataEl.textContent || '[]');
      catalogList = Array.isArray(parsedCatalog) ? parsedCatalog : [];
    } catch (e) {
      catalogList = [];
    }

    var ROSTER_MAP = Object.create(null);
    ROSTER_MAP['001'] = 'The Stardust Engine (Rock Opera / Progressive Synth-Rock)';
    ROSTER_MAP['002'] = 'Fractured Prisms (Industrial / Melodic Post-Hardcore)';
    ROSTER_MAP['003'] = 'The Paper Wall (Alternative / Indie Rock)';
    ROSTER_MAP['004'] = 'Firelight (Acoustic / Heartland Folk-Rock)';
    ROSTER_MAP['005'] = 'The Arctic Symphony Project (Cinematic Symphonic Metal)';
    ROSTER_MAP['006'] = 'Crimson Node (Cyberpunk Synthwave / Darksynth)';
    ROSTER_MAP['007'] = 'Mana Canvas (Runebreaker Fantasy Orchestral / Chiptune)';
    ROSTER_MAP['008'] = 'The Hoshizora Ensemble (1970s Japanese City Pop / Jazz Fusion)';
    Object.freeze(ROSTER_MAP);

    function runDecoder(rawQuery, shouldScroll, scopedAlbumSlug, scopedTrackSlug) {
      var clean = String(rawQuery || '').trim().slice(0, 64).toUpperCase();
      clearDomChildren(decoderResult);
      if (!clean) {
        return;
      }

      var isErrQuery = clean.indexOf('ERR-') === 0;
      var normalizedIsrcCandidate = isErrQuery ? '' : clean.replace(/[^A-Z0-9]/g, '');

      var matches = [];
      for (var i = 0; i < catalogList.length; i++) {
        var item = catalogList[i];
        var itemIsrc = String(item.isrc || '').toUpperCase();
        var itemErr = String(item.err_id || '').toUpperCase();
        if (
          (normalizedIsrcCandidate && itemIsrc === normalizedIsrcCandidate) ||
          itemErr === clean ||
          itemIsrc === clean
        ) {
          matches.push(item);
        }
      }

      // Optional deep-link release scope (`?code=ERR-001-1997-101&album=1997-hard-reset&track=...`):
      // When clicked from a specific album row on `/dsp-verification`, put that exact release first!
      if (scopedAlbumSlug && matches.length > 1) {
        matches.sort(function (a, b) {
          var aHit =
            String(a.albumSlug || '').toLowerCase() === scopedAlbumSlug &&
            (!scopedTrackSlug || String(a.trackSlug || '').toLowerCase() === scopedTrackSlug)
              ? 0
              : 1;
          var bHit =
            String(b.albumSlug || '').toLowerCase() === scopedAlbumSlug &&
            (!scopedTrackSlug || String(b.trackSlug || '').toLowerCase() === scopedTrackSlug)
              ? 0
              : 1;
          return aHit - bHit;
        });
      }

      // If a single recording matched by ERR-ID, pull in any true compilation sibling sharing
      // that EXACT same non-empty ISRC under the ISO 3901 Permanent Single-ISRC Rule.
      if (matches.length === 1) {
        var singleIsrc = String(matches[0].isrc || '').toUpperCase();
        if (singleIsrc && singleIsrc !== 'PENDING') {
          for (var k = 0; k < catalogList.length; k++) {
            var sibling = catalogList[k];
            var sibEntryKey = String(sibling.entryKey || sibling.albumSlug + '/' + sibling.trackSlug);
            var primaryEntryKey = String(matches[0].entryKey || matches[0].albumSlug + '/' + matches[0].trackSlug);
            if (String(sibling.isrc || '').toUpperCase() === singleIsrc && sibEntryKey !== primaryEntryKey) {
              matches.push(sibling);
            }
          }
        }
      }

      // Collect distinct non-empty ISRCs across `matches` so we NEVER conflate distinct
      // songs sharing an era-positional `ERR-ID` (e.g. `ERR-001-1997-101` across *Hard Reset*
      // and *Forger Nation War Chest*) with Single-ISRC compilation siblings!
      var distinctIsrcs = [];
      for (var dIdx = 0; dIdx < matches.length; dIdx++) {
        var mIsrc = String(matches[dIdx].isrc || '').toUpperCase();
        if (mIsrc && mIsrc !== 'PENDING' && distinctIsrcs.indexOf(mIsrc) === -1) {
          distinctIsrcs.push(mIsrc);
        }
      }

      var resolvedIsrc = !isErrQuery
        ? matches.length > 0
          ? String(matches[0].isrc || '').toUpperCase()
          : normalizedIsrcCandidate
        : distinctIsrcs.length === 1
          ? distinctIsrcs[0]
          : scopedAlbumSlug && matches.length > 0
            ? String(matches[0].isrc || '').toUpperCase()
            : '';

      var resolvedErr = isErrQuery
        ? clean
        : matches.length === 1 || distinctIsrcs.length === 1
          ? String(matches[0].err_id || '').toUpperCase()
          : '';

      // 1. Render ISO 3901:2019 12-Character ISRC Anatomy when a single target ISRC is resolved
      if (resolvedIsrc && /^[A-Z]{2}[A-Z0-9]{3}[0-9]{7}$/.test(resolvedIsrc)) {
        var ctry = resolvedIsrc.slice(0, 2);
        var reg = resolvedIsrc.slice(2, 5);
        var yr = resolvedIsrc.slice(5, 7);
        var desig = resolvedIsrc.slice(7, 12);
        var isQtahp = resolvedIsrc.indexOf('QTAHP') === 0;

        var ctryText =
          ctry === 'QT' || ctry === 'QZ' || ctry === 'QM' || ctry === 'US'
            ? 'United States (US ISRC Agency / IFPI ISO 3901 Namespace)'
            : 'International ISRC Agency Country Prefix (' + ctry + ')';

        var regChildren = isQtahp
          ? [
              createDomNode('strong', null, ['2. Registrant (', createDomNode('code', null, [reg]), '): ']),
              createDomNode('strong', null, ['Michael Ragsdale / Engine Room Records']),
              ' (Official US ISRC Agency Registrant #185611 • Direct First-Party Allocation)'
            ]
          : [
              createDomNode('strong', null, ['2. Registrant (', createDomNode('code', null, [reg]), '): ']),
              createDomNode('strong', null, ['Preserved Distributor Block (', createDomNode('code', null, [reg]), ')']),
              ' — Allocated via DistroKid prior to Oct 20, 2026 & permanently retained under the ISO 3901 Single-ISRC Rule'
            ];

        var isrcCard = createDomNode(
          'div',
          { className: 'card card-accent-primary', style: 'margin-bottom: 0.9rem; padding: 1.1rem;' },
          [
            createDomNode(
              'div',
              {
                style:
                  'display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 0.5rem; margin-bottom: 0.75rem;'
              },
              [
                createDomNode('span', { className: 'badge' }, [
                  isQtahp
                    ? '✓ Official First-Party QTAHP ISRC (Registrant #185611)'
                    : '✓ Preserved Legacy Distributor ISRC (Single-ISRC Rule)'
                ]),
                createDomNode(
                  'div',
                  { style: 'font-family: monospace; font-size: 1.35rem; font-weight: 800; letter-spacing: 0.08em;' },
                  [
                    createDomNode('span', { style: 'color: var(--accent-primary);' }, [ctry]),
                    createDomNode('span', { style: 'color: var(--accent-amber);' }, [reg]),
                    createDomNode('span', { style: 'color: var(--accent-emerald);' }, [yr]),
                    createDomNode('span', null, [desig])
                  ]
                )
              ]
            ),
            createDomNode('div', { className: 'grid-2', style: 'font-size: 0.85rem; gap: 0.65rem;' }, [
              createDomNode('div', null, [
                createDomNode('strong', null, ['1. Country (', createDomNode('code', null, [ctry]), '): ']),
                ctryText
              ]),
              createDomNode('div', null, regChildren),
              createDomNode('div', null, [
                createDomNode('strong', null, ['3. Reference Year (', createDomNode('code', null, [yr]), '): ']),
                '20' + yr + ' Real-World Production & Allocation Year'
              ]),
              createDomNode('div', null, [
                createDomNode('strong', null, ['4. Designation (', createDomNode('code', null, [desig]), '): ']),
                'Unique 5-Digit Master Recording Serial (#' + parseInt(desig, 10) + ')'
              ])
            ])
          ]
        );
        decoderResult.appendChild(isrcCard);
      }

      // 2. Render ERR Catalog Number Anatomy via Safe DOM Nodes
      if (resolvedErr && /^ERR-[0-9]{3}-[0-9]{4}-[0-9]{3}$/.test(resolvedErr)) {
        var parts = resolvedErr.split('-');
        var rosterNum = parts[1];
        var eraYr = parts[2];
        var discTrack = parts[3];
        var discNum = discTrack.slice(0, 1);
        var trackNum = discTrack.slice(1);
        var rosterLabel = ROSTER_MAP[rosterNum] || 'Engine Room Records Roster Artist (#' + rosterNum + ')';

        var errCard = createDomNode(
          'div',
          { className: 'card card-accent-emerald', style: 'margin-bottom: 0.9rem; padding: 1.1rem;' },
          [
            createDomNode(
              'div',
              {
                style:
                  'display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 0.5rem; margin-bottom: 0.65rem;'
              },
              [
                createDomNode('span', { className: 'badge' }, ['Release-Scoped Era-Positional Catalog Number']),
                createDomNode(
                  'code',
                  { style: 'font-size: 1.15rem; font-weight: 800; color: var(--accent-emerald);' },
                  [resolvedErr]
                )
              ]
            ),
            createDomNode('div', { className: 'grid-2', style: 'font-size: 0.85rem; gap: 0.65rem;' }, [
              createDomNode('div', null, [
                createDomNode('strong', null, ['Imprint Prefix (', createDomNode('code', null, ['ERR']), '): ']),
                'Real-World ',
                createDomNode('strong', null, ['Engine Room Records']),
                ' (' + LEGAL_CLAIMANT_NAME + ') & In-Universe ',
                createDomNode('em', null, ['Engine Room Records, LLC']),
                " (Holly O'Connell)"
              ]),
              createDomNode('div', null, [
                createDomNode('strong', null, [
                  'Artist Roster (',
                  createDomNode('code', null, ['ERR-' + rosterNum]),
                  '): '
                ]),
                rosterLabel
              ]),
              createDomNode('div', null, [
                createDomNode('strong', null, ['Canonical Era Year (', createDomNode('code', null, [eraYr]), '): ']),
                eraYr + ' Album Narrative / Release Era'
              ]),
              createDomNode('div', null, [
                createDomNode('strong', null, ['Disc & Track (', createDomNode('code', null, [discTrack]), '): ']),
                'Disc ' + discNum + ', Track ' + trackNum
              ])
            ])
          ]
        );
        decoderResult.appendChild(errCard);
      }

      // 3. Render Matched Catalog Recording Card(s) with Accurate Single-ISRC vs. Multi-Release ERR-ID Labeling
      if (matches.length > 0) {
        var headerBannerText =
          matches.length === 1
            ? '✓ Verified in Master Catalog (1 Release Entry)'
            : distinctIsrcs.length <= 1 && distinctIsrcs.length > 0 && !isErrQuery
              ? '✓ Verified in Master Catalog (' +
                matches.length +
                ' Linked Release Entries under Permanent Single-ISRC Rule)'
              : distinctIsrcs.length === 1
                ? '✓ Verified in Master Catalog (' +
                  matches.length +
                  ' Linked Release Entries Sharing ISRC ' +
                  distinctIsrcs[0] +
                  ' under Permanent Single-ISRC Rule)'
                : '✓ Verified Era-Positional ERR-ID Across ' +
                  matches.length +
                  ' Distinct Releases (Each Recording Disambiguated by Unique ISRC & Composite Entry Key)';

        var wrapper = createDomNode('div', null, [
          createDomNode(
            'div',
            {
              style:
                'font-size: 0.82rem; font-weight: 700; color: var(--accent-emerald); text-transform: uppercase; letter-spacing: 0.05em;'
            },
            [headerBannerText]
          )
        ]);

        for (var mIdx = 0; mIdx < matches.length; mIdx++) {
          var m = matches[mIdx];
          var cleanSongSlug = stripDiscTrackPrefix(m.trackSlug || '');
          var compositeKey = String(
            m.entryKey || String(m.artistSlug || '') + '/' + String(m.albumSlug || '') + '/' + String(m.trackSlug || '')
          );
          var listenHref =
            'https://music.raggiesoft.com/' +
            encodeURIComponent(String(m.artistSlug || '')) +
            '/' +
            encodeURIComponent(String(m.albumSlug || '')) +
            '/' +
            encodeURIComponent(cleanSongSlug);
          var affidavitHref =
            '/dsp-verification?artist=' +
            encodeURIComponent(String(m.artistSlug || '')) +
            '&album=' +
            encodeURIComponent(String(m.albumSlug || '')) +
            '&track=' +
            encodeURIComponent(String(m.trackSlug || ''));

          var metaItems = [
            createDomNode('span', null, [
              createDomNode('strong', null, ['ISRC:']),
              ' ',
              createDomNode('code', null, [String(m.isrc || 'Pending')])
            ]),
            createDomNode('span', null, [
              createDomNode('strong', null, ['ERR-ID:']),
              ' ',
              createDomNode('code', null, [String(m.err_id || '')])
            ]),
            createDomNode('span', null, [
              createDomNode('strong', null, ['Entry Key:']),
              ' ',
              createDomNode('code', null, [compositeKey])
            ])
          ];
          if (m.upc) {
            metaItems.push(
              createDomNode('span', null, [
                createDomNode('strong', null, ['UPC:']),
                ' ',
                createDomNode('code', null, [String(m.upc)])
              ])
            );
          }
          metaItems.push(
            createDomNode('span', null, [
              createDomNode('strong', null, ['Real-World Release:']),
              ' ' + String(m.date || '')
            ])
          );
          metaItems.push(
            createDomNode('span', null, [
              createDomNode('strong', null, ['Rights Holder:']),
              ' ' + LEGAL_CLAIMANT_NAME + ' (Engine Room Records)'
            ])
          );

          var matchCard = createDomNode('div', { className: 'card', style: 'padding: 1rem; margin-top: 0.65rem;' }, [
            createDomNode(
              'div',
              {
                style:
                  'display: flex; flex-wrap: wrap; justify-content: space-between; align-items: flex-start; gap: 0.75rem;'
              },
              [
                createDomNode('div', null, [
                  createDomNode('div', { style: 'font-size: 0.78rem; color: var(--text-secondary); margin-bottom: 0.2rem;' }, [
                    createDomNode('strong', null, [String(m.artist || '')]),
                    ' • ',
                    createDomNode('em', null, [String(m.album || '')])
                  ]),
                  createDomNode('h3', { style: 'font-size: 1.15rem; margin: 0 0 0.45rem;' }, [String(m.title || '')]),
                  createDomNode(
                    'div',
                    { style: 'font-size: 0.82rem; color: var(--text-secondary); display: flex; flex-wrap: wrap; gap: 0.75rem;' },
                    metaItems
                  )
                ]),
                createDomNode('div', { className: 'btn-row no-print', style: 'margin: 0;' }, [
                  createDomNode(
                    'a',
                    {
                      href: listenHref,
                      className: 'btn btn-primary',
                      style: 'padding: 0.4rem 0.8rem; font-size: 0.82rem;',
                      target: '_blank',
                      rel: 'noopener noreferrer'
                    },
                    ['🎧 Stream in RaggieSoft Engine Room ↗']
                  ),
                  createDomNode(
                    'a',
                    {
                      href: affidavitHref,
                      className: 'btn',
                      style: 'padding: 0.4rem 0.8rem; font-size: 0.82rem;'
                    },
                    ['📄 View DSP Affidavit →']
                  )
                ])
              ]
            )
          ]);
          wrapper.appendChild(matchCard);
        }
        decoderResult.appendChild(wrapper);
      } else {
        var notFoundCard = createDomNode('div', { className: 'card', style: 'padding: 1rem;' }, [
          createDomNode('strong', null, [
            'No exact catalog match found for ',
            createDomNode('code', null, [clean]),
            ' in the current ' + catalogList.length + '-track ledger. '
          ]),
          createDomNode('span', { style: 'color: var(--text-secondary); font-size: 0.88rem;' }, [
            'If this is a newly minted ',
            createDomNode('code', null, ['QTAHP']),
            ' designation reserved for an upcoming master, its ISO 3901 segment breakdown is shown above. You can also search by title or album on the ',
            createDomNode('a', { href: '/dsp-verification' }, ['DSP Verification Ledger']),
            '.'
          ])
        ]);
        decoderResult.appendChild(notFoundCard);
      }

      if (shouldScroll) {
        var sec = document.getElementById('isrc-decoder-section');
        if (sec && sec.scrollIntoView) {
          sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }
    }

    var urlParams = new URLSearchParams(window.location.search);
    var initialParam = (urlParams.get('code') || urlParams.get('isrc') || urlParams.get('err') || '')
      .trim()
      .slice(0, 64);
    var initialAlbumScope = sanitizeSlugParam(urlParams.get('album'));
    var initialTrackScope = sanitizeSlugParam(urlParams.get('track'));
    if (initialParam) {
      decoderInput.value = initialParam.toUpperCase();
      runDecoder(decoderInput.value, true, initialAlbumScope, initialTrackScope);
    } else {
      runDecoder(decoderInput.value || 'QTAHP2600046', false, '', '');
    }

    decoderInput.addEventListener('input', function (e) {
      runDecoder(e.target.value, false, '', '');
    });

    if (decoderBtn) {
      decoderBtn.addEventListener('click', function () {
        runDecoder(decoderInput.value, false, '', '');
      });
    }

    document.addEventListener('click', function (e) {
      var trigger = e.target && e.target.closest ? e.target.closest('[data-decode-code]') : null;
      if (trigger) {
        e.preventDefault();
        var targetCode = (trigger.getAttribute('data-decode-code') || '').trim().slice(0, 64);
        if (targetCode) {
          decoderInput.value = targetCode;
          try {
            window.history.replaceState(null, '', '/isrc?code=' + encodeURIComponent(targetCode));
          } catch (err) {}
          runDecoder(targetCode, true, '', '');
        }
      }
    });
  }

  // --- 6. JESSICA MILLER CENTER PST TELEMETRY (/jessica-miller-center) ---
  var jmcQuietText = document.getElementById('quiet-hour-text');
  if (jmcQuietText) {
    try {
      var laParts = new Intl.DateTimeFormat('en-US', {
        timeZone: 'America/Los_Angeles',
        hour: 'numeric',
        hour12: false
      }).formatToParts(new Date());
      var laHour = 10;
      for (var hIdx = 0; hIdx < laParts.length; hIdx++) {
        if (laParts[hIdx].type === 'hour') {
          laHour = parseInt(laParts[hIdx].value, 10) % 24;
        }
      }
      var lightingBar = document.getElementById('lighting-progress');
      var noiseBar = document.getElementById('noise-progress');
      var lightPct = 70;
      var noisePct = 30;
      var pfx = 'Next "Quiet Hour" begins at ';
      var mid = '2:00 PM PST';
      var sfx = '.';

      if (laHour >= 20 || laHour < 6) {
        lightPct = 20;
        noisePct = 5;
        pfx = 'Building in ';
        mid = 'Night Mode';
        sfx = '. Badge access required.';
      } else if (laHour >= 6 && laHour < 9) {
        lightPct = 50;
        noisePct = 40;
      } else if (laHour >= 12 && laHour < 14) {
        lightPct = 80;
        noisePct = 55;
        pfx = 'Quiet Hours are suspended until ';
        mid = '2:00 PM PST';
        sfx = '.';
      } else if (laHour >= 17 && laHour < 20) {
        lightPct = 40;
        noisePct = 25;
        pfx = 'Building entering ';
        mid = 'Evening Mode';
        sfx = '.';
      } else if (laHour >= 14 && laHour < 17) {
        pfx = 'Current Status: ';
        mid = 'Quiet Hour (Active)';
        sfx = '';
      }

      if (lightingBar) lightingBar.style.width = lightPct + '%';
      if (noiseBar) noiseBar.style.width = noisePct + '%';
      clearDomChildren(jmcQuietText);
      jmcQuietText.appendChild(document.createTextNode(pfx));
      jmcQuietText.appendChild(createDomNode('strong', null, [mid]));
      if (sfx) jmcQuietText.appendChild(document.createTextNode(sfx));
    } catch (e) {}
  }
})();
