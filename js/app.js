/* =====================================================================
 * BelajarKu — js/app.js
 * Kerangka aplikasi: menu per peran, penjaga rute, topbar (tab halaman,
 * cari global, notifikasi, tema, pilih anak), boot instan dari cache,
 * pemasangan PWA, prefetch menu saat idle.
 * ===================================================================== */
(function (W, D) {
  'use strict';
  var e = MR.U.e, ik = function (n, k) { return K.ikon(n, k); };
  var MENU = {
    admin: [['beranda', 'Beranda', 'home'], ['jadwal', 'Jadwal', 'calendar'], ['presensi', 'Presensi', 'clipboard'], ['belajar', 'Belajar', 'book'], ['nilai', 'Nilai', 'trending'],
      ['keuangan', 'Keuangan', 'wallet'], ['data', 'Data', 'users'], ['ai', 'AI', 'sparkles'], ['pesan', 'WA & CRM', 'message'], ['laporan', 'Laporan', 'chart'], ['pengaturan', 'Atur', 'settings']],
    tentor: [['beranda', 'Beranda', 'home'], ['jadwal', 'Jadwal', 'calendar'], ['presensi', 'Presensi', 'clipboard'], ['belajar', 'Belajar', 'book'], ['nilai', 'Nilai', 'trending'], ['honor', 'Honor', 'wallet'], ['ai', 'AI', 'sparkles']],
    wali: [['beranda', 'Beranda', 'home'], ['jadwal', 'Jadwal', 'calendar'], ['belajar', 'Belajar', 'book'], ['nilai', 'Nilai', 'trending'], ['tagihan', 'Tagihan', 'receipt']]
  };
  var BAWAH = { admin: ['beranda', 'jadwal', 'keuangan', 'data'], tentor: ['beranda', 'jadwal', 'presensi', 'belajar'], wali: ['beranda', 'jadwal', 'belajar', 'nilai', 'tagihan'] };
  var App = W.App = {};
  var promptPasang = null;

  App.setting = function () { return (Sesi.boot && Sesi.boot.setting) || {}; };
  App.ref = function () { return (Sesi.boot && Sesi.boot.ref) || { paket: [], ruangan: [], tentor: [], siswa: [] }; };
  App.dash = function () { return (Sesi.boot && Sesi.boot.dash) || {}; };
  App.peran = function () { return Sesi.peran(); };
  App.anak = function () { return (Sesi.me && Sesi.me.anak) || []; };
  App.anakAktif = function () { var a = App.anak(), p = MR.Pref.ambil('anak_' + (Sesi.me || {}).id, ''); return a.some(function (x) { return x.id === p; }) ? p : (a[0] || {}).id || ''; };
  App.namaPaket = function (id) { var p = App.ref().paket.filter(function (x) { return x.id === id; })[0]; return p ? p.nama_paket : '-'; };
  App.opsiPaket = function (filterFn) { return App.ref().paket.filter(function (p) { return p.status !== 'Nonaktif' && (!filterFn || filterFn(p)); }).map(function (p) { return { v: p.id, l: p.nama_paket + ' (' + p.jenjang + ')' }; }); };
  App.opsiTentor = function () { return (App.ref().tentor || []).filter(function (t) { return t.status !== 'Nonaktif'; }).map(function (t) { return { v: t.id, l: t.nama + ' · ' + t.mapel }; }); };
  App.opsiRuangan = function () { return App.ref().ruangan.filter(function (r) { return r.status !== 'Nonaktif'; }).map(function (r) { return { v: r.id, l: r.nama + ' (' + r.kapasitas + ')' }; }); };
  App.opsiSiswa = function (filterFn) { return (App.ref().siswa || []).filter(function (s) { return s.status === 'Aktif' && (!filterFn || filterFn(s)); }).map(function (s) { return { v: s.id, l: s.nama + ' · ' + s.jenjang + ' ' + s.kelas }; }); };
  App.panggilan = function (n) { var w = String(n || '').replace(/,.*$/, '').trim().split(/\s+/); return /^(kak|pak|bu|ibu|bapak|mas|mbak|ust|ustadz|ustadzah|wali|bunda|ayah)\.?$/i.test(w[0]) && w[1] ? w[0] + ' ' + w[1] : w[0] || ''; };
  App.jenjangOpsi = [{ v: 'SD', l: 'SD' }, { v: 'SMP', l: 'SMP' }, { v: 'SMA', l: 'SMA' }];
  App.kepala = function (o) {
    return '<div class="kepala-hal"><div class="tumpuk">' + (o.eyebrow ? '<div class="eyebrow">' + o.eyebrow.map(function (x, i) { return (i ? '<span class="sep"></span>' : '') + '<span>' + e(x) + '</span>'; }).join('') + '</div>' : '') +
      '<h1>' + e(o.judul) + '</h1>' + (o.sub ? '<p class="sub">' + e(o.sub) + '</p>' : '') + '</div>' + (o.aksi ? '<div class="aksi">' + o.aksi + '</div>' : '') + '</div>';
  };

  /* ---------- tema ---------- */
  App.terapkanTema = function () {
    var def = App.peran() === 'wali' ? 'terang' : 'gelap', t = MR.Pref.ambil('tema_' + ((Sesi.me || {}).id || 'publik'), def);
    D.documentElement.dataset.tema = t;
    var m = D.querySelector('meta[name=theme-color]'); if (m) m.content = t === 'terang' ? '#F7F4FA' : '#3A3042';
  };
  App.gantiTema = function () { var t = D.documentElement.dataset.tema === 'terang' ? 'gelap' : 'terang'; MR.Pref.simpan('tema_' + ((Sesi.me || {}).id || 'publik'), t); App.terapkanTema(); App.bangunShell(); MR.Router.tampilkan({ diam: true }); };

  /* ---------- shell ---------- */
  App.bangunShell = function () {
    var peran = App.peran(); if (!peran) return;
    var menu = MENU[peran] || [], d = App.dash(), kpi = d.kpi || {}, me = Sesi.me || {};
    var notif = { keuangan: kpi.menunggu_verifikasi, data: kpi.pendaftar_baru, jadwal: kpi.resch_menunggu, belajar: kpi.materi_menunggu, ai: kpi && d.jumlah_peringatan, tagihan: d.tagihan && d.tagihan.jumlah, presensi: d.belum_presensi && d.belum_presensi.length };
    var item = function (m, kls) { return '<a class="sb-item ' + (m[0] === 'ai' ? 'sb-ai ' : '') + (kls || '') + '" href="#/' + m[0] + '" data-menu="' + m[0] + '" title="' + e(m[1]) + '"><span class="bulat">' + ik(m[2]) + '</span><span>' + e(m[1]) + '</span>' + (notif[m[0]] ? '<i class="titik-notif"></i>' : '') + '</a>'; };
    var set = App.setting();
    D.querySelector('.sidebar').innerHTML = '<a class="logo" href="#/beranda" title="' + e(set.NAMA_BIMBEL || 'BelajarKu') + '">' + (set.LOGO_URL ? '<img src="' + e(set.LOGO_URL) + '" alt="">' : 'BK') + '</a>' +
      '<nav class="sb-nav" aria-label="Menu utama">' + menu.map(function (m) { return item(m); }).join('') + '</nav>' +
      '<div class="sb-bawah"><a href="#/akun" title="Akun saya" data-menu="akun">' + K.avatar(me.nama, '', me.foto) + '</a><button type="button" class="btn ikon hantu" data-keluar title="Keluar" aria-label="Keluar">' + ik('logout') + '</button></div>';
    var bawah = (BAWAH[peran] || []).map(function (id) { var m = menu.filter(function (x) { return x[0] === id; })[0]; return '<a href="#/' + id + '" data-menu="' + id + '">' + ik(m[2]) + '<span>' + e(m[1]) + '</span>' + (notif[id] ? '<i class="titik-notif"></i>' : '') + '</a>'; }).join('');
    if (peran !== 'wali') bawah += '<button type="button" data-menu-hp>' + ik('menu') + '<span>Menu</span></button>';
    D.querySelector('.bawah-nav').innerHTML = bawah;
    var jmlNotif = Object.keys(notif).reduce(function (a, k) { return a + (Number(notif[k]) || 0); }, 0);
    var anak = App.anak(), aktif = App.anakAktif();
    D.querySelector('.topbar').innerHTML =
      '<div class="tb-judul-hp"><button type="button" class="btn ikon hantu" data-menu-hp aria-label="Menu"' + (peran === 'wali' ? ' hidden' : '') + '>' + ik('menu') + '</button><a class="logo" href="#/beranda">BK</a><b class="potong" style="font-family:var(--f-judul)">' + e(set.NAMA_BIMBEL || 'BelajarKu') + '</b></div>' +
      '<div class="tab-hal" data-tab-hal></div>' +
      (peran !== 'wali' ? '<div class="cari cari-global" style="position:relative">' + ik('search') + '<input class="inp" id="cari-global" placeholder="Cari siswa, tentor, kelas… (tekan /)" autocomplete="off" aria-label="Cari"><div class="hasil-cari" hidden></div></div>' : '<div class="tumbuh"></div>') +
      '<div class="tb-aksi">' +
      (peran === 'wali' && anak.length ? '<select class="inp pilih-anak" data-pilih-anak aria-label="Pilih anak">' + anak.map(function (a) { return '<option value="' + e(a.id) + '"' + (a.id === aktif ? ' selected' : '') + '>' + e(a.nama.split(' ')[0] + ' (' + a.jenjang + ' ' + a.kelas + ')') + '</option>'; }).join('') + '</select>' : '') +
      (peran === 'admin' ? '<span class="pill karamel pill-siswa" style="height:38px;padding:0 16px;font-size:13px">' + ik('graduation', 'kecil') + K.angka(kpi.siswa_aktif || (App.ref().siswa || []).filter(function (s) { return s.status === 'Aktif'; }).length) + ' Siswa Aktif</span>' : '') +
      '<button type="button" class="tb-ikon" data-ganti-tema title="Ganti tema" aria-label="Ganti tema">' + ik(D.documentElement.dataset.tema === 'terang' ? 'moon' : 'sun') + '</button>' +
      '<div class="menu-tarik"><button type="button" class="tb-ikon" data-notif aria-label="Notifikasi">' + ik('bell') + (jmlNotif ? '<i class="titik-notif"></i>' : '') + '</button></div>' +
      (peran === 'admin' ? '<a class="btn putih cta" href="#/data?tab=siswa&baru=1">' + ik('plus') + 'Tambah Siswa</a>' : '') +
      '<a href="#/akun" class="tb-hp-akun" aria-label="Akun">' + K.avatar(me.nama, 'kecil', me.foto) + '</a></div>';
    var sb = D.querySelector('.sb-nav'); if (MR.Router.sekarang) MR.Shell.aktifkan(MR.Router.sekarang.id);
    pasangCari();
  };
  function itemNotif(ikon, teks, href, jenis) { return '<a href="' + href + '"><span class="ikon-bulat ' + (jenis || '') + '">' + ik(ikon) + '</span><span class="tumbuh">' + teks + '</span>' + ik('chevron-right', 'kecil') + '</a>'; }
  function isiNotif() {
    var d = App.dash(), k = d.kpi || {}, p = App.peran(), out = [];
    if (p === 'admin') {
      if (k.menunggu_verifikasi) out.push(itemNotif('receipt', '<b>' + k.menunggu_verifikasi + ' bukti bayar</b> menunggu verifikasi (' + K.rpS(k.nominal_menunggu) + ')', '#/keuangan?tab=verifikasi', 'warn'));
      if (k.pendaftar_baru) out.push(itemNotif('users', '<b>' + k.pendaftar_baru + ' pendaftar baru</b> perlu diverifikasi', '#/data?tab=pendaftaran', 'info'));
      if (k.resch_menunggu) out.push(itemNotif('swap', '<b>' + k.resch_menunggu + ' pengajuan reschedule</b>', '#/jadwal?tab=reschedule'));
      if (k.materi_menunggu) out.push(itemNotif('book', '<b>' + k.materi_menunggu + ' materi</b> menunggu verifikasi', '#/belajar?tab=verifikasi'));
      if (d.jumlah_peringatan) out.push(itemNotif('alert', '<b>' + d.jumlah_peringatan + ' siswa berisiko</b> (peringatan dini AI)', '#/ai', 'bahaya'));
    } else if (p === 'tentor') {
      if (d.belum_presensi && d.belum_presensi.length) out.push(itemNotif('clipboard', '<b>' + d.belum_presensi.length + ' sesi</b> belum diisi presensinya', '#/presensi', 'warn'));
      (d.resch || []).filter(function (r) { return r.status !== 'Menunggu'; }).slice(0, 3).forEach(function (r) { out.push(itemNotif('swap', 'Reschedule ' + K.tgl(r.tanggal_asal) + ' <b>' + r.status + '</b>', '#/jadwal', r.status === 'Disetujui' ? 'ok' : 'bahaya')); });
      if (d.materi_saya && d.materi_saya.ditolak) out.push(itemNotif('book', d.materi_saya.ditolak + ' materi dikembalikan admin', '#/belajar', 'bahaya'));
    } else {
      if (d.tagihan && d.tagihan.jumlah) out.push(itemNotif('receipt', '<b>' + d.tagihan.jumlah + ' tagihan</b> belum dibayar (' + K.rp(d.tagihan.total) + ')', '#/tagihan', 'warn'));
      (d.jadwal || []).filter(function (j) { return j.tanggal === K.hariIni(); }).forEach(function (j) { out.push(itemNotif('calendar', 'Hari ini ' + j.jam_mulai + ': <b>' + e(j.mapel) + '</b>', '#/jadwal', 'info')); });
    }
    return out.length ? out.join('') : '<div class="kosong" style="padding:18px">' + ik('check-circle') + '<b>Semua beres</b><p>Tidak ada yang perlu ditindaklanjuti.</p></div>';
  }
  function pasangCari() {
    var inp = D.getElementById('cari-global'); if (!inp) return;
    var kotak = inp.parentNode.querySelector('.hasil-cari'), fokus = -1;
    var cari = MR.U.debounce(function () {
      var q = inp.value.trim().toLowerCase(); if (q.length < 2) { kotak.hidden = true; return; }
      var r = App.ref(), hasil = [];
      (r.siswa || []).forEach(function (s) { if ((s.nama + ' ' + s.nis).toLowerCase().indexOf(q) > -1) hasil.push(['#/murid/' + s.id, K.avatar(s.nama, 'kecil'), s.nama, 'Siswa · ' + s.jenjang + ' ' + s.kelas + ' · ' + App.namaPaket(s.id_paket_aktif)]); });
      (r.tentor || []).forEach(function (t) { if (t.nama.toLowerCase().indexOf(q) > -1) hasil.push(['#/data?tab=tentor&q=' + encodeURIComponent(t.nama), K.avatar(t.nama, 'kecil'), t.nama, 'Tentor · ' + t.mapel]); });
      r.paket.forEach(function (p) { if (p.nama_paket.toLowerCase().indexOf(q) > -1) hasil.push(['#/jadwal?paket=' + p.id, '<span class="ikon-bulat">' + ik('package', 'kecil') + '</span>', p.nama_paket, 'Kelas/paket · ' + p.jumlah_siswa + ' siswa']); });
      (MENU[App.peran()] || []).forEach(function (m) { if (m[1].toLowerCase().indexOf(q) > -1) hasil.push(['#/' + m[0], '<span class="ikon-bulat">' + ik(m[2], 'kecil') + '</span>', m[1], 'Menu']); });
      kotak.innerHTML = hasil.length ? hasil.slice(0, 12).map(function (h) { return '<a href="' + h[0] + '">' + h[1] + '<span class="tumpuk"><b>' + e(h[2]) + '</b><span class="redup" style="font-size:12px">' + e(h[3]) + '</span></span></a>'; }).join('') : '<div class="redup" style="padding:12px">Tidak ditemukan.</div>';
      kotak.hidden = false; fokus = -1;
    }, 150);
    inp.addEventListener('input', cari);
    inp.addEventListener('keydown', function (ev) {
      var a = MR.qsa('a', kotak); if (!a.length) return;
      if (ev.key === 'ArrowDown') { fokus = Math.min(a.length - 1, fokus + 1); ev.preventDefault(); } else if (ev.key === 'ArrowUp') { fokus = Math.max(0, fokus - 1); ev.preventDefault(); } else if (ev.key === 'Enter') { (a[fokus] || a[0]).click(); ev.preventDefault(); return; } else return;
      a.forEach(function (x, i) { x.classList.toggle('fokus', i === fokus); });
    });
    kotak.addEventListener('click', function () { kotak.hidden = true; inp.value = ''; });
    inp.addEventListener('blur', function () { setTimeout(function () { kotak.hidden = true; }, 180); });
  }

  /* tab halaman di topbar (dari definisi halaman) */
  App.isiTab = function (r, def) {
    var w = D.querySelector('[data-tab-hal]'); if (!w) return;
    var tabs = def && def.tabs ? (typeof def.tabs === 'function' ? def.tabs() : def.tabs) : null;
    if (!tabs || !tabs.length) { w.innerHTML = ''; return; }
    var aktif = r.q.tab || tabs[0][0];
    w.innerHTML = '<div class="seg" role="tablist">' + tabs.map(function (t) { return '<a role="tab" href="#/' + r.id + '?tab=' + t[0] + '" class="' + (t[0] === aktif ? 'aktif' : '') + '">' + e(t[1]) + (t[2] ? ' <span class="lencana">' + t[2] + '</span>' : '') + '</a>'; }).join('') + '</div>';
  };
  App.tabAktif = function (ctx, def) { return ctx.q.tab || def; };
  App.tabHp = function (ctx, tabs) {
    var aktif = ctx.q.tab || tabs[0][0];
    return '<div class="tabs-garis" style="display:none" data-tab-hp>' + tabs.map(function (t) { return '<a href="#/' + ctx.id + '?tab=' + t[0] + '" class="' + (t[0] === aktif ? 'aktif' : '') + '">' + e(t[1]) + '</a>'; }).join('') + '</div>';
  };

  /* ---------- klik global ---------- */
  D.addEventListener('click', function (ev) {
    var t = ev.target.closest('[data-keluar],[data-ganti-tema],[data-notif],[data-pasang]');
    if (!t) { MR.qsa('.menu-tarik .menu-isi').forEach(function (m) { if (!ev.target.closest('.menu-tarik')) m.remove(); }); return; }
    if (t.hasAttribute('data-keluar')) MR.UI.konfirmasi({ judul: 'Keluar dari BelajarKu?', pesan: 'Anda perlu masuk lagi untuk membuka aplikasi.', ok: 'Keluar' }).then(function (y) { if (y) App.keluar(); });
    if (t.hasAttribute('data-ganti-tema')) App.gantiTema();
    if (t.hasAttribute('data-pasang')) App.pasang();
    if (t.hasAttribute('data-notif')) {
      var ada = t.parentNode.querySelector('.menu-isi'); if (ada) { ada.remove(); return; }
      t.parentNode.insertAdjacentHTML('beforeend', '<div class="menu-isi" role="menu"><div class="label-caps" style="padding:8px 10px">Perlu tindakan</div>' + isiNotif() + '</div>');
    }
  });
  D.addEventListener('change', function (ev) {
    if (ev.target.hasAttribute('data-pilih-anak')) { MR.Pref.simpan('anak_' + Sesi.me.id, ev.target.value); MR.Router.lupakan(); Data.segarkanBoot(); MR.Router.tampilkan(); }
  });
  App.keluar = function () { Sesi.hapus(); MR.Router.lupakan(); D.body.classList.remove('masuk-app'); App.terapkanTema(); MR.Router.ke('masuk'); MR.UI.toast('Anda telah keluar.', 'ok'); };

  /* ---------- sesi masuk ---------- */
  App.masuk = function (d) {
    Sesi.set(d); Data.cache.bersih();
    App.terapkanTema(); App.bangunShell(); prefetchMenu();
    MR.Router.lupakan(); MR.Router.ke('beranda', true);
  };
  App.saatBoot = function () { App.bangunShell(); };
  function segarkanSesi() {
    Data.api('auth.me', { appUrl: K.urlApp(), id_siswa: App.anakAktif() }, { diam: true }).then(function (d) {
      var lama = JSON.stringify(Sesi.boot && Sesi.boot.dash);
      Sesi.me = d.me; Sesi.boot = d.boot; Sesi.simpan(); App.bangunShell();
      if (JSON.stringify(d.boot.dash) !== lama && MR.Router.sekarang && MR.Router.sekarang.id === 'beranda') MR.Router.segarkanDiam();
    }).catch(function () { });
  }
  function prefetchMenu() {
    var p = App.peran(), bln = K.bulanIni();
    if (p === 'admin') Data.prefetch([['jadwal.list', {}], ['master.list', { entitas: 'siswa' }], ['bayar.pending', {}], ['tagihan.list', { periode: bln }], ['daftar.list', {}], ['seri.list', {}]]);
    if (p === 'tentor') Data.prefetch([['jadwal.list', {}], ['seri.list', {}], ['honor.list', { periode: bln }]]);
    if (p === 'wali') { var a = App.anakAktif(); Data.prefetch([['jadwal.list', {}], ['tagihan.milik', {}], ['seri.list', { id_siswa: a }], ['nilai.tren', { id_siswa: a }]]); }
  }

  /* ---------- PWA ---------- */
  W.addEventListener('beforeinstallprompt', function (ev) { ev.preventDefault(); promptPasang = ev; D.documentElement.classList.add('bisa-pasang'); });
  App.bisaPasang = function () { return !!promptPasang; };
  App.pasang = function () {
    if (promptPasang) { promptPasang.prompt(); promptPasang.userChoice.then(function (r) { if (r.outcome === 'accepted') MR.UI.toast('Aplikasi terpasang. Buka dari layar utama.', 'ok'); promptPasang = null; }); return; }
    var ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
    MR.UI.modal({ judul: 'Pasang BelajarKu', sempit: true, isi: '<div class="tumpuk" style="gap:12px">' + (ios ? '<p>Di iPhone/iPad: buka di <b>Safari</b> → ketuk <b>Bagikan</b> (kotak dengan panah) → <b>Tambahkan ke Layar Utama</b> → <b>Tambah</b>.</p>' :
      '<p>Di Android (Chrome): menu <b>⋮</b> → <b>Instal aplikasi</b> / <b>Tambahkan ke layar utama</b>.</p><p>Di laptop (Chrome/Edge): klik ikon <b>Instal</b> di ujung kanan kolom alamat.</p>') + '</div>' });
  };

  /* ---------- mulai ---------- */
  D.addEventListener('DOMContentLoaded', function () {
    K.pasangIkon();
    MR.monogram = 'BK';
    MR.Pref.awalan = 'bk_';
    MR.Router.awal = 'beranda';
    MR.Router.penjaga = function (r, def) {
      var publik = !!(def && def.publik);
      D.body.classList.toggle('mode-publik', publik || !Sesi.token);
      D.body.classList.toggle('masuk-app', !publik && !!Sesi.token);
      if (!publik && !Sesi.token) { MR.Router.ke('masuk', true); return true; }
      if (r.id === 'masuk' && Sesi.token) { MR.Router.ke('beranda', true); return true; }
      if (def && def.peran && def.peran.indexOf(App.peran()) === -1) { MR.Router.ke('beranda', true); return true; }
    };
    MR.Router.saatAktif = function (r, def) {
      MR.Shell.aktifkan(r.id === 'murid' ? 'data' : r.id); App.isiTab(r, def);
      D.title = (def && def.judul ? (typeof def.judul === 'function' ? def.judul() : def.judul) + ' · ' : '') + (App.setting().NAMA_BIMBEL || 'BelajarKu');
    };
    W.addEventListener('online', function () { MR.UI.toast('Koneksi kembali.', 'ok'); });
    W.addEventListener('offline', function () { MR.UI.toast('Anda sedang offline. Data terakhir tetap bisa dilihat.', 'warn'); });
    MR.mulai({ siapkan: function () {
      var ada = Sesi.muat();
      App.terapkanTema();
      if (!Data.siapKonfig()) return null;
      if (ada) { D.body.classList.add('masuk-app'); App.bangunShell(); segarkanSesi(); prefetchMenu(); }
      else Data.warmUp('pub');
      return null;
    } });
  });
})(window, document);
