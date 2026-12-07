---
name: fast-polish
description: "Workflow jalur cepat untuk menangani batch perbaikan visual, layout polishing, atau bug fixing kecil (Design QA Punch List) dengan verifikasi ketat."
---

# Skill: Fast Polish (Design QA Punch List — Mode 1)

Skill ini dipanggil dengan slash command `/fast-polish` atau `/punch-list` ketika developer ingin memoles beberapa detail antarmuka sekaligus (2–6 perbaikan kecil dalam 1 siklus).

---

## Karakteristik Fast Polish
- **Tidak Memerlukan Note Terpisah**: Langsung dipicu dari daftar punch list di chat.
- **Mengacu pada Spec Baku**: Wajib membaca dan mematuhi token di `@resource/specs/design-tokens-and-layers.md`.
- **Single Root Worktree**: Seluruh perintah git dan npm dijalankan langsung di root workspace.

---

## Steps Execution

### Step 1: Pencatatan Punch List (GitHub Issue Ringkas)
1. Buat 1 GitHub Issue ringkas di `intxdv/adventure-log` (atau gunakan issue aktif jika sudah ada) dengan label `polish` / `ui` dan masukkan ke Project `#3` (`PVT_kwHOCKHIdc4Bu_jv`) pada kolom `In Progress` (`c2bd091e`).
2. Jika perubahan dikerjakan pada branch terisolasi, buat branch `fix/polish-YYYYMMDD-<topik>`.

### Step 2: Eksekusi Kode & Atomic Commit
1. Terapkan perubahan kode secara bedah (*surgical*) mengikuti token baku.
2. Untuk setiap butir punch list yang selesai, lakukan **1 kali atomic commit**:
   ```bash
   git commit -m "style(<scope>): <penjelasan singkat>"
   ```

### Step 3: Self-Audit & Build Check oleh Agent
Sebelum melapor ke developer, verifikasi langsung di root:
1. `npm run lint` (0 error).
2. `npm run build` (sukses).
3. Pastikan tidak ada horizontal overflow atau z-index conflict.

### Step 4: Strict Verification ke Developer
Pindahkan kartu ke `In Review` (`a06af4bc`), tampilkan checklist bernomor, dan minta konfirmasi developer:
> *"Pengerjaan Fast Polish telah selesai dan build lolos. Mohon verifikasi langsung di layarmu:*
> 1. *[Poin 1]: Apakah ... sudah rapi?*
> 2. *[Poin 2]: Apakah ... sudah sesuai?"*

Tagih poin yang belum terjawab hingga 100% terkonfirmasi.

### Step 5: Penutupan & Sinkronisasi
Setelah seluruh poin dikonfirmasi developer ("aman", "oke", "ya"):
1. Merge branch ke `main` (via PR `Closes #<issue>` jika memakai branch fitur) atau tutup issue terkait dan pindahkan kartu Project `#3` ke `Done` (`738358e7`).
2. Sinkronkan `main` (`git checkout main; git pull origin main`).
