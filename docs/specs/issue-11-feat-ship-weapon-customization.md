# [TECH SPEC] [FEAT] Issue #11: E2-S3 Layar Kustomisasi Persenjataan Kapal
- **Target GitHub Issue:** #11
- **Branch Terkait:** `feature/issue-11-ship-weapon-customization`
- **Traceability (`PRD.md`):** `[Covers: FR-05, RULE-03]`
- **Arsip Permanen:** `docs/specs/issue-11-feat-ship-weapon-customization.md`

---

## 1. Konsensus Arsitektur & Keputusan Desain
- **Validasi Domain & Query (`src/lib/customization.ts` & `src/lib/catalog-queries.ts`):**
  - `validateSlotCustomization(slots, overrides, catalogLookup)` memblokir keras setiap perubahan pada slot `locked === true` dan memblokir item yang `category !== slotCategory` atau `itemKind !== slot.itemKind`.
  - `isTierCompatible(itemTier, shipTier)` mendukung `I <= II <= III` untuk toggle `"Filter sesuai Tier kapal"` (default aktif, dapat dimatikan user untuk eksperimen lintas Tier sesuai `RULE-03`).
  - `encodeSlotOverrides(overrides)` / `decodeSlotOverrides(raw)` menyandikan pilihan slot ke query URL `?slots=slotId:itemSlug,...` agar tombol `Selesai` meneruskan rakitan ke `/ships/[slug]/custom` (`E2-S4`).
- **UI Kustomisasi (`src/components/ShipCustomizeClient.tsx` & `/ships/[slug]/customize`):**
  - Slot `LOCKED` dirender dengan badge `LOCKED` yang jelas dan tanpa tombol pilih/ganti senjata.
  - Slot terbuka menampilkan tombol `Ganti Senjata` yang membuka panel pemilih kandidat sejenis (dapat dicari & difilter oleh toggle `"Filter sesuai Tier kapal"`).
  - Live preview ringkas **Maximum potential DPM** dan **Burst damage** (*Base & Upgraded*) ditampilkan di bagian atas layar kustomisasi agar user langsung merasakan efek setiap pergantian sebelum menekan `Selesai`!

## 🎨 Kontrak Antarmuka
- **5 State Wajib:** Default, Picker Modal Open, Filtered Empty, Invalid/Locked Warning, Focus ring biru.

## 2. Pedagogy Review (3-Sumbu CS50)
- **Correctness:** Penguncian `LOCKED` dijaga di level helper murni (`validateSlotCustomization`) DAN di UI (tanpa kontrol ubah).
- **Design & Simplicity:** Satu komponen `ShipCustomizeClient` yang menerima opsional `initialOverrides` & `presetId` sehingga siap dipakai ulang untuk `Edit Kustomisasi` di `E2-S6`.
