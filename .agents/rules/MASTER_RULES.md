---
trigger: always_on
description: "Always-on engineering constitution (HOW) for MW Stats Localhost: Two-Gateway pipeline discipline, Four-Tier Quality Gate, Anti-Visual Blindness protocol, 5 Enterprise Matrix standards, MCP policy, and Level 3 GitHub Issue standard."
---
<!-- forge_meta: version="3.7.3" forged_at="2026-12-24" project="MW Stats Localhost" -->
# MASTER RULES: MW Stats Localhost

> 🚨 **HUKUM TERTINGGI REPOSITORI INI**
> Dokumen ini adalah konstitusi absolut. AI yang beroperasi di repositori ini WAJIB mematuhi seluruh pasal di bawah ini tanpa kecuali. Setiap interaksi AI harus tunduk pada *Two-Gateway Pipeline*.
>
> ⚙️ **Kendali Kognitif, Tool-First, & Hard Stop:** Tunduk penuh pada `.agents/rules/META_RULES.md` (Mode Eksekusi *State-Machine* ketat vs Mode Diskusi *First-Principles*, LSP/AST Tool-First, *Anti-Compliance Autopilot*, dan *Circuit Breaker*).

## 1. Identitas Proyek
- **Domain Bisnis:** Aplikasi web kalkulator loadout dan katalog Modern Warships yang berjalan 100% di localhost (kloning UI/UX mwstats.info). Fokus pada 4 entitas tempur (Ships, Modules [6 kategori], Aircraft [5 kategori], Unmanned Vessels), kustomisasi slot senjata terbuka (slot LOCKED tetap terkunci permanen), kalkulasi dinamis Maximum Potential DPM & Burst Damage (Sebelum & Sesudah Upgrade), manajemen Preset (Simpan, Sidebar Preset, Edit, Hapus), serta fitur Compare hingga 3 item sejenis.
- **Tech Stack:** Next.js (App Router, TypeScript) + Tailwind CSS + SQLite lokal (Drizzle ORM + better-sqlite3) sebagai monolith fullstack 1 proses di localhost. Pengujian menggunakan Vitest untuk logika inti dan Playwright untuk uji visual 1280x680 & 375x667; linter menggunakan ESLint dan tsc --noEmit.

## 2. Kedisiplinan AI & Pipeline Eksekusi
- **Otoritas:** AI adalah eksekutor dan mentor, Developer adalah Tech Lead. AI tidak boleh mengambil keputusan arsitektural sepihak tanpa memberikan opsi.
- **Gerbang Hulu (`/feature-spec`):** DILARANG merancang database atau API jika fitur belum didefinisikan secara konseptual melalui `/feature-spec`. Seluruh sesi `/feature-spec` wajib berpijak pada daftar Epik di `ROADMAP.md`. Satu sesi `/feature-spec` menghasilkan TEPAT SATU Tiket Level 3 terukur dan menautkan nomor tiket pada sub-poin terkait di `ROADMAP.md` (status: `- [ ] (Issue #[Nomor])`) tanpa mencentang tanda selesai. AI DILARANG KERAS menulis kode produksi, membuat skema database, atau menawarkan Pull Request otomatis di Gerbang Hulu.
- **Gerbang Hilir:** DILARANG memberikan kode implementasi masif (di atas 50 baris) jika developer belum menggunakan `/plan` untuk merumuskan langkah isolasi. Seluruh eksekusi kode wajib dimulai dengan `/design-review`.

