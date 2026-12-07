# Adventure Log Project

## Overview
Workspace untuk pengembangan **Adventure Log Project** (**Mode 1: Native / Single Root Worktree**).

## Projects
| Project | Stack | Repo | Status |
|---------|-------|------|--------|
| adventure-log | React, Three.js, GSAP | https://github.com/intxdv/adventure-log.git | Active |

### GitHub Projects v2 Board
- **Board**: [Adventure Log (#3)](https://github.com/users/intxdv/projects/3)
- **Owner**: `intxdv` · **Repo**: `intxdv/adventure-log`
- **Project ID**: `PVT_kwHOCKHIdc4Bu_jv`
- **Status Field ID**: `PVTSSF_lAHOCKHIdc4Bu_jvzhtBeMw`
- **Status Options**:
  - `Backlog` (`c768b320`)
  - `Ready` (`59790cb4`)
  - `In Progress` (`c2bd091e`)
  - `In Review` (`a06af4bc`)
  - `Done` (`738358e7`)

## Team & Stakeholders
- **Developer**: Taki
- **Agent Assistant**: Antigravity

## Quick Links
- 📁 Resources: `./resource/`
- 📋 Notes: `./resource/notes/`
- 📥 Backlog Tasks (Legacy): `./tasks/backlog/`
- ⚡ Active Tasks (Legacy): `./tasks/active/`
- 🔍 Review Tasks (Legacy): `./tasks/review/`
- 📦 Archived Tasks (Read-Only History): `./tasks/archive/`
- 📝 PR Notes: `./resource/pr-notes/`
- 📜 Changelogs: `./resource/changelog/`
- 📑 Templates: `./resource/templates/`
- 📐 Specs: `./resource/specs/`
- 🧭 Core Concept: `./resource/specs/core-concept.md`
- 🗺️ Master Roadmap: `./resource/specs/redesign-roadmap-adventure-log.md`
- 📐 Design Tokens & Stacking Spec: `./resource/specs/design-tokens-and-layers.md`
- 📖 Playbooks: `./resource/playbooks/`
- 📘 AI-Native Engineering Playbook: `./resource/playbooks/ai-native-engineering-playbook.md`

## Conventions
- **Git Scope (Mode 1 — Single Root Worktree)**: Root workspace adalah git repository tunggal (`intxdv/adventure-log`). Seluruh perintah git (`git status`, `git commit`, `git push`) dan `npm` dijalankan langsung di root workspace. Aset berat dan file lokal (`resource/assets/`, `resource/notes/`, `resource/pr-notes/`, `tasks/`) dilindungi oleh `.gitignore`.
- **Dual Task Backend**: Task baru dikelola via **GitHub Issues + GitHub Projects v2** (`Backlog` / `Ready` → `In Progress` → `In Review` → `Done`). Riwayat 40+ file di `tasks/archive/` dipertahankan utuh sebagai arsip sejarah (read-only).
- **Branch Naming**: `feature/{issue-id}-{description}`, `fix/{issue-id}-{description}`, atau `chore/{description}`
- **Strict Atomic Commit**: `<type>(<scope>): <short description>` (1 poin checklist / 1 revisi = 1 atomic commit)
- **Notes**: `note-YYYY-MM-DD.md`
- **PR Notes**: `pr-note-YYYY-MM-DD.md`

## Agent Master Skills & Commands
| Slash Command | File | Fungsi |
|---------------|------|--------|
| `/create-backlog` | `.agents/skills/create-backlog/SKILL.md` | Memecah note menjadi backlog terstruktur |
| `/run-task` | `.agents/skills/run-task/SKILL.md` | Eksekusi task pada branch terisolasi, atomic commit bertahap, strict review gatekeeper, & auto PR squash-merge |
| `/fast-polish` | `.agents/skills/fast-polish/SKILL.md` | Batch perbaikan visual / punch list dengan verifikasi ketat & auto-archive |
| `/commit-now` | `.agents/skills/commit-now/SKILL.md` | Git commit atomic langsung untuk perubahan di luar task aktif |
| `/run-pr` | `.agents/skills/run-pr/SKILL.md` | Susun PR Note, push remote, buat PR di GitHub, auto-merge squash, & sinkronisasi |
| `/task-lifecycle-guide` | `.agents/skills/task-lifecycle-guide/SKILL.md` | Panduan terpadu siklus hidup task 5-tahap |

> **Catatan**: Aturan teknis stack inti (`threejs-webgl`, `webgl-shaders-particles`, `scroll-craft`, dan `motion-60fps-interactions`) telah dipromosikan menjadi **Rules** permanen di `.agents/rules/webgl-and-3d.md` dan `.agents/rules/motion-and-scroll.md`.

---
*Upgraded with Antigravity Workspace Scaffolder (AI-Native V2.0 — Guest Mode)*
