# 🧭 Content Spec: Selected Expeditions (Section 3)

- **Document Identifier**: `resource/specs/content-section-3-expeditions.md`
- **Scope**: Section 3 (Selected Expeditions / Work Showcase & Archive Repository)
- **Owner / Creator**: **Taki** (SELVAGANT)
- **Status**: Living Content Reference (Siap disunting, diurutkan, atau diperbarui kapan saja)

---

## ⚙️ 1. Header & Konfigurasi Label Section 3

- **Top Bar Left**: `SYAFIQ ABIYYU TAQI // ENGINEERING LOGS`
- **Center Headline**: `WORK`
- **Top Bar Right**: `SELECTED EXPEDITIONS // 04 FEATURED`
- **Section Kicker**: `[ EXPEDITION SPECIFICATION ]`
- **Impact Label**: `[ KEY ARCHITECTURAL IMPACT ]`
- **Arsenal / Stack Label**: `[ ARSENAL TELEMETRY ]`
- **Archive Modal CTA Button**: `EXPLORE ALL 07 EXPEDITIONS ↗`

---

## 🌟 2. Featured Expeditions (4 Karya Utama di Halaman Depan)

---

### 📌 EXP. 01 / 07: `lapor fsm.`
- **Nature / Tipe**: Internship (Group Project)
- **Peran**: `Mobile Engineer & UI/UX Designer (Supervisor & Technician Modules)`
- **Periode & Tahun**: Jan – Mei 2026 (`2026`)
- **Status**: `Deployed` (Aktif Digunakan)
- **Kategori**: `Mobile Architecture · Civic Tech`
- **Tagline**: *"Because our community deserves a safer campus experience."*
- **Ringkasan**:
  Sistem pelaporan insiden & fasilitas kampus untuk transparansi civitas akademika FSM Undip, menghubungkan pelapor langsung ke pengelola sarana dengan alur verifikasi transparan.
- **English Summary**:
  *A centralized digital reporting and incident management mobile application developed to streamline grievance resolution and campus facility maintenance for the FSM Undip academic community.*
- **Arsenal Tech Stack**: `Flutter`, `Dart`, `Elysia`, `Bun`, `Clean Architecture`, `REST API`
- **Dampak Arsitektural & Sosial (Key Impacts)**:
  1. Mendorong transparansi dan rasa aman psikologis civitas akademika dengan memotong friksi birokrasi antara mahasiswa/staf dan teknisi kampus.
  2. Merancang Clean Architecture di Flutter dengan pemisahan *concern* yang ketat (*Domain, Data, Presentation*), menjamin *offline report drafting* yang andal.
  3. Membangun microservices REST berlatensi ultra-rendah menggunakan Elysia dan Bun untuk dispatch laporan instan.
  4. Mempercepat remediasi fasilitas kampus dari berminggu-minggu menjadi hitungan hari bagi 5.000+ mahasiswa fakultas.
- **Pelajaran Utama (Learnings)**:
  - Menguasai perancangan kontrak API type-safe end-to-end antara Elysia dan Flutter tanpa *schema drift*.
  - Mempelajari perancangan formulir pengaduan mobile yang menjamin anonimitas pengguna sekaligus mengumpulkan bukti valid.
- **Tautan Repositori**: `https://github.com/laporfsm/lapor-fsm`
- **Thumbnail Image**: `/images/expeditions/lapor-fsm.webp`

---

### 📌 EXP. 02 / 07: `dipofeed.`
- **Nature / Tipe**: Work (Group Project)
- **Peran**: `Mobile Developer & UI Engineer`
- **Periode & Tahun**: Mar 2026 – Present (`2026`)
- **Status**: `Active` (Pengembangan Berkelanjutan)
- **Kategori**: `Mobile Application · Agro-Tech`
- **Tagline**: *"formula for the herds."*
- **Ringkasan**:
  Aplikasi mobile formulasi dan evaluasi ransum nutrisi sapi perah berbasis database pakan lokal, membantu peternak mengoptimalkan biaya dan produktivitas ternak.
- **English Summary**:
  *A specialized agricultural mobile application engineered to assist Indonesian dairy cattle farmers in formulating and evaluating nutritionally balanced feed rations using local forage databases.*
- **Arsenal Tech Stack**: `Flutter`, `Dart`, `Nutrition Algorithm`, `Offline-First`
- **Dampak Arsitektural & Sosial (Key Impacts)**:
  1. Mendemokratisasi presisi nutrisi pakan untuk peternak sapi perah pedesaan di Jawa Tengah tanpa ketergantungan pada pakan komersial mahal.
  2. Menerjemahkan formula matematika nutrisi ternak yang rumit menjadi kalkulator mobile yang intuitif dan reaktif dengan Flutter.
  3. Mengimplementasikan kapabilitas *offline-first* penuh sehingga peternak dapat meramu pakan langsung di kandang/ladang terpencil tanpa sinyal seluler.
