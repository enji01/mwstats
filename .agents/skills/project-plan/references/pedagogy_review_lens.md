# PANDUAN REFERENSI: PEDAGOGY REVIEW 3-SUMBU (ADAPTASI HARVARD CS50 & ZPD GUARD)
**Direktori Rujukan On-Demand untuk Profil `academic` (`/plan` & `/review`)**

> 🎓 **Tujuan (Filosofi CS50 `check50` / `design50` / `style50` + Duck Debugger `ddb`):**
> Menjaga agar rencana (`/plan`) maupun kode hasil (`/review`) tetap **benar secara fungsional, sederhana, mudah dibaca, dan berada dalam jangkauan pemahaman mahasiswa (*Zone of Proximal Development*)**. Peninjau bertindak seperti asisten lab / kakak tingkat yang ramah — bukan auditor produksi yang memaksakan jargon *concurrency* atau *over-engineering*.

---

## 🚦 1. Kriteria Pemicu & Protokol Eksekusi
- **Aktif Selektif di Profil `academic`:** Jalankan saat tiket menyentuh logika bisnis, input form/API, database, atau ≥ 4 berkas (atau saat dipicu manual). Lewati untuk ubah teks/warna kosmetik ringan.
- **Mode Eksekusi:**
  - *Jika IDE mendukung Sub-Agent read-only (`invoke_subagent` `TypeName="research"`):* Panggil pada berkas rencana/kode utuh untuk meninjau 3 sumbu di bawah secara objektif.
  - *Fallback Sekuensial:* Agen utama membaca berkas terkait dari bawah ke atas, memeriksa alur input → proses → output, lalu menyajikan hasil melalui nada ramah Mentor.

---

## 🔎 2. Tiga Sumbu Evaluasi CS50 (Untuk `/plan` & `/review`)

### Sumbu 1 — *Correctness* (`[must-fix]` — Sesuai `check50`)
* **Saat `/plan`:** Apakah setiap langkah sesuai spesifikasi tiket, tidak menyentuh modul yang dilarang, dan mencakup penanganan input kosong / tidak valid?
* **Saat `/review`:** Apakah fitur benar-benar jalan pada alur utama (*happy path*), kasus kosong/null/format salah ditangani aman tanpa crash, serta hak akses dasar (login & kepemilikan data) dijaga di server?

### Sumbu 2 — *Design & Simplicity* (`[simplicity]` — Sesuai `design50` & ZPD Guard)
* **Anti Over-Engineering (Wajib Cek):** Apakah rencana/kode memakai `Interface`, `Factory`, `Trait`, `flock()`, `SELECT ... FOR UPDATE`, *cache lock*, atau lapisan abstraksi rumit yang **belum ada 2 implementasi nyatanya**? Jika ya → tandai **`[simplicity]`** dan sarankan penyederhanaan menjadi kode datar/linear yang mudah diikuti.
* **Kontrol Alur & Duplikasi:** Apakah ada `if/else` bersarang terlalu dalam (> 3 lapis) yang bisa dirapikan dengan *early return*, atau kode *copy-paste* berulang yang lebih rapi dijadikan 1 fungsi bantu sederhana?

### Sumbu 3 — *Style & Readability* (`[readability]` — Sesuai `style50`)
* **Penamaan & Kejelasan:** Apakah nama variabel, fungsi, dan file deskriptif (*bukan `x`, `d`, `tmp`*), bebas angka ajaib (*magic numbers*) tanpa nama konstanta, dan konsisten formatnya?
* **Uji Pemahaman 2 Menit (*Student Ownership Test*):** Apakah mahasiswa semester awal bisa membaca alur fungsi ini dari atas ke bawah dan menjelaskannya saat presentasi/responsi dalam waktu ≤ 2 menit tanpa bingung?

---

## 💬 3. Format Laporan Ramah Mentor (Gaya `ddb` + Label PR CS1)
1. **Baris 1 (*Bottom Line First*):**
   `🎓 Pedagogy Review (3-Sumbu CS50): [🟢 SIAP LANJUT / 🟡 PERLU PERAPIAN RINGAN / 🔴 PERLU PERBAIKAN DASAR]`
2. **Apresiasi Terlebih Dahulu (`[praise] 🎉`):** Wajib temukan minimal 1 bagian rencana/kode yang sudah rapi atau logis untuk diapresiasi secara spesifik.
3. **Daftar Temuan Terkurasi (Maksimal 3–5 Poin Paling Berdampak, Bahasa Membumi):**
   - Kelompokkan dengan tag jelas: **`[must-fix]`** (bug logika/keamanan dasar), **`[simplicity]`** (terlalu rumit/abstrak/bersarang), **`[readability]`** (nama ambigu/format/sulit dijelaskan).
   - **Larangan Jargon Produksi:** **DILARANG** menyarankan atau menyebut *rate limiting, cache stampede, idempotency key, brute-force backoff, CRLF regex, flock(),* atau *row-level locking* kecuali topik itu memang menjadi materi inti tugas yang diminta user.
   - **Gaya Pertanyaan CS50 `ddb`:** Sertakan 1 pertanyaan pancingan ringan pada temuan kunci (mis. *"Menurutmu apa yang terjadi kalau user mengirim form dengan nama kosong?"*), lalu bungkus perbaikan objektif ke dalam 1 paket cepat (**`"Rapikan semua"`**) atau pilih opsi bila ada alternatif.
