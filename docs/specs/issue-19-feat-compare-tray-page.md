# Tech Spec — Issue #19 (`E3-S1`): Sticky Bottom Compare Tray & Halaman `/compare` 3 Kolom

- **Issue:** `#19` (`feature/issue-19-compare-tray-page`)
- **Covers:** `FR-10`, `RULE-04`
- **Depends on:** `E2-S1` (`#7`), `E2-S6` (`#17`)

## 1. Keputusan Arsitektur & Desain (Saran Mentor)
1. **Shared Compare Tray Utility (`src/lib/compare-tray.ts`) + `CompareTray.tsx` di `AppShell`:**
   - Memusatkan logika baca/tulis `localStorage` (`mwstats_compare_tray_v1`), batas maksimal 3 item (`MAX_COMPARE_ITEMS = 3`), dan penggantian kategori otomatis saat user memilih kategori berbeda (`RULE-04`).
   - Seluruh detail view dan catalog grid memanggil `toggleCompareTrayItem` yang sama (anti-duplikasi), sekaligus memancarkan event `"mwstats-compare-limit"` saat user mencoba menambah item ke-4 agar tray menampilkan peringatan ringan `"Maksimal 3 item untuk dibandingkan."`.
   - `CompareTray.tsx` dirender global inside `AppShell.tsx` (disembunyikan ketika tray kosong atau saat berada di `/compare`), menampilkan chip item terpilih, tombol hapus per item, `Clear`, serta tombol **`Bandingkan (n/3)`** menuju `/compare?kind=...&items=...`.
2. **Server Resolver Komparasi Lintas Entitas (`src/lib/compare-data.ts`):**
   - `resolveCompareItems(kind, slugs, client)` men-slice maksimal 3 slug unik dan me-resolve entitas sesuai kategori:
     - `ship`: mendeteksi `preset:<id>` via `parsePresetCompareSlug` dan me-resolve via `getPresetById`, atau kapal default via `getShipDetailBySlug` + `calculateShipCombatStats`.
     - `module`, `aircraft`, `uuv`: query langsung SQLite berdasarkan slug unik masing-masing tabel.
3. **Halaman `/compare` 3 Kolom + Global `UP` Toggle + Best Metric Highlight:**
   - `src/app/compare/page.tsx` membaca `?kind=...&items=...`; `CompareClient.tsx` juga menyinkronkan tray dari `localStorage` bila URL belum memiliki query items.
   - Tabel perbandingan dibungkus `overflow-x-auto` agar viewport mobile `375x667` bebas horizontal page overflow, dengan highlight nilai terbaik pada metrik numerik dan rincian slot senjata saat membandingkan `Ship` vs `Preset`.

## 2. Peta Berkas & Pengujian
- `src/lib/compare-tray.ts` (pure client tray state logic + shared toggle helper)
- `src/lib/compare-data.ts` (`resolveCompareItems`)
- `src/components/CompareTray.tsx` & `src/components/AppShell.tsx`
- `src/components/CompareClient.tsx` & `src/app/compare/page.tsx`
- Refactor `CatalogGridClient.tsx`, `ShipDetailView.tsx`, `ModuleDetailView.tsx`, `AircraftDetailView.tsx`, `UuvDetailView.tsx` untuk memakai `toggleCompareTrayItem`
- `tests/lib/compare.test.ts` (Red/Green Vitest untuk max 3 limit, category reset, & resolving Ship vs Preset)
- `tests/e2e/compare.spec.ts` (Playwright E2E tray limit 3, Ship vs Preset `/compare`, desktop & mobile)

## 3. Pedagogy Review Lens (`academic`)
- **Correctness:** Batas 3 item ditegakkan baik di tray client (`addCompareItem`) maupun resolver server (`slugs.slice(0, 3)`).
- **Simplicity:** Satu helper tray untuk seluruh komponen UI dan satu halaman `/compare` terpadu.
- **Readability:** Setiap kategori dirender melalui tabel perbandingan metrik yang datar dan mudah dipindai.
