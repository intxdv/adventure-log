# Adventure Log — Digital Field Journal

<p align="center">
  <img src="./public/og-image.png" alt="Adventure Log — Digital Field Journal Preview" width="100%" style="border-radius: 8px;" />
</p>

> **"A field journal where precision engineering meets organic exploration."**  
> Digital Field Journal & Engineering Portfolio of **Syafiq Abiyyu Taqi (Taki)** — Software Developer & Builder specializing in Fullstack Web, Applied AI, and Developer Tools.

<p align="center">
  <a href="https://selvagant.is-a.dev">
    <img src="https://img.shields.io/badge/LIVE_FIELD_JOURNAL-selvagant.is--a.dev-3f4f3c?style=for-the-badge" alt="Live at selvagant.is-a.dev" />
  </a>
  <a href="https://github.com/intxdv/adventure-log/releases/tag/v1.3.0">
    <img src="https://img.shields.io/badge/RELEASE-v1.3.0-181a18?style=for-the-badge" alt="Release v1.3.0" />
  </a>
</p>

---

## Key Highlights

- **Tactical Cartography Aesthetic** — Cutout notch dock with inverted rounded ears, live Asia/Jakarta (WIB) telemetry clock, geographic coordinates, and tactile paper grain overlay.
- **Interactive 3D Compass** — Three.js compass viewport (`HeroCompass3D`) with dynamic camera parallax, atmospheric lighting, procedural materials, and scroll-driven warp bearing with procedural SFX.
- **Swiss Editorial Works Stage** — Scroll-coupled `CombinationDial` rotary instrument driving a `ScrollStack` poster timeline through 4 project stations, culminating in a spin-warp void portal to a full Expedition Index vault with category filters and live dossier preview.
- **Centralized Web Audio SFX** — Procedural sound engine (`soundEngine.ts`) synthesizing mechanical detents, ratchet bursts, compass warp bearings, vault shutters, and UI micro-ticks, controlled by a frameless signal-wave toggle.
- **Curated Expeditions** — Production projects including XHTML Reader Previewer, Kagu Voice AI, NoteCraft, Aware (DBS Foundation CV Fatigue Screening), Lapor FSM, DipoFeed, Baca di Teras, and ORV Fan-Translation.
- **Field Arsenal** — Structured technical capability matrix across 3 core pillars:
  - `01` **Fullstack Web Systems** (React 19, TypeScript, Node.js, Express, PostgreSQL, REST APIs)
  - `02` **Applied AI & Machine Learning** (Gemini Live API, Whisper, MediaPipe CV, Local SLMs)
  - `03` **Developer Tooling & Extensions** (VS Code Webviews, WXT, Manifest V3, EPUB3 & OPF standards)
- **Visitor Logbook** — Firebase-backed public guestbook with memo studio, curator admin console, and PIN/Google Auth gate.
- **Resume Editor Dashboard** — Admin-only `/wanderer` route with live PDF preview, side-by-side split editing, Google Auth, and cutting mat backdrop animation.
- **Field Dossier & ATS Resume** — Interactive modal resume viewer with synced career data and PDF generation via `pdf-lib`.
- **Privacy Telemetry** — Lightweight, privacy-first analytics powered by Umami.

---

## Tech Stack & Architecture

| Layer | Technology |
|---|---|
| **Core Framework** | React 19, TypeScript, Vite 8 |
| **3D Graphics** | Three.js (dynamic lighting, custom geometry, lazy-loaded chunking) |
| **Animation Engine** | GSAP & ScrollTrigger (scroll-coupled timelines, pinning, scrubbing) |
| **Audio** | Web Audio API procedural synthesizer (`soundEngine.ts`) |
| **Backend** | Firebase (Firestore, Auth, Hosting, Security Rules) |
| **PDF** | pdf-lib (ATS generation), pdfjs-dist (canvas preview) |
| **Styling** | Vanilla CSS with structured design tokens (`tokens.css`, `global.css`, `fonts.css`) |
| **Typography** | Lufga (Display), Newsreader (Editorial Serif), Printvetica (Brutalist Technical), JetBrains Mono (Telemetry) |
| **Code Quality** | Oxlint & TypeScript project references (`tsc -b`) |
| **Hosting** | Firebase Hosting with CSP headers |

---

## Project Structure

