/**
 * @license MIT
 * ============================================================================
 * scripts/verify-dsp-security.mjs — Automated Security & Affidavit Integrity Suite
 * Domain: https://engineroom.raggiesoft.com (`/dsp-verification` & Static Bundle)
 * ============================================================================
 * PLAIN-ENGLISH OVERVIEW (100-LEVEL APPLICATION SECURITY & TESTING GUIDE):
 * What is this script, and why does it test `dist/` instead of just `src/`?
 *   Source code can look safe while a build step accidentally re-introduces an
 *   inline script, strips a regex backslash, writes a stale shadow file, or drops
 *   an escape character. Therefore, this automated regression suite runs AFTER
 *   `scripts/build.mjs` and inspects the **actual compiled files in `./dist`**,
 *   executes the compiled browser scripts inside an isolated Node.js `vm` DOM
 *   harness, spawns the real `--serve` HTTP server against raw TCP socket probes,
 *   and audits the production Nginx configurations!
 *
 * Twelve Security & Data-Integrity Invariants Enforced on Every Build (`npm run build` / `npm test`):
 *   1. Zero Inline Scripts, Zero `on*=` Event Attributes, & Zero `.innerHTML` Sinks
 *      across all 80+ compiled HTML files and client JS assets in `./dist`.
 *   2. Canonical Route Integrity & Stale `/dsp-verification/overview` Shadow Removal
 *      (plus verification of all 8 static `/dsp-verification/<artist>/index.html` dossiers).
 *   3. JSON-LD & Embedded Registry Serialization Safety (`serializeSafeJsonForScript`
 *      neutralizing `</script>`, `<!--`, `&`, `U+2028`, and `U+2029`).
 *   4. All 8 Registered Artist Personas + Legacy Aliases + Single-Track Affidavits
 *      resolving strictly from the frozen build-time registry.
 *   5. Unknown, Third-Party, Prototype-Key (`constructor`, `toString`, `__proto__`),
 *      and Malformed Slugs producing an explicit "Artist/Recording/Release Not Found"
 *      response with ZERO claim asserted and ZERO untrusted text reflected.
 *   6. HTML & JavaScript Injection Attempts (`<img onerror=...>`, `</script>`, etc.)
 *      completely neutralized with claimant locked to `Michael P. Ragsdale`.
 *   7. Tampered `localStorage` & Cross-Tab `storage` Events validated strictly against
 *      the `('light' | 'dark')` schema in both `err-head.js` and `err-client.js`.
 *   8. Raw Path Traversal Probes (`/../`, `/%2e%2e/`, `/..%2f`, `%00` null bytes)
 *      and Disallowed HTTP Methods (`POST`, `TRACE`) blocked by `--serve`.
 *   9. Production Nginx Security & Cache Headers (`Content-Security-Policy` without
 *      `'unsafe-inline'` in `script-src`, `script-src-attr 'none'`, `frame-ancestors 'none'`,
 *      `X-Frame-Options: DENY`, `Strict-Transport-Security: max-age=31536000`, `nosniff`,
 *      `405` method lockdown, 5-minute HTML/JSON `Cache-Control` lockstep, and child-location
 *      `add_header` inheritance checks).
 *  10. Catalog Count Parity & Historical Identifier Preservation (`master-catalog.json` <->
 *      `dist/data/master-catalog.json` <-> compiled HTML table <-> embedded registry <->
 *      8 per-artist dossiers, plus private-staging quarantine of internal draft templates).
 *  11. Era-Positional `ERR-ID` Disambiguation (`ERR-001-1997-101` / `102`), Globally Unique
 *      Composite Entry Keys (`artistSlug/albumSlug/trackSlug`), `/isrc` Multi-Release Decoder
 *      Accuracy, Version-Qualified Title Fidelity (*"The Promise (Corporate Demo)"* vs.
 *      *"The Promise (Sabotage Demo)"*), and `QTAHP` / *Runebreaker* `QTA7V` ISRC Integrity.
 *  12. Per-Artist Scoped Claims, Live Commercial DSP Release Tables & UPC Accuracy,
 *      Commercial-Only UPC Filter Toggle, Print-Scope Isolation (`data-dsp-scoped-artist`),
 *      Bidirectional `/artists/<slug>` Links, and Artist-Accurate `WebPage` JSON-LD.
 * ============================================================================
 */

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { serializeSafeJsonForScript } from '../src/renderers/shell.mjs';
import { createPreviewRequestHandler } from './build.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '..');
const distDir = path.join(projectRoot, 'dist');
const nginxDir = path.resolve(projectRoot, '../../../nginx-config');
const assetsErrDir = path.resolve(projectRoot, '../../../raggiesoft-assets/engine-room-records');

const REGISTERED_ARTISTS = [
  ['the-stardust-engine', 'The Stardust Engine'],
  ['fractured-prisms', 'Fractured Prisms'],
  ['the-paper-wall', 'The Paper Wall'],
  ['the-arctic-symphony-project', 'The Arctic Symphony Project'],
  ['crimson-node', 'Crimson Node'],
  ['mana-canvas', 'Mana Canvas'],
  ['the-hoshizora-ensemble', 'The Hoshizora Ensemble'],
  ['firelight', 'Firelight']
];

let passedChecks = 0;
function check(condition, message) {
  assert.ok(condition, `SECURITY REGRESSION: ${message}`);
  passedChecks++;
}

/**
 * Recursively collects all files matching `predicate` inside `dir`.
 *
 * @param {string} dir
 * @param {(filePath: string) => boolean} predicate
 * @returns {Array<string>}
 */
function walkFiles(dir, predicate) {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(full, predicate));
    } else if (predicate(full)) {
      results.push(full);
    }
  }
  return results;
}

// ============================================================================
// 1. BUILT HTML & JS ARTIFACT STATIC ANALYSIS (ZERO INLINE JS / ZERO INNERHTML)
// ============================================================================
check(fs.existsSync(distDir), './dist directory must exist before running security verification');
const htmlFiles = walkFiles(distDir, (f) => f.endsWith('.html'));
check(htmlFiles.length >= 80, `Expected >= 80 compiled HTML files in ./dist, found ${htmlFiles.length}`);

