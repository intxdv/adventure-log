# Changelog

All notable changes to the **Adventure Log** (`adventure-log`) web application will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [v1.3.0] - 2026-11-27

### 🚀 What's New / Added
- **[works & dial vault]** Redesain penuh section **Selected Works** (`#works`) menjadi panggung editorial presisi berbasis **ScrollStack** terpadu, **CombinationDial** SVG 4-lapis bergaya CAD, serta transisi **Dial Spin-Warp Void Portal** menuju **Complete Expedition Index Vault** (Swiss Ledger + Live Preview + filter kategori). (`21d9bbe`)
- **[audio / soundEngine]** Sistem audio prosedural Web Audio API terpusat (`src/utils/soundEngine.ts`) mencakup detent mekanik dial, kompas 3D (drafting arc, explode, assemble, warp bearing, hover needle tick), ledger/shutter Vault, serta ketikan mesin tik & postbox drop di **Memo Studio**, lengkap dengan ikon kontrol `SFX` *signal-wave* di `TacticalNav`. (`21d9bbe`, `45dea68`)
- **[admin & resume]** Dashboard **Resume Editor** (`/wanderer`) lengkap dengan *Live Split PDF Preview* (`pdf-lib` & `pdfjs-dist`), autentikasi Google Auth, dan *Cutting Mat* login gate. (`2f754d4`)

### 🔄 Changed & Improvements
- **[logbook]** Penghapusan dummy seed memos dan penambahan empty-state Studio CTA (`567dc14`), serta penyesuaian tipografi kata *`memo?`* pada judul identity `MemoStudioModal` menggunakan font `'Hitobito'`. (`45dea68`)
- **[ux & timeline]** Sinkronisasi kompas dan header saat *tab wakeup*, perpanjangan ritme baca Profile & *solid-to-hatch dissolve* `WORKS`, serta optimasi Preloader. (`c2cd9c2`, `21d9bbe`)

### 🐛 Bug Fixes
- **[auth & csp]** Menambahkan `apis.google.com` dan `accounts.google.com` ke CSP `_headers` untuk Google Auth (`2461292`), menyembunyikan email admin pada pesan error akun tidak berwenang (`4e37225`), dan menolak fallback curator PIN kosong di `AdminLogbook`. (`21d9bbe`)

### ⚡ Performance
- **[works & gpu]** Mengganti animasi `clip-path` pada `#works-dial-vault-void` menjadi `scale` 100% GPU-composited, *eager loading* + *idle pre-decode* untuk 8 poster ekspedisi, dan isolasi `DialVaultPanel` (`React.memo`). (`45dea68`)
- **[bundle & assets]** Memisahkan chunk `vendor-firebase` dan lazy-load `ResumeModal` & `MemoStudioModal` dengan `requestIdleCallback` *prefetch* (menurunkan ukuran chunk utama `index-*.js` hingga 79%: `737.6 kB → 153.9 kB`). (`45dea68`)

### 📦 Maintenance & Chores
- **[docs & hygiene]** Pembaruan `README.md` (`7df99f0`), pembersihan dead code (`-1987` baris) & folder audit non-produksi (`8cc9945`).

---

## [v1.2.0] - 2026-11-25

### 🚀 What's New / Added
- **[visitor logbook]** Implementasi section **Visitor Logbook** (`#logbook`) bergaya Scrapbook Wall dengan tipografi `Hitobito` & `Special Elite`, masking tape, serta CTA `LEAVE A MEMO ↗`.
- **[memo studio & postbox]** Modal interaktif untuk menulis memo: pengisian identitas, Olive Typewriter SVG berlapis untuk desktop, Direct Paper untuk mobile, dan animasi lipat kertas 3D GSAP ke Postbox.
- **[firebase backend]** Integrasi Cloud Firestore & Firebase Auth (`adventure-log-selvagant-157`) lengkap dengan fallback local sandbox mode dan `firestore.rules` terverifikasi (`isAdmin()` khusus curator terautentikasi, validasi tipe/panjang payload, serta forced `is_approved == false` pada submit publik).
- **[curator console]** Halaman moderasi `/wanderer` dengan autentikasi Firebase Email/Password untuk menyetujui, menyematkan (pin), atau menghapus memo pengunjung.
- **[analytics]** Pelacakan funnel Visitor Logbook via Umami (`logbook_open_studio`, `logbook_identity_done`, `logbook_memo_sent`).

### 🔄 Changed & Improvements
- **[motion & accessibility]** Penambahan staggered reveal `IntersectionObserver` (1100ms, 260ms stagger, reverse out-animation 420ms), transisi modal `@starting-style`, dan dukungan penuh `prefers-reduced-motion`.
- **[works & skills]** Perbaikan breakpoint responsif di bawah 1120px dan 900px untuk mencegah clipping serta text wrapping pada badge/kicker, serta pembaruan header datum ke `SELVAGANT`.