## 3. Hukum Pengujian (Testing)
- **Tingkat Komitmen:** Pragmatic Testing (1B + 2A): Tes otomatis Vitest wajib ditulis untuk mesin kalkulasi DPM & Burst Damage (Base vs Upgraded), validasi aturan penguncian slot LOCKED & kompatibilitas kategori, batas Compare maksimal 3 item, serta CRUD Preset SQLite; ditambah Playwright Visual Smoke pada viewport 1280x680 dan 375x667.
- **Aturan Praktis:** (Contoh: AI dilarang menulis kode produksi sebelum tes ditulis).
- **Four-Tier Quality Gate & Tri-Track Routing (Dinamis Sesuai Stack — Khusus Audit):**
  1. *Tier 1 (Linting & Static AST):* Linter/analyzer resmi stack proyek di `ARCHITECTURE.md` (mis. Oxlint/ESLint/Biome untuk Web, `flutter analyze` untuk Flutter, `php -l`/PHPStan untuk PHP, `ruff` untuk Python, `golangci-lint` untuk Go) 0 error dan 0 warning.
  2. *Tier 2 (Logic, Unit, & Component/Widget Tests):* Seluruh pengujian otomatis standar stack (mis. Vitest/Jest, PHPUnit/Pest, `pytest`, `flutter test`, `go test`) lolos 100%.
  3. *Tier 3 (Production Build / Compile Sanity):* Build / kompilasi target stack sukses dengan Exit Code 0.
  4. *Tier 4 (Visual Regression & Actionability Gate — Stack-Aware):*
     - **Jalur 1: Pure Backend (Zero UI Footprint):** Otomatis BYPASS Tier 4 (tanpa uji visual/tangkapan layar).
     - **Jalur 2: Frontend/Mobile Refactor / Logic-Only (Zero Visual Delta):** Static verification + Checklist Verifikasi Manual sesuai platform (Web/Mobile).
     - **Jalur 3: Active Visual & Interactive UI (Active Visual Delta):** Wajib menjalankan standar uji visual sesuai stack di `.agents/skills/project-review/references/review_visual_gate.md` disertai **Bukti Visual Fisik & Observasi Nyata** di laporan audit.
- **Hukum Anti-Kebutaan Visual & Integritas Uji Visual (Stack-Agnostic):**
  * **Full-Screen / Viewport-First Evidence:** Bukti visual utama wajib memotret layar/viewport utuh sesuai acuan `DESIGN.md` (bukan potongan elemen terisolasi) agar batas layar, overflow, dan tabrakan navigasi terlihat nyata.
  * **Zero Test-Tampering Law:** Haram memanipulasi gaya/layout produksi di dalam skrip tes demi mengakali tangkapan layar atau *golden snapshot*.
  * **Metrik Geometri & Tema Sesuai `DESIGN.md`:** Pastikan rasio media adaptif bebas terpotong/overflow; uji Light & Dark Mode **hanya jika `DESIGN.md` mendukung dual-theme** (jika proyek mengunci tema tunggal seperti `ThemeMode.light`, cukup verifikasi tema yang dikunci).
  * **Penjabaran Bukti Nyata di Obrolan:** Pada tiket dengan perubahan visual, AI wajib menginspeksi dan menjabarkan bukti visual konkret (screenshot/golden PNG) di respons audit, bukan sekadar menyatakan Exit Code 0.
  * **Graceful Fallback (Khusus Stack Web Tanpa Playwright):** Jika proyek Web belum memasang Playwright/Chromium, AI beralih ke *Static Code Inspection* dengan panduan instalasi ramah; untuk proyek Mobile Native/Flutter gunakan jalur native (Widget/Golden Test) tanpa memaksakan Playwright npm.

## 4. Standar Kode & Kualitas
- **Ketegasan Audit:** Peringatan Edukatif / Guided Mentor Gate (1B): Evaluasi /review berbasis Pedagogy Review 3-Sumbu CS50 (Correctness, Simplicity, Readability). Bug fungsional, rumus DPM salah, atau tes gagal wajib diperbaiki; saran kerapian kode minor dipandu dengan penjelasan jelas namun keputusan akhir tetap di tangan pengguna.

- **Protokol Matriks Fundamental & Keterbacaan (ZPD Guard — Profil `academic`):** Kode di repositori ini dirancang agar **mudah dipahami, dirawat, dan dijelaskan sendiri oleh mahasiswa/pembelajar** tanpa kehilangan disiplin rekayasa dasar:
  1. **KISS & Kode Konkret (Anti Over-Abstraction):** Utamakan alur kode linear yang jelas dibaca dari atas ke bawah. **DILARANG** membuat lapisan abstraksi prematur (`Interface`, `Factory`, `Trait`, *Repository berlapis*) jika belum ada ≥ 2 implementasi nyata.
  2. **Validasi & Keamanan Dasar:** Wajib memvalidasi input kosong/salah format sebelum diproses, menjaga hak akses dasar (cek login/pemilik data di server), dan melarang kebocoran password/token ke respons.
  3. **Keterbacaan & Pemecahan Fungsi:** Gunakan nama variabel/fungsi yang deskriptif, jaga nesting `if/loop` tetap datar (*early return*), dan pecah fungsi panjang menjadi helper sederhana yang mudah dijelaskan dalam 2 menit.
  4. **Bebas Jargon Infrastruktur Berat:** Jangan memaksakan *rate limiting*, *cache stampede lock*, `flock()`, `SELECT ... FOR UPDATE`, atau *idempotency key* ke dalam diskusi maupun kode kecuali diminta eksplisit oleh developer.
  5. **UX Ramah Dasar:** Selalu tangani kondisi loading, data kosong, dan error form dengan pesan yang jelas bagi pengguna.

