## [v1.3.0] - 2026-11-27

### 🚀 What's New / Added
- **[works & dial vault]** Redesain penuh section **Selected Works** (`#works`) menjadi panggung editorial presisi berbasis **ScrollStack** terpadu, **CombinationDial** SVG 4-lapis bergaya CAD, serta transisi **Dial Spin-Warp Void Portal** menuju **Complete Expedition Index Vault** (Swiss Ledger + Live Preview + filter kategori). (`21d9bbe`)
- **[audio / soundEngine]** Sistem audio prosedural Web Audio API terpusat (`src/utils/soundEngine.ts`) mencakup detent mekanik dial, kompas 3D (drafting arc, explode, assemble, warp bearing, hover needle tick), ledger/shutter Vault, serta ketikan mesin tik & postbox drop di **Memo Studio**, lengkap dengan ikon kontrol `SFX` *signal-wave* di `TacticalNav`. (`21d9bbe`, `45dea68`)
- **[admin & resume]** Dashboard **Resume Editor** (`/wanderer`) lengkap dengan *Live Split PDF Preview* (`pdf-lib` & `pdfjs-dist`), autentikasi Google Auth, dan *Cutting Mat* login gate. (`2f754d4`)

### 🔄 Changed & Improvements
- **[logbook]** Penghapusan dummy seed memos dan penambahan empty-state Studio CTA (`567dc14`), serta penyesuaian tipografi kata *`memo?`* pada judul identity `MemoStudioModal` menggunakan font `'Hitobito'`. (`45dea68`)
- **[ux & timeline]** Sinkronisasi kompas dan header saat *tab wakeup*, perpanjangan ritme baca Profile & *solid-to-hatch dissolve* `WORKS`, serta optimasi Preloader. (`c2cd9c2`, `21d9bbe`)

### 🐛 Bug Fixes
- **[auth & csp]** Menambahkan `apis.google.com` dan `accounts.google.com` ke CSP `_headers` untuk Google Auth (`2461292`), menyembunyikan email admin pada pesan error akun tidak berwenang (`4e37225`), dan menolak fallback curator PIN kosong di `AdminLogbook`. (`21d9bbe`)

### ⚡ Performance
- **[works & gpu]** Mengganti animasi `clip-path` pada `#works-dial-vault-void` menjadi `scale` 100% GPU-composited, *eager loading* + *idle pre-decode* untuk 8 poster ekspedisi, dan isolasi `DialVaultPanel` (`React.memo`). (`45dea68`)
- **[bundle & assets]** Memisahkan chunk `vendor-firebase` dan lazy-load `ResumeModal` & `MemoStudioModal` dengan `requestIdleCallback` *prefetch* (menurunkan ukuran chunk utama `index-*.js` hingga 79%: `737.6 kB → 153.9 kB`). (`45dea68`)

### 📦 Maintenance & Chores
- **[docs & hygiene]** Pembaruan `README.md` (`7df99f0`), pembersihan dead code (`-1987` baris) & folder audit non-produksi (`8cc9945`).

---

**Full Changelog / Commits**: https://github.com/intxdv/adventure-log/compare/v1.2.0...v1.3.0
