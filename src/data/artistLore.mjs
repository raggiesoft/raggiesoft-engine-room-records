/**
 * @license MIT
 * ============================================================================
 * src/data/artistLore.mjs — Engine Room Records (engineroom.raggiesoft.com)
 * ============================================================================
 * PLAIN-ENGLISH OVERVIEW (100-LEVEL JAVASCRIPT GUIDE):
 * What is this file?
 *   This ES Module acts as our structured, flat-file "lore database" for all
 *   musical projects distributed under Engine Room Records (`ERR-001` through
 *   `ERR-008`). Instead of querying a SQL database on a server, we store each
 *   band's biography, member lineup, origin story pillars, artwork URLs, and
 *   cross-site links inside one clean JavaScript dictionary object:
 *   `ARTIST_LORE_PROFILES`.
 *
 * How does it fit into the build lifecycle?
 *   - Imported by `scripts/build.mjs`, `src/renderers/pages-core.mjs`,
 *     `src/renderers/pages-artists-and-legal.mjs`, and `src/pages/artists/[slug].astro`.
 *   - At build time (`npm run build`), the site generator merges each band's
 *     profile here with live album and track counts from
 *     `raggiesoft-assets/engine-room-records/catalog.json` (matched by `slug`).
 *   - Produces the roster cards on `/`, the directory grid on `/artists`, and
 *     the dedicated `/artists/<slug>` dossier pages (including Schema.org
 *     `MusicGroup` JSON-LD structured data for search engines).
 *
 * Cross-Property Routing Rules:
 *   - Music playback & lyrics ALWAYS link to RaggieSoft Engine Room
 *     (`https://music.raggiesoft.com/<slug>`).
 *   - Companion novels ALWAYS link to RaggieSoft Book Reader
 *     (`https://books.raggiesoft.com/<book>`).
 *   - The Stardust Engine (`ERR-001`) hands off its deep 40-year lore to its own
 *     dedicated cosmic subdomain (`https://stardust.raggiesoft.com`).
 *
 * Object Schema Reference (Every Band Entry Contains):
 *   - `errId` (string): Official shared real-world & in-universe catalog prefix (`ERR-001`..`ERR-008`).
 *   - `slug` (string): URL-safe lowercase key matching `catalog.json` `artistSlug`.
 *   - `name`, `tagline`, `origin`, `yearsActive`, `primaryGenre` (string): Header display metadata.
 *   - `listeningRoomUrl`, `dedicatedSiteUrl`, `bookReaderUrl` (string): Cross-subdomain links.
 *   - `heroImage`, `ogImage`, `logoUrl` (string): Absolute CDN URLs on `assets.raggiesoft.com`.
 *   - `summary`, `whatKindOfMusic` (string): Consumer-friendly sound & story descriptions.
 *   - `members` (Array<{ name, role, notes }>): Personnel cards rendered on `/artists/<slug>`.
 *   - `lorePillars` (Array<{ title, body }>): Canonical history cards rendered on `/artists/<slug>`.
 * ============================================================================
 */

