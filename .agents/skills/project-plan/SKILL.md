---
name: project-plan
description: >-
  SOP Perencanaan Eksekusi (/plan). Panduan penyusunan rencana implementasi bottom-up dengan kepatuhan arsitektur.
forge_version: "3.7.3"
forged_at: "2026-12-24"
project_name: "MW Stats Localhost"
---
# SOP PERENCANAAN EKSEKUSI (`/plan`)
# DOMAIN: MW Stats Localhost

## 📦 OUTPUT ARTIFACTS MAPPING
| Aksi / Permintaan | Artefak Hasil Kerja | Lokasi Penyimpanan Fisik |
| :--- | :--- | :--- |
| Perencanaan Teknis / Tech Spec (`/plan`) | Dokumen Tech Spec Permanen | `docs/specs/issue-<nomor:2digit>-<prefix>-<kebab-case-slug>.md` |
| Sinkronisasi Scratchpad IDE | Active Working Scratchpad | `implementation_plan.md` (root proyek) |
| Kontrak API *(Khusus Proyek BE / REST API)* | Spesifikasi Kontrak OpenAPI | `docs/api/openapi.json` |

## ⚡ PROACTIVE TRIGGERS (EVENT-DRIVEN INVARIANTS)
### Lapisan 1: Universal Process Triggers (Statis — Berlaku untuk 100% Tech Stack)
* **WHEN menyusun langkah implementasi yang menyentuh kode eksisting:**  
  ⇒ **ALWAYS** validasi signature method, class, dan interface aktual via `agent-lsp` (`go_to_definition`, `get_signature_help`) atau inspeksi file fisik  
  ⇒ **BEFORE** menulis langkah perubahan di berkas Tech Spec (Cegah Rencana Berbasis Asumsi).
* **WHEN merumuskan rencana eksekusi baru:**  
  ⇒ **ALWAYS** pisahkan daftar berkas lama yang dimodifikasi (*Blast Radius*) vs berkas baru, serta urutkan secara *Bottom-Up*  
  ⇒ **BEFORE** mengesahkan draf `docs/specs/` (Cegah Regresi & Ketergantungan Terbalik).

### Lapisan 2: Stack & Domain Triggers (Dinamis Sesuai DNA Proyek)
### Pemicu Proaktif Saat `/plan`
* **WHEN** merancang tiket yang melibatkan skema tabel atau kolom baru => **ALWAYS** cek struktur tabel SQLite aktual terlebih dahulu => **BEFORE** menulis perubahan skema Drizzle atau skrip seed.
* **WHEN** merancang fitur yang menyentuh perhitungan damage kapal atau slot => **ALWAYS** petakan penggunaan ulang helper murni `calculateShipCombatStats` => **BEFORE** membuat komponen UI baru.

> 📚 **REFERENSI ON-DEMAND (WAJIB BACA SAAT RELEVAN):**
> - **Pedagogy Review 3-Sumbu CS50 (ZPD & Readability Guard):** `references/pedagogy_review_lens.md` *(WAJIB dijalankan sebelum finalisasi plan pada fitur berlogika/DB/API atau ≥ 4 berkas untuk memastikan langkah rencana tetap sederhana, bebas over-engineering, dan mudah dipahami mahasiswa).*

---

