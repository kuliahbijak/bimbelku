# BelajarKu — Frontend (PWA)

Aplikasi manajemen bimbingan belajar: jadwal anti-bentrok, presensi & jurnal, portal belajar (video/modul berseri), nilai & tryout, tagihan SPP dengan kuitansi ber-QR, honor tentor, arus kas, WhatsApp/Email & CRM, serta AI Analyst.

Folder ini adalah **root repository GitHub Pages** — `index.html` harus berada di baris teratas saat Anda menjalankan `dir`/`ls`.

## Isi folder

| Berkas | Fungsi |
|---|---|
| `index.html` | Halaman tunggal aplikasi (SPA) |
| `js/config.js` | **Satu-satunya yang Anda ubah**: tempel URL `/exec` Apps Script |
| `js/core.js` | Mesin responsif: router instan, skeleton tertunda, modal, toast |
| `js/api.js` | Pintu ke REST API (cache SWR, batch, retry, idempotensi) |
| `js/kit.js` | Komponen: form, tabel, grafik, PDF kuitansi & rapor, QR |
| `js/hal-*.js` | Halaman per modul |
| `js/vendor/` | jsPDF (MIT), qrcode-generator (MIT), SheetJS mini (Apache-2.0) — dimuat saat dibutuhkan |
| `css/app.css` | Desain (tema gelap/terang, HP & desktop) |
| `sw.js`, `manifest.webmanifest`, `assets/` | PWA: bisa dipasang di HP & desktop |

## Konfigurasi

```js
// js/config.js
window.APP_CONFIG = { GAS_URL: 'https://script.google.com/macros/s/ID_DEPLOYMENT/exec' };
```

Berkas ini **tidak boleh** berisi token, API key, atau sandi. Semua rahasia (token Fonnte, API key Gemini, Client ID Google, secret sesi) tersimpan di **Script Properties** backend dan diisi dari menu Pengaturan → Keamanan & Integrasi.

## Memperbarui situs

```bash
git add .
git commit -m "perbarui"
git push
```

Setiap rilis, naikkan `?v=` di `index.html` dan `VERSI` + daftar `INTI` di `sw.js` bersamaan agar HP pengguna mengambil versi baru.

Panduan lengkap ada di `PANDUAN-INSTALASI.md`.
