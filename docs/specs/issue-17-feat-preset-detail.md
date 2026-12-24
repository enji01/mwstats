# Tech Spec — Issue #17 (`E2-S6`): Halaman Detail Preset (`/presets/[id]`)

- **Issue:** `#17` (`feature/issue-17-preset-detail`)
- **Covers:** `FR-09`, `RULE-05`
- **Depends on:** `E2-S5` (`#15`)

## 1. Keputusan Arsitektur & Desain (Saran Mentor)
1. **Reuse `ShipDetailView` (`mode="preset"`) + `PresetDetailClient`:**
   - Memanfaatkan `ShipDetailView` dalam `mode="preset"` agar tata letak statistik kapal, *Maximum potential DPM*, *Burst damage* (*Sebelum vs Sesudah Upgrade*), serta *Modules* 100% identik dengan halaman kapal default/custom, sembari mengganti tombol bar kanan atas menjadi **`Edit Kustomisasi`**, **`Hapus Kustomisasi`**, dan **`Compare`**.
2. **Alur Edit End-to-End Berbasis `presetId`:**
   - `Edit Kustomisasi` mengarah ke `/ships/[slug]/customize?slots=...&presetId=[id]`.
   - Saat selesai mengedit (`Selesai` -> `Simpan Kustomisasi` pada `CustomShipClient.tsx`), jika `presetId` aktif maka client memanggil `PUT /api/presets/[id]` lalu kembali ke `/presets/[id]?updated=1` (sementara simpan preset baru tetap menuju `/presets?saved=[id]`).
3. **Konfirmasi Hapus Aman (`DELETE /api/presets/[id]`):**
   - `Hapus Kustomisasi` membuka dialog konfirmasi sebelum memanggil `DELETE /api/presets/[id]`, kemudian mengarahkan user kembali ke `/presets?deleted=1`.
4. **Identitas Compare Preset (`preset:[id]`):**
   - Tombol `Compare` menyimpan `slug: "preset:<id>"` dengan `kind: "ship"` pada `mwstats_compare_tray_v1` agar preset dapat dibandingkan berdampingan dengan kapal default-nya di `E3-S1`.

## 2. Kontrak UI (`/prototype` Embedded Gate)
- **Satu Layar = Satu State Fokus:** Header menampilkan kartu ringkas nama preset + catatan preset di atas info kapal; dialog konfirmasi hapus terisolasi (`role="dialog"`).
- **0 Copy Leak:** Seluruh label aksi menggunakan istilah pengguna (`Edit Kustomisasi`, `Hapus Kustomisasi`, `Compare`, `Batal`, `Ya, Hapus`).

## 3. Peta Berkas & Pengujian
- `src/app/presets/[id]/page.tsx` & `src/app/presets/[id]/not-found.tsx`
- `src/components/PresetDetailClient.tsx`
- `src/components/CustomShipClient.tsx` (redirect edit preset ke `/presets/[id]?updated=1`)
- `src/components/PresetsListClient.tsx` (tampilkan notifikasi bila `?deleted=1`)
- `tests/lib/preset-detail.test.ts` (Red/Green Vitest untuk roundtrip edit & delete preset)
- `tests/e2e/preset-detail.spec.ts` (Playwright E2E edit, delete modal cancel/confirm, compare tray key, desktop & mobile)

## 4. Pedagogy Review Lens (`academic`)
- **Correctness:** Query param `presetId` hanya dianggap valid bila bertipe bilangan bulat positif dan merujuk pada kapal yang sama (`ship.slug === slug`).
- **Simplicity:** Tidak membuat halaman detail terpisah; langsung memakai `ShipDetailView` melalui `PresetDetailClient`.
- **Readability:** Siklus `Create -> Read (/presets/[id]) -> Edit (/customize?presetId) -> Update (PUT) -> Delete (DELETE)` konsisten dan mudah dilacak.
