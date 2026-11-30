# Panduan Instalasi BelajarKu v1.0.0

BelajarKu terdiri dari dua bagian yang dipasang terpisah:

| Bagian | Tempat | Isi |
|---|---|---|
| **Backend** (server + database) | Google Apps Script di akun Google Anda | 18 berkas `.gs` + `appsscript.json` (diserahkan satu per satu) |
| **Frontend** (tampilan, PWA) | GitHub Pages | `belajarku-frontend-v1.0.0.zip` |

Waktu pemasangan ±45–60 menit. Kerjakan di laptop. Yang diperlukan: akun Google (calon pemilik aplikasi), akun GitHub, koneksi internet.

---

## A. Backend — Google Apps Script

### A1. Buat proyek
1. Masuk ke browser dengan **akun Google yang akan menjadi pemilik aplikasi** (spreadsheet, folder Drive, dan email notifikasi memakai akun ini).
2. Buka <https://script.google.com/home/projects/create>.
3. Ganti judul `Proyek tanpa judul` menjadi **BelajarKu Backend**.

### A2. Tampilkan `appsscript.json`
⚙ **Setelan proyek** → centang **Tampilkan file manifes "appsscript.json" di editor** → kembali ke **Editor**.

### A3. Tempel 19 berkas
- `appsscript.json` sudah ada → ganti seluruh isinya.
- `Kode.gs` bawaan → **Ganti nama** menjadi `Config` lalu ganti isinya dengan `Config.gs`.
- Berkas lain: **+** di samping *Berkas* → **Skrip** → beri nama (tanpa `.gs`) → tempel isi → **Ctrl+S**.

| # | Berkas | Isi |
|---|---|---|
| 1 | `appsscript.json` | Zona waktu Asia/Jakarta, izin, setelan Web App |
| 2 | `Config.gs` | Struktur 30 tabel, peran, pengaturan bawaan, daftar event notifikasi |
| 3 | `Core.gs` | Pintu API (doGet/doPost), token sesi HMAC, kunci, cache berversi, log |
| 4 | `Db.gs` | Lapisan database Google Sheets (baca/tulis batch, cache) |
| 5 | `Auth.gs` | Login ID+PIN, Google, akses darurat, pengguna, rahasia |
| 6 | `Master.gs` | Siswa, tentor, ruangan, paket, impor siswa, pendaftaran online |
| 7 | `Jadwal.gs` | Jadwal mingguan, engine anti-bentrok, saran slot, reschedule |
| 8 | `Presensi.gs` | Presensi siswa, jurnal, check-in/out tentor, QR kelas, rekap |
| 9 | `Belajar.gs` | Portal belajar: seri & episode, unggah berkas, progres, poin |
| 10 | `Nilai.gs` | Nilai & tryout, tren, rekap kelas, data rapor |
| 11 | `Tagihan.gs` | Tagihan SPP, bukti bayar, verifikasi, kuitansi ber-QR, pengingat |
| 12 | `Keuangan.gs` | Honor tentor, arus kas, laporan |
| 13 | `AI.gs` | AI Analyst (angka dihitung kode, Gemini hanya merangkum) |
| 14 | `Dashboard.gs` | Data beranda admin, tentor, wali |
| 15 | `Notifikasi.gs` | Antrean WA (Fonnte) & Email, blast per batch, deteksi nomor WA |
| 16 | `CRM.gs` | CRM kontak Nama·Email·WA |
| 17 | `Migrasi.gs` | Impor data dari spreadsheet aplikasi lama |
| 18 | `Sistem.gs` | `setupAppEnvironment`, trigger, backup, data contoh |
| 19 | `Rute.gs` | Daftar endpoint API + hak akses per peran |

> Error `… is not defined` saat menjalankan fungsi berarti ada berkas yang belum ditempel/disimpan.

### A4. Jalankan `setupAppEnvironment` (sekali)
1. Buka `Sistem.gs` → pilih fungsi **setupAppEnvironment** → **▷ Jalankan**.
2. **Tinjau izin** → pilih akun → *Google belum memverifikasi aplikasi ini* → **Lanjutan** → **Buka BelajarKu Backend (tidak aman)** → **Izinkan**. (Wajar untuk aplikasi buatan sendiri.)
3. Tunggu Log menulis **✅ Setup selesai.**

Fungsi ini membuat folder Drive `📁 BelajarKu` (BuktiBayar, Kuitansi, Materi, Backup, Exports), spreadsheet `🗃️ Database — BelajarKu` dengan 30 tabel, pengaturan bawaan, rahasia internal, dan 4 trigger. Aman dijalankan ulang (tidak menimpa data).

### A5. Catat kata sandi darurat
```
🔐 AKSES DARURAT (catat sekarang — hanya tampil sekali, ganti setelah login pertama)
   Nama pengguna : darurat
   Kata sandi    : (16 karakter acak)
```
Simpan sekarang. Lupa? Jalankan `resetAksesDarurat` untuk sandi baru.

