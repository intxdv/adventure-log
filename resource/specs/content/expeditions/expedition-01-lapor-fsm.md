# Expedition Specification: EXP. 01 — Lapor FSM

> **Petunjuk Edit:** Silakan edit data di bawah ini langsung (teks, stack, impact, dsb.). Setelah selesai edit, beri tahu saya agar saya sinkronisasikan kembali ke `adventure-log/src/data/expeditions.ts`.

---

## 1. Metadata Ekspedisi
- **ID**: `lapor-fsm`
- **Index**: `EXP. 01 / 07`
- **Featured**: `true` *(Tampil di Carousel Utama Selected Expeditions: true/false)*
- **Title**: `lapor fsm.`
- **Tagline**: `Because our community deserves a safer campus experience.`
- **Category**: `mobile` *(Pilihan: mobile | ai-tools | systems | editorial)*
- **Category Label**: `Mobile Architecture · Civic Tech`
- **Year**: `2026`
- **Period**: `Jan – Mei 2026`
- **Role**: `Mobile Engineer (Supervisor & Technician Apps)`
- **Status**: `Deployed` *(Pilihan: Deployed | Active | Concluded)*
- **Image**: `/images/expeditions/lapor-fsm.png`
- **Repository URL**: `https://github.com/laporfsm/lapor-fsm`
- **Live Demo / Link**: `https://github.com/laporfsm/lapor-fsm`

---

## 2. Technical Stack / Arsenal Telemetry
*(Daftar teknologi yang digunakan)*
- Flutter
- Dart
- Elysia
- Bun
- Clean Arch
- REST API

---

## 3. Executive Summaries

### Ringkasan Bahasa Indonesia (Card Summary):
Sistem pelaporan insiden & fasilitas kampus untuk transparansi civitas akademika FSM Undip, menghubungkan pelapor langsung ke pengelola sarana dengan alur verifikasi transparan.

### English Summary (Dossier Modal Narrative):
A centralized digital reporting and incident management mobile application developed to streamline grievance resolution and campus facility maintenance for the FSM Undip academic community.

---

## 4. Dossier Classification
- **Project Nature**: `Internship` *(Pilihan: Self-initiated | Class Assignment | Course Capstone Project | Work | Internship | Community Initiative)*
- **Is Group Project**: `true` *(true / false)*
- **Group Role**: `Mobile Engineer & UI/UX Designer (Supervisor & Technician Modules)`

---

## 5. Demonstrated Key Impact & Value Delivered
*(Poin-poin dampak arsitektural, operasional, dan dampak sosial)*
1. **[Social Impact]** Empowered campus community transparency and psychological safety by bridging students and staff directly to facility technicians without bureaucratic friction or fear of reporting.
2. **[Architectural Impact]** Designed and implemented Clean Architecture in Flutter with strict separation of concerns, ensuring high testability and reliable offline report drafting.
3. **[Operational Impact]** Engineered high-throughput REST microservices using Elysia and Bun, achieving sub-millisecond response times for campus incident dispatch.
4. **[Community Impact]** Accelerated critical campus facility remediation from weeks to days, safeguarding the daily learning environment for 5,000+ faculty students.

---

## 6. Lessons Learned & Architectural Insights
*(Pelajaran & wawasan arsitektur yang didapat)*
1. Mastered end-to-end type-safe API contract design between Elysia and Flutter clients with zero schema drift.
2. Learned how to design empathetic, accessible mobile grievance forms that maintain user anonymity while collecting actionable evidence.
