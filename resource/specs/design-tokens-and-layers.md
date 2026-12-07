# 📐 Design Tokens, Stacking Context & Stage Contract

- **Document Identifier**: `resource/specs/design-tokens-and-layers.md`
- **Owner / Creator**: **Taki** (`Creative Developer` · `UI/UX Designer` · `Mobile Developer`)
- **Maintained by**: **Antigravity**
- **Status**: `The Living Technical Reference`
- **Codebase Source**: `adventure-log/src/styles/tokens.css` & component stylesheets

---

## 1. 🎨 Palette & Atmosphere Tokens

Desain visual "Adventure Log." berakar pada pertemuan material cetak fisik (*Digital Field Journal*) dan rekayasa instrumen modern.

### 1.1 Natural Paper & Ink (Day / Editorial Surface)
| Token Variable | Heksadesimal / Nilai | Penggunaan |
|---|---|---|
| `--color-canvas` | `#F7F6F2` | Warna latar dasar kertas hangat (*warm tactile paper*). |
| `--color-canvas-subtle` | `#EFECE4` | Latar sekunder kartu, border inset, dan panel halus. |
| `--color-ink` | `#181A18` | Teks utama, judul display, garis hairline tegas (*pitch charcoal*). |
| `--color-ink-muted` | `rgba(24, 26, 24, 0.65)` | Teks body sekunder, metadata tanggal/koordinat. |
| `--color-ink-faint` | `rgba(24, 26, 24, 0.40)` | Datum line tipis, label monospaced tidak aktif. |
| `--color-olive` | `#4A5844` | Aksen taktis ekspedisi, tautan aktif, badge status. |
| `--color-olive-hover` | `#5B6E53` | State hover aksen tombol dan anchor. |
| `--color-olive-tint` | `rgba(74, 88, 68, 0.08)` | Fill background pill/tag editorial. |
| `--color-olive-border` | `rgba(74, 88, 68, 0.22)` | Border pill/tag editorial. |

### 1.2 Nocturnal Void & Field Gear (Dark / Arsenal Surface)
| Token Variable | Heksadesimal / Nilai | Penggunaan |
|---|---|---|
| `--color-surface-dark` | `#111411` / `#0a0a0a` | Background transisi panggung gelap (*About void & Field Arsenal*). |
| `--color-surface-dark-card` | `#181c18` | Kartu panel gelap instrumen 3D Accordion. |
| `--color-sage-accent` | `#A3B59D` | Aksen hijau sage untuk teks/icon di atas permukaan gelap. |
| `--color-sage-hover` | `#C2D4BC` | Hover state aksen sage. |

---

## 2. 🔤 Typography & Spacing Hierarchy

### 2.1 Font Stacks
- **Display & Sans**: `'Lufga', -apple-system, BlinkMacSystemFont, sans-serif`
- **Serif & Accent Italic**: `'Newsreader', Georgia, Cambria, 'Times New Roman', serif` (digunakan pada aksen puitis dan *The Wandering Selv.*)
- **Monospace & Telemetry**: `'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace`
- **Branded Wordmark Display**: `'Printvetica'`, `'Daydream'` (pixel CRT terminal)

### 2.2 Fluid Typography Scales (`clamp`)
- `--text-xs`: `clamp(0.7rem, 0.65rem + 0.25vw, 0.75rem)`
- `--text-sm`: `clamp(0.8125rem, 0.775rem + 0.2vw, 0.875rem)`
- `--text-base`: `clamp(0.9375rem, 0.9rem + 0.25vw, 1.0625rem)`
- `--text-lg`: `clamp(1.125rem, 1.05rem + 0.4vw, 1.25rem)`
- `--text-xl`: `clamp(1.35rem, 1.2rem + 0.7vw, 1.625rem)`
- `--text-2xl`: `clamp(1.75rem, 1.5rem + 1.25vw, 2.25rem)`
- `--text-3xl`: `clamp(2.25rem, 1.8rem + 2vw, 3.25rem)`
- `--text-4xl`: `clamp(3rem, 2.25rem + 3.5vw, 4.75rem)`
- `--text-giant`: `clamp(4rem, 2.75rem + 6vw, 7.5rem)`

### 2.3 Strict Spacing Scale
Hindari membuat nilai sembarang (seperti `13px` vs `15px`). Gunakan skala baku:
- `--space-2xs`: `0.25rem` (4px)
- `--space-xs`: `0.5rem` (8px)
- `--space-sm`: `0.75rem` (12px)
- `--space-md`: `1rem` (16px)
- `--space-lg`: `1.5rem` (24px)
- `--space-xl`: `2rem` (32px)
- `--space-2xl`: `3rem` (48px)
- `--space-3xl`: `4.5rem` (72px)
- `--space-4xl`: `6.5rem` (104px)
- `--space-5xl`: `9rem` (144px)

---

## 3. 🥞 Global Stacking Context (Peta Z-Index Baku)

Untuk mencegah konflik penumpukan layer, masalah klik membajak (*click hijacking*), dan modal yang tertutup elemen lain, seluruh komponen WAJIB mematuhi hierarki Z-Index berikut:

