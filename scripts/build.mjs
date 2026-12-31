/**
 * @license MIT
 * ============================================================================
 * scripts/build.mjs — Engine Room Records (engineroom.raggiesoft.com)
 * ============================================================================
 * PLAIN-ENGLISH OVERVIEW (100-LEVEL JAVASCRIPT & NODE.JS SSG GUIDE):
 * What is a Static Site Generator (SSG), and what does this script do?
 *   Traditional dynamic websites run a server database (like MySQL) on every
 *   single visitor click to build HTML on the fly. By contrast, a **Static Site
 *   Generator (SSG)** runs ONCE at build time (`npm run build` -> `node scripts/build.mjs`),
 *   reads flat JSON data files on disk, and pre-builds 100% finished `.html`,
 *   `.css`, `.js`, and `.xml` files into `./dist`. When deployed behind Nginx,
 *   visitors get instant, zero-database page loads with zero server attack surface!
 *
 * Data Inputs Read at Build Time:
 *   1. `raggiesoft-assets/engine-room-records/catalog.json` — Live albums & tracklists.
 *   2. `raggiesoft-assets/engine-room-records/json/corporate-structure.json` — In-universe org tree.
 *   3. `raggiesoft-assets/engine-room-records/json/master-catalog.json` — Complete ISRC/UPC/ERR-ID ledger.
 *   4. `src/data/artistLore.mjs` — Biographies, personnel, and lore pillars for all bands.
 *   5. `src/data/ported-pages.json` — 73 archival corporate, property, and character dossiers.
 *   6. `src/styles/err-main.css` — Master Light/Dark WCAG 2.1 AA stylesheet.
 *
 * Outputs Written by `buildSite()`:
 *   - `./dist/index.html`, `/studio-engineering/index.html`, `/corporate/index.html`,
 *     `/artists/index.html`, `/artists/<slug>/index.html` (+ `/artists/stardust-engine` alias),
 *     `/commercial-licensing/index.html`, `/dsp-verification/index.html`, `/isrc/index.html`,
 *     `/terms/index.html`, `/privacy/index.html`, all 73 ported dossier routes,
 *     `/404.html`, `/sitemap.xml`, `/robots.txt`, and IndexNow verification key.
 *   - `./dist/assets/err-main.css` AND mirrored 1:1 to `raggiesoft-assets/engine-room-records/css/err-main.css`.
 *   - `./dist/assets/err-client.js` AND mirrored 1:1 to `raggiesoft-assets/engine-room-records/js/err-client.js`.
 *   - Optional local preview web server when invoked with `node scripts/build.mjs --serve`.
 * ============================================================================
 */

// Node.js built-in modules (`node:` prefix explicitly imports core runtime APIs
// rather than npm packages from `node_modules/`):
// - `fs`: File System API for reading JSON/CSS files and writing `./dist` outputs.
// - `path`: Cross-platform file path joiner/resolver (`/` on macOS/Linux, `\` on Windows).
// - `http`: Built-in HTTP server used only when `--serve` is passed for local previewing.
// - `fileURLToPath`: Converts ES Module `import.meta.url` (`file:///...`) into an OS path.
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

// Import artist lore records and HTML page-rendering functions from `src/`.
import { ARTIST_LORE_PROFILES } from '../src/data/artistLore.mjs';
import {
  renderHomePage,
  renderStudioEngineeringPage,
  renderCorporatePage
} from '../src/renderers/pages-core.mjs';
import {
  renderArtistsIndexPage,
  renderArtistDetailPage,
  renderCommercialLicensingPage,
  renderDspVerificationPage,
  renderIsrcExplainerPage,
  renderTermsPage,
  renderPrivacyPage
} from '../src/renderers/pages-artists-and-legal.mjs';
import { renderDocumentShell, escapeHtml } from '../src/renderers/shell.mjs';

// 100-Level Node.js ESM Tip:
// Older CommonJS scripts had magic globals named `__filename` and `__dirname`.
// In modern ES Modules (`"type": "module"`), we derive them from `import.meta.url`:
// - `__filename`: Absolute path to `.../subdomains/engineroom/scripts/build.mjs`
// - `__dirname`:  Absolute path to `.../subdomains/engineroom/scripts`
// - `projectRoot`: One folder up (`..`) -> `.../subdomains/engineroom`
// - `distDir`:    Output directory -> `.../subdomains/engineroom/dist`
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '..');
const distDir = path.join(projectRoot, 'dist');

