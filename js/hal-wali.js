/* =====================================================================
 * BelajarKu — js/hal-wali.js
 * Portal wali/siswa (mobile-first): beranda, tagihan & unggah bukti
 * (1 bukti → banyak tagihan), riwayat + kuitansi, nilai & tren, rapor,
 * kehadiran, gamifikasi (poin, level, lencana), rekomendasi AI, QR hadir.
 * ===================================================================== */
(function (W, D) {
  'use strict';
  var e = MR.U.e, ik = K.ikon, UI = MR.UI;
  var LENCANA_IKON = { disiplin: 'calendar', kuis: 'zap', latihan: 'book', bintang: 'star' };
  function anak() { var a = App.anakAktif(); return App.anak().filter(function (x) { return x.id === a; })[0] || App.anak()[0] || null; }
  function kosongAnak(ctx) { ctx.el.innerHTML = '<div class="panel pad">' + UI.kosong('Akun belum terhubung ke siswa', 'Hubungi admin bimbel agar akun Anda dihubungkan dengan data anak.', '', 'users') + '</div>'; }

  /* =================== BERANDA WALI =================== */
  W.Beranda = W.Beranda || {};
  W.Beranda.wali = function (ctx) {
    var a = anak(); if (!a) return kosongAnak(ctx);
    return Q('dash.wali', { id_siswa: a.id }, { segar: 20000 }).then(function (d) {
      if (ctx.basi()) return;
      if (d.kosong) return kosongAnak(ctx);
      Sesi.boot.dash = d;
      var s = d.siswa, set = App.setting(), jam = new Date().getHours(), salam = jam < 11 ? 'Selamat pagi' : jam < 15 ? 'Selamat siang' : jam < 18 ? 'Selamat sore' : 'Selamat malam';
      var j0 = d.jadwal[0], tg = d.tagihan, bl = d.belajar, nl = d.nilai_terakhir, poin = d.poin;
      var hero = '<div class="wali-hero"><div class="baris antara" style="align-items:flex-start"><div class="tumpuk" style="gap:4px"><span class="redup" style="font-size:13px">' + salam + ', ' + e(App.panggilan(Sesi.me.nama)) + '</span><h1 style="font-size:24px">' + e(s.nama) + '</h1><span class="redup" style="font-size:12.5px">' + e(s.jenjang + ' kelas ' + s.kelas + ' · ' + s.nama_paket) + '</span></div>' +
        '<button class="btn ikon" style="background:rgba(255,255,255,.14);border:0;color:#fff" data-a="qr" title="Check-in QR kelas" aria-label="Check-in QR">' + ik('scan') + '</button></div>' +
        '<div class="trio" style="margin-top:16px"><div class="tumpuk" style="background:rgba(255,255,255,.1);border-radius:16px;padding:10px 12px"><span class="redup" style="font-size:11px">Kehadiran 30 hr</span><b style="font-size:20px">' + d.presensi.persen + '%</b></div>' +
        '<div class="tumpuk" style="background:rgba(255,255,255,.1);border-radius:16px;padding:10px 12px"><span class="redup" style="font-size:11px">Nilai terakhir</span><b style="font-size:20px">' + (nl ? nl.persen : '-') + '</b></div>' +
        '<div class="tumpuk" style="background:rgba(255,255,255,.1);border-radius:16px;padding:10px 12px"><span class="redup" style="font-size:11px">' + (poin ? 'Poin' : d.peringkat ? 'Peringkat' : 'Tagihan') + '</span><b style="font-size:20px">' + (poin ? K.angka(poin.total) : d.peringkat ? d.peringkat.ke + '/' + d.peringkat.dari : tg.jumlah ? tg.jumlah + ' belum' : 'Lunas') + '</b></div></div></div>';
      var jadwal = '<div class="panel pad"><div class="panel-kepala"><div><span class="label-caps">Jadwal berikutnya</span><h2 style="margin-top:4px">' + (j0 ? e(j0.mapel) : 'Belum ada jadwal') + '</h2></div><a class="btn kecil" href="#/jadwal">' + ik('calendar', 'kecil') + 'Semua</a></div>' +
        (j0 ? '<div class="kartu-pastel lav" style="display:flex;flex-direction:column;gap:8px"><div class="baris antara"><span class="pill gelap">' + e(K.tglPendek(j0.tanggal) + ' · ' + j0.jam_mulai + '–' + j0.jam_selesai) + '</span>' + (j0.status_kini === 'Live' ? '<span class="pill" style="background:#E07A7A;color:#fff"><span class="titik"></span>Sedang berlangsung</span>' : j0.status === 'Pengganti' ? '<span class="pill gelap">Kelas pengganti</span>' : '') + '</div><b style="font-size:16px">' + e(j0.topik || j0.mapel) + '</b><span style="font-size:12.5px" class="baris rapat">' + ik('user', 'kecil') + e(j0.nama_tentor) + ' · ' + ik('door', 'kecil') + e(j0.nama_ruangan) + '</span></div>' +
          d.jadwal.slice(1, 4).map(function (x) { return '<div class="sesi-baris"><div class="jam-blok">' + e(x.jam_mulai) + '<small>' + e(K.tglPendek(x.tanggal).split(',')[0]) + '</small></div><div class="tumpuk tumbuh"><b>' + e(x.mapel) + '</b><span class="redup" style="font-size:12px">' + e(x.nama_tentor + ' · ' + x.nama_ruangan) + '</span></div>' + (x.status === 'Pengganti' ? K.pill('Pengganti', 'karamel') : '') + '</div>'; }).join('') : '<p class="redup">Tidak ada kelas 7 hari ke depan.</p>') + '</div>';
      var tagihan = '<div class="panel pad"><div class="panel-kepala"><div><span class="label-caps">Tagihan</span><h2 style="margin-top:4px">' + (tg.jumlah ? e(K.rp(tg.total)) : 'Semua lunas') + '</h2></div>' + (tg.jumlah ? K.pill(tg.jumlah + ' belum bayar', tg.terdekat && tg.terdekat.status === 'Terlambat' ? 'bahaya' : 'warn') : K.pill('Lunas', 'ok', 'check')) + '</div>' +
        (tg.terdekat ? '<div class="info-baris"><span>' + e(tg.terdekat.nama_tagihan) + '<br><small class="redup">Jatuh tempo ' + e(K.tgl(tg.terdekat.jatuh_tempo)) + '</small></span>' + K.status(tg.terdekat.status) + '</div>' : '') + (tg.menunggu ? '<div class="catatan" style="margin-top:8px">' + ik('clock') + '<span>' + tg.menunggu + ' tagihan menunggu verifikasi admin.</span></div>' : '') +
        (tg.jumlah ? '<a class="btn karamel penuh" style="margin-top:12px" href="#/tagihan">' + ik('upload') + 'Bayar & unggah bukti</a>' : '<a class="btn penuh" style="margin-top:12px" href="#/tagihan?tab=riwayat">' + ik('receipt') + 'Riwayat & kuitansi</a>') + '</div>';
      var belajar = '<div class="panel pad"><div class="panel-kepala"><div><span class="label-caps">Lanjutkan belajar</span><h2 style="margin-top:4px">' + (bl ? e(bl.judul_seri) : 'Portal belajar') + '</h2></div><a class="btn kecil" href="#/belajar">' + ik('book', 'kecil') + 'Semua</a></div>' +
        (bl ? '<a class="episode aktif" href="#/belajar/' + e(bl.id_seri) + '/' + e(bl.id_materi) + '" style="text-decoration:none"><span class="st">' + ik(bl.tipe === 'Video' ? 'play' : 'file', 'kecil') + '</span><div class="tumpuk tumbuh"><b class="potong">' + (/^part\s*\d/i.test(bl.judul) ? '' : 'Part ' + bl.part + ': ') + e(bl.judul) + '</b><span style="font-size:12px">' + e(bl.mapel) + ' · ' + bl.persen + '% seri selesai</span></div>' + ik('chevron-right', 'kecil') + '</a><div style="margin-top:10px">' + K.bar(bl.persen, 'ungu') + '</div>' : '<p class="redup">Belum ada seri yang sedang dipelajari. Buka portal belajar untuk mulai.</p>') + '</div>';
      var nilai = '<div class="panel pad"><div class="panel-kepala"><div><span class="label-caps">Hasil tryout & kuis</span><h2 style="margin-top:4px">' + (nl ? e(nl.nama_ujian) : 'Belum ada nilai') + '</h2></div><a class="btn kecil" href="#/nilai">' + ik('trending', 'kecil') + 'Detail</a></div>' +
        (nl ? '<div class="baris" style="gap:16px">' + K.ring(nl.persen, 76, nl.persen >= 70 ? 'var(--ok)' : 'var(--warn)') + '<div class="tumpuk"><b style="font-size:22px">' + nl.skor + '<small class="redup" style="font-size:13px">/' + nl.skor_maks + '</small></b><span class="redup" style="font-size:12.5px">' + e(nl.mapel + (nl.bab ? ' · ' + nl.bab : '')) + '</span>' + (d.peringkat ? '<span class="pill karamel" style="margin-top:6px;align-self:flex-start">' + ik('award', 'kecil') + 'Peringkat ' + d.peringkat.ke + ' dari ' + d.peringkat.dari + '</span>' : '') + '</div></div>' +
          (d.mapel.length ? '<div class="pemisah"></div>' + d.mapel.slice(0, 4).map(function (m) { return '<div style="margin-bottom:8px"><div class="baris antara" style="font-size:12.5px;margin-bottom:4px"><span>' + e(m.mapel) + '</span><b>' + m.rata + (m.naik ? ' <span style="color:' + (m.naik > 0 ? 'var(--ok)' : 'var(--bahaya)') + '">' + (m.naik > 0 ? '▲' : '▼') + Math.abs(m.naik) + '</span>' : '') + '</b></div>' + K.bar(m.rata, m.rata >= 70 ? 'hijau' : '') + '</div>'; }).join('') : '') : '<p class="redup">Nilai akan tampil setelah tentor menginput hasil tryout/kuis.</p>') + '</div>';
      var prestasi = poin ? '<div class="panel pad"><div class="panel-kepala"><div><span class="label-caps">Rak prestasi</span><h2 style="margin-top:4px">' + e(poin.level) + '</h2></div><span class="pill karamel">' + ik('flame', 'kecil') + K.angka(poin.total) + ' poin</span></div>' + (poin.menuju ? '<p class="redup" style="font-size:12.5px;margin-bottom:10px">' + poin.menuju.kurang + ' poin lagi menuju <b>' + e(poin.menuju.nama) + '</b></p>' : '') +
        '<div class="grid g4" style="gap:8px">' + poin.lencana.map(function (l) { return '<div class="lencana-kartu' + (l.dapat ? '' : ' belum') + '" title="' + e(l.ket) + '"><span class="lingkar">' + ik(LENCANA_IKON[l.kode] || 'award') + '</span><b style="font-size:11.5px;line-height:1.2">' + e(l.nama) + '</b></div>'; }).join('') + '</div><a class="btn kecil penuh" style="margin-top:12px" href="#/nilai?tab=poin">' + ik('award', 'kecil') + 'Papan peringkat</a></div>' : '';
      var jurnal = d.jurnal.length ? '<div class="panel pad"><h3 style="margin-bottom:10px">Catatan tentor terbaru</h3>' + d.jurnal.map(function (j) { return '<div class="daftar-item"><span class="ikon-bulat">' + ik('teach', 'kecil') + '</span><div class="tumpuk tumbuh"><b>' + e(j.mapel + ' · ' + (j.topik || '-')) + '</b><span class="redup" style="font-size:12px">' + e(K.tglPendek(j.tanggal) + ' · ' + j.nama_tentor) + '</span>' + (j.kendala ? '<span style="font-size:12.5px;margin-top:2px">“' + e(j.kendala) + '”</span>' : '') + '</div></div>'; }).join('') + '</div>' : '';
      var pasang = !W.matchMedia('(display-mode: standalone)').matches && !MR.Pref.ambil('tutup_pasang', '') ? '<div class="banner-pasang">' + ik('smartphone') + '<div class="tumpuk tumbuh"><b>Pasang BelajarKu di HP</b><span class="redup" style="font-size:12px">Buka lebih cepat dari layar utama.</span></div><button class="btn kecil karamel" data-pasang>Pasang</button><button class="btn ikon kecil hantu" data-a="tutup-pasang" aria-label="Tutup">' + ik('x', 'kecil') + '</button></div>' : '';
      ctx.el.innerHTML = '<div class="tumpukan" style="max-width:1100px;margin:0 auto">' + pasang + hero + '<div class="grid g2">' + '<div class="tumpukan">' + jadwal + tagihan + '</div><div class="tumpukan">' + belajar + nilai + '</div></div>' +
        '<div class="panel pad" data-rek><div class="panel-kepala"><div class="duo"><span class="ikon-bulat">' + ik('sparkles') + '</span><div><h3>Rekomendasi belajar</h3><p>Disusun dari nilai & kehadiran</p></div></div></div><div data-rek-isi>' + UI.kerangka('tabel').replace(/class="pudar"/, '') + '</div></div>' +
        '<div class="grid g2">' + prestasi + jurnal + '</div></div>';
      Q('ai.rekomendasi', { id_siswa: s.id }, { segar: 600000, diam: true }).then(function (r) {
        var w = ctx.el.querySelector('[data-rek-isi]'); if (!w || ctx.basi()) return;
        w.innerHTML = '<p style="line-height:1.7">' + e(r.ringkas) + '</p>' + (r.saran.length > 1 ? '<ul style="margin:10px 0 0;padding-left:18px;line-height:1.7;font-size:13px" class="redup">' + r.saran.slice(1, 4).map(function (x) { return '<li>' + e(x) + '</li>'; }).join('') + '</ul>' : '') +
          (r.materi.length ? '<div class="baris wrap" style="margin-top:12px">' + r.materi.map(function (m) { return '<a class="chip" href="#/belajar/' + e(m.id_seri) + '/' + e(m.id_materi) + '">' + ik(m.tipe === 'Video' ? 'play' : 'file', 'kecil') + e(m.judul) + '</a>'; }).join('') + '</div>' : '') + '<p class="redup" style="font-size:11px;margin-top:10px">' + (r.sumber === 'gemini' ? 'Dirangkum AI dari data nilai & kehadiran.' : 'Disusun otomatis dari data nilai & kehadiran.') + '</p>';
      }).catch(function () { var w = ctx.el.querySelector('[data-rek]'); if (w) w.remove(); });
      ctx.aksi({
        qr: function () { checkinQr(s); },
        'tutup-pasang': function (b) { MR.Pref.simpan('tutup_pasang', '1'); b.closest('.banner-pasang').remove(); }
      });
    });
  };
  function checkinQr(s) {
    K.pindaiQR('Check-in kehadiran ' + String(s.nama).split(' ')[0]).then(function (kode) {
      if (!kode) return;
      T('presensi.qr', { kode: kode, id_siswa: s.id }).then(function (r) { UI.toast(r.message, 'ok'); MR.Router.muatUlang(); }, UI.galat);
    });
  }

  /* =================== TAGIHAN (wali) =================== */
  MR.Router.daftar('tagihan', {
    judul: 'Tagihan', kerangka: 'tabel', peran: ['wali'],
    render: function (ctx) {
      var tab = ctx.q.tab || 'bayar';
      return Q('tagihan.milik', {}, { segar: 5000 }).then(function (d) {
        if (ctx.basi()) return;
        var belum = d.tagihan.filter(function (t) { return t.status === 'Belum Bayar'; }), banyakAnak = App.anak().length > 1;
        var st = ctx.st.pilih = ctx.st.pilih || {};
        Object.keys(st).forEach(function (k) { if (!belum.some(function (t) { return t.id === k; })) delete st[k]; });
        var nav = '<div class="seg" style="margin-bottom:16px"><a href="#/tagihan" class="' + (tab === 'bayar' ? 'aktif' : '') + '">Bayar tagihan</a><a href="#/tagihan?tab=riwayat" class="' + (tab === 'riwayat' ? 'aktif' : '') + '">Riwayat & kuitansi</a></div>';
        var head = App.kepala({ eyebrow: ['Keuangan'], judul: tab === 'riwayat' ? 'Riwayat pembayaran' : 'Tagihan', sub: tab === 'riwayat' ? 'Kuitansi resmi ber-QR bisa diunduh setelah pembayaran diverifikasi.' : (belum.length ? belum.length + ' tagihan belum dibayar · total ' + K.rp(d.total_belum) : 'Semua tagihan sudah lunas. Terima kasih!') });
        if (tab === 'riwayat') {
          ctx.el.innerHTML = '<div style="max-width:880px;margin:0 auto">' + head + nav + (d.pembayaran.length ? '<div class="tumpukan">' + d.pembayaran.map(function (g) { return W.kartuGrupBayar(g, false); }).join('') + '</div>' : '<div class="panel pad">' + UI.kosong('Belum ada pembayaran', '', '', 'receipt') + '</div>') + '</div>';
          ctx.on('click', '[data-bukti]', function (b) { W.lihatBukti(b.dataset.bukti); });
          ctx.on('click', '[data-kw]', function (b) { W.unduhKuitansi(b.dataset.kw, b); });
          return;
        }
        var lainnya = d.tagihan.filter(function (t) { return t.status !== 'Belum Bayar'; });
        var baris = function (t, bisa) {
          return '<label class="tagihan-pilih' + (bisa ? '' : ' nonaktif') + '">' + (bisa ? '<input type="checkbox" data-t="' + e(t.id) + '"' + (st[t.id] ? ' checked' : '') + '>' : '<span class="ikon-bulat ' + (t.status === 'Lunas' ? 'ok' : t.status === 'Gratis' ? 'info' : 'warn') + '">' + ik(t.status === 'Lunas' || t.status === 'Gratis' ? 'check' : 'clock', 'kecil') + '</span>') +
            '<div class="tumpuk tumbuh"><b>' + e(t.nama_tagihan) + '</b><span class="redup" style="font-size:12px">' + (banyakAnak ? e(t.nama) + ' · ' : '') + 'Jatuh tempo ' + e(K.tgl(t.jatuh_tempo)) + (t.potongan ? ' · potongan ' + K.rp(t.potongan) : '') + '</span></div><div class="tumpuk" style="align-items:flex-end;gap:4px"><b>' + K.rp(t.nominal) + '</b>' + K.status(t.status_tampil) + '</div></label>';
        };
        ctx.el.innerHTML = '<div style="max-width:880px;margin:0 auto">' + head + nav +
          (belum.length ? '<div class="panel pad"><div class="panel-kepala"><div><h3>Pilih tagihan yang dibayar</h3><p>Satu bukti transfer bisa untuk beberapa tagihan sekaligus.</p></div><button class="btn kecil" data-a="semua">' + ik('check', 'kecil') + 'Pilih semua</button></div>' + belum.map(function (t) { return baris(t, true); }).join('') +
            '<div class="ringkas-bayar"><div class="tumpuk tumbuh"><span class="redup" style="font-size:12px" data-n></span><b style="font-size:20px" data-total></b></div><button class="btn karamel" data-a="lanjut">' + ik('upload') + 'Unggah bukti</button></div></div>' : '<div class="panel pad">' + UI.kosong('Tidak ada tagihan yang perlu dibayar', 'Tagihan baru akan muncul di sini dan dikabarkan lewat WhatsApp.', '', 'check-circle') + '</div>') +
          (d.rekening ? '<div class="panel pad" style="margin-top:16px"><div class="duo"><span class="ikon-bulat">' + ik('wallet') + '</span><div class="tumpuk tumbuh"><span class="label-caps">Rekening pembayaran</span><b style="white-space:pre-line">' + e(d.rekening) + '</b></div><button class="btn mini" data-a="salin-rek">' + ik('copy', 'kecil') + 'Salin</button></div></div>' : '') +
          (lainnya.length ? '<div class="panel pad" style="margin-top:16px"><h3 style="margin-bottom:10px">Tagihan lainnya</h3>' + lainnya.slice(0, 24).map(function (t) { return baris(t, false); }).join('') + '</div>' : '') + '</div>';
        var hitung = function () {
          var p = belum.filter(function (t) { return st[t.id]; }), tot = p.reduce(function (a, t) { return a + t.nominal; }, 0);
          var n = ctx.el.querySelector('[data-n]'); if (!n) return;
          n.textContent = p.length ? p.length + ' tagihan dipilih' : 'Belum ada tagihan dipilih'; ctx.el.querySelector('[data-total]').textContent = K.rp(tot);
          ctx.el.querySelector('[data-a=lanjut]').disabled = !p.length;
        };
        hitung();
        ctx.on('change', '[data-t]', function (i) { st[i.dataset.t] = i.checked; hitung(); });
        ctx.aksi({
          semua: function () { var semua = belum.every(function (t) { return st[t.id]; }); belum.forEach(function (t) { st[t.id] = !semua; }); MR.qsa('[data-t]', ctx.el).forEach(function (i) { i.checked = !semua; }); hitung(); },
          'salin-rek': function () { K.salin(d.rekening, 'Info rekening'); },
          lanjut: function () { formBukti(belum.filter(function (t) { return st[t.id]; }), d.rekening, function () { ctx.st.pilih = {}; }); }
        });
      });
    }
  });
  function formBukti(p, rekening, sesudah) {
    var total = p.reduce(function (a, t) { return a + t.nominal; }, 0), berkas = null;
    var m = UI.modal({ judul: 'Unggah bukti pembayaran', sub: p.length + ' tagihan · total ' + K.rp(total),
      isi: '<div class="panel pad" style="margin-bottom:12px">' + p.map(function (t) { return '<div class="info-baris"><span>' + e(t.nama_tagihan) + '</span><b>' + K.rp(t.nominal) + '</b></div>'; }).join('') + '<div class="info-baris"><b>Total</b><b style="font-size:18px">' + K.rp(total) + '</b></div></div>' +
        (rekening ? '<div class="catatan" style="margin-bottom:12px">' + ik('wallet') + '<span style="white-space:pre-line">' + e(rekening) + '</span></div>' : '') +
        K.form([{ k: 'nominal', label: 'Nominal yang ditransfer', tipe: 'rupiah', nilai: total, wajib: true, l: 'l3', bantu: 'Boleh lebih — kelebihan dicatat. Tidak boleh kurang dari total.' }, { k: 'tanggal', label: 'Tanggal transfer', tipe: 'date', nilai: K.hariIni(), l: 'l3' },
          { k: 'metode', label: 'Metode', tipe: 'select', opsi: ['Transfer', 'QRIS', 'E-Wallet'], kosong: false, l: 'l3' }, { k: 'no_referensi', label: 'No. referensi (opsional)', l: 'l3' },
          { html: '<span class="lbl">Foto/berkas bukti <span style="color:var(--bahaya)">*</span></span><div class="baris wrap" style="margin-top:6px"><button type="button" class="btn" data-pilih-b>' + ik('image') + 'Pilih foto/PDF</button><button type="button" class="btn" data-kamera>' + ik('camera') + 'Kamera</button></div><div data-pratinjau-b style="margin-top:10px"></div><span class="galat" data-galat-b></span>', l: 'l6' }]),
      kaki: '<button type="button" class="btn" data-tutup>Batal</button><button type="button" class="btn karamel" data-kirim>' + ik('send') + 'Kirim bukti</button>' });
    var pilih = function (kamera) {
      K.pilihBerkas({ accept: 'image/*,application/pdf', kamera: kamera }).then(function (f) {
        if (!f) return; berkas = f;
        m.el.querySelector('[data-pratinjau-b]').innerHTML = f.pratinjau ? '<img src="' + f.pratinjau + '" alt="Pratinjau bukti" style="max-height:220px;border-radius:14px;border:1px solid var(--garis)">' : '<span class="pill">' + ik('file', 'kecil') + e(f.nama) + ' · ' + Math.round(f.ukuran / 1024) + ' KB</span>';
        var g = m.el.querySelector('[data-galat-b]'); g.textContent = ''; g.closest('.fld').classList.remove('salah');
      }).catch(UI.galat);
    };
    m.el.querySelector('[data-pilih-b]').onclick = function () { pilih(false); };
    m.el.querySelector('[data-kamera]').onclick = function () { pilih(true); };
    m.el.querySelector('[data-kirim]').onclick = function () {
      var form = m.el.querySelector('form'), x = K.bacaForm(form);
      if (!berkas) { var g = m.el.querySelector('[data-galat-b]'); g.textContent = 'Unggah foto atau PDF bukti transfer.'; g.closest('.fld').classList.add('salah'); return; }
      if (x.nominal < total) return UI.tandaiGalat(form, { nominal: 'Nominal kurang dari total ' + K.rp(total) + '.' });
      UI.kerja(this, function () { return T('bayar.kirim', { ids_tagihan: p.map(function (t) { return t.id; }), nominal: x.nominal, tanggal: x.tanggal, metode: x.metode, no_referensi: x.no_referensi, bukti: { nama: berkas.nama, mime: berkas.mime, base64: berkas.base64 } }); }, { form: form }).then(function (r) {
        m.tutup(); if (sesudah) sesudah();
        UI.modal({ judul: 'Bukti terkirim', sempit: true, isi: '<div class="kosong">' + ik('check-circle', 'besar') + '<b>Terima kasih!</b><p>' + e(r.message) + '</p></div>', kaki: '<a class="btn putih" href="#/tagihan?tab=riwayat" data-tutup>Lihat riwayat</a>' });
        MR.Router.muatUlang();
      }).catch(function () { });
    };
  }

  /* =================== NILAI (wali) =================== */
  W.halNilaiWali = function (ctx) {
    var a = anak(); if (!a) return kosongAnak(ctx);
    var tab = ctx.q.tab || 'nilai';
    var nav = '<div class="seg" style="margin-bottom:16px"><a href="#/nilai" class="' + (tab === 'nilai' ? 'aktif' : '') + '">Nilai & tren</a><a href="#/nilai?tab=hadir" class="' + (tab === 'hadir' ? 'aktif' : '') + '">Kehadiran</a><a href="#/nilai?tab=poin" class="' + (tab === 'poin' ? 'aktif' : '') + '">Poin & peringkat</a></div>';
    var aksi = '<button class="btn" data-a="rapor">' + ik('printer') + 'Rapor PDF</button>';
    if (tab === 'hadir') return Q('presensi.riwayat', { id_siswa: a.id }).then(function (d) {
      if (ctx.basi()) return; var r = d.rekap;
      ctx.el.innerHTML = '<div style="max-width:980px;margin:0 auto">' + App.kepala({ eyebrow: [a.nama], judul: 'Kehadiran', sub: 'Tingkat kehadiran ' + r.persen + '% dari ' + r.total + ' pertemuan.', aksi: aksi }) + nav +
        '<div class="grid g4 kpi-baris" style="margin-bottom:16px">' + [['Hadir', 'mint'], ['Izin', 'lav'], ['Sakit', 'krem'], ['Alfa', 'sage']].map(function (x) { return '<div class="kartu-pastel ' + x[1] + ' kpi"><span class="label-caps">' + x[0] + '</span><div class="nilai">' + (r[x[0]] || 0) + '</div></div>'; }).join('') + '</div><div class="panel pad" data-tabel></div></div>';
      K.tabel(ctx.el.querySelector('[data-tabel]'), { data: d.rows.map(function (x, i) { x._i = i; return x; }), kunci: '_i', per: 12, cari: false, filter: [{ k: 'status', label: 'Status', opsi: ['Hadir', 'Izin', 'Sakit', 'Alfa'] }], kolom: [{ k: 'tanggal', label: 'Tanggal', utama: true, render: function (x) { return '<b>' + e(K.tglPendek(x.tanggal)) + '</b>'; } }, { k: 'mapel', label: 'Mapel', render: function (x) { return e(x.mapel) + '<div class="sub-teks">' + e(x.jam + ' · ' + x.nama_tentor) + '</div>'; } }, { k: 'status', label: 'Status', render: function (x) { return K.status(x.status) + (x.metode === 'QR' ? ' <span class="sub-teks">QR</span>' : ''); } }] });
      ctx.aksi({ rapor: function (b) { rapor(a, b); } });
    });
    if (tab === 'poin') return Promise.all([Q('poin.ringkas', { id_siswa: a.id }), Q('poin.peringkat', { id_siswa: a.id })]).then(function (x) {
      if (ctx.basi()) return; var p = x[0], pr = x[1];
      ctx.el.innerHTML = '<div style="max-width:980px;margin:0 auto">' + App.kepala({ eyebrow: [a.nama], judul: 'Poin & prestasi', sub: p.aktif ? 'Kumpulkan poin dari kehadiran, menyelesaikan materi, dan nilai tinggi.' : 'Gamifikasi aktif untuk jenjang SD–SMP.', aksi: aksi }) + nav +
        (p.aktif ? '<div class="grid g-2-1"><div class="tumpukan"><div class="wali-hero"><span class="redup">Level saat ini</span><h2 style="font-size:28px;margin:4px 0">' + e(p.level) + '</h2><b style="font-size:20px">' + K.angka(p.total) + ' poin</b>' + (p.menuju ? '<p class="redup" style="margin-top:6px">' + p.menuju.kurang + ' poin lagi menuju ' + e(p.menuju.nama) + '</p>' : '') + '</div>' +
          '<div class="panel pad"><h3 style="margin-bottom:12px">Lencana</h3><div class="grid g4" style="gap:10px">' + p.lencana.map(function (l) { return '<div class="lencana-kartu' + (l.dapat ? '' : ' belum') + '"><span class="lingkar">' + ik(LENCANA_IKON[l.kode] || 'award') + '</span><b style="font-size:12px">' + e(l.nama) + '</b><span class="redup" style="font-size:11px">' + e(l.ket) + '</span></div>'; }).join('') + '</div></div>' +
          '<div class="panel pad"><h3 style="margin-bottom:10px">Riwayat poin</h3>' + (p.riwayat.map(function (r) { return '<div class="info-baris"><span>' + e(r.sumber) + '<br><small class="redup">' + e(K.tglPendek(String(r.tanggal).slice(0, 10))) + '</small></span><b style="color:var(--ok)">+' + r.poin + '</b></div>'; }).join('') || '<p class="redup">Belum ada poin.</p>') + '</div></div>' +
          '<div class="panel pad" style="align-self:start"><h3 style="margin-bottom:10px">Papan peringkat kelas</h3>' + pr.map(function (s, i) { return '<div class="daftar-item" style="' + (s.saya ? 'background:var(--karamel-lembut);border-radius:14px;padding:8px 10px' : '') + '"><b style="width:24px;text-align:center">' + (i + 1) + '</b>' + K.avatar(s.nama, 'kecil') + '<b class="tumbuh potong">' + e(s.nama) + (s.saya ? ' (anak Anda)' : '') + '</b><span class="pill">' + K.angka(s.poin) + '</span></div>'; }).join('') + '</div></div>' : '<div class="panel pad">' + UI.kosong('Gamifikasi tidak aktif untuk jenjang ini', 'Pantau perkembangan lewat tab Nilai & Kehadiran.', '', 'award') + '</div>') + '</div>';
      ctx.aksi({ rapor: function (b) { rapor(a, b); } });
    });
    return Q('nilai.tren', { id_siswa: a.id }).then(function (d) {
      if (ctx.basi()) return;
      var mp = ctx.st.mp || '', rows = d.rows.filter(function (r) { return !mp || r.mapel === mp; });
      ctx.el.innerHTML = '<div style="max-width:1100px;margin:0 auto">' + App.kepala({ eyebrow: [a.nama, a.jenjang + ' ' + a.kelas], judul: 'Nilai & perkembangan', sub: d.rows.length + ' penilaian tercatat' + (d.peringkat ? ' · peringkat ' + d.peringkat.ke + ' dari ' + d.peringkat.dari + ' di ' + d.peringkat.ujian : '') + '.', aksi: aksi }) + nav +
        (d.rows.length ? '<div class="grid g-2-1"><div class="tumpukan"><div class="panel pad"><div class="panel-kepala"><div><h2>Tren nilai</h2><p>Persentase skor per penilaian</p></div><select class="inp" data-mp style="width:auto;height:36px"><option value="">Semua mapel</option>' + d.mapel.map(function (m) { return '<option' + (m.mapel === mp ? ' selected' : '') + '>' + e(m.mapel) + '</option>'; }).join('') + '</select></div><div class="grafik" data-gr></div></div>' +
          '<div class="panel pad" data-tabel></div></div><div class="tumpukan"><div class="panel pad"><h3 style="margin-bottom:10px">Rata-rata per mapel</h3>' + d.mapel.map(function (m) { return '<div style="margin-bottom:10px"><div class="baris antara" style="font-size:13px;margin-bottom:4px"><span>' + e(m.mapel) + ' <small class="redup">(' + m.jumlah + '×)</small></span><b>' + m.rata + '</b></div>' + K.bar(m.rata, m.rata >= 70 ? 'hijau' : '') + '</div>'; }).join('') + '</div>' +
          (d.lemah.length ? '<div class="panel pad"><h3 style="margin-bottom:10px">Perlu diperkuat</h3>' + d.lemah.map(function (b) { return '<div class="info-baris"><span>' + e(b.bab) + '</span>' + K.pill(String(b.rata), b.rata < 55 ? 'bahaya' : 'warn') + '</div>'; }).join('') + '<a class="btn kecil penuh" href="#/belajar" style="margin-top:10px">' + ik('book', 'kecil') + 'Buka materi</a></div>' : '') + '</div></div>' : '<div class="panel pad">' + UI.kosong('Belum ada nilai', 'Nilai tryout & kuis akan tampil di sini.', '', 'trending') + '</div>') + '</div>';
      ctx.on('change', '[data-mp]', function (s) { ctx.st.mp = s.value; MR.Router.tampilkan({ diam: true }); });
      if (d.rows.length) {
        K.tabel(ctx.el.querySelector('[data-tabel]'), { data: rows.slice().reverse().map(function (x, i) { x._i = i; return x; }), kunci: '_i', per: 10, cari: false, ekspor: { nama: 'Nilai ' + a.nama }, kolom: [{ k: 'tanggal', label: 'Tanggal', render: function (x) { return e(K.tgl(x.tanggal)); } }, { k: 'nama_ujian', label: 'Ujian', utama: true, render: function (x) { return '<span class="utama-teks">' + e(x.nama_ujian) + '</span><div class="sub-teks">' + e(x.mapel + (x.bab ? ' · ' + x.bab : '')) + '</div>'; } }, { k: 'skor', label: 'Skor', kelas: 'kanan', render: function (x) { return '<b>' + x.skor + '</b><span class="sub-teks">/' + x.skor_maks + '</span>'; } }, { k: 'persen', label: '%', kelas: 'kanan', render: function (x) { return K.pill(x.persen + '%', x.persen >= 85 ? 'ok' : x.persen < 60 ? 'bahaya' : ''); } }] });
        ctx.grafik(function () { K.grafik(ctx.el.querySelector('[data-gr]'), { label: rows.map(function (r) { return K.tgl(r.tanggal).slice(0, 6); }), labelPanjang: rows.map(function (r) { return r.nama_ujian + ' · ' + r.mapel; }), seri: [{ nama: 'Skor (%)', data: rows.map(function (r) { return r.persen; }) }], min: 0, area: true, fmt: function (v) { return v + '%'; }, ambang: { nilai: 70, label: 'Target 70' } }); });
      }
      ctx.aksi({ rapor: function (b) { rapor(a, b); } });
    });
  };
  function rapor(a, b) { UI.kerja(b, function () { return Data.api('rapor.data', { id_siswa: a.id }).then(K.pdfRapor); }).catch(function () { }); }
})(window, document);
