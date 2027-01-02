/**
 * @license MIT
 * ============================================================================
 * src/renderers/pages-artists-and-legal.mjs — Engine Room Records
 * ============================================================================
 * PLAIN-ENGLISH OVERVIEW (100-LEVEL JAVASCRIPT GUIDE):
 * What is this file?
 *   This ES Module renders the roster, catalog verification, ISRC registry,
 *   and legal governance routes for `engineroom.raggiesoft.com`:
 *   1. `renderArtistsIndexPage(catalog)` (`/artists`) — Complete band roster
 *      directory combining `ARTIST_LORE_PROFILES` with live album/track stats.
 *   2. `renderArtistDetailPage(slug, catalog)` (`/artists/<slug>`) — Individual
 *      band lore dossier, member lineup, chronological discography, free
 *      CC BY-SA 4.0 MP3 `.zip` download links, and Schema.org `MusicGroup` +
 *      `BreadcrumbList` JSON-LD metadata.
 *   3. `renderCommercialLicensingPage()` (`/commercial-licensing`) — Dual-track
 *      CC BY-SA 4.0 vs. B2B synchronization clearance overview.
 *   4. `renderDspVerificationPage(masterCatalog)` (`/dsp-verification`) — Print-ready
 *      and client-filterable chain-of-custody ledger reading `master-catalog.json`,
 *      emitting `data-*` row attributes hydrated by `/assets/err-client.js` when
 *      DSP reviewers visit `?artist=`, `?album=`, or `?track=` deep links.
 *   5. `renderIsrcExplainerPage(masterCatalog)` (`/isrc`) — Official explainer and
 *      allocation registry for US ISRC Agency prefix `QTAHP` (Registrant #185611)
 *      and shared `ERR` catalog numbers, plus an embedded JSON payload powering
 *      the instant client-side ISRC/ERR-ID decoder.
 *   6. `renderTermsPage()` (`/terms`) & `renderPrivacyPage()` (`/privacy`) —
 *      Consumer-friendly legal governance pages distinguishing real-world operator
 *      Michael P. Ragsdale from fictitious in-universe LLCs.
 *
 * Safety Note:
 *   All JavaScript `//` comments are placed strictly OUTSIDE HTML template
 *   literals so raw comment syntax never leaks into compiled HTML pages.
 * ============================================================================
 */

import { escapeHtml, renderDocumentShell, serializeSafeJsonForScript } from './shell.mjs';
import { ARTIST_LORE_PROFILES } from '../data/artistLore.mjs';
import { buildArtistStats } from './pages-core.mjs';

/**
 * Renders the `/artists` roster directory page.
 * Note: `scripts/build.mjs` also appends the 73-route Master Archive Index
 * right before `</main>` when writing `./dist/artists/index.html`.
 *
 * @param {Array<any>} catalog - Album manifest array parsed from `catalog.json`.
 * @returns {string} Full HTML5 document string for `/artists`.
 */
export function renderArtistsIndexPage(catalog) {
  // Build a Map of `{ albumCount, trackCount, playableCount }` keyed by artist slug.
  const statsMap = buildArtistStats(catalog);

  // Transform every artist profile in `ARTIST_LORE_PROFILES` into a summary card.
  const cardsHtml = Object.values(ARTIST_LORE_PROFILES)
    .map((artist) => {
      const stat = statsMap.get(artist.slug) || { albumCount: 0, trackCount: 0, playableCount: 0 };
      return `
        <article class="card card-accent-primary">
          <div>
            <div class="artist-header">
              <img
                src="${escapeHtml(artist.logoUrl)}"
                alt="${escapeHtml(artist.name)} emblem"
                class="artist-logo"
                width="56"
                height="56"
                loading="lazy"
              />
              <div>
                <div class="badge-row" style="margin-bottom: 0.25rem;">
                  <span class="badge">${escapeHtml(artist.errId)}</span>
                  <span class="badge">${escapeHtml(artist.yearsActive)}</span>
                  <span class="badge">${stat.albumCount} Albums • ${stat.trackCount} Tracks</span>
                </div>
                <h2 style="font-size: 1.3rem; margin: 0;">${escapeHtml(artist.name)}</h2>
              </div>
            </div>
            <p style="font-size: 0.85rem; font-weight: 700; color: var(--accent-amber); margin: 0 0 0.45rem;">
              ${escapeHtml(artist.tagline)}
            </p>
            <p style="font-size: 0.9rem; color: var(--text-secondary); margin: 0 0 0.65rem;">
              ${escapeHtml(artist.summary)}
            </p>
          </div>
          <div class="btn-row">
            <a href="/artists/${escapeHtml(artist.slug)}" class="btn btn-primary">
              📖 Read ${escapeHtml(artist.name)} Dossier →
            </a>
            <a href="${escapeHtml(artist.listeningRoomUrl)}" class="btn" target="_blank" rel="noopener noreferrer">
              🎧 Stream on music.raggiesoft.com ↗
            </a>
            ${
              artist.slug === 'the-stardust-engine'
                ? `<a href="https://stardust.raggiesoft.com" class="btn btn-amber" target="_blank" rel="noopener noreferrer">🚀 Cosmic Portal (stardust.raggiesoft.com) ↗</a>`
                : ''
            }
          </div>
        </article>`;
    })
    .join('\n');

  const bodyHtml = `
    <section class="hero-card" aria-labelledby="roster-heading">
      <span class="eyebrow">Engine Room Records • Roster Directory (ERR-001 – ERR-007)</span>
      <h1 id="roster-heading">Official Artist Roster &amp; Band Lore Directory</h1>
      <p class="lead">
        Explore all seven musical projects produced under <strong>Engine Room Records</strong>. Every project links directly to <a href="https://music.raggiesoft.com">RaggieSoft Engine Room</a> for free <strong>128 kbps MP3 streaming &amp; CC BY-SA 4.0 Community Edition downloads</strong>, synchronized lyrics, and optional 320 kbps / Apple Lossless Collector Studio Masters &amp; Story Cinema&trade; presentations, alongside companion novels on <a href="https://books.raggiesoft.com">RaggieSoft Book Reader</a>.
      </p>
    </section>

    <section class="section-block" aria-label="All 7 Engine Room Records Bands">
      <div class="grid-2">
        ${cardsHtml}
      </div>
    </section>
  `;

  return renderDocumentShell({
    title: 'Artist Roster & Band Lore Directory | Engine Room Records',
    description: 'Explore all 7 bands on Engine Room Records: The Stardust Engine, Fractured Prisms, The Paper Wall, Arctic Symphony, Crimson Node, Mana Canvas, and Firelight.',
    canonicalPath: '/artists',
    bodyHtml
  });
}

/**
 * Renders an individual artist lore & discography dossier (`/artists/<slug>`).
 *
 * @param {string} slug - Artist key in `ARTIST_LORE_PROFILES` (e.g., `'fractured-prisms'`).
 * @param {Array<any>} catalog - Full album manifest array from `catalog.json`.
 * @returns {string} Full HTML5 document string for `./dist/artists/<slug>/index.html`.
 */
export function renderArtistDetailPage(slug, catalog) {
  // Guard clause: fail fast at build time if a caller passes a non-existent slug.
  const artist = ARTIST_LORE_PROFILES[slug];
  if (!artist) {
    throw new Error(`Unknown artist slug: ${slug}`);
  }

  // `.filter()` keeps only the albums in `catalog.json` belonging to this artist.
  const artistAlbums = catalog.filter((a) => a.artistSlug === slug);

  // Render each band member object `{ name, role, notes }` into a grid card.
  const membersHtml = artist.members
    .map(
      (m) => `
      <div class="card" style="padding: 1.1rem;">
        <div>
          <h3 style="font-size: 1.05rem; margin: 0 0 0.25rem;">${escapeHtml(m.name)}</h3>
          <p style="font-size: 0.82rem; font-weight: 700; color: var(--accent-primary); margin: 0 0 0.45rem;">
            ${escapeHtml(m.role)}
          </p>
          <p style="font-size: 0.86rem; color: var(--text-secondary); margin: 0;">
            ${escapeHtml(m.notes)}
          </p>
        </div>
      </div>`
    )
    .join('\n');

  // Render each canonical lore pillar `{ title, body }` into an amber-accented card.
  const pillarsHtml = artist.lorePillars
    .map(
      (p) => `
      <article class="card card-accent-amber">
        <div>
          <h3>${escapeHtml(p.title)}</h3>
          <p style="font-size: 0.92rem; color: var(--text-secondary); margin: 0;">
            ${escapeHtml(p.body)}
          </p>
        </div>
      </article>`
    )
    .join('\n');

  // Render release cards with cover art, release year, track count, streaming handoff,
  // live commercial DSP store verification buttons (Spotify, Apple Music, Amazon Music,
  // YouTube Music), and optional CC BY-SA 4.0 128kbps MP3 `.zip` download link.
  const albumsHtml =
    artistAlbums.length > 0
      ? artistAlbums
          .map((album) => {
            const listeningRoomAlbumUrl = `https://music.raggiesoft.com/${album.artistSlug}/${album.slug}`;
            const spotifyAlbumUrl = album.spotifyId ? `https://open.spotify.com/album/${encodeURIComponent(album.spotifyId)}` : '';
            const appleAlbumUrl = album.appleId ? `https://music.apple.com/us/album/${encodeURIComponent(album.appleId)}` : '';
            const amazonAlbumUrl =
              album.amazonId && /^B0[A-Z0-9]{8}$/i.test(String(album.amazonId))
                ? `https://music.amazon.com/albums/${encodeURIComponent(album.amazonId)}`
                : '';
            const youtubeAlbumUrl = album.youtubeId
              ? `https://music.youtube.com/playlist?list=${encodeURIComponent(album.youtubeId)}`
              : '';
            return `
              <article class="card">
                <div>
                  <div style="display: flex; gap: 1rem; align-items: flex-start; margin-bottom: 0.85rem;">
                    <img
                      src="${escapeHtml(album.artwork)}"
                      alt="Album cover for ${escapeHtml(album.title)}"
                      width="76"
                      height="76"
                      style="border-radius: 0.5rem; object-fit: cover; border: 1px solid var(--border-strong); flex-shrink: 0;"
                      loading="lazy"
                    />
                    <div>
                      <div class="badge-row" style="margin-bottom: 0.25rem;">
                        <span class="badge">${escapeHtml(album.year || 'Lore Era')}</span>
                        <span class="badge">${escapeHtml(album.albumTypeLabel || 'Album')}</span>
                        <span class="badge">${Number(album.totalTracksCount || 0)} Tracks</span>
                        ${album.upc ? `<span class="badge">UPC: ${escapeHtml(album.upc)}</span>` : ''}
                      </div>
                      <h3 style="margin: 0 0 0.2rem; font-size: 1.1rem;">${escapeHtml(album.title)}</h3>
                      ${
                        album.subtitle
                          ? `<p style="margin: 0; font-size: 0.8rem; color: var(--accent-amber); font-weight: 700;">${escapeHtml(album.subtitle)}</p>`
                          : ''
                      }
                    </div>
                  </div>
                  <p style="font-size: 0.87rem; color: var(--text-secondary); margin: 0 0 0.75rem;">
                    ${escapeHtml(album.description)}
                  </p>
                </div>
                <div class="btn-row">
                  <a href="${escapeHtml(listeningRoomAlbumUrl)}" class="btn btn-primary" target="_blank" rel="noopener noreferrer">
                    🎧 Stream &amp; Lyrics in Listening Room ↗
                  </a>
                  ${
                    spotifyAlbumUrl
                      ? `<a href="${escapeHtml(spotifyAlbumUrl)}" class="btn" style="padding: 0.45rem 0.75rem; font-size: 0.8rem;" target="_blank" rel="noopener noreferrer">🟢 Spotify ↗</a>`
                      : ''
                  }
                  ${
                    appleAlbumUrl
                      ? `<a href="${escapeHtml(appleAlbumUrl)}" class="btn" style="padding: 0.45rem 0.75rem; font-size: 0.8rem;" target="_blank" rel="noopener noreferrer">🍎 Apple Music ↗</a>`
                      : ''
                  }
                  ${
                    amazonAlbumUrl
                      ? `<a href="${escapeHtml(amazonAlbumUrl)}" class="btn" style="padding: 0.45rem 0.75rem; font-size: 0.8rem;" target="_blank" rel="noopener noreferrer">🛒 Amazon Music ↗</a>`
                      : ''
                  }
                  ${
                    youtubeAlbumUrl
                      ? `<a href="${escapeHtml(youtubeAlbumUrl)}" class="btn" style="padding: 0.45rem 0.75rem; font-size: 0.8rem;" target="_blank" rel="noopener noreferrer">▶️ YouTube Music ↗</a>`
                      : ''
                  }
                  ${
                    album.freeArchiveUrl
                      ? `<a href="${escapeHtml(album.freeArchiveUrl)}" class="btn btn-emerald" download target="_blank" rel="noopener noreferrer">⬇ Free 128kbps MP3 (.zip)</a>`
                      : ''
                  }
                </div>
              </article>`;
          })
          .join('\n')
      : `<div class="callout-box"><p style="margin: 0;">Full discography streaming in <a href="${escapeHtml(artist.listeningRoomUrl)}">RaggieSoft Engine Room</a>.</p></div>`;

  const bodyHtml = `
    <nav aria-label="Breadcrumb" style="margin-bottom: 1rem; font-size: 0.85rem;">
      <a href="/">Engine Room Records</a> &rsaquo; <a href="/artists">Artist Roster</a> &rsaquo; <strong>${escapeHtml(artist.name)}</strong>
    </nav>

    <section class="hero-card" aria-labelledby="artist-heading">
      <div class="artist-header">
        <img
          src="${escapeHtml(artist.logoUrl)}"
          alt="${escapeHtml(artist.name)} emblem"
          class="artist-logo"
          width="72"
          height="72"
        />
        <div>
          <span class="eyebrow">${escapeHtml(artist.errId)} • ${escapeHtml(artist.origin)} • ${escapeHtml(artist.yearsActive)}</span>
          <h1 id="artist-heading" style="margin-bottom: 0.25rem;">${escapeHtml(artist.name)}</h1>
          <p style="margin: 0; font-weight: 700; color: var(--accent-amber);">${escapeHtml(artist.tagline)}</p>
        </div>
      </div>

      <p class="lead" style="margin-top: 1rem;">
        ${escapeHtml(artist.summary)}
      </p>

      <div class="callout-box" style="margin-bottom: 1.25rem;">
        <strong>What Kind of Music Is ${escapeHtml(artist.name)}?</strong>
        <span style="color: var(--text-secondary);"> ${escapeHtml(artist.whatKindOfMusic)}</span>
      </div>

      <div class="btn-row">
        <a href="${escapeHtml(artist.listeningRoomUrl)}" class="btn btn-primary" target="_blank" rel="noopener noreferrer">
          🎧 Listen to ${escapeHtml(artist.name)} in RaggieSoft Engine Room ↗
        </a>
        ${
          artist.slug === 'the-stardust-engine'
            ? `<a href="https://stardust.raggiesoft.com" class="btn btn-amber" target="_blank" rel="noopener noreferrer">🚀 Launch Dedicated Cosmic Portal (stardust.raggiesoft.com) ↗</a>`
            : ''
        }
        ${
          artist.bookReaderUrl
            ? `<a href="${escapeHtml(artist.bookReaderUrl)}" class="btn btn-emerald" target="_blank" rel="noopener noreferrer">📚 Read Companion Novel on Book Reader ↗</a>`
            : ''
        }
        ${
          artist.secondaryBookUrl
            ? `<a href="${escapeHtml(artist.secondaryBookUrl)}" class="btn" target="_blank" rel="noopener noreferrer">📖 ${escapeHtml(artist.secondaryBookTitle)} ↗</a>`
            : ''
        }
        <a href="/dsp-verification/${escapeHtml(artist.slug)}" class="btn">
          🔍 Official DSP &amp; Rights Verification →
        </a>
      </div>
    </section>

    <section class="section-block" aria-labelledby="lore-pillars-heading">
      <div class="section-header">
        <span class="eyebrow">Canonical In-Universe History</span>
        <h2 id="lore-pillars-heading">1. Canonical Band Lore &amp; Sanctuary History</h2>
      </div>
      <div class="grid-3">
        ${pillarsHtml}
      </div>
    </section>

    <section class="section-block" aria-labelledby="members-heading">
      <div class="section-header">
        <span class="eyebrow">Personnel &amp; Roles</span>
        <h2 id="members-heading">2. Band Members &amp; Studio Collective</h2>
      </div>
      <div class="grid-2">
        ${membersHtml}
      </div>
    </section>

    <section class="section-block" aria-labelledby="discog-heading">
      <div class="section-header">
        <span class="eyebrow">RaggieSoft Engine Room Handoff • CC BY-SA 4.0</span>
        <h2 id="discog-heading">3. Discography &amp; Free 128kbps MP3 Archives (${artistAlbums.length} Releases)</h2>
        <p style="margin: 0; color: var(--text-secondary);">
          Select any release below to stream in <a href="${escapeHtml(artist.listeningRoomUrl)}">RaggieSoft Engine Room</a> or download the complete 128kbps MP3 ZIP archive under our <strong>CC BY-SA 4.0</strong> license.
        </p>
      </div>
      <div class="grid-2">
        ${albumsHtml}
      </div>
    </section>
  `;

  // Build Schema.org `sameAs` cross-property & official DSP profile URLs so automated
  // DSP crawlers and search engines verify bidirectional domain-to-artist ownership.
  const artistSameAs = [artist.listeningRoomUrl, `https://engineroom.raggiesoft.com/dsp-verification/${slug}`];
  if (slug === 'the-stardust-engine') {
    artistSameAs.push(
      'https://stardust.raggiesoft.com',
      'https://thestardustengine.com',
      'https://open.spotify.com/artist/7Lr6o5qOo1OgVQGumUjFFT',
      'https://music.apple.com/us/artist/the-stardust-engine/1889194363'
    );
  } else if (slug === 'fractured-prisms') {
    artistSameAs.push('https://fracturedprisms.com');
  }
  for (const al of artistAlbums) {
    if (al.spotifyId) artistSameAs.push(`https://open.spotify.com/album/${al.spotifyId}`);
    if (al.appleId) artistSameAs.push(`https://music.apple.com/us/album/${al.appleId}`);
    if (al.amazonId && /^B0[A-Z0-9]{8}$/i.test(String(al.amazonId))) {
      artistSameAs.push(`https://music.amazon.com/albums/${al.amazonId}`);
    }
    if (al.youtubeId) artistSameAs.push(`https://music.youtube.com/playlist?list=${al.youtubeId}`);
  }
  const artistSubjectOf = [];
  if (artist.bookReaderUrl) {
    artistSubjectOf.push({
      '@type': 'Book',
      url: artist.bookReaderUrl,
      name: `${artist.name} — Companion Narrative`
    });
  }
  if (artist.secondaryBookUrl) {
    artistSubjectOf.push({
      '@type': 'Book',
      url: artist.secondaryBookUrl,
      name: artist.secondaryBookTitle || 'Companion Narrative'
    });
  }

  // Construct page-specific `MusicGroup` and `BreadcrumbList` JSON-LD nodes
  // that `renderDocumentShell()` merges into the `<head>` `@graph` array.
  // Notice the conditional object spread `...(artistSubjectOf.length > 0 ? { subjectOf: ... } : {})`:
  // if `artistSubjectOf` has entries, it adds the `subjectOf` key; otherwise it spreads `{}` (nothing).
  const extraJsonLd = [
    {
      '@type': 'MusicGroup',
      '@id': `https://music.raggiesoft.com/${slug}#artist`,
      name: artist.name,
      url: `https://engineroom.raggiesoft.com/artists/${slug}`,
      image: artist.ogImage,
      logo: artist.logoUrl,
      description: artist.summary,
      genre: artist.primaryGenre,
      foundingLocation: {
        '@type': 'Place',
        name: artist.origin
      },
      recordLabel: {
        '@id': 'https://engineroom.raggiesoft.com/#organization'
      },
      sameAs: artistSameAs,
      member: artist.members.map((m) => ({
        '@type': 'OrganizationRole',
        roleName: m.role,
        member: {
          '@type': 'Person',
          name: m.name
        }
      })),
      album: artistAlbums.map((al) => ({
        '@type': 'MusicAlbum',
        '@id': `https://music.raggiesoft.com/${al.artistSlug}/${al.slug}#album`,
        name: al.title,
        url: `https://music.raggiesoft.com/${al.artistSlug}/${al.slug}`,
        image: al.artwork
      })),
      ...(artistSubjectOf.length > 0 ? { subjectOf: artistSubjectOf } : {})
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: 'Engine Room Records',
          item: 'https://engineroom.raggiesoft.com'
        },
        {
          '@type': 'ListItem',
          position: 2,
          name: 'Artist Roster',
          item: 'https://engineroom.raggiesoft.com/artists'
        },
        {
          '@type': 'ListItem',
          position: 3,
          name: artist.name,
          item: `https://engineroom.raggiesoft.com/artists/${slug}`
        }
      ]
    }
  ];

  return renderDocumentShell({
    title: `${artist.name} | Lore & Discography | Engine Room Records`,
    description: `${artist.name} (${artist.primaryGenre}): ${artist.summary}`.slice(0, 155),
    canonicalPath: `/artists/${slug}`,
    ogImage: artist.ogImage,
    ogType: 'profile',
    extraJsonLd,
    bodyHtml
  });
}

