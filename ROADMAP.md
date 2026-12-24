# DEVELOPMENT ROADMAP — MW Stats Localhost (Custom Loadout & Compare)

> **Kompas Eksekusi & Urutan Kerja Proyek**  
> **Sumber Kebenaran Bisnis, Aktor, Aturan (`RULE-N`), & Fitur Ditunda (`Non-Goals`):** [PRD.md](./PRD.md)  
> **Sumber Kebenaran Arsitektur Teknis:** [.agents/rules/ARCHITECTURE.md](./.agents/rules/ARCHITECTURE.md) *(dibuat pada Tahap 5)*

---

## ⚡ Epik 0: Pra-Sprint & Bootstrap Lingkungan
> ⚡ **Mode Bootstrap:** Item di Epik 0 tidak perlu melalui SOP `/feature-spec`–`/review`. Cukup minta AI mengeksekusinya langsung lalu commit ke `main` sebelum memulai Epik 1.

- [x] **E0-01** `[Manual/Setup]` Eksekusi `ONBOARDING.md` (verifikasi Python 3.8+, Node.js + `npm.cmd`, LSP, & MCP lokal).
- [x] **E0-02** Inisialisasi proyek Next.js (App Router + TypeScript + Tailwind CSS + SQLite), penyediaan folder aset gambar render lokal (`public/assets/ships|modules|aircraft|uuvs/`) tanpa file ikon, serta kalibrasi final `.agents/rules/DESIGN.md` (*Dark Tactical Naval 1:1* ala `mwstats.info`).

---

## 🧱 Epik 1: Fondasi Data Akurat & *Walking Skeleton* Kapal (*Foundational — Memblokir Epik 2+*)
> 🛡️ Mulai Epik 1–3, setiap item WAJIB masuk lewat `/feature-spec` (tautkan `(Issue #X)`) dan hanya dicentang `- [x]` setelah lulus `/review`.

