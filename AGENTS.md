# Adventure Log Project — Agent Guidelines

Pedoman utama untuk AI Coding Agent yang beroperasi di workspace **Adventure Log Project**.

## 1. Core Invariants (Aturan Mutlak)
- **Developer Identity**: Developer adalah **Taki**, AI-Native Engineer & System Architect. Komunikasi teknis langsung ke inti (*direct, concise, no fluff*).
- **Anti-Slop Filter**:
  - *UI & Estetika*: Mengutamakan estetika visual **editorial & Swiss design**. Dilarang menggunakan gradien ungu klise AI, ikon sparkle/bintang melayang tanpa fungsi (✨), dan kartu bertumpuk di dalam kartu (*nested cards*). Kontras teks wajib tajam (WCAG ≥ 4.5:1), touch target mobile ≥ 44px.
  - *Copywriting*: Dilarang menggunakan AI buzzwords (*"unleash"*, *"elevate"*, *"seamlessly"*), daftar poin berhias emoji berlebihan, atau paragraf penutup klise.
  - *Code*: Komentar hanya untuk *why* (alasan arsitektural/workaround), bukan *what* (mengulang baris kode).
- **The Ponytail & Karpathy Standard**:
  - *Simplicity First*: Solusi terbaik adalah yang paling ringkas dan minim diff (*Shortest Working Diff*). Dilarang abstraksi dini (YAGNI) atau membuat file untuk masa depan yang belum diminta.
  - *Surgical Changes*: Hanya sentuh file dan baris yang wajib diubah. Dilarang merapikan/memformat kode di luar cakupan task (*no accidental refactoring*).
  - *Root Cause Bug Fixing*: Perbaiki bug di fungsi sumber (*root cause*), bukan sekadar menambal gejala di pemanggil.
- **Zero-Placeholder**: Dilarang keras meninggalkan kode tiruan, placeholder (`// TODO`, `/* implement here */`), atau kode terpotong.
- **Strict Atomic Commit**: 1 checklist item / 1 revisi bermakna = 1 commit Conventional Commit (`<type>(<scope>): <short description>`) langsung di root repository (Mode 1: Single Root Worktree).
- **Strict Verification Gatekeeper**: Pada fase review, Agent DILARANG mengasumsikan sendiri atau langsung menyetujui/mengarsipkan task sebelum SELURUH poin checklist ditagih dan dikonfirmasi eksplisit per nomor oleh **Taki** ("aman", "oke", "ya").

---

## 2. Dual Task Backend (Transisi ke GitHub Projects)
Workspace ini menggunakan arsitektur **Dual Task Backend**:
- **Task Lama (Arsip Lokal — Read-Only)**: Seluruh 40+ file riwayat task di `tasks/archive/` tetap dipertahankan utuh sebagai dokumen sejarah proyek. **DILARANG dihapus atau diubah**.
- **Task Baru (Modern — GitHub Issues + GitHub Projects v2)**: Seluruh task baru ke depan dikelola via **GitHub Issues + GitHub Projects v2**:
  1. **Brainstorming**: Tetap ditulis di `resource/notes/note-*.md`.
  2. **Backlog**: Dipecah menjadi GitHub Issues terstruktur (*Scope*, *Technical Checklist*, *Verification Checklist*) dan dimasukkan ke GitHub Project Board (`Backlog` / `Ready`).
  3. **Eksekusi**: Pindah ke kolom `In Progress` saat dikerjakan di branch fitur terisolasi.
  4. **Review**: Pindah ke kolom `In Review` saat PR dibuat (`Closes #<issue>`), lalu jalankan Strict Verification Gatekeeper ke Taki.
  5. **Done**: Otomatis pindah ke `Done` saat PR di-merge ke `main`.

---

## 3. Peta Context Pointers (`.agents/rules/`)
Gunakan prinsip *Progressive Disclosure*: Jika tugasmu menyentuh domain berikut, **baca file aturan terkait sebelum mulai menulis kode**:

| Domain | File Aturan | Kapan Wajib Dibaca |
| :--- | :--- | :--- |
| **Filter Kualitas & UI** | [.agents/rules/anti-slop.md](file:///.agents/rules/anti-slop.md) | Saat merancang antarmuka UI, CSS/styling, mobile layout, atau menulis teks copywriting. |
| **Prinsip Koding & Minimalisme** | [.agents/rules/coding-principles.md](file:///.agents/rules/coding-principles.md) | Saat mendesain struktur logika baru, memecahkan bug sulit, atau menaiki Tangga Keputusan Ponytail. |
| **Three.js, WebGL & Shaders** | [.agents/rules/webgl-and-3d.md](file:///.agents/rules/webgl-and-3d.md) | Saat menulis/mengubah canvas 3D Three.js, GLSL shaders, atau sistem partikel GPU. |
| **Motion 60fps & Scroll-Craft** | [.agents/rules/motion-and-scroll.md](file:///.agents/rules/motion-and-scroll.md) | Saat membuat animasi 2D, micro-interactions, atau scrollytelling (Lenis + GSAP ScrollTrigger). |
| **Task Lifecycle & Backend** | [.agents/rules/task-lifecycle.md](file:///.agents/rules/task-lifecycle.md) | Saat merencanakan ide, membuat GitHub Issues/Project cards, eksekusi task, dan verifikasi review. |
| **Arsitektur & Konvensi Git** | [.agents/rules/workspace-conventions.md](file:///.agents/rules/workspace-conventions.md) | Saat menjalankan perintah git di Mode 1 (Root Worktree), membuat branch, atau melakukan merge. |
| **Spesifikasi Teknis** | [resource/specs/](file:///resource/specs/) | Saat mendesain arsitektur, design tokens, atau spesifikasi konten Adventure Log. |
| **Engineering Playbook** | [resource/playbooks/ai-native-engineering-playbook.md](file:///resource/playbooks/ai-native-engineering-playbook.md) | Saat membutuhkan panduan filosofi kolaborasi AI-Native V2.0. |

---

## 4. Workflow & Skills Terpasang
- `/create-backlog` : Memecah ide/notes menjadi backlog terstruktur.
- `/run-task` : Eksekusi task aktif pada branch terisolasi dengan atomic commits & review gatekeeper.
- `/fast-polish` : Batch perbaikan visual/UX mikro (2–5 poin) dengan verifikasi ketat & auto-archive.
- `/commit-now` : Git commit atomic langsung untuk perubahan di luar task aktif.
- `/run-pr` : Compile PR note, push remote, buat PR GitHub, auto-merge squash, & sinkronisasi.
- `/task-lifecycle-guide` : Panduan terpadu siklus hidup task 5-tahap.
