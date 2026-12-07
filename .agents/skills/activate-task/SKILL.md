---
name: activate-task
description: "Alias/kompatibilitas untuk mengaktifkan GitHub Issue dari Project Board (#3 Adventure Log) ke In Progress, mengeksekusi checklist dengan atomic commit, dan menjalankan Strict Gatekeeper."
---

# Skill: Activate Task (Mode 1 + GitHub Projects v2)

Skill ini mengarahkan eksekusi ke alur modern **GitHub Issues + GitHub Projects v2 (#3 Adventure Log)** langsung di root repository.

> Gunakan `/run-task #<issue-number>` sebagai perintah utama. Jika `/activate-task` dipanggil, ikuti prosedur yang sama persis dengan `/run-task`:
> 1. Validasi GitHub Issue di `intxdv/adventure-log` dan pindahkan kartu di Project `#3` (`PVT_kwHOCKHIdc4Bu_jv`) ke `In Progress` (`c2bd091e`).
> 2. Buat branch fitur terisolasi (`git checkout -b ...`).
> 3. Eksekusi setiap poin checklist dengan **1 poin = 1 atomic commit**.
> 4. Pindahkan kartu ke `In Review` (`a06af4bc`) dan jalankan **Strict Verification Gatekeeper** (tagih konfirmasi per nomor dari developer).
> 5. Setelah disetujui, buat PR Note di `resource/pr-notes/`, buka PR dengan `Closes #<issue>`, squash-merge ke `main`, dan pastikan kartu berpindah ke `Done` (`738358e7`).
>
> *Catatan: Folder `tasks/archive/` bersifat read-only untuk arsip sejarah lama.*