/**
 * Locates the shared `raggiesoft-assets/engine-room-records` directory across both
 * local developer machines (`raggiesoft-servers/raggiesoft.com/subdomains/engineroom`
 * -> `../../../raggiesoft-assets/...`) and the DigitalOcean production server
 * (`/var/www/raggiesoft-assets/engine-room-records`).
 *
 * @returns {string} Absolute path to `raggiesoft-assets/engine-room-records`.
 */
function resolveEngineRoomAssetsDir() {
  const candidates = [
    path.resolve(projectRoot, '../../../raggiesoft-assets/engine-room-records'),
    path.resolve(projectRoot, '../../raggiesoft-assets/engine-room-records'),
    path.resolve(projectRoot, '../raggiesoft-assets/engine-room-records'),
    '/var/www/raggiesoft-assets/engine-room-records'
  ];
  // Return the first candidate path that actually exists as a directory on disk.
  for (const candidate of candidates) {
    if (fs.existsSync(candidate) && fs.statSync(candidate).isDirectory()) {
      return candidate;
    }
  }
  throw new Error('Could not locate raggiesoft-assets/engine-room-records directory.');
}

/**
 * Writes a UTF-8 text file inside `./dist`, automatically creating any missing
 * parent folders (`{ recursive: true }` behaves like `mkdir -p` in the terminal).
 *
 * @param {string} relPath - Path relative to `./dist` (e.g., `'corporate/index.html'`).
 * @param {string} content - UTF-8 file contents to write.
 */
function writeDistFile(relPath, content) {
  const fullPath = path.join(distDir, relPath);
  fs.mkdirSync(path.dirname(fullPath), { recursive: true });
  fs.writeFileSync(fullPath, content, 'utf-8');
}

/**
 * Loads `src/scripts/err-client.js` from disk and compiles it through Node's V8
 * `vm.Script` parser at build time to guarantee 100% valid browser JavaScript syntax
 * before mirroring to `./dist/assets/err-client.js` and `raggiesoft-assets/.../js/err-client.js`.
 *
 * Why load a real `.js` file instead of returning a backtick template literal?
 *   Backtick template literals swallow single backslashes (`\d` -> `d`, `\.` -> `.`)
 *   inside regular expressions unless double-escaped. Reading `src/scripts/err-client.js`
 *   directly from disk preserves every regex escape sequence verbatim!
 *
 * @returns {string} Verified browser-ready JavaScript file source.
 */
function loadVerifiedScript(relFilePath) {
  const fullScriptPath = path.join(projectRoot, relFilePath);
  const source = fs.readFileSync(fullScriptPath, 'utf-8');
  // Parse-only V8 syntax check (verifies JS grammar without executing browser DOM code).
  new vm.Script(source, { filename: relFilePath });
  return source;
}

/**
 * Groups all 73 archival routes from `src/data/ported-pages.json` into four thematic
 * categories and renders a 3-column directory grid appended to `/corporate` and `/artists`.
 *
 * @param {Array<Object>} portedPages - Array of `{ route, title, description, html }` dossiers.
 * @returns {string} HTML `<section>` markup listing all ported archival dossiers.
 */
