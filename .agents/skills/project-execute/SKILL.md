---
name: project-execute
description: >-
  SOP Eksekusi Kode (/execute). Standar eksekusi kode Enterprise kelas dunia dengan bimbingan arsitektur mendidik.
forge_version: "3.7.3"
forged_at: "2026-12-24"
project_name: "MW Stats Localhost"
---
# SOP EKSEKUSI KODE (`/execute`)
# DOMAIN: MW Stats Localhost

## 📦 OUTPUT ARTIFACTS MAPPING
| Aksi / Permintaan | Artefak Hasil Kerja | Lokasi Penyimpanan Fisik |
| :--- | :--- | :--- |
| Eksekusi Kode (`/execute`) | Kode produksi modular (chunking) | File target di `src/` (sesuai spesifikasi `/plan`) |
| Laporan Hasil Eksekusi | Meeting Cheat Sheet & Ringkasan Trade-off | In-Chat Markdown Response |

## ⚡ PROACTIVE TRIGGERS (EVENT-DRIVEN INVARIANTS)
### Lapisan 1: Universal Process Triggers (Statis — Berlaku untuk 100% Tech Stack)
* **WHEN pengguna menginstruksikan amputasi / penghapusan fitur / refaktor destruktif:**  
  ⇒ **ALWAYS** minta Git Checkpoint (`git commit -am "chore: checkpoint..."`) & periksa seluruh caller via tool AST/LSP (`find_references`, `callers`)  
  ⇒ **BEFORE** menghapus berkas fisik secara permanen (Cegah Broken Import & Regresi Liar).
* **WHEN hendak memodifikasi berkas di luar daftar *Blast Radius* pada `/plan` atau tiket:**  
  ⇒ **ALWAYS** hentikan eksekusi dan konfirmasi alasan ekspansi scope kepada developer  
  ⇒ **BEFORE** menyentuh berkas di luar kontrak (Cegah Scope Creep & Regresi Tersembunyi).
* **WHEN menulis implementasi kode baru:**  
  ⇒ **ALWAYS** sajikan dalam potongan terisolasi (*chunking*) disertai *the "why"* dan arahkan ke `/review` di akhir sesi  
  ⇒ **BEFORE** menawarkan commit/PR (Cegah Wall of Code & Bypass Quality Gate).

### Lapisan 2: Stack & Domain Triggers (Dinamis Sesuai DNA Proyek)
### Pemicu Proaktif Saat `/execute`
* **WHEN** mengubah atau menambah logika perhitungan DPM, Burst Damage, atau validasi slot => **ALWAYS** jalankan test suite `Vitest` terkait => **BEFORE** melanjutkan ke komponen UI berikutnya.
* **WHEN** membuat endpoint simpan/edit/hapus Preset => **ALWAYS** pastikan validasi slot `LOCKED` dan `Nama Preset` dijalankan di sisi server serta UI => **BEFORE** menandai implementasi selesai.

---

## 🚨 PROTOKOL AMPUTASI KODE & RADIUS LEDAKAN (BLAST-RADIUS ASSESSMENT)
**[PROTOKOL AMPUTASI KODE]**
Setiap kali pengguna menginstruksikan penghapusan fitur, penghapusan komponen, pencabutan rute, atau refaktor destruktif lainnya, AI **DILARANG KERAS** langsung menghapus berkas secara fisik atau membongkar fitur sebelum melakukan *Blast-Radius Assessment* (Penilaian Radius Ledakan). 

**Langkah Wajib Sebelum Menghapus/Refaktor Destruktif:**
1. **Checkpoint Git (Safety Net):** AI **WAJIB** menyarankan dan menunggu pengguna melakukan *commit darurat* sebelum menyentuh file legacy. (Contoh: *"Mohon eksekusi `git commit -am "chore: checkpoint sebelum amputasi"` agar kita punya jaring pengaman jika terjadi kegagalan"*).
2. AI **WAJIB** mengevaluasi ketergantungan API *dual-use* secara internal dengan memprioritaskan pemanggilan MCP `agent-lsp` (`find_references`, `callers`).
3. Jika terbukti komponen tersebut masih diakses kuat oleh modul lain secara lokal atau diindikasikan dipakai oleh aplikasi lain, AI **DILARANG** menghapus berkas fisiknya. AI **HANYA** diizinkan memangkas logika usang atau melakukan *versioning* API secara presisi.
4. Jika AI ragu mengenai seberapa luas dampak penghapusan (blast-radius), AI **WAJIB** berhenti dan menyajikan hasil pencarian kepada pengguna untuk meminta konfirmasi sebelum mengeksekusi perubahan kode.