- **Pelajaran Utama (Learnings)**:
  - Menerjemahkan model matematis spesifik domain ke dalam *state management* yang reaktif dan anti-error.
  - Membangun empati terhadap pengguna di lingkungan agraris: mengutamakan target sentuh besar dan kontras tinggi di bawah terik matahari.
- **Tautan Repositori**: `https://github.com/leanderarya/dipo-feed`
- **Thumbnail Image**: `/images/expeditions/dipofeed.webp`

---

### 📌 EXP. 03 / 07: `aware.`
- **Nature / Tipe**: Course Capstone Project (Group Project)
- **Peran**: `Computer Vision Engineer`
- **Periode & Tahun**: Apr – Jun 2026 (`2026`)
- **Status**: `Concluded` (Selesai & Tervalidasi)
- **Kategori**: `Computer Vision · Occupational Safety`
- **Tagline**: *"guardian before the shift."*
- **Ringkasan**:
  Sistem screening fit-to-work pendeteksi kelelahan pekerja (<30 dtk) menggunakan Computer Vision via kalkulasi EAR & MAR mata/mulut dan data kesehatan mandiri untuk mencegah kecelakaan kerja.
- **English Summary**:
  *An occupational safety screening platform that detects worker fatigue in under 30 seconds by combining real-time computer vision facial landmark tracking with daily health self-assessments.*
- **Arsenal Tech Stack**: `Python`, `Computer Vision`, `MediaPipe`, `EAR / MAR`, `Safety Screening`
- **Dampak Arsitektural & Sosial (Key Impacts)**:
  1. Menjunjung martabat dan keselamatan preventif pekerja industri melalui alat skrining kelelahan yang non-invasif sebelum shift dimulai.
  2. Mengimplementasikan pelacakan titik wajah *real-time* via MediaPipe untuk kalkulasi rasio mata (*EAR*) dan mulut (*MAR*) guna mendeteksi kantuk dan menguap secara otomatis.
  3. Membangun pipeline skrining *pre-shift* yang tuntas dalam waktu kurang dari 30 detik per pekerja pada perangkat keras kamera web biasa.
- **Pelajaran Utama (Learnings)**:
  - Memperdalam optimasi computer vision di level edge serta kalibrasi ambang batas dinamis di bawah pencahayaan industri yang tidak stabil.
  - Memahami pentingnya desain AI yang berpusat pada manusia (*human-centered AI*) agar peringatan keselamatan tidak menimbulkan stigma pada pekerja.
- **Tautan Repositori**: `https://github.com/sekarwidhastri/AWARE`
- **Thumbnail Image**: `/images/expeditions/aware.webp`

---

### 📌 EXP. 04 / 07: `kagu (kata gua).`
- **Nature / Tipe**: Self-initiated (Solo Project)
- **Peran**: `Solo Creator & Fullstack Extension Engineer`
- **Periode & Tahun**: Agu – Sep 2026 (`2026`)
- **Status**: `Deployed` (Tersedia untuk Pengguna)
- **Kategori**: `Browser Extension · Voice AI`
- **Tagline**: *"voice onto canvas."*
- **Ringkasan**:
  Ekstensi browser speech-to-text modern berbasis Google Gemini & Whisper API dengan auto-input field aktif, multi-lingua cerdas, dan sinkronisasi clipboard instan.
- **English Summary**:
  *A modern, privacy-focused browser extension that transforms spoken ideas into formatted text directly inside any active web input field using Google Gemini and Whisper API with a Bring-Your-Own-Key model.*
- **Arsenal Tech Stack**: `TypeScript`, `WXT`, `Gemini API`, `Whisper API`, `Next.js`, `BYOK`
- **Dampak Arsitektural & Sosial (Key Impacts)**:
  1. Memberdayakan developer, penulis, dan individu dengan *typing fatigue* melalui alur kerja *voice-first* yang menghilangkan hambatan ekspresi digital.
  2. Merancang pipeline penangkapan suara *zero-friction* yang langsung menginjeksikan teks transkripsi ke elemen DOM yang sedang aktif tanpa merusak posisi kursor.
  3. Mengarsiteki model privasi *Bring-Your-Own-Key* (BYOK) yang meniadakan pelacakan server terpusat dan memanfaatkan kuota gratis Gemini Flash.
