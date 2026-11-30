/* =====================================================================
 * BelajarKu — js/hal-umum.js
 * Halaman publik: masuk (ID+PIN / Google / darurat), pendaftaran online,
 * verifikasi kuitansi QR; halaman akun (PIN, tema, pasang aplikasi).
 * ===================================================================== */
(function (W, D) {
  'use strict';
  var e = MR.U.e, ik = K.ikon, UI = MR.UI;

  function heroPublik(judul, sub) {
    var s = (Sesi.boot && Sesi.boot.setting) || W._settingPublik || {};
    return '<div class="publik-kiri"><div class="baris"><span class="logo">BK</span><div class="tumpuk"><b style="font-family:var(--f-judul);font-size:17px">' + e(s.NAMA_BIMBEL || 'BelajarKu') + '</b><span style="opacity:.7;font-size:12.5px">' + e(s.CABANG || 'Bimbingan Belajar SD · SMP · SMA') + '</span></div></div>' +
      '<div><h1>' + judul + '</h1><p style="margin-top:10px">' + e(sub) + '</p></div>' +
      '<div class="dekor"><div class="kartu-pastel lav"><span class="label-caps">Jadwal</span><h4 style="margin-top:6px">Anti-bentrok otomatis</h4></div><div class="kartu-pastel mint"><span class="label-caps">Presensi</span><h4 style="margin-top:6px">Check-in QR & jurnal</h4></div>' +
      '<div class="kartu-pastel krem"><span class="label-caps">Keuangan</span><h4 style="margin-top:6px">Kuitansi ber-QR</h4></div><div class="kartu-pastel sage"><span class="label-caps">AI Analyst</span><h4 style="margin-top:6px">Peringatan dini siswa</h4></div></div></div>';
  }
  function catatanKonfig() { return Data.siapKonfig() ? '' : '<div class="catatan warn">' + ik('alert') + '<span><b>Konfigurasi belum lengkap.</b> Buka <code>js/config.js</code>, isi <code>GAS_URL</code> dengan URL <code>/exec</code> dari Apps Script, lalu unggah ulang ke GitHub.</span></div>'; }

  /* ---------- MASUK ---------- */
  MR.Router.daftar('masuk', {
    judul: 'Masuk', publik: true,
    render: function (ctx) {
      ctx.el.innerHTML = '<div class="publik"><div class="publik-kartu">' + heroPublik('Selamat datang <span style="color:#E8C79F">kembali</span>', 'Satu aplikasi untuk jadwal, presensi, portal belajar, nilai, dan SPP — untuk admin, tentor, dan orang tua.') +
        '<div class="publik-kanan">' + catatanKonfig() + '<div><h2 style="font-size:24px">Masuk ke akun Anda</h2><p class="redup" style="margin-top:4px">Gunakan ID (NIS/username/email) dan PIN yang diberikan bimbel.</p></div>' +
        '<div data-google hidden><div data-gbtn style="min-height:44px"></div><div class="baris" style="margin:14px 0 2px"><span class="pemisah tumbuh" style="margin:0"></span><span class="redup" style="font-size:12px">atau</span><span class="pemisah tumbuh" style="margin:0"></span></div></div>' +
        '<form class="form" novalidate data-form-masuk>' + K.field({ k: 'id', label: 'ID / NIS / Email', wajib: true, ph: 'mis. 260001 atau nama@email.com', attr: ' autocomplete="username" autocapitalize="none"' }) +
        K.field({ k: 'pin', label: 'PIN', tipe: 'password', wajib: true, ph: '••••••', attr: ' autocomplete="current-password"' }) +
        '<div class="fld"><button class="btn putih penuh" type="submit" style="height:46px">' + ik('arrow-right') + 'Masuk</button></div></form>' +
        '<div class="baris antara wrap" style="font-size:13px"><a href="#/daftar" class="baris rapat" style="color:var(--karamel);font-weight:700;text-decoration:none">' + ik('users', 'kecil') + 'Daftar siswa baru</a><span class="redup">Lupa PIN? Hubungi admin bimbel.</span></div></div></div></div>';
      var form = ctx.el.querySelector('[data-form-masuk]');
      form.addEventListener('submit', function (ev) {
        ev.preventDefault();
        var d = K.bacaForm(form), f = K.validasi([{ k: 'id', wajib: true }, { k: 'pin', wajib: true }], d);
        if (Object.keys(f).length) return UI.tandaiGalat(form, f);
        UI.kerja(form.querySelector('button[type=submit]'), function () { return Data.api('auth.login', { id: d.id, pin: d.pin, appUrl: K.urlApp() }, { penuh: true }); }, { form: form })
          .then(function (r) { App.masuk(r.data); UI.toast(r.message, 'ok'); }).catch(function () { });
      });
      if (Data.siapKonfig()) Data.getPublik({ action: 'auth.config' }).then(function (c) {
        W._settingPublik = c.setting;
        if (!c.googleClientId || ctx.basi()) return;
        var g = ctx.el.querySelector('[data-google]'); g.hidden = false;
        K.muatSkrip('https://accounts.google.com/gsi/client').then(function () {
          google.accounts.id.initialize({ client_id: c.googleClientId, callback: function (resp) {
            Data.api('auth.google', { credential: resp.credential, appUrl: K.urlApp() }, { penuh: true }).then(function (r) { App.masuk(r.data); UI.toast(r.message, 'ok'); }, UI.galat);
          } });
          google.accounts.id.renderButton(ctx.el.querySelector('[data-gbtn]'), { theme: 'filled_black', size: 'large', shape: 'pill', text: 'signin_with', width: 320, locale: 'id' });
        }).catch(function () { g.hidden = true; });
      }).catch(function () { });
    }
  });

  MR.Router.daftar('darurat', {
    judul: 'Akses darurat', publik: true,
    render: function (ctx) {
      ctx.el.innerHTML = '<div class="publik"><div class="panel pad" style="width:min(440px,100%)"><div class="baris" style="margin-bottom:14px"><span class="ikon-bulat bahaya">' + ik('shield') + '</span><div class="tumpuk"><h2>Akses darurat</h2><span class="redup" style="font-size:12.5px">Khusus pemilik — dibatasi 5 percobaan.</span></div></div>' + catatanKonfig() +
        '<form class="form" novalidate>' + K.field({ k: 'username', label: 'Nama pengguna', wajib: true, nilai: 'darurat', attr: ' autocomplete="username"' }) + K.field({ k: 'password', label: 'Kata sandi', tipe: 'password', wajib: true, attr: ' autocomplete="current-password"' }) +
        '<div class="fld"><button class="btn putih penuh" type="submit">' + ik('key') + 'Masuk</button></div></form><a href="#/masuk" class="redup" style="font-size:13px">← Kembali ke halaman masuk</a></div></div>';
      var form = ctx.el.querySelector('form');
      form.addEventListener('submit', function (ev) {
        ev.preventDefault(); var d = K.bacaForm(form);
        UI.kerja(form.querySelector('button'), function () { return Data.api('auth.darurat', { username: d.username, password: d.password, appUrl: K.urlApp() }, { penuh: true }); }, { form: form })
          .then(function (r) { App.masuk(r.data); UI.toast('Masuk dengan akses darurat. Segera ganti sandinya di Pengaturan → Keamanan.', 'warn', { durasi: 7000 }); }).catch(function () { });
      });
    }
  });

  /* ---------- PENDAFTARAN ONLINE (publik) ---------- */
  MR.Router.daftar('daftar', {
    judul: 'Pendaftaran Online', publik: true,
    render: function (ctx) {
      if (!Data.siapKonfig()) { ctx.el.innerHTML = '<div class="publik"><div class="panel pad">' + catatanKonfig() + '</div></div>'; return; }
      return Data.getPublik({ action: 'daftar.opsi' }).then(function (o) {
        W._settingPublik = o.setting;
        var jenjang = ctx.st.jenjang || '';
        var kartu = function (p) {
          return '<label class="kartu-pastel ' + ({ SD: 'mint', SMP: 'lav', SMA: 'krem' }[p.jenjang] || 'sage') + ' klik" style="display:flex;flex-direction:column;gap:6px;' + (p.penuh ? 'opacity:.6' : '') + '"><span class="baris antara"><span class="pill">' + e(p.jenjang + (p.kelas ? ' · Kelas ' + p.kelas : '')) + '</span><input type="radio" name="id_paket" value="' + e(p.id) + '" data-jenjang="' + e(p.jenjang) + '" style="width:18px;height:18px;accent-color:#3A3042"></span>' +
            '<h3>' + e(p.nama_paket) + '</h3><span class="redup" style="font-size:12.5px">' + e(p.deskripsi || p.jenis) + '</span><b class="angka" style="font-size:18px">' + K.rp(p.biaya_bulanan) + '<small style="font:500 12px var(--f-isi)"> /bulan</small></b>' +
            (p.biaya_pendaftaran ? '<span style="font-size:12px">Pendaftaran ' + K.rp(p.biaya_pendaftaran) + '</span>' : '') + (p.penuh ? '<span class="pill gelap">Kuota penuh — masuk daftar tunggu</span>' : p.sisa != null ? '<span style="font-size:12px">Sisa kursi: <b>' + p.sisa + '</b></span>' : '') + '</label>';
        };
        ctx.el.innerHTML = '<div class="publik" style="align-items:start"><div style="width:min(1000px,100%)" class="tumpukan">' +
          '<div class="wali-hero"><div class="baris antara wrap"><div class="tumpuk"><span class="label-caps" style="color:#E8C79F">Pendaftaran Online</span><h1 style="margin-top:6px">' + e(o.setting.NAMA_BIMBEL || 'BelajarKu') + '</h1><p class="redup" style="margin-top:6px">Isi formulir di bawah. Admin akan memverifikasi dan mengirim ID + PIN portal wali lewat WhatsApp.</p></div><a class="btn putih" href="#/masuk">' + ik('user') + 'Sudah punya akun</a></div></div>' +
          '<div class="panel pad"><div class="panel-kepala"><div><h2>1. Pilih jenjang & paket</h2><p>Paket ditampilkan sesuai jenjang.</p></div><div class="seg" data-jenjang-seg>' + ['', 'SD', 'SMP', 'SMA'].map(function (j) { return '<button type="button" data-j="' + j + '" class="' + (j === jenjang ? 'aktif' : '') + '">' + (j || 'Semua') + '</button>'; }).join('') + '</div></div>' +
          '<div class="grid g3" data-paket>' + o.paket.filter(function (p) { return !jenjang || p.jenjang === jenjang; }).map(kartu).join('') + '</div>' + (o.paket.length ? '' : UI.kosong('Belum ada paket aktif', 'Hubungi admin bimbel.')) + '<div class="fld salah" data-k="id_paket" style="margin-top:6px"><span class="galat"></span></div></div>' +
          '<div class="panel pad"><div class="panel-kepala"><div><h2>2. Data calon siswa & wali</h2><p>Nomor WhatsApp dipakai untuk informasi jadwal & tagihan.</p></div></div><form class="form" novalidate data-form>' +
          K.field({ k: 'nama_calon', label: 'Nama lengkap siswa', wajib: true, l: 'l3' }) + K.field({ k: 'jenjang', label: 'Jenjang', tipe: 'select', opsi: App.jenjangOpsi, wajib: true, l: 'l2', nilai: jenjang }) + K.field({ k: 'kelas', label: 'Kelas', wajib: true, ph: 'mis. 8', l: 'l1' }) +
          K.field({ k: 'asal_sekolah', label: 'Asal sekolah', l: 'l3' }) + K.field({ k: 'nama_wali', label: 'Nama orang tua/wali', wajib: true, l: 'l3' }) +
          K.field({ k: 'kontak', label: 'Nomor WhatsApp wali', tipe: 'tel', wajib: true, ph: '081234567890', l: 'l3' }) + K.field({ k: 'email', label: 'Email wali (opsional)', tipe: 'email', l: 'l3' }) +
          K.field({ k: 'catatan', label: 'Catatan (opsional)', tipe: 'textarea', baris: 2 }) + '<input type="text" name="website" tabindex="-1" autocomplete="off" style="position:absolute;left:-9999px" aria-hidden="true">' +
          '<div class="fld"><button class="btn karamel" type="submit" style="height:48px">' + ik('send') + 'Kirim pendaftaran</button></div></form></div></div></div>';
        var form = ctx.el.querySelector('[data-form]');
        ctx.on('click', '[data-j]', function (b) { ctx.st.jenjang = b.dataset.j; MR.Router.tampilkan({ diam: true }); });
        ctx.on('change', 'input[name=id_paket]', function (r) { var j = form.querySelector('[name=jenjang]'); if (!j.value) j.value = r.dataset.jenjang; ctx.el.querySelector('[data-k=id_paket] .galat').textContent = ''; });
        form.addEventListener('submit', function (ev) {
          ev.preventDefault();
          var d = K.bacaForm(form), pk = ctx.el.querySelector('input[name=id_paket]:checked');
          d.id_paket = pk ? pk.value : '';
          var f = K.validasi([{ k: 'nama_calon', wajib: true }, { k: 'jenjang', wajib: true }, { k: 'kelas', wajib: true }, { k: 'nama_wali', wajib: true }, { k: 'kontak', tipe: 'tel', wajib: true }, { k: 'email', tipe: 'email' }], d);
          if (!d.id_paket) { ctx.el.querySelector('[data-k=id_paket] .galat').textContent = 'Pilih salah satu paket di atas.'; ctx.el.querySelector('[data-paket]').scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
          if (Object.keys(f).length) return UI.tandaiGalat(form, f);
          UI.kerja(form.querySelector('button[type=submit]'), function () { return Data.api('daftar.kirim', d, { tulis: true, penuh: true }); }, { form: form }).then(function (r) {
            ctx.el.innerHTML = '<div class="publik"><div class="panel pad masuk" style="width:min(520px,100%);text-align:center"><div class="kosong"><div class="ik-besar" style="background:var(--ok-bg);color:var(--ok)">' + ik('check-circle', 'besar') + '</div><b style="font-size:20px">Pendaftaran terkirim!</b>' +
              '<p>Kode pendaftaran Anda:</p><div class="angka" style="font-size:30px;color:var(--karamel)">' + e(r.data.kode) + '</div><p>' + (r.data.penuh ? 'Kuota kelas sedang penuh — Anda masuk <b>daftar tunggu</b>. ' : '') + 'Admin akan menghubungi lewat WhatsApp untuk verifikasi & mengirim ID portal wali.</p>' +
              '<div class="baris" style="justify-content:center;margin-top:8px"><a class="btn" href="#/masuk">Ke halaman masuk</a><button class="btn putih" type="button" onclick="location.reload()">Daftarkan anak lain</button></div></div></div></div>';
          }).catch(function () { });
        });
      });
    }
  });

  /* ---------- KUITANSI (verifikasi QR publik) ---------- */
  MR.Router.daftar('kuitansi', {
    judul: 'Verifikasi Kuitansi', publik: true,
    render: function (ctx) {
      var kode = ctx.arg.join('/');
      if (!Data.siapKonfig()) { ctx.el.innerHTML = '<div class="publik"><div class="panel pad">' + catatanKonfig() + '</div></div>'; return; }
      return Promise.all([Data.getPublik({ action: 'kuitansi.verify', kode: kode }), kode ? K.qrSvg(K.urlApp() + '#/kuitansi/' + kode, 120) : Promise.resolve('')]).then(function (x) {
        var k = x[0], b = k.bimbel || {};
        ctx.el.innerHTML = '<div class="publik"><div class="tumpukan" style="width:min(560px,100%)"><div class="kuitansi masuk">' +
          '<div class="baris antara atas"><div class="tumpuk"><b style="font:700 18px var(--f-judul)">' + e(b.NAMA_BIMBEL || 'BelajarKu') + '</b><span style="color:#625A6A;font-size:12px">' + e(b.CABANG || '') + '</span></div>' +
          (k.valid ? '<span class="stempel sah">' + ik('check-circle', 'kecil') + 'KUITANSI SAH</span>' : '<span class="stempel palsu">' + ik('x', 'kecil') + 'TIDAK SAH</span>') + '</div><div class="garis-putus"></div>' +
          (k.valid ? '<div class="tumpuk" style="gap:6px;font-size:13.5px"><div class="baris antara"><span style="color:#625A6A">No. kuitansi</span><b class="mono">' + e(k.no) + '</b></div><div class="baris antara"><span style="color:#625A6A">Tanggal</span><span>' + K.tglJam(k.tanggal) + '</span></div>' +
            '<div class="baris antara"><span style="color:#625A6A">Siswa</span><span>' + e(k.nama) + ' · ' + e(k.kelas) + '</span></div><div class="baris antara"><span style="color:#625A6A">Metode</span><span>' + e(k.metode) + '</span></div></div><div class="garis-putus"></div>' +
            k.items.map(function (i) { return '<div class="baris antara" style="font-size:13.5px;padding:3px 0"><span>' + e(i.nama_tagihan) + '</span><b>' + K.rp(i.nominal) + '</b></div>'; }).join('') +
            (k.kelebihan ? '<div class="baris antara" style="font-size:13px;color:#625A6A"><span>Kelebihan transfer</span><span>' + K.rp(k.kelebihan) + '</span></div>' : '') +
            '<div class="garis-putus"></div><div class="baris antara"><b style="font-family:var(--f-judul)">TOTAL</b><b class="angka" style="font-size:22px">' + K.rp(k.total) + '</b></div><p style="font-size:12px;color:#625A6A;font-style:italic;margin-top:4px">' + e(K.terbilang(k.total)) + '</p>' +
            '<div class="baris" style="margin-top:14px;align-items:center"><div class="qr">' + x[1] + '</div><p style="font-size:12px;color:#625A6A">Tanda tangan digital diperiksa server ' + e(b.NAMA_BIMBEL || 'BelajarKu') + '. Nama ditampilkan tersamar untuk melindungi data siswa. Diverifikasi oleh ' + e(k.diverifikasi_oleh || '-') + '.</p></div>'
            : '<div class="catatan bahaya" style="color:#2B2230">' + ik('alert') + '<span>' + e(k.pesan || 'Kuitansi tidak dikenali.') + '</span></div>') + '</div>' +
          '<div class="baris wrap publik-aksi" style="justify-content:center">' + (k.valid && Sesi.token ? '<button class="btn putih" data-pdf>' + ik('download') + 'Unduh PDF</button>' : '') + (k.valid ? '<button class="btn" onclick="window.print()">' + ik('printer') + 'Cetak</button>' : '') + '<a class="btn hantu" href="#/' + (Sesi.token ? 'beranda' : 'masuk') + '">' + (Sesi.token ? 'Ke beranda' : 'Masuk') + '</a></div></div></div>';
        var b2 = ctx.el.querySelector('[data-pdf]'); if (b2) b2.onclick = function () { UI.kerja(b2, function () { return Data.api('kuitansi.data', { no: k.no }).then(K.pdfKuitansi); }).catch(function () { }); };
      });
    }
  });

  /* ---------- AKUN ---------- */
  MR.Router.daftar('akun', {
    judul: 'Akun saya',
    render: function (ctx) {
      var me = Sesi.me || {}, tema = D.documentElement.dataset.tema, anim = MR.Pref.ambil('animasi', 'normal');
      ctx.el.innerHTML = App.kepala({ eyebrow: ['Akun', me.peran], judul: 'Akun saya', sub: 'Profil, keamanan, tampilan, dan pemasangan aplikasi.' }) +
        '<div class="grid g2"><div class="tumpukan"><div class="panel pad"><div class="baris lebar">' + K.avatar(me.nama, 'besar', me.foto) + '<div class="tumpuk"><h2>' + e(me.nama) + '</h2><span class="redup">' + e((me.username || me.email || '') + ' · ' + me.peran) + '</span>' + (me.darurat ? '<span class="pill bahaya" style="margin-top:6px">Akses darurat</span>' : '') + '</div></div>' +
        (me.anak && me.anak.length ? '<div class="pemisah"></div><div class="label-caps" style="margin-bottom:8px">Anak terdaftar</div>' + me.anak.map(function (a) { return '<div class="daftar-item item-klik">' + K.avatar(a.nama, 'kecil') + '<div class="tumpuk tumbuh"><b>' + e(a.nama) + '</b><span class="redup" style="font-size:12px">' + e(a.jenjang + ' ' + a.kelas + ' · ' + a.nama_paket + ' · NIS ' + a.nis) + '</span></div>' + K.status(a.status) + '</div>'; }).join('') : '') +
        (me.tentor ? '<div class="pemisah"></div><div class="info-baris"><span>Mata pelajaran</span><b>' + e(me.tentor.mapel) + '</b></div>' : '') + '</div>' +
        '<div class="panel pad"><h3 style="margin-bottom:12px">Tampilan</h3><div class="info-baris"><span>Tema</span><button class="btn kecil" data-ganti-tema>' + ik(tema === 'terang' ? 'moon' : 'sun', 'kecil') + (tema === 'terang' ? 'Pakai mode gelap' : 'Pakai mode terang') + '</button></div>' +
        '<div class="info-baris"><span>Animasi</span><div class="seg kecil" data-anim>' + [['normal', 'Normal'], ['kurang', 'Kurangi'], ['mati', 'Mati']].map(function (a) { return '<button type="button" data-v="' + a[0] + '" class="' + (anim === a[0] ? 'aktif' : '') + '">' + a[1] + '</button>'; }).join('') + '</div></div>' +
        '<div class="info-baris"><span>Aplikasi di HP/laptop</span><button class="btn kecil karamel" data-pasang>' + ik('smartphone', 'kecil') + 'Pasang aplikasi</button></div></div></div>' +
        '<div class="tumpukan">' + (me.darurat ? '<div class="panel pad"><div class="catatan warn">' + ik('shield') + '<span>Anda masuk dengan akses darurat. Buat akun admin pribadi di <a href="#/pengaturan?tab=pengguna">Pengaturan → Pengguna</a> dan ganti sandi darurat di tab Keamanan.</span></div></div>' :
        '<div class="panel pad"><h3>Ganti PIN</h3><p class="redup" style="font-size:12.5px;margin:4px 0 12px">Minimal 6 karakter. Hindari tanggal lahir atau 123456.</p>' + K.form([{ k: 'lama', label: 'PIN lama', tipe: 'password', wajib: true }, { k: 'baru', label: 'PIN baru', tipe: 'password', wajib: true, l: 'l3' }, { k: 'ulang', label: 'Ulangi PIN baru', tipe: 'password', wajib: true, l: 'l3' }]) +
        '<button class="btn putih" data-a="pin" style="margin-top:12px">' + ik('key') + 'Simpan PIN</button></div>') +
        '<div class="panel pad"><h3>Keamanan sesi</h3><p class="redup" style="font-size:12.5px;margin:4px 0 12px">Keluarkan akun ini dari semua perangkat (mis. HP yang hilang).</p><div class="baris wrap"><button class="btn bahaya" data-a="semua">' + ik('logout') + 'Keluar dari semua perangkat</button><button class="btn" data-keluar>' + ik('logout') + 'Keluar</button></div></div>' +
        '<div class="panel pad"><div class="info-baris"><span>Versi aplikasi</span><b>' + e((Sesi.boot && Sesi.boot.versi) || '-') + '</b></div><div class="info-baris"><span>Kinerja</span><span class="redup" style="font-size:12px">Ketik <code>Perf.table()</code> di Console</span></div></div></div></div>';
      ctx.on('click', '[data-anim] button', function (b) { MR.Pref.simpan('animasi', b.dataset.v); D.documentElement.dataset.animasi = b.dataset.v; MR.Router.tampilkan({ diam: true }); });
      ctx.aksi({
        pin: function (b) {
          var form = ctx.el.querySelector('form'), d = K.bacaForm(form);
          if (d.baru !== d.ulang) return UI.tandaiGalat(form, { ulang: 'PIN tidak sama.' });
          UI.kerja(b, function () { return T('auth.gantiPin', { lama: d.lama, baru: d.baru }, { segarkanBoot: false }); }, { form: form }).then(function (r) { form.reset(); UI.toast(r.message, 'ok'); }).catch(function () { });
        },
        semua: function (b) { UI.konfirmasi({ judul: 'Keluar dari semua perangkat?', pesan: 'Semua sesi akun ini (termasuk perangkat ini) akan berakhir.', ok: 'Keluarkan', bahaya: true }).then(function (y) { if (y) UI.kerja(b, function () { return T('auth.keluarSemua', {}); }).then(function () { App.keluar(); }).catch(function () { }); }); }
      });
    }
  });
  D.documentElement.dataset.animasi = MR.Pref.ambil('animasi', 'normal');
})(window, document);