/**
 * Renders `/commercial-licensing` page.
 * @returns {string}
 */
export function renderCommercialLicensingPage() {
  const bodyHtml = `
    <section class="hero-card" aria-labelledby="lic-heading">
      <span class="eyebrow">B2B Synchronization &amp; Broadcast Clearance</span>
      <h1 id="lic-heading">Commercial Synchronization Licensing</h1>
      <p class="lead">
        All music published under <strong>Engine Room Records</strong> is 100% independently owned by <strong>Michael P. Ragsdale</strong> (both Master Recording and Musical Composition / Publishing) with zero third-party sample encumbrances—enabling rapid, one-stop clearance.
      </p>
      <div class="btn-row">
        <a href="https://raggiesoft.com/raggiesoft-media/licensing/commercial" class="btn btn-primary">
          📄 Request Commercial Sync License on RaggieSoft.com →
        </a>
        <a href="/dsp-verification" class="btn">
          🔍 View ISRC &amp; Chain-of-Custody Ledger →
        </a>
      </div>
    </section>

    <section class="section-block" aria-labelledby="tiers-heading">
      <div class="section-header">
        <span class="eyebrow">Two-Tier &ldquo;Ghosts&rdquo; Licensing Model</span>
        <h2 id="tiers-heading">128 kbps MP3 Community CC BY-SA 4.0 vs. Collector Masters &amp; B2B Sync</h2>
      </div>
      <div class="grid-2">
        <article class="card card-accent-emerald">
          <span class="badge" style="margin-bottom: 0.5rem;">Free Community Tier • CC BY-SA 4.0</span>
          <h3>128 kbps MP3 Community Editions, Lyrics &amp; Studio Prompts</h3>
          <p style="font-size: 0.92rem; color: var(--text-secondary);">
            Inspired by Nine Inch Nails&rsquo; <em>Ghosts I&ndash;IV</em>, every playable <strong>128 kbps MP3</strong> stream, <code>*-free-archive.zip</code> album bundle, human-authored lyric sheet, and <code>/suno-prompts/</code> recreation sheet hosted on <a href="https://music.raggiesoft.com">music.raggiesoft.com</a> is freely downloadable, shareable, and remixable under <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a> with attribution to <strong>Michael P. Ragsdale / Engine Room Records</strong>. (Higher-bitrate 320 kbps MP3, V0, OGG, Apple Lossless, FLAC, and WAV Collector Studio Masters and <strong>Story Cinema&trade;</strong> presentations are <strong>All Rights Reserved</strong> Personal-Use Collector Editions.)
          </p>
        </article>
        <article class="card card-accent-amber">
          <span class="badge" style="margin-bottom: 0.5rem;">Proprietary Commercial Sync Tier</span>
          <h3>Direct B2B Synchronization &amp; Studio Master Waiver</h3>
          <p style="font-size: 0.92rem; color: var(--text-secondary);">
            For film, television, commercial video games, advertising, or proprietary broadcast productions that cannot comply with CC BY-SA 4.0's ShareAlike requirement—or that require 320 kbps, Apple Lossless, FLAC, or uncompressed 24-bit WAV studio masters—Michael P. Ragsdale issues direct, non-exclusive commercial synchronization licenses via <a href="https://raggiesoft.com/raggiesoft-media/licensing/commercial">RaggieSoft Media Commercial Licensing</a>.
          </p>
        </article>
      </div>
    </section>
  `;

  return renderDocumentShell({
    title: 'Commercial Synchronization Licensing | Engine Room Records',
    description: 'Non-exclusive commercial synchronization clearances for Film, TV, Games, and Broadcast across the Engine Room Records catalog.',
    canonicalPath: '/commercial-licensing',
    bodyHtml
  });
}

/**
 * Renders `/dsp-verification` page with interactive & print-ready catalog table,
 * plus full support for `?artist=`, `?album=`, and `?track=` URL query parameters
 * used by Cloudflare DSP verification redirects (`fracturedprisms.com/dsp-verification`,
 * `thestardustengine.com/dsp-verification`, etc.) and DistroKid/Spotify/Apple Music review links.
 * @param {any} masterCatalog
 * @returns {string}
 */
/**
 * Resolves the authoritative version-qualified title for a recording in `master-catalog.json`
 * (for example, distinguishing `"The Promise (Corporate Demo)"` [`QZTBA2678359`] from
 * `"The Promise (Sabotage Demo)"` [`QZTBA2678360`] on *Neon Hearts*).
 *
 * @param {any} item - Raw track entry from `master-catalog.json`.
 * @returns {string} Full version-disambiguated display title.
 */
export function resolveAuthoritativeTrackTitle(item) {
  const tagged = String(item?.taggedTitle || '').trim();
  if (tagged) return tagged;
  const base = String(item?.trackTitle || '').trim();
  const ver = String(item?.trackVersion || '').trim();
  if (ver && !base.toLowerCase().includes(ver.toLowerCase())) {
    return `${base} (${ver})`;
  }
  return base;
}

