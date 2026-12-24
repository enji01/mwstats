# ONBOARDING — MW Stats Localhost (Epik 0 Setup Guide)

Panduan ringkas langkah demi langkah untuk menyiapkan lingkungan lokal sebelum memulai **Epik 1** di `ROADMAP.md`. Seluruh langkah di bawah ini dieksekusi pada **Epik 0 (Bootstrap)**.

---

## 1. Verifikasi Runtime Python 3.8+ (0 `pip install`)

Seluruh skrip deterministik FORGE (`finish_lint.py`, `state_matrix_checker.py`, `classify_blast_radius.py`, `design_token_generator.py`, `changelog_generator.py`) ditulis menggunakan **Python Standard Library murni** — **tidak perlu menjalankan `pip install` apa pun**.

Verifikasi di terminal:
```powershell
python --version
```
*(Jika belum terpasang di Windows, jalankan `winget install Python.Python.3.12` dan centang **"Add Python to PATH"**, lalu buka ulang terminal; di macOS jalankan `brew install python3`).*

---

## 2. Verifikasi Node.js & Next.js Toolchain (Windows PowerShell Note)

Proyek ini berjalan sebagai monolith **Next.js (App Router + TypeScript) + Tailwind CSS + SQLite (`Drizzle ORM + better-sqlite3`)**.

Verifikasi Node.js di terminal:
```powershell
node --version
npm.cmd --version
```
> **Catatan Windows PowerShell:** Jika `npm` atau `npx` terblokir pesan *ExecutionPolicy* (`npm.ps1 cannot be loaded`), gunakan **`npm.cmd`** dan **`npx.cmd`** (contoh: `npm.cmd run dev`, `npm.cmd test`).

---

## 3. Aktivasi MCP Global dari `.agents/mcp_config.example.json`

**Penting:** Google Antigravity **hanya memuat konfigurasi MCP dari file global `~/.gemini/config/mcp_config.json`** (atau config MCP profil aktif bila menggunakan wrapper terisolasi) dan **tidak memuat otomatis dari folder repositori proyek**.

1. Buka file templat aman di repositori: [`.agents/mcp_config.example.json`](./.agents/mcp_config.example.json).
2. Salin/gabungkan entri `sqlite`, `playwright`, *(dan opsional `github` jika repositori dihubungkan ke GitHub)* ke file global **`~/.gemini/config/mcp_config.json`**.
3. Ganti `<ABSOLUTE_PROJECT_PATH>` dengan jalur absolut folder repositori lokalmu (misal `C:/Users/enzi3/Documents/mwstats`) serta `<YOUR_GITHUB_PAT>` jika mengaktifkan GitHub MCP.
4. **Dilarang keras** menanam token asli di dalam folder repositori Git (`.agents/mcp_config.json` tetap otomatis diabaikan oleh `.gitignore`).
5. **Agent-LSP (TypeScript/React):** Aktifkan dukungan Language Server TypeScript di IDE agar AI dapat melacak definisi fungsi DPM/Burst dan diagnostik `tsc`.

---

## 4. Toolchain Web UI (`Playwright Visual Smoke`) & Folder Aset Gambar

### 4.1 Playwright Visual Smoke (`1280×680` & `375×667`)
Untuk pengujian tampilan desktop & mobile pada `/review` setelah proyek Next.js diinisialisasi di Epik 0:
```powershell
npm.cmd install -D @playwright/test
npx.cmd playwright install chromium
```
*(Dengan garansi **Graceful Fallback**: jika Playwright/Chromium belum terpasang, `/review` beralih ke inspeksi kode statis tanpa memblokir progres belajarmu).*

*(Catatan: OpenAPI Spec Exporter dan Penpot MCP tidak digunakan pada proyek `academic` monolith lokal ini).*

### 4.2 Struktur Folder Aset Gambar Lokal (Tanpa File Ikon)
Sesuai aturan `RULE-06` di `PRD.md`, proyek ini **tidak memakai file aset ikon/bendera tambahan**. Cukup masukkan gambar render unit ke folder berikut saat Epik 0/1:
- `public/assets/ships/` — gambar render kapal
- `public/assets/modules/` — gambar render modul (*missile, cannon, grenade launcher, torpedo, autocannon, air defense*)
- `public/assets/aircraft/` — gambar render *aircraft* (*helicopter, fighter, strike fighter, drone, bomber*)
- `public/assets/uuvs/` — gambar render *unmanned vessels*

---

## 5. Catatan Literasi *Pedagogy Review Sub-Agent* (0 Instalasi)

Pada tiket yang menyentuh logika perhitungan, skema SQLite, atau mengubah **≥ 4 berkas** di tahap `/plan` dan `/review`, AI akan menjalankan evaluasi terstruktur **Pedagogy Review 3-Sumbu CS50 (*Correctness, Simplicity, Readability*)** dengan gaya mentoring yang ramah dan konkret. Fitur evaluasi ini berjalan otomatis di dalam pipeline Antigravity tanpa memerlukan instalasi alat tambahan apa pun di laptopmu.

---

## Langkah Berikutnya: Eksekusi Epik 0

Setelah checklist di atas siap, kamu bisa langsung meminta AI:
> **"Eksekusi Epik 0 (`E0-02`): inisialisasi proyek Next.js + SQLite, siapkan folder aset gambar, dan kalibrasi `DESIGN.md`."**
