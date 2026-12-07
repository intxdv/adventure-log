---
name: run-pr
description: "Workflow terintegrasi untuk menyusun PR Note, membuka Pull Request di GitHub (intxdv/adventure-log), mengeksekusi auto-merge (squash), sinkronisasi cabang, dan update status Project Board (#3)."
---

# Skill: Run PR (Pull Request & Auto-Merge — Mode 1)

Skill ini dipanggil dengan slash command `/run-pr` ketika pengerjaan task / batch perubahan pada branch fitur (`feature/*`, `fix/*`, `chore/*`) selesai ditinjau dan siap disatukan ke `main`.

---

## Kit Fundamental Acuan
- **Git Scope**: Mode 1 (Root workspace langsung)
- **GitHub Target**: `owner: intxdv` · `repo: adventure-log`
- **GitHub Project v2**: `#3 Adventure Log` (`PVT_kwHOCKHIdc4Bu_jv`)
- **Pusat Catatan PR**: `resource/pr-notes/`
- **Konvensi Branch**: Base `main`, Head `feature/*`, `fix/*`, atau `chore/*`

---

## Langkah-langkah Operasional

### Langkah 1: Deteksi Konteks & Branch
1. Cek cabang aktif:
   ```powershell
   git branch --show-current
   ```
   Pastikan berada di cabang kerja (`feature/*`, `fix/*`, `chore/*`), dengan target `base: main`.
2. Format Judul PR: `<type>(<scope>): <deskripsi singkat>`.
3. Nama Berkas PR Note: `resource/pr-notes/pr-note-{issue-number}-{short-title}.md` (atau `pr-note-{YYYY-MM-DD}.md`).

### Langkah 2: Penyusunan Dokumen PR Note (`resource/pr-notes/`)
1. Kumpulkan log commit:
   ```powershell
   git log origin/main..HEAD --oneline
   ```
2. Susun PR Note di `resource/pr-notes/` (ringkasan perubahan, checklist, dan catatan verifikasi).

### Langkah 3: Push Cabang Kerja ke GitHub
1. Pastikan working tree bersih:
   ```powershell
   git status
   ```
2. Push ke remote origin:
   ```powershell
   git push -u origin <current-branch>
   ```

### Langkah 4: Pembuatan Pull Request (`intxdv/adventure-log`)
Panggil `create_pull_request` (`github-mcp-server`) atau `gh pr create --repo intxdv/adventure-log`:
- **`owner`**: `intxdv`
- **`repo`**: `adventure-log`
- **`title`**: Judul PR resmi dari Langkah 1
- **`head`**: Cabang kerja aktif
- **`base`**: `main`
- **`body`**: Isi lengkap PR Note + referensi `Closes #<issue-number>` jika terkait GitHub Issue.

### Langkah 5: Eksekusi Auto-Merge (Squash & Merge)
Panggil `merge_pull_request` (`github-mcp-server`) atau `gh pr merge <pr_number> --repo intxdv/adventure-log --squash --delete-branch`:
- **`owner`**: `intxdv`
- **`repo`**: `adventure-log`
- **`pull_number`**: Nomor PR dari Langkah 4
- **`merge_method`**: `squash`
- **`commit_title`**: `{PR_Title} (#{pull_number})`

### Langkah 6: Sinkronisasi Lokal & Update Project Board (#3)
1. Tarik pembaruan ke `main` lokal dan hapus branch fitur lokal (karena squash-merge menghasilkan commit baru di `main`, gunakan `-D`):
   ```powershell
   git checkout main
   git pull origin main
   git fetch --prune
   git branch -D <branch-name>
   ```
2. Pastikan issue terkait tertutup dan kartu di Project `#3` (`PVT_kwHOCKHIdc4Bu_jv`) berstatus `Done` (`738358e7`).
3. Laporkan ringkasan URL PR yang telah di-merge kepada developer.