```
adventure-log/
├── public/
│   ├── fonts/                             # Optimized WOFF2 font assets
│   ├── images/                            # Landscapes, expedition mockups (.webp)
│   ├── logo/                              # Scalable SVG brand assets
│   ├── _headers                           # CSP & security response headers
│   ├── og-image.png                       # 1200x630 social share card
│   ├── noise.svg                          # Tactile paper grain filter
│   └── favicon.svg                        # Cartographer compass mark
├── src/
│   ├── components/
│   │   ├── admin/                         # Resume Editor dashboard modules
│   │   │   ├── CuttingMatBackground.tsx   # Animated cutting mat backdrop
│   │   │   ├── ResumeEditor.tsx           # Sidebar editor with live preview
│   │   │   ├── LiveSplitPreview.tsx       # Side-by-side PDF preview pane
│   │   │   ├── PdfCanvasViewer.tsx        # Zoomable PDF canvas renderer
│   │   │   └── PdfPreviewModal.tsx        # Full-screen PDF preview modal
│   │   ├── ui/                            # Reusable presentation widgets
│   │   │   ├── AccordionGallery.tsx       # Expandable project gallery cards
│   │   │   ├── CombinationDial.tsx        # 4-layer CAD rotary dial instrument
│   │   │   ├── ScrollStack.tsx            # Scroll-coupled poster stack timeline
│   │   │   └── Sidebar.tsx                # Composable icon-collapsible sidebar
│   │   ├── Preloader.tsx                  # Asset readiness counter & curtain reveal
│   │   ├── TacticalNav.tsx                # Floating navigation rail & SFX toggle
│   │   ├── Header.tsx                     # Telemetry notch dock & coordinates
│   │   ├── Hero.tsx                       # Opening hero narrative & parallax stage
│   │   ├── HeroCompass3D.tsx              # Interactive 3D Three.js compass
│   │   ├── Profile.tsx                    # Bio section with dossier & resume modal
│   │   ├── ResumeModal.tsx                # Interactive resume viewer & PDF download
│   │   ├── Works.tsx                      # Swiss editorial works stage & vault
│   │   ├── Skills.tsx                     # 3-pillar technical capability matrix
│   │   ├── Logbook.tsx                    # Public visitor guestbook
│   │   ├── MemoStudioModal.tsx            # Guestbook memo composer
│   │   ├── Footer.tsx                     # Colophon footer & depth landscape
│   │   ├── TargetCursor.tsx               # Custom crosshair tactical cursor
│   │   └── ErrorBoundary.tsx              # React error boundary fallback
│   ├── data/                              # Typed static datasets
│   │   ├── works.ts                       # Expedition project entries
│   │   ├── skills.ts                      # Arsenal capability definitions
│   │   ├── resume.ts                      # Resume schema & default baseline
│   │   └── footer.ts                      # Footer link data
│   ├── hooks/                             # Custom React hooks
│   │   ├── useMotionEngine.ts             # GSAP ScrollTrigger orchestrator
│   │   ├── useAssetReadiness.ts           # Preloader asset tracking
│   │   └── useWibTime.ts                  # Live WIB timezone clock
│   ├── lib/
│   │   ├── firebase.ts                    # Firebase client, Auth & Firestore helpers
│   │   └── resumePdf.ts                   # pdf-lib ATS resume generator
│   ├── pages/
│   │   └── AdminLogbook.tsx               # Curator console & resume editor gate
│   ├── utils/
│   │   └── soundEngine.ts                 # Web Audio procedural SFX synthesizer
│   ├── styles/                            # Design tokens, reset, typography
│   ├── types/                             # TypeScript domain contracts
│   ├── App.tsx                            # Root layout & route orchestrator
│   └── main.tsx                           # React application entrypoint
├── firestore.rules                        # Firestore security rules
├── firebase.json                          # Firebase project configuration
└── package.json                           # Dependencies & scripts
```

---

## Getting Started

### Prerequisites
- Node.js 20+ (LTS recommended)
- npm 10+

### Installation
```bash
git clone https://github.com/intxdv/adventure-log.git
cd adventure-log
npm install
```

### Development
```bash
npm run dev
```
Open `http://localhost:5173` in your browser.

### Linting
```bash
npm run lint
```

### Production Build
```bash
npm run build
npm run preview
```

---

## Environment Variables

| Variable | Purpose |
|---|---|
| `VITE_CURATOR_PIN` | PIN for `/wanderer` admin sandbox access |
| `VITE_FIREBASE_*` | Firebase project configuration keys |
| `VITE_UMAMI_*` | Umami analytics endpoint & website ID |

---

## License & Attribution

Built and maintained by [Syafiq Abiyyu Taqi (Taki)](https://github.com/intxdv).

© 2026 Syafiq Abiyyu Taqi. **All Rights Reserved**. See [LICENSE](LICENSE) for details.