| Layer Level | Z-Index | Komponen / Elemen | Keterangan & Aturan |
|---|---|---|---|
| **Cursor Reticle** | `2147483647` | `TargetCursor` | Layer absolut paling atas. Wajib `pointer-events: none`. |
| **Modal Container** | `10000` | Dossier Dialog & Archive Modal | Kontainer modal pop-up aktif. Menerima scroll & klik. |
| **Modal Backdrop** | `9999` | Modal Overlay Dimmer | Lapisan backdrop penutup layar saat modal terbuka. |
| **Carousel Controls** | `3000` | Tombol panah navigasi dossier | Kontrol interaktif di atas stage ekspedisi. |
| **Preloader** | `1000` | `Preloader.tsx` | Menutupi seluruh layar saat inisialisasi awal. |
| **Paper Grain Noise** | `999` | `.paper-grain-overlay` | Tekstur statis seluruh halaman. **Wajib `pointer-events: none`**. |
| **Mobile Nav Bar** | `950` | `TacticalNav` (Mobile dock) | Floating pill bar di bagian bawah mobile viewport. |
| **Desktop Nav Rail** | `900` | `TacticalNav` (Desktop rail) | Navigasi vertikal di tepi kanan layar. |
| **Top Notch Header** | `120` | `NotchDock.tsx` | Notch fixed di bagian atas saat halaman di-scroll. |
| **Popovers & Dossiers** | `60` | Profile Manifesto & Quote Popover | Tooltip dan kartu popover kontekstual di Section About. |
| **Hero Top Bar** | `20` | Header minimalis di dalam Hero | Bar header awal sebelum transisi notch. |
| **Interactive 3D Hit** | `15` | `.compass-interactive-hit-area` | SVG hit area transparan kompas 3D (`pointer-events: auto`). |
| **Section Overlaps** | `10` | `FieldArsenal` & Stage Overlaps | Lembar *Curtain Sheet Overlap* yang menutupi stage sebelumnya. |
| **3D Canvas Stage** | `5` | `HeroCompass3D` WebGL Canvas | Canvas sticky Three.js. **Wajib `pointer-events: none`** agar tidak membajak teks/link di bawahnya. |
| **Content Base** | `1` - `3` | Hero, About, Selected Expeditions | Lapisan teks editorial, kartu foto, dan konten narasi. |
| **Background Stage** | `0` | Canvas base & section wrapper | Kanvas dasar panggung. |

---

## 4. 🛡️ Stage Contract & Hit-Area Isolation Rules

1. **Aturan Kanvas 3D (No Click Hijacking)**:
   - Elemen `<canvas>` Three.js atau WebGL **TIDAK BOLEH** menangkap pointer events secara global (`pointer-events: none !important`).
   - Interaktivitas klik (seperti *click-to-explode* kompas) HANYA boleh dipasang pada elemen hit-box transparan terisolasi (`.compass-interactive-hit-area`) yang ukurannya terukur dan diposisikan secara presisi.
2. **Aturan Modal Scroll Lock**:
   - Saat modal terbuka, kunci scroll body dengan `document.body.style.overflow = 'hidden'`, namun **JANGAN** pernah mengubah `html { overflow: hidden }` karena dapat merusak kalkulasi layout GSAP ScrollTrigger.
   - Kontainer modal internal wajib memiliki `-webkit-overflow-scrolling: touch` dan `overflow-y: auto`.
3. **Aturan Mobile Header / Notch Clearance**:
   - Di mobile (`< 768px`), pastikan konten utama memiliki padding-top minimal `--space-2xl` (48px) agar tidak bertabrakan dengan Notch Header.

---

## 5. 📱 Viewport Breakpoints & Device Contracts

| Breakpoint | Rentang Resolusi | Karakteristik Desain |
|---|---|---|
| **Desktop Large** | `> 1200px` | Layout editorial penuh, rail navigasi kanan aktif, kompas 3D presisi di kanan. |
| **Desktop / Laptop**| `1025px - 1200px` | Layout standar, margin container clamp. |
| **Tablet Landscape**| `769px - 1024px` | 3D accordion beralih ke mode vertikal proporsional, grid dossier 2 kolom. |
| **Mobile / Tablet** | `≤ 768px` | **Primary Mobile Cutoff**: Navigasi pindah ke bottom floating pill, hero title stack vertikal, kompas 3D berada di kuadran kanan bawah, target cursor desktop dinonaktifkan. |
| **Compact Mobile**  | `≤ 480px` | Layar ponsel ramping: tombol action stack full-width, headline clamp terkecil. |

### Aturan Interaksi Pointer:
```css
/* Efek kursor interaktif dan hover complex HANYA aktif pada mouse desktop */
@media (hover: hover) and (pointer: fine) {
  /* Hover reveal, TargetCursor target lock */
}

/* Aksesibilitas preferensi gerak */
@media (prefers-reduced-motion: reduce) {
  /* Matikan loop rotasi 3D berlebih, percepat transisi ke instan */
}
```