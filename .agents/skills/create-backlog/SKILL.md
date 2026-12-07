---
name: create-backlog
description: "Workflow untuk memecah dan menyusun note di resource/notes/ menjadi GitHub Issues terstruktur pada repo intxdv/adventure-log dan memasukkannya ke GitHub Project v2 (#3 Adventure Log)."
---

# Skill: Create Backlog (GitHub Issues + Projects v2)

Skill ini dipanggil dengan slash command `/create-backlog` disertai mention berkas catatan di `@resource/notes/` (misal: `/create-backlog @resource/notes/note-2026-12-08.md`).

---

## Steps Execution

### Step 1: Baca & Refine Note
1. Agent membaca file catatan yang di-mention (misal: `@resource/notes/note-YYYY-MM-DD.md`).
2. Identifikasi poin-poin pekerjaan yang menjadi cakupan Agent / Developer.
3. Kelompokkan item-item pekerjaan menjadi unit-unit task mandiri yang logis dan fokus.

---

### Step 2: Pembuatan GitHub Issues (`intxdv/adventure-log`)
Untuk setiap unit task yang dipecah, buat GitHub Issue menggunakan `gh issue create --repo intxdv/adventure-log` (atau MCP `issue_write`) dengan format body terstruktur:

- **Source**: `@resource/notes/note-YYYY-MM-DD.md`
- **Scope**: Penjelasan ringkas tujuan dan batasan task.
- **Technical Checklist**:
  - `🧪 Logic & Core Functionality`
  - `🎨 UI & Layout`
  - `📦 Maintenance & Refactor`
- **🧪 Verification Checklist (Strict Gatekeeper)**:
  - Skenario testing komprehensif dengan checkbox (`- [ ]`) mencakup prasyarat, validasi logika/edge case, verifikasi UI/UX & mobile, serta ekspektasi hasil yang terukur.

---

### Step 3: Masukkan ke GitHub Project v2 (`#3 Adventure Log`)
1. Tambahkan setiap Issue yang baru dibuat ke Project `#3` (`PVT_kwHOCKHIdc4Bu_jv`):
   ```bash
   gh project item-add 3 --owner intxdv --url <issue-url> --format json
   ```
2. Set field `Status` (`PVTSSF_lAHOCKHIdc4Bu_jvzhtBeMw`) ke `Backlog` (`c768b320`) atau `Ready` (`59790cb4`) sesuai kesiapan task:
   ```bash
   gh project item-edit --project-id PVT_kwHOCKHIdc4Bu_jv --id <item-id> --field-id PVTSSF_lAHOCKHIdc4Bu_jvzhtBeMw --single-select-option-id c768b320
   ```

---

### Step 4: Konfirmasi & Laporan ke Developer
1. Tampilkan daftar GitHub Issues yang berhasil dibuat (nomor issue, judul, URL, dan status di Project Board `#3`).
2. Berikan petunjuk ke developer untuk memulai pengerjaan task menggunakan `/run-task #<issue-number>`.
