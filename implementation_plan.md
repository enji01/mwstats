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
  1. `ships`, `modules`, `aircraft`, `uuvs`, `ship_slots`, `presets`, `preset_slots`.

## 2. Peta Berkas Terdampak (Blast Radius) — Urutan Bottom-Up
1. `src/db/schema.ts`
2. `src/db/bootstrap.ts`
3. `scripts/extract-mwstats.mjs` & `src/db/seed/catalog.json`
4. `src/db/seed.ts` & `src/db/index.ts`
5. `tests/db/seed.test.ts`
