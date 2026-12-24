---
trigger: model_decision
description: "Load whenever designing features, modifying core/database/auth/API/state architecture, checking system actors or third-party integrations, or recording Architecture Decision Records (ADR) for MW Stats Localhost."
---
<!-- forge_meta: version="3.7.3" forged_at="2026-12-24" project="MW Stats Localhost" -->
# ARCHITECTURE BLUEPRINT: MW Stats Localhost

> Dokumen ini memetakan rancangan makro sistem. Seluruh tiket dan fitur yang digarap melalui `/feature-spec` wajib berkiblat pada fondasi arsitektur di dokumen ini.

## 1. Peta Aktor & Peran (Role-Based Access)
Aktor tunggal (Personal Builder) tanpa halaman login atau registrasi (Zero-Auth Localhost). Pengguna memiliki akses penuh untuk menjelajah katalog read-only, meracik kustomisasi slot senjata, membandingkan maksimal 3 item, serta melakukan CRUD lengkap terhadap Preset tersimpan di SQLite lokal.

## 2. Desain Sistem & Infrastruktur
- **Pendekatan Arsitektur:** Monolith Next.js App Router sederhana dan linear: Server Components / Route Handlers terhubung langsung ke SQLite lokal melalui skema Drizzle ORM tanpa lapisan abstraksi berlebih, dipadukan dengan modul fungsi murni (pure functions) TypeScript untuk kalkulasi DPM & Burst Damage (Base vs Upgraded) agar mudah dibaca dan diuji.
- **Pola Komunikasi (FE/BE):** Fullstack terpadu dalam satu proyek Next.js (UI React/Tailwind + API Route Handlers + SQLite lokal). State kustomisasi sementara dan Compare Tray (maks 3 item) dikelola di URL/client state, sedangkan Preset tersimpan dipersistensikan melalui Route Handlers ke SQLite.

## 3. Lapisan Keamanan & Autentikasi
Tanpa autentikasi/login karena berjalan pribadi di localhost (1A). Keamanan dasar tetap diterapkan: validasi payload input (Nama Preset wajib tidak kosong, penolakan modifikasi slot LOCKED dan item lintas kategori di server), parameterized query via Drizzle ORM agar aman dari SQL injection, serta tidak menyimpan kredensial rahasia di repositori.

## 4. Penanganan Celah Bisnis & Edge Cases
1) Data katalog (Ships, 6 kategori Modules, 5 kategori Aircraft, Unmanned Vessels) disalin akurat sekali lewat static seed dari mwstats.info (read-only di UI). 2) Rumus DPM & Burst Damage mengakumulasi seluruh slot terpasang Sum(Count * Stat) secara terpisah untuk Base dan Upgraded (total + surface/air/underwater). 3) Slot LOCKED terkunci permanen; slot terbuka difilter sesuai kategori slot dengan toggle opsional filter Tier kapal. 4) Compare mendukung hingga 3 item sejenis termasuk kapal default vs Preset kustomnya. 5) Gambar render dimuat dari public/assets/ships|modules|aircraft|uuvs/ tanpa file aset ikon; slot terkunci memakai badge teks LOCKED.

*(Catatan Sumber Kebenaran Bisnis: Rincian lengkap aturan bisnis `RULE-N`, kamus istilah `Glossary`, `User Journeys (UJ-N)`, batas `Non-Goals`, dan log revisi bisnis `BDR` hidup di berkas **`PRD.md`** di root proyek—dokumen ini fokus pada arsitektur teknis & ADR.)*

## 5. Integrasi Eksternal & Layanan Pihak Ketiga
100% berjalan lokal di localhost (Node.js + SQLite file lokal, 0 layanan cloud eksternal saat runtime). Folder aset gambar render lokal disediakan di public/assets/{ships,modules,aircraft,uuvs}/ untuk diisi pengguna.

## 6. Protokol Perubahan Arsitektur (Architecture Decision Records / ADR)
Dokumen ini bukan artefak statis mati. Jika dalam perjalanan pengembangan terjadi perubahan arsitektur fundamental (misal penggantian library/framework, perubahan pola state management, migrasi autentikasi, atau penambahan integrasi infrastruktur baru), tim dan AI **WAJIB** mencatatnya dalam bentuk ADR di bagian bawah dokumen ini.

AI dan Developer **DILARANG KERAS** merombak arsitektur sistem secara diam-diam tanpa mencatat riwayat keputusan ADR!

### Format Entri ADR:
Setiap keputusan arsitektur baru dicatat secara berurutan kronologis menggunakan format baku:

```markdown
### [ADR-YYYY-MM-DD]: <Judul Keputusan Singkat>
- **Status:** [Disahkan / Digantikan]
- **Konteks & Masalah:** <Mengapa perubahan ini diperlukan?>
- **Pilihan yang Dipertimbangkan:** <Daftar opsi yang dievaluasi beserta trade-off-nya>
- **Keputusan:** <Solusi yang dipilih dan disahkan oleh Tech Lead>
- **Konsekuensi & Dampak:** <Dampak positif, harga teknis/trade-off, dan area berkas yang terdampak>
```

<!-- ADR_LOG_START -->
### [ADR-2026-12-24]: Penggunaan Driver SQLite Bawaan `node:sqlite` + `drizzle-orm/sqlite-proxy`
- **Status:** Disahkan
- **Konteks & Masalah:** Saat bootstrap Epik 0 pada lingkungan Windows dengan Node.js `v26.14.0`, paket `better-sqlite3` gagal di-build karena belum tersedia prebuilt binary untuk Node 26 dan instalasi Visual Studio 2022 lokal tidak memiliki VC++ toolset.
- **Pilihan yang Dipertimbangkan:** (1) Menginstal VS C++ Build Tools untuk mengompilasi `better-sqlite3`, (2) Memakai `@libsql/client`, atau (3) Memakai modul SQLite bawaan Node.js (`node:sqlite` `DatabaseSync`) dengan `drizzle-orm/sqlite-proxy`.
- **Keputusan:** Memakai `node:sqlite` (`DatabaseSync`) bawaan Node.js `v26.14.0` yang dihubungkan ke Drizzle ORM melalui `drizzle-orm/sqlite-proxy` (`src/db/index.ts`).
- **Konsekuensi & Dampak:** Zero native compilation dan nol instalasi C++ Build Tools tambahan di laptop developer, tetap memakai 1 file database lokal `./data/mwstats.db` dengan skema Drizzle ORM standar (`src/db/schema.ts`).
<!-- ADR_LOG_END -->