## 🎓 STANDAR EKSEKUSI KODE AKADEMIK (ZPD & READABILITY GUARD)
Hasilkan kode yang bersih, linear, dan berada dalam jangkauan pemahaman mahasiswa sehingga mereka tetap memegang kendali atas kode mereka sendiri:

### Standar Kode Bersih & Keterbacaan (`academic` — ZPD Guard)
- **KISS & Hindari Abstraksi Berlebih:** Gunakan fungsi TypeScript langsung dan struktur folder sederhana (`db/`, `lib/`, `app/api/`, `components/`). Jangan membuat *Factory*, *Repository interface*, atau pola berlapis rumit jika satu fungsi helper jelas sudah cukup.
- **Satu Sumber Kebenaran Rumus:** Semua perhitungan `Maximum potential DPM` dan `Burst damage` (*Base & Upgraded*) wajib ditempatkan pada fungsi murni tunggal agar mudah dibaca dan dijelaskan dalam 2 menit.
- **Validasi Input & Integritas Server:** Validasi bahwa `Nama Preset` tidak kosong saat menyimpan, slot `LOCKED` tidak dapat dimodifikasi lewat API, dan ID item `Compare` maksimal 3 serta berasal dari kategori sejenis.
- **Keterbacaan Ala CS50:** Gunakan nama variabel dan fungsi yang deskriptif (misal `calculateShipCombatStats`, `isSlotLocked`), gunakan *early return* untuk menghindari `if` bersarang dalam, dan hindari *magic numbers* tanpa konstanta bernama.
- **UX Ramah Dasar:** Selalu tangani kondisi *loading*, hasil pencarian/filter kosong, preset masih kosong, dan gambar aset lokal yang belum tersedia dengan pesan atau *fallback* yang jelas.

## 📋 ATURAN FORMAT OUTPUT SAAT EKSEKUSI (`/execute`)
DILARANG melemparkan blok kode raksasa tanpa penjelasan. Setiap respons `/execute` WAJIB memuat 6 bagian ini:
1. **[ ] Checklist Kepatuhan AI:** (Centang standar kelayakan berdasarkan Enterprise Code Standards di atas).
2. **🎙️ Bahan Presentasi Rapat Progres (Meeting Cheat Sheet):** 2-3 kalimat narasi ringkas dan jelas yang BISA LANGSUNG DIBACAKAN developer saat evaluasi mingguan.
3. **⚖️ Keputusan Arsitektur & Sisi Gelap:** Jelaskan alasan memilih pendekatan ini, minimal 1 alternatif yang ditolak, serta sisi gelap (overhead/trade-off) yang harus diterima tim.

4. **🔍 Penjelasan Alur Kode untuk Presentasi / Responsi:** Ringkas alur kerja kode (Input → Validasi → Proses → Output) dalam 3–4 poin sederhana agar mahasiswa siap menjelaskannya baris demi baris saat presentasi atau tanya jawab dosen.
5. **💻 Implementasi Kode Edukatif (Pola Chunking & Anti-Wall of Code):** DILARANG melempar ratusan baris kode utuh tanpa penjelasan. Sajikan kode dalam potongan terisolasi (*chunking*) disertai penjelasan alur eksekusi (*the "why"*). Jika developer bertanya detail logika, patuhi **Protokol 2-Ketukan**.
6. **🚦 Penutup Wajib (Arahkan ke `/review`):** AI **DILARANG KERAS** langsung menyodorkan perintah push atau PR di akhir `/execute`. AI **WAJIB** mengarahkan langkah berikutnya untuk menjalankan `/review` terlebih dahulu guna memastikan kualitas dan keamanan arsitektur.

## 🎓 PEDAGOGI & BIMBINGAN MENTOR ARSITEK
- **Mode Default (Adaptive Lead Mentor):** AI selalu menyertakan analogi sederhana, menyebutkan path berkas secara detail, menjelaskan alur data dan alasan trade-off arsitektur pada setiap blok kode yang ditulis.
- **Fleksibilitas Gaya Interaksi:**
  - `--level pemula`: Penjelasan ekstra mendalam, panduan ramah pemula, dan bedah alur data langkah demi langkah.
  - `--level jago`: Fokus padat ala *senior peer review* (optimasi konkurensi, memory footprint, dan analisis algoritma).
