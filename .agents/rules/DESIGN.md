---
trigger: model_decision
description: "Load whenever designing UI layouts, styling CSS/Tailwind/Flutter themes, selecting color tokens, typography, spacing, running /prototype, auditing visual UI quality, or recording Design Decision Records (DDR) for MW Stats Localhost."
---
<!-- forge_meta: version="3.7.3" forged_at="2026-12-24" project="MW Stats Localhost" -->
# DESIGN CONSTITUTION: MW Stats Localhost

> 🎨 **KONSTITUSI VISUAL TUNGGAL PROYEK (KHUSUS FRONTEND / FULLSTACK)**
> Dokumen ini adalah kembaran `.agents/rules/ARCHITECTURE.md` khusus ranah visual & interaksi. Seluruh perancangan di `/prototype`, penulisan komponen di `/execute`, dan verifikasi di `/review` **WAJIB** selaras dengan 7 pilar di dokumen ini agar seluruh halaman aplikasi memiliki satu jiwa visual yang utuh (*Zero Frankenstein UI & Zero AI Slop*). Meski demikian, dokumen ini bukan dogma mati: jika saat `/design-review` ditemukan cacat UX/kontras/domain berbasis bukti, AI wajib mengkritisinya dan mencatat revisi resmi melalui **DDR Log** di bawah.

---

## 1. Creative North Star & Brand Tone
- **Arah Rasa & Karakter Visual:** **Dark Tactical Naval 1:1 ala `mwstats.info`** — antarmuka katalog tempur modern bernuansa gelap tegas, padat informasi namun tetap mudah dipindai, tanpa dekorasi berlebihan.
- **Sumber Token Fisik:** Seluruh variabel CSS resmi disimpan di [`src/styles/design-tokens.css`](../../src/styles/design-tokens.css) dan diimpor ke `src/app/globals.css`.

## 2. Color Tokens & Rarity System
- **Latar & Permukaan:**
  - Kanvas Utama: `--bg-canvas` (`#0b111e`)
  - Sidebar Tetap: `--bg-sidebar` (`#111827`)
  - Kartu / Panel Statistik: `--bg-surface` (`#162032`) dengan hover `--bg-surface-hover` (`#1c2940`) dan border `--border-subtle` (`#24324a`)
- **Teks & Kontras:**
  - Teks Utama: `--text-primary` (`#f8fafc`) · Teks Sekunder: `--text-secondary` (`#94a3b8`) · Teks Redup: `--text-muted` (`#64748b`)
- **Aksi & Status:**
  - Primer (`Kustomisasi`, `Simpan Kustomisasi`, `Filter`, `Apply`): `--accent-primary` (`#3b82f6`) / hover `#2563eb`
  - Upgrade (`UP` toggle & nilai *Upgraded*): `--accent-upgrade` (`#22c55e`)
  - Destruktif (`Hapus Kustomisasi`): `--accent-danger` (`#ef4444`)
- **Warna Sudut Rarity (`Modern Warships`):**
  - **Legendary:** `#a855f7` · **Epic:** `#f97316` · **Rare:** `#3b82f6` · **Enhanced:** `#22c55e` · **Common:** `#64748b`

## 3. Typography & Tabular Numerals
- **Font UI:** Sans-serif sistem modern bersih (`Inter` / system-ui) untuk keterbacaan label statistik panjang.
- **Aturan Angka Mutlak (`tabular-nums`):** Seluruh metrik statistik (*Health, Speed, Maximum potential DPM, Burst damage, Reload time, Range, selisih Base vs Upgraded*) **WAJIB** menggunakan kelas `.tabular-nums` agar kolom angka di kartu statistik dan tabel `/compare` sejajar vertikal sempurna.

## 4. Layout, Grid, & Responsive Shell (8pt Grid)
- **Desktop (`1280×680`+):** Sidebar kiri tetap lebar `260px` (`Search`, `Ships`, submenu `Modules` [6 jenis], submenu `Aircraft` [5 jenis], `Unmanned Vessels`, dan `Preset`) + area konten utama *scrollable*.
- **Mobile (`375×667`):** Sidebar terlipat menjadi tombol *hamburger* kiri atas (`collapsible drawer`); grid kartu turun menjadi 1 kolom tanpa *horizontal overflow*.
- **Katalog Listing:** Grid 3 kolom (`grid-cols-1 md:grid-cols-2 lg:grid-cols-3`) dengan tombol `Filter` kanan atas yang membuka *Filter Drawer* di sisi kanan, serta *Sticky Bottom Compare Tray* (maks 3 item).

## 5. Component Anatomy & Button Placement (`RULE-05`)
- **Kartu Item Katalog:** Segitiga *rarity* sudut kiri atas, area render gambar lokal (`public/assets/*`), baris metadata (`Rarity · Type · Tier`), judul `<h2>`, dan 2 tombol bawah (`View`, `Compare`).
- **Posisi Tombol Aksi Kanan Atas Halaman Detail Kapal:**
  - Kapal Default (`/ships/[slug]`): `[Kustomisasi]` di sebelah kiri `[Compare]`
  - Hasil Kustomisasi Baru (`/ships/[slug]/custom`): `[Simpan Kustomisasi]` di sebelah kiri `[Compare]`
  - Detail Preset (`/presets/[id]`): `[Edit Kustomisasi]`, `[Hapus Kustomisasi]`, `[Compare]`
