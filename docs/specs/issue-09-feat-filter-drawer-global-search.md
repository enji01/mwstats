# [TECH SPEC] [FEAT] Issue #9: E2-S2 Filter Drawer Kanan & Global Search Lintas Kategori
- **Target GitHub Issue:** #9
- **Branch Terkait:** `feature/issue-9-filter-drawer-global-search`
- **Traceability (`PRD.md`):** `[Covers: FR-02]`
- **Arsip Permanen:** `docs/specs/issue-09-feat-filter-drawer-global-search.md`

---

## 1. Konsensus Arsitektur & Keputusan Desain
- **Filter Murni Sisi Klien (`src/lib/filter-catalog.ts`):** Karena dataset per kategori berkisar 14–257 item, filtering multi-kriteria (`tiers`, `rarities`, `types`, `countries`, `query`) berjalan instan 0ms tanpa latensi round-trip jaringan.
- **Right-Side Filter Drawer (`src/components/FilterDrawer.tsx`):** Memakai pola *Conditional Unmount* (`if (!open) return null`) agar tidak meninggalkan phantom overlay saat tertutup; tombol `Filter` diletakkan di header kanan atas seluruh halaman katalog (`Ships`, `Modules`, `Aircraft`, `Unmanned Vessels`).
- **Global Search (`/search?q=...`):** Query SQLite `LIKE` aman berparameter pada `ships`, `modules`, `aircraft`, dan `uuvs` melalui `searchCatalog(query, client)`.

## 🎨 Kontrak Antarmuka
- **5 State Wajib:** Default, Filtered + Reset pill, Empty (`Tidak ada hasil` + tombol Reset/Kembali), Drawer Open/Close, Focus ring biru.

## 2. Pedagogy Review (3-Sumbu CS50)
- **Correctness:** Pencarian kosong atau spasi saja mengembalikan array kosong tanpa query liar; filter reset memulihkan seluruh daftar.
- **Design & Simplicity:** `ShipsCatalogClient` didelegasikan ke `CatalogGridClient` agar satu komponen melayani seluruh katalog dengan fitur `FilterDrawer` identik.