export function renderDspVerificationPage(masterCatalog, preselectedArtistSlug = '', catalog = []) {
  // Defensive normalization: ensure `allTracks` and `allAlbums` are always Arrays.
  const allTracks = Array.isArray(masterCatalog) ? masterCatalog : [];
  const allAlbums = Array.isArray(catalog) ? catalog : [];

  // Authoritative 8-artist roster dictionary (build-time source of truth).
  const REGISTERED_ROSTER_NAMES = {
    'the-stardust-engine': 'The Stardust Engine',
    'fractured-prisms': 'Fractured Prisms',
    'the-paper-wall': 'The Paper Wall',
    'the-arctic-symphony-project': 'The Arctic Symphony Project',
    'crimson-node': 'Crimson Node',
    'mana-canvas': 'Mana Canvas',
    'the-hoshizora-ensemble': 'The Hoshizora Ensemble',
    'firelight': 'Firelight'
  };

  // Count occurrences of each era-positional `err_id` (`ERR-<Roster>-<EraYear>-<DiscTrack>`)
  // across the full 823-track catalog so multi-album narrative years (e.g. 1997 Hard Reset
  // vs. 1997 Forger Nation War Chest) display explicit release-scope disambiguation while
  // retaining 100% of historical `err_id` values untouched.
  const errIdCounts = new Map();
  for (const t of allTracks) {
    const code = String(t.err_id || 'ERR');
    errIdCounts.set(code, (errIdCounts.get(code) || 0) + 1);
  }

  // Extract all commercial DSP-distributed albums (with live UPCs / store IDs) from `catalog.json`
  // so prose summaries, static per-artist dossiers, and dynamic `?artist=` claim banners
  // always reflect exact live UPCs and clickable Spotify / Apple / Amazon / YouTube links!
  const dspReleases = allAlbums
    .filter((al) => Boolean(al.upc || al.spotifyId || al.appleId))
    .map((al) => {
      const aSlug = String(al.artistSlug || '');
      const alSlug = String(al.slug || '');
      const validAmazonAsin =
        al.amazonId && /^B0[A-Z0-9]{8}$/i.test(String(al.amazonId)) ? String(al.amazonId) : '';
      return {
        artistSlug: aSlug,
        artistName: REGISTERED_ROSTER_NAMES[aSlug] || String(al.artist || ''),
        albumSlug: alSlug,
        albumTitle: String(al.title || ''),
        upc: String(al.upc || ''),
        releaseDate: String(al.datePublished || ''),
        trackCount: Number(al.totalTracksCount || 0),
        spotifyId: String(al.spotifyId || ''),
        appleId: String(al.appleId || ''),
        amazonId: validAmazonAsin,
        youtubeId: String(al.youtubeId || ''),
        spotifyUrl: al.spotifyId ? `https://open.spotify.com/album/${encodeURIComponent(al.spotifyId)}` : '',
        appleUrl: al.appleId ? `https://music.apple.com/us/album/${encodeURIComponent(al.appleId)}` : '',
        amazonUrl: validAmazonAsin ? `https://music.amazon.com/albums/${encodeURIComponent(validAmazonAsin)}` : '',
        youtubeUrl: al.youtubeId ? `https://music.youtube.com/playlist?list=${encodeURIComponent(al.youtubeId)}` : '',
        listeningRoomUrl: `https://music.raggiesoft.com/${encodeURIComponent(aSlug)}/${encodeURIComponent(alSlug)}`
      };
    });

  // Look up dynamic live UPCs for Fractured Prisms and Crimson Node from `catalog.json`
  // (preventing stale hardcoded UPC drift in the top chain-of-custody overview).
  const carnabyRelease = dspReleases.find((r) => r.artistSlug === 'fractured-prisms' && r.albumSlug === '1983-carnaby-street');
  const crimsonRelease = dspReleases.find((r) => r.artistSlug === 'crimson-node' && r.albumSlug === '2002-crimson-node');
  const carnabyUpc = carnabyRelease?.upc || '825393798187';
  const crimsonUpc = crimsonRelease?.upc || '700978540606';
  const commercialTrackCount = allTracks.filter((t) => Boolean(String(t.albumUPC || '').trim())).length;

  // Optional server-authoritative static per-artist mode (`/dsp-verification/<artistSlug>`):
  // If `preselectedArtistSlug` is a registered roster key, pre-render the Artist Direct
  // Claim Callout, live DSP releases table, and pre-filtered track rows at compile time!
  const staticArtistName = preselectedArtistSlug ? REGISTERED_ROSTER_NAMES[preselectedArtistSlug] || '' : '';
  const flatTracks = staticArtistName
    ? allTracks.filter((t) => String(t.artistSlug || '') === preselectedArtistSlug)
    : allTracks;
  const staticArtistDspReleases = staticArtistName
    ? dspReleases.filter((r) => r.artistSlug === preselectedArtistSlug)
    : [];
  let rowsHtml = '';
  let totalTracks = allTracks.length;
  let shownTracks = flatTracks.length;

  // Pre-render the static per-artist Live DSP Releases table for `/dsp-verification/<artistSlug>`
  // (also hydrated dynamically via pure DOM nodes in `err-client.js` when visiting `?artist=<slug>`).
  const renderStaticDspReleasesHtml = (releases, artistDisplay) => {
    if (!artistDisplay) return '';
    if (releases.length === 0) {
      return `<div class="card" style="padding: 0.85rem; margin-top: 0.75rem; font-size: 0.85rem; color: var(--text-secondary);">
        <strong>Commercial DSP Delivery Status:</strong> <em>${escapeHtml(artistDisplay)}</em> is currently distributed directly as a first-party web archive on <a href="https://music.raggiesoft.com/${encodeURIComponent(preselectedArtistSlug)}">music.raggiesoft.com</a> (registered under US ISRC Prefix <code>QTAHP</code>) with zero external commercial DSP releases delivered yet.
      </div>`;
    }
    const relRows = releases
      .map((rel) => {
        const storeBtns = [
          rel.spotifyUrl
            ? `<a href="${escapeHtml(rel.spotifyUrl)}" class="btn" style="padding: 0.22rem 0.55rem; font-size: 0.75rem;" target="_blank" rel="noopener noreferrer">🟢 Spotify ↗</a>`
            : '',
          rel.appleUrl
            ? `<a href="${escapeHtml(rel.appleUrl)}" class="btn" style="padding: 0.22rem 0.55rem; font-size: 0.75rem;" target="_blank" rel="noopener noreferrer">🍎 Apple ↗</a>`
            : '',
          rel.amazonUrl
            ? `<a href="${escapeHtml(rel.amazonUrl)}" class="btn" style="padding: 0.22rem 0.55rem; font-size: 0.75rem;" target="_blank" rel="noopener noreferrer">🛒 Amazon ↗</a>`
            : '',
          rel.youtubeUrl
            ? `<a href="${escapeHtml(rel.youtubeUrl)}" class="btn" style="padding: 0.22rem 0.55rem; font-size: 0.75rem;" target="_blank" rel="noopener noreferrer">▶️ YouTube ↗</a>`
            : ''
        ]
          .filter(Boolean)
          .join(' ');
        const relDateDisplay = rel.releaseDate || String(new Date().getFullYear());
        const relYearMatch = String(relDateDisplay).match(/^(\d{4})/);
        const relPAndCYear = relYearMatch ? relYearMatch[1] : String(new Date().getFullYear());
        return `<tr>
          <td><strong>${escapeHtml(rel.albumTitle)}</strong><div style="font-size: 0.75rem; color: var(--text-secondary);">${rel.trackCount} Tracks • Released ${escapeHtml(relDateDisplay)}</div></td>
          <td><code>${escapeHtml(rel.upc)}</code></td>
          <td style="font-size: 0.78rem; color: var(--text-secondary);">Songwriter: <strong>Michael P. Ragsdale</strong><br>&copy; &amp; &#8471; ${escapeHtml(relPAndCYear)} Engine Room Records</td>
          <td class="no-print" style="display: flex; gap: 0.3rem; flex-wrap: wrap;">${storeBtns}</td>
        </tr>`;
      })
      .join('');
    return `<div style="margin-top: 0.85rem;">
      <div style="font-size: 0.8rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.04em; color: var(--accent-amber); margin-bottom: 0.4rem;">
        Verified Live Commercial DSP Releases for ${escapeHtml(artistDisplay)} (${releases.length} ${releases.length === 1 ? 'Release' : 'Releases'})
      </div>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th scope="col">Release Title &amp; Date</th>
              <th scope="col">12-Digit UPC</th>
              <th scope="col">DSP Credits &amp; P/C-Line</th>
              <th scope="col" class="no-print">Live Store Links</th>
            </tr>
          </thead>
          <tbody>${relRows}</tbody>
        </table>
      </div>
    </div>`;
  };

  // Serialize an authoritative, script-safe JSON registry snapshot of `master-catalog.json`
  // + live `dspReleases` embedded in `<script id="err-dsp-trusted-registry" type="application/json">`.
  const trustedRegistryPayload = serializeSafeJsonForScript({
    tracks: allTracks.map((item) => {
      const aSlug = String(item.artistSlug || '');
      const alSlug = String(item.albumSlug || '');
      const trSlug = String(item.trackSlug || '');
      const errCode = String(item.err_id || 'ERR');
      return {
        entryKey: `${aSlug}/${alSlug}/${trSlug}`,
        artistSlug: aSlug,
        artistName: REGISTERED_ROSTER_NAMES[aSlug] || String(item.artistPersona || ''),
        albumSlug: alSlug,
        albumTitle: String(item.albumTitle || ''),
        trackSlug: trSlug,
        trackTitle: resolveAuthoritativeTrackTitle(item),
        baseTitle: String(item.trackTitle || ''),
        trackVersion: String(item.trackVersion || ''),
        errId: errCode,
        errIdShared: (errIdCounts.get(errCode) || 0) > 1,
        isrc: String(item.isrc || 'Pending'),
        upc: String(item.albumUPC || ''),
        distributor: String(item.distributor || 'DistroKid'),
        clearance: String(item.aiClearance || 'Suno Commercial Pro Plan'),
        releaseDate: String(item.realReleaseDate || '')
      };
    }),
    dspReleases
  });

  /**
   * Converts a `master-catalog.json` `trackSlug` (e.g. `1-01-the-hollow-square.mp3`)
   * into the clean Listening Room song route slug (`the-hollow-square`):
   *   1. `.toLowerCase()` normalizes casing.
   *   2. `.replace(/\.mp3$/i, '')` strips any trailing `.mp3` extension.
   *   3. `.replace(/^\d+-\d+-/, '')` strips multi-disc prefixes like `1-01-`.
   *   4. `.replace(/^\d+-/, '')` strips single-disc track prefixes like `01-`.
   *
   * @param {string} raw
   * @returns {string}
   */
  const toCanonicalSongSlug = (raw) =>
    String(raw || '')
      .toLowerCase()
      .replace(/\.mp3$/i, '')
      .replace(/^\d+-\d+-/, '')
      .replace(/^\d+-/, '');

  // Pre-render one `<tr>` table row per registered track in `master-catalog.json`.
  // Each `<tr>` carries structured `data-*` attributes (`data-artist`, `data-album`,
  // `data-track`, `data-isrc`, `data-upc`, etc.) so `/assets/err-client.js` can
  // instantaneously filter rows and populate DSP Claim / Single-Track Affidavit cards
  // in the browser without making any network requests.
  for (const item of flatTracks) {
    const artistSlug = String(item.artistSlug || '');
    const albumSlug = String(item.albumSlug || '');
    const trackSlug = String(item.trackSlug || '');
    const entryKey = `${artistSlug}/${albumSlug}/${trackSlug}`;
    const errCode = String(item.err_id || 'ERR');
    const isSharedErrId = (errIdCounts.get(errCode) || 0) > 1;
    const displayTitle = resolveAuthoritativeTrackTitle(item);
    const trackVersion = String(item.trackVersion || '').trim();
    const rawIsrc = String(item.isrc || '').trim();
    const hasAssignedIsrc = Boolean(rawIsrc && rawIsrc !== 'Pending');
    const rawUpc = String(item.albumUPC || '').trim();
    const hasCommercialUpc = Boolean(rawUpc);
    const canonicalSongSlug = toCanonicalSongSlug(trackSlug);
    const listeningRoomUrl = `https://music.raggiesoft.com/${encodeURIComponent(artistSlug)}/${encodeURIComponent(albumSlug)}/${encodeURIComponent(canonicalSongSlug)}`;
    const affidavitUrl = `/dsp-verification?artist=${encodeURIComponent(artistSlug)}&album=${encodeURIComponent(albumSlug)}&track=${encodeURIComponent(trackSlug)}`;
    const errDecoderHref = isSharedErrId
      ? `/isrc?code=${encodeURIComponent(errCode)}&album=${encodeURIComponent(albumSlug)}&track=${encodeURIComponent(trackSlug)}`
      : `/isrc?code=${encodeURIComponent(errCode)}`;
    rowsHtml += `
      <tr
        data-entry-key="${escapeHtml(entryKey)}"
        data-artist="${escapeHtml(artistSlug)}"
        data-artist-name="${escapeHtml(item.artistPersona || '')}"
        data-album="${escapeHtml(albumSlug)}"
        data-album-title="${escapeHtml(item.albumTitle || '')}"
        data-track="${escapeHtml(trackSlug)}"
        data-track-title="${escapeHtml(displayTitle)}"
        data-track-version="${escapeHtml(trackVersion)}"
        data-err-id="${escapeHtml(errCode)}"
        data-isrc="${escapeHtml(hasAssignedIsrc ? rawIsrc : 'Pending')}"
        data-upc="${escapeHtml(rawUpc || 'Web-Only Archive')}"
        data-has-upc="${hasCommercialUpc ? 'true' : 'false'}"
        data-distributor="${escapeHtml(item.distributor || 'DistroKid')}"
        data-clearance="${escapeHtml(item.aiClearance || 'Suno Commercial Pro Plan')}"
        data-release-date="${escapeHtml(item.realReleaseDate || '')}"
      >
        <td>
          <a href="${escapeHtml(errDecoderHref)}" title="Inspect Catalog Number ${escapeHtml(errCode)} (${escapeHtml(entryKey)}) in the ISRC &amp; Catalog Decoder" style="text-decoration: none;"><code style="color: var(--accent-primary);">${escapeHtml(errCode)}</code></a>
          ${
            isSharedErrId
              ? `<div style="font-size: 0.68rem; color: var(--text-muted); font-family: monospace; margin-top: 0.15rem;" title="Release-scoped positional ERR-ID disambiguated by album slug">${escapeHtml(albumSlug)}</div>`
              : ''
          }
        </td>
        <td>${
          hasAssignedIsrc
            ? `<a href="/isrc?code=${encodeURIComponent(rawIsrc)}" title="Inspect ISRC ${escapeHtml(rawIsrc)} in the ISRC &amp; Catalog Decoder" style="text-decoration: none;"><code style="color: var(--accent-amber); font-weight: 700;">${escapeHtml(rawIsrc)}</code></a>`
            : `<span style="color: var(--text-muted); font-size: 0.8rem;" title="First-party web archive recording — ISRC minted prior to commercial DSP delivery">Pending</span>`
        }</td>
        <td>
          <strong><a href="${escapeHtml(affidavitUrl)}" style="color: var(--accent-primary); text-decoration: none;">${escapeHtml(displayTitle)}</a></strong>
          ${trackVersion ? ` <span class="badge" style="font-size: 0.68rem; padding: 0.12rem 0.42rem;">${escapeHtml(trackVersion)}</span>` : ''}
          <div style="font-size: 0.78rem; color: var(--text-secondary);">${
            hasCommercialUpc
              ? `UPC: <code>${escapeHtml(rawUpc)}</code>`
              : `<span class="badge" style="font-size: 0.68rem; padding: 0.1rem 0.4rem;">Web-Only Archive (Non-DSP)</span>`
          } • ${escapeHtml(item.realReleaseDate || '')}</div>
        </td>
        <td>
          <a href="/dsp-verification?artist=${encodeURIComponent(artistSlug)}" style="color: var(--text-primary); font-weight: 600; text-decoration: none;">${escapeHtml(item.artistPersona || '')}</a>
          <div style="font-size: 0.78rem; color: var(--text-secondary);">${escapeHtml(item.albumTitle || '')}</div>
        </td>
        <td>
          <span class="badge">${escapeHtml(item.distributor || 'DistroKid')}</span>
          <div style="font-size: 0.76rem; color: var(--text-secondary); margin-top: 0.2rem;">${escapeHtml(item.aiClearance || 'Suno Commercial Pro')}</div>
        </td>
        <td class="no-print" style="display: flex; gap: 0.35rem; flex-wrap: wrap;">
          <a href="${escapeHtml(listeningRoomUrl)}" class="btn" style="padding: 0.3rem 0.65rem; font-size: 0.78rem;" target="_blank" rel="noopener noreferrer">🎧 Audio ↗</a>
          <a href="${escapeHtml(affidavitUrl)}" class="btn" style="padding: 0.3rem 0.65rem; font-size: 0.78rem;">📄 Affidavit</a>
        </td>
      </tr>`;
  }

  const bodyHtml = `
    <section class="hero-card" aria-labelledby="dsp-heading">
      <span class="eyebrow">Administrative Chain-of-Custody &amp; Copyright Dossier</span>
      <h1 id="dsp-heading">DSP Identity, ISRC &amp; Commercial Rights Verification</h1>
      <p class="lead">
        Official verification portal for Digital Service Providers and our Sole Authorized Distributor (<strong>DistroKid</strong>, plus Spotify for Artists, Apple Music for Artists, Amazon Music, and YouTube Music) confirming that <strong>Michael P. Ragsdale</strong> (<code>dsp.operations@engineroom-records.com</code>) is the sole real-world human owner, songwriter, copyright holder, and commercial rights registrant for all artist profiles and releases under the <strong>Engine Room Records</strong> imprint (${totalTracks} registered works).
      </p>
      <div class="btn-row no-print">
        <button type="button" class="btn btn-primary" id="dsp-print-btn" data-dsp-print="true">
          🖨️ Print / Save Official PDF Verification Dossier
        </button>
        <a href="/isrc" class="btn btn-amber">
          🏷️ Official US ISRC Prefix Explainer (QTAHP) →
        </a>
        <a href="/dsp-verification" class="btn" id="dsp-reset-filter-btn" style="${staticArtistName ? 'display: inline-flex;' : 'display: none;'}">
          🔄 View Full Master Catalog (${totalTracks} Tracks)
        </a>
        <a href="/data/master-catalog.json" class="btn" target="_blank" rel="noopener noreferrer">
          📦 Raw JSON Ledger (master-catalog.json) ↗
        </a>
      </div>
    </section>

    <script id="err-dsp-trusted-registry" type="application/json">${trustedRegistryPayload}</script>

    <!-- Anti-Spoofing Guardrail Callout (Shown ONLY if URL query params fail validation or match zero catalog works) -->
    <section id="dsp-unverified-query-section" class="section-block" style="display: none;" role="alert" aria-live="assertive">
      <div class="callout-box card-accent-rose" style="border-width: 2px;">
        <span class="eyebrow">Unrecognized Verification Query • No Claim Asserted</span>
        <h2 id="dsp-unverified-query-title" style="font-size: 1.25rem; margin-bottom: 0.45rem;">Artist Not Found in Official Engine Room Records Registry — No Claim Asserted</h2>
        <p id="dsp-unverified-query-body" style="font-size: 0.92rem; color: var(--text-secondary); margin: 0 0 0.65rem;">
          The requested URL parameter does not match an existing registered artist persona, release, or sound recording in the authoritative Engine Room Records master catalog. Michael P. Ragsdale / Engine Room Records asserts NO claim of ownership, authorship, or distribution authority over unrecognized or third-party artist identities, releases, or recordings.
        </p>
        <div class="btn-row no-print" style="margin-top: 0.5rem;">
          <a href="/dsp-verification" class="btn btn-primary" style="padding: 0.4rem 0.85rem; font-size: 0.82rem;">
            🔄 Reset Filter &amp; View All ${totalTracks} Verified Works
          </a>
        </div>
      </div>
    </section>

    <!-- Server-Authoritative & Client-Verified Artist Direct Claim Callout -->
    <section id="dsp-artist-claim-section" class="section-block" style="${staticArtistName ? 'display: block;' : 'display: none;'}" aria-live="polite">
      <div class="callout-box card-accent-amber" style="border-width: 2px;">
        <span class="eyebrow">DSP Artist Profile Claim Verification</span>
        <h2 id="dsp-artist-claim-title" style="font-size: 1.35rem; margin-bottom: 0.5rem;">${staticArtistName ? `Direct Artist Profile Claim Verification: ${escapeHtml(staticArtistName)}` : 'Notice to Platform Verification Teams'}</h2>
        <p id="dsp-artist-claim-body" style="font-size: 0.95rem; margin-bottom: 0.75rem;">${
          staticArtistName
            ? `<strong>Notice to Platform Verification Teams (DistroKid, Apple Music for Artists, Spotify for Artists, Amazon Music for Artists, YouTube Music):</strong> You have been routed to this official Engine Room Records verification ledger via an authenticated domain or claim link for <strong>${escapeHtml(staticArtistName)}</strong>. This confirms that <strong>Michael P. Ragsdale</strong> (<code>dsp.operations@engineroom-records.com</code>) is the sole human creator, songwriter, producer, and 100% legal rights holder authorized to claim, distribute, and administer the official artist profile and catalog for <strong>${escapeHtml(staticArtistName)}</strong> via DistroKid across all DSPs.`
            : ''
        }</p>
        <div class="grid-3" style="font-size: 0.86rem;">
          <div class="card" style="padding: 0.85rem;">
            <strong>Legal Owner &amp; Claimant</strong>
            <div style="color: var(--text-secondary);">Michael P. Ragsdale (Sole Proprietor)<br><a href="mailto:dsp.operations@engineroom-records.com">dsp.operations@engineroom-records.com</a></div>
          </div>
          <div class="card" style="padding: 0.85rem;">
            <strong>Record Imprint &amp; Verified Domains</strong>
            <div style="color: var(--text-secondary);">Engine Room Records (Real-World Brand)<br><a href="https://engineroom-records.com/">engineroom-records.com</a> • <a href="https://raggiesoft.com">*.raggiesoft.com</a> • <a href="https://thestardustengine.com">thestardustengine.com</a> • <a href="https://fracturedprisms.com">fracturedprisms.com</a> • <a href="https://michaelpragsdale.com">michaelpragsdale.com</a></div>
          </div>
          <div class="card" style="padding: 0.85rem;">
            <strong>US ISRC Agency &amp; Distribution</strong>
            <div style="color: var(--text-secondary);">US ISRC Prefix: <a href="/isrc"><code>QTAHP</code> (Reg. ID <code>185611</code>)</a><br>DistroKid (Sole Authorized Distributor) • 100% Master &amp; Publishing</div>
          </div>
        </div>
        <div id="dsp-artist-releases-box">${renderStaticDspReleasesHtml(staticArtistDspReleases, staticArtistName)}</div>
      </div>
    </section>

    <!-- Dynamic Single-Track Affidavit View (Populated when ?artist=...&album=...&track=... is present) -->
    <section id="dsp-track-affidavit-section" class="section-block" style="display: none;" aria-live="polite">
      <div class="hero-card card-accent-emerald" style="border: 2px solid var(--accent-emerald);">
        <span class="eyebrow">Official Track-Level Chain-of-Custody Affidavit</span>
        <h2 id="dsp-affidavit-track-title" style="font-size: 1.5rem; margin-bottom: 0.35rem;">Track Verification Affidavit</h2>
        <p id="dsp-affidavit-subtitle" class="lead" style="font-size: 1rem; margin-bottom: 1rem;"></p>
        <div class="grid-2" id="dsp-affidavit-details" style="margin-bottom: 1rem;"></div>
        <div class="callout-box" style="margin-bottom: 0;">
          <strong>Declaration of Commercial Rights &amp; Origin:</strong>
          <p style="margin: 0.35rem 0 0; font-size: 0.9rem; color: var(--text-secondary);">
            I, <strong>Michael P. Ragsdale</strong> (<code>dsp.operations@engineroom-records.com</code> • Official US ISRC Agency Registrant ID <code>185611</code>, Allocated Prefix <code>QTAHP</code>), hereby certify under penalty of perjury that I am the sole creator, producer, and legal owner of this sound recording and underlying composition. All generative audio components were synthesized under an active, paid commercial <strong>Suno Pro / Premier Studio</strong> subscription granting 100% commercial ownership and monetization clearance, combined with human lyric authoring, phonetic arrangement, and local digital signal processing (DSP) mastering.
          </p>
        </div>
      </div>
    </section>

    <section class="section-block" aria-labelledby="affidavit-heading">
      <div class="callout-box card-accent-emerald">
        <h2 id="affidavit-heading" style="font-size: 1.2rem; margin-bottom: 0.5rem;">Official Chain-of-Custody &amp; Dual Timelines Statement for Content Review Teams</h2>
        <ul style="margin: 0; padding-left: 1.3rem; font-size: 0.9rem; color: var(--text-secondary); display: grid; gap: 0.45rem;">
          <li><strong>Real-World Owner, Claimant &amp; Authorized Domain Matrix:</strong> Michael P. Ragsdale (<a href="https://engineroom-records.com/">engineroom-records.com</a> / <a href="https://engineroom.raggiesoft.com">engineroom.raggiesoft.com</a> / <a href="https://raggiesoft.com">raggiesoft.com</a> / <a href="https://thestardustengine.com">thestardustengine.com</a> / <a href="https://fracturedprisms.com">fracturedprisms.com</a> / <a href="https://michaelpragsdale.com">michaelpragsdale.com</a>) • Official DistroKid &amp; DSP Operations Contact: <a href="mailto:dsp.operations@engineroom-records.com">dsp.operations@engineroom-records.com</a> (accounts authenticated under <code>@engineroom-records.com</code>, <code>@raggiesoft.com</code>, or <code>@michaelpragsdale.com</code> all belong directly to Michael P. Ragsdale).</li>
          <li data-multi-artist-roster-note="true"><strong>Sole Authorized Distributor (DistroKid) &amp; Active DSP Roster Verification (${dspReleases.length} Live DSP Releases):</strong> The <strong>DistroKid</strong> account registered to <strong>Michael Ragsdale</strong> (<code>dsp.operations@engineroom-records.com</code>) is the sole entity authorized by the copyright owner to claim, administer, and distribute all 8 Engine Room Records artist profiles to DSPs—including all 5 roster artists with active DSP profiles: (1) <strong>The Stardust Engine</strong> (Spotify Artist ID <code>7Lr6o5qOo1OgVQGumUjFFT</code> • Apple Music ID <code>1889194363</code> • <a href="https://thestardustengine.com">thestardustengine.com</a>); (2) <strong>The Paper Wall</strong> (Spotify Album IDs <code>3AXeGI3wpwpBjfpm1Ansnr</code>, <code>5A9hnaTMfrF7p99uyAR5AG</code>, <code>5N0GMm7fd7cPms8jqlYh6M</code>, <code>5lxSx8MezosR2RUNyBQAgB</code>, <code>7GyxW6QnkarySeooPmEkCs</code>); (3) <strong>Fractured Prisms</strong> (<em>Carnaby Street</em> — Spotify Album ID <code>4G2HvFggcDQf4q3vomSHH6</code> • Apple Music ID <code>1895041529</code> • Amazon Music ID <code>B0GXQPCTM6</code> • UPC <code>${escapeHtml(carnabyUpc)}</code> • <a href="https://fracturedprisms.com">fracturedprisms.com</a>); (4) <strong>Crimson Node</strong> (<em>Crimson Node</em> — Spotify Album ID <code>448KLGl3955P1ywJXhTmII</code> • Apple Music ID <code>6809679637</code> • UPC <code>${escapeHtml(crimsonUpc)}</code>); and (5) <strong>Mana Canvas</strong> (<em>Runebreaker</em> — Spotify Album ID <code>3NmbtTmm70oBp5oIR8kFZG</code> • Apple Music ID <code>6821775434</code> • Amazon Music ID <code>B0HMPHJB3C</code> • UPC <code>700521520499</code> • 23 DistroKid-assigned ISRCs within <code>QTA7V2622545</code>–<code>QTA7V2622568</code>, with <code>QTA7V2622563</code> unallocated in aggregator pool)—as well as <strong>Firelight</strong>, <strong>The Arctic Symphony Project</strong>, and <strong>The Hoshizora Ensemble</strong>.</li>
          <li><strong>Official US ISRC Agency Registrant Allocation &amp; Identifier Hierarchy (<a href="/isrc">Read Full QTAHP ISRC Architecture &amp; Registry →</a>):</strong> Registrant Name: <strong>Michael Ragsdale</strong> • Registrant ID: <code>185611</code> • Allocated US ISRC Prefix: <strong><a href="/isrc"><code>QTAHP</code></a></strong> (Allocated <code>2026-10-20 02:02:28 UTC</code> via <a href="https://usisrc.org" target="_blank" rel="noopener noreferrer">US ISRC Agency</a> to <code>dsp.operations@engineroom-records.com</code>). Direct first-party recordings mint sequential ISRCs under <code>QTAHP26xxxxx</code> alongside preserved aggregator-assigned <code>QZW...</code> / <code>QZR...</code> / <code>QZT...</code> / <code>QTA7V...</code> / <code>QTA7X...</code> / <code>QTAEZ...</code> ISRCs. Catalog codes formatted as <code>ERR-&lt;Roster&gt;-&lt;EraYear&gt;-&lt;DiscTrack&gt;</code> are release-era positional identifiers retained 1:1 with embedded audio tags, while each individual catalog entry is globally uniquely keyed by its 12-character <strong>ISRC</strong> and <strong>Composite Entry Key</strong> (<code>&lt;artistSlug&gt;/&lt;albumSlug&gt;/&lt;trackSlug&gt;</code>).</li>
          <li><strong>Record Imprint Name:</strong> Engine Room Records (Real-world brand name; <em>Engine Room Records, LLC</em> is strictly a work of fiction).</li>
          <li><strong>Dual Timelines Policy (1976–2016 Lore Eras vs. 2026 Real-World Production):</strong> Historical dates displayed in album URLs and narrative descriptions (e.g., <strong>2001</strong> for <em>Midnight Drivers</em> and <strong>2011</strong> for <em>Starfield Calibration</em>) represent fictional <strong>In-Universe Narrative Lore Eras</strong> within the Ocean View Archives Rock Opera universe. <strong>100% of all sound recordings, lyrics, melodies, and masters were created and produced in 2026</strong> by Michael P. Ragsdale.</li>
          <li data-stardust-only-note="true"${staticArtistName && preselectedArtistSlug !== 'the-stardust-engine' ? ' style="display: none;"' : ''}><strong>First-Party Remaster Chain of Custody (<em>&ldquo;The Horizon Line&rdquo;</em> • DistroKid Ref: Z0MB5RT4):</strong> (1) Michael P. Ragsdale&rsquo;s original song <strong>&ldquo;The Horizon Line&rdquo;</strong> on <em>Midnight Drivers</em> (<code>ERR-001-2001-105</code>, DistroKid ISRC <code>QZWFW2601360</code>, UPC <code>825324114857</code>) came first, released via DistroKid on <strong>2026-05-01</strong>. (2) A third-party artist (<code>coffeeandpop</code>) subsequently released an independent Suno AI generation titled <em>&ldquo;Horizon Line&rdquo;</em> on <strong>2026-06-23</strong> (UPC <code>882518230267</code>) that shares only the common song title and Suno&rsquo;s synthesized female vocal model. (3) Track 13 on <em>Starfield Calibration</em> (<strong>&ldquo;The Horizon Line [Cosmic Tidal Lock Mix]&rdquo;</strong>, <code>ERR-001-2011-113</code>, DistroKid ISRC <code>QTAEZ2618251</code>, UPC <code>700299965607</code>, uploaded <strong>2026-10-17</strong>) is a 100% first-party studio remaster of Michael P. Ragsdale&rsquo;s own May 1, 2026 song (<code>ISRC: QZWFW2601360</code>); neither artist sampled or copied from the other.</li>
          <li><strong>Commercial AI Generation Clearance:</strong> All audio tracks are produced using Michael P. Ragsdale's paid commercial Suno Studio subscription with full commercial distribution rights assigned to the subscriber under Suno's Terms of Service, with zero third-party samples or stems.</li>
          <li><strong>Fictitious Band &amp; Narrative Disclosure:</strong> All band names (<em>The Stardust Engine</em>, <em>Fractured Prisms</em>, <em>The Paper Wall</em>, <em>The Arctic Symphony Project</em>, <em>Crimson Node</em>, <em>Mana Canvas</em>, <em>The Hoshizora Ensemble</em>, and <em>Firelight</em>) and character biographies are original works of fiction created by Michael P. Ragsdale.</li>
        </ul>
      </div>
      <div class="btn-row no-print" style="margin-top: 0.85rem;">
        <span style="font-size: 0.82rem; font-weight: 700; color: var(--text-secondary); align-self: center;">Quick Artist Claim Filters:</span>
        <a href="/dsp-verification?artist=the-stardust-engine" class="btn" style="padding: 0.35rem 0.7rem; font-size: 0.8rem;">🚀 The Stardust Engine</a>
        <a href="/dsp-verification?artist=fractured-prisms" class="btn" style="padding: 0.35rem 0.7rem; font-size: 0.8rem;">💎 Fractured Prisms</a>
        <a href="/dsp-verification?artist=the-paper-wall" class="btn" style="padding: 0.35rem 0.7rem; font-size: 0.8rem;">🧱 The Paper Wall</a>
        <a href="/dsp-verification?artist=the-arctic-symphony-project" class="btn" style="padding: 0.35rem 0.7rem; font-size: 0.8rem;">❄️ The Arctic Symphony Project</a>
        <a href="/dsp-verification?artist=crimson-node" class="btn" style="padding: 0.35rem 0.7rem; font-size: 0.8rem;">🔴 Crimson Node</a>
        <a href="/dsp-verification?artist=mana-canvas" class="btn" style="padding: 0.35rem 0.7rem; font-size: 0.8rem;">🎨 Mana Canvas</a>
        <a href="/dsp-verification?artist=the-hoshizora-ensemble" class="btn" style="padding: 0.35rem 0.7rem; font-size: 0.8rem;">⛴️ The Hoshizora Ensemble</a>
        <a href="/dsp-verification?artist=firelight" class="btn" style="padding: 0.35rem 0.7rem; font-size: 0.8rem;">🔥 Firelight</a>
      </div>
    </section>

    <section class="section-block" aria-labelledby="ledger-heading">
      <div class="section-header">
        <span class="eyebrow">Master Catalog • Filterable by Artist, Album, or Song</span>
        <h2 id="ledger-heading">Registered Catalog &amp; ISRC Ledger (<span id="dsp-visible-count">${shownTracks}</span> of ${totalTracks} Tracks)</h2>
        <div class="no-print" style="margin-top: 0.75rem; display: flex; flex-wrap: wrap; gap: 0.85rem; align-items: flex-end;">
          <div style="flex: 1 1 340px; max-width: 560px;">
            <label for="dsp-search" style="font-size: 0.85rem; font-weight: 700; display: block; margin-bottom: 0.35rem;">
              Filter by ISRC, UPC, ERR-ID, Track Title, Version, Artist, or Album:
            </label>
            <input
              type="search"
              id="dsp-search"
              maxlength="120"
              autocomplete="off"
              spellcheck="false"
              placeholder="e.g. QTAHP2600001, QZTBA2678359, Corporate Demo, Fractured Prisms..."
              style="width: 100%; padding: 0.55rem 0.85rem; border-radius: 0.5rem; border: 1px solid var(--border-strong); background: var(--bg-elevated); color: var(--text-primary);"
            />
          </div>
          <label for="dsp-commercial-only-toggle" class="btn" style="cursor: pointer; margin: 0; padding: 0.52rem 0.85rem; font-size: 0.82rem; user-select: none;">
            <input type="checkbox" id="dsp-commercial-only-toggle" style="margin: 0;" />
            <span>Commercial DSP Releases Only (${dspReleases.length} Albums / ${commercialTrackCount} Tracks with UPC)</span>
          </label>
        </div>
      </div>

      <div class="table-wrap">
        <table id="dsp-ledger-table">
          <thead>
            <tr>
              <th scope="col">ERR-ID</th>
              <th scope="col">ISRC</th>
              <th scope="col">Track Title &amp; Release UPC</th>
              <th scope="col">Artist Persona &amp; Album</th>
              <th scope="col">Aggregator &amp; AI Clearance</th>
              <th scope="col" class="no-print">Dossier</th>
            </tr>
          </thead>
          <tbody>
            ${rowsHtml}
          </tbody>
        </table>
      </div>
    </section>
  `;

  return renderDocumentShell({
    title: staticArtistName
      ? `${staticArtistName} DSP Verification | Engine Room Records`
      : 'DSP Identity & Copyright Verification | Engine Room Records',
    description: staticArtistName
      ? `Official DSP artist claim, ISRC registry, and chain-of-custody verification for ${staticArtistName} (Michael P. Ragsdale / Engine Room Records).`
      : 'Official administrative portal for DSP identity, ISRC registry, and chain-of-custody verification for Engine Room Records.',
    canonicalPath: '/dsp-verification',
    pagePath: staticArtistName ? `/dsp-verification/${preselectedArtistSlug}` : '/dsp-verification',
    htmlAttrs: staticArtistName ? `data-dsp-scoped-artist="${escapeHtml(preselectedArtistSlug)}"` : '',
    noindex: Boolean(staticArtistName),
    webPageAbout: staticArtistName
      ? {
          '@type': 'MusicGroup',
          '@id': `https://music.raggiesoft.com/${preselectedArtistSlug}#artist`,
          name: staticArtistName,
          url:
            preselectedArtistSlug === 'the-stardust-engine'
              ? 'https://stardust.raggiesoft.com'
              : `https://engineroom.raggiesoft.com/artists/${preselectedArtistSlug}`
        }
      : null,
    bodyHtml
  });
}