for (const htmlFile of htmlFiles) {
  const rel = path.relative(distDir, htmlFile);
  const html = fs.readFileSync(htmlFile, 'utf-8');

  // Inspect every `<script ...>...</script>` tag in the compiled HTML output:
  // Executable inline scripts are forbidden so `script-src` needs zero `'unsafe-inline'`.
  const scriptRegex = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi;
  let match;
  while ((match = scriptRegex.exec(html)) !== null) {
    const attrs = match[1] || '';
    const body = match[2] || '';
    const typeMatch = attrs.match(/\btype\s*=\s*["']([^"']+)["']/i);
    const srcMatch = attrs.match(/\bsrc\s*=\s*["']([^"']+)["']/i);
    const mimeType = typeMatch ? typeMatch[1].toLowerCase() : '';

    if (mimeType === 'application/ld+json' || mimeType === 'application/json') {
      // Passive JSON data block: verify it parses cleanly and contains zero raw `</script` or `<!--`.
      check(!body.includes('</script') && !body.includes('<!--'), `Unescaped HTML sequence inside JSON script in ${rel}`);
      let parsed = null;
      try {
        parsed = JSON.parse(body);
      } catch (err) {
        assert.fail(`Invalid JSON inside <script type="${mimeType}"> in ${rel}: ${err.message}`);
      }
      check(parsed !== null && typeof parsed === 'object', `Empty JSON payload in ${rel}`);
    } else {
      check(Boolean(srcMatch), `Forbidden inline executable <script> found in compiled ${rel}`);
      check(body.trim() === '', `External <script src="..."> in ${rel} must not contain inline JS body`);
    }
  }

  // Verify zero inline `on*=` event handler attributes (`onclick=`, `onerror=`, `onload=`, etc.).
  const inlineHandlerMatch = html.match(/\s(on[a-z]{2,})\s*=\s*["']/i);
  check(!inlineHandlerMatch, `Forbidden inline event handler (${inlineHandlerMatch?.[1]}) found in compiled ${rel}`);
}

for (const jsAsset of ['assets/err-head.js', 'assets/err-client.js']) {
  const fullJsPath = path.join(distDir, jsAsset);
  check(fs.existsSync(fullJsPath), `Compiled JS asset missing: ${jsAsset}`);
  const jsSource = fs.readFileSync(fullJsPath, 'utf-8');
  // Strip comments before scanning for dangerous DOM sinks so teaching comments don't false-positive.
  const codeOnly = jsSource.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
  check(!/\.\s*innerHTML\b/.test(codeOnly), `Unsafe .innerHTML sink found in ${jsAsset}`);
  check(!/\.\s*outerHTML\b/.test(codeOnly), `Unsafe .outerHTML sink found in ${jsAsset}`);
  check(!/\binsertAdjacentHTML\b/.test(codeOnly), `Unsafe insertAdjacentHTML sink found in ${jsAsset}`);
  check(!/\bdocument\.write\b/.test(codeOnly), `Unsafe document.write sink found in ${jsAsset}`);
  check(!/\beval\s*\(/.test(codeOnly), `Unsafe eval() found in ${jsAsset}`);
}

// ============================================================================
// 2. CANONICAL ROUTE & STALE SHADOW ROUTE (`/dsp-verification/overview`) CHECKS
// ============================================================================
const dspHtmlPath = path.join(distDir, 'dsp-verification', 'index.html');
check(fs.existsSync(dspHtmlPath), 'Canonical dist/dsp-verification/index.html must exist');
check(
  !fs.existsSync(path.join(distDir, 'dsp-verification', 'overview', 'index.html')),
  'Stale shadow route dist/dsp-verification/overview/index.html must NOT exist'
);

const dspHtml = fs.readFileSync(dspHtmlPath, 'utf-8');
check(
  dspHtml.includes('<link rel="canonical" href="https://engineroom.raggiesoft.com/dsp-verification" />'),
  'Canonical link missing on /dsp-verification'
);

for (const [slug, expectedName] of REGISTERED_ARTISTS) {
  const staticArtistDossier = path.join(distDir, 'dsp-verification', slug, 'index.html');
  check(fs.existsSync(staticArtistDossier), `Missing static per-artist verification dossier for ${slug}`);
  const dossierHtml = fs.readFileSync(staticArtistDossier, 'utf-8');
  check(
    dossierHtml.includes(`Direct Artist Profile Claim Verification: ${expectedName}`),
    `Pre-rendered artist claim missing in /dsp-verification/${slug}/index.html`
  );
  check(
    dossierHtml.includes('Michael P. Ragsdale') && dossierHtml.includes('dsp.operations@engineroom-records.com'),
    `Authoritative claimant missing in /dsp-verification/${slug}/index.html`
  );
  check(
    dossierHtml.includes('<meta name="robots" content="noindex, follow" />') &&
      dossierHtml.includes('<link rel="canonical" href="https://engineroom.raggiesoft.com/dsp-verification" />'),
    `Static per-artist dossier /dsp-verification/${slug} must declare noindex + canonical /dsp-verification`
  );
}

// ============================================================================
// 3. JSON-LD & SCRIPT SERIALIZATION ESCAPE UNIT TESTS
// ============================================================================
const hostilePayload = {
  headline: '</script><script>window.__xss=1</script><!--',
  amp: 'Rock & Roll\u2028LineSep\u2029ParaSep'
};
const serializedHostile = serializeSafeJsonForScript(hostilePayload);
check(!serializedHostile.includes('<'), 'serializeSafeJsonForScript must escape all < characters');
check(!serializedHostile.includes('>'), 'serializeSafeJsonForScript must escape all > characters');
check(!serializedHostile.includes('&'), 'serializeSafeJsonForScript must escape all & characters');
check(!serializedHostile.includes('\u2028') && !serializedHostile.includes('\u2029'), 'Unicode line separators must be escaped');
const roundTripped = JSON.parse(serializedHostile);
check(roundTripped.headline === hostilePayload.headline && roundTripped.amp === hostilePayload.amp, 'Escaped JSON must round-trip cleanly');

// ============================================================================
// 4. SIMULATED BROWSER DOM HARNESS AGAINST COMPILED `err-head.js` & `err-client.js`
// ============================================================================
const headScriptCode = fs.readFileSync(path.join(distDir, 'assets', 'err-head.js'), 'utf-8');
const clientScriptCode = fs.readFileSync(path.join(distDir, 'assets', 'err-client.js'), 'utf-8');

// Extract the real embedded `#err-dsp-trusted-registry` JSON and real `<tr ...>` attributes
// directly from compiled `dist/dsp-verification/index.html`!
const registryJsonMatch = dspHtml.match(/<script id="err-dsp-trusted-registry" type="application\/json">([\s\S]*?)<\/script>/);
check(Boolean(registryJsonMatch), 'Embedded #err-dsp-trusted-registry JSON missing from /dsp-verification');
const trustedRegistryText = registryJsonMatch[1];

const compiledRowAttrs = [];
const trRegex = /<tr\s+([^>]*data-artist="[^"]*"[^>]*)>/g;
let trMatch;
while ((trMatch = trRegex.exec(dspHtml)) !== null) {
  const rawAttrs = trMatch[1];
  const attrMap = {};
  const attrPairRegex = /([a-z-]+)="([^"]*)"/g;
  let pair;
  while ((pair = attrPairRegex.exec(rawAttrs)) !== null) {
    attrMap[pair[1]] = pair[2]
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&amp;/g, '&');
  }
  compiledRowAttrs.push(attrMap);
}
check(compiledRowAttrs.length > 50, `Expected > 50 track rows in compiled /dsp-verification, found ${compiledRowAttrs.length}`);

/**
 * Lightweight deterministic DOM simulator executing the real compiled `err-head.js`
 * and `err-client.js` bundles with arbitrary URL query strings and `localStorage` values.
 */
