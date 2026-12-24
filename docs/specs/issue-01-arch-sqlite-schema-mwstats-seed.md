# [TECH SPEC] [ARCH] Issue #1: E1-S1 Skema SQLite & Ekstraksi Dataset Akurat mwstats.info
- **Target GitHub Issue:** #1
- **Branch Terkait:** `feature/issue-1-sqlite-schema-mwstats-seed`
- **Traceability (`PRD.md`):** `[Covers: FR-01, RULE-01, RULE-06]`
- **Arsip Permanen:** `docs/specs/issue-01-arch-sqlite-schema-mwstats-seed.md`

---

## 1. Konsensus Arsitektur & Keputusan Desain
- **Driver SQLite:** Memakai `node:sqlite` (`DatabaseSync`) + `drizzle-orm/sqlite-proxy` (`ADR-2026-12-24`), tanpa kompilasi native C++.
- **Sumber Data Statis Ter-versioning (`RULE-01`):** Mengekstrak 100% dataset akurat dari `https://mwstats.info` melalui skrip satu kali (`scripts/extract-mwstats.mjs`) ke file ter-versioning `src/db/seed/catalog.json`, lalu menyediakan helper `ensureSeeded(sqlite)` yang idempoten agar siapa pun yang melakukan `git clone` langsung memiliki `./data/mwstats.db` siap pakai tanpa langkah manual rumit.
- **Skema Ternormalisasi Sederhana (`academic` KISS):**
  1. `ships`: metadata, karakteristik, shop, `statsJson` (base & upgraded `health`, `speed`, `maneuveringAbility`, `viewRange`, visibility, `consumables`, `totalDpm`), `imagePath` lokal (`/assets/ships/<slug>.png`).
  2. `modules`: `slug`, `name`, `category` (`missile-battery` | `cannon` | `grenade-launcher` | `torpedo` | `autocannon` | `air-defence`), `rarity`, `tier`, `target` (`canTargetSurface`, `canTargetAir`, `canTargetUnderwater`), `dpmBase`, `dpmMax`, `burstBase`, `burstMax`, `statsJson` (seluruh `weapons` & `characteristics`), `imagePath`.
  3. `aircraft`: `slug`, `name`, `category` (`helicopter` | `fighter` | `strike-fighter` | `drone` | `bomber`), `rarity`, `tier`, `dpmBase`, `dpmMax`, `dpmSurfaceBase`, `dpmSurfaceMax`, `dpmAirBase`, `dpmAirMax`, `dpmUnderwaterBase`, `dpmUnderwaterMax`, `burstBase`, `burstMax`, `burstSurfaceBase`, `burstAirBase`, `burstUnderwaterBase`, `statsJson`, `imagePath`.
  4. `uuvs`: `slug`, `name`, `type`, `rarity`, `tier`, `dpmBase`, `dpmMax`, `dpmSurfaceBase`, `dpmSurfaceMax`, `dpmAirBase`, `dpmAirMax`, `dpmUnderwaterBase`, `dpmUnderwaterMax`, `burstBase`, `burstMax`, `statsJson`, `modulesJson`, `imagePath`.
  5. `ship_slots`: `shipId`, `slotOrder`, `slotCategory`, `itemKind` (`module` | `aircraft` | `uuv`), `count`, `locked` (`0`/`1`), `defaultItemSlug`, `defaultItemName`, `defaultItemRarity`.
  6. `presets` & `preset_slots`: disiapkan skema SQLite-nya sekarang agar tabel database lengkap sejak Epik 1 (CRUD UI-nya dikerjakan di Epik 2).

## 2. Peta Berkas Terdampak (Blast Radius) — Urutan Bottom-Up
1. **Baru:** `src/db/schema.ts` — Definisi 7 tabel SQLite Drizzle ORM (`ships`, `modules`, `aircraft`, `uuvs`, `shipSlots`, `presets`, `presetSlots`).
2. **Baru:** `src/db/bootstrap.ts` — DDL idempoten `initializeSchema(sqlite)` (`CREATE TABLE IF NOT EXISTS` + indeks) agar DB otomatis siap pada *fresh clone*.
3. **Baru:** `scripts/extract-mwstats.mjs` — Skrip ekstraksi data akurat dari `mwstats.info` ke `src/db/seed/catalog.json`.
4. **Baru:** `src/db/seed/catalog.json` — Dataset statis ter-versioning hasil ekstraksi nyata `mwstats.info`.
5. **Baru:** `src/db/seed.ts` — Fungsi `seedCatalog(sqlite, catalog)` & `ensureSeeded()` idempoten + CLI `npm.cmd run seed`.
6. **Modifikasi:** `src/db/index.ts` (ekspor `sqlite` & helper tes in-memory `createDbConnection(path)`), `package.json` (skrip `seed`).
7. **Tes (`Vitest`):** `tests/db/seed.test.ts` (menggunakan fixture deterministik kecil pada `:memory:` SQLite untuk menguji skema, relasi `ship_slots` locked/unlocked, dan idempotensi `ensureSeeded`, plus verifikasi integritas struktural `catalog.json`).

## 3. Pedagogy Review (3-Sumbu CS50)
- **Correctness:** `CREATE TABLE IF NOT EXISTS` + transaksi batch menjaga seeding cepat dan bebas duplikasi; kolom target (`Surface/Air/Underwater`) serta `dpmBase/Max` & `burstBase/Max` disimpan eksplisit agar kalkulator `E1-S3` akurat.
- **Design & Simplicity:** Tidak membuat Repository Pattern/Interface abstrak; cukup 3 modul datar (`schema.ts`, `bootstrap.ts`, `seed.ts`).
- **Readability:** Nama kolom & helper jelas, mudah dijelaskan dalam < 2 menit.
- **Trade-off:** Menyimpan JSON ter-versioning `catalog.json` (~2–4 MB) di repo Git memperbesar ukuran clone awal sedikit, namun memberi jaminan 100% portable offline *zero-config* setelah `git clone`.
