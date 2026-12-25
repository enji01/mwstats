# MW Stats Localhost

Aplikasi web kalkulator *loadout* dan katalog **Modern Warships** yang berjalan 100% di `localhost` dengan antarmuka *Dark Tactical Naval 1:1* ala `mwstats.info`.

## Fitur Utama

- **Katalog Tempur Lengkap:** `Ships` (257), `Modules` (6 subkategori, 822 item), `Aircraft` (5 subkategori, 256 item), dan `Unmanned Vessels` (14 item) berbasis *static seed* ter-versioning (`src/db/seed/catalog.json`) yang otomatis mengisi SQLite lokal (`./data/mwstats.db`).
- **Kustomisasi Slot Senjata:** Mengganti senjata pada slot terbuka (*available*), sementara slot `LOCKED` tetap terkunci permanen.
- **Kalkulasi Dinamis DPM & Burst Damage:** Menghitung ulang *Maximum Potential DPM* dan *Burst Damage* (**Sebelum & Sesudah Upgrade**) beserta rincian *vs surface / air / underwater*.
- **Manajemen Preset:** Simpan, lihat lewat menu sidebar `Preset`, edit, dan hapus racikan kapal ke SQLite lokal.
- **Compare Hingga 3 Item:** Membandingkan hingga 3 item sejenis (*Ships/Presets*, *Modules*, *Aircraft*, atau *Unmanned Vessels*).

## Tech Stack

- **Framework:** Next.js (App Router, TypeScript)
- **Styling:** Tailwind CSS v4 (`src/app/globals.css` — `@theme` *Dark Tactical Naval* tokens)
- **Database:** SQLite lokal (`./data/mwstats.db`) via Drizzle ORM (`drizzle-orm/sqlite-proxy`) + `node:sqlite`
- **Testing & Linting:** Vitest, Playwright, ESLint, `tsc --noEmit`

## Prasyarat Lokal

- **Node.js** `22.14+` / `26.x` *(disertai `npm`)*
- **Python** `3.8+` *(untuk skrip validasi & utilitas standar tanpa `pip install`)*

> **Catatan Windows PowerShell:** Jika perintah `npm` atau `npx` terblokir *ExecutionPolicy* (`npm.ps1 cannot be loaded`), gunakan **`npm.cmd`** dan **`npx.cmd`**.

## Cara Clone, Install, & Menjalankan di Localhost

```powershell
# 1. Clone repositori
git clone https://github.com/enji01/mwstats.git
cd mwstats

# 2. Install dependensi
npm.cmd install

# 3. (Opsional) Seed ulang database lokal manual (auto-seed sudah berjalan saat server/test dijalankan)
npm.cmd run seed

# 4. Build produksi dan jalankan server lokal di localhost:3000 (direkomendasikan agar cepat & bersih)
npm.cmd run build ; npm.cmd run start
```

Untuk menyalakan ulang server di lain waktu (tanpa perlu build ulang):

```powershell
npm.cmd run start
```

*(Jika sedang mengembangkan kode dan ingin mode dev, gunakan `npm.cmd run dev`. Jika baru menambahkan gambar baru ke `public/assets/*`, jalankan `npm.cmd run sync:assets`.)*
```

Buka `http://localhost:3000` di browser.

## Skrip & Verifikasi

```powershell
npm.cmd run typecheck   # Cek tipe TypeScript (tsc --noEmit)
npm.cmd run lint        # Cek ESLint
npm.cmd run test        # Jalankan unit test Vitest
npm.cmd run build       # Build produksi Next.js
```

## Folder Aset Gambar Lokal

Taruh gambar render unit (`.png` / `.webp`) pada folder berikut (tanpa file aset ikon terpisah):

- `public/assets/ships/`
- `public/assets/modules/`
- `public/assets/aircraft/`
- `public/assets/uuvs/`

## Dokumen Proyek

- [PRD.md](./PRD.md) — Spesifikasi produk, aktor, `RULE-N`, dan `FR-N`
- [ROADMAP.md](./ROADMAP.md) — Peta eksekusi Epik 0 s.d. Epik 3
- [ONBOARDING.md](./ONBOARDING.md) — Panduan setup toolchain & MCP lokal
