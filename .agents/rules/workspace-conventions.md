# Workspace Architecture & Conventions (Mode 1: Native / Single Root Worktree)

## Mode Operasional: Single Root Worktree
- **Root Workspace adalah Git Repo**: Seluruh kode aplikasi (`src/`, `public/`, `package.json`), rules/skills (`.agents/`, `AGENTS.md`), dan dokumen specs (`resource/specs/`, `resource/playbooks/`) berada dalam satu git worktree di root.
- **Eksekusi Perintah Git & NPM**: Seluruh perintah git (`git status`, `git diff`, `git add`, `git commit`, `git checkout`, `git push`, `gh pr`) dan `npm` dijalankan langsung di root workspace.
- **Proteksi `.gitignore`**: Aset berat (`resource/assets/`, `resource/Apple Dev Academy/`, `resource/Post/`) serta catatan lokal (`resource/notes/`, `resource/pr-notes/`, `tasks/`, `anti-slop/`) diabaikan oleh `.gitignore`.

## Disiplin Git & Atomic Commit
- **Branch Naming**: `feature/{issue-or-task-id}-{description}`, `fix/{issue-or-task-id}-{description}`, atau `chore/{description}`.
- **Branch Lifecycle**: Setiap task aktif wajib berjalan di branch terisolasi. Branch `main` hanya menerima perubahan melalui PR yang telah lolos Strict Verification Gatekeeper.
- **Commit Format**: Conventional Commit `<type>(<scope>): <short description>`.
- **1 Checklist = 1 Commit**: Setiap butir checklist teknis atau 1 revisi bermakna yang selesai wajib langsung di-commit secara atomik.
- **Squash & Merge**: Setelah disetujui Taki, gabungkan perubahan ke `main` via Squash & Merge (dengan referensi `Closes #<issue>`) agar riwayat `main` tetap bersih.
