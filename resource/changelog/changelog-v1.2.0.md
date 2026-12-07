# Release Notes — Adventure Log v1.2.0

**Release Date:** 2026-11-25  
**Tag:** `v1.2.0`  
**Previous Tag:** `v1.1.0`  
**Pull Request:** [#7](https://github.com/intxdv/adventure-log/pull/7)

---

## 🚀 What's New / Added
- **Visitor Logbook (`#logbook`)**: Dinding scrapbook interaktif dengan tipografi `Hitobito` (`Log.`) dan `Special Elite` untuk memo pengunjung, lengkap dengan detail masking tape dan CTA `LEAVE A MEMO ↗`.
- **Memo Studio & Postbox**: Alur penulisan memo multi-tahap dengan Olive Typewriter SVG berlapis di desktop, Direct Paper di mobile, serta animasi lipat kertas 3D GSAP masuk ke Postbox.
- **Firebase Cloud Firestore & Auth**: Backend produksi terhubung ke `adventure-log-selvagant-157` dengan fallback local sandbox saat belum terkonfigurasi.
- **Curator Console (`/wanderer`)**: Panel moderasi privat dengan Firebase Email/Password Auth untuk menyetujui, menyematkan (pin), dan menghapus memo.
- **Umami Funnel Analytics**: Pelacakan event funnel `logbook_open_studio`, `logbook_identity_done`, dan `logbook_memo_sent`.

## 🔄 Changed & Improvements
- **Motion & Accessibility**: Staggered reveal `IntersectionObserver` (1100ms, 260ms stagger, reverse out-animation 420ms), transisi modal `@starting-style`, dan dukungan penuh `prefers-reduced-motion`.
- **Responsive Works & Skills**: Penyesuaian breakpoint responsif agar bebas text-wrap/clipping pada `spec-kicker` dan `tag-badge`, serta penyelarasan header datum `SELVAGANT`.

## 🔒 Security
- **Firestore Rules Hardening**: Publik hanya dapat membaca memo berstatus `is_approved == true` dan membuat memo baru dengan `is_approved == false` (tanpa hak mengubah/menghapus). Operasi moderasi dibatasi khusus `request.auth.token.email == 'selvagant@gmail.com'`.
- **Curator PIN Isolation**: Fallback PIN sandbox lokal pada `AdminLogbook.tsx` dibatasi hanya aktif saat `import.meta.env.DEV` sehingga tidak pernah aktif pada production bundle.
- **Static & Dependency Audit**: `.env` dipastikan gitignored & untracked, 0 XSS sinks (`dangerouslySetInnerHTML`/`innerHTML`/`eval(`), dan `lint` + `build` lulus dengan 0 errors.

---

**Full Changelog:** https://github.com/intxdv/adventure-log/compare/v1.1.0...v1.2.0
