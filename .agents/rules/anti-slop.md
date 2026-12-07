# Agent Rule: Anti-Slop (Filter Kualitas UI, Copywriting, dan Kode)

Pedoman ini diadaptasi dari **Anti-Slop** (`miqdadbadjuber/anti-slop`).
Anti-slop adalah **FILTER**, bukan sekadar style guide, untuk menyaring dan membuang kebiasaan malas serta template generik AI ("AI Slop").

---

## 1. Filter UI & Tata Letak Visual
- **Estetika Editorial & Swiss Design**: Prioritaskan tipografi tegas, grid terstruktur, whitespace terukur, dan hierarki visual yang jelas.
- **Larangan Gradien Klise AI**: Hindari gradien ungu-ke-biru (`purple-500 to indigo-600`) atau efek glow neon ungu generik. Gunakan palet warna kohesif berbasis brand atau monokrom terkalibrasi.
- **Larangan Sparkle & Floating Icons**: Dilarang menaburkan ikon bintang/sparkle (✨) melayang tanpa fungsi interaktif nyata.
- **Larangan Cards-Inside-Cards**: Hindari pembungkus kartu bertumpuk (*nested card containers*). Gunakan whitespace, garis tepi tipis, atau kontras latar belakang untuk hierarki.
- **Larangan Floating Pill Badges Sembarangan**: Jangan menaruh badge pil kecil melayang di atas judul (misal: *"🚀 Introducing Version 2.0"*) kecuali memang ada fungsi status/filter yang jelas.
- **Kontras Teks Wajib Tajam (WCAG)**: Rasio kontras teks wajib memenuhi standar WCAG (minimal 4.5:1 untuk teks normal). Hindari teks abu-abu pudar di atas latar gelap/terang.
- **Mobile Ergonomics**: Touch target tombol dan kontrol interaktif di mobile wajib minimal 44x44px. Bebas dari horizontal overflow liar.

---

## 2. Filter Copywriting & Teks Produk
- **Banned Buzzwords**: Dilarang menggunakan kata-kata klise khas AI:
  - *"Unleash your potential"* / *"Elevate your workflow"* / *"Supercharge your productivity"*
  - *"Seamlessly integrated"* / *"Game-changer"* / *"Revolutionary"* / *"Harness the power of"*
  - *"In today's fast-paced digital world..."*
- **Anti-Emoji Bullets**: Hindari daftar poin yang dipaksakan berhias emoji di setiap baris (🚀, 💡, 🔥, ✨).
- **Gaya Bahasa Lugas & Grounded**: Jelaskan produk berdasarkan fitur teknis nyata dan nilai riilnya tanpa melebih-lebihkan (*no inflated hype*).
- **Tanpa Penutup Berbunga-bunga**: Hindari paragraf penutup klise seperti *"Whether you're an individual or an enterprise..."*.

---

## 3. Filter Kebersihan Kode (Code Comment Hygiene)
- **Hapus Komentar Obvious / Redundant**: Dilarang menulis komentar yang hanya mengulang baris kode (contoh buruk: `// increment counter by 1`, `// return response`).
- **Hapus Komentar Obrolan AI**: Dilarang meninggalkan komentar obrolan seperti `// here we handle user request according to specifications`.
- **Hanya Beri Komentar "Why", Bukan "What"**: Komentar hanya diizinkan untuk menjelaskan konteks kompleks, *workaround* bug eksternal, atau keputusan arsitektural yang tidak kasat mata.
