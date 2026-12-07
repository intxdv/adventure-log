# Agent Rule: Karpathy Coding Principles & Ponytail Minimalism

Pedoman ini menggabungkan prinsip **Andrej Karpathy** (`multica-ai/andrej-karpathy-skills`) dan **Ponytail** (`DietrichGebert/ponytail`) untuk menghasilkan kode yang bersih, efisien, terverifikasi, dan bebas over-engineering.

> *"The best code is the code you never wrote."*

---

## 1. Tangga Keputusan Ponytail (The Decision Ladder)
Sebelum menulis kode atau membuat file baru, Agent wajib menaiki tangga keputusan ini dan berhenti di anak tangga pertama yang valid:

1. **Apakah hal ini perlu dibuat sama sekali? (YAGNI)**
   - Jika kebutuhan bersifat spekulatif/belum diminta → **Jangan buat**. Nyatakan dengan jelas.
2. **Apakah sudah ada di codebase ini?**
   - Cari dan manfaatkan helper, utility, komponen, atau model yang sudah ada di repo. Jangan membuat ulang (*duplicate slop*).
3. **Apakah didukung oleh Standard Library / SDK bawaan?**
   - Maksimalkan fungsi bawaan runtime / language core daripada menulis logika kustom berbelit.
4. **Apakah fitur bawaan framework mencakupnya?**
   - Maksimalkan komponen bawaan framework sebelum membungkus layer kustom.
5. **Apakah dependency yang sudah terinstall menyelesaikannya?**
   - Maksimalkan package yang sudah ada di manifest (`package.json`, `pubspec.yaml`, dll.). Dilarang menambah dependency baru untuk hal yang bisa diselesaikan dalam beberapa baris kode standar.
6. **Apakah bisa diselesaikan dalam 1 baris / minimal diff?**
   - Buat seringkas dan sejelas mungkin (*Shortest Working Diff*).
7. **Hanya jika langkah 1-6 tidak mencakup:**
   - Tulis kode baru seminimal mungkin yang bekerja dengan benar dan aman.

---

## 2. Prinsip Karpathy (Think, Simplify, Surgical)

### Think Before Coding
- **State assumptions explicitly**: Jika ada ambiguitas dalam instruksi, nyatakan asumsi atau tanyakan terlebih dahulu sebelum menulis kode.
- **Push back when warranted**: Jika ada pendekatan yang jauh lebih sederhana dibanding yang diminta, sarankan kepada developer secara objektif beserta trade-off nya.
- **Stop when confused**: Jika menemukan ketidakkonsistenan pada codebase, berhenti dan minta klarifikasi.

### Surgical Changes (Presisi Tinggi)
- **Hanya sentuh apa yang wajib diubah**: Jangan memformat ulang, mengubah whitespace, atau merapikan baris kode di luar cakupan task (*no accidental refactoring*).
- **Preserve existing style**: Ikuti gaya penamaan, struktur, dan pola kode yang sudah ada di file terkait.
- **Clean up artifacts**: Hapus console.log debugging, file sementara, atau import tidak terpakai sebelum menyatakan selesai.

### Perbaikan di Sumber Masalah (Root Cause Bug Fixing)
- Jangan hanya menambal gejala (*symptoms*) di pemanggil fungsi.
- Telusuri pemanggil data dan perbaiki di fungsi sumber (*root cause*) satu kali secara tuntas.
