---
title: "MW Stats Localhost — Custom Loadout & Compare Calculator"
template: prd-light
version: 1.0.0
description: "Product Requirements Document untuk kloning lokal mwstats.info dengan fokus katalog tempur, kustomisasi slot senjata, kalkulasi DPM & Burst (Base vs Upgraded), Preset CRUD, dan Compare hingga 3 item."
status: final
created: "2026-12-24"
updated: "2026-12-24"
---

# PRD — MW Stats Localhost (Custom Loadout & Compare)

> **Sumber Kebenaran Arsitektur Teknis:** [.agents/rules/ARCHITECTURE.md](./.agents/rules/ARCHITECTURE.md) *(dibuat pada Tahap 5)*  
> **Sumber Kebenaran Sistem Desain Visual:** [.agents/rules/DESIGN.md](./.agents/rules/DESIGN.md) *(dibuat pada Tahap 5)*  
> **Sumber Kebenaran Peta Eksekusi & Epik:** [ROADMAP.md](./ROADMAP.md)

---

## 1. Vision

**MW Stats Localhost** adalah aplikasi web pribadi yang berjalan 100% di *localhost* dengan antarmuka UI/UX semirip mungkin dengan `https://mwstats.info/ships` (*Dark Tactical Naval*). Aplikasi ini berfokus pada empat entitas tempur utama *Modern Warships*—**Ships**, **Modules** (6 kategori), **Aircraft** (5 kategori), dan **Unmanned Vessels**—dengan data statistik akurat yang disalin satu kali (*static seed*) dari `mwstats.info`.

Berbeda dari `mwstats.info` asli yang slot senjatanya bersifat *read-only* dan perbandingannya terbatas 2 item, aplikasi ini memberi kemampuan **kustomisasi persenjataan kapal** pada slot yang terbuka (*available*), menghitung ulang **Maximum Potential DPM** dan **Burst Damage** (*Sebelum & Sesudah Upgrade*), menyimpan/mengedit/menghapus **Preset** di database lokal, serta membandingkan **hingga 3 item sejenis** secara berdampingan.

---

## 2. Users and Journeys

### Aktor Sistem
| Aktor | Peran & Wewenang |
|:---|:---|
| **Personal Builder** | Aktor tunggal tanpa halaman login (`Zero-Auth Localhost`). Memiliki akses penuh untuk menjelajah katalog, memfilter/mencari item, meracik kustomisasi slot senjata kapal, membandingkan hingga 3 item, serta melakukan CRUD lengkap terhadap **Preset** tersimpan. |

### Alur Bisnis End-to-End

```mermaid
flowchart LR
    A[Buka Katalog Ships/Modules/Aircraft/UUVs] --> B[Lihat Detail Kapal Default]
    B -->|Klik Compare| C[Compare Tray max 3 Item]
    B -->|Klik Kustomisasi| D[Pilih Senjata Slot Unlocked]
    D -->|Klik Selesai| E[Statistik Baru: DPM & Burst Base/UP]
    E -->|Klik Simpan Kustomisasi| F[Simpan ke SQLite]
    F --> G[Menu Sidebar Preset]
    G -->|Buka Preset| H[Edit / Hapus / Compare Preset]
```

### User Journeys (`UJ-N`)
- **`UJ-1` (Eksplorasi & Detail Katalog):** Personal Builder membuka `/ships`, `/modules/[kategori]`, `/aircraft/[kategori]`, atau `/uuvs`, menyaring item lewat *Filter Drawer* atau *Global Search*, lalu membuka halaman detail untuk melihat karakteristik, statistik *Base vs Upgraded* (via sakelar `UP`), dan slot bawaan.
- **`UJ-2` (Kustomisasi Senjata & Evaluasi Damage):** Dari halaman detail kapal (`/ships/[slug]`), Personal Builder menekan tombol `Kustomisasi` di sebelah kiri `Compare`, mengganti senjata hanya pada slot yang tidak terkunci, lalu menekan `Selesai` untuk melihat halaman statistik hasil kustomisasi lengkap dengan **Maximum Potential DPM** dan **Burst Damage** (*Sebelum & Sesudah Upgrade*).
- **`UJ-3` (Simpan & Kelola Preset):** Dari halaman statistik hasil kustomisasi, Personal Builder menekan `Simpan Kustomisasi` (di sebelah kiri `Compare`), mengisi *Nama Preset* dan *Catatan* opsional, lalu mengaksesnya kembali kapan saja melalui menu sidebar `Preset` untuk melakukan `Edit Kustomisasi`, `Hapus Kustomisasi`, atau `Compare`.
- **`UJ-4` (Compare Hingga 3 Item):** Personal Builder menambahkan 2 hingga 3 item sejenis (*Ships/Presets*, *Modules*, *Aircraft*, atau *UUVs*) ke *Sticky Bottom Compare Tray* lalu membuka `/compare` untuk membandingkan statistik berdampingan—termasuk membandingkan kapal *default* melawan *Preset* kustomisasinya sendiri.

