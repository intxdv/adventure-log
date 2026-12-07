# 🧭 Content Spec: Hero, Navigation & Colophon (Section 1, 5 & Shell)

- **Document Identifier**: `resource/specs/content-section-1-and-5-shell.md`
- **Scope**: Section 1 (Expedition Basecamp / Hero), Section 5 (Colophon & Dispatch / Footer), serta Elemen Global (Preloader, Top Notch, Tactical Nav).
- **Owner / Creator**: **Taki** (SELVAGANT)
- **Status**: Living Content Reference (Siap disunting & ditajamkan kapan saja)

---

## ⏳ 0. Preloader & Global Telemetry

### A. Preloader Screen
- **Counter**: `00%` $\rightarrow$ `100%`
- **Telemetry Coordinates**: `7.45° S, 110.51° E` (Merbabu Foothills / Central Java)
- **Basecamp Status**: `INITIALIZING BASECAMP ENVIRONMENT...`

### B. Global Overlays
- **Top Notch Header Dock**:
  - Teks Default: `ADVENTURE LOG.` (dengan aksen titik warna zaitun/olive)
  - Tooltip: `"Click to Return to Expedition Basecamp (Hero)"`
  - Hover Action: Panah vertikal mengarah ke atas (`↑`)
- **Tactical Right-Rail Navigation & Mobile Bar**:
  - Altimeter Status: Penanda posisi scroll real-time (`ALT. 00` $\rightarrow$ `ALT. 04`)
  - Label Menu:
    * `00 HERO` (Basecamp)
    * `01 ABOUT` (Field Brief)
    * `02 EXPEDITIONS` (Work)
    * `03 ARSENAL` (Capabilities)
    * `04 COLOPHON` (Dispatch)

---

## ⛺ SECTION 1: Expedition Basecamp (Hero)

### A. Hero Top Bar (Edge-to-Edge)
- **Logo Kiri**: Selvagant SVG Monogram (`/logo/Logo SVG/Logo-text-deep-ink.svg`)
- **Motto Tengah (Interactive Anchor)**:
  - Teks: `The Wandering` *`Selv.`*
  - Aksi Klik: Meluncur mulus ke Section 01 (About / Field Brief)
  - Tooltip: `"Navigate to Field Log / Bio"`
- **Jam Kanan**: Jam real-time WIB (`HH:mm:ss WIB`)

### B. Hero Main Stage
- **Kicker Label**: `[ 00 // EXPEDITION BASECAMP ]`
- **Headline (Dynamic Multi-Font Typewriter)**:
  - Teks yang diketik: **`Adventure Log.`**
  - Siklus 8 Tipografi Terkalibrasi:
    1. *Hitobito* (Sentence case, Light/Regular)
    2. *Lufga* (ALL CAPS, Bold 800)
    3. *Daydream* (ALL CAPS, Regular)
    4. *Hitobito* (ALL CAPS, Regular)
    5. *Printvetica* (Sentence case, Regular)
    6. *TBJ Serial Port* (Sentence case, Regular)
    7. *Lufga* (Sentence case, Bold 800)
    8. *TBJ Serial Port* (ALL CAPS, Bold 700)
- **Bio Kicker Paragraph**:
  > *"A digital field journal by **Selvagant (Taki)** — **Creative Developer & Mobile Architect** based in Central Java. Bridging analytical software engineering with tactile digital systems and organic exploration."*
- **3D Instrument**:
  - Model 3D Brass Compass (Three.js) dengan jarum kemiringan gyro yang merespons scroll dan kursor mouse.

---

## 📜 SECTION 5: Colophon & Dispatch (Footer)

### A. Marquee Ticker Ribbon
Teks berjalan tanpa putus (*infinite loop*):
- `EXPLORE THE UNKNOWN ✦ CRAFT WITH PRECISION ✦ CREATIVE DEVELOPER ✦ MOBILE ARCHITECT ✦ ADVENTURE LOG. ✦ SELVAGANT — THE WANDERING SELV ✦ QUIET ARCHITECTURE`

### B. 4-Column Balanced Grid Layout

#### Kolom 1: Creator Identity & Dispatch
- **Logo**: Selvagant Brand Mark
- **Motto**: `The Wandering` *`Selv.`*
- **Live Clock**: `{wibTime} WIB`
- **Dispatch Channels (Social & Contact Links)**:
  1. **GitHub**: `https://github.com/intxdv` (Label: `intxdv`)
  2. **LinkedIn**: `https://www.linkedin.com/in/syafiq-abiyyu-taqi/` (Label: `Syafiq Abiyyu Taqi`)
  3. **X (Twitter)**: `https://x.com/intxdv` (Label: `@intxdv`)
  4. **Instagram**: `https://instagram.com/intxdv` (Label: `@intxdv`)
  5. **Email**: `mailto:selvagant@gmail.com` (Label: `selvagant@gmail.com`)

#### Kolom 2: Publication Dossier
- **Kicker**: `[ PUBLICATION ]`
- **Title**: `ADVENTURE LOG.`
- **Tagline**:
  > *"Personal digital archive & software engineering field log by Selvagant."*

#### Kolom 3: Index (Navigasi Dokumen)
- **Kicker**: `[ 01 // INDEX ]`
- **Tautan**:
  - `00. Expedition Hero ↗` (`#hero`)
  - `01. Field Brief / Bio ↗` (`#about`)
  - `02. Selected Expeditions ↗` (`#expeditions`)
  - `03. Technical Capabilities ↗` (`#arsenal`)
  - `04. Basecamp Dispatch ↗` (`#footer`)

#### Kolom 4: Colophon (Catatan Teknis & Tipografi)
- **Kicker**: `[ 02 // COLOPHON ]`
- **Spesifikasi**:
  - **TYPOGRAPHY**: `Lufga, Newsreader, JetBrains Mono, Printvetica, Daydream, Hitobito.`
  - **SYSTEM**: `React 19 · TypeScript · Vite · GSAP · Three.js · Modular CSS.`
  - **ARCHIVE**: `Adventure Log Field Archive · Edition 2026.`

### C. Full-Bleed Landscape Stage (Visual Kaki Halaman)
- **Background**: Siluet pegunungan Merbabu dalam nuansa alam senja.
- **Sunken Wordmark**: Tipografi garis vektor raksasa **`SLVGNT`** yang terbenam di lembah pegunungan (Single-line di Desktop, 2-baris `SLV` / `GNT` di Mobile).
- **Foreground**: Lereng bukit berlumut dengan komputer CRT monitor retro (*terminal easter egg basecamp*).
- **Copyright Plaque**: `© 2026 SELVAGANT // ALL RIGHTS RESERVED`