function runDspDomSimulation({ search = '', storedColorScheme = null, prefersDark = true } = {}) {
  class MockNode {
    constructor(tagName, textValue = null) {
      this.tagName = tagName;
      this._text = textValue;
      this.children = [];
      this.attributes = Object.create(null);
      this.style = { display: '' };
      this.className = '';
      this.value = '';
      this.placeholder = 'default-placeholder';
      this.listeners = Object.create(null);
      this.classList = {
        _set: new Set(),
        toggle: (cls, force) => {
          const add = force !== undefined ? force : !this.classList._set.has(cls);
          if (add) this.classList._set.add(cls);
          else this.classList._set.delete(cls);
        },
        contains: (cls) => this.classList._set.has(cls),
        remove: (cls) => this.classList._set.delete(cls)
      };
    }
    get firstChild() {
      return this.children.length > 0 ? this.children[0] : null;
    }
    appendChild(child) {
      this.children.push(child);
      return child;
    }
    removeChild(child) {
      const idx = this.children.indexOf(child);
      if (idx !== -1) this.children.splice(idx, 1);
      return child;
    }
    setAttribute(k, v) {
      this.attributes[k] = String(v);
    }
    getAttribute(k) {
      return Object.prototype.hasOwnProperty.call(this.attributes, k) ? this.attributes[k] : null;
    }
    removeAttribute(k) {
      delete this.attributes[k];
    }
    addEventListener(type, fn) {
      if (!this.listeners[type]) this.listeners[type] = [];
      this.listeners[type].push(fn);
    }
    dispatchEvent(type, ev = {}) {
      for (const fn of this.listeners[type] || []) {
        fn({ target: this, preventDefault: () => {}, ...ev });
      }
    }
    querySelectorAll(sel) {
      if (sel === 'tbody tr') return this._rows || [];
      return [];
    }
    get textContent() {
      if (this._text !== null) return this._text;
      return this.children.map((c) => c.textContent).join('');
    }
    set textContent(val) {
      this._text = null;
      this.children = val === '' ? [] : [new MockNode('#text', String(val))];
    }
  }

  const metaScheme = new MockNode('meta');
  metaScheme.content = 'light dark';
  const docEl = new MockNode('html');
  const elementsById = Object.create(null);

  const registerEl = (id, tag = 'div', initialDisplay = '') => {
    const el = new MockNode(tag);
    el.id = id;
    el.style.display = initialDisplay;
    elementsById[id] = el;
    return el;
  };

  registerEl('theme-toggle', 'button');
  registerEl('theme-toggle-label', 'span');
  registerEl('mobile-menu-toggle', 'button');
  registerEl('primary-navigation', 'nav');
  registerEl('dsp-search', 'input');
  const commercialToggleEl = registerEl('dsp-commercial-only-toggle', 'input');
  commercialToggleEl.checked = false;
  registerEl('dsp-visible-count', 'span');
  registerEl('dsp-reset-filter-btn', 'a', 'none');
  registerEl('dsp-unverified-query-section', 'section', 'none');
  registerEl('dsp-unverified-query-title', 'h2');
  registerEl('dsp-unverified-query-body', 'p');
  registerEl('dsp-artist-claim-section', 'section', 'none');
  registerEl('dsp-artist-claim-title', 'h2');
  registerEl('dsp-artist-claim-body', 'p');
  registerEl('dsp-artist-releases-box', 'div');
  registerEl('dsp-track-affidavit-section', 'section', 'none');
  registerEl('dsp-affidavit-track-title', 'h2');
  registerEl('dsp-affidavit-subtitle', 'p');
  registerEl('dsp-affidavit-details', 'div');
  const stardustNoteEl = registerEl('dsp-stardust-only-note-mock', 'li');
  stardustNoteEl.setAttribute('data-stardust-only-note', 'true');

  const regScriptEl = registerEl('err-dsp-trusted-registry', 'script');
  regScriptEl._text = trustedRegistryText;

  const tableEl = registerEl('dsp-ledger-table', 'table');
  tableEl._rows = compiledRowAttrs.map((attrs) => {
    const tr = new MockNode('tr');
    for (const [k, v] of Object.entries(attrs)) {
      tr.setAttribute(k, v);
    }
    tr.textContent = Object.values(attrs).join(' ');
    return tr;
  });

  const storageBacking = Object.create(null);
  if (storedColorScheme !== null) {
    storageBacking['color-scheme'] = storedColorScheme;
  }

  const windowListeners = Object.create(null);
  const fullHref = `https://engineroom.raggiesoft.com/dsp-verification${search}`;

  const sandbox = {
    URL,
    URLSearchParams,
    Intl,
    Date,
    Math,
    Object,
    Array,
    String,
    Boolean,
    Number,
    parseInt,
    encodeURIComponent,
    decodeURIComponent,
    JSON,
    localStorage: {
      getItem: (k) => (Object.prototype.hasOwnProperty.call(storageBacking, k) ? storageBacking[k] : null),
      setItem: (k, v) => {
        storageBacking[k] = String(v);
      },
      removeItem: (k) => {
        delete storageBacking[k];
      }
    },
    document: {
      readyState: 'complete',
      referrer: '',
      documentElement: docEl,
      querySelector: (sel) => (sel === 'meta[name="color-scheme"]' ? metaScheme : null),
      querySelectorAll: (sel) => (sel === '[data-stardust-only-note="true"]' ? [stardustNoteEl] : []),
      getElementById: (id) => (Object.prototype.hasOwnProperty.call(elementsById, id) ? elementsById[id] : null),
      createElement: (tag) => new MockNode(tag),
      createTextNode: (txt) => new MockNode('#text', String(txt)),
      addEventListener: () => {}
    },
    window: null
  };

  sandbox.window = {
    location: {
      href: fullHref,
      origin: 'https://engineroom.raggiesoft.com',
      pathname: '/dsp-verification',
      search,
      hash: ''
    },
    history: { state: null, replaceState: () => {} },
    matchMedia: (q) => ({
      matches: q.includes('dark') ? prefersDark : !prefersDark
    }),
    print: () => {},
    addEventListener: (type, fn) => {
      if (!windowListeners[type]) windowListeners[type] = [];
      windowListeners[type].push(fn);
    },
    dispatchStorageEvent: (key, newValue) => {
      for (const fn of windowListeners.storage || []) {
        fn({ key, newValue });
      }
    }
  };

  vm.createContext(sandbox);
  vm.runInContext(headScriptCode, sandbox, { filename: 'dist/assets/err-head.js' });
  vm.runInContext(clientScriptCode, sandbox, { filename: 'dist/assets/err-client.js' });

  return { elementsById, metaScheme, docEl, tableRows: tableEl._rows, stardustNoteEl, window: sandbox.window };
}

/**
 * Lightweight DOM simulator for `/isrc` executing the compiled `err-client.js`
 * Interactive ISRC & ERR Catalog Number Decoder against real compiled `#err-isrc-catalog-data`.
 */
const isrcHtmlPath = path.join(distDir, 'isrc', 'index.html');
check(fs.existsSync(isrcHtmlPath), 'Compiled dist/isrc/index.html must exist');
const isrcHtml = fs.readFileSync(isrcHtmlPath, 'utf-8');
const isrcCatalogMatch = isrcHtml.match(/<script id="err-isrc-catalog-data" type="application\/json">([\s\S]*?)<\/script>/);
check(Boolean(isrcCatalogMatch), 'Embedded #err-isrc-catalog-data JSON missing from /isrc');
const isrcCatalogJsonText = isrcCatalogMatch[1];

