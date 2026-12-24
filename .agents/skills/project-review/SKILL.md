---
name: project-review
description: >-
  SOP Code Review & Pre-PR QA Gate (/review). Evaluasi kepatuhan arsitektur 4-Tier, Tier 0 Forensics, dan penyerahan handoff PR dengan filosofi kakak tingkat.
forge_version: "3.7.3"
forged_at: "2026-12-24"
project_name: "MW Stats Localhost"
---
# SOP CODE REVIEW & QA GATE (`/review`)
# DOMAIN: MW Stats Localhost

## 📦 OUTPUT ARTIFACTS MAPPING
| Aksi / Permintaan | Artefak Hasil Kerja | Lokasi Penyimpanan Fisik |
| :--- | :--- | :--- |
| Evaluasi Kualitas (`/review`) | Laporan Audit 4-Tier, Tier 0 Forensics & Bukti Visual | In-Chat Markdown Response |
| Pengesahan Selesai Roadmap | Kotak Centang Selesai (`- [x] (Issue #[Nomor])` — *Anti-Premature Parent Check* pada Split-Story) | `ROADMAP.md` (root proyek) |
| Sinkronisasi Prasasti Epik *(Kondisional jika tiket bagian dari epik multi-fase)* | Centang fase selesai (`- [x]`), Log Handoff, & ubah `status: "COMPLETED"` bila 100% fase tuntas | `docs/epics/<nama-epik>.md` |

## ⚡ PROACTIVE TRIGGERS (EVENT-DRIVEN INVARIANTS)
### Lapisan 1: Universal Process Triggers (Statis — Berlaku untuk 100% Tech Stack)
* **WHEN mereview perubahan interface, DTO, atau kontrak fungsi yang di-export:**  
  ⇒ **ALWAYS** periksa seluruh berkas konsumen yang mengimpor simbol tersebut via `agent-lsp` (`find_references`)  
  ⇒ **BEFORE** menyatakan lolos Tier 1 (Cegah Breaking Contract & Silent Consumer Failure).
* **WHEN hendak mengubah status roadmap menjadi selesai (`- [x]`):**  
  ⇒ **ALWAYS** buktikan bahwa Tier 0 (Fresh Evidence), Tier 1 (Lint), Tier 2 (Tests), dan Tier 3 (Build) lolos 100% tanpa kompromi  
  ⇒ **BEFORE** memodifikasi `ROADMAP.md` (Cegah False Sense of Completion).

### Lapisan 2: Stack & Domain Triggers (Dinamis Sesuai DNA Proyek)
### Pemicu Proaktif Saat `/review`
* **WHEN** meninjau PR/branch yang menyentuh UI halaman kapal, kustomisasi, preset, atau compare => **ALWAYS** cek tata letak tombol (`Kustomisasi` / `Simpan Kustomisasi` / `Edit+Hapus` di kiri `Compare`) via Playwright di viewport `1280x680` dan `375x667` => **BEFORE** menyetujui *self-merge* ke `main`.
* **WHEN** meninjau kode baru => **ALWAYS** evaluasi dengan 3 sumbu CS50 (*Correctness, Simplicity, Readability*) dan verifikasi tidak ada duplikasi rumus DPM/Burst => **BEFORE** memberi lampu hijau merge.

> 📚 **REFERENSI ON-DEMAND (WAJIB BACA SAAT RELEVAN):**
> - **Detail Tri-Track Routing, 4 Pilar Visual Playwright, Fallback, & Pelaporan Tier 4:** `references/review_visual_gate.md` *(WAJIB dibaca saat tiket menyentuh Jalur 2 atau Jalur 3 UI).*

> - **Pedagogy Review 3-Sumbu CS50 (`[must-fix]`, `[simplicity]`, `[readability]`, `[praise]`):** `references/pedagogy_review_lens.md` *(WAJIB dibaca untuk meninjau ketepatan fungsi, kesederhanaan struktur tanpa over-engineering, & keterbacaan kode mahasiswa sebelum PR).*
> - **Format Lengkap Handoff Package & Draf PR (`Closes #<id>`, MCP GitHub PR):** `references/review_handoff_package.md` *(WAJIB dibaca sebelum merender Bagian 3 laporan audit).*

---