- [x] **E1-S1** *(Blocking Prerequisite)* **[Covers: FR-01, RULE-01, RULE-06]** — Skema database SQLite serta ekstraksi & *seeding* dataset awal akurat dari `mwstats.info` (*Ships, 6 subkategori Modules, 5 subkategori Aircraft, Unmanned Vessels,* dan definisi slot *LOCKED* vs terbuka + nilai *Base & Upgraded*) (Issue #1).
- [x] **E1-S2** *(Depends: E1-S1)* **[Covers: FR-01, RULE-06, RULE-07]** — Shell UI *Dark Tactical Naval* 1:1 (sidebar gelap tetap dengan menu `Search`, `Ships`, `Modules`, `Aircraft`, `Unmanned Vessels`, `Preset`) dan halaman katalog `/ships` (grid 3 kolom + gambar render lokal) (Issue #3).
- [x] **E1-S3** *(Depends: E1-S2)* **[Covers: FR-03, RULE-02, RULE-05]** — Halaman detail kapal default (`/ships/[slug]`), engine kalkulasi **Maximum Potential DPM & Burst Damage** (*Sebelum & Sesudah Upgrade* + pecahan *surface/air/underwater*), grid *Modules* (*LOCKED* vs terbuka), dan tombol `Kustomisasi` di sebelah kiri `Compare` (Issue #5).
- **🏁 Checkpoint Demo Epik 1:** Aplikasi berjalan di `localhost`, seluruh kapal tampil akurat di `/ships`, dan halaman detail kapal menampilkan statistik *Base/Upgraded*, *DPM & Burst Damage*, serta slot *LOCKED* vs terbuka.

---

## 🛠️ Epik 2: Katalog Lengkap, Kustomisasi Slot Senjata, & Manajemen `Preset` (*Riskiest Path First*)
- [x] **E2-S1** `[P]` *(Depends: E1-S2)* **[Covers: FR-01, FR-04, RULE-01]** — Halaman katalog & detail lengkap untuk **Modules** *(6 subkategori)*, **Aircraft** *(5 subkategori)*, dan **Unmanned Vessels** lengkap dengan sakelar `UP` (Base vs Upgraded) (Issue #7).
- [x] **E2-S2** `[P]` *(Depends: E1-S2)* **[Covers: FR-02]** — *Filter Drawer* kanan (Tier, Type, Rarity, dan atribut terkait) pada semua halaman katalog serta *Global Search* lintas kategori dari sidebar (Issue #9).
- [x] **E2-S3** *(Depends: E1-S3, E2-S1)* **[Covers: FR-05, RULE-03]** — Layar kustomisasi persenjataan kapal (`/ships/[slug]/customize`): penguncian permanen slot `LOCKED`, pemilihan item pengganti pada slot terbuka sesuai kategori slot, dan *toggle* opsional *"Filter sesuai Tier kapal"* (Issue #11).
- [x] **E2-S4** *(Depends: E2-S3)* **[Covers: FR-06, RULE-02, RULE-05]** — Tombol `Selesai` menuju halaman statistik hasil kustomisasi (`/ships/[slug]/custom`) dengan daftar *Modules* baru, kalkulasi dinamis *Maximum potential DPM & Burst damage (Sebelum & Sesudah Upgrade)*, serta tombol **`Simpan Kustomisasi`** di sebelah kiri **`Compare`** (Issue #13).
- [x] **E2-S5** *(Depends: E2-S4)* **[Covers: FR-07, FR-08, RULE-05]** — Alur simpan preset ke SQLite (`Nama Preset` wajib + `Catatan` opsional) dan halaman daftar **`Preset`** (`/presets`) melalui menu sidebar `Preset` (Issue #15).
- [x] **E2-S6** *(Depends: E2-S5)* **[Covers: FR-09, RULE-05]** — Halaman detail preset (`/presets/[id]`) dengan tombol **`Edit Kustomisasi`**, **`Hapus Kustomisasi`**, dan **`Compare`** di kanan atas (Issue #17).
- **🏁 Checkpoint Demo Epik 2:** Bisa meracik senjata pada slot terbuka, melihat angka baru *DPM & Burst Damage (Base & Upgraded)*, menyimpan preset ke SQLite, serta melihat, mengedit, dan menghapusnya dari menu sidebar `Preset`.

---

## 🚀 Epik 3: Etalase Lanjutan (`Compare` 3 Kolom) & Validasi Akhir (`/ship`)
- [x] **E3-S1** *(Depends: E2-S1, E2-S6)* **[Covers: FR-10, RULE-04]** — *Sticky Bottom Compare Tray* (maks 3 item sejenis lintas halaman) dan halaman `/compare` 3 kolom berdampingan untuk **Ships/Presets** (termasuk membandingkan kapal *default* vs *Preset* kustomnya), **Modules**, **Aircraft**, dan **Unmanned Vessels** (Issue #19).
- [x] **E3-S2** *(Depends: E3-S1)* **[Covers: FR-01, FR-03, FR-06, FR-10]** — Validasi akhir akurasi perhitungan *DPM & Burst Damage* terhadap data referensi `mwstats.info`, penyempurnaan responsivitas desktop/mobile, dan finalisasi rilis lokal (`/ship`) (Issue #21).
- **🏁 Checkpoint Demo Epik 3:** Seluruh alur *Compare* hingga 3 item dan kalkulator kustomisasi *loadout* terverifikasi akurat dan siap digunakan harian di *localhost*.

---

## 🤝 Execution Order & Parallel Team Strategy
1. **Fase Blocking (Fondasi Bersama):** **Epik 0** dan **Epik 1** wajib diselesaikan berurutan terlebih dahulu agar skema SQLite, *seed* data akurat `mwstats.info`, layout sidebar gelap, dan engine rumus *DPM/Burst* stabil sebelum fitur lanjutan dibangun.
2. **Fase Paralel (Setelah Epik 1 Hijau):** Item bertanda `[P]` di Epik 2 (`E2-S1` katalog non-kapal dan `E2-S2` filter/search) dapat dikerjakan secara paralel tanpa mengganggu pengerjaan alur inti kustomisasi slot (`E2-S3`–`E2-S6`), sebelum akhirnya digabungkan di **Epik 3** untuk fitur *Compare* 3 kolom.