### 🔒 Security
- **[rules & auth]** Hardening `firestore.rules` untuk mencegah spoofing `is_approved`/`is_pinned` saat pembuatan memo publik dan membatasi fallback PIN sandbox lokal di `AdminLogbook.tsx` hanya pada `import.meta.env.DEV`.

---

## [v1.1.0] - 2026-11-20

### 🚀 What's New / Added
- **[portfolio & identity]** Kalibrasi naratif identitas profesional menjadi *Software Developer & Builder* dengan fokus pada tiga pilar utama: Fullstack Web, Applied AI, dan Developer Tooling.
- **[dossier modal]** Desain ulang modal resume & curriculum vitae interaktif dengan navigasi yang ringkas, profil kualifikasi terstruktur, dan tautan unduh dokumen PDF ATS single-page.
- **[expeditions & projects]** Pembaruan showcase proyek utama mencakup XHTML Reader Previewer (VS Code & Antigravity Extension), Kagu Voice AI (Browser Extension), NoteCraft (Flutter Game), dan DBS Foundation Computer Vision Fatigue Screening Tool.
- **[analytics]** Integrasi script telemetri privasi Umami Analytics pada `index.html`.

### 🔄 Changed & Improvements
- **[profile & about]** Pembaruan visual portrait profil dan kartu polaroid dengan micro-details tactile.
- **[skills & tools]** Penambahan PostgreSQL dan penyelarasan tumpukan teknologi modern (WXT, GSAP, Webviews, Local AI inference).
- **[ux & navigation]** Penyesuaian layout responsive grid, tactical navigation rail, dan transisi curtain slide-up.

### ⚡ Performance
- **[core & assets]** Pembersihan aset yang tidak terpakai, konversi web fonts ke format WOFF2, serta lazy loading modul Three.js untuk mempercepat waktu inisialisasi awal.

---

## [v1.0.0] - 2026-09-15

### 🚀 What's New / Added
- **[core]** Inisialisasi arsitektur frontend web **Adventure Log** berbasis React 19, Vite 8, dan TypeScript dengan strict modular structure.
- **[hero & header]** Interactive top-center cutout notch dock dengan inverted rounded ears, live Asia/Jakarta (WIB) clock, dan telemetry coordinates.
- **[3d-scene]** Interactive Three.js journal scene dengan dynamic camera parallax, atmospheric lighting, dan depth-masked landscape rendering.
- **[about & dossier]** Section field dossier interaktif dengan transisi tema nocturnal (dark forest), personal manifesto, archival metadata, dan disclosure drawer etimologi *Solivagant to Selvagant*.
- **[expeditions]** Katalog proyek interaktif dengan category filter (All, Apple Developer Academy, Engineering, Mobile Architecture), tactile project cards, dan dossier breakdown modal.
- **[arsenal]** Field capability matrix dengan 3 pilar spesialisasi (Creative Development, Mobile Architecture, Systems), tactile radar visualizer, dan rotary swipe carousel khusus tampilan mobile.
- **[footer]** 4-column colophon footer dengan edge-to-edge depth-masked landscape stage, foreground hill cutout, live status telemetry, dan frosted white glass plaque.
- **[preloader]** Smart asset readiness detection dengan RAF counter animation dan cinematic curtain reveal transition.
- **[seo & meta]** Konfigurasi lengkap OpenGraph preview (1.91:1 canvas / 1200x630), Twitter Cards, canonical URL untuk custom domain `selvagant.is-a.dev`, dan cache-busting query.

### 🔄 Changed & Improvements
- **[design-system]** Tipografi harmonis mengombinasikan Printvetica, Lufga, dan JetBrains Mono dengan rasio skala modular.
- **[accessibility]** Audit kontras warna di seluruh elemen teks dan token tema untuk memenuhi standar WCAG AA (4.5:1).
- **[responsive]** Optimasi fluid layout dari 320px mobile viewport hingga 4K ultra-wide display.

### ⚡ Performance
- **[rendering]** Enforce GPU layer promotion (`will-change: transform`) pada elemen scroll-linked dan notch dock untuk menjaga kestabilan 60 FPS.
- **[bundling]** Optimasi asset loading, code-splitting vendor chunks (Three.js, GSAP, React), dan kompresi gambar tekstur.
- **[linting]** Verifikasi konsistensi kode dengan Oxlint (0 errors, 0 warnings).

---

**Full Commits**: https://github.com/intxdv/adventure-log/commits/v1.0.0
