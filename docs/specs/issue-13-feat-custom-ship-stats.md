# Tech Spec — Issue #13 (`E2-S4`): Halaman Hasil Kustomisasi (`/ships/[slug]/custom`)

- **Issue:** `#13` (`feature/issue-13-custom-ship-stats`)
- **Covers:** `FR-06`, `RULE-02`, `RULE-03`, `RULE-05`
- **Depends on:** `E2-S3` (`#11`)

## 1. Keputusan Arsitektur & Desain (Saran Mentor)
1. **Server-Side Resolution & Guard (`resolveCustomShipLoadout`):**
   - Route `/ships/[slug]/custom` wajib me-resolve query `?slots=slotId:slug,...` di server melalui helper `resolveCustomShipLoadout(slug, rawSlots, client)` pada `src/lib/catalog-queries.ts`.
   - Helper memvalidasi ulang setiap pasangan `slotId:slug` terhadap SQLite:
     - Slot berstatus `LOCKED` **wajib diabaikan** meskipun disisipkan manual lewat URL.
     - Item pengganti harus memiliki `itemKind` dan `category === slot.slotCategory` yang sama persis; jika tidak cocok atau slug tidak ditemukan, override diabaikan dan slot kembali ke item bawaan.
   - Menggunakan `calculateShipCombatStats(slots)` yang sama dengan halaman default sehingga *Maximum potential DPM* dan *Burst damage* (*Sebelum & Sesudah Upgrade*) konsisten 100% tanpa duplikasi rumus.
2. **Reuse `ShipDetailView` (`mode="custom"`) + `CustomShipClient` Wrapper:**
   - Memakai komponen `ShipDetailView` dengan `mode="custom"` yang sudah menempatkan tombol **`Simpan Kustomisasi`** tepat di sebelah kiri tombol **`Compare`** (`RULE-05`), serta menampilkan perbandingan angka DPM & Burst *Sebelum Upgrade* vs *Sesudah Upgrade*.
   - Tombol kembali mengarah ke `/ships/[slug]/customize?slots=...` (dan `presetId` bila ada) agar pengguna tidak kehilangan racikan saat kembali mengedit.
3. **Preservasi Query `?slots=...` di Layar Kustomisasi:**
   - Memastikan `/ships/[slug]/customize` menerima `searchParams` (`slots` & `presetId`) agar alur bolak-balik `Customize -> Selesai -> Custom -> Ubah Kustomisasi` selalu sinkron.

## 2. Kontrak UI (`/prototype` Embedded Gate)
- **Satu Layar = Satu State Fokus:** Menampilkan kartu identifikasi kapal, panel *Statistics*, *Maximum potential DPM* (*Sebelum Upgrade* & *Sesudah Upgrade*), *Burst damage* tepat di bawah DPM (*Sebelum Upgrade* & *Sesudah Upgrade*), *Consumables*, dan grid *Modules* hasil kustomisasi.
- **0 Copy Leak:** Tidak ada teks developer/placeholder. Tombol `Simpan Kustomisasi` dan `Compare` aktif dan responsif pada desktop `1280x680` & mobile `375x667`.
- **Token Visual:** Mengikuti `DESIGN.md` (`naval-*` `@theme` tokens, 0 raw hex di TSX, angka memakai `tabular-nums`, zero icon file).

## 3. Peta Berkas & Pengujian
- `src/lib/catalog-queries.ts` — `resolveCustomShipLoadout(slug, rawSlots, client)`
- `src/components/CustomShipClient.tsx` — client wrapper untuk `ShipDetailView` (`mode="custom"`)
- `src/app/ships/[slug]/custom/page.tsx` — Server Component dinamis
- `src/app/ships/[slug]/customize/page.tsx` — pastikan `searchParams` (`slots`, `presetId`) diteruskan
- `tests/lib/custom-ship-stats.test.ts` — Red/Green Vitest untuk `resolveCustomShipLoadout`
- `tests/e2e/custom-ship-stats.spec.ts` — Playwright end-to-end `customize -> Selesai -> custom` (desktop & mobile)

## 4. Pedagogy Review Lens (`academic`)
- **Correctness:** Validasi server mencegah tampering parameter URL terhadap slot `LOCKED` atau senjata berbeda kategori.
- **Simplicity:** Memanfaatkan ulang `ShipDetailView` dan `calculateShipCombatStats` tanpa menduplikasi tampilan maupun perhitungan.
- **Readability:** Alur `decodeSlotOverrides` -> validasi slot -> `resolveSlotItems` -> `calculateShipCombatStats` tersusun linear dan mudah dipresentasikan.
