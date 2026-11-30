/* =====================================================================
 * BelajarKu — js/hal-keuangan.js
 * Keuangan admin: tagihan (terbit massal multi-bulan per batch, koreksi,
 * batal aman, bayar tunai), verifikasi bukti (1 bukti → banyak tagihan,
 * semua-atau-tidak, kuitansi PDF ber-QR), arus kas, honor tentor,
 * potongan/beasiswa, tunggakan & pengingat H-3/H-0.
 * ===================================================================== */
(function (W, D) {
  'use strict';
  var e = MR.U.e, ik = K.ikon, UI = MR.UI;

  /* ---------- popup bukti (langsung di <body>) ---------- */
  function lihatBukti(id) {
    if (!id) return UI.toast('Tidak ada berkas bukti.', 'warn');
    var md = K.media('drive:' + id), el = D.createElement('div');
    el.className = 'lihat-bukti'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Bukti transfer');
    el.innerHTML = '<div class="bingkai"><img src="' + e(md.thumb) + '" alt="Bukti transfer" data-img><div class="baris wrap" style="justify-content:center"><a class="btn putih kecil" target="_blank" rel="noopener" href="' + e(md.buka) + '">' + ik('external', 'kecil') + 'Buka berkas asli</a><button type="button" class="btn kecil" data-tutup-bukti>' + ik('x', 'kecil') + 'Tutup</button></div></div>';
    var img = el.querySelector('[data-img]');
    img.onerror = function () { var f = D.createElement('iframe'); f.src = md.embed; f.title = 'Bukti transfer'; img.replaceWith(f); };
    var tutup = function () { el.classList.remove('buka'); D.removeEventListener('keydown', esc, true); setTimeout(function () { el.remove(); }, 250); };
    var esc = function (ev) { if (ev.key === 'Escape') { ev.stopPropagation(); tutup(); } };
    el.addEventListener('click', function (ev) { if (ev.target === el || ev.target.closest('[data-tutup-bukti]')) tutup(); });
    D.addEventListener('keydown', esc, true);
    D.body.appendChild(el); requestAnimationFrame(function () { void el.offsetWidth; el.classList.add('buka'); });
  }
  W.lihatBukti = lihatBukti;
  function unduhKuitansi(no, tombol) { return UI.kerja(tombol, function () { return Data.api('kuitansi.data', { no: no }).then(K.pdfKuitansi); }).catch(function () { }); }
  W.unduhKuitansi = unduhKuitansi;

  var TABS = [['tagihan', 'Tagihan'], ['verifikasi', 'Verifikasi'], ['kas', 'Arus Kas'], ['honor', 'Honor Tentor'], ['potongan', 'Potongan'], ['tunggakan', 'Tunggakan']];
  MR.Router.daftar('keuangan', {
    judul: 'Keuangan', kerangka: 'tabel', peran: ['admin'],
    tabs: function () { var k = App.dash().kpi || {}; return TABS.map(function (t) { return t[0] === 'verifikasi' ? [t[0], t[1], k.menunggu_verifikasi || ''] : t; }); },
    render: function (ctx) {
      var tab = ctx.q.tab || 'tagihan';
      return ({ tagihan: halTagihan, verifikasi: halVerifikasi, kas: halKas, honor: halHonor, potongan: halPotongan, tunggakan: halTunggakan }[tab] || halTagihan)(ctx);
    }
  });
  function head(ctx, judul, sub, aksi) { return App.kepala({ eyebrow: ['Modul 6', 'Keuangan & Pembayaran'], judul: judul, sub: sub, aksi: aksi }) + App.tabHp(ctx, TABS); }

  /* =================== TAGIHAN =================== */
  function halTagihan(ctx) {
    var st = ctx.st.tg = ctx.st.tg || { periode: K.bulanIni(), jenis: '' };
    return Q('tagihan.list', { periode: st.periode, jenis: st.jenis }).then(function (d) {
      if (ctx.basi()) return;
      var r = d.ringkas, persen = r.total_tagihan ? Math.round(r.total_lunas / r.total_tagihan * 100) : 0;
      ctx.el.innerHTML = head(ctx, 'Tagihan & SPP', 'Satu baris = satu siswa × satu tagihan. Terbitkan banyak bulan sekaligus; wali bebas mencicil per bulan.',
        '<button class="btn" data-a="pengingat">' + ik('bell') + 'Pengingat H-3/H-0</button><button class="btn karamel" data-a="terbit" data-kunci="n">' + ik('plus') + 'Terbitkan tagihan</button>') +
        '<div class="grid g4 kpi-baris" style="margin-bottom:18px"><div class="kartu-pastel lav kpi"><span class="label-caps">Total tagihan</span><div class="nilai">' + e(K.rpS(r.total_tagihan)) + '</div><span class="redup" style="font-size:12px">' + r.semua + ' tagihan</span></div>' +
        '<div class="kartu-pastel mint kpi"><span class="label-caps">Terkumpul</span><div class="nilai">' + e(K.rpS(r.total_lunas)) + '</div>' + K.bar(persen, 'gelap') + '<span class="redup" style="font-size:12px">' + persen + '% · ' + (r.Lunas || 0) + ' lunas</span></div>' +
        '<div class="kartu-pastel krem kpi klik" data-a="ke-verif"><span class="label-caps">Menunggu verifikasi</span><div class="nilai">' + (r['Menunggu Verifikasi'] || 0) + '</div><span class="redup" style="font-size:12px">Ketuk untuk memverifikasi →</span></div>' +
        '<div class="kartu-pastel sage kpi"><span class="label-caps">Terlambat</span><div class="nilai" style="color:#9B3B3B">' + (r.Terlambat || 0) + '</div><span class="redup" style="font-size:12px">' + e(K.rp(r.total_tunggak)) + '</span></div></div>' +
        '<div class="panel pad"><div class="baris wrap" style="margin-bottom:12px"><label class="baris rapat">Periode <input class="inp" type="month" value="' + e(st.periode) + '" data-per style="width:auto;height:38px"></label><button class="btn kecil" data-a="semua-per">' + (st.periode ? 'Semua periode' : 'Bulan ini') + '</button>' +
        '<div class="seg kecil">' + [['', 'Semua'], ['Bulanan', 'SPP Bulanan'], ['Sekali', 'Sekali bayar']].map(function (x) { return '<button type="button" data-jenis="' + x[0] + '" class="' + (st.jenis === x[0] ? 'aktif' : '') + '">' + x[1] + '</button>'; }).join('') + '</div></div><div data-tabel></div></div>';
      var tb = K.tabel(ctx.el.querySelector('[data-tabel]'), { data: d.rows, st: st.t = st.t || {}, per: 15, pilih: true, cari: 'Cari nama siswa, NIS, tagihan…', ekspor: { nama: 'Tagihan ' + (st.periode || 'semua') },
        aksiPilih: '<button class="btn mini hijau" data-a="tunai">' + ik('money', 'kecil') + 'Catat bayar tunai</button><button class="btn mini bahaya" data-a="batal">' + ik('x', 'kecil') + 'Batalkan</button>',
        filter: [{ k: 'status_tampil', label: 'Status', opsi: ['Belum Bayar', 'Terlambat', 'Menunggu Verifikasi', 'Lunas', 'Gratis', 'Batal'] }, { k: 'jenjang', label: 'Jenjang', opsi: App.jenjangOpsi }],
        klik: function (t) { detailTagihan(t); },
        kolom: [{ k: 'nama', label: 'Siswa', utama: true, render: function (t) { return '<div class="duo">' + K.avatar(t.nama, 'kecil') + '<div class="tumpuk"><span class="utama-teks">' + e(t.nama) + '</span><span class="sub-teks">' + e(t.jenjang + ' ' + t.kelas + ' · ' + t.nama_paket) + '</span></div></div>'; } },
          { k: 'nama_tagihan', label: 'Tagihan', render: function (t) { return '<b>' + e(t.nama_tagihan) + '</b><div class="sub-teks">' + e(t.kode_tagihan) + '</div>'; } },
          { k: 'nominal', label: 'Nominal', kelas: 'kanan', render: function (t) { return '<b>' + K.rp(t.nominal) + '</b>' + (t.potongan ? '<div class="sub-teks">potongan ' + K.rp(t.potongan) + '</div>' : ''); } },
          { k: 'jatuh_tempo', label: 'Jatuh tempo', render: function (t) { return e(K.tgl(t.jatuh_tempo)) + (t.telat_hari ? '<div class="sub-teks" style="color:var(--bahaya)">telat ' + t.telat_hari + ' hari</div>' : ''); } },
          { k: 'status_tampil', label: 'Status', render: function (t) { return K.status(t.status_tampil); } }] });
      ctx.on('change', '[data-per]', function (i) { st.periode = i.value; MR.Router.tampilkan({ diam: true, bingkai: true }); });
      ctx.on('click', '[data-jenis]', function (b) { st.jenis = b.dataset.jenis; MR.Router.tampilkan({ diam: true, bingkai: true }); });
      var pilihan = function () { var ids = tb.terpilih(); return d.rows.filter(function (t) { return ids.indexOf(t.id) > -1; }); };
      ctx.aksi({
        terbit: function () { wizardTerbit(); },
        'ke-verif': function () { location.hash = '#/keuangan?tab=verifikasi'; },
        'semua-per': function () { st.periode = st.periode ? '' : K.bulanIni(); MR.Router.tampilkan({ diam: true, bingkai: true }); },
        pengingat: function () { panelPengingat(); },
        batal: function () {
          var p = pilihan(); if (!p.length) return;
          K.modalForm({ judul: 'Batalkan ' + p.length + ' tagihan?', sub: 'Hanya tagihan Belum Bayar/Gratis tanpa bukti masuk yang dibatalkan. Sisanya dilewati.', sempit: true, tombol: 'Batalkan tagihan', fields: [{ k: 'alasan', label: 'Alasan', wajib: true, ph: 'mis. salah terbit' }],
            simpan: function (x) { return T('tagihan.batal', { ids: p.map(function (t) { return t.id; }), alasan: x.alasan }).then(function (r) { UI.toast(r.message, r.data.dilewati ? 'warn' : 'ok'); tb.kosongkanPilihan(); }); }, selesai: function () { MR.Router.muatUlang(); } });
        },
        tunai: function () {
          var p = pilihan().filter(function (t) { return t.status === 'Belum Bayar'; });
          if (!p.length) return UI.toast('Pilih tagihan berstatus Belum Bayar / Terlambat.', 'warn');
          if (p.some(function (t) { return t.id_siswa !== p[0].id_siswa; })) return UI.toast('Catat bayar tunai per siswa (pilih tagihan satu siswa saja).', 'warn');
          catatTunai(p, function () { tb.kosongkanPilihan(); });
        }
      });
    });
  }
  function catatTunai(p, sesudah) {
    var total = p.reduce(function (a, t) { return a + t.nominal; }, 0);
    K.modalForm({ judul: 'Catat pembayaran langsung', sub: p[0].nama + ' · ' + p.length + ' tagihan · ' + K.rp(total), tombol: 'Catat & terbitkan kuitansi',
      atas: '<div class="panel pad" style="margin-bottom:12px">' + p.map(function (t) { return '<div class="info-baris"><span>' + e(t.nama_tagihan) + '</span><b>' + K.rp(t.nominal) + '</b></div>'; }).join('') + '</div>',
      fields: [{ k: 'metode', label: 'Metode', tipe: 'select', opsi: ['Tunai', 'Transfer', 'QRIS', 'EDC'], kosong: false, l: 'l3' }, { k: 'nominal', label: 'Uang diterima', tipe: 'rupiah', nilai: total, l: 'l3' }, { k: 'no_referensi', label: 'No. referensi (opsional)' }],
      simpan: function (x) {
        return T('bayar.manual', { ids_tagihan: p.map(function (t) { return t.id; }), metode: x.metode, nominal: x.nominal, no_referensi: x.no_referensi }).then(function (r) {
          if (sesudah) sesudah();
          UI.toast(r.message, 'ok', { aksi: { label: 'Unduh kuitansi', fn: function () { unduhKuitansi(r.data.no_kuitansi); } } });
        });
      }, selesai: function () { MR.Router.muatUlang(); } });
  }
  function detailTagihan(t) {
    var bisaUbah = t.status === 'Belum Bayar' || t.status === 'Gratis';
    var m = UI.modal({ judul: t.nama_tagihan, sub: t.nama + ' · ' + t.jenjang + ' ' + t.kelas, sempit: true,
      isi: '<div class="info-baris"><span>Status</span>' + K.status(t.status_tampil) + '</div><div class="info-baris"><span>Nominal asal</span><b>' + K.rp(t.nominal_asal) + '</b></div>' + (t.potongan ? '<div class="info-baris"><span>Potongan</span><b>− ' + K.rp(t.potongan) + '</b></div><div class="info-baris"><span>Alasan</span><span>' + e(t.alasan_potongan) + '</span></div>' : '') +
        '<div class="info-baris"><span>Harus dibayar</span><b style="font-size:18px">' + K.rp(t.nominal) + '</b></div><div class="info-baris"><span>Jatuh tempo</span><b>' + e(K.tgl(t.jatuh_tempo)) + '</b></div>' + (t.tanggal_lunas ? '<div class="info-baris"><span>Lunas</span><b>' + e(K.tglJam(t.tanggal_lunas)) + '</b></div>' : '') + (t.keterangan ? '<p class="redup" style="margin-top:8px;font-size:12.5px">' + e(t.keterangan) + '</p>' : ''),
      kaki: '<a class="btn" href="#/murid/' + e(t.id_siswa) + '" data-tutup>' + ik('user') + 'Profil</a>' + (bisaUbah ? '<button class="btn" data-koreksi>' + ik('edit') + 'Koreksi</button>' : '') + (t.status === 'Belum Bayar' ? '<button class="btn hijau" data-tunai>' + ik('money') + 'Bayar tunai</button>' : '<button class="btn putih" data-tutup>Tutup</button>') });
    var kb = m.el.querySelector('[data-koreksi]'); if (kb) kb.onclick = function () { m.tutup(); K.modalForm({ judul: 'Koreksi tagihan', sub: t.nama_tagihan + ' · ' + t.nama, sempit: true, fields: [{ k: 'nominal', label: 'Nominal baru', tipe: 'rupiah', nilai: t.nominal, l: 'l3' }, { k: 'jatuh_tempo', label: 'Jatuh tempo', tipe: 'date', nilai: t.jatuh_tempo, l: 'l3' }, { k: 'alasan', label: 'Alasan koreksi', wajib: true }],
      simpan: function (x) { return T('tagihan.ubah', Object.assign({ id: t.id }, x)).then(function (r) { UI.toast(r.message, 'ok'); }); }, selesai: function () { MR.Router.muatUlang(); } }); };
    var tb = m.el.querySelector('[data-tunai]'); if (tb) tb.onclick = function () { m.tutup(); catatTunai([t]); };
  }
  function opsiBulan() { var b = K.bulanIni(), o = []; for (var i = -2; i < 10; i++) { var p = K.tambahBulan(b, i); o.push(p); } return o; }
  function wizardTerbit() {
    var st = { jenis: 'Bulanan', periode: [K.bulanIni()], sasaran: 'semua' }, hasil = null;
    var m = UI.modal({ judul: 'Terbitkan tagihan', sub: 'Pratinjau dulu — tagihan yang sudah ada tidak dibuat ganda.', lebar: true,
      isi: '<div class="seg" style="margin-bottom:14px" data-jenis-t><button type="button" data-v="Bulanan" class="aktif">SPP bulanan</button><button type="button" data-v="Sekali">Sekali bayar (modul, tryout, event)</button></div>' +
        '<div data-bulanan><span class="lbl" style="display:block;margin-bottom:8px">Bulan yang diterbitkan (boleh lebih dari satu — tetap jadi tagihan terpisah per bulan)</span><div class="cek-bulan">' + opsiBulan().map(function (p) { return '<label><input type="checkbox" name="periode" value="' + p + '"' + (p === K.bulanIni() ? ' checked' : '') + '>' + e(K.periode(p)) + '</label>'; }).join('') + '</div></div>' +
        '<div data-sekali hidden>' + K.form([{ k: 'nama', label: 'Nama tagihan', ph: 'mis. Modul Persiapan UTBK', wajib: true, l: 'l3' }, { k: 'kode', label: 'Kode unik', ph: 'MODUL-2026', wajib: true, l: 'l3' }, { k: 'nominal', label: 'Nominal per siswa', tipe: 'rupiah', wajib: true, l: 'l3' }, { k: 'jatuh_tempo', label: 'Jatuh tempo', tipe: 'date', wajib: true, l: 'l3' }]) + '</div>' +
        '<div class="pemisah"></div>' + K.form([{ k: 'sasaran', label: 'Sasaran', tipe: 'select', kosong: false, opsi: [{ v: 'semua', l: 'Semua siswa aktif' }, { v: 'paket', l: 'Satu kelas/paket' }, { v: 'jenjang', l: 'Satu jenjang' }, { v: 'terpilih', l: 'Siswa terpilih' }], l: 'l2' },
          { k: 'id_paket', label: 'Kelas / paket', tipe: 'select', opsi: App.opsiPaket(), l: 'l2' }, { k: 'jenjang', label: 'Jenjang', tipe: 'select', opsi: App.jenjangOpsi, l: 'l2' },
          { k: 'keterangan', label: 'Keterangan (opsional)', l: 'l4' }, { k: 'kirim_notif', label: 'Kirim notifikasi ke wali', tipe: 'saklar', nilai: 'YA', l: 'l2' }]).replace('<form', '<form data-umum') +
        '<div data-terpilih hidden style="margin-top:10px"><div class="cari" style="margin-bottom:8px">' + ik('search') + '<input class="inp" data-cari-s placeholder="Cari siswa…"></div><div style="max-height:220px;overflow:auto;padding:4px" data-daftar-s>' + App.opsiSiswa().map(function (o) { return '<label class="cek" style="display:flex;padding:5px 0" data-nm="' + e(o.l.toLowerCase()) + '"><input type="checkbox" name="ids" value="' + e(o.v) + '">' + e(o.l) + '</label>'; }).join('') + '</div></div>' +
        '<div data-pratinjau style="margin-top:14px"></div>',
      kaki: '<button type="button" class="btn" data-tutup>Batal</button><button type="button" class="btn" data-pratinjau-b>' + ik('eye') + 'Pratinjau</button><button type="button" class="btn karamel" data-terbit disabled>' + ik('check') + 'Terbitkan</button>' });
    var el = m.el, umum = el.querySelector('[data-umum]');
    var aturSasaran = function () { var s = umum.querySelector('[name=sasaran]').value; umum.querySelector('[data-k=id_paket]').hidden = s !== 'paket'; umum.querySelector('[data-k=jenjang]').hidden = s !== 'jenjang'; el.querySelector('[data-terpilih]').hidden = s !== 'terpilih'; };
    aturSasaran();
    var basi = function () { hasil = null; el.querySelector('[data-terbit]').disabled = true; el.querySelector('[data-pratinjau]').innerHTML = ''; };
    el.addEventListener('change', function (ev) { if (ev.target.name === 'sasaran') aturSasaran(); basi(); });
    el.querySelector('[data-cari-s]').addEventListener('input', function () { var q = this.value.toLowerCase(); MR.qsa('[data-nm]', el).forEach(function (l) { l.hidden = l.dataset.nm.indexOf(q) === -1; }); });
    el.querySelector('[data-jenis-t]').addEventListener('click', function (ev) { var b = ev.target.closest('button'); if (!b) return; st.jenis = b.dataset.v; MR.qsa('button', this).forEach(function (x) { x.classList.toggle('aktif', x === b); }); el.querySelector('[data-bulanan]').hidden = st.jenis !== 'Bulanan'; el.querySelector('[data-sekali]').hidden = st.jenis !== 'Sekali'; basi(); });
    var kumpul = function () {
      var u = K.bacaForm(umum), d = { jenis: st.jenis, sasaran: u.sasaran, id_paket: u.id_paket, jenjang: u.jenjang, keterangan: u.keterangan, kirim_notif: u.kirim_notif === 'YA' };
      if (st.jenis === 'Bulanan') d.periode = MR.qsa('[data-bulanan] input:checked', el).map(function (i) { return i.value; });
      else { var s = K.bacaForm(el.querySelector('[data-sekali] form')); Object.assign(d, s); d.periode_sekali = String(s.jatuh_tempo || '').slice(0, 7); }
      if (d.sasaran === 'terpilih') d.ids = MR.qsa('[data-daftar-s] input:checked', el).map(function (i) { return i.value; });
      return d;
    };
    el.querySelector('[data-pratinjau-b]').onclick = function () {
      var b = this, d = kumpul();
      if (d.sasaran === 'paket' && !d.id_paket) return UI.tandaiGalat(umum, { id_paket: 'Pilih kelas.' });
      if (d.sasaran === 'jenjang' && !d.jenjang) return UI.tandaiGalat(umum, { jenjang: 'Pilih jenjang.' });
      UI.kerja(b, function () { return Data.api('tagihan.calon', d); }, { form: st.jenis === 'Sekali' ? el.querySelector('[data-sekali] form') : el }).then(function (h) {
        hasil = { d: d, h: h };
        el.querySelector('[data-pratinjau]').innerHTML = '<div class="grid g3"><div class="kartu-pastel mint"><span class="label-caps">Tagihan baru</span><div class="angka" style="font-size:28px;font-weight:700">' + K.angka(h.baru) + '</div></div><div class="kartu-pastel sage"><span class="label-caps">Sudah ada (dilewati)</span><div class="angka" style="font-size:28px;font-weight:700">' + K.angka(h.sudah_ada) + '</div></div><div class="kartu-pastel krem"><span class="label-caps">Total nominal baru</span><div class="angka" style="font-size:22px;font-weight:700">' + e(K.rp(h.nominal)) + '</div></div></div>' +
          (h.rows.length ? '<div class="tabel-wadah" style="margin-top:12px;max-height:240px;overflow:auto"><table class="tabel"><thead><tr><th>Siswa</th><th>Tagihan</th><th class="kanan">Nominal</th><th>Status</th></tr></thead><tbody>' + h.rows.slice(0, 60).map(function (x) { return '<tr><td>' + e(x.nama) + '<div class="sub-teks">' + e(x.kelas) + '</div></td><td>' + e(x.nama_tagihan) + '</td><td class="kanan">' + K.rp(x.nominal) + (x.potongan ? '<div class="sub-teks">' + e(x.alasan_potongan) + '</div>' : '') + '</td><td>' + (x.ada ? K.pill('Sudah ada') : K.pill('Baru', 'ok')) + '</td></tr>'; }).join('') + '</tbody></table></div>' + (h.total > 60 ? '<p class="redup" style="font-size:12px;margin-top:6px">…dan ' + (h.total - 60) + ' baris lain.</p>' : '') : '<p class="redup" style="margin-top:10px">Tidak ada siswa yang cocok.</p>');
        el.querySelector('[data-terbit]').disabled = !h.baru;
      }).catch(function () { });
    };
    el.querySelector('[data-terbit]').onclick = function () {
      if (!hasil) return; var b = this, d = hasil.d, total = hasil.h.baru;
      var pr = UI.proses('Menerbitkan ' + K.angka(total) + ' tagihan', ['Menulis tagihan ke database', 'Mengantrekan notifikasi wali', 'Selesai']);
      var jumlah = 0;
      var langkah = function (mulai) { return T('tagihan.terbit', Object.assign({}, d, { mulai: mulai }), { segarkanBoot: false }).then(function (r) { jumlah += r.data.terbit; if (r.data.lanjut != null) return langkah(r.data.lanjut); return r; }); };
      UI.kerja(b, function () { return langkah(0); }, { diam: true }).then(function () {
        pr.langkah(1); pr.langkah(2); setTimeout(function () { pr.selesai(); m.tutup(); UI.toast(K.angka(jumlah) + ' tagihan berhasil terbit.', 'ok'); Data.segarkanBoot(); MR.Router.muatUlang(); }, 500);
      }).catch(function (er) { pr.gagal(); UI.galat(er); if (jumlah) { UI.toast(jumlah + ' tagihan sudah terbit sebelum galat. Ulangi pratinjau — yang sudah ada otomatis dilewati.', 'warn'); MR.Router.muatUlang(); } });
    };
  }
  function panelPengingat() {
    Data.api('reminder.preview', {}).then(function (p) {
      var daftar = function (a) { return a.length ? a.map(function (x) { return '<div class="info-baris"><span>' + e(x.nama) + ' <small class="redup">(' + e(x.wali || 'wali') + ')</small></span><b>' + K.rp(x.total) + '</b></div>'; }).join('') : '<p class="redup">Tidak ada.</p>'; };
      var m = UI.modal({ judul: 'Pengingat tagihan', sub: 'Otomatis berjalan setiap pagi pukul 06.00. Bisa juga dijalankan sekarang (yang sudah dikirim tidak dikirim ulang).',
        isi: '<div class="grid g2"><div class="panel pad"><h3 style="margin-bottom:8px">H-3 (jatuh tempo ' + e(K.tgl(K.tambahHari(K.hariIni(), 3))) + ')</h3>' + daftar(p.H3) + '</div><div class="panel pad"><h3 style="margin-bottom:8px">H-0 (jatuh tempo hari ini)</h3>' + daftar(p.H0) + '</div></div>',
        kaki: '<button class="btn" data-tutup>Tutup</button><button class="btn karamel" data-jalan' + (p.H3.length + p.H0.length ? '' : ' disabled') + '>' + ik('send') + 'Kirim sekarang</button>' });
      m.el.querySelector('[data-jalan]').onclick = function () { UI.kerja(this, function () { return T('reminder.run', {}); }).then(function (r) { UI.toast(r.message, 'ok'); m.tutup(); }).catch(function () { }); };
    }, UI.galat);
  }

  /* =================== VERIFIKASI =================== */
  function kartuGrup(g, admin) {
    return '<div class="panel pad"><div class="baris" style="align-items:flex-start;gap:14px">' + (g.bukti ? '<button type="button" class="bukti-mini" data-bukti="' + e(g.bukti) + '" aria-label="Lihat bukti"><img src="' + e(K.media('drive:' + g.bukti).thumb) + '" alt="" loading="lazy" onerror="this.replaceWith(document.createTextNode(\'Lihat\'))"></button>' : '<span class="bukti-mini">' + ik('money') + '</span>') +
      '<div class="tumpuk tumbuh" style="gap:4px"><div class="baris antara wrap"><b style="font-size:15px">' + e(g.siswa) + '</b>' + K.status(g.status) + '</div><span class="redup" style="font-size:12.5px">' + e(K.tglJam(g.tanggal)) + ' · ' + e(g.metode) + (g.no_referensi ? ' · Ref ' + e(g.no_referensi) : '') + '</span>' +
      g.items.map(function (it) { return '<div class="info-baris" style="padding:4px 0"><span>' + e(it.nama_tagihan) + '</span><span>' + K.rp(it.nominal) + '</span></div>'; }).join('') +
      (g.kelebihan ? '<div class="info-baris" style="padding:4px 0"><span>Kelebihan transfer</span><span>' + K.rp(g.kelebihan) + '</span></div>' : '') + '<div class="info-baris"><b>Total ditransfer</b><b style="font-size:17px">' + K.rp(g.dibayar) + '</b></div>' +
      (g.alasan_tolak ? '<div class="catatan bahaya">' + ik('alert') + '<span>' + e(g.alasan_tolak) + '</span></div>' : '') +
      (g.no_kuitansi ? '<div class="baris wrap" style="margin-top:6px"><span class="pill ok">' + ik('receipt', 'kecil') + e(g.no_kuitansi) + '</span><button class="btn mini" data-kw="' + e(g.no_kuitansi) + '">' + ik('download', 'kecil') + 'PDF</button></div>' : '') +
      (admin && g.status === 'Menunggu' ? '<div class="baris" style="margin-top:10px"><button class="btn hijau" style="flex:1" data-terima="' + e(g.grup) + '">' + ik('check') + 'Verifikasi & terbitkan kuitansi</button><button class="btn bahaya" data-tolak-b="' + e(g.grup) + '">Tolak</button></div>' : '') + '</div></div></div>';
  }
  W.kartuGrupBayar = kartuGrup;
  function halVerifikasi(ctx) {
    var st = ctx.st.vf = ctx.st.vf || { mode: 'antre' };
    var muat = st.mode === 'antre' ? Q('bayar.pending', {}, { segar: 10000 }) : Q('bayar.riwayat', { dari: K.tambahHari(K.hariIni(), -60) });
    return muat.then(function (rows) {
      if (ctx.basi()) return;
      var total = rows.reduce(function (a, g) { return a + g.dibayar; }, 0);
      ctx.el.innerHTML = head(ctx, st.mode === 'antre' ? 'Verifikasi pembayaran' : 'Riwayat pembayaran', st.mode === 'antre' ? rows.length + ' bukti menunggu (' + K.rp(total) + '). Satu klik memverifikasi semua tagihan dalam bukti tersebut.' : '60 hari terakhir.',
        '<div class="seg"><button type="button" data-mode="antre" class="' + (st.mode === 'antre' ? 'aktif' : '') + '">Antrean</button><button type="button" data-mode="riwayat" class="' + (st.mode === 'riwayat' ? 'aktif' : '') + '">Riwayat</button></div>') +
        (st.mode === 'antre' ? (rows.length ? '<div class="grid g2">' + rows.map(function (g) { return kartuGrup(g, true); }).join('') + '</div>' : '<div class="panel pad">' + UI.kosong('Antrean kosong', 'Semua bukti pembayaran sudah diproses.', '', 'check-circle') + '</div>') : '<div class="panel pad" data-tabel></div>');
      if (st.mode === 'riwayat') K.tabel(ctx.el.querySelector('[data-tabel]'), { data: rows, kunci: 'grup', per: 15, st: st.t = st.t || {}, ekspor: { nama: 'Riwayat pembayaran' }, filter: [{ k: 'status', label: 'Status', opsi: ['Menunggu', 'Terverifikasi', 'Ditolak'] }, { k: 'metode', label: 'Metode', opsi: ['Transfer', 'Tunai', 'QRIS', 'EDC'] }],
        kolom: [{ k: 'tanggal', label: 'Tanggal', render: function (g) { return '<span class="sub-teks">' + e(K.tglJam(g.tanggal)) + '</span>'; } }, { k: 'siswa', label: 'Siswa', utama: true, render: function (g) { return '<span class="utama-teks">' + e(g.siswa) + '</span><div class="sub-teks">' + e(g.items.map(function (i) { return i.nama_tagihan; }).join(', ')) + '</div>'; }, nilaiEkspor: function (g) { return g.siswa; } },
          { k: 'dibayar', label: 'Total', kelas: 'kanan', render: function (g) { return '<b>' + K.rp(g.dibayar) + '</b>'; } }, { k: 'metode', label: 'Metode' }, { k: 'status', label: 'Status', render: function (g) { return K.status(g.status); } },
          { k: 'no_kuitansi', label: 'Kuitansi', render: function (g) { return g.no_kuitansi ? '<button class="btn mini" data-kw="' + e(g.no_kuitansi) + '">' + ik('download', 'kecil') + e(g.no_kuitansi) + '</button>' : (g.bukti ? '<button class="btn mini" data-bukti="' + e(g.bukti) + '">' + ik('image', 'kecil') + 'Bukti</button>' : '-'); } }] });
      ctx.on('click', '[data-mode]', function (b) { st.mode = b.dataset.mode; MR.Router.tampilkan({ diam: true, bingkai: true }); });
      ctx.on('click', '[data-bukti]', function (b) { lihatBukti(b.dataset.bukti); });
      ctx.on('click', '[data-kw]', function (b) { unduhKuitansi(b.dataset.kw, b); });
      ctx.on('click', '[data-terima]', function (b) {
        UI.kerja(b, function () { return T('bayar.verifikasi', { grup: b.dataset.terima, terima: true }); }).then(function (r) {
          UI.toast(r.message, 'ok', { aksi: { label: 'Unduh kuitansi', fn: function () { unduhKuitansi(r.data.no_kuitansi); } }, durasi: 7000 });
          MR.Router.muatUlang();
        }).catch(function () { });
      });
      ctx.on('click', '[data-tolak-b]', function (b) {
        K.modalForm({ judul: 'Tolak bukti pembayaran', sub: 'Semua tagihan dalam bukti ini kembali ke Belum Bayar. Wali diberi tahu alasannya.', sempit: true, tombol: 'Tolak bukti',
          fields: [{ k: 'alasan', label: 'Alasan', tipe: 'select', opsi: ['Nominal tidak sesuai', 'Bukti tidak terbaca / buram', 'Transfer belum masuk ke rekening', 'Bukti bukan untuk tagihan ini'], kosong: false }, { k: 'detail', label: 'Keterangan tambahan', tipe: 'textarea', baris: 2 }],
          simpan: function (x) { return T('bayar.verifikasi', { grup: b.dataset.tolakB, terima: false, alasan: x.alasan + (x.detail ? ' — ' + x.detail : '') }).then(function (r) { UI.toast(r.message, 'ok'); }); }, selesai: function () { MR.Router.muatUlang(); } });
      });
    });
  }

  /* =================== ARUS KAS =================== */
  function halKas(ctx) {
    var st = ctx.st.kas = ctx.st.kas || { dari: K.bulanIni() + '-01', sampai: K.hariIni() };
    return Q('kas.list', { dari: st.dari, sampai: st.sampai }).then(function (d) {
      if (ctx.basi()) return;
      var tren = (App.dash().kas_tren || []);
      ctx.el.innerHTML = head(ctx, 'Arus kas', 'Pemasukan SPP & honor tercatat otomatis saat diverifikasi/dibayar. Tambahkan pengeluaran operasional secara manual.', '<button class="btn karamel" data-a="tambah" data-kunci="n">' + ik('plus') + 'Catat kas</button>') +
        '<div class="grid g3 kpi-baris" style="margin-bottom:18px"><div class="kartu-pastel mint kpi"><span class="label-caps">Pemasukan</span><div class="nilai">' + e(K.rpS(d.masuk)) + '</div><span class="redup" style="font-size:12px">' + e(K.tgl(d.dari) + ' – ' + K.tgl(d.sampai)) + '</span></div>' +
        '<div class="kartu-pastel krem kpi"><span class="label-caps">Pengeluaran</span><div class="nilai">' + e(K.rpS(d.keluar)) + '</div></div><div class="kartu-pastel lav kpi"><span class="label-caps">Saldo periode</span><div class="nilai" style="color:' + (d.saldo < 0 ? '#9B3B3B' : 'inherit') + '">' + e(K.rpS(d.saldo)) + '</div></div></div>' +
        '<div class="grid g-2-1"><div class="panel pad"><div class="baris wrap" style="margin-bottom:12px"><label class="baris rapat">Dari <input class="inp" type="date" data-kf="dari" value="' + st.dari + '" style="width:auto;height:38px"></label><label class="baris rapat">Sampai <input class="inp" type="date" data-kf="sampai" value="' + st.sampai + '" style="width:auto;height:38px"></label></div><div data-tabel></div></div>' +
        '<div class="tumpukan"><div class="panel pad"><h3 style="margin-bottom:8px">Tren 6 bulan</h3><div class="grafik" data-gr></div></div><div class="panel pad"><h3 style="margin-bottom:8px">Per kategori</h3>' + (d.kategori.length ? d.kategori.sort(function (a, b) { return b.nominal - a.nominal; }).map(function (k) { return '<div class="info-baris"><span>' + K.pill(k.jenis, k.jenis === 'Masuk' ? 'ok' : 'warn') + ' ' + e(k.kategori) + '</span><b>' + K.rp(k.nominal) + '</b></div>'; }).join('') : '<p class="redup">Belum ada transaksi.</p>') + '</div></div></div>';
      ctx.on('change', '[data-kf]', function (i) { st[i.dataset.kf] = i.value; MR.Router.tampilkan({ diam: true, bingkai: true }); });
      var form = function (k) {
        K.modalForm({ judul: k ? 'Ubah catatan kas' : 'Catat kas', nilai: k || { tanggal: K.hariIni(), jenis: 'Keluar' }, fields: [{ k: 'tanggal', label: 'Tanggal', tipe: 'date', wajib: true, l: 'l2' }, { k: 'jenis', label: 'Jenis', tipe: 'select', opsi: ['Masuk', 'Keluar'], kosong: false, l: 'l2' }, { k: 'kategori', label: 'Kategori', tipe: 'select', opsi: d.daftar_kategori.Keluar.concat(d.daftar_kategori.Masuk).filter(function (x, i, a) { return a.indexOf(x) === i; }), wajib: true, l: 'l2' }, { k: 'nominal', label: 'Nominal', tipe: 'rupiah', wajib: true, l: 'l3' }, { k: 'keterangan', label: 'Keterangan', l: 'l3' }],
          hapus: k ? function () { return T('kas.hapus', { id: k.id }).then(function (r) { UI.toast(r.message, 'ok'); }); } : null,
          simpan: function (x) { if (k) x.id = k.id; return T('kas.simpan', x).then(function (r) { UI.toast(r.message, 'ok'); }); }, selesai: function () { MR.Router.muatUlang(); } });
      };
      K.tabel(ctx.el.querySelector('[data-tabel]'), { data: d.rows, per: 15, st: st.t = st.t || {}, ekspor: { nama: 'Arus kas ' + st.dari + ' sd ' + st.sampai }, filter: [{ k: 'jenis', label: 'Jenis', opsi: ['Masuk', 'Keluar'] }, { k: 'kategori', label: 'Kategori', opsi: d.daftar_kategori.Masuk.concat(d.daftar_kategori.Keluar).filter(function (x, i, a) { return a.indexOf(x) === i; }) }],
        klik: function (k) { if (k.otomatis) return UI.toast('Catatan otomatis (dari ' + (k.kategori === 'Honor Tentor' ? 'honor' : 'pembayaran') + ') tidak bisa diubah manual.', 'info'); form(k); },
        kolom: [{ k: 'tanggal', label: 'Tanggal', render: function (k) { return e(K.tgl(k.tanggal)); } }, { k: 'keterangan', label: 'Keterangan', utama: true, render: function (k) { return '<span class="utama-teks">' + e(k.keterangan || k.kategori) + '</span><div class="sub-teks">' + e(k.kategori) + (k.otomatis ? ' · otomatis' : '') + '</div>'; } },
          { k: 'jenis', label: 'Jenis', render: function (k) { return K.pill(k.jenis, k.jenis === 'Masuk' ? 'ok' : 'warn'); } }, { k: 'nominal', label: 'Nominal', kelas: 'kanan', render: function (k) { return '<b style="color:' + (k.jenis === 'Masuk' ? 'var(--ok)' : 'inherit') + '">' + (k.jenis === 'Masuk' ? '+' : '−') + ' ' + K.rp(k.nominal) + '</b>'; } }] });
      ctx.aksi({ tambah: function () { form(null); } });
      ctx.grafik(function () { K.grafik(ctx.el.querySelector('[data-gr]'), { jenis: 'batang', label: tren.map(function (x) { return x.label; }), labelPanjang: tren.map(function (x) { return K.periode(x.periode); }), seri: [{ nama: 'Masuk', data: tren.map(function (x) { return x.masuk; }) }, { nama: 'Keluar', data: tren.map(function (x) { return x.keluar; }) }], fmt: K.rp, tinggi: 200, kiri: 44 }); });
    });
  }

  /* =================== HONOR TENTOR (admin) =================== */
  function halHonor(ctx) {
    var st = ctx.st.hn = ctx.st.hn || { periode: K.bulanIni() };
    return Q('honor.list', { periode: st.periode }).then(function (d) {
      if (ctx.basi()) return;
      ctx.el.innerHTML = head(ctx, 'Honor tentor', 'Dihitung dari check-in/check-out × tarif per sesi. Penyesuaian (bonus/potongan) bisa ditambahkan sebelum dibayar.', '<input class="inp" type="month" value="' + st.periode + '" data-per style="width:auto"><button class="btn karamel" data-a="hitung">' + ik('calc') + 'Hitung honor ' + e(K.periode(st.periode)) + '</button>') +
        '<div class="grid g3 kpi-baris" style="margin-bottom:18px"><div class="kartu-pastel lav kpi"><span class="label-caps">Total honor</span><div class="nilai">' + e(K.rpS(d.total)) + '</div><span class="redup" style="font-size:12px">' + d.rows.length + ' tentor</span></div><div class="kartu-pastel mint kpi"><span class="label-caps">Sudah dibayar</span><div class="nilai">' + e(K.rpS(d.dibayar)) + '</div></div><div class="kartu-pastel krem kpi"><span class="label-caps">Belum dibayar</span><div class="nilai">' + e(K.rpS(d.total - d.dibayar)) + '</div></div></div>' +
        '<div class="panel pad" data-tabel></div>';
      ctx.on('change', '[data-per]', function (i) { st.periode = i.value; MR.Router.tampilkan({ diam: true, bingkai: true }); });
      var tb = K.tabel(ctx.el.querySelector('[data-tabel]'), { data: d.rows, per: 15, pilih: true, aksiPilih: '<button class="btn mini hijau" data-a="bayar">' + ik('check', 'kecil') + 'Tandai dibayar</button>', ekspor: { nama: 'Honor tentor ' + st.periode }, kosong: { judul: 'Honor belum dihitung', sub: 'Klik "Hitung honor" untuk menghitung dari data check-in.', ikon: 'calc' },
        klik: function (h) {
          if (h.status_bayar === 'Dibayar') return UI.toast('Honor ini sudah dibayar ' + K.tgl(h.tanggal_bayar) + '.', 'info');
          K.modalForm({ judul: 'Penyesuaian honor', sub: h.nama_tentor + ' · ' + h.total_sesi + ' sesi × ' + K.rp(h.tarif), sempit: true, nilai: h, fields: [{ k: 'penyesuaian', label: 'Penyesuaian (+ bonus / − potongan)', tipe: 'number', bantu: 'Contoh: 50000 atau -25000' }, { k: 'catatan', label: 'Catatan', tipe: 'textarea', baris: 2 }],
            simpan: function (x) { return T('honor.ubah', { id: h.id, penyesuaian: x.penyesuaian || 0, catatan: x.catatan }).then(function (r) { UI.toast(r.message, 'ok'); }); }, selesai: function () { MR.Router.muatUlang(); } });
        },
        kolom: [{ k: 'nama_tentor', label: 'Tentor', utama: true, render: function (h) { return '<div class="duo">' + K.avatar(h.nama_tentor, 'kecil') + '<div class="tumpuk"><span class="utama-teks">' + e(h.nama_tentor) + '</span><span class="sub-teks">' + e(h.mapel + (h.bank_rekening ? ' · ' + h.bank_rekening : '')) + '</span></div></div>'; } },
          { k: 'total_sesi', label: 'Sesi', kelas: 'tengah' }, { k: 'total_menit', label: 'Jam', kelas: 'tengah', render: function (h) { return Math.round(h.total_menit / 6) / 10; } }, { k: 'tarif', label: 'Tarif', kelas: 'kanan', render: function (h) { return K.rp(h.tarif); } },
          { k: 'penyesuaian', label: 'Penyesuaian', kelas: 'kanan', render: function (h) { return h.penyesuaian ? '<span title="' + e(h.catatan) + '">' + (h.penyesuaian > 0 ? '+' : '') + K.rp(h.penyesuaian) + '</span>' : '-'; } },
          { k: 'nominal', label: 'Total', kelas: 'kanan', render: function (h) { return '<b>' + K.rp(h.nominal) + '</b>'; } }, { k: 'status_bayar', label: 'Status', render: function (h) { return K.status(h.status_bayar); } }] });
      ctx.aksi({
        hitung: function (b) { UI.kerja(b, function () { return T('honor.hitung', { periode: st.periode }); }).then(function (r) { UI.toast(r.message, 'ok'); MR.Router.muatUlang(); }).catch(function () { }); },
        bayar: function (b) {
          var ids = tb.terpilih(), sel = d.rows.filter(function (h) { return ids.indexOf(h.id) > -1 && h.status_bayar !== 'Dibayar'; });
          if (!sel.length) return UI.toast('Pilih honor berstatus Draft.', 'warn');
          UI.konfirmasi({ judul: 'Tandai ' + sel.length + ' honor dibayar?', pesan: 'Total ' + K.rp(sel.reduce(function (a, h) { return a + h.nominal; }, 0)) + ' dicatat sebagai pengeluaran kas dan tentor diberi tahu.', ok: 'Tandai dibayar' }).then(function (y) {
            if (y) UI.kerja(b, function () { return T('honor.bayar', { ids: sel.map(function (h) { return h.id; }) }); }).then(function (r) { UI.toast(r.message, 'ok'); tb.kosongkanPilihan(); MR.Router.muatUlang(); }).catch(function () { });
          });
        }
      });
    });
  }

  /* =================== POTONGAN =================== */
  function halPotongan(ctx) {
    return Q('potongan.list', {}).then(function (rows) {
      if (ctx.basi()) return;
      ctx.el.innerHTML = head(ctx, 'Potongan & beasiswa', 'Diterapkan otomatis saat tagihan terbit (riwayat nominal asal & potongan tersimpan). Tidak mengubah tagihan yang sudah terbit.', '<button class="btn karamel" data-a="tambah">' + ik('plus') + 'Tambah potongan</button>') + '<div class="panel pad" data-tabel></div>';
      var form = function (p) {
        K.modalForm({ judul: p ? 'Ubah potongan' : 'Potongan baru', nilai: p || { tipe: 'Persen', berlaku: 'Bulanan', aktif: 'YA' }, fields: [{ k: 'id_siswa', label: 'Siswa', tipe: 'select', opsi: App.opsiSiswa(), wajib: true }, { k: 'tipe', label: 'Tipe', tipe: 'select', opsi: ['Persen', 'Nominal', 'Gratis'], kosong: false, l: 'l2' }, { k: 'nilai', label: 'Nilai (% atau Rp)', tipe: 'number', min: 0, l: 'l2' }, { k: 'berlaku', label: 'Berlaku untuk', tipe: 'select', opsi: [{ v: 'Bulanan', l: 'SPP bulanan' }, { v: 'Sekali', l: 'Tagihan sekali bayar' }, { v: 'Semua', l: 'Semua tagihan' }], kosong: false, l: 'l2' },
          { k: 'mulai', label: 'Mulai (bulan)', tipe: 'month', l: 'l2' }, { k: 'sampai', label: 'Sampai (opsional)', tipe: 'month', l: 'l2' }, { k: 'aktif', label: 'Status', tipe: 'select', opsi: [{ v: 'YA', l: 'Aktif' }, { v: 'TIDAK', l: 'Nonaktif' }], kosong: false, l: 'l2' }, { k: 'alasan', label: 'Alasan (tampil di kuitansi)', ph: 'mis. Beasiswa prestasi, saudara kandung' }],
          hapus: p ? function () { return T('potongan.hapus', { id: p.id }).then(function (r) { UI.toast(r.message, 'ok'); }); } : null,
          simpan: function (x) { if (p) x.id = p.id; return T('potongan.simpan', x).then(function (r) { UI.toast(r.message, 'ok'); }); }, selesai: function () { MR.Router.muatUlang(); } });
      };
      K.tabel(ctx.el.querySelector('[data-tabel]'), { data: rows, per: 15, ekspor: { nama: 'Potongan tagihan' }, klik: form, filter: [{ k: 'tipe', label: 'Tipe', opsi: ['Persen', 'Nominal', 'Gratis'] }, { k: 'aktif', label: 'Status', opsi: [{ v: 'YA', l: 'Aktif' }, { v: 'TIDAK', l: 'Nonaktif' }] }],
        kolom: [{ k: 'nama', label: 'Siswa', utama: true }, { k: 'tipe', label: 'Potongan', render: function (p) { return '<b>' + (p.tipe === 'Persen' ? p.nilai + '%' : p.tipe === 'Gratis' ? 'Gratis (100%)' : K.rp(p.nilai)) + '</b>'; } }, { k: 'berlaku', label: 'Berlaku' },
          { k: 'mulai', label: 'Periode', render: function (p) { return e((p.mulai ? K.periode(p.mulai) : 'sejak awal') + ' – ' + (p.sampai ? K.periode(p.sampai) : 'seterusnya')); } }, { k: 'alasan', label: 'Alasan' }, { k: 'aktif', label: 'Status', render: function (p) { return K.status(p.aktif === 'TIDAK' ? 'Nonaktif' : 'Aktif'); } }] });
      ctx.aksi({ tambah: function () { form(null); } });
    });
  }

  /* =================== TUNGGAKAN =================== */
  function halTunggakan(ctx) {
    return Q('tagihan.tunggakan', {}).then(function (d) {
      if (ctx.basi()) return;
      ctx.el.innerHTML = head(ctx, 'Tunggakan', K.angka(d.rows.length) + ' siswa menunggak ' + K.rp(d.total) + (d.lebih30 ? ' · ' + d.lebih30 + ' siswa lebih dari 30 hari' : '') + '.', '<button class="btn" data-a="pengingat">' + ik('bell') + 'Pengingat H-3/H-0</button>') +
        '<div class="grid g3 kpi-baris" style="margin-bottom:18px">' + d.per_jenjang.map(function (j, i) { return '<div class="kartu-pastel ' + ['mint', 'lav', 'krem'][i % 3] + ' kpi"><span class="label-caps">' + e(j.jenjang) + '</span><div class="nilai">' + e(K.rpS(j.total)) + '</div><span class="redup" style="font-size:12px">' + j.siswa + ' siswa</span></div>'; }).join('') + '</div><div class="panel pad" data-tabel></div>';
      K.tabel(ctx.el.querySelector('[data-tabel]'), { data: d.rows, kunci: 'id_siswa', per: 15, ekspor: { nama: 'Tunggakan' }, filter: [{ k: 'jenjang', label: 'Jenjang', opsi: App.jenjangOpsi }], kosong: { judul: 'Tidak ada tunggakan', ikon: 'check-circle' },
        kolom: [{ k: 'nama', label: 'Siswa', utama: true, render: function (r) { return '<a class="utama-teks" href="#/murid/' + e(r.id_siswa) + '">' + e(r.nama) + '</a><div class="sub-teks">' + e(r.jenjang + ' ' + r.kelas + ' · ' + r.nama_paket) + '</div>'; } }, { k: 'tagihan', label: 'Tagihan', render: function (r) { return '<span class="sub-teks">' + e(r.tagihan.join(', ')) + '</span>'; }, nilaiEkspor: function (r) { return r.tagihan.join(', '); } },
          { k: 'total', label: 'Total', kelas: 'kanan', render: function (r) { return '<b style="color:var(--bahaya)">' + K.rp(r.total) + '</b>'; } }, { k: 'hari', label: 'Telat', kelas: 'tengah', render: function (r) { return K.pill(r.hari + ' hari', r.hari > 30 ? 'bahaya' : 'warn'); } },
          { k: 'aksi', label: '', sort: false, ekspor: false, render: function (r) { return '<div class="baris rapat">' + (r.kontak_wa ? '<a class="btn mini hijau" target="_blank" rel="noopener" href="' + W.waLink(r.kontak_wa, 'Assalamu\'alaikum ' + (r.nama_wali || 'Bapak/Ibu') + ', kami mengingatkan tagihan ' + r.nama + ' sebesar ' + K.rp(r.total) + ' (' + r.tagihan.join(', ') + '). Terima kasih.') + '">' + ik('wa', 'kecil') + 'WA</a>' : '') + '<button class="btn mini" data-ingat="' + e(r.id_siswa) + '">' + ik('bell', 'kecil') + 'Antrekan</button></div>'; } }] });
      ctx.on('click', '[data-ingat]', function (b) { UI.kerja(b, function () { return T('tagihan.ingatkan', { id_siswa: b.dataset.ingat }, { segarkanBoot: false }); }).then(function (r) { UI.toast(r.message, r.data.antre ? 'ok' : 'warn'); }).catch(function () { }); });
      ctx.aksi({ pengingat: panelPengingat });
    });
  }
})(window, document);