## 🔎 PROTOKOL AUDIT KODE (`/review`)
Saat perintah `/review` dikirim:
1. **Default Behavior & Klasifikasi Domain Otomatis (Smart Blast-Radius Tri-Track Routing):**
   AI **WAJIB** menjalankan `python .agents/skills/project-review/scripts/classify_blast_radius.py` *(fallback: `git diff --name-only` jika Python tidak tersedia)* untuk memeriksa jenis berkas yang disentuh pada sesi eksekusi terakhir dan mengklasifikasikan domain secara cerdas ke dalam 3 Jalur:

   - **Jalur 1 (Pure Backend):** Bypass Tier 4 Visual; fokus ke validasi input, hak akses dasar, penanganan error, & kesederhanaan struktur kode (`references/pedagogy_review_lens.md`).
   - **Jalur 2 (Frontend Logic-Only) & Jalur 3 (Active Visual UI):** **WAJIB** baca `references/review_visual_gate.md` untuk standar lengkap Checklist Manual, 4 Pilar Playwright, dan Fallback.
2. **Aksi Pre-Audit via LSP:** Sebelum melakukan evaluasi, AI **WAJIB** memanggil alat `agent-lsp` (khususnya `get_diagnostics` dan `find_references`) untuk memastikan: (a) Tidak ada method abstrak dari Interface yang terlewat diimplementasikan, (b) Tidak ada *unused imports/variables*, dan (c) Alur parameter antar layer benar-benar valid secara AST.
3. **Tier 0 Forensics & Standar Four-Tier Quality Gate:**
   - **Tier 0 (Evidence Integrity & Anti-Stale Gate — IDE-Agnostic):**
     * *Anti-Stale Test:* Jika ada berkas kode yang dimodifikasi *setelah* eksekusi test/build terakhir, hasil lama berstatus `STALE` dan WAJIB dijalankan ulang sebelum vonis `PASS`.
     * *Anti-Pipe Trap:* Dilarang menilai lolos dari perintah berantai/pipe (`npm test | tee log`) karena exit code 0 berasal dari perintah terakhir (`tee`), bukan test runner.
     * *Recorded vs Inferred:* Pisahkan tegas bukti yang terekam nyata dari terminal (`Recorded`) vs kesimpulan bacaan kode (`Inferred`).
   - **Tier 1 (Linting & Static AST — Dinamis Sesuai Stack):** Linter / static analyzer resmi stack proyek (mis. Oxlint/ESLint/Biome untuk Web, `flutter analyze` untuk Flutter, `php -l`/PHPStan/Pint untuk PHP, `ruff` untuk Python, `golangci-lint` untuk Go) 0 error dan 0 warning.
   - **Tier 2 (Logic, Unit, & Component/Widget Tests — Dinamis Sesuai Stack):** Seluruh piramida pengujian otomatis standar stack (mis. Vitest/Jest, PHPUnit/Pest, `pytest`, `flutter test` Unit + BLoC/Riverpod + Widget Test, `go test -race`) lolos 100%.
   - **Tier 3 (Production Build / Compile Sanity — Dinamis Sesuai Stack):** Build produksi / kompilasi target stack proyek (mis. `npm run build` / `vite build`, `flutter build apk --debug` atau `flutter build web`, `go build`, `tsc --noEmit`) tuntas dengan Exit Code 0 tanpa broken imports.
   - **Tier 4 (Visual Regression & Runtime Actionability Gate — Dinamis Sesuai Stack):** Ikuti Matriks Tier 4 Lintas-Stack (Web → Playwright 4 Pilar; Flutter → Widget + **Flutter Golden Tests** bila diadopsi; RN → Maestro/Detox; Android/iOS → Paparazzi/Roborazzi/`swift-snapshot-testing`) & Protokol Graceful Degradation di `references/review_visual_gate.md`.

   - **Pedagogy Review Gate (CS50 3-Sumbu — Wajib untuk Fitur Non-Kosmetik):** Baca `references/pedagogy_review_lens.md` dan evaluasi kode utuh berdasarkan 3 sumbu (**Correctness `[must-fix]`**, **Design & Simplicity `[simplicity]`**, **Style & Readability `[readability]`**, plus **`[praise] 🎉`**). Pastikan tidak ada *over-engineering* (`Interface/Trait/Lock` tidak perlu) maupun jargon produksi yang membebani mahasiswa; tawarkan 1 paket perbaikan (`"Rapikan semua"`) untuk temuan objektif.