**Opsional — coba dengan data contoh:** jalankan `isiDataContoh` untuk mengisi 14 siswa, 4 tentor, jadwal, presensi, nilai, tagihan, materi. Log mencetak ID & PIN akun tentor/wali contoh. Jangan jalankan di database produksi yang sudah berisi siswa (fungsi otomatis menolak).

### A6. Deploy sebagai Aplikasi Web
**Deploy** → **Deployment baru** → ⚙ **Aplikasi web** → Deskripsi `v1.0.0` · Jalankan sebagai **Saya** · Akses **Siapa saja** → **Deploy** → salin URL berakhiran **/exec**.

> Harus **Siapa saja** (bukan "Siapa saja yang memiliki Akun Google"). Data tetap aman: setiap permintaan diperiksa token & peran di server.

### A7. Uji koneksi
Buka `URL_EXEC?ping` di browser. Berhasil bila tampil teks yang diawali `{"success":true`.

### Rahasia — hanya di Script Properties
| Kunci | Diisi oleh |
|---|---|
| `SESSION_SECRET`, `QR_SECRET`, `EMERGENCY_*`, `SPREADSHEET_ID`, `DRIVE_ROOT_FOLDER_ID`, `FOLDER_*` | otomatis oleh setup |
| `GEMINI_API_KEY`, `FONNTE_TOKEN`, `GOOGLE_CLIENT_ID` | admin, dari menu **Pengaturan → Keamanan & Integrasi** (tampil tersamar) |

Jangan menulis token/API key di kode, di sheet, atau di `js/config.js`. Sheet `AppConfig` hanya catatan baca-saja.

---

## B. Frontend — GitHub Pages

### B1. Ekstrak ZIP & periksa folder
Ekstrak `belajarku-frontend-v1.0.0.zip`. Folder hasil ekstrak **adalah** folder repository: di dalamnya **langsung** ada `index.html`, `css/`, `js/`, `assets/`, `sw.js`, `manifest.webmanifest`. Tidak ada berkas `.gs` di sini (backend diserahkan terpisah).

### B2. Isi `js/config.js`
Buka dengan Notepad, ganti isinya:
```js
window.APP_CONFIG = { GAS_URL: 'https://script.google.com/macros/s/ID_ANDA/exec' };
```

