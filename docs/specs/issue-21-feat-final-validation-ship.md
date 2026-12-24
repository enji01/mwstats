# Tech Spec — Issue #21 (`E3-S2`): Validasi Akhir Akurasi DPM/Burst, Responsivitas, & Rilis `/ship`

- **Issue:** `#21` (`feature/issue-21-final-validation-ship`)
- **Covers:** `FR-01`, `FR-03`, `FR-06`, `FR-10`
- **Depends on:** `E3-S1` (`#19`)

## 1. Tujuan & Cakupan Validasi Akhir
1. **Paritas Kalkulasi DPM & Burst terhadap Referensi `mwstats.info` (`tests/lib/accuracy-parity.test.ts`):**
   - Memverifikasi bahwa seluruh kapal (`257 Ships`) pada `catalog.json` ter-resolve tanpa modul yatim (`missing item` = 0), seluruh target `surface`, `air`, `underwater` terhitung konsisten (`base <= upgraded`, `total >= max(surface, air, underwater)`), dan `ROKS BULGASARI (BBG-01)`, kapal carrier (`aircraft` slots), serta kapal berkemampuan `uuv` menghasilkan nilai *Maximum potential DPM* dan *Burst damage* yang presisi terhadap agregasi `count × itemStat`.
   - Memverifikasi portabilitas *clean seed* pada database SQLite baru/kosong (menguji skenario `git clone` -> `npm.cmd run seed` / auto-seed).
2. **Audit Responsivitas Seluruh Rute Utama (`1280x680` & `375x667`):**
   - Menjalankan seluruh suite Playwright E2E di desktop & mobile tanpa horizontal page overflow atau `pageerror`.
3. **Finalisasi Artefak Rilis (`/ship`):**
   - Memperbarui `README.md` agar 100% sesuai struktur aktual (`src/app/globals.css`, rute lengkap `/ships`, `/modules/...`, `/aircraft/...`, `/uuvs`, `/presets`, `/compare`, `/search`).
   - Memperbarui `package.json` ke versi `1.0.0` dan membuat `CHANGELOG.md` SemVer `v1.0.0`.
   - Memastikan kebersihan repo (tidak ada `.env`, `.agents/mcp_config.json`, `data/*.db`, atau `test-results/` ter-commit).

## 2. Pedagogy Review Lens (`academic`)
- **Correctness:** Uji paritas mencakup 100% kapal pada seed untuk menjamin nol regresi data atau referensi modul hilang.
- **Simplicity:** Validasi portabilitas menggunakan database `:memory:` dan temporary path tanpa ketergantungan eksternal.
- **Readability:** `README.md` dan `CHANGELOG.md` ditulis ringkas dan langsung bisa diikuti mahasiswa / pengguna lain.