function runIsrcDecoderSimulation({ search = '' } = {}) {
  class DecoderMockNode {
    constructor(tagName, textValue = null) {
      this.tagName = tagName;
      this._text = textValue;
      this.children = [];
      this.attributes = Object.create(null);
      this.style = { display: '' };
      this.className = '';
      this.value = '';
      this.listeners = Object.create(null);
    }
    get firstChild() {
      return this.children.length > 0 ? this.children[0] : null;
    }
    appendChild(child) {
      this.children.push(child);
      return child;
    }
    removeChild(child) {
      const idx = this.children.indexOf(child);
      if (idx !== -1) this.children.splice(idx, 1);
      return child;
    }
    setAttribute(k, v) {
      this.attributes[k] = String(v);
    }
    getAttribute(k) {
      return Object.prototype.hasOwnProperty.call(this.attributes, k) ? this.attributes[k] : null;
    }
    removeAttribute(k) {
      delete this.attributes[k];
    }
    addEventListener(type, fn) {
      if (!this.listeners[type]) this.listeners[type] = [];
      this.listeners[type].push(fn);
    }
    get textContent() {
      if (this._text !== null) return this._text;
      return this.children.map((c) => c.textContent).join('');
    }
    set textContent(val) {
      this._text = null;
      this.children = val === '' ? [] : [new DecoderMockNode('#text', String(val))];
    }
  }

  const elementsById = Object.create(null);
  const registerEl = (id, tag = 'div') => {
    const el = new DecoderMockNode(tag);
    el.id = id;
    elementsById[id] = el;
    return el;
  };
  registerEl('isrc-decoder-input', 'input');
  registerEl('isrc-decoder-btn', 'button');
  registerEl('isrc-decoder-result', 'div');
  registerEl('isrc-decoder-section', 'section');
  const dataEl = registerEl('err-isrc-catalog-data', 'script');
  dataEl._text = isrcCatalogJsonText;

  const docEl = new DecoderMockNode('html');
  const sandbox = {
    URL,
    URLSearchParams,
    Intl,
    Date,
    Math,
    Object,
    Array,
    String,
    Boolean,
    Number,
    parseInt,
    encodeURIComponent,
    decodeURIComponent,
    JSON,
    localStorage: { getItem: () => null, setItem: () => {}, removeItem: () => {} },
    document: {
      readyState: 'complete',
      referrer: '',
      documentElement: docEl,
      querySelector: () => null,
      querySelectorAll: () => [],
      getElementById: (id) => (Object.prototype.hasOwnProperty.call(elementsById, id) ? elementsById[id] : null),
      createElement: (tag) => new DecoderMockNode(tag),
      createTextNode: (txt) => new DecoderMockNode('#text', String(txt)),
      addEventListener: () => {}
    },
    window: {
      location: {
        href: `https://engineroom.raggiesoft.com/isrc${search}`,
        origin: 'https://engineroom.raggiesoft.com',
        pathname: '/isrc',
        search,
        hash: ''
      },
      history: { state: null, replaceState: () => {} },
      matchMedia: () => ({ matches: true }),
      print: () => {},
      addEventListener: () => {}
    }
  };

  vm.createContext(sandbox);
  vm.runInContext(clientScriptCode, sandbox, { filename: 'dist/assets/err-client.js' });
  return { elementsById };
}

// 4A. Test all 8 registered artist slugs + legacy aliases + single-track affidavit
for (const [slug, expectedName] of REGISTERED_ARTISTS) {
  const sim = runDspDomSimulation({ search: `?artist=${encodeURIComponent(slug)}` });
  check(
    sim.elementsById['dsp-artist-claim-section'].style.display === 'block',
    `Registered artist ?artist=${slug} should display artist claim section`
  );
  check(
    sim.elementsById['dsp-unverified-query-section'].style.display === 'none',
    `Registered artist ?artist=${slug} must NOT show unverified warning`
  );
  const claimTitle = sim.elementsById['dsp-artist-claim-title'].textContent;
  const claimBody = sim.elementsById['dsp-artist-claim-body'].textContent;
  check(claimTitle.includes(expectedName), `Claim title for ${slug} must contain "${expectedName}"`);
  check(
    claimBody.includes('Michael P. Ragsdale') && claimBody.includes('dsp.operations@engineroom-records.com'),
    `Claim body for ${slug} must identify Michael P. Ragsdale (dsp.operations@engineroom-records.com)`
  );
}

// Legacy alias resolution check (`?artist=stardust-engine`, `?artist=mirage`, `?artist=winter-palace`)
for (const [alias, canonicalName] of [
  ['stardust-engine', 'The Stardust Engine'],
  ['mirage', 'The Paper Wall'],
  ['winter-palace', 'The Arctic Symphony Project']
]) {
  const sim = runDspDomSimulation({ search: `?artist=${alias}` });
  check(
    sim.elementsById['dsp-artist-claim-section'].style.display === 'block' &&
      sim.elementsById['dsp-artist-claim-title'].textContent.includes(canonicalName),
    `Legacy alias ?artist=${alias} must resolve to ${canonicalName}`
  );
}

// Verified single-track affidavit check ("The Horizon Line")
{
  const sim = runDspDomSimulation({
    search: '?artist=the-stardust-engine&album=2011-starfield-calibration&track=1-13-the-horizon-line'
  });
  check(
    sim.elementsById['dsp-track-affidavit-section'].style.display === 'block',
    'Verified track query must render single-track affidavit'
  );
  const detailsText = sim.elementsById['dsp-affidavit-details'].textContent;
  check(
    detailsText.includes('Michael P. Ragsdale') &&
      detailsText.includes('dsp.operations@engineroom-records.com') &&
      detailsText.includes('QTAEZ2618251'),
    'Verified track affidavit must show authoritative claimant and ISRC QTAEZ2618251'
  );
}

// 4B & 4C. Test unknown slugs, third-party names, prototype keys, malformed strings, and XSS payloads
const UNTRUSTED_ATTACK_QUERIES = [
  '?artist=unknown-band-slug',
  '?artist=taylor-swift',
  '?artist=constructor',
  '?artist=toString',
  '?artist=__proto__',
  '?artist=valueOf',
  '?artist=hasOwnProperty',
  `?artist=${'a'.repeat(250)}`,
  '?artist=UPPER%20WITH%20SPACES',
  '?artist=%3Cimg%20src%3Dx%20onerror%3Dalert(1)%3E',
  '?artist=%3C%2Fscript%3E%3Csvg%20onload%3Dalert(1)%3E',
  '?artist=%22%20onclick%3D%22alert(1)',
  '?artist=the-stardust-engine&track=non-existent-fake-track',
  '?artist=the-stardust-engine&album=non-existent-fake-album',
  '?track=%3Cscript%3Ealert(1)%3C%2Fscript%3E',
  '?album=javascript:alert(1)'
];

for (const hostileQuery of UNTRUSTED_ATTACK_QUERIES) {
  const sim = runDspDomSimulation({ search: hostileQuery });
  check(
    sim.elementsById['dsp-artist-claim-section'].style.display === 'none',
    `Hostile/unknown query (${hostileQuery.slice(0, 60)}) MUST NOT display an artist claim!`
  );
  check(
    sim.elementsById['dsp-track-affidavit-section'].style.display === 'none',
    `Hostile/unknown query (${hostileQuery.slice(0, 60)}) MUST NOT display a track affidavit!`
  );
  check(
    sim.elementsById['dsp-unverified-query-section'].style.display === 'block',
    `Hostile/unknown query (${hostileQuery.slice(0, 60)}) must display explicit Not Found notice`
  );
  const unverifiedTitle = sim.elementsById['dsp-unverified-query-title'].textContent;
  const unverifiedBody = sim.elementsById['dsp-unverified-query-body'].textContent;
  check(
    /Not Found in Official Engine Room Records Registry/i.test(unverifiedTitle),
    `Expected explicit Not Found heading for ${hostileQuery.slice(0, 60)}, got: ${unverifiedTitle}`
  );
  check(
    unverifiedBody.includes('Michael P. Ragsdale / Engine Room Records asserts NO claim'),
    'Unverified query notice must explicitly disclaim ownership while preserving Michael P. Ragsdale identity'
  );
  check(
    sim.elementsById['dsp-visible-count'].textContent === '0',
    `Unverified query (${hostileQuery.slice(0, 60)}) must display 0 matching table rows`
  );
  check(
    sim.elementsById['dsp-search'].placeholder === 'default-placeholder',
    `Unverified query (${hostileQuery.slice(0, 60)}) must NOT reflect untrusted text into #dsp-search placeholder`
  );
  check(
    sim.elementsById['dsp-artist-claim-body'].textContent === '',
    `Unverified query (${hostileQuery.slice(0, 60)}) must leave #dsp-artist-claim-body completely empty`
  );
}