- **Pelajaran Utama (Learnings)**:
  - Menguasai ekosistem pengembangan WebExtension modern menggunakan framework WXT dan navigasi isolasi *content-script*.
  - Mengeksplorasi *client-side audio streaming*, manajemen cache token, dan mekanisme *fallback* API yang tangguh antara Whisper dan Gemini.
- **Tautan Repositori**: `https://github.com/intxdv/Speech-to-Text-Workspace`
- **Thumbnail Image**: `/images/expeditions/kagu.webp`

---

## 📦 3. Archive Expeditions (Karya di Modal Arsip Lengkap)

---

### 📌 EXP. 05 / 07: `note craft.`
- **Nature / Tipe**: Work (Group Project)
- **Peran**: `Mobile & Interactive Audio Engineer`
- **Periode & Tahun**: Mar 2026 (`2026`)
- **Status**: `Active`
- **Kategori**: `Mobile & Backend · Interactive Audio`
- **Tagline**: *"the rhythm in craft."*
- **Ringkasan**:
  Platform interaktif edukasi musik melalui pendekatan game-based learning, menyatukan UI audio mobile responsif dengan backend performa tinggi Elysia + Bun.
- **English Summary**:
  *An interactive music education mobile platform designed to make fundamental music theory intuitive through gamified rhythm training, interactive pitch canvas, and tactile audio feedback.*
- **Arsenal Tech Stack**: `Flutter`, `Dart`, `Elysia`, `Bun`, `Audio Engine`, `Gamification`
- **Dampak Arsitektural & Sosial**:
  - Membuka akses literasi musik dan pelatihan ritme interaktif untuk pelajar pemula.
  - Komponen canvas kustom di Flutter untuk deteksi ketukan nada dengan latensi sangat rendah.
- **Tautan Repositori**: `https://github.com/Note-Craft-Project/note-craft`
- **Thumbnail Image**: `/images/expeditions/notecraft.webp`

---

### 📌 EXP. 06 / 07: `baca di teras.`
- **Nature / Tipe**: Community Initiative (Group Project)
- **Peran**: `Systems Architect & Fullstack Engineer`
- **Periode & Tahun**: Jul – Agu 2026 (`2026`)
- **Status**: `Deployed`
- **Kategori**: `Library Automation · Public Systems`
- **Tagline**: *"Because Knowledge Should Be Within Everyone's Reach."*
- **Ringkasan**:
  Otomasi sistem perpustakaan terpadu untuk digitalisasi katalog publik dan sirkulasi buku warga di Kecamatan Teras, Boyolali, mendukung keterbukaan akses literasi.
- **English Summary**:
  *A comprehensive public library automation deployment that digitized book cataloging, member registration, and book loans for rural community reading rooms in Teras District, Boyolali.*
- **Arsenal Tech Stack**: `PHP`, `MySQL`, `SLiMS`, `Web Architecture`, `Cataloging`
- **Dampak Arsitektural & Sosial**:
  - Membuka akses bacaan masyarakat pedesaan Boyolali melalui katalog buku online (OPAC).
  - Migrasi ratusan kartu katalog fisik menjadi basis data digital terstruktur.
- **Tautan Repositori**: `https://github.com/baca-di-teras/baca-di-teras`
- **Thumbnail Image**: `/images/expeditions/baca-di-teras.webp`

---

### 📌 EXP. 07 / 07: `orv fan-translation.`
- **Nature / Tipe**: Self-initiated (Solo Project)
- **Peran**: `Solo Editorial Typesetter & Translator`
- **Periode & Tahun**: Mar – Mei 2026 (`2026`)
- **Status**: `Active`
- **Kategori**: `Digital Publication · Editorial Typography`
- **Tagline**: *"chronicles of reader’s gaze."*
- **Ringkasan**:
  Kurasi dan tata letak tipografi digital terjemahan novel Omniscient Reader’s Viewpoint ke dalam bahasa Indonesia, dipaketkan dalam format EPUB3 berstandar e-reader.
- **English Summary**:
  *A fan-driven digital editorial and typesetting project publishing an Indonesian translation of the webnovel "Omniscient Reader’s Viewpoint" packaged into an elegant, standards-compliant EPUB3 edition.*
- **Arsenal Tech Stack**: `HTML5`, `EPUB3`, `Editorial Typography`, `Typesetting`, `Webnovel`
- **Dampak Arsitektural & Sosial**:
  - Menyajikan tata letak tipografi e-book berkualitas tinggi untuk kenyamanan baca jangka panjang di layar e-ink.
  - Membangun struktur standar EPUB3 dengan catatan kaki interaktif dan hierarki bab yang teratur.
- **Tautan Repositori**: `https://github.com/intxdv/orv-id-translation`
- **Thumbnail Image**: `/images/expeditions/orv-translation.webp`
