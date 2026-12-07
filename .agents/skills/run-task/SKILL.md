---
name: run-task
description: "Workflow standar untuk mengerjakan GitHub Issue dari Project Board (#3 Adventure Log) pada branch terisolasi, mengeksekusi checklist dengan atomic commit, memverifikasi secara ketat (Strict Gatekeeper), membuat PR Note, squash-merge ke main, dan memindahkan kartu ke Done."
---

# Skill: Run Task (GitHub Projects v2 + Mode 1 Root Worktree)

Skill ini dipanggil dengan slash command `/run-task` disertai nomor atau URL GitHub Issue (misal: `/run-task #14`).

> [!IMPORTANT]
> **Git Execution Scope (Mode 1: Single Root Worktree)**:
> Seluruh perintah git (`git status`, `git checkout`, `git add`, `git commit`, `git push`) dan `npm` dijalankan langsung di root workspace.

---

## Steps Execution

### Step 1: Validasi Issue, Branch Terisolasi, & Update Board (`In Progress`)
1. **Validasi Issue**: Ambil detail issue dari `intxdv/adventure-log`:
   ```bash
   gh issue view <issue-number> --repo intxdv/adventure-log
   ```
2. **Pemeriksaan Status Git**:
   - Pastikan working tree bersih (`git status`).
   - Sinkronkan `main`:
     ```bash
     git checkout main
     git pull origin main
     ```
3. **Pembuatan Branch Terisolasi**:
   - Format branch: `feature/{issue-number}-{short-title}`, `fix/{issue-number}-{short-title}`, atau `chore/{issue-number}-{short-title}`.
   - Buat dan checkout branch baru:
     ```bash
     git checkout -b <branch-name>
     ```
4. **Update Project Board (#3)**:
   - Pastikan issue terdaftar di Project `#3` (`PVT_kwHOCKHIdc4Bu_jv`) dan ubah `Status` (`PVTSSF_lAHOCKHIdc4Bu_jvzhtBeMw`) menjadi `In Progress` (`c2bd091e`).
5. **Laporan Awal**: Laporkan kepada developer bahwa branch `<branch-name>` aktif, kartu berada di `In Progress`, dan eksekusi checklist dimulai.

---

### Step 2: Eksekusi Poin Checklist & Atomic Commit (1 Poin = 1 Commit)
1. Baca daftar *Technical Checklist* pada GitHub Issue.
2. Untuk **setiap 1 poin checklist** yang dikerjakan:
   a. Lakukan perubahan kode secara presisi (*surgical changes*).
   b. Jalankan verifikasi otomatis (`npm run lint`, `npm run build`, atau test terkait).
   c. Lakukan **1 kali atomic commit**:
      ```bash
      git commit -m "<type>(<scope>): <deskripsi ringkas poin>"
      ```
   d. Catat progres dan hash commit untuk PR Note.

---

### Step 3: Pengajuan ke Review Phase & Strict Verification Gatekeeper
> [!CAUTION]
> **Aturan Strict Verification (AI Gatekeeper)**:
> 1. Agent **DILARANG** menganggap task selesai, melakukan merge, atau menutup issue sebelum SELURUH poin *Verification Checklist* dijawab/dikonfirmasi eksplisit oleh developer.
> 2. Poin sistem/kode (lint, build, console error) diverifikasi oleh Agent dengan bukti output perintah.
> 3. Poin visual/interaksi/feeling **WAJIB DITANYAKAN DALAM DAFTAR BERNOMOR** kepada developer:
>    > *"Berikut poin verifikasi untuk task #{issue-number}. Mohon konfirmasi apakah semuanya sudah sesuai di layarmu:*
>    > 1. *[Poin A]: Apakah ... sudah berfungsi normal?*
>    > 2. *[Poin B]: Apakah tampilan ... sudah rapi tanpa kendala?*
>    > 3. *[Poin C]: Apakah ...?"*
> 4. Jika developer hanya merespons sebagian atau mengalihkan topik, Agent **WAJIB MENAGIH** poin yang belum terjawab.

1. Ubah `Status` kartu di Project `#3` menjadi `In Review` (`a06af4bc`).
2. Jalankan protokol Strict Verification di atas.

---

### Step 4: Penanganan Revisi (1 Revisi = 1 Commit)
1. Jika developer memberikan catatan revisi saat review:
   a. Kerjakan revisi secara spesifik.
   b. Lakukan **1 kali atomic commit** per poin revisi: `git commit -m "fix(<scope>): <deskripsi revisi>"`.
   c. Minta konfirmasi ulang untuk poin revisi tersebut.

---

### Step 5: Persetujuan Developer, PR Note, Squash-Merge & Done
1. Setelah **100% poin verifikasi & revisi TERKONFIRMASI**:
   a. Tanyakan persetujuan akhir:
      > *"Seluruh poin checklist pada issue #{issue-number} telah terverifikasi aman di branch `{branch-name}`. Apakah disetujui untuk membuka Pull Request, squash-merge ke `main`, dan menutup issue?"*
   b. Tunggu konfirmasi eksplisit developer ("ya", "oke", "merge").
2. **Penyusunan PR Note**:
   - Buat `resource/pr-notes/pr-note-{issue-number}-{short-title}.md` (ringkasan perubahan, checklist, dan daftar commit).
3. **Push & Pull Request (`intxdv/adventure-log`)**:
   - Push branch: `git push -u origin <branch-name>`
   - Buat PR dengan body memuat PR Note dan `Closes #{issue-number}` (via `gh pr create --repo intxdv/adventure-log` atau MCP `create_pull_request`).
4. **Squash & Merge**:
   - Eksekusi squash-merge (`gh pr merge <pr-number> --repo intxdv/adventure-log --squash --delete-branch` atau MCP `merge_pull_request`).
   - Issue otomatis tertutup dan kartu di Project `#3` berpindah ke `Done` (`738358e7`) — pastikan statusnya `Done` jika belum otomatis.
5. **Sinkronisasi Lokal & Pembersihan Branch**:
   ```bash
   git checkout main
   git pull origin main
   git fetch --prune
   git branch -D <branch-name>
   ```
   *(Gunakan `-D` karena squash-merge menghasilkan commit baru di `main` sehingga branch lokal tidak dianggap fast-forward merged oleh `-d`.)*