---

## 3. Glossary

| Istilah | Definisi Resmi dalam Proyek |
|:---|:---|
| **Base (Sebelum Upgrade)** | Nilai statistik asli kapal/modul/aircraft/UUV saat kondisi standar (`UP` tidak aktif). |
| **Upgraded (Sesudah Upgrade)** | Nilai statistik setelah seluruh peningkatan (*upgrade*) maksimal diterapkan (`UP` aktif). |
| **Maximum Potential DPM** | Total potensi *Damage Per Minute* teoretis dari seluruh slot senjata terpasang pada kapal, dirinci total dan per target (*vs surface, vs air, vs underwater*). |
| **Burst Damage** | Total akumulasi damage dalam satu kali tembakan penuh / *1 salvo* dari seluruh slot senjata terpasang pada kapal, dirinci untuk kondisi *Base* dan *Upgraded* beserta targetnya. |
| **Locked Slot** | Slot persenjataan kapal yang terkunci permanen (ditandai badge `LOCKED`); senjatanya bersifat tetap dan tidak dapat diganti saat kustomisasi. |
| **Available / Unlocked Slot** | Slot persenjataan kapal yang terbuka dan dapat diganti isinya dengan item sejenis dari katalog *Modules*, *Aircraft*, atau *Unmanned Vessels*. |
| **Preset** | Konfigurasi *loadout* hasil kustomisasi kapal yang disimpan secara permanen ke SQLite lokal dengan *Nama Preset* dan *Catatan* opsional. |
| **UUV / Unmanned Vessel** | Unit kendaraan nirawak laut/bawah air (`/uuvs`) yang dapat dipasang pada slot *Unmanned Vessel* di kapal tertentu. |

---

## 4. Rules (`RULE-N`)

- **`RULE-01` (Sumber Data Katalog Statis Akurat):** Seluruh data katalog (*Ships, 6 subkategori Modules, 5 subkategori Aircraft, Unmanned Vessels,* dan daftar slot bawaan kapal) disalin secara akurat satu kali (*static seed*) dari `mwstats.info` ke database SQLite lokal dan bersifat *read-only* di antarmuka aplikasi.
- **`RULE-02` (Rumus Kalkulasi DPM & Burst Damage Kapal):** Nilai `Maximum potential DPM` dan `Burst damage` kapal dihitung dengan mengakumulasikan seluruh slot terpasang (`Locked + Unlocked`) menggunakan rumus `Sum(Jumlah Slot × Stat Senjata Terpasang)`, dihitung secara terpisah untuk kondisi **Sebelum Upgrade (Base)** dan **Sesudah Upgrade (Upgraded)** lengkap dengan rincian *vs surface, vs air, vs underwater*.
- **`RULE-03` (Aturan Kompatibilitas & Penguncian Slot):** Slot bertanda `LOCKED` tidak dapat diubah atau dipilih ulang pada layar kustomisasi. Slot terbuka (*available*) hanya dapat diisi item dari kategori yang sama dengan tipe slot tersebut (*Missile battery*, *Cannon*, *Grenade launcher*, *Torpedo launcher*, *Autocannon*, *Air defense*, *Helicopter*, *Fighter*, *Strike fighter*, *Drone*, *Bomber*, atau *Unmanned Vessel*), disertai sakelar opsional *"Filter sesuai Tier kapal"* agar pengguna dapat membatasi atau melampaui batas Tier kapal.
- **`RULE-04` (Ruang Lingkup Compare Maksimal 3 Item):** Fitur `Compare` mendukung **2 hingga 3 item** dengan kategori yang sama dalam satu sesi perbandingan (`Ships/Presets`, `Modules`, `Aircraft`, atau `Unmanned Vessels`). Kapal *default* dan `Preset` kustomisasi berada dalam kelompok perbandingan yang sama sehingga dapat disandingkan langsung.
- **`RULE-05` (Aturan Tombol & State Preset):**
  - Halaman detail kapal default menampilkan tombol **`Kustomisasi`** di sebelah kiri tombol **`Compare`**.
  - Halaman statistik hasil kustomisasi (sebelum disimpan) menampilkan tombol **`Simpan Kustomisasi`** di sebelah kiri tombol **`Compare`**.
  - Menyimpan preset mewajibkan input **Nama Preset** dan menyediakan **Catatan** opsional.
  - Halaman statistik preset yang dibuka dari menu sidebar **`Preset`** menampilkan tombol **`Edit Kustomisasi`**, **`Hapus Kustomisasi`**, dan **`Compare`**.