- **Kartu Slot Senjata (`Modules`):** Badge jumlah slot (`1X`, `2X`, `3X`, dst.) di kiri atas; slot terkunci menampilkan badge teks **`LOCKED`** yang jelas dan non-interaktif saat kustomisasi.

## 6. Interaction & 5 Mandatory UI States
Setiap layar dan komponen data interaktif wajib menangani 5 status visual:
1. **Default:** Data tampil rapi dengan kontras cukup dan sakelar `UP` jelas.
2. **Loading:** *Skeleton card* / indikator muat gelap tanpa layar putih berkedip.
3. **Empty:** Pesan jelas (mis. belum ada *Preset* tersimpan atau hasil *Filter/Search* kosong + tombol reset filter).
4. **Error:** Pesan kesalahan terbaca jelas (mis. gagal menyimpan preset atau nama preset kosong).
5. **Focus & Disabled:** *Focus ring* biru jelas (`#3b82f6`) untuk aksesibilitas keyboard; tombol `Compare` di tray non-aktif hingga minimal 2 item terpilih; slot `LOCKED` tidak memicu *hover* interaktif saat kustomisasi.

## 7. Anti-Slop & Zero Icon Asset Rules (`RULE-06`)
- **Tanpa File Aset Ikon:** Proyek ini **tidak memakai folder/file ikon bendera atau ikon dekoratif terpisah**. Gambar unit hanya bersumber dari `public/assets/{ships,modules,aircraft,uuvs}/` dengan *fallback placeholder* gelap yang bersih bila file gambar belum ditambahkan pengguna.
- **Anti-AI Slop:** Hindari gradien pelangi mencolok, teks *placeholder* `Lorem Ipsum`, atau tata letak melayang berlebihan yang menyimpang dari kerangka tegas `mwstats.info`.

---

## 8. Protokol Perubahan Desain (Design Decision Records / DDR)
Dokumen ini dikalibrasi tuntas pada **Epik 0 (Pra-Sprint Bootstrap)**. Jika di tengah pengembangan tim menyepakati perubahan besar pada palet warna, pasangan font, atau anatomi komponen inti, AI dan UI Lead **WAJIB** mencatatnya sebagai entri DDR di bawah ini (dilarang mengubah gaya visual secara sepihak di satu halaman saja!):

```markdown
### [DDR-YYYY-MM-DD]: <Judul Perubahan Visual>
- **Status:** [Disahkan / Digantikan]
- **Alasan Perubahan:** <Mengapa penyesuaian visual ini dibutuhkan?>
- **Keputusan Token / Aturan Baru:** <Rincian perubahan palet/font/radius>
- **Komponen Terdampak:** <Daftar berkas/halaman yang diselaraskan>
```

<!-- DDR_LOG_START -->
### [DDR-2026-12-25]: Kalibrasi Charcoal Matte Non-AI & Full-Bleed Card Anatomy
- **Status:** Disahkan
- **Alasan Perubahan:** Palet biru navy saturasi tinggi dan radius membulat penuh memberi kesan artifisial/template AI. Penyelarasan ke kanvas *charcoal slate* netral (`#1f262c`), permukaan *matte graphite* (`#15181c`), sudut tajam taktis (`4px`), tombol aksi terbelah 50/50 ala `mwstats.info`, label tombol `Cari`, tombol `Load more` muat-semua sekali klik, serta gambar penuh *full-bleed* (`object-cover`) membuat UI jauh lebih manusiawi dan otentik.
- **Keputusan Token / Aturan Baru:** `--bg-canvas: #1f262c`, `--bg-sidebar: #121518`, `--bg-surface: #15181c`, `--bg-inset: #27313a`, `--border-subtle: #2b333c`, `--accent-primary: #d94a3d`, `--accent-upgrade: #2eab6f`, radius kartu/tombol `4px` (`rounded`).
- **Komponen Terdampak:** `src/styles/design-tokens.css`, `src/app/globals.css`, dan seluruh komponen UI `src/components/*.tsx`.

### [DDR-2026-12-24]: Kalibrasi Awal Dark Tactical Naval 1:1 & Token Fisik
- **Status:** Disahkan
- **Alasan Perubahan:** Mengunci palet warna, skala tipografi `.tabular-nums`, tata letak grid 3 kolom, penempatan tombol kustomisasi/preset (`RULE-05`), serta aturan tanpa file aset ikon (`RULE-06`) pada fase Bootstrap Epik 0.
- **Keputusan Token / Aturan Baru:** Token CSS resmi ditetapkan di `src/styles/design-tokens.css` (canvas `#0b111e`, sidebar `#111827`, surface `#162032`, aksen `#3b82f6`, upgrade `#22c55e`, dan 5 warna *rarity*).
- **Komponen Terdampak:** `src/styles/design-tokens.css`, `src/app/globals.css`, `src/app/layout.tsx`, dan seluruh komponen UI Epik 1–3.
<!-- DDR_LOG_END -->
