# 🗺️ Master Project Roadmap: "Adventure Log."

- **Document Identifier**: `resource/specs/redesign-roadmap-adventure-log.md`
- **Owner & Supervisor**: **Taki** (`Creative Developer` · `UI/UX Designer` · `Mobile Developer`)
- **Builder / Pair Developer**: **Antigravity**
- **Core Reference**: [resource/specs/core-concept.md](file:///d:/Project/Adventure%20Log%20Project%20v2/resource/specs/core-concept.md)
- **Status**: `Active Master Plan`
- **Workflow Model**: *Editorial Skeleton First (Agent-led), then Component-by-Component Crafting (Supervised Pair-Build)*

---

## 🤝 1. Alur Kerja Praktis: Pair-Build & Supervise

```
[LANGKAH 1: SKELETON CEPAT OLEH AGENT]
Menyiapkan project, token desain, dan kerangka SEMUA section agar langsung bisa dibuka di browser.
                     ↓
[LANGKAH 2: SUPERVISED SPRINT PER KOMPONEN]
Untuk setiap komponen (dimulai dari Header & Hero):
1. Taki memberikan prompt & ekspektasi spesifik.
2. Antigravity mengoding komponen di dalam core project sesuai core-concept.md.
3. Taki melakukan supervisi/review langsung di layar riil (beri feedback/revisi).
4. Setelah Taki puas & approve, lanjut ke komponen berikutnya.
```

---

## 🚀 2. Roadmap Eksekusi Bertahap

---

### 📦 MILESTONE 1: The Editorial Skeleton (Agent-Led Fast Scaffold)
> **Tujuan**: Dalam satu langkah inisialisasi, seluruh halaman sudah berdiri utuh di browser sehingga ritme tata letak dan panjang scroll terlihat jelas.

* [ ] **Task 1.1: Core App Scaffolding & Design Tokens**
  - Setup React 18 + Vite + TypeScript di subfolder `./adventure-log/` (isolasi git repo).
  - Setup token CSS dasar: palet kertas alami (`#F7F6F2`), tinta arang (`#181A18`), aksen zaitun (`#4A5844`), garis instrumen, dan tekstur paper noise.
  - Setup integrasi font lokal (`JetBrains Mono`, `Lufga`, dll.).
* [ ] **Task 1.2: Full Page Semantic Wireframe**
  - Menaruh kerangka semantik seluruh section dari atas ke bawah:
    1. *Preloader placeholder*
    2. *Header & Hero placeholder*
    3. *About / Field Brief placeholder*
    4. *Selected Expeditions placeholder*
    5. *Field Arsenal placeholder*
    6. *Colophon & Footer placeholder*
- **Hasil Akhir Milestone 1**: Taki bisa menjalankan `npm run dev` dan melihat seluruh kerangka website secara live di laptop dan smartphone.

---

### 🎨 MILESTONE 2: Component-by-Component Crafting (Supervised Pair-Build)
> **Tujuan**: Memahat dan menyempurnakan tiap komponen satu demi satu bersama Taki sebagai Director.

* [ ] **Sprint 2.1: Header & Hero Section**
  - **Ide Kunci Taki**: *Top center cutout notch with inverted rounded corners*.
  - **Interaksi Kunci**: Judul `"Adventure Log."` dinamis yang berpindah/morphing dari posisi Hero ke Header saat di-scroll.
  - Penataan metadata telemetri (*basecamp location, local time*).
  - *Supervisi Taki ➔ Review ➔ Approval.*

* [ ] **Sprint 2.2: Preloader & Entrance Experience**
  - Desain layar pembuka (telemetri koordinat ekspedisi / counter minimalis).
  - Transisi pembuka yang mulus membuka halaman.
  - *Supervisi Taki ➔ Review ➔ Approval.*

* [x] **Sprint 2.3: About / Field Brief & The "Selvagant" Moniker**
  - Bingkai foto profil ala arsip lapangan penjelajah (editorial zine reference).
  - Storytelling narasi profil Taki (Creative Developer & Mobile Architect).
  - Penempatan dan perlakuan tipografi khusus untuk moniker **Selvagant — The Wandering *Selv*** (Printvetica typeface, drawer disclosure Solivagant -> Slvgnt -> Selvagant).
  - *Supervisi Taki ➔ Review ➔ Approved & Archived.*
  - > **Catatan Refinement (Director Note)**: Pada tahap lanjutan/milestone berikutnya, perbaiki dan poles lebih lanjut transisi/animasi dari Hero ke About agar semakin seamless dan dramatis.

* [ ] **Sprint 2.4: Selected Expeditions (Core Works)**
  - Desain kartu proyek editorial (nomor log `EXP. 01`, judul puitis, metadata tech stack).
  - Susunan grid/list yang nyaman dibaca dan responsif.
  - *Supervisi Taki ➔ Review ➔ Approval.*

* [ ] **Sprint 2.5: Field Arsenal & Capabilities**
  - Presentasi 3 pilar kapabilitas (*Creative Web, Mobile Craft, Interface Systems*) dalam format inventaris perlengkapan lapangan.
  - *Supervisi Taki ➔ Review ➔ Approval.*

* [ ] **Sprint 2.6: Colophon & Giant Footer**
  - Grid navigasi 4 kolom, koordinat sosial/kontak, dan jam lokal real-time (WIB).
  - Tipografi penutup yang berwibawa menyatu dengan lanskap alam.
  - *Supervisi Taki ➔ Review ➔ Approval.*

---

### ⚡ MILESTONE 3: Advanced Motion Engine & Dynamic Interactions
> **Tujuan**: Menambahkan lapisan interaktivitas tingkat lanjut yang telah dirumuskan di Fase 2.

* [ ] **Task 3.1**: Eksplorasi showcase portofolio dinamis (misal: horizontal scroll track / interaksi peta).
* [ ] **Task 3.2**: Eksplorasi efek kanvas / visual unik (misal: pemindai foto ASCII real-time).
* [ ] **Task 3.3**: Scroll choreography (garis rute topografi dinamis).
* [ ] **Task 3.4**: Kursor kustom dinamis & navigasi instrumen altimeter.
* [ ] **Task 3.5**: Advanced Carousel Motion for Field Arsenal (animasi carousel dinamis untuk section kapabilitas/arsenal, konsultasikan arah rasa animasi & interaksinya dengan skill `/impeccable`).

---

### 🧭 MILESTONE 4: Detailing, 3D Instruments, & Polish
> **Tujuan**: Sentuhan akhir, 3D WebGL, elemen tersembunyi, dan penyempurnaan performa.

* [ ] **Task 4.1**: 3D Brass Compass (model 3D Three.js responsif scroll).
* [ ] **Task 4.2**: Basecamp CRT Terminal (hidden retro Easter Egg).
* [ ] **Task 4.3**: Micro-audio taktil & feedback interaksi mikro.
* [ ] **Task 4.4**: Audit Performa 60–120 FPS, optimasi bundle, dan verifikasi kontras WCAG AA.
* [ ] **Task 4.5**: Visual Asset Enrichment & Data Verification (integrasi screenshot/gambar visual asli 7 proyek Selected Expeditions & koreksi detail data).
