# Expedition Specification: EXP. 04 — Kagu (Kata Gua)

> **Petunjuk Edit:** Silakan edit data di bawah ini langsung (teks, stack, impact, dsb.). Setelah selesai edit, beri tahu saya agar saya sinkronisasikan kembali ke `adventure-log/src/data/expeditions.ts`.

---

## 1. Metadata Ekspedisi
- **ID**: `kagu`
- **Index**: `EXP. 04 / 07`
- **Featured**: `true` *(Tampil di Carousel Utama Selected Expeditions: true/false)*
- **Title**: `kagu (kata gua).`
- **Tagline**: `voice onto canvas.`
- **Category**: `ai-tools` *(Pilihan: mobile | ai-tools | systems | editorial)*
- **Category Label**: `Browser Extension · Voice AI`
- **Year**: `2026`
- **Period**: `Agu – Sep 2026`
- **Role**: `Solo Creator & Lead Engineer`
- **Status**: `Deployed` *(Pilihan: Deployed | Active | Concluded)*
- **Image**: `/images/expeditions/kagu.png`
- **Repository URL**: `https://github.com/intxdv/Speech-to-Text-Workspace`
- **Live Demo / Link**: `https://github.com/intxdv/Speech-to-Text-Workspace`

---

## 2. Technical Stack / Arsenal Telemetry
*(Daftar teknologi yang digunakan)*
- TypeScript
- WXT
- Gemini API
- Whisper API
- Next.js
- BYOK

---

## 3. Executive Summaries

### Ringkasan Bahasa Indonesia (Card Summary):
Ekstensi browser speech-to-text modern berbasis Google Gemini & Whisper API dengan auto-input field aktif, multi-lingua cerdas, dan sinkronisasi clipboard instan.

### English Summary (Dossier Modal Narrative):
A modern, privacy-focused browser extension that transforms spoken ideas into formatted text directly inside any active web input field using Google Gemini and Whisper API with a Bring-Your-Own-Key model.

---

## 4. Dossier Classification
- **Project Nature**: `Self-initiated` *(Pilihan: Self-initiated | Class Assignment | Course Capstone Project | Work | Internship | Community Initiative)*
- **Is Group Project**: `false` *(true / false)*
- **Group Role**: `Solo Creator & Fullstack Extension Engineer`

---

## 5. Demonstrated Key Impact & Value Delivered
*(Poin-poin dampak arsitektural dan dampak sosial)*
1. **[Social & Accessibility Impact]** Empowered developers, writers, and individuals with typing fatigue or motor strain with a voice-first productivity workflow, removing barriers to digital expression.
2. **[Architectural Impact]** Engineered a zero-friction voice capture pipeline that injects transcribed text directly into active browser DOM input elements while preserving cursor position.
3. **[Privacy Impact]** Architected a Bring-Your-Own-Key (BYOK) privacy model that eliminates central data tracking and provides cost-free transcription via Gemini Flash.

---

## 6. Lessons Learned & Architectural Insights
*(Pelajaran & wawasan arsitektur yang didapat)*
1. Mastered modern WebExtension development using the WXT framework and navigating cross-browser content-script isolation constraints.
2. Explored client-side audio streaming, token caching, and resilient API fallback mechanisms between Whisper and Gemini.