function renderEngineRoomMasterArchiveIndex(portedPages) {
  const groups = [
    {
      title: "The O'Connell Family Revocable Trust, Corporate Governance & Jessica Miller Center",
      filter: (p) =>
        p.route.startsWith('/oconnell-trust') ||
        p.route.startsWith('/jessica-miller-center') ||
        p.route === '/about' ||
        p.route === '/history' ||
        p.route === '/assets' ||
        (p.route.startsWith('/corporate') &&
          !p.route.startsWith('/corporate/stardust-blacksburg') &&
          !p.route.startsWith('/corporate/strategic-assets'))
    },
    {
      title: 'Stardust Blacksburg, LLC & Stardust Strategic Assets, LLC (Property & Studio Vaults)',
      filter: (p) =>
        p.route.startsWith('/corporate/stardust-blacksburg') ||
        p.route.startsWith('/corporate/strategic-assets')
    },
    {
      title: 'Fractured Prisms, The Paper Wall (Mirage) & The Arctic Symphony Project (Winter Palace)',
      filter: (p) =>
        p.route.startsWith('/artists/fractured-prisms') ||
        p.route.startsWith('/artists/mirage') ||
        p.route.startsWith('/artists/the-paper-wall') ||
        p.route.startsWith('/artists/the-arctic-symphony-project') ||
        p.route.startsWith('/artists/the-winter-palace')
    },
    {
      title: 'Crimson Node — Miller/Pelletier Family, Northwood High & Piedmont Character Dossiers',
      filter: (p) => p.route.startsWith('/artists/crimson-node')
    }
  ];

  return `
    <section class="section-block mt-5 pt-4 border-top border-secondary-subtle" aria-labelledby="err-master-dossier-heading">
      <div class="section-header">
        <span class="eyebrow">Complete Archival Dossier Directory • 73 Ported Routes</span>
        <h2 id="err-master-dossier-heading">All Corporate Entities, Real Estate Holdings &amp; Artist Character Dossiers</h2>
        <p style="margin: 0; color: var(--text-secondary);">
          Every single corporate charter, Stardust Blacksburg tenant policy, Strategic Assets blueprint, Jessica Miller Center specification, and band character profile ported 1:1.
        </p>
      </div>
      ${groups
        .map((g) => {
          const items = portedPages.filter(g.filter);
          return `
            <div class="mb-4">
              <h3 class="h5 mb-3" style="color: var(--accent-amber);">${escapeHtml(g.title)} (${items.length})</h3>
              <div class="grid-3">
                ${items
                  .map(
                    (item) => `
                  <article class="card card-accent-cobalt">
                    <div>
                      <div class="badge-row">
                        <span class="badge">${escapeHtml(item.route)}</span>
                      </div>
                      <h4 class="h6 fw-bold mb-2"><a href="${item.route}" style="text-decoration: none; color: var(--text-primary);">${escapeHtml(item.title)}</a></h4>
                      <p style="font-size: 0.84rem; color: var(--text-secondary); margin-bottom: 0.85rem;">${escapeHtml(item.description)}</p>
                    </div>
                    <div>
                      <a href="${item.route}" class="btn btn-primary" style="font-size: 0.8rem; padding: 0.4rem 0.8rem;">Open Dossier →</a>
                    </div>
                  </article>`
                  )
                  .join('\n')}
              </div>
            </div>`;
        })
        .join('\n')}
    </section>`;
}

/**
 * Orchestrates the end-to-end static site build:
 *   Step 0: Resolve and parse all flat-file JSON manifests (`catalog.json`,
 *           `corporate-structure.json`, `master-catalog.json`, `ported-pages.json`).
 *   Step 1: Wipe `./dist` clean, emit CSS/JS assets to `./dist/assets/`, and mirror
 *           those exact CSS/JS files 1:1 into `raggiesoft-assets/engine-room-records/`.
 *   Step 2: Render core hub, engineering, corporate, roster, licensing, DSP, ISRC,
 *           terms, and privacy routes.
 *   Step 3: Render individual `/artists/<slug>` dossiers (merging structured lore +
 *           discography + any ported archival sub-pages) plus the `/artists/stardust-engine` alias.
 *   Step 4: Render all remaining ported routes from `ported-pages.json` (preserving
 *           colliding legacy overviews at `/.../overview` with `noindex: true`).
 *   Step 5: Emit `/404.html`, `/sitemap.xml`, `/robots.txt`, and IndexNow verification key.
 */
