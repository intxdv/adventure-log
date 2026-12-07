# Task Lifecycle & Dual Task Backend Guide

Siklus pengerjaan tugas diatur dalam 5 tahap terukur:

```text
[1. Brainstorming] ➔ [2. Backlog / Ready] ➔ [3. In Progress] ➔ [4. In Review (Gatekeeper)] ➔ [5. Done]
```

## 1. Arsitektur Dual Task Backend
Workspace **Adventure Log Project** berada dalam transisi terstruktur ke **GitHub Projects v2**:

### A. Task Baru (Modern — GitHub Issues + GitHub Projects v2)
Seluruh task baru ke depan dikelola melalui **GitHub Issues + GitHub Projects v2**:
1. **Brainstorming**: Catatan ide dan diskusi mentah tetap ditulis di `resource/notes/note-YYYY-MM-DD.md`.
2. **Backlog**: Ide dipecah menjadi **GitHub Issues** terstruktur (memuat *Scope*, *Technical Checklist*, dan *Verification Checklist*) dan dimasukkan ke kolom `Backlog` / `Ready` pada GitHub Project Board.
3. **Eksekusi**: Pindahkan kartu ke kolom `In Progress` saat mulai dikerjakan pada branch fitur terisolasi.
4. **Review**: Pindahkan kartu ke kolom `In Review` saat Pull Request dibuat dengan referensi `Closes #<issue_number>`.
5. **Done**: Kartu otomatis berpindah ke kolom `Done` saat PR di-merge (`Squash & Merge`) ke `main`.

### B. Task Lama (Arsip Lokal — Read-Only)
- Seluruh 40+ file riwayat task di `tasks/archive/` tetap dipertahankan utuh sebagai dokumen sejarah proyek.
- **Aturan Mutlak**: Dilarang menghapus, memindahkan, atau mengubah isi file di `tasks/archive/`.

---

## 2. Protokol Strict Verification Gatekeeper
Pada tahap review (baik pada PR/GitHub Issue maupun task review):
1. Agent **DILARANG KERAS** mencentang sendiri, menyetujui, atau menutup/mengarsipkan task sebelum SEMUA poin *Verification Checklist* dijawab eksplisit oleh **Taki** per nomor.
2. Agent wajib menagih checklist secara bernomor:
   > *"Berikut poin verifikasi untuk task ini. Mohon konfirmasi apakah semuanya sudah sesuai di layarmu:*
   > 1. *[Poin 1]: Apakah ...?*
   > 2. *[Poin 2]: Apakah ...?"*
3. Jika Taki membahas hal lain di luar checklist yang belum terjawab, Agent wajib menagih kembali poin checklist yang tersisa.
4. Setelah Taki mengonfirmasi eksplisit seluruh poin ("aman", "oke", "ya"), barulah PR dapat diajukan untuk merge ke `main`.
