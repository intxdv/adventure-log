# Agent Rule: 60fps Motion, Micro-Interactions & Scroll-Craft

Aturan wajib saat membuat atau memoles animasi 2D, micro-interactions, transisi komponen, dan scrollytelling (Lenis + GSAP ScrollTrigger).

---

## 1. Composite-Only Animations (Aturan Emas 60fps)
- **HANYA animasikan properti Composite**: `transform` (`translate3d`, `scale`, `rotate`) dan `opacity`.
- **DILARANG menganimasikan properti Layout/Paint** secara berkala: `top`, `left`, `bottom`, `right`, `width`, `height`, `margin`, `padding`, dan `box-shadow` (gunakan `transform: translate()` / `scale()` atau opacity fading pada pseudo-element).
- Gunakan `will-change: transform, opacity` dan `transform: translateZ(0)` secara selektif hanya pada elemen yang sedang aktif beranimasi (jangan pasang ke ratusan elemen sekaligus).

## 2. Micro-Interaction Tuning
- **Hover States**: Durasi `150ms - 250ms`, easing `cubic-bezier(0.16, 1, 0.3, 1)`, skala hover halus (`scale(1.02)` – `scale(1.04)`).
- **Button Click / Tap Active**: Durasi `80ms - 120ms`, skala press `scale(0.97)` untuk sensasi taktil.

## 3. Aksesibilitas (`prefers-reduced-motion`)
- Selalu hormati preferensi pengguna sensitif gerakan via CSS `@media (prefers-reduced-motion: reduce)` dan di GSAP menggunakan `gsap.matchMedia()` untuk fallback fade instan / static state.

## 4. Scrollytelling & Scroll Engine Sync (Lenis + GSAP ScrollTrigger)
- **Sinkronisasi Engine**: Hubungkan `lenis.on('scroll', ScrollTrigger.update)` dan jalankan `lenis.raf(time * 1000)` di `gsap.ticker` dengan `gsap.ticker.lagSmoothing(0)`.
- **Struktur Naratif & Tipografi**:
  - Jaga alur multi-act (*Hook/Hero → Journey/Exploration → Convergence → Departure/CTA*).
  - **No 6-Line Wraps**: Judul utama maksimal 2–3 baris (`clamp(2.5rem, 5vw, 6rem)`).
  - **Generous Breathing Room**: Ruang antar bagian vertikal minimal `120px - 180px` di desktop.
- **Anti-Patterns**:
  - **No Dead Scroll**: Jangan biarkan user men-scroll > 2 viewport tanpa perubahan visual atau micro-progress feedback.
  - **No Aggressive Scroll Hijacking**: Jangan membajak kecepatan scroll alami hingga terasa lambat atau macet.
  - **Mobile Viewport**: Gunakan unit `dvh` alih-alih `vh` untuk mengantisipasi bar URL mobile.