- **`RULE-06` (Aset Gambar Render Lokal Tanpa File Ikon):** Gambar unit hanya dimuat dari folder aset lokal (`public/assets/ships/`, `public/assets/modules/`, `public/assets/aircraft/`, `public/assets/uuvs/`). Proyek tidak menggunakan file aset ikon bendera atau ikon dekoratif terpisah; indikator status slot terkunci menggunakan badge teks `LOCKED`.
- **`RULE-07` (Aktor Tunggal Tanpa Autentikasi):** Aplikasi berjalan khusus di *localhost* tanpa layar login, register, atau pemisahan hak akses admin.

---

## 5. Features and Requirements (`FR-N`)

### Inventaris Layar Terkunci
1. **Navigasi Global:** Sidebar gelap tetap (`Search`, `Ships`, submenu `Modules` [6 subkategori], submenu `Aircraft` [5 subkategori], `Unmanned Vessels`, dan `Preset`) + *Sticky Bottom Compare Tray* (maks 3 item).
2. **Halaman Katalog (`/ships`, `/modules/[kategori]`, `/aircraft/[kategori]`, `/uuvs`, `/search`):** Grid 3 kolom kartu item, badge *rarity*, *Filter Drawer* kanan, tombol `View` dan `Compare`.
3. **Halaman Detail Kapal Default (`/ships/[slug]`):** *Overview*, *Characteristics*, *Statistics* & *Visibility* (sakelar `UP`), *Maximum potential DPM* & *Burst damage* (*Base & Upgraded*), *Consumables*, grid *Modules* (*LOCKED* vs terbuka), serta tombol `Kustomisasi` + `Compare`.
4. **Halaman Pilih Senjata Kustomisasi (`/ships/[slug]/customize`):** Daftar slot *LOCKED* (non-aktif) dan slot terbuka (pemilih item sesuai kategori slot + *toggle* filter Tier kapal) + tombol `Selesai`.
5. **Halaman Statistik Hasil Kustomisasi (`/ships/[slug]/custom`):** Tampilan statistik kapal dengan modul terbarui, *DPM & Burst Damage* (*Base & Upgraded*) dinamis, serta tombol `Simpan Kustomisasi` + `Compare`.
6. **Halaman Daftar & Detail Preset (`/presets`, `/presets/[id]`):** Daftar preset di sidebar `Preset` dan halaman statistik preset dengan tombol `Edit Kustomisasi`, `Hapus Kustomisasi`, dan `Compare`.
7. **Halaman Detail Item Non-Kapal (`/modules/[cat]/[slug]`, `/aircraft/[cat]/[slug]`, `/uuvs/[slug]`):** Statistik lengkap dengan sakelar `UP` dan tombol `Compare`.
8. **Halaman Compare (`/compare`):** Tabel perbandingan 2–3 kolom sejenis berdampingan.

### Functional Requirements (`FR-N`)
- **`FR-01`:** Personal Builder dapat menjelajahi katalog lengkap `Ships`, `Modules` (6 subkategori), `Aircraft` (5 subkategori), dan `Unmanned Vessels` dengan data akurat dari `mwstats.info`, sidebar navigasi gelap 1:1, dan gambar render dari folder aset lokal `public/assets/*`.
- **`FR-02`:** Personal Builder dapat menyaring item menggunakan *Filter Drawer* (Tier, Type, Rarity, dan atribut terkait) serta mencari item lintas kategori melalui kotak `Search` di sidebar.
- **`FR-03`:** Personal Builder dapat membuka detail kapal bawaan (`/ships/[slug]`) untuk melihat seluruh karakteristik, statistik *Base vs Upgraded* (sakelar `UP`), `Maximum potential DPM` & `Burst damage` (*Sebelum & Sesudah Upgrade*), daftar slot *LOCKED* vs terbuka, serta tombol `Kustomisasi` dan `Compare`.
- **`FR-04`:** Personal Builder dapat membuka detail `Modules`, `Aircraft`, dan `Unmanned Vessels` untuk melihat spesifikasi lengkap beserta perubahan nilai saat sakelar `UP` diaktifkan.
- **`FR-05`:** Personal Builder dapat masuk ke layar kustomisasi (`/ships/[slug]/customize`) melalui tombol `Kustomisasi`, melihat slot `LOCKED` tetap terkunci permanen, dan memilih pengganti senjata untuk setiap slot terbuka sesuai jenis slotnya (dengan opsi *toggle* filter Tier kapal).
- **`FR-06`:** Personal Builder dapat menekan tombol `Selesai` setelah memilih senjata untuk diarahkan ke halaman statistik kapal hasil kustomisasi yang menampilkan daftar modul terbaru serta nilai `Maximum potential DPM` dan `Burst damage` (*Sebelum & Sesudah Upgrade*) yang terhitung ulang secara dinamis, dilengkapi tombol `Simpan Kustomisasi` di sebelah kiri `Compare`.
- **`FR-07`:** Personal Builder dapat menyimpan hasil kustomisasi ke database SQLite lokal melalui tombol `Simpan Kustomisasi` dengan memasukkan `Nama Preset` (wajib) dan `Catatan` (opsional).
- **`FR-08`:** Personal Builder dapat membuka menu sidebar `Preset` (`/presets`) untuk melihat daftar seluruh preset kapal tersimpan beserta ringkasan kapal dasar, DPM, dan Burst-nya.
- **`FR-09`:** Personal Builder dapat membuka detail preset (`/presets/[id]`) untuk melihat statistik lengkap preset dengan tombol `Edit Kustomisasi` (mengubah ulang slot senjata & menyimpan pembaruan), `Hapus Kustomisasi` (menghapus preset dari SQLite), dan `Compare`.
- **`FR-10`:** Personal Builder dapat memilih hingga **3 item sejenis** ke *Compare Tray* dari halaman katalog, detail kapal, hasil kustomisasi, maupun halaman preset, lalu membandingkan statistik dan slot senjatanya berdampingan di `/compare`.