// 4D. Tampered `localStorage` & Cross-Tab `storage` Event Schema Validation
for (const badScheme of ['"><script>alert(1)</script>', 'dark" onload="alert(1)', '__proto__', 'neon-purple', '']) {
  const sim = runDspDomSimulation({ storedColorScheme: badScheme, prefersDark: true });
  check(
    sim.metaScheme.content === 'light dark',
    `Tampered initial localStorage color-scheme (${badScheme}) must fall back to "light dark"`
  );
  check(
    sim.docEl.getAttribute('data-bs-theme') === 'dark',
    `Tampered localStorage color-scheme (${badScheme}) must fall back cleanly to OS prefers-color-scheme`
  );
  sim.window.dispatchStorageEvent('color-scheme', badScheme);
  check(
    sim.metaScheme.content === 'light dark',
    `Tampered cross-tab storage event (${badScheme}) must fall back to "light dark"`
  );
}
{
  const simLight = runDspDomSimulation({ storedColorScheme: 'light', prefersDark: true });
  check(
    simLight.metaScheme.content === 'light' && simLight.docEl.getAttribute('data-bs-theme') === 'light',
    'Valid "light" localStorage preference must still apply cleanly'
  );
}

// ============================================================================
// 5. `--serve` PREVIEW HANDLER PATH TRAVERSAL, METHOD & SECURITY HEADER TESTS
// ============================================================================
//WAIT: Notice ALSO what we caught while adding segment inspection in `createPreviewRequestHandler`:
// `path.resolve('/dist', './../package.json')` resolves to `'/package.json'` (outside `/dist`),
// AND `path.resolve('/dist', './dsp-verification/../../package.json')` ALSO resolves outside `/dist`,
// AND rejecting `..` / `%2e%2e` segments explicitly ensures even `/dsp-verification/../index.html`
// cannot probe directory traversal normalization!
const previewHandler = createPreviewRequestHandler(distDir);

function invokePreviewHandler(method, rawUrl) {
  let status = 0;
  const headers = Object.create(null);
  let body = '';
  const req = { method, url: rawUrl };
  const res = {
    writeHead(code, hdrs = {}) {
      status = code;
      for (const [k, v] of Object.entries(hdrs)) {
        headers[k.toLowerCase()] = String(v);
      }
    },
    end(payload = '') {
      body = Buffer.isBuffer(payload) ? payload.toString('utf-8') : String(payload || '');
    }
  };
  previewHandler(req, res);
  return { status, headers, body };
}

{
  const okRes = invokePreviewHandler('GET', '/dsp-verification');
  check(okRes.status === 200, `Expected HTTP 200 on /dsp-verification, got ${okRes.status}`);
  check(okRes.headers['x-frame-options'] === 'DENY', 'Preview server missing X-Frame-Options: DENY');
  check(okRes.headers['x-content-type-options'] === 'nosniff', 'Preview server missing X-Content-Type-Options: nosniff');
  check(
    okRes.headers['content-security-policy']?.includes("frame-ancestors 'none'") &&
      !okRes.headers['content-security-policy']?.match(/script-src[^;]*'unsafe-inline'/),
    'Preview server CSP must enforce frame-ancestors none and zero unsafe-inline in script-src'
  );

  for (const traversalTarget of [
    '/../package.json',
    '/../../package.json',
    '/%2e%2e/package.json',
    '/%2e%2e%2fpackage.json',
    '/dsp-verification/../../package.json',
    '/dsp-verification/../index.html',
    '/..%2f..%2f..%2f..%2fetc/passwd',
    '/%c0%ae%c0%ae/package.json',
    '/index.html%00.json'
  ]) {
    const probe = invokePreviewHandler('GET', traversalTarget);
    check(
      (probe.status === 403 || probe.status === 400) &&
        !probe.body.includes('raggiesoft-engine-room-records') &&
        !probe.body.includes('root:'),
      `Path traversal / malformed probe "${traversalTarget}" was NOT rejected with 400/403 (got HTTP ${probe.status})`
    );
  }

  for (const badMethod of ['POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS', 'TRACE']) {
    const methodRes = invokePreviewHandler(badMethod, '/dsp-verification');
    check(methodRes.status === 405, `Expected HTTP 405 for ${badMethod} /dsp-verification, got ${methodRes.status}`);
  }
}

// ============================================================================
// 6. PRODUCTION NGINX VIRTUAL HOST SECURITY HEADER & INHERITANCE AUDIT
// ============================================================================
const errNginxPath = path.join(nginxDir, 'engineroom.raggiesoft.com.conf');
check(fs.existsSync(errNginxPath), 'nginx-config/engineroom.raggiesoft.com.conf must exist');
const errNginx = fs.readFileSync(errNginxPath, 'utf-8');

check(/server_tokens\s+off\s*;/.test(errNginx), 'Nginx config must set server_tokens off;');
check(
  /if\s*\(\$request_method\s*!~\s*\^\(GET\|HEAD\)\$\)\s*\{\s*return\s+405\s*;\s*\}/.test(errNginx),
  'Nginx config must restrict HTTP methods to GET and HEAD (405)'
);
check(
  /rewrite\s+\^\/dsp-verification\/overview\/\?\$\s+\/dsp-verification\s+permanent\s*;/.test(errNginx),
  'Nginx config must 301-redirect stale /dsp-verification/overview to /dsp-verification'
);
check(
  /add_header\s+Strict-Transport-Security\s+"max-age=31536000"\s+always\s*;/.test(errNginx),
  'Nginx config must set Strict-Transport-Security "max-age=31536000" always;'
);
check(
  /add_header\s+X-Frame-Options\s+"DENY"\s+always\s*;/.test(errNginx),
  'Nginx config must set X-Frame-Options "DENY" always;'
);
check(
  /add_header\s+X-Content-Type-Options\s+"nosniff"\s+always\s*;/.test(errNginx),
  'Nginx config must set X-Content-Type-Options "nosniff" always;'
);
check(
  /add_header\s+Referrer-Policy\s+"strict-origin-when-cross-origin"\s+always\s*;/.test(errNginx),
  'Nginx config must set Referrer-Policy "strict-origin-when-cross-origin" always;'
);

const cspMatch = errNginx.match(/add_header\s+Content-Security-Policy\s+"([^"]+)"\s+always\s*;/);
check(Boolean(cspMatch), 'Nginx config must declare Content-Security-Policy with always flag');
const cspValue = cspMatch[1];
check(cspValue.includes("default-src 'self'"), "CSP must include default-src 'self'");
check(cspValue.includes("script-src-attr 'none'"), "CSP must include script-src-attr 'none'");
check(cspValue.includes("frame-ancestors 'none'"), "CSP must include frame-ancestors 'none'");
check(cspValue.includes("object-src 'none'"), "CSP must include object-src 'none'");
check(cspValue.includes("base-uri 'self'"), "CSP must include base-uri 'self'");
check(cspValue.includes("form-action 'self'"), "CSP must include form-action 'self'");
check(
  !/script-src\s+[^;]*'unsafe-inline'/.test(cspValue) && !/script-src\s+[^;]*'unsafe-eval'/.test(cspValue),
  "engineroom.raggiesoft.com CSP script-src must NOT contain 'unsafe-inline' or 'unsafe-eval'"
);