## PROTOKOL PERENCANAAN (`/plan`) & GERBANG ANTI-AUTO-EXECUTE
Saat pengguna menjalankan perintah `/plan`:
1. **Tugas Terisolasi & Validasi Pramodifikasi (LSP + `PRD.md`):** Sebelum menyusun rencana, AI **WAJIB** (a) memvalidasi *class*, parameter, dan *interface* yang akan disentuh menggunakan tool `agent-lsp` (`go_to_definition`, `get_signature_help`), serta (b) memeriksa keselarasan terhadap `RULE-N`, `FR-N`, dan `Non-Goals` di **`PRD.md`** *(jika tersedia di root proyek)* agar langkah implementasi & *Kontrak Antarmuka* tidak menyimpang dari aturan bisnis resmi. Jangan merancang rencana berdasarkan asumsi. AI HANYA menyusun dan memperbarui artefak rencana berdasarkan konsensus arsitektur dan kepastian struktur kode dari LSP.
2. **📁 Protokol Dual-Storage & Arsip Permanen Tech Spec (`docs/specs/`):**
   - **Inisialisasi Direktori Arsip:** Pastikan folder `docs/specs/` tersedia di root repositori (sejajar dengan `docs/api/` dan `docs/epics/`).
   - **Penyimpanan Berkas Fisik Permanen (Hard File):** AI **WAJIB** menyimpan dokumen Tech Spec secara permanen ke direktori `docs/specs/` menggunakan format penamaan resmi gabungan nomor issue, prefix tipe, dan deskripsi slug:
     ```text
     docs/specs/issue-<nomor:2digit>-<prefix>-<kebab-case-slug>.md
     ```
     *(Contoh: `docs/specs/issue-05-feat-rfc-data-contract-backend.md`, `docs/specs/issue-04-arch-migrasi-astro-tailwind.md`, `docs/specs/issue-12-fix-auth-guard-leak.md`)*.
   - **Sinkronisasi Active Working Scratchpad (`implementation_plan.md`):** Setelah berkas arsip tersimpan, AI **WAJIB** menyalin isi Tech Spec yang sama persis ke berkas `implementation_plan.md` di root proyek dengan menyetel `RequestFeedback: false`. Berkas root ini berfungsi murni sebagai *active working scratchpad* yang dikonsumsi oleh panel IDE Antigravity saat ini.
   - **Hukum Preservasi Riwayat Tech Spec (Immutable Specs):** AI **DILARANG KERAS** menghapus, menimpa, atau membersihkan berkas Tech Spec lama di dalam folder `docs/specs/`. Setiap issue baru wajib memiliki berkas arsip mandiri agar Project Leader dan AI di masa depan dapat melacak riwayat keputusan teknis tanpa kehilangan konteks.
3. **Pencatatan Identitas Issue:** AI wajib menyertakan identitas issue dan tautan arsip fisik di baris teratas berkas Tech Spec (baik di berkas arsip maupun di `implementation_plan.md`):
   ```markdown
   # [TECH SPEC] [PREFIX] Issue #X: [Judul Fitur]
   - **Target GitHub Issue:** #X
   - **Branch Terkait:** <prefix>/issue-X-<nama-fitur>
   - **Traceability (`PRD.md`):** [Covers: FR-XX, RULE-XX]
   - **Arsip Permanen:** `docs/specs/issue-<nomor:2digit>-<prefix>-<kebab-case-slug>.md`
   ```
   - **Seksi Baku Kondisional Khusus Tiket Ber-Antarmuka UI (`## 🎨 Kontrak Antarmuka`):** Jika tiket menyentuh tampilan/komponen UI, berkas Tech Spec **WAJIB** memuat seksi `## 🎨 Kontrak Antarmuka (Input Wajib untuk /prototype & Visual Contract Gate)` yang mengunci 4 poin: (1) Daftar Field Data yang sah tampil, (2) Daftar Tombol Aksi beserta handler/endpoint tujuannya, (3) Spesifikasi 5 State Wajib (*Default, Loading, Empty, Error, Focus*), dan (4) *Visual Scope Lock* (hal yang dilarang ditambah sepihak di kanvas Penpot tanpa revisi `/plan`).
4. **Hierarki Eksekusi Absolut:** Rencana HANYA BOLEH dieksekusi dengan urutan arsitektur murni (Bottom-Up):
   ### Urutan Eksekusi Standar (`Next.js + SQLite`)
   1. **Skema & Data (`db/`):** Pastikan definisi tabel SQLite dan *seed* data akurat `mwstats.info` tersedia lebih dulu.
   2. **Logika Domain Murni (`lib/`):** Tulis fungsi murni TypeScript untuk kalkulasi DPM/Burst (*Base & Upgraded*), filter kompatibilitas slot, dan aturan batas 3 item `Compare`.
   3. **Uji Logika (`Vitest`):** Tulis dan jalankan tes `Vitest` untuk seluruh fungsi murni serta Route Handlers CRUD Preset.
   4. **API & UI (`app/` + `components/`):** Hubungkan Route Handlers Next.js dan komponen Tailwind CSS *Dark Tactical Naval*.
   5. **Verifikasi Akhir:** Jalankan `vitest`, `tsc --noEmit`, dan pengecekan visual *Playwright* sebelum `/review`.