---

## 6. Non-Goals & MVP Scope

- **In-Scope MVP:** Katalog 4 kategori tempur (`Ships`, `Modules`, `Aircraft`, `Unmanned Vessels`), skema SQLite + dataset awal akurat, UI *Dark Tactical Naval* 1:1 ala `mwstats.info`, kustomisasi slot terbuka, kalkulasi dinamis *DPM & Burst Damage (Base & Upgraded)*, CRUD lengkap `Preset`, dan `Compare` hingga 3 item.
- **Out-of-Scope / Ditunda:**
  - *Sinkronisasi Live Scraper Otomatis* — Data disiapkan sebagai dataset statis awal (`1B`) agar berjalan 100% lokal tanpa ketergantungan jaringan saat pemakaian rutin.
  - *Duplikat Preset & Export/Import JSON* — Ditunda dari MVP; CRUD standar (`Simpan`, `Edit`, `Hapus`) sudah mencukupi kebutuhan awal.
  - *Menu Non-Tempur `mwstats.info`* (`Camouflages`, `Skins`, `Flags`, `Titles`, `Avatars`, `Decals`, `Maps`, `Battle Pass`, `Events`, `Articles`, `Leveling`) — Dieliminasi agar fokus penuh pada kalkulasi tempur dan kustomisasi senjata.
  - *Autentikasi & Multi-User (`Login / Register`)* — Dieliminasi karena aplikasi berjalan pribadi di *localhost*.

---

## 7. Decisions & Technical Direction

- **Scale Tier (`academic`):** Dipilih karena aplikasi berjalan solo di *localhost* pribadi sehingga mengutamakan keterbacaan kode, kesederhanaan struktur, dan kecepatan iterasi fitur tanpa *over-engineering* konkurensi publik.
- **Stack (`Next.js App Router + TypeScript + Tailwind CSS + SQLite`):** Monolith 1 proses agar langsung jalan dengan satu perintah lokal, unggul untuk komponen interaktif kompleks, dan menyimpan data katalog serta preset di 1 file SQLite lokal.
- **Visual Direction (`Dark Tactical Naval 1:1`):** Mengikuti palet gelap dan tata letak `mwstats.info` agar pengguna langsung familier tanpa perlu adaptasi ulang.
- **Delegasi Detail Teknis:** Detail struktur arsitektur kode dan lapisan API didelegasikan ke `.agents/rules/ARCHITECTURE.md`; detail token warna dan komponen UI didelegasikan ke `.agents/rules/DESIGN.md`; urutan epik eksekusi didelegasikan ke `ROADMAP.md`.

---

## 8. Open Questions (`OQ-N`)

- **`OQ-01`:** `[NEEDS CLARIFICATION: Konvensi penamaan file gambar render yang akan disuplai user ke folder public/assets/<kategori>/ (misal menggunakan slug item seperti uss-gerald-r-ford-cvn-78-zlum41u2.png/.webp atau format nama sederhana) — dikonfirmasi sebelum eksekusi Epik 1.]` *(Penanggung jawab: Personal Builder)*

---

## Business Decision & Revision Log (BDR)
<!-- PRD_REVISION_LOG_START -->
- **[2026-12-24] [BDR-001 — Baseline PRD]:** Pengesahan spesifikasi produk awal hasil `/forge-constitution` Tahap 1–2.
<!-- PRD_REVISION_LOG_END -->