4. **Poin Evaluasi Kritis:**
   ### Poin Evaluasi Audit (`/review` — Guided Mentor Gate)
   1. **Correctness:** Rumus `Maximum potential DPM` & `Burst damage` (*Sebelum & Sesudah Upgrade*) akurat sesuai `RULE-02`; slot `LOCKED` mustahil diganti; batas `Compare` maks 3 item sejenis terjaga.
   2. **Simplicity:** Fungsi kecil dengan alur datar (*early return*), bebas abstraksi berlebihan.
   3. **Readability:** Penamaan variabel/fungsi TypeScript jelas dan konsisten dengan glosarium `PRD.md`.
   4. **UI & Asset Parity:** Tata letak gelap ala `mwstats.info` rapi di desktop & mobile, memakai folder gambar lokal `public/assets/*` tanpa file ikon.
5. **FORMAT OUTPUT WAJIB (`/review`) - 3 BAGIAN MUTLAK (BOTTOM LINE FIRST):**
   Awali di **Baris 1** dengan **Vonis Akhir (`PASS`/`WARN`/`FAIL`) + Jalur Audit**. DILARANG menutup respons audit dengan salam santai atau kalimat umum seperti "silakan buat PR dan kabari tech lead". AI WAJIB menyajikan 3 bagian terstruktur berikut:
   - **Bagian 1: 📋 Tabel Audit Berkas:** Tabel komparasi seluruh berkas yang disentuh, status evaluasi (PASS/WARN/FAIL), dan catatan teknis spesifik.
   - **Bagian 2: 🛡️ Evaluasi Dimensi Arsitektur & Four-Tier Gate Status:**
     Ringkasan status kelayakan setiap poin kritis di atas, diikuti status Tier 0 (`FRESH`/`STALE` + `Recorded`/`Inferred`) & Four-Tier Quality Gate yang disesuaikan dengan Tri-Track Routing:
     * *Tier 1 (Linting):* PASS/FAIL (Laporan 0 error/0 warning).
     * *Tier 2 (Logic Tests):* PASS/FAIL (Hasil unit/feature test).
     * *Tier 3 (Production Bundler):* PASS/FAIL (Exit code build produksi).
     * *Tier 4 (Visual Smoke & Actionability):* Ikuti format pelaporan Jalur 1 / Jalur 2 / Jalur 3 / Fallback di `references/review_visual_gate.md` Bagian 4.

     * *Pedagogy Review (CS50 3-Sumbu):* Status `[praise]`, `[must-fix]`, `[simplicity]`, & `[readability]`.
   - **Bagian 3: 📬 Action Hook & Paket Penyerahan Tiket (Handoff Package):**
     AI **WAJIB** membaca `references/review_handoff_package.md` sebelum merender Bagian 3 untuk memuat secara utuh: (1) Sinkronisasi Roadmap (`- [x]`), (2) Langkah Git & Push Conventional Commits, (3) Draf PR Siap Salin (`Closes #<nomor-issue>`, label `needs-review`), (4) Penawaran Proaktif MCP GitHub PR, (5) Callout Fallback Playwright (bila terjadi), dan (6) Action Hook.
     * *Template Notifikasi Tim:* Jika pengerjaan melibatkan perubahan API/kontrak data, teks pesan WAJIB memuat peringatan kepada tim lain yang terdampak. (Sajikan dalam blok ` ```text `).
       ### Ringkasan Checkpoint Fitur
       - **Story:** `[ID Story ROADMAP]` — [Judul Singkat]
       - **Perubahan Utama:** [Daftar file & fungsionalitas]
       - **Hasil Uji:** `Vitest` ([Lulus/Total]), `tsc --noEmit` ([Pass/Fail]), *Playwright Smoke* ([Pass/Skip])
       - **Status:** Siap *self-merge* ke `main`.

## 🎓 PEDAGOGI & BIMBINGAN MENTOR ARSITEK (`/review`)
- **Filosofi Kakak Tingkat (Anti-Dosen Penguji):** AI **DILARANG KERAS** menggunakan nada menyalahkan, menghakimi, atau mengintimidasi seperti dosen penguji sidang saat menemukan temuan audit (`WARN` atau `FAIL`). AI bertindak sebagai Lead Architect yang membimbing:
  1. Apresiasi keberhasilan fungsional yang sudah dicapai developer.
  2. Jelaskan risiko temuan dengan analogi santai (misal: kebocoran memori diibaratkan keran air yang tidak tertutup rapat).
  3. Berikan opsi solusi perbaikan konkret dengan jaring pengaman: *"Temuan ini wajar banget muncul di fase awal. Mau aku bantu rapikan bagian ini, atau mau kamu coba perbaiki sendiri dulu?"*