// Named export (`export const`) allows other `.mjs` and `.astro` files to import
// `ARTIST_LORE_PROFILES` by name: `import { ARTIST_LORE_PROFILES } from './artistLore.mjs'`.
// Keying the outer object by `slug` gives O(1) instant lookup (`ARTIST_LORE_PROFILES[slug]`)
// while `Object.keys(...)` and `Object.values(...)` let renderers loop over every band in order.
export const ARTIST_LORE_PROFILES = {
  // --------------------------------------------------------------------------
  // ERR-001: The Stardust Engine — Flagship 5-member family synth-rock unit.
  // Hands off deep band lore, rolling fleet, and cosmic novel to stardust.raggiesoft.com.
  // --------------------------------------------------------------------------
  'the-stardust-engine': {
    errId: 'ERR-001',
    slug: 'the-stardust-engine',
    name: 'The Stardust Engine',
    tagline: '80s Synth-Pop, Progressive Arena Rock & The Cosmic Tidal Lock Sound™',
    origin: 'Blacksburg, Virginia (Commonwealth Polytechnic Institute / CPI)',
    yearsActive: '1985–Present (2004–2014 Burnout Hiatus)',
    primaryGenre: '80s Synth-Pop / Arena Rock / 80s Cosmic Pop',
    listeningRoomUrl: 'https://music.raggiesoft.com/the-stardust-engine',
    dedicatedSiteUrl: 'https://stardust.raggiesoft.com',
    bookReaderUrl: 'https://books.raggiesoft.com/stardust-engine',
    secondaryBookUrl: 'https://books.raggiesoft.com/erin',
    secondaryBookTitle: 'Before the Distance: The Story of John & Erin',
    heroImage: 'https://assets.raggiesoft.com/stardust-engine/images/stardust-engine-hero.jpg',
    ogImage: 'https://assets.raggiesoft.com/engine-room-records/artists/the-stardust-engine/social-preview.jpg',
    logoUrl: 'https://assets.raggiesoft.com/engine-room-records/artists/the-stardust-engine/band-logo.png',
    summary:
      'The founding five-member family unit behind Engine Room Records. Forged at Commonwealth Polytechnic Institute (CPI) in 1985–1986 by siblings Ryan, Cassidy, and Holly O\'Connell and identical twin cousins Evan and Tyler Wright, The Stardust Engine blends soaring 1980s stadium synth-rock with Cassidy\'s zero-gravity Cosmic Tidal Lock Sound™.',
    whatKindOfMusic:
      'High-energy 1980s stadium AOR, driving analog synthesizers, sibling vocal duets, progressive rock suites (including the 15-minute "Escape Velocity / Ad Astra"), and lush zero-gravity "80s Cosmic Pop."',
    // Array of band member / ensemble personnel objects rendered as cards on `/artists/<slug>`.
    members: [
      {
        name: 'Ryan O\'Connell',
        role: 'Co-Lead Vocals, Lead Electric Guitar & Lyricist',
        notes: 'T10 paraplegic manual wheelchair user (unable to drive post-December 1990 I-81 crash); Cassidy\'s brother and safe person.'
      },
      {
        name: 'Cassidy O\'Connell',
        role: 'Co-Lead Vocals, Analog Synthesizers, Piano & Chief Audio Architect',
        notes: 'Pioneer of The Cosmic Tidal Lock Sound™ and composer of "Escape Velocity (Ad Astra)"; living with cerebral palsy and autism (never medically cleared to drive).'
      },
      {
        name: 'Holly O\'Connell, J.D., CFA',
        role: 'Manager, CEO (Engine Room Records, LLC) & Legal Architect',
        notes: 'Architect of the 1992 Friction walkout and the $2.4B O\'Connell Family Revocable Trust; Class A CDL co-driver & certified heavy-vehicle mechanic.'
      },
      {
        name: 'Evan Wright',
        role: 'Bass Guitar, Fretless Bass, Sub-Bass Synth Pedals & Systems',
        notes: 'Identical twin maternal cousin; joined Ryan and Cassidy at CPI in 1986; Class A CDL co-driver & certified heavy-vehicle/hydraulic-lift mechanic.'
      },
      {
        name: 'Tyler Wright',
        role: 'Acoustic/Electronic Drums, Percussion & Fleet Logistics',
        notes: 'Identical twin maternal cousin; joined Ryan and Cassidy at CPI in 1986; Class A CDL lead driver & certified heavy-diesel/motorcoach mechanic.'
      }
    ],
    // Array of canonical origin-story and history pillars rendered on `/artists/<slug>`.
    lorePillars: [
      {
        title: 'The 1986 Band Name Canon ("Stardust" + "Engine")',
        body: 'In 1986, when identical twin cousins Evan and Tyler Wright joined Cassidy and Ryan O\'Connell at CPI, the very first song the four of them wrote together was "The Stardust Engine"—celebrating their shared love of the cosmos ("Stardust") and the rockets to get you there ("Engine"). Too scared to shop the song around at first, they used its title to name the band before releasing it in 1987 as Track 13 on Electric Color. When Apex Records signed them, Apex executives cheaply branded Cassidy as their "Stardust" and Ryan as their "Engine"—a 1980s corporate marketing gimmick the band despises because it strips away their genuine love of the cosmos and rocket propulsion.'
      },
      {
        title: 'The 1992 "Friction" Emancipation & Birth of the Fortress',
        body: 'After Ryan\'s December 1990 spinal cord injury, newly assigned Apex executive Julian Vance—chasing Sunset Boulevard rumors that pop star Cydele was working on an explicit project called Sanctuary, which the band knew nothing about—came up with the title Friction. When it was presented to the band, they thought Apex was finally letting them explore orbital shuttle re-entry, having no idea the label meant sexual friction until "Shot 12" on September 18, 1992—where Vance, unaware Ryan and Cassidy were siblings or that 15 Midwest radio program directors at Live in Chicago had witnessed Ryan\'s unauthorized sibling intro and threatened a Midwest airplay blacklist, detonated the contract. Holly O\'Connell intervened, reclaimed 100% of the band\'s masters, and founded Engine Room Records, LLC in-universe as an impenetrable artist sanctuary.'
      },
      {
        title: 'Dedicated Cosmic Portal (stardust.raggiesoft.com)',
        body: 'Because The Stardust Engine\'s biography, 12+ album eras, rolling sanctuary fleet (the 2002 Sainte-Claire 45H3 "The Iron Horse", the 2004 Prairie Coachworks RLFD30 Launch Unit #001, and its 2015 Prairie Coachworks RLFD30 replacement), and companion novels span four decades, their full band lore now resides on its own dedicated cosmic portal at stardust.raggiesoft.com.'
      }
    ]
  },

  // --------------------------------------------------------------------------
  // ERR-002: Fractured Prisms — British-American progressive synth-pop & rock opera duo.
  // Also serves as the 301 redirect destination for `https://fracturedprisms.com`.
  // --------------------------------------------------------------------------
  'fractured-prisms': {
    errId: 'ERR-002',
    slug: 'fractured-prisms',
    name: 'Fractured Prisms',
    tagline: 'British Synth-Pop & Gaslamp-Lit 1980s Progressive Art-Rock Operas',
    origin: 'Romford (East London), UK & Williamsport / Hagerstown, Maryland',
    yearsActive: '1983–Present (Rescued via the 1999 London Discovery)',
    primaryGenre: '80s Progressive Art-Rock / British Synth-Pop / Victorian Rock Opera',
    listeningRoomUrl: 'https://music.raggiesoft.com/fractured-prisms',
    dedicatedSiteUrl: 'https://engineroom.raggiesoft.com/artists/fractured-prisms',
    bookReaderUrl: 'https://books.raggiesoft.com/fractured-prisms',
    heroImage: 'https://assets.raggiesoft.com/engine-room-records/artists/fractured-prisms/social-preview.jpg',
    ogImage: 'https://assets.raggiesoft.com/engine-room-records/artists/fractured-prisms/social-preview.jpg',
    logoUrl: 'https://assets.raggiesoft.com/engine-room-records/artists/fractured-prisms/band-logo.jpg',
    summary:
      'Formed by surviving British-American siblings Claire Manning (older sister; autistic and living with lifelong cerebral palsy, uses a manual wheelchair) and Rhys Manning (younger brother; neurotypical synthesizer architect and lifelong safe person) after the winter 1981 M6 Shap Fell motorway pileup claimed the other four members of the Manning Family Orchestra. Fleeing to their father\'s vacant 1960s ranch house in Williamsport, Maryland, they built "The Fragile Fortress"—weaving the salvaged instruments of their lost family (including Cousin Gwen\'s wooden concert flute) into towering 1980s analog synthesizer rock operas set inside the gaslamp-lit 1883 Victorian sanctuary of The Hollow Square.',
    whatKindOfMusic:
      'Lush 1980s British progressive synth-pop, classical wooden concert flute lead melodies ("Gwen\'s Flute"), vintage analog sequencers and 1980s digital drum-machine gated percussion, and cinematic Victorian-meets-1980s concept albums.',
    // Array of band member / ensemble personnel objects rendered as cards on `/artists/<slug>`.
    members: [
      {
        name: 'Claire Manning ("The Voice in the Fog")',
        role: 'Lead Vocals, Cousin Gwen\'s Wooden Concert Flute & Lyrical Vanguard',
        notes: 'Older sister (20 in 1981; 22 in 1983). Has lived with cerebral palsy her entire life (uses a manual wheelchair) and is autistic (highly verbal), experiencing intense sensory depth and nighttime terrors anchored by her brother Rhys.'
      },
      {
        name: 'Rhys Manning ("The Mechanical Heart")',
        role: 'Analog Synthesizers, Sequencers, Drum Machine Programming, Julian\'s Electric Bass, Simon\'s Guitars & Lifelong Safe Person',
        notes: 'Younger brother (18 in 1981; 20 in 1983). Neurotypical anchor and 24/7 caretaker for Claire since childhood in their accessible Romford home; engineered the Williamsport Fragile Fortress and Hagerstown Colonial Theatre sanctuary.'
      },
      {
        name: 'Gwen Manning — In Memoriam (The Missing Four)',
        role: 'Cousin • Woodwinds (Oboe, Clarinet & Wooden Concert Flute)',
        notes: 'Lost in the winter 1981 M6 Shap Fell motorway crash. Composed the centering "Safe Harbor" melody before shows; her wooden concert flute—the very first instrument the family ever purchased—was salvaged from the wreckage and is played by Claire on "Mirrors of Yesterday" and "The Hollow Square."'
      },
      {
        name: 'Alistair Manning — In Memoriam (The Missing Four)',
        role: 'Older Brother • Acoustic Drum Kit, Gongs & Orchestral Chimes',
        notes: 'Lost in the winter 1981 M6 Shap Fell motorway crash. The powerhouse heartbeat of the original Manning Family Orchestra; Rhys\'s heavy 1983 drum-machine programming and gated toms mechanically rebuild Alistair\'s pulse.'
      },
      {
        name: 'Julian Hayes — In Memoriam (The Missing Four)',
        role: 'Cousin • Electric Bass Guitar & Classical Cello',
        notes: 'Lost in the winter 1981 M6 Shap Fell motorway crash. Wove deep, cinematic low-end melodies; Rhys plays Julian\'s actual salvaged electric bass paired with fretless bass synthesizers.'
      },
      {
        name: 'Simon Hayes — In Memoriam (The Missing Four)',
        role: 'Cousin • Acoustic & Electric Lead Guitars',
        notes: 'Lost in the winter 1981 M6 Shap Fell motorway crash. Architect of their soaring guitar solos; Rhys plays Simon\'s actual guitars using his old picks and loops them into sequencers, while Claire\'s virtuoso flute solo replaces the guitar solo on "Mirrors of Yesterday."'
      }
    ],
    // Array of canonical origin-story and history pillars rendered on `/artists/<slug>`.
    lorePillars: [
      {
        title: 'Winter 1981: The M6 Shap Fell Motorway Disaster & The Missing Four',
        body: 'Originally a six-piece family ensemble—the Manning Family Orchestra—tragedy struck in the winter of 1981 when a sudden freezing-fog white-out and black-ice multi-car pileup on the M6 motorway over Shap Fell in Cumbria claimed the four touring members of their generation: cousin Gwen Manning (woodwinds), older brother Alistair Manning (percussion), cousin Julian Hayes (electric bass & cello), and cousin Simon Hayes (lead guitars). Claire (20) and Rhys (18) survived only because they were hundreds of miles south at their accessible childhood home in Romford, East London—a house built with wider door frames, gentle transitions, and no sharp corners, surrounded by understanding lifelong neighbors like Mrs. Allen and the Bennetts.'
      },
      {
        title: 'Romford, 1982: Why Martin Never Legally Married Claire & "The Day the Telly Man Knocked"',
        body: 'In 1982, grieving and seeking normalcy, Claire moved into a Romford flat with Martin (surname-less by design)—who deliberately skipped civil marriage registration and a legal certificate so he could call her "my wife" socially while avoiding paper trails and spousal obligations. When Martin refused to assist with Claire\'s daily physical care, she packed her bags and called Rhys. That mid-morning, while Martin was away on the 5:25 PM commuter train schedule, a TV Licence Enquiry Officer ("the telly man") knocked because Martin had cheaped out and held only a black-and-white licence for a colour television. Respecting polite officials who followed rules, Claire welcomed the officer at eye level with real tea and fresh canary creams, truthfully showed mail proving her permanent address was with her brother Rhys, and handed over the colour TV receipt in Martin\'s name. Rhys arrived early to bring her home; because there was never a legal marriage, no divorce was required, and at 5:25 PM Martin returned to an empty flat and a formal TV Licence enforcement notice.'
      },
      {
        title: 'Williamsport, Maryland ("The Fragile Fortress"), Route 441 & The 1983 IRS Reality Check',
        body: 'Born to an American father from Williamsport, Maryland (Washington County) and a British mother, Rhys and Claire used their dual citizenship and generational inheritance to relocate to their father\'s vacant 1960s ranch house in Williamsport, relying on the Route 441 County Commuter bus for daytime autonomy. Inside this "Fragile Fortress," they recorded 1983\'s Carnaby Street with zero session musicians—playing the salvaged instruments of Gwen, Alistair, Julian, and Simon alongside banks of analog and digital synthesizers. When "The Hollow Square" spent 14 weeks at #1 on the US and UK charts, the sudden royalty windfall triggered an unexpected IRS tax bill (having paid HMRC in the UK, the young siblings hadn\'t realized dual citizens owed US tax filings).'
      },
      {
        title: '1984–1985: 1883 (The Rock Opera) & Live at Independence Stadium (Philadelphia, PA)',
        body: 'After releasing their 1984 two-disc Victorian concept album 1883, Fractured Prisms bypassed inaccessible clubs entirely by renting Philadelphia\'s 100,000-capacity Independence Stadium directly for their 1985 American Shores live spectacle. Claire and Rhys treated the stagehands, road crew, lighting engineers, and top-tier salaried "Session Ghosts" backing musicians with deep respect, warmth, and generosity—working together as a collaborative effort so long as Claire\'s wheelchair access, autistic sensory accommodations ("Play the Ink" predictability and the "Hold the Line" static blue-wash synth drone), and the sacred family instruments were respected. Following the encore ("The Hollow Square"), a soundproofed conversion van with a flat ADA ramp and warm amber train-carriage lighting carried them down I-95 South to I-70 West back to Williamsport.'
      },
      {
        title: 'The Hagerstown 70mm Soundstage, The Soho Mail-Drop Decoy & The 1914 Colonial Theatre',
        body: 'To protect their privacy in Washington County, MD, the siblings routed all fan mail through a rented Soho, London P.O. Box decoy while filming 35mm and 70mm optical-double-exposure music videos inside an industrial hangar in Hagerstown ("Apex Industrial Holdings") housing a 360-degree 1883 Victorian set with hidden hydraulic lifts. In 1984, they purchased Downtown Hagerstown\'s 1914 Colonial Theatre in cash before demolition—reopening it in late 1987 for 39-minute live sets at 8:00 PM with a stepless sloped auditorium floor, a hidden locking standing frame beneath Claire\'s 1883 Victorian gowns, a disguised 1914 mahogany "birdcage" hydraulic elevator, a strictly dry British refreshment room (serving proper tea, canary creams, and newspaper-cone fish & chips), and the lead-and-velvet soundproofed Subterranean Vault basement apartment.'
      },
      {
        title: 'The 1999 London Discovery & Engine Room Records Sanctuary',
        body: 'In 1999, during The Stardust Engine\'s Hard Reset tour stop in London, Holly and Cassidy O\'Connell uncovered the archival Carnaby Street and 1883 master vaults and traced the Soho mail drop back to Maryland—welcoming Claire and Rhys Manning into the permanent artist-first sanctuary of Engine Room Records.'
      }
    ]
  },

  // --------------------------------------------------------------------------
  // ERR-003: The Paper Wall — Literary alternative/industrial rock opera collective.
  // Formerly known under the working title "Mirage"; links to `books.raggiesoft.com/luna-leo`.
  // --------------------------------------------------------------------------
  'the-paper-wall': {
    errId: 'ERR-003',
    slug: 'the-paper-wall',
    name: 'The Paper Wall',
    tagline: 'Cinematic Literary Rock Operas & Alternative Industrial Sanctuary',
    origin: 'Blacksburg, Virginia & Haven City / Seattle, Washington',
    yearsActive: '2000–Present (Signed 2001, formerly working title "Mirage")',
    primaryGenre: 'Literary Rock Opera / Alternative & Industrial Rock',
    listeningRoomUrl: 'https://music.raggiesoft.com/the-paper-wall',
    dedicatedSiteUrl: 'https://engineroom.raggiesoft.com/artists/the-paper-wall',
    bookReaderUrl: 'https://books.raggiesoft.com/luna-leo',
    heroImage: 'https://assets.raggiesoft.com/engine-room-records/artists/the-paper-wall/social-preview.jpg',
    ogImage: 'https://assets.raggiesoft.com/engine-room-records/artists/the-paper-wall/social-preview.jpg',
    logoUrl: 'https://assets.raggiesoft.com/engine-room-records/artists/the-paper-wall/band-logo.jpg',
    summary:
      'Engine Room Records\' first outside signing (2001). Formed by Julian Croft ("Leo") and Maya Sterling ("Olivia") alongside Julian\'s sisters and cousins, The Paper Wall transforms survival, disability rights, and found-family sanctuary into multi-volume literary rock operas.',
    whatKindOfMusic:
      'Emotionally raw theatrical rock operas, dynamic quiet-to-loud alternative rock builds, industrial percussion, and autobiographical storytelling across multi-book concept albums.',
    // Array of band member / ensemble personnel objects rendered as cards on `/artists/<slug>`.
    members: [
      {
        name: 'Julian Croft ("Leo")',
        role: 'Lead Vocals, Lyricist & Primary Composer',
        notes: 'Wheelchair user who escaped domestic abuse on a cross-country Pathfinder bus journey documented in Static & Silence.'
      },
      {
        name: 'Maya Sterling ("Olivia")',
        role: 'Percussion, Co-Lead Vocals & Care Partner',
        notes: 'Julian\'s life partner; legally separated only by the "Paper Wall" trust required to preserve Julian\'s critical healthcare.'
      },
      {
        name: 'The Sisters — Izzy ("Luna"), Bea ("Stella"), & Charlotte ("Charlie") Croft',
        role: 'Guitars, Keys, Harmonies & Protective Inner Circle',
        notes: 'Julian\'s devoted sisters who anchored his recovery and return to Safe Harbor.'
      },
      {
        name: 'The Cousins — Diana Hale, Ellie Cross, & Fiona Croft',
        role: 'Bass, Strings, Stage Security & Operations',
        notes: 'The "Enforcers" ensuring zero boundary violations at rehearsals and live performances.'
      }
    ],
    // Array of canonical origin-story and history pillars rendered on `/artists/<slug>`.
    lorePillars: [
      {
        title: 'October 2000 at Kincaid Hall: "We\'re Going to Build an Engine, Too"',
        body: 'In October 2000, nineteen-year-old Julian Croft—newly arrived at CPI after escaping his abuser ("Vanessa")—rolled into the back of Kincaid Hall during orientation. Watching Ryan O\'Connell command 60,000 Ironheads from his wheelchair during "Ignition (The Forger\'s Call)" surrounded by his protective family, Julian gripped Maya\'s hand and realized he did not need to be "cured" to command a stage: "We\'re going to build an engine, too."'
      },
      {
        title: 'Why the Band Is Named "The Paper Wall" (The SSI/Medicaid Marriage Penalty)',
        body: 'Julian Croft and Maya Sterling live as a devoted married couple, yet remain legally single on paper. Under restrictive federal disability statutes, legal marriage would immediately strip Julian of his SSI and Medicaid coverage—a catastrophic loss of life-sustaining care. Holly O\'Connell drafted a specialized special-needs and IP asset protection trust—colloquially called "The Paper Wall"—allowing Engine Room Records, LLC to fund their housing, touring, and medical autonomy without disqualifying Julian\'s benefits.'
      },
      {
        title: 'Static & Silence (Books 1 & 2) & The Pasco Lock',
        body: 'Released in 2001, the two-volume rock opera Static & Silence (Book 1: The Long Road West and Book 2: The Journey Home) chronicles Julian\'s harrowing escape—from "The Pasco Lock" and "Curbstone, 4 AM" to "165 to Burien," "A TTY Lifeline," and "Sanctuary."'
      }
    ]
  },

  // --------------------------------------------------------------------------
  // ERR-005: The Arctic Symphony Project — Holiday symphonic rock & trilingual winter operas.
  // Originally recorded in-universe as "The Winter Palace"; links to `books.raggiesoft.com/julian`.
  // --------------------------------------------------------------------------
  'the-arctic-symphony-project': {
    errId: 'ERR-005',
    slug: 'the-arctic-symphony-project',
    name: 'The Arctic Symphony Project',
    tagline: 'Holiday Symphonic Rock, Neoclassical Metal & Trilingual Winter Operas',
    origin: 'Ewell (Williamsburg), Virginia & Llanfair PG, Anglesey, Wales',
    yearsActive: '1996–Present (Originally recorded as The Winter Palace)',
    primaryGenre: 'Holiday Symphonic Rock / Neoclassical Metal / Rock Opera',
    listeningRoomUrl: 'https://music.raggiesoft.com/the-arctic-symphony-project',
    dedicatedSiteUrl: 'https://engineroom.raggiesoft.com/artists/the-arctic-symphony-project',
    bookReaderUrl: 'https://books.raggiesoft.com/julian',
    heroImage: 'https://assets.raggiesoft.com/engine-room-records/artists/the-arctic-symphony-project/social-preview.jpg',
    ogImage: 'https://assets.raggiesoft.com/engine-room-records/artists/the-arctic-symphony-project/social-preview.jpg',
    logoUrl: 'https://assets.raggiesoft.com/engine-room-records/artists/the-arctic-symphony-project/band-logo.jpg',
    summary:
      'Born on a freezing December night in 1996 when the Rowlands and Harrison siblings turned their Williamsburg living room into an emergency broadcast studio to guide abducted 14-year-old Julian ("Julep") home across the Appalachian Mountains with "Upon This Winter\'s Night."',
    whatKindOfMusic:
      'Sweeping Trans-Siberian-scale symphonic rock, soaring distorted electric guitars, Baroque cello counter-melodies, silver glockenspiel, Brahms music-box motifs, and trilingual choirs (Cymraeg Welsh, Québécois French, and English).',
    // Array of band member / ensemble personnel objects rendered as cards on `/artists/<slug>`.
    members: [
      {
        name: 'Julian "Julep" Rowlands',
        role: 'Conceptual Heart, Music Box Motif & Archival Narrator',
        notes: '14-year-old wheelchair user whose December 1996 abduction to Ohio and survival sparked "Upon This Winter\'s Night."'
      },
      {
        name: 'Gabriel & Gwendolyn Rowlands',
        role: 'Lead Electric Guitar (Gabriel) & Lead Cello / Orchestral Direction (Gwendolyn)',
        notes: 'Julian\'s fiercely protective older twin siblings who engineered the 1996 Appalachian radio beacon.'
      },
      {
        name: 'Maria Harrison-Rowlands & Clara Harrison',
        role: 'Silver Glockenspiel, Soprano Vocals & Trilingual Choral Arrangements',
        notes: 'Identical twin sisters who wove Julian\'s Brahms "Wiegenlied" music box into the symphonic rock anthem.'
      }
    ],
    // Array of canonical origin-story and history pillars rendered on `/artists/<slug>`.
    lorePillars: [
      {
        title: 'December 1996: The Appalachian Radio Beacon ("Upon This Winter\'s Night")',
        body: 'When fourteen-year-old Julian Rowlands was abducted toward Ohio in December 1996 without his custom wheelchair, his older twin siblings Gabriel and Gwendolyn and twins Maria and Clara transformed their Ewell, Virginia living room into a war room. Sampling Julian\'s cherished brass Brahms "Wiegenlied" music box and pairing it with roaring electric guitars, cello, and silver glockenspiel, they pressed the track to DAT and convinced late-night FM engineers along the Blue Ridge and Appalachian mountain spine to broadcast "Upon This Winter\'s Night" every hour on the hour—giving Julian a coded acoustic compass that he had not been forgotten.'
      },
      {
        title: 'The Vanguard Horizon Vault & The 2007 Trilingual Liberation',
        body: 'In 1996, predatory label Vanguard Horizon forced the family to cut a 3-minute English-only radio edit while locking their full 5-minute Welsh (Cymraeg), Québécois French, and Trilingual "Family Mix" masters in a corporate vault. A decade later, in 2007, Samantha and Engine Room Records acquired and liquidated Vanguard Horizon\'s catalog—returning 100% of the master tapes to the Rowlands family.'
      },
      {
        title: 'Tales from the Solstice (3-Disc Symphonic Rock Opera)',
        body: 'With their masters liberated, the ensemble re-christened themselves The Arctic Symphony Project and recorded the 3-disc symphonic rock opera Tales from the Solstice (2007), uniting Julian\'s 1996 Appalachian beacon with Matthew\'s cross-country survival and culminating in the restored Trilingual "Family Mix" of "Upon This Winter\'s Night." Read the complete companion novel Upon This Winter\'s Night: The Story of Julian Rowlands at books.raggiesoft.com/julian.'
      }
    ]
  },

  // --------------------------------------------------------------------------
  // ERR-006: Crimson Node — Albemarle County stadium synth-prog & rotating vocal phalanx.
  // Directed by non-verbal wheelchair-using producer Matt Miller; links to `books.raggiesoft.com/crimson-node`.
  // --------------------------------------------------------------------------
  'crimson-node': {
    errId: 'ERR-006',
    slug: 'crimson-node',
    name: 'Crimson Node',
    tagline: 'The Albemarle County Garage Sessions — Stadium Synth-Prog & DevOps Rock',
    origin: 'Albemarle County (Charlottesville), Virginia ("The Kids House")',
    yearsActive: '2000–Present',
    primaryGenre: 'Stadium Synth-Prog / 80s Arena Rock / Power-Pop',
    listeningRoomUrl: 'https://music.raggiesoft.com/crimson-node',
    dedicatedSiteUrl: 'https://engineroom.raggiesoft.com/artists/crimson-node',
    bookReaderUrl: 'https://books.raggiesoft.com/crimson-node',
    heroImage: 'https://assets.raggiesoft.com/engine-room-records/artists/crimson-node/social-preview.jpg',
    ogImage: 'https://assets.raggiesoft.com/engine-room-records/artists/crimson-node/social-preview.jpg',
    logoUrl: 'https://assets.raggiesoft.com/engine-room-records/artists/crimson-node/band-logo.jpg',
    summary:
      'Engineered inside a sound-dampened Albemarle County garage by Courtney Evans and the Miller, Brooks, and Pelletier phalanx, Crimson Node is directed by non-verbal wheelchair-using producer Matt Miller from his custom Tactile Command Rig and fronted by a powerhouse rotating female vocal lineup.',
    whatKindOfMusic:
      'High-octane stadium synth-prog, precision rhythm-section grooves ("Quality of Service", "The Flight Path"), and rotating five-part female lead vocals.',
    // Array of band member / ensemble personnel objects rendered as cards on `/artists/<slug>`.
    members: [
      {
        name: 'Matt Miller ("The Manager / The Crimson Node")',
        role: 'Executive Producer, Sequencer Routing & Tactile Command Rig Architect',
        notes: 'Functionally non-verbal wheelchair user who directs every mix, arrangement, and cue from his custom Vanguard LogicPad rig without speaking a single word.'
      },
      {
        name: 'Courtney Evans, Emily Miller, Rachel Miller, Sarah Miller, Jessica Brooks, Chloe Brooks, & Shiloh Brooks',
        role: 'The Rotating Vocal Phalanx & Multi-Instrumentalists',
        notes: 'Rejecting a single frontperson, Courtney and the women of the Albemarle Kids House trade stadium belts, melodic 80s pop leads, punk grit, and soaring harmonies track by track.'
      },
      {
        name: 'Elise & Elodie Pelletier ("The Pelletier Twins")',
        role: 'Guest Vocal Duet, 16-Bit & Analog Synthesizers ("The Clearance Protocol")',
        notes: 'Trusted inner-circle best friends—only the second and third non-family members after Courtney Evans to earn full solo clearance in the Kids House sanctuary.'
      }
    ],
    // Array of canonical origin-story and history pillars rendered on `/artists/<slug>`.
    lorePillars: [
      {
        title: 'Matt Miller\'s Tactile Command Rig (Zero-Verbal Production Mastery)',
        body: 'Crimson Node was never built for commercial industry approval—it was engineered inside a sound-dampened garage at "The Kids House" in Albemarle County, Virginia. At the center of the room sits Matt Miller in his manual wheelchair. Functionally non-verbal, Matt designed a color-coded Tactile Command Rig that routes stems, click tracks, and dynamic bus compression in real time, proving that communication and leadership transcend spoken speech.'
      },
      {
        title: 'The Rotating Vocalist Architecture & Courtney Singing "Syntax Error"',
        body: 'Rather than placing the pressure of frontperson duties on one singer, Emily, Jessica, Courtney, Rachel, and Shiloh rotate through the vocal booth based on the emotional telemetry of each song—from the arena synth-prog of "The Flight Path" to the network-priority punk rush of "Quality of Service." Never originally planning to form a band, the household stumbled into music organically over December 1999 Winter Break out of a living-room heart-to-heart about what they wanted to build with their lives that placed Matt in the driver\'s seat—tacking leftover July moving blankets onto the Kids House garage walls, where, it was Courtney herself who pitched "The Illusion: Syntax Error" alongside "The Flight Path" and insisted on singing lead vocals—preserving a raw, unflinching snapshot of their high school crash on their earliest homemade garage CD-R.'
      },
      {
        title: 'Northwood, Piedmont & The Family Phalanx',
        body: 'Behind the music stands a fierce narrative of educational advocacy, redemption, and neurodivergent protection from Virginia Beach to Charlottesville—chronicled in the companion novel at books.raggiesoft.com/crimson-node.'
      }
    ]
  },

  // --------------------------------------------------------------------------
  // ERR-004: Mana Canvas — 16-bit SNES SPC-700 chiptune & symphonic fantasy rock collective.
  // Official soundtrack ensemble for the Runebreaker saga (`books.raggiesoft.com/runebreaker`).
  // --------------------------------------------------------------------------
  'mana-canvas': {
    errId: 'ERR-004',
    slug: 'mana-canvas',
    name: 'Mana Canvas',
    tagline: 'Symphonic Fantasy Rock, 16-Bit SNES Chiptune & Acoustic RPG Alchemy',
    origin: 'The Runebreaker Soundstage / Blacksburg Studio Collective',
    yearsActive: '1992–Present',
    primaryGenre: 'Symphonic Fantasy Rock / 16-Bit Chiptune Prog / JRPG Soundtrack',
    listeningRoomUrl: 'https://music.raggiesoft.com/mana-canvas',
    dedicatedSiteUrl: 'https://engineroom.raggiesoft.com/artists/mana-canvas',
    bookReaderUrl: 'https://books.raggiesoft.com/runebreaker',
    secondaryBookUrl: 'https://books.raggiesoft.com/runebreaker/toc',
    secondaryBookTitle: 'Runebreaker Table of Contents',
    heroImage: 'https://assets.raggiesoft.com/engine-room-records/artists/mana-canvas/social-preview.jpg',
    ogImage: 'https://assets.raggiesoft.com/engine-room-records/artists/mana-canvas/social-preview.jpg',
    logoUrl: 'https://assets.raggiesoft.com/engine-room-records/artists/mana-canvas/band-logo.jpg',
    summary:
      'The official musical voice of the Runebreaker / Dream Kingdom universe. Mana Canvas fuses authentic 16-bit Super Famicom / SNES SPC-700 synth nostalgia with roaring progressive rock guitars, orchestral strings, and arena singalongs.',
    whatKindOfMusic:
      '16-bit SNES RPG chiptune leads fused with symphonic progressive rock, fantasy acoustic ballads, and live concert rock operas.',
    // Array of band member / ensemble personnel objects rendered as cards on `/artists/<slug>`.
    members: [
      {
        name: 'The Mana Canvas Ensemble',
        role: '16-Bit SPC-700 Synthesis, Symphonic Orchestration & Progressive Rock Ensemble',
        notes: 'In-house JRPG and progressive rock collective scoring Runebreaker (1992) and Runebreaker Live (1993).'
      }
    ],
    // Array of canonical origin-story and history pillars rendered on `/artists/<slug>`.
    lorePillars: [
      {
        title: 'Scoring Runebreaker & The 16-Bit Digital Realm',
        body: 'Mana Canvas bridges RaggieSoft\'s Runebreaker / Dream Kingdom narrative universe (books.raggiesoft.com/runebreaker) with Engine Room Records\' audio engineering. Every release is structured like a golden-era 1990s 16-bit Super Famicom RPG soundtrack brought to life with a full rock orchestra.'
      },
      {
        title: 'From SPC-700 Chiptunes to the 1993 Live Concert Stage',
        body: 'Following the 1992 release of the ambient 16-bit Runebreaker soundtrack chronicling Ocea\'s journey into the digital realm, Mana Canvas took the score on the road for 1993\'s Runebreaker Live—translating 8-channel SPC-700 melodies into full-bandwidth progressive rock instrumentation and culminating in a 6-minute arena singalong of "The Grand Decree."'
      }
    ]
  },

  // --------------------------------------------------------------------------
  // ERR-007: Firelight — 1980s fantasy-adventure motion picture soundtrack ensemble.
  // Scores The Silver Gauntlet of Aethel (`books.raggiesoft.com/aethel`).
  // --------------------------------------------------------------------------
  'firelight': {
    errId: 'ERR-007',
    slug: 'firelight',
    name: 'Firelight',
    tagline: '1980s Fantasy-Adventure Movie Soundtracks, Synth-Pop Themes & Symphonic Rock',
    origin: 'The Aethelgard Soundstage / Engine Room Records Soundtrack Division',
    yearsActive: '1987–Present',
    primaryGenre: '80s Movie Soundtracks / 80s Synth-Pop / Fantasy-Adventure Score',
    listeningRoomUrl: 'https://music.raggiesoft.com/firelight',
    dedicatedSiteUrl: 'https://engineroom.raggiesoft.com/artists/firelight',
    bookReaderUrl: 'https://books.raggiesoft.com/aethel',
    secondaryBookUrl: 'https://books.raggiesoft.com/aethel/toc',
    secondaryBookTitle: 'The Silver Gauntlet of Aethel (Table of Contents)',
    heroImage: 'https://assets.raggiesoft.com/engine-room-records/artists/firelight/1987-silver-gauntlet-of-aethel/social-preview.jpg',
    ogImage: 'https://assets.raggiesoft.com/engine-room-records/artists/firelight/1987-silver-gauntlet-of-aethel/social-preview.jpg',
    logoUrl: 'https://assets.raggiesoft.com/engine-room-records/artists/firelight/band-logo.png',
    summary:
      'The official 1980s motion picture soundtrack ensemble behind The Silver Gauntlet of Aethel—Michael P. Ragsdale\'s love letter to 1980s fantasy-adventure cinema. Anchored by its flagship main theme "A Sister\'s Love" (heavily inspired by Limahl\'s iconic NeverEnding Story theme song), Firelight fuses shimmering 1980s analog synth-pop arpeggios and soaring melodic hooks with widescreen fantasy orchestration.',
    whatKindOfMusic:
      '1980s fantasy-adventure movie soundtracks, shimmering Limahl-inspired 80s synth-pop title themes ("A Sister\'s Love"), power-rock villain and battle anthems, and sweeping orchestral film scores.',
    // Array of band member / ensemble personnel objects rendered as cards on `/artists/<slug>`.
    members: [
      {
        name: 'The Firelight Soundtrack Ensemble',
        role: '1980s Analog Synthesizers, Soaring Lead Vocals, Electric Guitars & Symphonic Fantasy Orchestra',
        notes: 'Composed and performed the 1987 Theatrical Soundtrack LP and the definitive 2017 3-disc "Leviathan Cut" Original Motion Picture Soundtrack for The Silver Gauntlet of Aethel.'
      }
    ],
    // Array of canonical origin-story and history pillars rendered on `/artists/<slug>`.
    lorePillars: [
      {
        title: 'A Love Letter to 1980s Fantasy-Adventure Cinema & Limahl\'s "NeverEnding Story"',
        body: 'The Silver Gauntlet of Aethel was created as Michael P. Ragsdale\'s personal love letter to 1980s fantasy-adventure movies. When composing the saga\'s signature main theme, "A Sister\'s Love (Main Theme)," Michael took very heavy inspiration from Limahl\'s iconic 1984 theme song to The NeverEnding Story—marrying propulsive 1980s synth-pop arpeggios, shimmering electronic basslines, and an unforgettable, sky-scraping chorus that captures the wonder, peril, and unbreakable sibling bond between twins Kaelan and Kaela.'
      },
      {
        title: 'The 1987 Truncated Theatrical LP vs. The 2017 3-Disc "Leviathan Cut" Soundtrack',
        body: 'In-universe, Firelight\'s original 1987 release—The Silver Gauntlet of Aethel (Theatrical Soundtrack)—was heavily edited down to fit a single vinyl LP, reflecting the studio-mandated truncated theatrical cut of the film that omitted the final two eras in favor of a tidy "happily ever after." Thirty years later, in 2017, Engine Room Records released the definitive 3-disc "Leviathan Cut" Original Motion Picture Soundtrack across Book I: The Unwinding Path, Book II: The Shadow\'s Heart, and Book III: The Dawn of the Twins—restoring the complete four-era mythic arc.'
      },
      {
        title: 'Companion Literary Saga: The Silver Gauntlet of Aethel',
        body: 'Every movement of Firelight\'s soundtrack score pairs directly with the four-era fantasy saga The Silver Gauntlet of Aethel on RaggieSoft Book Reader (books.raggiesoft.com/aethel), while all four soundtrack albums and full lyrics stream in RaggieSoft Engine Room at music.raggiesoft.com/firelight.'
      }
    ]
  },

  // --------------------------------------------------------------------------
  // ERR-008: The Hoshizora Ensemble — 1978 Osaka / Seto Inland Sea maritime folk-pop & City Pop.
  // Licensed in-universe by Holly O'Connell in 2002; featured in `books.raggiesoft.com/aubrie`.
  // --------------------------------------------------------------------------
  'the-hoshizora-ensemble': {
    errId: 'ERR-008',
    slug: 'the-hoshizora-ensemble',
    name: 'The Hoshizora Ensemble',
    tagline: '1970s Japanese Maritime Folk-Pop, Acoustic City Pop & Seto Inland Sea Ferry Themes',
    origin: 'Osaka & The Seto Inland Sea, Japan (Licensed for US Distribution by Engine Room Records, LLC in 2002)',
    yearsActive: '1978–Present (1978 Japan Original • 2002 US Bilingual Edition • 2026 Digital Restoration)',
    primaryGenre: '70s Japanese Folk-Pop / City Pop / Maritime Easy Listening',
    listeningRoomUrl: 'https://music.raggiesoft.com/the-hoshizora-ensemble',
    dedicatedSiteUrl: 'https://engineroom.raggiesoft.com/artists/the-hoshizora-ensemble',
    bookReaderUrl: 'https://books.raggiesoft.com/aubrie',
    secondaryBookUrl: 'https://books.raggiesoft.com/stardust-engine',
    secondaryBookTitle: 'The Stardust Engine (Midnight Drivers & Twin Moons Era)',
    heroImage: 'https://assets.raggiesoft.com/engine-room-records/artists/the-hoshizora-ensemble/1978-voyages-on-the-seto-inland-sea/social-preview.jpg',
    ogImage: 'https://assets.raggiesoft.com/engine-room-records/artists/the-hoshizora-ensemble/social-preview.jpg',
    logoUrl: 'https://assets.raggiesoft.com/engine-room-records/artists/the-hoshizora-ensemble/band-logo.jpg',
    summary:
      'Originally recorded in Osaka in May 1978 as the official shipboard passenger cabin soundtrack for the overnight Ferry Hoshizora on Japan\'s Seto Inland Sea, The Hoshizora Ensemble\'s "Hoshizora no Uta: Voyages on the Seto Inland Sea" was licensed for North American distribution by Holly O\'Connell in 2002 during the Japanese leg of The Stardust Engine\'s Midnight Drivers World Tour—an overnight ferry crossing that directly inspired the 2003 Twin Moons project.',
    whatKindOfMusic:
      'Breezy 1978 Japanese acoustic folk-pop and maritime City Pop featuring warm fingerpicked acoustic guitars, gentle electric bass, soft brushed percussion, and lush harmonic vocals in both original Japanese and the 2002 Engine Room Records English studio translation.',
    // Array of band member / ensemble personnel objects rendered as cards on `/artists/<slug>`.
    members: [
      {
        name: 'The Hoshizora Ensemble (Osaka, 1978)',
        role: 'Acoustic Guitars, Maritime Strings, Warm Vocal Harmonies & Shipboard Chime Arrangements',
        notes: 'Recorded the original 1978 Japanese Seto Inland Sea passenger ferry suite in Osaka, Japan.'
      },
      {
        name: 'Holly O\'Connell, J.D., CFA (Executive Producer, 2002 US Edition)',
        role: 'North American Licensing Architect & Executive Producer (Engine Room Records, LLC)',
        notes: 'Negotiated the 2002 American distribution rights and commissioned the official English-language studio translation after the ferry crossing restored Ryan and Cassidy\'s sensory equilibrium during the Midnight Drivers World Tour.'
      }
    ],
    // Array of canonical origin-story and history pillars rendered on `/artists/<slug>`.
    lorePillars: [
      {
        title: 'Three Release Dates: 1978 (Japan) • 2002 (US Edition) • 2026 (Real-World Digital)',
        body: 'Hoshizora no Uta: Voyages on the Seto Inland Sea carries three canonical release dates: (1) May 15, 1978—its original Japanese maritime release in Osaka for the overnight Ferry Hoshizora; (2) July 12, 2002—its United States release on Engine Room Records, LLC featuring the newly commissioned English studio translations alongside the 1978 Japanese masters; and (3) October 18, 2026—its real-world digital streaming debut on RaggieSoft Engine Room.'
      },
      {
        title: 'The 2001–2002 "Midnight Drivers" World Tour & The Spark for "Twin Moons"',
        body: 'During the exhausting Japanese stadium leg of The Stardust Engine\'s 2001–2002 Midnight Drivers World Tour, Holly O\'Connell bypassed high-speed rail and booked accessible private suites aboard the overnight Ferry Hoshizora across the Seto Inland Sea from Osaka to Beppu. As the ship glided out of harbor at dusk and "Hoshizora no Uta (Song of the Starry Sky)" played over the cabin speakers, Ryan and Cassidy\'s tour exhaustion and sensory overload dropped to zero. That calm, zero-gravity sanctuary over the dark water directly inspired Cassidy and Ryan to conceive the 2003 Twin Moons double-album concept (specifically Moon 1: Sanctuary [Zero-G]). Before leaving Japan, Holly negotiated the North American distribution rights and commissioned an official English translation.'
      },
      {
        title: 'Narrative Role in "Aubrie": Jordan\'s Two Meltdowns on the Seto Inland Sea',
        body: 'Years later, during the Japan leg of the found family\'s post-Freshman world trek in Aubrie (books.raggiesoft.com/aubrie), non-speaking autistic AAC user Jordan ("Aubrey") hears the 1978 Japanese version of "Hoshizora no Uta" playing over the Ferry Hoshizora cabin PA. Even without understanding a word of Japanese, the warm acoustic arrangement makes him feel unconditionally safe for the first time in his life, triggering his first emotional meltdown (Track 1). Moments later, when Zoë—who speaks fluent Japanese—translates the lyrics for him ("Here, you can lay your heavy burdens down"), the realization that the song is literally offering him sanctuary triggers a second, explosive meltdown of pure relief (Track 2, the 2002 English version)—inspiring Zoë to coach the entire family in Japanese at CPI starting Sophomore Year.'
      }
    ]
  }
};
