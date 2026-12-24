# [TECH SPEC] [FEAT] Issue #7: E2-S1 Katalog & Detail Modules (6), Aircraft (5), dan UUVs
- **Target GitHub Issue:** #7
- **Branch Terkait:** `feature/issue-7-modules-aircraft-uuv-catalogs`
- **Traceability (`PRD.md`):** `[Covers: FR-01, FR-04, RULE-01]`
- **Arsip Permanen:** `docs/specs/issue-07-feat-modules-aircraft-uuv-catalogs.md`

---

## 1. Konsensus Arsitektur & Keputusan Desain
- **Generik & Reusable (`CatalogGridClient` + `CatalogCard`):** Seluruh halaman listing (`/modules/[category]`, `/aircraft/[category]`, `/uuvs`) memakai ulang `CatalogGridClient` dengan pagination `Load more` (18/batch) dan state Compare lokal.
- **Detail Pages Sesuai Struktur `mwstats.info`:**
  - `ModuleDetailView`: `Characteristics`, `Shop`, `Statistics` + sakelar `UP` untuk `Vital stats`, `Damage statistics`, `Weapon statistics`, dan `Projectile statistics`.
  - `AircraftDetailView`: `Characteristics`, `Shop`, `Statistics` + sakelar `UP` untuk `Statistics`, `Visibility`, `Burst damage`, `Total damage`, dan `Maximum potential DPM`.
  - `UuvDetailView`: `Characteristics`, `Shop`, `Statistics` + sakelar `UP` untuk `Health`, `Speed`, `Maneuvering ability`, `Maximum potential DPM`, `Burst damage`, serta grid `Modules` milik UUV tersebut.

## 🎨 Kontrak Antarmuka
- **5 State Wajib:** Default, Loading, Empty, Error (`notFound()` bila slug/kategori tidak sah), Focus ring biru.
- **Visual Scope Lock:** Filter Drawer & Search diselesaikan di `E2-S2`; Compare Tray & `/compare` diselesaikan di `E3-S1`.

## 2. Pedagogy Review (3-Sumbu CS50)
- **Correctness:** Setiap kategori divalidasi terhadap daftar kategori resmi (`NAV_MODULE_CATEGORIES`, `NAV_AIRCRAFT_CATEGORIES`).
- **Design & Simplicity:** Tidak menduplikasi logic pagination/kartu; `CatalogGridClient` menangani semua listing non-kapal (dan kompatibel untuk filter di `E2-S2`).
- **Readability:** Helper `renderStatPair` konsisten memakai `.tabular-nums`.
