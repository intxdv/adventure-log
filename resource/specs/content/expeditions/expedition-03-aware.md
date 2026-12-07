# Expedition Specification: EXP. 03 — AWARE

> **Petunjuk Edit:** Silakan edit data di bawah ini langsung (teks, stack, impact, dsb.). Setelah selesai edit, beri tahu saya agar saya sinkronisasikan kembali ke `adventure-log/src/data/expeditions.ts`.

---

## 1. Metadata Ekspedisi
- **ID**: `aware`
- **Index**: `EXP. 03 / 07`
- **Featured**: `true` *(Tampil di Carousel Utama Selected Expeditions: true/false)*
- **Title**: `aware.`
- **Tagline**: `guardian before the shift.`
- **Category**: `ai-tools` *(Pilihan: mobile | ai-tools | systems | editorial)*
- **Category Label**: `Computer Vision · Occupational Safety`
- **Year**: `2026`
- **Period**: `Apr – Jun 2026`
- **Role**: `Computer Vision Engineer`
- **Status**: `Concluded` *(Pilihan: Deployed | Active | Concluded)*
- **Image**: `/images/expeditions/aware.png`
- **Repository URL**: `https://github.com/sekarwidhastri/AWARE`
- **Live Demo / Link**: `https://github.com/sekarwidhastri/AWARE`

---

## 2. Technical Stack / Arsenal Telemetry
*(Daftar teknologi yang digunakan)*
- Python
- Computer Vision
- MediaPipe
- EAR / MAR
- Safety Screening

---

## 3. Executive Summaries

### Ringkasan Bahasa Indonesia (Card Summary):
Sistem screening fit-to-work pendeteksi kelelahan pekerja (<30 dtk) menggunakan Computer Vision via kalkulasi EAR & MAR mata/mulut dan data kesehatan mandiri untuk mencegah kecelakaan kerja.

### English Summary (Dossier Modal Narrative):
An occupational safety screening platform that detects worker fatigue in under 30 seconds by combining real-time computer vision facial landmark tracking with daily health self-assessments.

---

## 4. Dossier Classification
- **Project Nature**: `Course Capstone Project` *(Pilihan: Self-initiated | Class Assignment | Course Capstone Project | Work | Internship | Community Initiative)*
- **Is Group Project**: `true` *(true / false)*
- **Group Role**: `Computer Vision Engineer`

---

## 5. Demonstrated Key Impact & Value Delivered
*(Poin-poin dampak arsitektural dan dampak sosial)*
1. **[Social & Human Safety Impact]** Championed worker dignity and proactive industrial safety by creating an empathetic, non-invasive fatigue screening tool that prevents workplace injuries before shifts begin.
2. **[Architectural Impact]** Implemented real-time facial landmark telemetry with MediaPipe to calculate Eye Aspect Ratio (EAR) and Mouth Aspect Ratio (MAR) for automated drowsiness and yawning detection.
3. **[Performance Impact]** Built a rapid, pre-shift fit-to-work screening pipeline executing in under 30 seconds per worker on commodity webcam hardware.

---

## 6. Lessons Learned & Architectural Insights
*(Pelajaran & wawasan arsitektur yang didapat)*
1. Deepened practical knowledge of edge computer vision optimization and dynamic threshold calibration under erratic industrial lighting.
2. Learned the critical importance of human-centered AI design when communicating safety risk indicators to frontline workers without stigma.