/**
 * Renders `/isrc` page explaining Michael P. Ragsdale's official US ISRC Agency
 * Registrant Prefix (`QTAHP`, Registrant ID `185611`), ISO 3901:2019 structure,
 * the Interactive Client-Side ISRC & ERR Catalog ID Decoder (`?code=`),
 * the Real-World `Engine Room Records` vs. Fictional `Engine Room Records, LLC`
 * distinction (and shared `ERR` catalog numbers), the Permanent Single-ISRC Rule,
 * the Dual Timelines Policy, Harper's automated binary tagging pipeline, and the
 * live allocation table of all `QTAHP` recordings.
 *
 * @param {any} masterCatalog
 * @returns {string}
 */
export function renderIsrcExplainerPage(masterCatalog) {
  const flatTracks = Array.isArray(masterCatalog) ? masterCatalog : [];

  // Group all tracks carrying a first-party `QTAHP` ISRC into a `Map<isrcCode, Array<track>>`.
  // Why an array per ISRC? Under the ISO 3901 Permanent Single-ISRC Rule, if an identical
  // master recording appears on both a primary album and a compilation anthology, both
  // album entries share the exact same ISRC—so a single ISRC key can map to 1+ releases!
  // Meanwhile, `legacyCount` tallies pre-Oct-20-2026 distributor-assigned ISRCs (`QZ...`).
  const byIsrc = new Map();
  let legacyCount = 0;
  for (const item of flatTracks) {
    const code = String(item.isrc || '').trim();
    if (code.startsWith('QTAHP')) {
      if (!byIsrc.has(code)) {
        byIsrc.set(code, []);
      }
      byIsrc.get(code).push(item);
    } else if (code && code !== 'Pending') {
      legacyCount++;
    }
  }

  // Sort unique `QTAHP` codes ascending (`QTAHP2600001` .. `QTAHP26xxxxx`) and grab the highest minted code.
  const sortedQtahpCodes = Array.from(byIsrc.keys()).sort((a, b) => a.localeCompare(b));
  const highestCode = sortedQtahpCodes.length > 0 ? sortedQtahpCodes[sortedQtahpCodes.length - 1] : 'QTAHP2600001';

  // Project only the fields needed by `/assets/err-client.js`'s Interactive Decoder into
  // a compact JSON array embedded inside `<script id="err-isrc-catalog-data" type="application/json">`.
  // Security tip: `.replace(/</g, '\\u003c')` escapes `<` as a JSON Unicode escape so a
  // track title containing `</script>` could never prematurely close the `<script>` tag!
  const decoderPayload = flatTracks.map((t) => ({
    entryKey: `${String(t.artistSlug || '')}/${String(t.albumSlug || '')}/${String(t.trackSlug || '')}`,
    err_id: String(t.err_id || ''),
    isrc: String(t.isrc || ''),
    upc: String(t.albumUPC || ''),
    title: resolveAuthoritativeTrackTitle(t),
    version: String(t.trackVersion || ''),
    album: String(t.albumTitle || ''),
    artist: String(t.artistPersona || ''),
    artistSlug: String(t.artistSlug || ''),
    albumSlug: String(t.albumSlug || ''),
    trackSlug: String(t.trackSlug || ''),
    distributor: String(t.distributor || 'Engine Room Records'),
    clearance: String(t.aiClearance || 'Cleared - Suno Commercial Premium License'),
    date: String(t.realReleaseDate || '2026')
  }));
  const safeJsonPayload = JSON.stringify(decoderPayload)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');

  const qtahpRowsHtml = sortedQtahpCodes
    .map((code) => {
      const entries = byIsrc.get(code) || [];
      const primary = entries[0];
      const artistSlug = String(primary.artistSlug || '');
      const albumSlug = String(primary.albumSlug || '');
      const trackSlug = String(primary.trackSlug || '');
      const stripDiscTrackPrefix = (raw) =>
        String(raw || '')
          .toLowerCase()
          .replace(/\.mp3$/i, '')
          .replace(/^\d+-\d+-/, '')
          .replace(/^\d+-/, '');
      const listeningUrl = `https://music.raggiesoft.com/${encodeURIComponent(artistSlug)}/${encodeURIComponent(albumSlug)}/${encodeURIComponent(stripDiscTrackPrefix(trackSlug))}`;
      const affidavitUrl = `/dsp-verification?artist=${encodeURIComponent(artistSlug)}&album=${encodeURIComponent(albumSlug)}&track=${encodeURIComponent(trackSlug)}`;

      const releasesHtml = entries
        .map((e) => {
          const eListen = `https://music.raggiesoft.com/${encodeURIComponent(e.artistSlug || '')}/${encodeURIComponent(e.albumSlug || '')}/${encodeURIComponent(stripDiscTrackPrefix(e.trackSlug || ''))}`;
          const errCode = String(e.err_id || '');
          return `<div><a href="${escapeHtml(eListen)}" target="_blank" rel="noopener noreferrer" style="font-weight: 600;">${escapeHtml(e.albumTitle || '')}</a> <a href="/isrc?code=${encodeURIComponent(errCode)}" data-decode-code="${escapeHtml(errCode)}" title="Decode ${escapeHtml(errCode)}" style="font-size: 0.76rem; color: var(--text-secondary); text-decoration: none;">(<code>${escapeHtml(errCode)}</code>)</a></div>`;
        })
        .join('');

      return `
        <tr>
          <td><a href="/isrc?code=${encodeURIComponent(code)}" data-decode-code="${escapeHtml(code)}" title="Inspect ${escapeHtml(code)} in the Interactive Decoder" style="text-decoration: none;"><code style="font-weight: 700; color: var(--accent-amber);">${escapeHtml(code)}</code></a></td>
          <td>
            <strong><a href="${escapeHtml(listeningUrl)}" target="_blank" rel="noopener noreferrer" style="color: var(--accent-primary); text-decoration: none;">${escapeHtml(primary.taggedTitle || primary.trackTitle || '')} ↗</a></strong>
            ${
              entries.length > 1
                ? `<div style="font-size: 0.75rem; color: var(--accent-emerald); margin-top: 0.15rem;">✦ Shared across ${entries.length} releases under the Permanent Single-ISRC Rule</div>`
                : ''
            }
          </td>
          <td>
            <strong>${escapeHtml(primary.artistPersona || '')}</strong>
            <div style="font-size: 0.8rem; margin-top: 0.15rem;">${releasesHtml}</div>
          </td>
          <td>
            <span class="badge">${escapeHtml(primary.realReleaseDate || '2026')}</span>
          </td>
          <td class="no-print">
            <div class="btn-row" style="gap: 0.35rem;">
              <button type="button" class="btn" data-decode-code="${escapeHtml(code)}" style="padding: 0.28rem 0.6rem; font-size: 0.76rem;">🔎 Decode</button>
              <a href="${escapeHtml(listeningUrl)}" class="btn btn-primary" style="padding: 0.28rem 0.6rem; font-size: 0.76rem;" target="_blank" rel="noopener noreferrer">🎧 Listen ↗</a>
              <a href="${escapeHtml(affidavitUrl)}" class="btn" style="padding: 0.28rem 0.6rem; font-size: 0.76rem;">📄 Affidavit</a>
            </div>
          </td>
        </tr>`;
    })
    .join('\n');

  const bodyHtml = `
    <nav aria-label="Breadcrumb" style="margin-bottom: 1rem; font-size: 0.85rem;">
      <a href="/">Engine Room Records</a> &rsaquo; <a href="/dsp-verification">DSP Verification</a> &rsaquo; <strong>Official US ISRC Prefix (QTAHP) &amp; ERR Catalog Registry</strong>
    </nav>

    <section class="hero-card" aria-labelledby="isrc-heading">
      <span class="eyebrow">ISO 3901:2019 Standard • US ISRC Agency Registrant #185611</span>
      <h1 id="isrc-heading">Official US ISRC Registrant Prefix: <code>QTAHP</code> &amp; <code>ERR</code> Catalog Registry</h1>
      <p class="lead">
        On October 20, 2026, the official <a href="https://usisrc.org" target="_blank" rel="noopener noreferrer">United States ISRC Agency</a> allocated the permanent Registrant Code <strong><code>AHP</code></strong> (Country + Registrant Prefix: <strong><code>QTAHP</code></strong>) to <strong>Michael Ragsdale</strong> (<strong>Engine Room Records</strong>). Every sound recording minted under the <code>QTAHP</code> prefix is 100% independently produced, mastered, and owned by Michael P. Ragsdale.
      </p>
      <div class="btn-row no-print">
        <a href="#isrc-decoder-section" class="btn btn-amber">
          🔎 Interactive ISRC &amp; ERR-ID Decoder ↓
        </a>
        <a href="/dsp-verification" class="btn btn-primary">
          🔍 Open Full DSP Chain-of-Custody &amp; ISRC Ledger (${flatTracks.length} Tracks) →
        </a>
        <a href="https://music.raggiesoft.com" class="btn" target="_blank" rel="noopener noreferrer">
          🎧 Stream Catalog in RaggieSoft Engine Room ↗
        </a>
        <a href="/studio-engineering" class="btn">
          🎛️ Studio Engineering &amp; Harper Pipeline →
        </a>
      </div>
    </section>

    <!-- Interactive Client-Side ISRC & ERR Catalog ID Decoder -->
    <section id="isrc-decoder-section" class="section-block" aria-labelledby="decoder-heading">
      <div class="callout-box card-accent-amber" style="border-width: 2px; padding: 1.5rem;">
        <div class="section-header" style="margin-bottom: 1rem;">
          <span class="eyebrow">Interactive Inspector • Supports ?code= Deep Links from RaggieSoft Engine Room</span>
          <h2 id="decoder-heading" style="margin-bottom: 0.35rem;">Interactive ISRC &amp; <code>ERR</code> Catalog Number Decoder</h2>
          <p style="margin: 0; color: var(--text-secondary); font-size: 0.92rem;">
            Paste or click any Engine Room Records <strong>ISRC</strong> (first-party <code>QTAHP26xxxxx</code> or legacy distributor-assigned <code>QZW...</code> / <code>QZR...</code> / <code>QTA7V...</code> / <code>QTAEZ...</code>) or <strong><code>ERR</code> Catalog Number</strong> (<code>ERR-001-2015-101</code>) to inspect its ISO 3901:2019 segments, catalog anatomy, and verified chain-of-custody record across all ${flatTracks.length} tracks.
          </p>
        </div>

        <div class="no-print" style="display: flex; flex-wrap: wrap; gap: 0.65rem; align-items: center; margin-bottom: 0.85rem;">
          <label for="isrc-decoder-input" class="sr-only" style="font-weight: 700; font-size: 0.85rem;">Enter ISRC or ERR Catalog ID:</label>
          <input
            type="search"
            id="isrc-decoder-input"
            maxlength="64"
            autocomplete="off"
            spellcheck="false"
            value="QTAHP2600046"
            placeholder="Enter ISRC (e.g. QTAHP2600046, QZWFW2601360) or ERR-ID (e.g. ERR-001-2015-101)..."
            aria-label="Enter an ISRC code or ERR catalog number to decode"
            style="flex: 1 1 320px; max-width: 520px; padding: 0.65rem 0.95rem; border-radius: 0.5rem; border: 1px solid var(--border-strong); background: var(--bg-elevated); color: var(--text-primary); font-family: monospace; font-size: 1rem; font-weight: 700;"
          />
          <button type="button" id="isrc-decoder-btn" class="btn btn-primary" style="padding: 0.65rem 1.1rem;">
            🔎 Decode Identifier
          </button>
        </div>

        <div class="btn-row no-print" style="gap: 0.45rem; margin-bottom: 1.15rem;">
          <span style="font-size: 0.78rem; font-weight: 700; color: var(--text-secondary); align-self: center;">Sample Identifiers:</span>
          <button type="button" class="btn" data-decode-code="QTAHP2600046" style="padding: 0.25rem 0.6rem; font-size: 0.76rem;"><code>QTAHP2600046</code> (Reignition Track 1)</button>
          <button type="button" class="btn" data-decode-code="QTAHP2600001" style="padding: 0.25rem 0.6rem; font-size: 0.76rem;"><code>QTAHP2600001</code> (First QTAHP Code)</button>
          <button type="button" class="btn" data-decode-code="QTAHP2600043" style="padding: 0.25rem 0.6rem; font-size: 0.76rem;"><code>QTAHP2600043</code> (Ignition: Live at the Crucible)</button>
          <button type="button" class="btn" data-decode-code="ERR-001-2015-101" style="padding: 0.25rem 0.6rem; font-size: 0.76rem;"><code>ERR-001-2015-101</code> (Decode by ERR-ID)</button>
          <button type="button" class="btn" data-decode-code="QZWFW2601360" style="padding: 0.25rem 0.6rem; font-size: 0.76rem;"><code>QZWFW2601360</code> (Legacy DistroKid ISRC)</button>
        </div>

        <div id="isrc-decoder-result" aria-live="polite"></div>
      </div>
    </section>

    <script id="err-isrc-catalog-data" type="application/json">${safeJsonPayload}</script>

    <!-- Section 1: Official Registrant Credential Card -->
    <section class="section-block" aria-labelledby="credential-heading">
      <div class="section-header">
        <span class="eyebrow">1. Official Registration Certificate Summary</span>
        <h2 id="credential-heading">US ISRC Agency Registrant Credentials</h2>
      </div>
      <div class="grid-3">
        <article class="card card-accent-amber">
          <div>
            <span class="badge" style="margin-bottom: 0.5rem;">Allocated Prefix</span>
            <h3 style="font-size: 1.5rem; margin: 0 0 0.35rem; font-family: monospace;">QTAHP</h3>
            <p style="font-size: 0.9rem; color: var(--text-secondary); margin: 0;">
              Composed of Country Code <code>QT</code> (United States, assigned by IFPI / ISO 3901) + Permanent Registrant Code <code>AHP</code>. Capacity: <strong>100,000 unique sound recordings per calendar year</strong> (<code>00001</code>–<code>99999</code>).
            </p>
          </div>
        </article>
        <article class="card card-accent-primary">
          <div>
            <span class="badge" style="margin-bottom: 0.5rem;">Registrant of Record</span>
            <h3 style="font-size: 1.2rem; margin: 0 0 0.35rem;">Michael Ragsdale (ID #185611)</h3>
            <p style="font-size: 0.9rem; color: var(--text-secondary); margin: 0;">
              Allocated <code>2026-10-20 02:02:28 UTC</code> via RIAA / US ISRC Agency (<a href="https://usisrc.org" target="_blank" rel="noopener noreferrer">usisrc.org</a>).<br />
              <strong>Imprint:</strong> Engine Room Records (Real-World Brand)<br />
              <strong>DSP Contact:</strong> <a href="mailto:dsp.operations@engineroom-records.com">dsp.operations@engineroom-records.com</a>
            </p>
          </div>
        </article>
        <article class="card card-accent-emerald">
          <div>
            <span class="badge" style="margin-bottom: 0.5rem;">Active Registry Status</span>
            <h3 style="font-size: 1.2rem; margin: 0 0 0.35rem;">${sortedQtahpCodes.length} Direct <code>QTAHP</code> Masters</h3>
            <p style="font-size: 0.9rem; color: var(--text-secondary); margin: 0;">
              Currently allocated from <code>QTAHP2600001</code> through <code>${escapeHtml(highestCode)}</code>, alongside <strong>${legacyCount}</strong> previously published recordings retaining their original distributor-suballocated ISRCs (<code>QZW...</code> / <code>QZR...</code> / <code>QTA7V...</code> / <code>QTAEZ...</code>).
            </p>
          </div>
        </article>
      </div>
    </section>

    <!-- Section 2: Real-World Engine Room Records vs. Fictional Engine Room Records, LLC & Shared ERR Catalog Numbers -->
    <section class="section-block" aria-labelledby="layers-heading">
      <div class="section-header">
        <span class="eyebrow">2. Real-World Administration vs. In-Universe World-Building</span>
        <h2 id="layers-heading">Real-World <strong>Engine Room Records</strong> vs. Fictional <em>Engine Room Records, LLC</em> — And How <code>ERR</code> Catalog Numbers Bridge Both</h2>
        <p style="margin: 0; color: var(--text-secondary);">
          Because our projects weave concept albums into interconnected novels and archival lore, we maintain a strict, transparent boundary between our real-world legal administration and our fictional narrative universe—while using a unified <strong><code>ERR</code> Catalog Numbering System</strong> across both.
        </p>
      </div>

      <div class="grid-3" style="margin-bottom: 1.25rem;">
        <article class="card card-accent-primary">
          <div>
            <span class="badge" style="margin-bottom: 0.45rem;">Real-World Layer (Non-Fiction)</span>
            <h3>Engine Room Records (Michael P. Ragsdale)</h3>
            <p style="font-size: 0.9rem; color: var(--text-secondary);">
              In the real world, there is only <strong>Engine Room Records</strong> (never with <em>&ldquo;LLC&rdquo;</em>). It is the real-world creative brand and publishing imprint of sole human creator <strong>Michael P. Ragsdale</strong>.
            </p>
            <p style="font-size: 0.88rem; color: var(--text-secondary); margin: 0;">
              All real-world identifiers—including US ISRC Agency Prefix <strong><code>QTAHP</code> (Registrant #185611)</strong>, GS1/distributor UPC barcodes, and our sole authorized distributor account on <strong>DistroKid</strong>—belong strictly to <strong>Michael P. Ragsdale</strong>.
            </p>
          </div>
        </article>

        <article class="card card-accent-amber">
          <div>
            <span class="badge" style="margin-bottom: 0.45rem;">In-Universe Layer (100% Fiction)</span>
            <h3><em>Engine Room Records, LLC</em> (Holly O&rsquo;Connell)</h3>
            <p style="font-size: 0.9rem; color: var(--text-secondary);">
              Anything with <strong><code>LLC</code></strong>, <strong><code>Trust</code></strong>, or <strong><code>Holdings</code></strong> in its name (including <em>Engine Room Records, LLC</em>, <em>The O&rsquo;Connell Family, LLC</em>, <em>Artists First Management, LLC</em>, and <em>Stardust Properties, LLC</em>) is strictly a <strong>fictitious, in-universe narrative entity</strong>.
            </p>
            <p style="font-size: 0.88rem; color: var(--text-secondary); margin: 0;">
              In our stories, <em>Engine Room Records, LLC</em> was founded in 1992 by the fictional character <strong>Holly O&rsquo;Connell</strong> to rescue <em>The Stardust Engine</em>&rsquo;s master tapes from the fictional conglomerate <em>Apex Records</em>. (<a href="/corporate">Explore the Corporate Lore →</a>)
            </p>
          </div>
        </article>

        <article class="card card-accent-emerald">
          <div>
            <span class="badge" style="margin-bottom: 0.45rem;">Shared Dual-Layer Bridge</span>
            <h3><code>ERR</code> Catalog Numbers (<code>ERR-001-2015-101</code>)</h3>
            <p style="font-size: 0.9rem; color: var(--text-secondary);">
              Unlike <code>QTAHP</code> (which is strictly real-world), our <strong><code>ERR</code> Catalog Numbers</strong> are <strong>real to Michael P. Ragsdale</strong> <em>and</em> used interchangeably in-universe by <strong>Holly O&rsquo;Connell</strong>!
            </p>
            <p style="font-size: 0.88rem; color: var(--text-secondary); margin: 0;">
              In the real world, our studio build script (<strong>Harper</strong>) mints an <code>ERR-ID</code> for every track in <code>master-catalog.json</code> and embeds it in ID3v2/RIFF metadata. In-universe, that exact same <code>ERR-ID</code> is the archival vault number stamped on Holly O&rsquo;Connell&rsquo;s master tape reels in Blacksburg, VA.
            </p>
          </div>
        </article>
      </div>

      <div class="callout-box" style="padding: 1.25rem;">
        <h3 style="font-size: 1.05rem; margin: 0 0 0.5rem;">How to Read an <code>ERR</code> Catalog Number (e.g., <code>ERR-001-2015-101</code>)</h3>
        <p style="font-size: 0.88rem; color: var(--text-secondary); margin: 0 0 0.75rem;">
          Every track in the Engine Room Records catalog is indexed by a four-part hyphenated key (<code>ERR-&lt;RosterCode&gt;-&lt;EraYear&gt;-&lt;DiscTrack&gt;</code>) shared between Michael P. Ragsdale&rsquo;s real-world master ledger and Holly O&rsquo;Connell&rsquo;s in-universe vault:
        </p>
        <div class="grid-2" style="font-size: 0.86rem;">
          <div>
            <strong>1. Imprint &amp; Artist Roster Prefix (<code>ERR-001</code> – <code>ERR-008</code>):</strong>
            <ul style="margin: 0.35rem 0 0; padding-left: 1.2rem; color: var(--text-secondary);">
              <li><code>ERR-001</code> — <strong>The Stardust Engine</strong> (Rock Opera / Progressive Synth-Rock)</li>
              <li><code>ERR-002</code> — <strong>Fractured Prisms</strong> (Industrial / Melodic Post-Hardcore)</li>
              <li><code>ERR-003</code> — <strong>The Paper Wall</strong> (Alternative / Indie Rock)</li>
              <li><code>ERR-004</code> — <strong>Firelight</strong> (Acoustic / Heartland Folk-Rock)</li>
              <li><code>ERR-005</code> — <strong>The Arctic Symphony Project</strong> (Cinematic Symphonic Metal)</li>
              <li><code>ERR-006</code> — <strong>Crimson Node</strong> (Cyberpunk Synthwave / Darksynth)</li>
              <li><code>ERR-007</code> — <strong>Mana Canvas</strong> (<em>Runebreaker</em> Fantasy Orchestral / Chiptune)</li>
              <li><code>ERR-008</code> — <strong>The Hoshizora Ensemble</strong> (1970s Japanese City Pop / Jazz Fusion)</li>
            </ul>
          </div>
          <div>
            <strong>2. Era Year &amp; Disc/Track Index (<code>-2015-101</code>):</strong>
            <ul style="margin: 0.35rem 0 0; padding-left: 1.2rem; color: var(--text-secondary);">
              <li><strong>Middle 4 Digits (<code>2015</code>):</strong> The album&rsquo;s canonical era or release year (for example, <code>1987</code> for <em>Electric Color</em>, <code>2001</code> for <em>Midnight Drivers</em>, or <code>2015</code> for <em>Reignition</em>).</li>
              <li><strong>Final 3 Digits (<code>101</code>):</strong> The disc number (<code>1</code> = Disc 1) followed by the two-digit track number (<code>01</code> = Track 1; e.g., Disc 3 Track 8 of <em>Live at the Crucible</em> is <code>308</code>).</li>
              <li><strong>Try It Above:</strong> Paste any <code>ERR-...</code> number into the <a href="#isrc-decoder-section">Interactive Decoder</a> above to resolve its corresponding <code>QTAHP</code> or <code>QZ...</code> ISRC!</li>
            </ul>
          </div>
        </div>
      </div>
    </section>

    <!-- Section 3: Anatomy of a QTAHP ISRC Code -->
    <section class="section-block" aria-labelledby="anatomy-heading">
      <div class="section-header">
        <span class="eyebrow">3. ISO 3901:2019 Technical Structure</span>
        <h2 id="anatomy-heading">How to Read an Engine Room Records <code>QTAHP</code> ISRC</h2>
        <p style="margin: 0; color: var(--text-secondary);">
          Every 12-character International Standard Recording Code (ISRC) issued by Engine Room Records follows the strict four-segment ISO 3901:2019 specification. Here is how Track 1 of <a href="https://music.raggiesoft.com/the-stardust-engine/2015-reignition/reignition-lights-up-on-progress-street" target="_blank" rel="noopener noreferrer"><em>The Stardust Engine — Reignition</em></a> (<code>QTAHP2600046</code>) breaks down:
        </p>
      </div>

      <div class="callout-box card-accent-primary" style="margin-bottom: 1.25rem; text-align: center; padding: 1.5rem;">
        <div style="font-family: monospace; font-size: clamp(1.4rem, 4vw, 2.3rem); font-weight: 800; letter-spacing: 0.08em; margin-bottom: 0.5rem;">
          <span style="color: var(--accent-primary);">QT</span><span style="color: var(--accent-amber);">AHP</span><span style="color: var(--accent-emerald);">26</span><span>00046</span>
        </div>
        <div style="font-size: 0.88rem; color: var(--text-secondary);">
          Example Recording: <strong>&ldquo;Reignition: Lights Up on Progress Street&rdquo;</strong> — <em>The Stardust Engine</em> (Catalog ID: <code>ERR-001-2015-101</code>)
        </div>
      </div>

      <div class="grid-2">
        <article class="card">
          <div>
            <span class="badge" style="margin-bottom: 0.4rem;">Characters 1–2 • Country Code</span>
            <h3><code>QT</code> — United States (US ISRC Agency)</h3>
            <p style="font-size: 0.9rem; color: var(--text-secondary); margin: 0;">
              Because the United States music industry exhausted the original <code>US</code>, <code>QM</code>, and <code>QZ</code> two-character country namespaces, the International ISRC Registration Authority (IFPI) allocated <strong><code>QT</code></strong> exclusively to the United States ISRC Agency. Any ISRC beginning with <code>QT</code> originates from a registered United States rights holder.
            </p>
          </div>
        </article>

        <article class="card">
          <div>
            <span class="badge" style="margin-bottom: 0.4rem;">Characters 3–5 • Registrant Code</span>
            <h3><code>AHP</code> — Michael Ragsdale / Engine Room Records</h3>
            <p style="font-size: 0.9rem; color: var(--text-secondary); margin: 0;">
              Permanently assigned to <strong>Michael Ragsdale (Registrant #185611)</strong>. Unlike distributor-suballocated codes where the 3-character registrant block belongs to the aggregator, <code>AHP</code> identifies Michael P. Ragsdale / Engine Room Records directly in the global DDEX supply chain across Spotify, Apple Music, YouTube Music, Amazon Music, and SoundExchange.
            </p>
          </div>
        </article>

        <article class="card">
          <div>
            <span class="badge" style="margin-bottom: 0.4rem;">Characters 6–7 • Year of Reference</span>
            <h3><code>26</code> — Real-World Allocation Year (2026)</h3>
            <p style="font-size: 0.9rem; color: var(--text-secondary); margin: 0;">
              Per ISO 3901:2019 §4.3, these two digits represent the real-world calendar year in which the ISRC is allocated to the recording (<code>26</code> = <code>2026</code>). Under our <strong>Dual Timelines Policy</strong>, even when a concept album is set in an earlier in-universe narrative era (such as <em>1978</em>, <em>1987</em>, or <em>2015</em>), the ISRC Year of Reference and DSP release year always reflect the true real-world production year.
            </p>
          </div>
        </article>

        <article class="card">
          <div>
            <span class="badge" style="margin-bottom: 0.4rem;">Characters 8–12 • Designation Code</span>
            <h3><code>00046</code> — Sequential Master Designation</h3>
            <p style="font-size: 0.9rem; color: var(--text-secondary); margin: 0;">
              A unique, monotonically increasing 5-digit integer (starting at <code>00001</code> each calendar year) assigned automatically by our studio build engineer, <strong>Harper (<code>harper.sh</code>)</strong>, the moment a final 48kHz/16-bit stereo PCM WAV master is locked into the local studio vault.
            </p>
          </div>
        </article>
      </div>
    </section>

    <!-- Section 4: The Permanent Single-ISRC Rule & Dual Distributor Architecture -->
    <section class="section-block" aria-labelledby="policy-heading">
      <div class="section-header">
        <span class="eyebrow">4. Governance &amp; Chain of Custody</span>
        <h2 id="policy-heading">The Permanent Single-ISRC Rule &amp; Why You Will See Both <code>QTAHP</code> and <code>QZ...</code> Codes</h2>
      </div>
      <div class="grid-2">
        <article class="card card-accent-emerald">
          <div>
            <h3>Rule 1: Never Re-Mint an Existing Recording&rsquo;s ISRC</h3>
            <p style="font-size: 0.9rem; color: var(--text-secondary);">
              Under ISO 3901:2019, <strong>a sound recording may only ever have one ISRC for its entire lifespan</strong>, and an ISRC may never be reused for a different recording. All Engine Room Records releases uploaded prior to October 20, 2026 received valid ISRCs from DistroKid&rsquo;s sub-allocated US ISRC blocks (beginning with <code>QZW...</code>, <code>QZR...</code>, <code>QTA7V...</code>, or <code>QTAEZ...</code>). Those ${legacyCount} recordings permanently keep their original ISRCs forever.
            </p>
            <p style="font-size: 0.9rem; color: var(--text-secondary); margin: 0;">
              Similarly, when an identical master recording appears on both a primary album and a companion archival release (such as <em>&ldquo;Ignition: The Forger&rsquo;s Call [Live at the Crucible]&rdquo;</em>, <code>QTAHP2600043</code>), both releases reference the exact same ISRC so play counts and rights metadata remain unified.
            </p>
          </div>
        </article>

        <article class="card card-accent-amber">
          <div>
            <h3>Rule 2: Binary Embedding Across All Audio Tiers</h3>
            <p style="font-size: 0.9rem; color: var(--text-secondary);">
              Whenever <strong>Harper (<code>harper.sh</code>)</strong> processes a master WAV in the studio vault, the track&rsquo;s canonical ISRC (whether <code>QTAHP26xxxxx</code> or legacy <code>QZ...</code>) and <code>ERR</code> Catalog Number are written directly into the binary container headers of every distribution tier:
            </p>
            <ul style="font-size: 0.88rem; color: var(--text-secondary); margin: 0; padding-left: 1.2rem;">
              <li><strong>48kHz / 16-bit Lossless WAV (<code>vault/wav/</code>):</strong> Embedded in the RIFF <code>LIST/INFO</code> <code>ISRC</code> chunk and Broadcast Wave (<code>bext</code>) header.</li>
              <li><strong>Lossless FLAC &amp; Ogg Vorbis (<code>vault/flac/</code>, <code>vault/ogg/</code>):</strong> Embedded as standard Vorbis <code>ISRC</code> and <code>CATALOGNUMBER</code> comments.</li>
              <li><strong>MP3 320kbps V0 &amp; 128kbps Web Stream (<code>web-mp3/</code>):</strong> Embedded in ID3v2.3 <code>TSRC</code> frames alongside full AI &amp; CC BY-SA 4.0 disclosures.</li>
            </ul>
          </div>
        </article>
      </div>
    </section>

    <!-- Section 5: Live QTAHP Allocation Table -->
    <section class="section-block" aria-labelledby="qtahp-table-heading">
      <div class="section-header">
        <span class="eyebrow">5. Live First-Party Registry (QTAHP2600001 – ${escapeHtml(highestCode)})</span>
        <h2 id="qtahp-table-heading">Allocated <code>QTAHP</code> Sound Recordings (${sortedQtahpCodes.length} Unique ISRCs)</h2>
        <p style="margin: 0; color: var(--text-secondary);">
          Below is every sound recording currently assigned a first-party <code>QTAHP</code> ISRC. Click any <code>QTAHP</code> or <code>ERR</code> code to inspect it in the decoder above, or visit the <a href="/dsp-verification">DSP Verification Ledger</a> for the complete ${flatTracks.length}-track catalog.
        </p>
      </div>

      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th scope="col">Allocated ISRC</th>
              <th scope="col">Sound Recording Title</th>
              <th scope="col">Artist Persona &amp; Release(s)</th>
              <th scope="col">Real-World Date</th>
              <th scope="col" class="no-print">Verify &amp; Stream</th>
            </tr>
          </thead>
          <tbody>
            ${qtahpRowsHtml}
          </tbody>
        </table>
      </div>
    </section>
  `;

  return renderDocumentShell({
    title: 'Official US ISRC Registrant Prefix (QTAHP) | Engine Room',
    description: 'Official explainer and interactive decoder for US ISRC Agency prefix QTAHP (Registrant #185611, Michael Ragsdale / Engine Room Records) and ERR catalog numbers.',
    canonicalPath: '/isrc',
    bodyHtml
  });
}

