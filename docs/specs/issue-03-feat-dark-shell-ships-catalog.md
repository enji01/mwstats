# [TECH SPEC] [FEAT] Issue #3: E1-S2 Shell UI Dark Tactical Naval 1:1 & Halaman Katalog /ships
- **Target GitHub Issue:** #3
- **Branch Terkait:** `feature/issue-3-dark-shell-ships-catalog`
- **Traceability (`PRD.md`):** `[Covers: FR-01, RULE-06, RULE-07]`
- **Arsip Permanen:** `docs/specs/issue-03-feat-dark-shell-ships-catalog.md`

---

## 1. Konsensus Arsitektur & Keputusan Desain
- **Server-First Catalog Query:** `src/app/ships/page.tsx` adalah Server Component yang memanggil `listShips(sqlite)` langsung dari SQLite tanpa round-trip API tambahan, lalu menyerahkan pagination sisi klien (`Load more`, 18 item per batch) dan render kartu ke `ShipsCatalogClient`.
- **Navigasi Sidebar 1:1 ala `mwstats.info` (`src/components/AppShell.tsx`):**
  - Sidebar kiri tetap `260px` (`#111827`) di desktop (`lg:`), dan drawer geser via tombol `Menu` di mobile (`375×667`).
  - Item: `MW Stats`, kotak `Search` (`/search?q=...`), `Ships` (`/ships`), `Modules` (submenu 6 kategori: `Missile batteries`, `Cannons`, `Grenade launchers`, `Torpedo launchers`, `Autocannons`, `Air defense`), `Aircraft` (submenu 5 kategori: `Helicopter`, `Fighter`, `Strike fighter`, `Drone`, `Bomber`), `Unmanned Vessels` (`/uuvs`), dan `Preset` (`/presets`).
- **Aset Gambar Render Tanpa File Ikon (`RULE-06`):** `EntityImage` memuat `/assets/{ships,modules,aircraft,uuvs}/<slug>.png` dengan `onError` fallback ke permukaan gelap berlabel nama & tipe kapal tanpa broken image maupun file aset ikon eksternal.

## 🎨 Kontrak Antarmuka (Input Wajib untuk `/prototype` & Visual Contract Gate)
1. **Daftar Field Data Sah:**
   - Header `/ships`: Judul `Ships` + badge total (`257`).
   - Kartu Kapal (`CatalogCard`): segitiga rarity kiri atas (`Legendary` `#a855f7`, `Epic` `#f97316`, `Rare` `#3b82f6`, `Enhanced` `#22c55e`, `Common` `#64748b`), area render gambar `16:9` lokal, metadata `<Rarity> · <Type> · Tier <Tier>`, judul `<h2>`, tombol `View` (`/ships/[slug]`) & `Compare`.
2. **Tombol Aksi & Handler:**
   - `View`: `<Link href="/ships/[slug]">`
   - `Compare`: menyimpan/menghapus item ke `localStorage` tray sementara (tray penuh + halaman `/compare` diselesaikan di `E3-S1`, sambil memberi umpan balik aktif `In Compare` pada tombol).
   - `Load more`: menampilkan +18 kartu kapal berikutnya di sisi klien.
3. **5 State Wajib (*Satu Frame = Satu State*):**
   - *Default:* Grid 3 kolom desktop / 1 kolom mobile dengan total item dan tombol `Load more`.
   - *Loading:* Skeleton kartu gelap di batas muat awal.
   - *Empty:* Kartu kosong informatif bila hasil katalog 0.
   - *Error:* Fallback gambar gelap bersih jika file gambar render lokal belum disuplai user.
   - *Focus:* Focus ring biru `#3b82f6` jelas pada seluruh tombol & tautan navigasi.
4. **Visual Scope Lock:** Tidak membuat UI *Filter Drawer* (`E2-S2`), detail kapal (`E1-S3`), atau halaman `/compare` (`E3-S1`) pada tiket ini.

## 2. Pedagogy Review (3-Sumbu CS50)
- **Correctness:** Redirect `/` ➔ `/ships` membuat `localhost:3000` langsung masuk ke katalog Ships ala `mwstats.info`.
- **Design & Simplicity:** Satu komponen `CatalogCard` dipakai ulang nanti di `E2-S1` untuk `Modules`, `Aircraft`, dan `UUVs`.
- **Readability:** Kode komponen terpisah jelas (`AppShell`, `CatalogCard`, `EntityImage`, `ShipsCatalogClient`), bebas duplikasi.
