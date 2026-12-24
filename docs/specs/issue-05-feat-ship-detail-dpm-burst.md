# [TECH SPEC] [FEAT] Issue #5: E1-S3 Halaman Detail Kapal Default & Engine Hitung DPM + Burst
- **Target GitHub Issue:** #5
- **Branch Terkait:** `feature/issue-5-ship-detail-dpm-burst`
- **Traceability (`PRD.md`):** `[Covers: FR-03, RULE-02, RULE-05]`
- **Arsip Permanen:** `docs/specs/issue-05-feat-ship-detail-dpm-burst.md`

---

## 1. Konsensus Arsitektur & Keputusan Desain
- **Single Source of Truth (`src/lib/combat-stats.ts`):**
  - Fungsi murni `calculateShipCombatStats(resolvedSlots)` mengakumulasi seluruh slot terpasang (`Locked + Unlocked`) untuk **Maximum potential DPM** dan **Burst damage** pada kondisi **Sebelum Upgrade (Base)** dan **Sesudah Upgrade (Upgraded)**, lengkap dengan pecahan *vs surface*, *vs air*, dan *vs underwater*.
  - Dipakai ulang oleh `/ships/[slug]` (sekarang), `/ships/[slug]/custom` (`E2-S4`), `/presets/[id]` (`E2-S6`), dan `/compare` (`E3-S1`).
- **Komponen Detail Kapal Reusable (`src/components/ShipDetailView.tsx`):**
  - Menerima `mode` (`"default" | "custom" | "preset"`) agar seluruh kartu statistik kapal (`Overview`, `Basic information`, `Shop`, `Characteristics`, `Statistics` + `UP`, `Visibility` + `UP`, `Maximum potential DPM` [Base & Upgraded], `Burst damage` [Base & Upgraded], `Consumables`, dan grid `Modules`) tidak terduplikasi di 3 halaman.

## 🎨 Kontrak Antarmuka
1. **Daftar Field Data Sah:**
   - Top Bar: link `← Ships`, tombol `Kustomisasi` (`/ships/[slug]/customize`) di sebelah kiri tombol `Compare`.
   - Overview: `EntityImage`, `<h1>` nama kapal, deskripsi, tabel `Basic information`, `Shop`, `Characteristics`.
   - Statistics Grid: `Statistics` (Health, Speed, Maneuvering ability, Resource points/Oxygen capacity) + sakelar `UP`, `Visibility` (View Range, Aerial/Surface/Underwater Visibility, Recon Data, Stealth, Movement Penalty) + sakelar `UP`, **`Maximum potential DPM`** (Base & Upgraded + surface/air/underwater), **`Burst damage`** (Base & Upgraded + surface/air/underwater), dan `Consumables`.
   - `Modules` Grid: kartu slot berurutan dengan badge `1X/2X/...`, badge teks `LOCKED` jika `locked = true`, nama & rarity senjata terpasang, dan link `View`.
2. **5 State Wajib:** Default, Loading, Empty (slot kosong / opsional field tidak ada -> `–`), Error (404 notFound rapi), Focus ring biru.

## 2. Pedagogy Review (3-Sumbu CS50)
- **Correctness:** Rumus diuji unit test terhadap slot multi-target (`Surface, Underwater`), `Air`, dan `Aircraft` + `UUV`.
- **Design & Simplicity:** Tidak ada layer abstraksi berlebihan; `calculateShipCombatStats` murni ~50 baris.
- **Readability:** Seluruh angka statistik memakai `.tabular-nums` dan formatter konsisten `formatStatNumber()`.