function buildSite() {
  // Locate the shared `raggiesoft-assets/engine-room-records` folder and construct manifest paths.
  const assetsDir = resolveEngineRoomAssetsDir();
  const catalogPath = path.join(assetsDir, 'catalog.json');
  const corpPath = path.join(assetsDir, 'json', 'corporate-structure.json');
  const masterCatalogPath = path.join(assetsDir, 'json', 'master-catalog.json');
  const portedPagesPath = path.join(projectRoot, 'src', 'data', 'ported-pages.json');

  // Parse each JSON file into memory with safe empty fallbacks if a file is absent.
  const catalog = fs.existsSync(catalogPath)
    ? JSON.parse(fs.readFileSync(catalogPath, 'utf-8'))
    : [];
  const corporateStructure = fs.existsSync(corpPath)
    ? JSON.parse(fs.readFileSync(corpPath, 'utf-8'))
    : { title: "The O'Connell Family Revocable Trust", children: [] };
  const masterCatalog = fs.existsSync(masterCatalogPath)
    ? JSON.parse(fs.readFileSync(masterCatalogPath, 'utf-8'))
    : { artists: [] };
  const portedPages = fs.existsSync(portedPagesPath)
    ? JSON.parse(fs.readFileSync(portedPagesPath, 'utf-8'))
    : [];

  // Index `portedPages` by `route` in a `Map` for fast O(1) lookup when merging artist dossiers.
  const portedByRoute = new Map(portedPages.map((p) => [p.route, p]));
  const masterIndexHtml = renderEngineRoomMasterArchiveIndex(portedPages);

  // Clean and recreate `./dist` from scratch so stale files from old builds never linger.
  fs.rmSync(distDir, { recursive: true, force: true });
  fs.mkdirSync(distDir, { recursive: true });

  // Step 1: Copy `err-main.css` and write `err-client.js` + `master-catalog.json`
  // to `./dist`, AND mirror `err-main.css` + `err-client.js` 1:1 into `raggiesoft-assets`
  // so the shared `https://assets.raggiesoft.com/engine-room-records/` CDN stays 100% synced!
  const cssContent = fs.readFileSync(path.join(projectRoot, 'src', 'styles', 'err-main.css'), 'utf-8');
  const headJsContent = loadVerifiedScript(path.join('src', 'scripts', 'err-head.js'));
  const clientJsContent = loadVerifiedScript(path.join('src', 'scripts', 'err-client.js'));
  writeDistFile('assets/err-main.css', cssContent);
  writeDistFile('assets/err-head.js', headJsContent);
  writeDistFile('assets/err-client.js', clientJsContent);
  const sharedCdnCssDir = path.join(assetsDir, 'css');
  const sharedCdnJsDir = path.join(assetsDir, 'js');
  fs.mkdirSync(sharedCdnCssDir, { recursive: true });
  fs.mkdirSync(sharedCdnJsDir, { recursive: true });
  fs.writeFileSync(path.join(sharedCdnCssDir, 'err-main.css'), cssContent, 'utf-8');
  fs.writeFileSync(path.join(sharedCdnJsDir, 'err-head.js'), headJsContent, 'utf-8');
  fs.writeFileSync(path.join(sharedCdnJsDir, 'err-client.js'), clientJsContent, 'utf-8');
  writeDistFile('data/master-catalog.json', JSON.stringify(masterCatalog, null, 2));

  // Step 2: Render core pages (injecting the 73-dossier Master Archive Index right before
  // the closing `</main>` tag on `/corporate` and `/artists`).
  writeDistFile('index.html', renderHomePage(catalog));
  writeDistFile('studio-engineering/index.html', renderStudioEngineeringPage());
  writeDistFile(
    'corporate/index.html',
    renderCorporatePage(corporateStructure).replace('</main>', `${masterIndexHtml}\n    </main>`)
  );
  writeDistFile(
    'artists/index.html',
    renderArtistsIndexPage(catalog).replace('</main>', `${masterIndexHtml}\n    </main>`)
  );
  writeDistFile('commercial-licensing/index.html', renderCommercialLicensingPage());
  writeDistFile('dsp-verification/index.html', renderDspVerificationPage(masterCatalog, '', catalog));
  // Pre-render server-authoritative static per-artist verification dossiers (`/dsp-verification/<slug>/index.html`)
  // for all 8 registered Engine Room Records artist personas (zero JS required to read verified claims!).
  const registeredDspArtistSlugs = [
    'the-stardust-engine',
    'fractured-prisms',
    'the-paper-wall',
    'the-arctic-symphony-project',
    'crimson-node',
    'mana-canvas',
    'the-hoshizora-ensemble',
    'firelight'
  ];
  for (const dspArtistSlug of registeredDspArtistSlugs) {
    writeDistFile(
      `dsp-verification/${dspArtistSlug}/index.html`,
      renderDspVerificationPage(masterCatalog, dspArtistSlug, catalog)
    );
  }
  writeDistFile('isrc/index.html', renderIsrcExplainerPage(masterCatalog));
  writeDistFile('terms/index.html', renderTermsPage());
  writeDistFile('privacy/index.html', renderPrivacyPage());

  // Step 3: Track all primary routes in a `Set` (which automatically prevents duplicate entries)
  // and compile every artist dossier route in `ARTIST_LORE_PROFILES`.
  const customRenderedRoutes = new Set([
    '/',
    '/studio-engineering',
    '/corporate',
    '/artists',
    '/commercial-licensing',
    '/dsp-verification',
    '/isrc',
    '/terms',
    '/privacy'
  ]);

  for (const slug of Object.keys(ARTIST_LORE_PROFILES)) {
    const route = `/artists/${slug}`;
    customRenderedRoutes.add(route);
    let html = renderArtistDetailPage(slug, catalog);
    const ported = portedByRoute.get(route);
    if (ported) {
      const subPages = portedPages.filter((p) => p.route.startsWith(`${route}/`));
      const subLinksHtml =
        subPages.length > 0
          ? `<section class="section-block mt-4 pt-4 border-top border-secondary-subtle">
               <span class="eyebrow">Deep Band Dossiers (${subPages.length})</span>
               <h2>Explore All ${escapeHtml(ARTIST_LORE_PROFILES[slug].name)} Sub-Pages</h2>
               <div class="grid-3">
                 ${subPages
                   .map(
                     (sp) => `
                   <article class="card card-accent-amber">
                     <div>
                       <span class="badge mb-2">${escapeHtml(sp.route)}</span>
                       <h3 class="h6 fw-bold"><a href="${sp.route}" style="text-decoration: none; color: var(--text-primary);">${escapeHtml(sp.title)}</a></h3>
                       <p style="font-size: 0.83rem; color: var(--text-secondary);">${escapeHtml(sp.description)}</p>
                     </div>
                     <div><a href="${sp.route}" class="btn btn-primary" style="font-size: 0.8rem; padding: 0.4rem 0.8rem;">Open Dossier →</a></div>
                   </article>`
                   )
                   .join('\n')}
               </div>
             </section>`
          : '';
      const archivalSection = `
        ${subLinksHtml}
        <section class="section-block mt-4 pt-4 border-top border-secondary-subtle">
          <span class="eyebrow">Original Archival Dossier</span>
          ${ported.html}
        </section>`;
      html = html.replace('</main>', `${archivalSection}\n    </main>`);
    }
    writeDistFile(`artists/${slug}/index.html`, html);
  }
  // Also emit `/artists/stardust-engine/index.html` alias for legacy path resilience
  writeDistFile(
    'artists/stardust-engine/index.html',
    renderArtistDetailPage('the-stardust-engine', catalog)
  );

  // 4. Render all remaining ported routes from src/data/ported-pages.json
  const canonicalSitemapRoutes = new Set(customRenderedRoutes);
  let portedCount = 0;
  for (const page of portedPages) {
    // SECURITY & INTEGRITY GUARDRAIL: `/dsp-verification` is a live legal/administrative
    // rights verification endpoint, NOT a fictional lore dossier. Never emit the stale
    // legacy `/dsp-verification/overview` shadow page ("Awaiting Master Catalog Sync...").
    if (page.route === '/dsp-verification') {
      continue;
    }
    if (customRenderedRoutes.has(page.route)) {
      const altRoute = page.route === '/' ? '/archive-overview' : `${page.route}/overview`;
      writeDistFile(
        `${altRoute.slice(1)}/index.html`,
        renderDocumentShell({
          title: page.title,
          description: page.description,
          canonicalPath: page.route,
          ogImage: page.ogImage || undefined,
          noindex: true,
          bodyHtml: page.html
        })
      );
      portedCount++;
      continue;
    }

    canonicalSitemapRoutes.add(page.route);
    const relFile = `${page.route.slice(1)}/index.html`;
    writeDistFile(
      relFile,
      renderDocumentShell({
        title: page.title,
        description: page.description,
        canonicalPath: page.route,
        ogImage: page.ogImage || undefined,
        bodyHtml: page.html
      })
    );
    portedCount++;
  }

  // 5. Emit accessible consumer-friendly /404.html, robots.txt, sitemap.xml, and IndexNow key
  writeDistFile(
    '404.html',
    renderDocumentShell({
      title: 'Page Not Found | Engine Room Records',
      description: 'The requested dossier or catalog page could not be found on Engine Room Records.',
      canonicalPath: '/404',
      noindex: true,
      bodyHtml: `
        <section class="hero-card" aria-labelledby="err-404-heading" style="margin-top: 1.5rem;">
          <span class="eyebrow">Engine Room Records • Page Not Found</span>
          <h1 id="err-404-heading">We Could Not Find That Page</h1>
          <p class="lead">
            The artist dossier, studio record, or catalog link you followed may have moved to a new home across the Engine Room Records archive or <a href="https://music.raggiesoft.com">RaggieSoft Engine Room</a>.
          </p>
          <div class="btn-row">
            <a href="/" class="btn btn-primary">⚙️ Engine Room Records Home</a>
            <a href="/artists" class="btn btn-amber">🎸 Browse All 7 Artists</a>
            <a href="https://music.raggiesoft.com" class="btn btn-emerald">🎧 Stream Music &amp; Lyrics</a>
            <a href="https://books.raggiesoft.com" class="btn">📚 Explore Companion Books</a>
          </div>
        </section>`
    })
  );

  const todayIso = new Date().toISOString().split('T')[0];
  const sortedRoutes = Array.from(canonicalSitemapRoutes).sort((a, b) => {
    if (a === '/') return -1;
    if (b === '/') return 1;
    return a.localeCompare(b);
  });
  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sortedRoutes
    .map((route) => {
      const loc = `https://engineroom.raggiesoft.com${route === '/' ? '/' : route}`;
      return `  <url>\n    <loc>${escapeHtml(loc)}</loc>\n    <lastmod>${todayIso}</lastmod>\n  </url>`;
    })
    .join('\n')}\n</urlset>\n`;
  writeDistFile('sitemap.xml', sitemapXml);
  writeDistFile(
    'robots.txt',
    `User-agent: *\nAllow: /\n\nSitemap: https://engineroom.raggiesoft.com/sitemap.xml\n`
  );
  writeDistFile('726167676965736f6674696e6465786e.txt', '726167676965736f6674696e6465786e\n');

  console.log(
    `✅ Built engineroom.raggiesoft.com static bundle in ${distDir} (${Object.keys(ARTIST_LORE_PROFILES).length} artist hubs, ${catalog.length} albums, ${portedCount} ported corporate/artist dossiers, and ${sortedRoutes.length} sitemap URLs compiled).`
  );
}

