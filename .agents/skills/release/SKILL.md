---
name: release
description: Melakukan proses rilis versi web, pembaruan versi di package.json, generate changelog, atomic commit release, dan membuat git tag.
---

# Workflow: Release

Workflow ini dipanggil dengan perintah `/release <versi>` (contoh: `/release v1.0.0` atau `/release 0.1.0`).

> [!IMPORTANT]
> **Git Execution Scope**:
> Seluruh perintah git WAJIB dieksekusi di root workspace.
> DILARANG menjalankan perintah git di root workspace!

---

## ðŸŽ¯ Input Parameter
- **Versi Rilis**: Nomor versi Semantic Versioning yang diberikan developer (misal: `v1.0.0` atau `1.0.0`).
  - Format tag git: `vX.Y.Z` (selalu diawali 'v').
  - Format `package.json`: `X.Y.Z` (tanpa awalan 'v').

---

## ðŸ“‹ Steps Execution

### 1. Validasi & Sanitasi Parameter Versi
- Periksa argumen versi yang di-input developer.
- Pisahkan menjadi dua variabel:
  - `TAG_VERSION` : contoh `v1.0.0`
  - `PKG_VERSION` : contoh `1.0.0`

### 2. Verifikasi Git Hygiene & Code Quality
- Jalankan `git status` di root workspace. Pastikan working tree bersih (tidak ada uncommitted changes dari task lain).
- Jalankan linter dan build test untuk memastikan stabilitas rilis:
  ```bash
  npm run lint
  npm run build
  ```
  *(Jika ada build/linter error, hentikan proses rilis dan laporkan kepada developer).*

### 3. Kumpulkan Riwayat Commit (Changelog Generation)
- Cari tag terakhir di repo:
  ```bash
  git describe --tags --abbrev=0 2>$null
  ```
- Ambil log commit atomic sejak tag terakhir (atau seluruh commit jika rilis perdana):
  ```bash
  git log <prev_tag>..HEAD --pretty=format:"%s (%h)"
  ```
- Petakan pesan commit berdasarkan tipe conventional commit ke dalam struktur template (`resource/templates/changelog-template.md`):
  - `feat(...)` -> **ðŸš€ What's New / Added**
  - `fix(...)` -> **ðŸ› Bug Fixes**
  - `perf(...)` -> **âš¡ Performance**
  - `refactor(...)`, `style(...)` -> **ðŸ”„ Changed & Improvements**
  - `docs(...)`, `chore(...)` -> **ðŸ“¦ Maintenance & Chores**

### 4. Update Versi & Simpan CHANGELOG
- Update field `"version"` di file `package.json` menjadi `PKG_VERSION`.
- Perbarui atau buat file `CHANGELOG.md`:
  - Masukkan bagian rilis baru `## [TAG_VERSION] - YYYY-MM-DD` di paling atas.
- **Simpan Arsip Changelog Rilis**:
  - Simpan catatan rilis ini di folder dokumentasi workspace: `resource/changelog/changelog-{TAG_VERSION}.md` (contoh: `resource/changelog/changelog-v1.0.0.md`).
  - Format isi sesuai dengan format template `resource/templates/changelog-template.md`.

### 5. Atomic Release Commit & Git Tagging
- Jalankan git add untuk file versi dan changelog:
  ```bash
  git add package.json package-lock.json CHANGELOG.md
  ```
- Buat atomic release commit:
  ```bash
  git commit -m "chore(release): bump version to TAG_VERSION"
  ```
- Buat annotated git tag:
  ```bash
  git tag -a TAG_VERSION -m "Release TAG_VERSION"
  ```

### 6. Output & Instruksi GitHub Release untuk Developer
Sajikan laporan kepada developer yang berisi:
1. Konfirmasi commit hash dan tag yang berhasil dibuat.
2. **Draft GitHub Release (Copy-Paste Ready)**:
   - **Tag**: `TAG_VERSION`
   - **Title**: `TAG_VERSION - <Highlight Utama>`
   - **Description**: Isi Changelog versi tersebut.
3. Perintah push untuk sinkronisasi ke remote GitHub:
   ```bash
   git push origin main --tags
   ```