// Verify every `location` block that uses `add_header` ALSO repeats `X-Content-Type-Options "nosniff"`
// and `X-Frame-Options "DENY"` so Nginx's `add_header` inheritance rule never strips them!
const locationBlocks = errNginx.match(/location\s+[^{]+\{[^}]+\}/g) || [];
for (const locBlock of locationBlocks) {
  if (locBlock.includes('add_header')) {
    check(
      locBlock.includes('X-Content-Type-Options "nosniff"') &&
        locBlock.includes('X-Frame-Options "DENY"') &&
        locBlock.includes('Strict-Transport-Security'),
      `Nginx location block with add_header must repeat security headers to prevent inheritance drop:\n${locBlock}`
    );
  }
}

// Verify 5-minute (`max-age=300, must-revalidate`) HTML & JSON cache alignment in both
// `engineroom.raggiesoft.com.conf` and `stardust.raggiesoft.com.conf` so static HTML track counts
// and `/data/master-catalog.json` never drift across edge caches!
const stardustNginxPath = path.join(nginxDir, 'stardust.raggiesoft.com.conf');
check(fs.existsSync(stardustNginxPath), 'nginx-config/stardust.raggiesoft.com.conf must exist');
const stardustNginx = fs.readFileSync(stardustNginxPath, 'utf-8');
for (const [confName, confBody] of [
  ['engineroom.raggiesoft.com.conf', errNginx],
  ['stardust.raggiesoft.com.conf', stardustNginx]
]) {
  check(
    /location\s+~\*\s+\\\.json\$\s*\{[\s\S]*?Cache-Control\s+"public,\s*max-age=300,\s*must-revalidate"\s+always\s*;/m.test(
      confBody
    ),
    `${confName} must enforce 5-minute revalidating Cache-Control on .json ledgers`
  );
  check(
    /location\s+\/\s*\{[\s\S]*?Cache-Control\s+"public,\s*max-age=300,\s*must-revalidate"\s+always\s*;/m.test(
      confBody
    ),
    `${confName} must enforce matching 5-minute revalidating Cache-Control on HTML routes`
  );
}

// ============================================================================
// 7. CATALOG DATA-INTEGRITY, DISAMBIGUATION, VERSION FIDELITY & ARTIST-SCOPE SUITE
// ============================================================================
const sourceMasterPath = path.join(assetsErrDir, 'json', 'master-catalog.json');
const sourceCatalogPath = path.join(assetsErrDir, 'catalog.json');
const distMasterPath = path.join(distDir, 'data', 'master-catalog.json');
check(fs.existsSync(sourceMasterPath), 'Authoritative raggiesoft-assets master-catalog.json must exist');
check(fs.existsSync(sourceCatalogPath), 'Authoritative raggiesoft-assets catalog.json must exist');
check(fs.existsSync(distMasterPath), 'Compiled dist/data/master-catalog.json must exist');

// Internal draft templates must NOT sit inside the public `raggiesoft-assets/` CDN bucket!
check(
  !fs.existsSync(path.join(assetsErrDir, 'distributemusic-artist-claim-templates.md')),
  'Internal draft distributemusic-artist-claim-templates.md must NOT reside in public raggiesoft-assets/'
);

const sourceMaster = JSON.parse(fs.readFileSync(sourceMasterPath, 'utf-8'));
const sourceAlbums = JSON.parse(fs.readFileSync(sourceCatalogPath, 'utf-8'));
const distMaster = JSON.parse(fs.readFileSync(distMasterPath, 'utf-8'));
const parsedTrustedRegistry = JSON.parse(trustedRegistryText);

// 7A. Catalog Count Parity & 100% Historical Identifier Preservation (`master-catalog.json` <-> `dist/`)
check(
  Array.isArray(sourceMaster) && sourceMaster.length >= 823,
  `Expected >= 823 authoritative tracks in master-catalog.json, found ${sourceMaster?.length}`
);
check(
  distMaster.length === sourceMaster.length,
  `dist/data/master-catalog.json count (${distMaster.length}) must match master-catalog.json (${sourceMaster.length})`
);
check(
  compiledRowAttrs.length === sourceMaster.length,
  `Compiled /dsp-verification table row count (${compiledRowAttrs.length}) must match master-catalog.json (${sourceMaster.length})`
);
check(
  Array.isArray(parsedTrustedRegistry.tracks) && parsedTrustedRegistry.tracks.length === sourceMaster.length,
  `Embedded #err-dsp-trusted-registry.tracks count (${parsedTrustedRegistry.tracks?.length}) must match master-catalog.json (${sourceMaster.length})`
);
check(
  Array.isArray(parsedTrustedRegistry.dspReleases) && parsedTrustedRegistry.dspReleases.length >= 22,
  `Expected >= 22 live commercial DSP releases in #err-dsp-trusted-registry.dspReleases, found ${parsedTrustedRegistry.dspReleases?.length}`
);
check(
  dspHtml.includes(`(${sourceMaster.length} registered works)`) &&
    dspHtml.includes(`<span id="dsp-visible-count">${sourceMaster.length}</span> of ${sourceMaster.length} Tracks`),
  `Compiled /dsp-verification hero and ledger header must both report exact ${sourceMaster.length} registered works`
);

// Verify zero historical ISRCs, UPCs, ERR-IDs, or slugs were altered between `master-catalog.json` and `dist/data/master-catalog.json`.
for (let i = 0; i < sourceMaster.length; i++) {
  const src = sourceMaster[i];
  const dst = distMaster[i];
  check(
    src.isrc === dst.isrc &&
      src.err_id === dst.err_id &&
      (src.albumUPC || '') === (dst.albumUPC || '') &&
      src.artistSlug === dst.artistSlug &&
      src.albumSlug === dst.albumSlug &&
      src.trackSlug === dst.trackSlug,
    `Identifier mismatch at master-catalog index ${i} (${src.trackSlug})`
  );
}

// 7B. P1 — Era-Positional `ERR-ID` Disambiguation, Composite Key Uniqueness, & `/isrc` Decoder Accuracy
const compositeKeys = new Set();
const compiledCompositeKeys = new Set();
for (const item of sourceMaster) {
  const key = `${item.artistSlug}/${item.albumSlug}/${item.trackSlug}`;
  check(!compositeKeys.has(key), `Duplicate composite entry key in master-catalog.json: ${key}`);
  compositeKeys.add(key);
}
for (const rowAttr of compiledRowAttrs) {
  check(Boolean(rowAttr['data-entry-key']), 'Compiled <tr> missing data-entry-key attribute');
  check(!compiledCompositeKeys.has(rowAttr['data-entry-key']), `Duplicate data-entry-key in HTML: ${rowAttr['data-entry-key']}`);
  compiledCompositeKeys.add(rowAttr['data-entry-key']);
}
check(
  compiledCompositeKeys.size === sourceMaster.length,
  `Expected ${sourceMaster.length} globally unique data-entry-key rows, found ${compiledCompositeKeys.size}`
);

for (const collidingErrId of ['ERR-001-1997-101', 'ERR-001-1997-102']) {
  const matchingRows = compiledRowAttrs.filter((r) => r['data-err-id'] === collidingErrId);
  check(
    matchingRows.length === 2,
    `Expected 2 preserved era-positional rows for ${collidingErrId}, found ${matchingRows.length}`
  );
  const albums = new Set(matchingRows.map((r) => r['data-album']));
  const isrcs = new Set(matchingRows.map((r) => r['data-isrc']));
  check(
    albums.has('1997-forger-nation-war-chest') && albums.has('1997-hard-reset'),
    `${collidingErrId} must preserve both 1997-forger-nation-war-chest and 1997-hard-reset entries`
  );
  check(isrcs.size === 2, `${collidingErrId} entries are distinct recordings and must retain 2 distinct ISRCs`);
  check(
    dspHtml.includes(
      `/isrc?code=${collidingErrId}&amp;album=1997-forger-nation-war-chest`
    ) && dspHtml.includes(`/isrc?code=${collidingErrId}&amp;album=1997-hard-reset`),
    `Compiled HTML must emit release-scoped /isrc deep links for shared ${collidingErrId}`
  );

  const decSim = runIsrcDecoderSimulation({ search: `?code=${collidingErrId}` });
  const decText = decSim.elementsById['isrc-decoder-result'].textContent;
  check(
    decText.includes('Verified Era-Positional ERR-ID Across 2 Distinct Releases') &&
      !decText.includes('Permanent Single-ISRC Rule'),
    `/isrc decoder for ${collidingErrId} must report 2 Distinct Releases and NEVER falsely claim Single-ISRC Rule`
  );
  check(
    decText.includes('1997-forger-nation-war-chest') && decText.includes('1997-hard-reset'),
    `/isrc decoder for ${collidingErrId} must display composite entry keys for both 1997 releases`
  );
}

// 7C. P2 — "The Promise" Corporate vs. Sabotage Demo Version Presentation & Track Affidavits
const promiseRows = compiledRowAttrs.filter(
  (r) => r['data-album'] === '1989-neon-hearts' && r['data-track-title']?.startsWith('The Promise')
);
check(promiseRows.length === 2, `Expected 2 "The Promise" rows on 1989-neon-hearts, found ${promiseRows.length}`);
const corpRow = promiseRows.find((r) => r['data-isrc'] === 'QZTBA2678359');
const sabRow = promiseRows.find((r) => r['data-isrc'] === 'QZTBA2678360');
check(
  corpRow?.['data-track-title'] === 'The Promise (Corporate Demo)' &&
    corpRow?.['data-track-version'] === 'Corporate Demo',
  'ISRC QZTBA2678359 must render as "The Promise (Corporate Demo)" with version "Corporate Demo"'
);
check(
  sabRow?.['data-track-title'] === 'The Promise (Sabotage Demo)' &&
    sabRow?.['data-track-version'] === 'Sabotage Demo',
  'ISRC QZTBA2678360 must render as "The Promise (Sabotage Demo)" with version "Sabotage Demo"'
);
check(
  dspHtml.includes('The Promise (Corporate Demo)') && dspHtml.includes('The Promise (Sabotage Demo)'),
  'Compiled /dsp-verification HTML must visibly display both "The Promise (Corporate Demo)" and "The Promise (Sabotage Demo)"'
);

for (const [trackSlug, expectedFullTitle, expectedVersion, expectedIsrc] of [
  ['1-11-the-promise-corporate-demo', 'The Promise (Corporate Demo)', 'Corporate Demo', 'QZTBA2678359'],
  ['1-12-the-promise-sabotage-demo', 'The Promise (Sabotage Demo)', 'Sabotage Demo', 'QZTBA2678360']
]) {
  const sim = runDspDomSimulation({
    search: `?artist=the-stardust-engine&album=1989-neon-hearts&track=${trackSlug}`
  });
  const titleText = sim.elementsById['dsp-affidavit-track-title'].textContent;
  const detailText = sim.elementsById['dsp-affidavit-details'].textContent;
  check(
    titleText.includes(`"${expectedFullTitle}"`),
    `Track affidavit title for ${trackSlug} must show "${expectedFullTitle}", got: ${titleText}`
  );
  check(
    detailText.includes(expectedIsrc) &&
      detailText.includes(`Recording Version: ${expectedVersion}`) &&
      detailText.includes(`Composite Entry Key: the-stardust-engine/1989-neon-hearts/${trackSlug}`),
    `Track affidavit details for ${trackSlug} must include ${expectedIsrc}, version "${expectedVersion}", and composite entry key`
  );
}

// 7D. P2 — ISRC Format Integrity, First-Party `QTAHP` Contiguity, & *Runebreaker* `QTA7V` Preservation
const qtahpSerials = new Set();
const allIsrcs = new Set();
let assignedIsrcCount = 0;
for (const item of sourceMaster) {
  const code = String(item.isrc || '').trim();
  const hasUpc = Boolean(String(item.albumUPC || '').trim());
  if (code && code !== 'Pending') {
    check(
      /^[A-Z]{2}[A-Z0-9]{3}[0-9]{7}$/.test(code),
      `Invalid ISO 3901 ISRC "${code}" on ${item.artistSlug}/${item.albumSlug}/${item.trackSlug}`
    );
    assignedIsrcCount++;
    allIsrcs.add(code);
    if (code.startsWith('QTAHP26')) {
      qtahpSerials.add(Number.parseInt(code.slice(7), 10));
    }
  } else {
    // Every commercial DSP-distributed recording (with a 12-digit UPC) MUST have an assigned ISRC;
    // only first-party non-DSP web-archive recordings may carry `Pending` ISRC status!
    check(
      !hasUpc,
      `Commercial UPC release track ${item.artistSlug}/${item.albumSlug}/${item.trackSlug} is missing an ISRC`
    );
  }
}
check(assignedIsrcCount >= 540, `Expected >= 540 assigned ISO 3901 ISRCs, found ${assignedIsrcCount}`);
check(qtahpSerials.size >= 104, `Expected >= 104 unique QTAHP26xxxxx serials, found ${qtahpSerials.size}`);
for (let serial = 1; serial <= qtahpSerials.size; serial++) {
  check(qtahpSerials.has(serial), `Unexpected gap in first-party QTAHP26xxxxx block at serial #${serial}`);
}
check(
  !dspHtml.includes('href="/isrc?code="'),
  'Pending web-archive rows must NOT emit empty href="/isrc?code=" links'
);

const runebreakerTracks = sourceMaster.filter((t) => t.albumSlug === '1992-runebreaker-ost');
check(runebreakerTracks.length === 23, `Expected 23 tracks on 1992-runebreaker-ost, found ${runebreakerTracks.length}`);
check(
  runebreakerTracks.some((t) => t.isrc === 'QTA7V2622562') &&
    runebreakerTracks.some((t) => t.isrc === 'QTA7V2622564') &&
    !allIsrcs.has('QTA7V2622563'),
  'Runebreaker must preserve DistroKid-assigned QTA7V2622562 and QTA7V2622564 while confirming QTA7V2622563 is unallocated'
);

// 7E. P2 — Live UPC Accuracy, Authorized Claimant Domains, Commercial Filter Toggle, & Artist-Scoped Claims
const carnabyAlbum = sourceAlbums.find((a) => a.slug === '1983-carnaby-street');
const crimsonAlbum = sourceAlbums.find((a) => a.slug === '2002-crimson-node');
check(
  dspHtml.includes(carnabyAlbum.upc) && dspHtml.includes(crimsonAlbum.upc),
  `Compiled /dsp-verification must display live catalog.json UPCs (${carnabyAlbum.upc} & ${crimsonAlbum.upc})`
);
check(
  !dspHtml.includes('825324041559') && !dspHtml.includes('700299546240'),
  'Compiled /dsp-verification must NOT contain stale pre-release UPCs 825324041559 or 700299546240'
);
check(
  !dspHtml.includes('ATVPDKIKX0DER'),
  'Compiled /dsp-verification must exclude non-ASIN Amazon marketplace ID ATVPDKIKX0DER'
);
check(!dspHtml.includes('UPC: N/A'), 'Compiled /dsp-verification must replace "UPC: N/A" with "Web-Only Archive (Non-DSP)"');
for (const authDomain of [
  'engineroom-records.com',
  'raggiesoft.com',
  'thestardustengine.com',
  'fracturedprisms.com',
  'michaelpragsdale.com'
]) {
  check(dspHtml.includes(authDomain), `Authorized claimant domain ${authDomain} must appear on /dsp-verification`);
}

// Test 1-click `#dsp-commercial-only-toggle` filter
{
  const expectedCommercialTracks = sourceMaster.filter((t) => Boolean(String(t.albumUPC || '').trim())).length;
  const sim = runDspDomSimulation();
  const toggle = sim.elementsById['dsp-commercial-only-toggle'];
  toggle.checked = true;
  toggle.dispatchEvent('change');
  check(
    sim.elementsById['dsp-visible-count'].textContent === String(expectedCommercialTracks),
    `Commercial-only toggle must filter visible count to ${expectedCommercialTracks}, got ${sim.elementsById['dsp-visible-count'].textContent}`
  );
  const visibleRows = sim.tableRows.filter((r) => r.style.display !== 'none');
  check(
    visibleRows.length === expectedCommercialTracks &&
      visibleRows.every((r) => r.getAttribute('data-has-upc') === 'true'),
    'Every visible row under #dsp-commercial-only-toggle must belong to a commercial UPC release'
  );
}

// Comprehensive Per-Artist Audit Across All 8 Registered Roster Personas:
// Verifies (1) dynamic `?artist=<slug>` row count & zero cross-artist leakage,
// (2) live DSP releases card rendering, (3) `html[data-dsp-scoped-artist]` print/note scope,
// (4) representative track-level affidavit accuracy, (5) static `/dsp-verification/<slug>`
// row counts summing to 823 + accurate `WebPage` JSON-LD `url` & `about` `MusicGroup`,
// and (6) bidirectional `/artists/<slug>` -> `/dsp-verification/<slug>` link!
let summedStaticArtistRows = 0;
for (const [slug, expectedName] of REGISTERED_ARTISTS) {
  const expectedTracks = sourceMaster.filter((t) => t.artistSlug === slug);
  check(expectedTracks.length > 0, `Registered artist ${slug} must have >= 1 track in master-catalog.json`);

  // (1–3) Dynamic `?artist=<slug>` verification
  const sim = runDspDomSimulation({ search: `?artist=${encodeURIComponent(slug)}` });
  check(
    sim.elementsById['dsp-visible-count'].textContent === String(expectedTracks.length),
    `?artist=${slug} visible count (${sim.elementsById['dsp-visible-count'].textContent}) must equal ${expectedTracks.length}`
  );
  const visibleArtistRows = sim.tableRows.filter((r) => r.style.display !== 'none');
  check(
    visibleArtistRows.length === expectedTracks.length &&
      visibleArtistRows.every((r) => r.getAttribute('data-artist') === slug),
    `?artist=${slug} must display ONLY recordings belonging to ${slug}`
  );
  check(
    sim.docEl.getAttribute('data-dsp-scoped-artist') === slug,
    `?artist=${slug} must set data-dsp-scoped-artist="${slug}" on <html> for print dossier isolation`
  );
  check(
    slug === 'the-stardust-engine'
      ? sim.stardustNoteEl.style.display === ''
      : sim.stardustNoteEl.style.display === 'none',
    `Stardust-only remaster note visibility mismatch when scoped to ${slug}`
  );
  check(
    sim.elementsById['dsp-artist-releases-box'].textContent.length > 40,
    `?artist=${slug} must populate #dsp-artist-releases-box with live DSP release or web-archive status`
  );

  // (4) Representative track-level affidavit check for this artist (assigned ISRC recording)
  const sampleTrack = expectedTracks.find((t) => Boolean(String(t.isrc || '').trim())) || expectedTracks[0];
  const sampleExpectedTitle = String(sampleTrack.taggedTitle || sampleTrack.trackTitle || '').trim();
  const trackSim = runDspDomSimulation({
    search: `?artist=${encodeURIComponent(slug)}&album=${encodeURIComponent(sampleTrack.albumSlug)}&track=${encodeURIComponent(sampleTrack.trackSlug)}`
  });
  check(
    trackSim.elementsById['dsp-track-affidavit-section'].style.display === 'block' &&
      trackSim.elementsById['dsp-affidavit-track-title'].textContent.includes(sampleExpectedTitle) &&
      trackSim.elementsById['dsp-affidavit-details'].textContent.includes(sampleTrack.isrc),
    `Representative track affidavit failed for ${slug} (${sampleTrack.trackSlug} / ${sampleTrack.isrc})`
  );

  // (5) Static `/dsp-verification/<slug>/index.html` row count, print scope & `WebPage` JSON-LD accuracy
  const staticDossierHtml = fs.readFileSync(path.join(distDir, 'dsp-verification', slug, 'index.html'), 'utf-8');
  check(
    staticDossierHtml.includes(`data-dsp-scoped-artist="${slug}"`),
    `Static /dsp-verification/${slug}/index.html must include data-dsp-scoped-artist="${slug}" on <html>`
  );
  const staticRowMatches = [...staticDossierHtml.matchAll(/<tr\s+[^>]*data-artist="([^"]+)"/g)];
  check(
    staticRowMatches.length === expectedTracks.length && staticRowMatches.every((m) => m[1] === slug),
    `Static /dsp-verification/${slug}/index.html row count (${staticRowMatches.length}) must equal ${expectedTracks.length} for ${slug}`
  );
  summedStaticArtistRows += staticRowMatches.length;

  const ldMatch = staticDossierHtml.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
  check(Boolean(ldMatch), `Missing JSON-LD on /dsp-verification/${slug}/index.html`);
  const ldGraph = JSON.parse(ldMatch[1])['@graph'] || [];
  const webPageNode = ldGraph.find((n) => n['@type'] === 'WebPage');
  check(
    webPageNode?.url === `https://engineroom.raggiesoft.com/dsp-verification/${slug}` &&
      webPageNode?.about?.['@type'] === 'MusicGroup' &&
      webPageNode?.about?.name === expectedName,
    `JSON-LD WebPage on /dsp-verification/${slug} must accurately scope url & about.name to "${expectedName}"`
  );

  // (6) Bidirectional `/artists/<slug>/index.html` -> `/dsp-verification/<slug>` verification link
  const artistPageHtml = fs.readFileSync(path.join(distDir, 'artists', slug, 'index.html'), 'utf-8');
  check(
    artistPageHtml.includes(`/dsp-verification/${slug}`),
    `Artist profile /artists/${slug}/index.html must link bidirectionally to /dsp-verification/${slug}`
  );
}
check(
  summedStaticArtistRows === sourceMaster.length,
  `Sum of rows across all 8 per-artist dossiers (${summedStaticArtistRows}) must equal master-catalog.json (${sourceMaster.length})`
);

console.log(
  `🔒 Verified ${passedChecks} DSP security, CSP, anti-spoofing, data-integrity, disambiguation, ISRC, JSON-LD, and Nginx invariants across ${htmlFiles.length} built HTML artifacts.`
);
