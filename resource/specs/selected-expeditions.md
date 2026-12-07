# 🧭 Index Spec: Selected Expeditions (Field Repository)

File panduan dan daftar spesifikasi konten untuk section **Selected Expeditions** (Work showcase) dan modal **Field Repository Archive**.

---

## 📁 Daftar File Spesifikasi Ekspedisi (Folder: `resource/specs/content/`)

| Index | Nama Ekspedisi | Kategori | Nature | Status | File Spesifikasi |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **01** | `lapor fsm.` | Mobile / Civic Tech | Internship | Deployed (Featured) | [`content/expeditions/expedition-01-lapor-fsm.md`](file:///d:/Project/Adventure%20Log%20Project/resource/specs/content/expeditions/expedition-01-lapor-fsm.md) |
| **02** | `dipofeed.` | Mobile / Agro-Tech | Work | Active (Featured) | [`content/expeditions/expedition-02-dipofeed.md`](file:///d:/Project/Adventure%20Log%20Project/resource/specs/content/expeditions/expedition-02-dipofeed.md) |
| **03** | `aware.` | AI / Safety Tech | Course Capstone | Concluded (Featured) | [`content/expeditions/expedition-03-aware.md`](file:///d:/Project/Adventure%20Log%20Project/resource/specs/content/expeditions/expedition-03-aware.md) |
| **04** | `kagu (kata gua).` | AI / Voice Tools | Self-initiated | Deployed (Featured) | [`content/expeditions/expedition-04-kagu.md`](file:///d:/Project/Adventure%20Log%20Project/resource/specs/content/expeditions/expedition-04-kagu.md) |
| **05** | `note craft.` | Mobile / Audio Engine | Work | Active (Archive) | [`content/expeditions/expedition-05-notecraft.md`](file:///d:/Project/Adventure%20Log%20Project/resource/specs/content/expeditions/expedition-05-notecraft.md) |
| **06** | `baca di teras.` | Systems / Library | Community Initiative | Deployed (Archive) | [`content/expeditions/expedition-06-baca-di-teras.md`](file:///d:/Project/Adventure%20Log%20Project/resource/specs/content/expeditions/expedition-06-baca-di-teras.md) |
| **07** | `orv fan-translation.` | Editorial / Typesetting | Self-initiated | Active (Archive) | [`content/expeditions/expedition-07-orv-translation.md`](file:///d:/Project/Adventure%20Log%20Project/resource/specs/content/expeditions/expedition-07-orv-translation.md) |

---

## ⚙️ Konfigurasi Section Header & Label Statis

Bagian ini berada di `SelectedExpeditions.tsx`. Jika ingin mengubah label umum:

- **Top Bar Left**: `SYAFIQ ABIYYU TAQI // ENGINEERING LOGS`
- **Center Section Title**: `WORK`
- **Top Bar Right**: `SELECTED EXPEDITIONS // 04 FEATURED`
- **Box Kicker**: `[ EXPEDITION SPECIFICATION ]`
- **Impact Label**: `[ KEY ARCHITECTURAL IMPACT ]`
- **Stack Label**: `[ ARSENAL TELEMETRY ]`
- **Archive CTA Button**: `EXPLORE ALL 07 EXPEDITIONS ↗`

---

## 🔄 Alur Sinkronisasi
1. Buka dan edit salah satu atau beberapa file markdown di folder `content/`.
2. Simpan perubahannya (`Ctrl + S`).
3. Beri instruksi ke saya (contoh: *"sinkronkan ekspedisi sesuai file specs"*).
4. Saya akan otomatis memperbarui kode sumber di [`adventure-log/src/data/expeditions.ts`](file:///d:/Project/Adventure%20Log%20Project%20v2/adventure-log/src/data/expeditions.ts) dan memverifikasi build project-nya.