/**
 * Renders `/terms` page for `engineroom.raggiesoft.com` with full natural-person
 * operator disclosure, fictional LLC separation, anti-Content-ID / QTAHP ISRC
 * hijacking prohibitions, zero consumer billing disclosure, $0.00 personal
 * liability cap, Norfolk/EDVA venue, and git-tracked revision ledger.
 * @returns {string}
 */
export function renderTermsPage() {
  const bodyHtml = `
    <nav aria-label="Breadcrumb" style="margin-bottom: 1rem; font-size: 0.85rem;">
      <a href="/">Engine Room Records</a> &rsaquo; <strong>Terms of Service &amp; Licensing</strong>
    </nav>

    <section class="hero-card" aria-labelledby="terms-heading">
      <span class="eyebrow">Legal &amp; Licensing Governance • Hybrid Open &amp; Commercial</span>
      <h1 id="terms-heading">Terms of Service &amp; Licensing</h1>
      <p style="font-family: monospace; font-size: 0.86rem; color: var(--accent-amber); margin: 0 0 0.5rem;">
        <strong>Effective Date:</strong> March 29, 2026 &bull; <strong>Last Updated:</strong> January 2, 2027
      </p>
      <p class="lead">
        Governing <strong>Engine Room Records</strong> (<code>engineroom.raggiesoft.com</code>), <a href="https://music.raggiesoft.com">RaggieSoft Engine Room</a> (<code>music.raggiesoft.com</code>), and all <code>*.raggiesoft.com</code> properties operated by <strong>Michael P. Ragsdale</strong>.
      </p>
    </section>

    <section class="section-block" aria-labelledby="operator-heading">
      <div class="section-header">
        <span class="eyebrow">1. Real-World Operator vs. Fictional Worldbuilding</span>
        <h2 id="operator-heading">1. Operator Identity, Unincorporated Imprints &amp; Acceptance of Terms</h2>
      </div>
      <div class="callout-box card-accent-primary">
        <p style="font-size: 0.92rem; color: var(--text-secondary); margin: 0 0 0.75rem;">
          By accessing or using <code>engineroom.raggiesoft.com</code>, <code>raggiesoft.com</code>, any <code>*.raggiesoft.com</code> subdomain, or <code>michaelpragsdale.com</code> (collectively, the &ldquo;<strong>Services</strong>&rdquo;), you agree to be bound by these Terms of Service and Licensing (&ldquo;<strong>Terms</strong>&rdquo;).
        </p>
        <p style="font-size: 0.92rem; color: var(--text-secondary); margin: 0 0 0.75rem;">
          <strong>Real-World Individual Operator:</strong> The Services are owned, authored, and operated in the real world by <strong>Michael P. Ragsdale</strong>, a natural person and individual creator residing in the <strong>Commonwealth of Virginia</strong>, operating under the unincorporated creative imprints <strong>RaggieSoft</strong>, <strong>RaggieSoft Media</strong>, <strong>Engine Room Records</strong> (music imprint), and <strong>Ocean View Archives</strong> (literary/book publishing imprint)—each strictly without &ldquo;LLC&rdquo;, &ldquo;Inc.&rdquo;, or &ldquo;Corp.&rdquo;
        </p>
        <p style="font-size: 0.92rem; color: var(--text-secondary); margin: 0;">
          <strong>Fictional In-Universe Entities:</strong> Neither RaggieSoft, RaggieSoft Media, Engine Room Records, nor Ocean View Archives is a state-registered limited liability company or corporation. Any entity name containing <strong>&ldquo;LLC&rdquo;</strong>, <strong>&ldquo;Trust&rdquo;</strong>, <strong>&ldquo;Holdings&rdquo;</strong>, or <strong>&ldquo;Corp&rdquo;</strong> appearing across the Services (including <em>Engine Room Records, LLC</em>, <em>The O&rsquo;Connell Family Revocable Trust</em>, <em>The O&rsquo;Connell Family, LLC</em>, <em>Artists First Management, LLC</em>, <em>Stardust Properties, LLC</em>, <em>Stardust Blacksburg, LLC</em>, <em>Stardust Strategic Assets, LLC</em>, <em>Pacific Rim Properties, LLC</em>, <em>Jessica Miller Center, LLC</em>, <em>Aethelgard Holdings, LLC</em>, <em>OmniCorp</em>, and <em>Apex Records</em>) is a <strong>100% fictitious, in-universe narrative creation</strong> and is not a real-world legal entity.
        </p>
      </div>
    </section>

    <section class="section-block" aria-labelledby="hybrid-lic-heading">
      <div class="section-header">
        <span class="eyebrow">2. Intellectual Property &amp; Anti-Hijacking Safeguards</span>
        <h2 id="hybrid-lic-heading">2. Hybrid Licensing Framework &amp; Anti-Content-ID / ISRC Protections</h2>
      </div>
      <div class="grid-2" style="margin-bottom: 1.25rem;">
        <article class="card card-accent-primary">
          <div>
            <span class="badge" style="margin-bottom: 0.45rem;">Source Code License • MIT</span>
            <h3>A. Software &amp; Web Architecture: MIT License</h3>
            <p style="font-size: 0.9rem; color: var(--text-secondary); margin: 0;">
              All source code, static site generators, and web architectures powering the RaggieSoft network are released under the <a href="https://opensource.org/licenses/MIT" target="_blank" rel="noopener noreferrer">MIT License</a>, provided you preserve the copyright notice (<code>Copyright &copy; Michael P. Ragsdale / RaggieSoft Media</code>).
            </p>
          </div>
        </article>
        <article class="card card-accent-emerald">
          <div>
            <span class="badge" style="margin-bottom: 0.45rem;">Two-Tier Creative &amp; Audio License</span>
            <h3>B. 128 kbps MP3 &amp; Lyrics (CC BY-SA 4.0) vs. Studio Masters (All Rights Reserved)</h3>
            <p style="font-size: 0.9rem; color: var(--text-secondary); margin: 0;">
              Literary lore, human-authored lyrics, <code>/suno-prompts/</code> sheets, and <strong>128 kbps MP3 Community Edition</strong> streams/archives (<code>web-mp3/</code>) are licensed under <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a> (crediting <strong>Michael P. Ragsdale / Engine Room Records</strong>). All higher-bitrate and lossless Collector Studio Masters (<strong>320 kbps MP3, V0, OGG, Apple Lossless, FLAC, WAV</strong>) and <strong>Story Cinema&trade;</strong> presentations are <strong>All Rights Reserved</strong> for personal collector listening (or cleared commercially at <a href="/commercial-licensing">/commercial-licensing</a>).
            </p>
          </div>
        </article>
      </div>

      <div class="callout-box card-accent-amber">
        <h3 style="font-size: 1.1rem; margin: 0 0 0.5rem;">C. Strict Prohibition on Content ID Registration, Audio Fingerprinting &amp; ISRC Hijacking</h3>
        <p style="font-size: 0.9rem; color: var(--text-secondary); margin: 0 0 0.65rem;">
          In accordance with Section 3(a)(4) of the Creative Commons BY-SA 4.0 International Public License (&ldquo;No downstream restrictions&rdquo;), you are <strong>strictly prohibited</strong> from using any sound recording, stem, composition, lyric, or literary work from the Services to restrict or interfere with the rights of Michael P. Ragsdale or other licensees. Specifically, you <strong>MAY NOT</strong>:
        </p>
        <ul style="margin: 0; padding-left: 1.25rem; font-size: 0.88rem; color: var(--text-secondary); display: grid; gap: 0.4rem;">
          <li><strong>No Content ID or Automated Rights Fingerprinting:</strong> Submit, upload, or register any original or unmodified sound recording (or any trivial re-encoding, pitch/tempo shift, loop, or compilation thereof) into <strong>YouTube Content ID, Meta Rights Manager, TikTok Commercial Music Library / Audible Magic, SoundCloud Content Protection, DistroKid / TuneCore / CD Baby audio fingerprinting systems</strong>, or any similar automated rights-enforcement system.</li>
          <li><strong>No Unauthorized DSP Distribution or Impersonation:</strong> Distribute unmodified recordings to commercial Digital Service Providers (Spotify, Apple Music, Amazon Music, Tidal, Deezer, etc.) or claim ownership of any artist profile or band name created by Michael P. Ragsdale. <strong>DistroKid</strong> is the sole authorized commercial DSP distributor for Engine Room Records.</li>
          <li><strong>No PRO or Royalty Society Claims:</strong> Register any recording or composition from the Services with any Performing Rights Organization or mechanical/neighboring rights collection society (ASCAP, BMI, SESAC, The MLC, SoundExchange, PRS, SOCAN, etc.) as your own work.</li>
          <li><strong>Protection of Official US ISRC Agency Registrant Prefix (<code>QTAHP</code>):</strong> Registrant Prefix <a href="/isrc"><code>QTAHP</code></a> (<code>QTAHP2600001</code> and sequential designations) is officially allocated by the <strong>US ISRC Agency</strong> (<code>usisrc.org</code>) exclusively to <strong>Michael Ragsdale</strong> (Registrant ID: <code>185611</code>). Any unauthorized use, spoofing, prepending of country codes (such as <code>USQTA...</code>), or re-registration of <code>QTAHP</code> ISRCs is a material breach of these Terms and will be reported to the US ISRC Agency, IFPI, and applicable DSP fraud departments.</li>
        </ul>
      </div>
    </section>

    <section class="section-block" aria-labelledby="billing-heading">
      <div class="section-header">
        <span class="eyebrow">3. Zero Consumer Billing &amp; Closed Imprint Policy</span>
        <h2 id="billing-heading">3. Free Public Web Properties, Fourthwall Merchant of Record &amp; Closed Roster</h2>
      </div>
      <div class="grid-2">
        <article class="card">
          <div>
            <h3>Zero Consumer Subscriptions &amp; Fourthwall Storefront</h3>
            <p style="font-size: 0.9rem; color: var(--text-secondary); margin: 0;">
              All <code>*.raggiesoft.com</code> web properties and <a href="https://music.raggiesoft.com">RaggieSoft Engine Room</a> are provided <strong>100% free of charge ($0.00)</strong> with zero paid user accounts or subscriptions. All merchandise and digital album purchases on <code>store.raggiesoft.com</code> are processed by <strong>Fourthwall Inc.</strong> as the independent legal <strong>Merchant of Record</strong> under Fourthwall&rsquo;s Terms and Refund Policy. Custom B2B commercial sync licenses are executed solely via written agreement.
            </p>
          </div>
        </article>
        <article class="card">
          <div>
            <h3>Closed-System Roster &amp; Anti-Impersonation Notice</h3>
            <p style="font-size: 0.9rem; color: var(--text-secondary); margin: 0;">
              Engine Room Records is a strictly closed private imprint; every band on our roster is an AI-assisted musical persona directed solely by Michael P. Ragsdale. We do not sign external artists, accept unsolicited demos, or recruit via third-party job boards or chat apps. Any unsolicited submissions sent to our domains are automatically deleted unread at the mail transport layer.
            </p>
          </div>
        </article>
      </div>
    </section>

    <section class="section-block" aria-labelledby="liability-heading">
      <div class="section-header">
        <span class="eyebrow">4. Liability Cap, Indemnification &amp; Governing Law</span>
        <h2 id="liability-heading">4. Disclaimer of Warranties, $0.00 Personal Liability Cap &amp; Norfolk Venue</h2>
      </div>
      <div class="callout-box">
        <p style="font-size: 0.88rem; color: var(--text-secondary); margin: 0 0 0.65rem;">
          <strong>A. &ldquo;AS IS&rdquo; DISCLAIMER:</strong> THE SERVICES, SOFTWARE, AUDIO STREAMS, AND ALL CONTENT ARE PROVIDED <strong>&ldquo;AS IS&rdquo;</strong> AND <strong>&ldquo;AS AVAILABLE&rdquo;</strong> WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING IMPLIED WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE, TITLE, AND NON-INFRINGEMENT.
        </p>
        <p style="font-size: 0.88rem; color: var(--text-secondary); margin: 0 0 0.65rem;">
          <strong>B. LIMITATION OF PERSONAL LIABILITY ($0.00 CAP):</strong> TO THE MAXIMUM EXTENT PERMITTED BY APPLICABLE LAW, IN NO EVENT SHALL <strong>MICHAEL P. RAGSDALE</strong> (OR HIS UNINCORPORATED CREATIVE IMPRINTS <strong>RAGGIESOFT</strong>, <strong>RAGGIESOFT MEDIA</strong>, <strong>ENGINE ROOM RECORDS</strong>, OR <strong>OCEAN VIEW ARCHIVES</strong>) BE PERSONALLY LIABLE FOR ANY INDIRECT, INCIDENTAL, SPECIAL, CONSEQUENTIAL, EXEMPLARY, OR PUNITIVE DAMAGES, OR ANY LOSS OF PROFITS, REVENUE, DATA, OR GOODWILL. BECAUSE THE PUBLIC SERVICES ARE PROVIDED FREE OF CHARGE, MICHAEL P. RAGSDALE&rsquo;S TOTAL AGGREGATE PERSONAL LIABILITY FOR ALL CLAIMS ARISING OUT OF OR RELATING TO THESE TERMS OR THE SERVICES SHALL NOT EXCEED THE GREATER OF <strong>$0.00 USD</strong> OR THE ACTUAL AMOUNT OF DIRECT COMMERCIAL LICENSING FEES YOU PAID DIRECTLY TO MICHAEL P. RAGSDALE IN THE TWELVE (12) MONTHS IMMEDIATELY PRECEDING THE CLAIM (EXCLUDING PAYMENTS TO THIRD-PARTY MERCHANTS OF RECORD SUCH AS FOURTHWALL INC. OR EXTERNAL DSPs).
        </p>
        <p style="font-size: 0.88rem; color: var(--text-secondary); margin: 0 0 0.65rem;">
          <strong>C. USER INDEMNIFICATION:</strong> You agree to defend, indemnify, and hold harmless Michael P. Ragsdale from and against any claims, liabilities, damages, losses, and expenses (including reasonable attorneys&rsquo; fees) arising out of your breach of these Terms or any unauthorized Content ID, audio fingerprinting, PRO, or ISRC claim submitted by you.
        </p>
        <p style="font-size: 0.88rem; color: var(--text-secondary); margin: 0;">
          <strong>D. GOVERNING LAW &amp; EXCLUSIVE VENUE:</strong> These Terms are governed by the laws of the <strong>Commonwealth of Virginia</strong> and applicable US federal law. Any legal action or proceeding arising out of or relating to these Terms or the Services shall be instituted exclusively in the <strong>state courts located in the City of Norfolk, Virginia</strong>, or the <strong>United States District Court for the Eastern District of Virginia (Norfolk Division)</strong>.
        </p>
      </div>

      <div class="card" style="margin-top: 1rem; padding: 1.1rem;">
        <h3 style="font-size: 0.95rem; margin: 0 0 0.45rem;">Public Revision Ledger (Git-Tracked)</h3>
        <ul style="margin: 0; padding-left: 1.2rem; font-size: 0.84rem; color: var(--text-secondary);">
          <li><strong>January 2, 2027:</strong> Formalized the Two-Tier <em>Ghosts</em>-style audio &amp; Story Cinema&trade; licensing boundary: <strong>128 kbps MP3 Community Editions</strong>, lyrics, and <code>/suno-prompts/</code> remain open under <strong>CC BY-SA 4.0</strong>, while <strong>320 kbps, V0, OGG, Apple Lossless, FLAC, and WAV Collector Studio Masters</strong> and <strong>Story Cinema&trade;</strong> presentations are governed by an <strong>All Rights Reserved Personal-Use Collector License</strong>.</li>
          <li><strong>October 26, 2026:</strong> Added explicit natural-person operator disclosure (Michael P. Ragsdale vs. fictional in-universe LLCs), anti-hijacking prohibitions (Content ID, audio fingerprinting, PRO registration, and US ISRC Agency prefix <code>QTAHP</code> protection), zero consumer billing disclosure, explicit $0.00 personal liability cap, user indemnification, and hardcoded effective/revision dates.</li>
          <li><strong>March 29, 2026:</strong> Initial publication of the RaggieSoft &amp; Engine Room Records Hybrid Licensing Framework (MIT Code License + CC BY-SA 4.0 / DSP / Commercial Sync Content License).</li>
        </ul>
      </div>
    </section>
  `;

  return renderDocumentShell({
    title: 'Terms & Licensing | Engine Room Records',
    description: 'Terms and Two-Tier Licensing for Engine Room Records: MIT code; 128 kbps MP3 & lyrics under CC BY-SA 4.0; Studio Masters & Story Cinema reserved.',
    canonicalPath: '/terms',
    bodyHtml
  });
}

