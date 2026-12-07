---
name: task-lifecycle-guide
description: "Panduan terpadu siklus hidup task 5-tahap (Note -> GitHub Issues Backlog/Ready -> In Progress -> In Review -> Done) dalam arsitektur Dual Task Backend."
---

# Skill: Task Lifecycle Guide (Dual Task Backend)

Siklus pengerjaan task di **Adventure Log Project** mengikuti 5 tahap standar berbasis **GitHub Issues + GitHub Projects v2 (#3 Adventure Log)** langsung di root repository:

1. **Brainstorming (`resource/notes/`)**: Ide awal dan diskusi mentah ditulis di `resource/notes/note-YYYY-MM-DD.md`.
2. **Backlog / Ready (GitHub Issues + Project `#3`)**: Note dipecah menjadi GitHub Issues terstruktur di `intxdv/adventure-log` via `/create-backlog` dan dimasukkan ke kolom `Backlog` / `Ready`.
3. **In Progress (Branch terisolasi)**: Task dikerjakan pada branch `feature/*`, `fix/*`, atau `chore/*` dengan strict atomic commit (`1 poin = 1 commit`) via `/run-task #<issue>`.
4. **In Review (Strict Verification Gatekeeper)**: PR dibuka dengan `Closes #<issue>`, kartu pindah ke `In Review`, dan seluruh *Verification Checklist* ditagih serta dikonfirmasi eksplisit per nomor oleh developer.
5. **Done (Squash-Merge & Sync)**: PR di-squash-merge ke `main`, PR Note disimpan di `resource/pr-notes/`, issue otomatis tertutup, dan kartu berpindah ke `Done`.

> **Arsip Lokal (`tasks/archive/`)**: 40+ file task lama dipertahankan utuh sebagai dokumen sejarah proyek (*read-only*, diabaikan oleh `.gitignore`).