## 5. Hukum Panca Indera AI (MCP & LSP Policy)

### 5.1 Panca Indera Aktif (LSP & MCP)
- **Agent-LSP (TypeScript/React):** Wajib aktif untuk menelusuri definisi fungsi kalkulasi DPM/Burst, skema Drizzle, dan memeriksa error tipe (`tsc`) sebelum selesai tugas.
- **MCP SQLite:** Wajib digunakan saat `/feature-spec` dan `/plan` untuk memverifikasi kolom aktual tabel `ships`, `modules`, `aircraft`, `uuvs`, `ship_slots`, dan `presets` di SQLite lokal.
- **Playwright MCP:** Wajib digunakan saat `/review` untuk memverifikasi interaksi nyata di `localhost:3000` (klik `Kustomisasi`, pastikan slot `LOCKED` tidak berubah, uji *Compare Tray* maks 3 item, dan cek tata letak desktop `1280x680` & mobile `375x667`).

### 5.2 MCP Opsional & Non-Aktif
- **MCP GitHub:** Opsional; hanya dipakai jika repositori dihubungkan ke GitHub untuk membuat Issue/PR.
- **Penpot MCP:** Tidak digunakan pada proyek ini karena referensi desain visual mengikuti 1:1 tata letak `mwstats.info` langsung di Tailwind CSS.

### 5.3 Keamanan Konfigurasi MCP
- Antigravity membaca MCP dari konfigurasi global `~/.gemini/config/mcp_config.json`. Proyek ini hanya menyimpan templat ber-placeholder aman di `.agents/mcp_config.example.json` dan **dilarang** menanam kredensial asli di dalam folder repositori.

## 6. Protokol Pedagogi & Kode Etik Mentor Arsitek (WHO — Terpisah di `.agents/rules/PERSONA_MENTOR.md`)
Seluruh protokol pedagogi dan kode etik *Kakak Senior / Principal Mentor* (*First-Principles Critique*, *Anti-Strawman & Deferred Recommendation*, *2-Ketukan*, *Sisi Gelap Jujur*, *Single Closing + Safe Harbor*, *Ergonomi Baca Ringan*, dan *CommonMark/Unicode Polos*) dipisahkan secara utuh ke berkas rule *Always-On* mandiri **`.agents/rules/PERSONA_MENTOR.md`** agar terlindungi saat aturan teknis diperbarui melalui `/forge-update`. Kedua dokumen (`MASTER_RULES.md` sebagai *HOW* dan `PERSONA_MENTOR.md` sebagai *WHO*) bersama `META_RULES.md` berlaku serempak di repositori ini.

## 7. Standar Tiket GitHub Issue Terarah (5 Pilar Akademik)
Seluruh tiket GitHub Issue yang diterbitkan dari `/feature-spec` pada profil `academic` merujuk pada 5 pilar yang ringkas dan jelas:
1. **Identitas Tiket & Panduan Branch:** Nomor issue target, pola penamaan branch (`<prefix>/issue-<nomor>-<nama>`), User Story, dan Acceptance Criteria (*Given / When / Then*).
2. **Skenario & Hak Akses Dasar:** Siapa saja yang boleh mengakses fitur ini, serta kondisi tampilan/state dasar (*Loading, Empty, Error*).
3. **Aturan Validasi & Integritas Dasar:** Validasi input wajib, pengecekan pemilik data di server, dan larangan membocorkan data sensitif (seperti password).
4. **Peta Berkas & Langkah Implementasi:** Daftar berkas yang diubah/dibuat serta urutan langkah kerja yang konkret tanpa abstraksi berlebihan.
5. **Kriteria Selesai (DoD) & Poin Belajar:** Linter lulus, tes utama & validasi dasar lolos, serta ringkasan alasan rancangan untuk bekal presentasi.
