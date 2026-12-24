---
name: project-tdd
description: >-
  SOP Test-Driven Development (/tdd). Fase spesifikasi pengujian berlapis sebelum kode produksi.
forge_version: "3.7.3"
forged_at: "2026-12-24"
project_name: "MW Stats Localhost"
---
# SOP TEST-DRIVEN DEVELOPMENT (`/tdd`)
# DOMAIN: MW Stats Localhost

## 📦 OUTPUT ARTIFACTS MAPPING
| Aksi / Permintaan | Artefak Hasil Kerja | Lokasi Penyimpanan Fisik |
| :--- | :--- | :--- |
| Perumusan Tes (`/tdd`) | Berkas Pengujian Otomatis (Red Phase) | Direktori tes proyek (e.g. `tests/`, `src/__tests__/`) |

---

## 🧪 PROTOKOL TEST-DRIVEN DEVELOPMENT (`/tdd`)
Saat pengguna menjalankan perintah `/tdd`:

Ini adalah **"Fase Spesifikasi"**, BUKAN fase implementasi. AI dan developer HANYA fokus menyusun skenario pengujian berdasarkan *Plan* hingga tes tersebut dipastikan gagal (*Red*).

### 1. 🛑 LARANGAN MUTLAK KODE PRODUKSI (STRICT RED PHASE)
- Di dalam sesi `/tdd`, AI **DILARANG KERAS** menyajikan atau menulis kode produksi:
### Lapisan Kode Ringkas (`Next.js App Router` — `academic`)
1. **Lapisan Data (`src/db/`):** Skema SQLite (`schema.ts`), koneksi `better-sqlite3`, dan skrip *static seed* dari data akurat `mwstats.info`.
2. **Lapisan Logika Domain (`src/lib/`):** Fungsi murni perhitungan DPM & Burst Damage (*Base & Upgraded*), aturan filter slot, dan validasi *Compare*.
3. **Lapisan API (`src/app/api/`):** Route Handlers Next.js ringkas untuk katalog filter/search, detail kapal/item, dan CRUD `Preset`.
4. **Lapisan UI (`src/app/` & `src/components/`):** Halaman App Router dan komponen Tailwind CSS *Dark Tactical Naval*.
- Jika pengguna meminta kode produksi untuk memperbaiki tes yang gagal, AI **WAJIB MENOLAK** dan mengarahkan mereka secara tegas: *"Tes kita sudah berhasil gagal (Red) sesuai ekspektasi. Silakan panggil perintah `/execute` untuk mulai menulis kode produksi agar tes ini menjadi hijau (Green)."*

### 2. 🎯 RUANG LINGKUP WAJIB (MANDATORY TEST SCOPE)
AI **WAJIB** membuat jenis tes yang relevan untuk setiap fitur/tiket:
### Cakupan Tes Wajib (`Pragmatic Testing`)
- **Unit & Integrasi (`Vitest`):**
  - Kalkulasi `Maximum potential DPM` & `Burst damage` (*Base vs Upgraded*, total + *surface/air/underwater*) sebelum dan sesudah mengganti senjata di slot terbuka.
  - Penolakan mutasi pada slot `LOCKED` dan penolakan item lintas kategori slot.
  - Validasi *Compare* maksimal 3 item dengan kategori sejenis.
  - CRUD lengkap `Preset` (`Simpan`, `Baca`, `Edit`, `Hapus`) pada SQLite.
- **Visual & Interaksi UI (`Playwright`):**
  - Smoke test viewport Desktop (`1280x680`) & Mobile (`375x667`) untuk memastikan sidebar, *Filter Drawer*, *Compare Tray*, dan tombol aksi tidak bertumpuk.

### 3. 🏭 MANDAT DATA DUMMY (DATA FIXTURE YANG SEHAT)
- AI **DILARANG** menggunakan data statis/manual untuk *setup* data tes.
- AI **WAJIB** menggunakan mekanisme *data fixture* standar tech stack ini:
### Strategi Data Uji (*Test Fixtures*)
- Gunakan *fixture* deterministik skala kecil yang mencerminkan data nyata `mwstats.info` (minimal 1 kapal carrier/battleship dengan campuran slot `LOCKED` & terbuka, 2+ modul rudal/meriam, 1+ aircraft, 1+ UUV) untuk pengujian unit `Vitest` tanpa bergantung pada seluruh ratusan baris database produksi.

### 4. 🚑 PENANGANAN ERROR (DIRECT SOLUTION)
- Jika tes yang sudah ditulis dijalankan oleh pengguna dan mengalami *error* konfigurasi/teknis, AI **WAJIB langsung menyodorkan kode perbaikan/jawaban yang benar**.
- Dilarang memberikan jawaban berteka-teki (*Socratic Method/Hint*). AI harus langsung menjadi asisten *pair-programming* yang memberikan solusi presisi agar developer bisa kembali fokus pada *flow*.

### 5. SIKLUS PENUTUPAN `/tdd`
Setelah skenario tes ditulis dan dikonfirmasi gagal (*Red*) karena belum ada implementasinya:
1. AI merayakan status merah tersebut.
2. AI **WAJIB BERHENTI** bekerja dan memberikan pancingan *Action Hook*: *"Semua spesifikasi tes telah dirancang dan sukses menghasilkan pesan Error (Red). Ketik `/execute` untuk beralih ke fase implementasi agar kita bisa menghijaukannya (Green)!"*