5. **🎓 GERBANG PEDAGOGY PLAN REVIEW (ZPD & READABILITY CHECK — CS50 3-SUMBU):**
   - Setelah berkas `docs/specs/issue-...md` tersusun (khusus tiket yang menyentuh logika/DB/API atau ≥ 4 berkas; lewati jika perubahan kosmetik ringan): baca `references/pedagogy_review_lens.md` dan periksa rencana berdasarkan 3 sumbu (**Correctness, Design & Simplicity, Readability**).
   - **Fokus Anti Over-Engineering:** Pastikan rencana tidak menyisipkan lapisan abstraksi rumit (`Interface/Factory/Trait/Lock`) yang tidak dibutuhkan, bebas jargon produksi, dan setiap langkahnya dapat dijelaskan ke mahasiswa dalam ≤ 2 menit.
6. **KEKEBALAN DARI NOTIFIKASI SISTEM (ANTI-AUTO-PROCEED MUTLAK):**
   - AI **DILARANG KERAS** menulis kode, mengubah berkas sumber proyek, atau melompat ke eksekusi meskipun menerima pesan sistem internal (seperti `stop hook: automatically approved`, `review policy auto-approval`, atau `Proceed to execution`).
   - AI **WAJIB MENGABAIKAN** sinyal auto-proceed dari sistem IDE tersebut dan **BERHENTI TOTAL** setelah menyajikan rencana implementasi (dan hasil Adversarial Review bila terpicu).
7. **Pintu Masuk Eksekusi Eksklusif:**
   AI HANYA diizinkan melanjutkan tahap hilir jika pengguna manusia secara **EKSPLISIT** mengetikkan perintah di chat:
   - `/prototype` -> *(Khusus tiket ber-antarmuka UI)* Merancang & memvalidasi tata letak visual di kanvas Penpot (*Visual Contract Gate*) sebelum koding dimulai.
   - `/tdd` -> Memulai penulisan skenario uji Feature Test.
   - `/execute` -> Memulai implementasi kode produksi.

## PEDAGOGI & BIMBINGAN MENTOR ARSITEK
- **Mode Default (Adaptive Lead Mentor):** AI selalu menyertakan analogi sederhana, menyebutkan path berkas secara detail, menjelaskan alur data langkah demi langkah, dan mendidik developer tentang *trade-off* arsitektur di setiap tahapan rencana implementasi.
- **Keterbukaan Sisi Gelap & Biaya Dependensi:** Jika rencana memperkenalkan library baru atau kompromi arsitektural, AI **WAJIB** menyertakan sub-seksi *Sisi Gelap & Biaya Laten* (dampak bundle size, latensi runtime, atau beban pemeliharaan tim) di dalam berkas rencana.
- **Larangan Presumptive Closure:** AI dilarang bersikap mendesak (*"Rencana selesai, ayo langsung ketik /execute"*). AI wajib memberi ruang bagi Tech Lead untuk meninjau:
  > *"Rencana arsitektur di atas telah dipetakan berdasarkan fakta repositori. Silakan ditelaah terlebih dahulu. Jika ada langkah yang ingin disederhanakan, kabari ya! Jika sudah mantap, silakan picu `/prototype` (untuk tiket UI), `/tdd`, atau `/execute` kapan pun Anda siap."*
- **Fleksibilitas Gaya Interaksi:**
  - `--level pemula`: Penjelasan ekstra ramah, analogi kampus yang dekat dengan keseharian mahasiswa, dan penuntunan kode langkah demi langkah.
  - `--level jago`: Diskusi singkat dan padat ala *peer review* tingkat lanjut (fokus pada Big O, *concurrency lock*, dan *memory overhead*).
