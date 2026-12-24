# Tech Spec — Issue #15 (`E2-S5`): Simpan Preset ke SQLite & Halaman Daftar Preset (`/presets`)

- **Issue:** `#15` (`feature/issue-15-preset-crud-list`)
- **Covers:** `FR-07`, `FR-08`, `RULE-03`, `RULE-05`
- **Depends on:** `E2-S4` (`#13`)

## 1. Keputusan Arsitektur & Desain (Saran Mentor)
1. **Service Layer Tunggal (`src/lib/presets.ts`) + Transaksi SQLite:**
   - Memusatkan logika CRUD preset (`createPreset`, `listPresets`, `getPresetById`, `updatePreset`, `deletePreset`) menggunakan transaksi eksplisit (`BEGIN ... COMMIT / ROLLBACK`) pada tabel `presets` dan `preset_slots`.
   - Setiap `POST /api/presets` dan `PUT /api/presets/[id]` wajib memvalidasi `Nama Preset` (wajib setelah `.trim()`, 1–100 karakter), `Catatan` (opsional, maks 500 karakter), serta seluruh `overrides` terhadap aturan `LOCKED` & kompatibilitas kategori slot (`RULE-03`). Penolakan mengembalikan HTTP `400` dengan pesan jelas.
2. **Route Handlers Konkret (Tanpa Abstraksi Prematur):**
   - `POST /api/presets` & `GET /api/presets` pada `src/app/api/presets/route.ts`.
   - `GET / PUT / DELETE /api/presets/[id]` pada `src/app/api/presets/[id]/route.ts` untuk kelengkapan CRUD sekaligus fondasi `E2-S6`.
3. **Modal Simpan Preset & Redirect Aman ke `/presets`:**
   - Tombol **`Simpan Kustomisasi`** di `CustomShipClient.tsx` membuka modal dialog aksesibel (`Nama Preset` wajib + `Catatan` opsional). Setelah sukses `201 Created`, pengguna diarahkan ke `/presets?saved=<id>` (aman tanpa 404 sebelum `/presets/[id]` hadir di `E2-S6`).
   - Halaman `/presets` (`force-dynamic`) memuat daftar preset langsung dari SQLite dengan ringkasan gambar kapal, nama preset, catatan, DPM & Burst *Sebelum vs Sesudah Upgrade*, serta tautan `/presets/[id]`.

## 2. Kontrak UI (`/prototype` Embedded Gate)
- **Satu Layar = Satu State Fokus:** Dialog Simpan Kustomisasi hanya menampilkan input Nama Preset, Catatan opsional, pesan validasi, dan tombol `Batal` / `Simpan Preset`. Halaman `/presets` menampilkan Empty State terarah saat kosong atau Grid Kartu Preset saat terisi.
- **0 Copy Leak:** Bahasa Indonesia konsisten dan bersih.
- **Token Visual:** `naval-*` tokens di `DESIGN.md`, `tabular-nums`, zero icon file.

## 3. Peta Berkas & Pengujian
- `src/lib/presets.ts`
- `src/app/api/presets/route.ts` & `src/app/api/presets/[id]/route.ts`
- `src/components/CustomShipClient.tsx` & `src/app/ships/[slug]/custom/page.tsx`
- `src/components/PresetsListClient.tsx` & `src/app/presets/page.tsx`
- `tests/lib/presets.test.ts` (Red/Green Vitest)
- `tests/e2e/presets-save-list.spec.ts` (Playwright desktop & mobile + reload persistence check)

## 4. Pedagogy Review Lens (`academic`)
- **Correctness:** Validasi server menolak nama kosong, slot `LOCKED`, dan senjata berbeda kategori dengan status 400 sebelum menyentuh SQLite.
- **Simplicity:** Menyimpan hanya slot yang di-override ke `preset_slots` dan merekonstruksi loadout penuh memakai `resolveCustomShipLoadout`.
- **Readability:** Setiap fungsi CRUD terpisah jelas dan dapat dijelaskan dalam 2 menit.