/**
 * Renders `/privacy` page for `engineroom.raggiesoft.com` with full natural-person
 * data controller disclosure, Zero-Database Architecture, localStorage, DigitalOcean NYC1,
 * Cloudflare WAF/CDN, Google Analytics 4 (`G-P9RG9JVYB6`), Microsoft 365 / Bookings,
 * Fourthwall Merchant-of-Record separation, and git-tracked revision ledger.
 * @returns {string}
 */
export function renderPrivacyPage() {
  const bodyHtml = `
    <nav aria-label="Breadcrumb" style="margin-bottom: 1rem; font-size: 0.85rem;">
      <a href="/">Engine Room Records</a> &rsaquo; <strong>Privacy Policy</strong>
    </nav>

    <section class="hero-card" aria-labelledby="privacy-heading">
      <span class="eyebrow">Legal &bull; Privacy-First Listening &amp; Archival Experience</span>
      <h1 id="privacy-heading">Privacy Policy</h1>
      <p style="font-family: monospace; font-size: 0.86rem; color: var(--accent-amber); margin: 0 0 0.5rem;">
        <strong>Effective Date:</strong> March 29, 2026 &bull; <strong>Last Updated:</strong> January 2, 2027
      </p>
      <p class="lead">
        Effective across <strong>Engine Room Records</strong> (<strong>engineroom.raggiesoft.com</strong>), <a href="https://music.raggiesoft.com">RaggieSoft Engine Room</a> (<strong>music.raggiesoft.com</strong>), and all <strong>*.raggiesoft.com</strong> properties operated by <strong>Michael P. Ragsdale</strong>.
      </p>
    </section>

    <section class="section-block" aria-labelledby="controller-heading">
      <div class="section-header">
        <span class="eyebrow">1. Operator Identity &amp; Account-Free Privacy Design</span>
        <h2 id="controller-heading">1. Operator Identity &amp; Account-Free Privacy Design</h2>
      </div>
      <div class="callout-box card-accent-primary">
        <p style="font-size: 0.92rem; color: var(--text-secondary); margin: 0 0 0.65rem;">
          These web properties are owned and operated by <strong>Michael P. Ragsdale</strong>, a natural person and individual creator residing in the <strong>Commonwealth of Virginia</strong>, operating under the unincorporated creative imprints <strong>RaggieSoft</strong>, <strong>RaggieSoft Media</strong>, <strong>Engine Room Records</strong> (music imprint), and <strong>Ocean View Archives</strong> (literary/book publishing imprint)—each strictly without &ldquo;LLC&rdquo;, &ldquo;Inc.&rdquo;, or &ldquo;Corp.&rdquo; (any &ldquo;LLC&rdquo; or &ldquo;Trust&rdquo; names appearing in site lore are fictitious worldbuilding creations).
        </p>
        <p style="font-size: 0.92rem; color: var(--text-secondary); margin: 0;">
          Every property on the RaggieSoft network is designed to respect your privacy without requiring an account: we maintain no customer account databases, no user registration or login walls, no comment sections, and no payment card forms on our servers.
        </p>
      </div>
    </section>

    <section class="section-block" aria-labelledby="data-heading">
      <div class="section-header">
        <span class="eyebrow">2. Information Processed &amp; Third-Party Services</span>
        <h2 id="data-heading">2. How Information Is Processed Across Our Network</h2>
      </div>
      <div class="grid-2">
        <article class="card">
          <div>
            <span class="badge" style="margin-bottom: 0.4rem;">100% On Your Device</span>
            <h3>A. On-Device Browser Preferences</h3>
            <p style="font-size: 0.88rem; color: var(--text-secondary); margin: 0;">
              To remember your light/dark appearance preference and, on <a href="https://music.raggiesoft.com">music.raggiesoft.com</a>, your playback queue and preferred streaming service, your browser saves these settings privately on your own device. This data is never transmitted to our servers.
            </p>
          </div>
        </article>
        <article class="card">
          <div>
            <span class="badge" style="margin-bottom: 0.4rem;">Standard Web Hosting</span>
            <h3>B. Web Server Logs &amp; Media Delivery</h3>
            <p style="font-size: 0.88rem; color: var(--text-secondary); margin: 0;">
              Our web server and media delivery service (hosted on <strong>DigitalOcean</strong>) record standard web access logs (IP address, requested page, browser type, and timestamp) solely for keeping the site running reliably and preventing abuse. Logs are rotated automatically and never sold.
            </p>
          </div>
        </article>
        <article class="card">
          <div>
            <span class="badge" style="margin-bottom: 0.4rem;">Network Security</span>
            <h3>C. Security &amp; Abuse Protection (Cloudflare, Inc.)</h3>
            <p style="font-size: 0.88rem; color: var(--text-secondary); margin: 0;">
              All network traffic passes through <strong>Cloudflare, Inc.</strong> for reliable delivery and protection against automated attacks. Cloudflare may set strictly necessary security cookies to verify human visitors.
            </p>
          </div>
        </article>
        <article class="card">
          <div>
            <span class="badge" style="margin-bottom: 0.4rem;">Anonymous Analytics</span>
            <h3>D. Google Analytics 4</h3>
            <p style="font-size: 0.88rem; color: var(--text-secondary); margin: 0;">
              We use <strong>Google Analytics 4</strong> to measure anonymous aggregate page views and referral sources with advertising personalization disabled. You may block Google Analytics at any time using content blockers or the Google Analytics Opt-Out Add-on without affecting site functionality.
            </p>
          </div>
        </article>
        <article class="card">
          <div>
            <span class="badge" style="margin-bottom: 0.4rem;">Direct Correspondence</span>
            <h3>E. Microsoft 365 &amp; Microsoft Bookings</h3>
            <p style="font-size: 0.88rem; color: var(--text-secondary); margin: 0;">
              If you voluntarily email us or schedule a consultation via <strong>Microsoft Bookings</strong>, your message is processed through Microsoft Corporation&rsquo;s cloud service solely to respond to your inquiry.
            </p>
          </div>
        </article>
        <article class="card">
          <div>
            <span class="badge" style="margin-bottom: 0.4rem;">Merchant of Record</span>
            <h3>F. Storefront (Fourthwall Inc.) &amp; External DSPs</h3>
            <p style="font-size: 0.88rem; color: var(--text-secondary); margin: 0;">
              Purchases on <strong>store.raggiesoft.com</strong> are processed directly by <strong>Fourthwall Inc.</strong> as Merchant of Record (<a href="https://store.raggiesoft.com/pages/privacy-policy" target="_blank" rel="noopener noreferrer">Fourthwall Privacy Policy ↗</a>). Michael P. Ragsdale never collects or stores payment card details. External streaming links (Spotify, Apple Music, Amazon Music, YouTube) are governed by those platforms&rsquo; privacy policies.
            </p>
          </div>
        </article>
      </div>
    </section>

    <section class="section-block" aria-labelledby="rights-heading">
      <div class="section-header">
        <span class="eyebrow">3. Your Privacy Rights &amp; Policy Updates</span>
        <h2 id="rights-heading">3. No Sale of Personal Data (VCDPA / CCPA / GDPR) &amp; Contact</h2>
      </div>
      <div class="callout-box">
        <p style="font-size: 0.9rem; color: var(--text-secondary); margin: 0 0 0.5rem;">
          <strong>We Do Not Sell or Share Personal Information:</strong> Michael P. Ragsdale does not sell, rent, or trade personal information to third parties or data brokers, and does not engage in targeted cross-context behavioral advertising. The Services are intended for general audiences and are not directed to children under 13.
        </p>
        <p style="font-size: 0.9rem; color: var(--text-secondary); margin: 0;">
          <strong>Contact:</strong> For privacy inquiries or requests regarding voluntary email correspondence, please contact <strong>Michael P. Ragsdale</strong> via <a href="https://raggiesoft.com/contact">https://raggiesoft.com/contact</a>.
        </p>
      </div>

      <div class="card" style="margin-top: 1rem; padding: 1.1rem;">
        <h3 style="font-size: 0.95rem; margin: 0 0 0.45rem;">Policy Revision History</h3>
        <ul style="margin: 0; padding-left: 1.2rem; font-size: 0.84rem; color: var(--text-secondary);">
          <li><strong>October 26, 2026:</strong> Added explicit natural-person operator disclosure (Michael P. Ragsdale vs. fictional in-universe LLCs), account-free privacy summary, disclosures for Google Analytics 4, Microsoft 365 / Microsoft Bookings, and VCDPA/CCPA/GDPR no-sale rights, and effective/revision dates.</li>
          <li><strong>March 29, 2026:</strong> Initial publication of the RaggieSoft &amp; Engine Room Records Privacy Policy.</li>
        </ul>
      </div>
    </section>
  `;

  return renderDocumentShell({
    title: 'Privacy Policy | Engine Room Records',
    description: 'Privacy Policy for Engine Room Records (engineroom.raggiesoft.com), operated by Michael P. Ragsdale. No user accounts, no customer databases, and private on-device preferences.',
    canonicalPath: '/privacy',
    bodyHtml
  });
}