### B3. Git (sekali per komputer)
Pasang Git (<https://git-scm.com/download/win>; Mac: `git --version`), lalu:
```bash
git config --global user.name "Nama Anda"
git config --global user.email "email-akun-github@contoh.com"
```

### B4. Buat repository
<https://github.com/new> → nama mis. `belajarku` → **Public** → **jangan** centang *Add a README* → **Create repository**.

### B5. Kirim ke GitHub — dari folder hasil ekstrak
Buka PowerShell **di folder hasil ekstrak** (ketik `powershell` di kolom alamat File Explorer). Wajib cek dulu:
```bash
dir        # Mac/Linux: ls   → index.html HARUS terlihat di daftar teratas
```
Bila yang terlihat malah sebuah folder, masuk dulu ke folder itu (`cd nama-folder`). Lalu:
```bash
git init
git add .
git commit -m "BelajarKu v1.0.0"
git branch -M main
git remote add origin https://github.com/USERNAME/belajarku.git
git push -u origin main
```
Diminta password? Gunakan **Personal Access Token** (<https://github.com/settings/tokens/new?scopes=repo>), bukan sandi akun.

### B6. Aktifkan GitHub Pages
Repository → **Settings** → **Pages** → *Source*: **Deploy from a branch** → Branch **main** / **(root)** → **Save**. Tunggu 1–2 menit. Alamat situs: `https://USERNAME.github.io/belajarku/`.

### Memperbarui situs
```bash
git add .
git commit -m "perbarui"
git push
```
Untuk rilis baru, naikkan `?v=` di `index.html` serta `VERSI` dan daftar `INTI` di `sw.js` bersamaan.

---

## C. Login Google (opsional)
1. <https://console.cloud.google.com/projectcreate> → proyek **BelajarKu**.
2. **Google Auth Platform → Branding** → isi nama & email → Audience **External** → **Publish app**.
3. **Clients → Create client** → *Web application* → **Authorized JavaScript origins**: `https://USERNAME.github.io` (tanpa nama repo, tanpa `/` di akhir) → **Create**.
4. Salin Client ID (`….apps.googleusercontent.com`) → di BelajarKu: **Pengaturan → Keamanan & Integrasi → Login dengan Google** → Simpan.

Pengguna yang emailnya terdaftar di **Pengaturan → Pengguna** (atau email wali/tentor) bisa masuk dengan tombol Google.

---

## D. Masuk pertama & setelan awal (admin)
1. Buka `https://USERNAME.github.io/belajarku/#/darurat` → nama pengguna `darurat` + sandi dari A5.
2. **Pengaturan → Keamanan & Integrasi**: ganti sandi darurat (≥12 karakter, huruf + angka). Isi bila ada: Client ID Google, API key Gemini (<https://aistudio.google.com/apikey>), token Fonnte.
3. **Pengaturan → Pengguna** → **Tambah pengguna** peran **Admin** untuk Anda sendiri (email Google / username + PIN). Akses darurat cukup disimpan sebagai cadangan.
4. **Pengaturan → Umum**: nama bimbel, cabang, alamat, telepon, rekening pembayaran, tanggal jatuh tempo SPP, target pemasukan.
5. **Data**: isi **Ruangan** → **Paket** (biaya bulanan, kuota) → **Tentor** (tarif per sesi; tombol *Akun login* membuat ID+PIN tentor) → **Siswa** (satu per satu atau **Impor Excel/CSV**; centang *Buat akun portal wali* → ID = NIS, PIN acak, bisa dikirim via WA).
6. **Jadwal → Buat jadwal baru**: bentrok tentor/ruangan/kelas ditolak otomatis dan diberi saran slot kosong.
7. **Keuangan → Terbitkan tagihan**: pilih bulan (boleh beberapa) → **Pratinjau** → **Terbitkan**.
8. Bagikan formulir pendaftaran online: `https://USERNAME.github.io/belajarku/#/daftar`.

### WhatsApp & Email
**WA & CRM → Konfigurasi**: tempel token Fonnte, nyalakan saklar WA/Email, isi WA admin, **Cek perangkat**, **Kirim tes WA**. Atur kanal & template per peristiwa di **Matriks event**. Kirim pengumuman massal lewat **Blast WA** per batch 10/20/50 dengan jeda acak (disarankan 3-8 detik).

### Pindah dari aplikasi lama (opsional)
**Pengaturan → Impor Data** → tempel URL spreadsheet lama (hanya dibaca) → **Pindai** → **Jalankan impor**. Aman diulang: jalankan sekali lagi tepat sebelum pindah untuk menarik data terbaru. Gunakan akun Google yang sama dengan pemilik aplikasi lama agar berkas Drive tetap terbaca. Sesi login tidak ikut pindah.

---

## E. Pasang di HP & desktop (PWA)
- **Android (Chrome)**: buka alamat situs → ⋮ → **Instal aplikasi**.
- **iPhone (Safari)**: **Bagikan** → **Tambahkan ke Layar Utama**.
- **Laptop (Chrome/Edge)**: ikon **Instal** di ujung kolom alamat, atau menu **Akun saya → Pasang aplikasi**.

---

## Peran & hak akses
| Peran | Bisa |
|---|---|
| **Admin** | Semua modul, verifikasi pembayaran, laporan, pengaturan, WA & CRM, AI |
| **Tentor** | Jadwal & presensi kelasnya, check-in/out (tombol atau QR), jurnal, materi (perlu verifikasi admin bila diaktifkan), nilai, honor sendiri, analisa kelasnya |
| **Wali/Siswa** | Jadwal, materi sesuai paket, progres, nilai & rapor, tagihan + unggah bukti + kuitansi, poin & lencana (SD–SMP), check-in QR |

Hak akses diperiksa di server untuk setiap permintaan.

## Trigger otomatis (dipasang oleh setup)
| Fungsi | Jadwal | Tugas |
|---|---|---|
| `prosesAntrianNotif` | tiap 1 menit | kirim antrean WA/Email, simpan log, jaga server tetap hangat, sinkron CRM |
| `tugasPagi` | 06.00 | pengingat tagihan H-3/H-0, peringatan dini siswa berisiko ke admin |
| `tugasSore` | 17.00 | pengingat jadwal besok (H-1) ke wali |
| `backupMingguan` | Minggu 02.00 | salinan spreadsheet (8 terakhir) |

Fungsi pembantu di editor: `pasangTrigger`, `matikanKeepWarm` / `nyalakanKeepWarm`, `backupSekarang`, `cekPerforma`, `resetAksesDarurat`, `rotasiSecretSesi` (mengeluarkan semua pengguna).

---

## Jika ada masalah
| Gejala | Solusi |
|---|---|
| "Konfigurasi belum lengkap" | `js/config.js` masih berisi contoh → isi URL `/exec`, lalu `git add .` → `git commit` → `git push` |
| "Server membalas tidak valid" | URL harus berakhiran `/exec` dan akses deployment **Siapa saja** |
| Situs GitHub Pages 404 | `index.html` tidak berada di root repository. Pastikan Anda push dari folder yang berisi `index.html` langsung, dan Pages memakai branch `main` / `(root)` |
| Kode backend diubah tapi tidak berubah | **Deploy → Kelola deployment → ✏ → Versi: Versi baru → Deploy** (URL tetap sama) |
| Tampilan masih versi lama | Ctrl+Shift+R; di HP tutup aplikasi lalu buka lagi |
| Tombol Google tidak muncul | Client ID belum disimpan, atau `https://USERNAME.github.io` belum ada di *Authorized JavaScript origins* |
| WA tidak terkirim | Token Fonnte, saklar WA, status perangkat (Cek perangkat), lalu **Antrean & Riwayat → Ulangi gagal** |
| Lupa sandi darurat | Jalankan `resetAksesDarurat` di editor |
| Data diedit langsung di spreadsheet tidak muncul | **Pengaturan → Sistem → Segarkan cache** |
| Lambat setelah lama tidak dipakai | Pastikan trigger `prosesAntrianNotif` aktif (keep-warm). Cek waktu respons dengan `Perf.table()` di Console browser |