/**
 * Builds the hardened HTTP request handler used by `--serve` (`npm run preview`)
 * and exported for direct deterministic path-traversal / header regression testing
 * in `scripts/verify-dsp-security.mjs`.
 *
 * @param {string} targetDistDir - Canonical `./dist` directory root.
 * @returns {(req: import('node:http').IncomingMessage, res: import('node:http').ServerResponse) => void}
 */
export function createPreviewRequestHandler(targetDistDir = distDir) {
  const realDistRoot = fs.realpathSync(targetDistDir);
  const securityHeaders = {
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Permissions-Policy': 'accelerometer=(), camera=(), geolocation=(), gyroscope=(), magnetometer=(), microphone=(), payment=(), usb=()',
    'Cross-Origin-Opener-Policy': 'same-origin',
    'Content-Security-Policy':
      "default-src 'self'; script-src 'self' https://assets.raggiesoft.com https://www.googletagmanager.com https://static.cloudflareinsights.com; script-src-attr 'none'; style-src 'self' 'unsafe-inline' https://assets.raggiesoft.com https://fonts.googleapis.com; font-src 'self' data: https://assets.raggiesoft.com https://fonts.gstatic.com; img-src 'self' data: https://assets.raggiesoft.com https://*.raggiesoft.com https://placehold.co https://www.google-analytics.com https://www.googletagmanager.com; connect-src 'self' https://assets.raggiesoft.com https://*.raggiesoft.com https://www.google-analytics.com https://analytics.google.com https://*.google-analytics.com https://*.analytics.google.com https://stats.g.doubleclick.net https://www.googletagmanager.com https://cloudflareinsights.com https://*.cloudflareinsights.com; media-src 'self' https://assets.raggiesoft.com; object-src 'none'; frame-src 'none'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'"
  };

  return (req, res) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      res.writeHead(405, { ...securityHeaders, Allow: 'GET, HEAD', 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('405 Method Not Allowed');
      return;
    }

    let decodedPath = '/';
    try {
      decodedPath = decodeURIComponent((req.url || '/').split('?')[0]);
    } catch {
      res.writeHead(400, { ...securityHeaders, 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('400 Bad Request');
      return;
    }

    if (decodedPath.includes('\0')) {
      res.writeHead(403, { ...securityHeaders, 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('403 Forbidden');
      return;
    }

    // Explicitly reject any raw or URL-decoded `..` parent-directory segment BEFORE
    // `path.resolve` collapses `/../package.json` to `/package.json`, AND enforce
    // `realpathSync` containment inside `realDistRoot` as a second layer of defense!
    const rawSegments = (req.url || '/').split('?')[0].split(/[\\/]/);
    const decodedSegments = decodedPath.split(/[\\/]/);
    if (
      rawSegments.some((seg) => seg === '..' || /^%2e%2e$/i.test(seg)) ||
      decodedSegments.some((seg) => seg === '..')
    ) {
      res.writeHead(403, { ...securityHeaders, 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('403 Forbidden');
      return;
    }

    let candidatePath = path.resolve(realDistRoot, '.' + (decodedPath.startsWith('/') ? decodedPath : '/' + decodedPath));
    if (candidatePath !== realDistRoot && !candidatePath.startsWith(realDistRoot + path.sep)) {
      res.writeHead(403, { ...securityHeaders, 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('403 Forbidden');
      return;
    }

    if (fs.existsSync(candidatePath) && fs.statSync(candidatePath).isDirectory()) {
      candidatePath = path.join(candidatePath, 'index.html');
    } else if (!path.extname(candidatePath) && fs.existsSync(path.join(candidatePath, 'index.html'))) {
      candidatePath = path.join(candidatePath, 'index.html');
    }

    if (!fs.existsSync(candidatePath) || !fs.statSync(candidatePath).isFile()) {
      res.writeHead(404, { ...securityHeaders, 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('404 Not Found');
      return;
    }

    const realCandidate = fs.realpathSync(candidatePath);
    if (realCandidate !== realDistRoot && !realCandidate.startsWith(realDistRoot + path.sep)) {
      res.writeHead(403, { ...securityHeaders, 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('403 Forbidden');
      return;
    }

    const ext = path.extname(realCandidate).toLowerCase();
    const mime =
      ext === '.css'
        ? 'text/css; charset=utf-8'
        : ext === '.js'
          ? 'application/javascript; charset=utf-8'
          : ext === '.json'
            ? 'application/json; charset=utf-8'
            : ext === '.xml'
              ? 'application/xml; charset=utf-8'
              : ext === '.txt'
                ? 'text/plain; charset=utf-8'
                : 'text/html; charset=utf-8';
    res.writeHead(200, { ...securityHeaders, 'Content-Type': mime });
    if (req.method === 'HEAD') {
      res.end();
      return;
    }
    res.end(fs.readFileSync(realCandidate));
  };
}

// Execute the static site build only when `scripts/build.mjs` is invoked directly as the CLI entrypoint.
const isDirectCliExecution = process.argv[1] && path.resolve(process.argv[1]) === __filename;
if (isDirectCliExecution) {
  buildSite();

  // Optional zero-dependency local HTTP preview server (`npm run preview` -> `node scripts/build.mjs --serve`).
  if (process.argv.includes('--serve')) {
    const port = Number(process.env.PORT || 4321);
    const host = process.env.HOST || '127.0.0.1';
    const server = http.createServer(createPreviewRequestHandler(distDir));
    server.listen(port, host, () => {
      console.log(`🚀 Preview server running at http://${host}:${port}`);
    });
  }
}

