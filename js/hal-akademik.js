/* =====================================================================
 * BelajarKu — js/hal-akademik.js
 * Beranda tentor, Jadwal (kalender mingguan + anti-bentrok + reschedule),
 * Presensi & jurnal (check-in tentor/QR), Portal belajar (seri, episode,
 * progres), Nilai & tryout (input massal, rekap, tren), Honor tentor.
 * ===================================================================== */
(function (W, D) {
  'use strict';
  var e = MR.U.e, ik = K.ikon, UI = MR.UI;
  var PASTEL = { SD: 'mint', SMP: 'lav', SMA: 'krem' };
  function pastelSesi(s) { return s.jenis_paket === 'Privat' || s.jenis_paket === 'UTBK-TKA' && s.jenjang !== 'SMA' ? 'sage' : (PASTEL[s.jenjang] || 'sage'); }

  /* =================== BERANDA TENTOR =================== */
  W.Beranda = W.Beranda || {};
  W.Beranda.tentor = function (ctx) {
    return Q('dash.tentor', {}, { segar: 20000 }).then(function (d) {
      if (ctx.basi()) return;
      Sesi.boot.dash = d;
      var jam = new Date().getHours(), salam = jam < 11 ? 'Selamat pagi' : jam < 15 ? 'Selamat siang' : jam < 18 ? 'Selamat sore' : 'Selamat malam';
      var kartuSesi = function (s, i) {
        var ck = s.checkin;
        return '<div class="kartu-pastel ' + pastelSesi(s) + ' sesi-kartu"><div class="baris antara"><span class="pill gelap">' + e(s.jam_mulai + ' – ' + s.jam_selesai) + '</span>' + (s.status_kini === 'Live' ? '<span class="pill live" style="background:#E07A7A;color:#fff"><span class="titik"></span>Live</span>' : K.pill(s.status_kini)) + '</div>' +
          '<span class="pill" style="align-self:flex-start">' + e(s.nama_paket) + '</span><h3>' + e(s.mapel) + (s.topik ? ': ' + e(s.topik) : '') + '</h3><span class="redup baris rapat" style="font-size:12.5px">' + ik('door', 'kecil') + e(s.nama_ruangan) + ' · ' + s.jumlah_siswa + ' siswa</span>' +
          '<div class="kaki" style="flex-wrap:wrap">' + (ck ? (ck.check_out ? '<span class="pill">' + ik('check', 'kecil') + 'Selesai ' + K.jam(ck.check_out) + '</span>' : '<button class="btn mini" style="background:#2B2230;color:#fff;border:0" data-a="checkout" data-j="' + e(s.id_jadwal) + '">' + ik('logout', 'kecil') + 'Check-out</button>') : (s.tanggal === K.hariIni() ? '<button class="btn mini" style="background:#2B2230;color:#fff;border:0" data-a="checkin" data-j="' + e(s.id_jadwal) + '">' + ik('check-circle', 'kecil') + 'Check-in</button>' : '')) +
          '<a class="btn mini" style="background:#fff;color:#2B2230;border:0" href="#/presensi?j=' + e(s.id_jadwal) + '&t=' + e(s.tanggal) + '">' + ik('clipboard', 'kecil') + (s.terisi ? 'Presensi ✓' : 'Isi presensi') + '</a></div></div>';
      };
      ctx.el.innerHTML = App.kepala({ eyebrow: ['Tentor', d.tentor.mapel], judul: salam + ', ' + App.panggilan(d.tentor.nama) + '!', sub: K.tglPanjang(K.hariIni()), aksi: '<button class="btn karamel" data-a="scan">' + ik('scan') + 'Check-in via QR</button>' }) +
        '<div class="grid g4 kpi-baris"><div class="panel kpi"><span class="label-caps">Sesi hari ini</span><div class="nilai">' + d.hari_ini.length + '</div><span class="sub">' + d.minggu.length + ' sesi minggu ini</span></div>' +
        '<div class="panel kpi"><span class="label-caps">Siswa diajar</span><div class="nilai">' + d.siswa + '</div><span class="sub">' + d.kelas + ' kelas/paket</span></div>' +
        '<div class="panel kpi"><span class="label-caps">Estimasi honor bulan ini</span><div class="nilai">' + e(K.rpS(d.honor.nominal)) + '</div><span class="sub">' + d.honor.sesi + ' sesi × ' + e(K.rp(d.honor.tarif)) + '</span></div>' +
        '<div class="panel kpi"><span class="label-caps">Materi saya</span><div class="nilai">' + d.materi_saya.terbit + '<small>terbit</small></div><span class="sub">' + d.materi_saya.menunggu + ' menunggu · ' + d.materi_saya.ditolak + ' dikembalikan</span></div></div>' +
        '<div class="grid g-utama" style="margin-top:20px"><div class="tumpukan"><h2>Kelas hari ini</h2><div class="' + (d.hari_ini.length ? 'rak' : '') + '">' + (d.hari_ini.length ? d.hari_ini.map(kartuSesi).join('') : '<div class="panel pad">' + UI.kosong('Tidak ada kelas hari ini', 'Lihat jadwal minggu ini di menu Jadwal.', '<a class="btn kecil" href="#/jadwal">Jadwal</a>', 'calendar') + '</div>') + '</div>' +
        '<div class="panel pad"><div class="panel-kepala"><div><h2>Minggu ini</h2><p>Semua sesi Anda pekan ini</p></div><a class="btn kecil" href="#/jadwal">' + ik('calendar', 'kecil') + 'Kalender</a></div>' + (d.minggu.map(function (s) { return '<div class="sesi-baris"><div class="jam-blok">' + e(K.tglPendek(s.tanggal).split(',')[0]) + '<small>' + e(s.jam_mulai) + '</small></div><div class="tumpuk tumbuh"><b>' + e(s.mapel) + ' · ' + e(s.nama_paket) + '</b><span class="redup" style="font-size:12px">' + e(s.nama_ruangan) + (s.status === 'Pengganti' ? ' · kelas pengganti' : '') + '</span></div>' + (s.terisi ? K.pill('Presensi ✓', 'ok') : s.tanggal <= K.hariIni() ? '<a class="btn mini" href="#/presensi?j=' + e(s.id_jadwal) + '&t=' + e(s.tanggal) + '">Isi</a>' : '') + '</div>'; }).join('') || '<p class="redup">Tidak ada sesi.</p>') + '</div></div>' +
        '<div class="tumpukan">' + (d.belum_presensi.length ? '<div class="panel pad"><h3 style="margin-bottom:10px">Presensi belum diisi</h3>' + d.belum_presensi.map(function (s) { return '<a class="daftar-item item-klik" style="text-decoration:none" href="#/presensi?j=' + e(s.id_jadwal) + '&t=' + e(s.tanggal) + '"><span class="ikon-bulat warn">' + ik('clipboard', 'kecil') + '</span><div class="tumpuk tumbuh"><b>' + e(s.mapel) + '</b><span class="redup" style="font-size:12px">' + e(K.tglPendek(s.tanggal) + ' · ' + s.nama_paket) + '</span></div>' + ik('chevron-right', 'kecil') + '</a>'; }).join('') + '</div>' : '') +
        '<div class="panel pad"><h3 style="margin-bottom:10px">Siswa perlu perhatian</h3>' + (d.peringatan.length ? d.peringatan.map(function (p) { return '<a class="daftar-item item-klik" style="text-decoration:none" href="#/murid/' + e(p.id_siswa) + '">' + K.avatar(p.nama, 'kecil') + '<div class="tumpuk tumbuh"><b>' + e(p.nama) + '</b><span style="font-size:12px;color:var(--warn)">' + e(p.alasan.join('; ')) + '</span></div></a>'; }).join('') : '<p class="redup">Semua siswa di kelas Anda aman.</p>') + '</div>' +
        '<div class="panel pad"><h3 style="margin-bottom:10px">Pengajuan reschedule</h3>' + (d.resch.length ? d.resch.map(function (r) { return '<div class="info-baris"><span>' + e(K.tgl(r.tanggal_asal)) + ' → ' + e(K.tgl(r.tanggal_baru)) + '</span>' + K.status(r.status) + '</div>'; }).join('') : '<p class="redup">Belum ada pengajuan.</p>') + '<a class="btn kecil" href="#/jadwal?tab=reschedule" style="margin-top:10px">' + ik('swap', 'kecil') + 'Ajukan reschedule</a></div></div></div>';
      ctx.aksi({
        checkin: function (b) { UI.kerja(b, function () { return T('checkin', { id_jadwal: b.dataset.j }); }).then(function (r) { UI.toast(r.message, r.data.telat_menit > 10 ? 'warn' : 'ok'); MR.Router.muatUlang(); }).catch(function () { }); },
        checkout: function (b) { UI.kerja(b, function () { return T('checkout', { id_jadwal: b.dataset.j }); }).then(function (r) { UI.toast(r.message, 'ok'); MR.Router.muatUlang(); }).catch(function () { }); },
        scan: function () { K.pindaiQR('Check-in via QR kelas').then(function (kode) { if (!kode) return; T('checkin', { kode: kode }).then(function (r) { UI.toast(r.message, 'ok'); MR.Router.muatUlang(); }, UI.galat); }); }
      });
    });
  };

  /* =================== JADWAL =================== */
  MR.Router.daftar('jadwal', {
    judul: 'Jadwal', kerangka: 'tabel',
    tabs: function () { var p = App.peran(), k = App.dash().kpi || {}; return p === 'admin' ? [['minggu', 'Mingguan'], ['daftar', 'Daftar Jadwal'], ['reschedule', 'Reschedule', k.resch_menunggu || '']] : p === 'tentor' ? [['minggu', 'Mingguan'], ['reschedule', 'Reschedule']] : null; },
    render: function (ctx) {
      var tab = ctx.q.tab || 'minggu', p = App.peran();
      if (tab === 'reschedule' && p !== 'wali') return halResch(ctx);
      var mulai = ctx.st.mulai || '';
      return Q('jadwal.list', mulai ? { mulai: mulai } : {}).then(function (d) {
        if (ctx.basi()) return;
        var f = ctx.st.f = ctx.st.f || { jenjang: '', id_tentor: '', id_ruangan: ctx.q.paket ? '' : '' };
        var sesi = d.sesi.filter(function (s) { return (!f.jenjang || s.jenjang === f.jenjang) && (!f.id_tentor || s.id_tentor === f.id_tentor) && (!f.id_ruangan || s.id_ruangan === f.id_ruangan) && (!ctx.q.paket || s.id_paket === ctx.q.paket); });
        if (p === 'wali') { var anak = App.anak().filter(function (a) { return a.id === App.anakAktif(); })[0]; if (anak) sesi = sesi.filter(function (s) { return s.id_paket === anak.id_paket; }); }
        if (tab === 'daftar' && p === 'admin') return renderDaftarJadwal(ctx, d);
        var hariIni = K.hariIni();
        var kol = d.hari.map(function (h) {
          var isi = sesi.filter(function (s) { return s.tanggal === h.tanggal; });
          return '<div class="tumpuk" style="gap:8px"><div class="hk ' + (h.tanggal === hariIni ? 'hari-ini' : '') + (isi.length ? '' : ' kosong-hp') + '">' + e(h.label.slice(0, 3)) + '<b>' + e(h.tgl.split(' ')[0]) + '</b></div><div class="kol' + (isi.length ? '' : ' kosong-hp') + '">' +
            isi.map(function (s) { return '<div class="slot ' + pastelSesi(s) + (s.status === 'Dipindah' ? ' dipindah' : '') + (s.status === 'Pengganti' ? ' pengganti' : '') + '" data-a="slot" data-key="' + e(s.key) + '" title="' + e(s.mapel + ' · ' + s.nama_paket) + '"><span class="baris antara"><span class="pill" style="height:20px;font-size:10.5px">' + e(s.jenjang + ' ' + s.kelas) + '</span><b style="font-size:11.5px">' + e(s.jam_mulai) + '</b></span><b>' + e(s.mapel) + '</b><span class="ket">' + e(s.topik || s.nama_paket) + '</span><span class="ket baris rapat">' + ik('door', 'kecil') + e(s.nama_ruangan) + '</span><span class="ket baris rapat">' + ik('user', 'kecil') + e(String(s.nama_tentor).split(',')[0]) + '</span>' +
              (s.status === 'Dipindah' ? '<span class="ket">→ dipindah ' + e(K.tgl(s.pindah_ke)) + '</span>' : s.status === 'Pengganti' ? '<span class="pill gelap" style="height:20px;font-size:10px">Pengganti</span>' : s.terisi ? '<span class="ket">' + s.hadir + '/' + s.jumlah_siswa + ' hadir</span>' : '') + '</div>'; }).join('') + '</div></div>';
        }).join('');
        var filter = p === 'wali' ? '' : '<div class="baris wrap" style="margin-bottom:14px"><div class="baris wrap rapat">' + ['', 'SD', 'SMP', 'SMA'].map(function (j) { return '<button type="button" class="chip ' + (f.jenjang === j ? 'aktif' : '') + '" data-jj="' + j + '">' + (j || 'Semua jenjang') + '</button>'; }).join('') + '</div>' +
          (p === 'admin' ? '<select class="inp" style="width:auto;height:36px" data-ft="id_tentor"><option value="">Semua tentor</option>' + App.opsiTentor().map(function (o) { return '<option value="' + o.v + '"' + (f.id_tentor === o.v ? ' selected' : '') + '>' + e(o.l) + '</option>'; }).join('') + '</select><select class="inp" style="width:auto;height:36px" data-ft="id_ruangan"><option value="">Semua ruangan</option>' + App.opsiRuangan().map(function (o) { return '<option value="' + o.v + '"' + (f.id_ruangan === o.v ? ' selected' : '') + '>' + e(o.l) + '</option>'; }).join('') + '</select>' : '') + '</div>';
        var nav = '<div class="baris antara wrap" style="margin-bottom:12px"><div class="baris"><button class="btn ikon" data-a="minggu" data-n="-7" aria-label="Minggu sebelumnya">' + ik('chevron-left') + '</button><h3>' + e(K.tgl(d.mulai)) + ' – ' + e(K.tgl(d.sampai)) + '</h3><button class="btn ikon" data-a="minggu" data-n="7" aria-label="Minggu berikutnya">' + ik('chevron-right') + '</button>' + (mulai ? '<button class="btn kecil" data-a="kini">Minggu ini</button>' : '') + '</div>' +
          '<span class="pill info">' + ik('zap', 'kecil') + sesi.filter(function (s) { return s.status !== 'Dipindah'; }).length + ' sesi terjadwal</span></div>';
        var kanan = '';
        if (p === 'admin') {
          kanan = '<div class="tumpukan"><div class="panel pad"><div class="panel-kepala"><div class="duo"><span class="ikon-bulat ok">' + ik('shield') + '</span><div><h3>Engine anti-bentrok</h3><p>Tentor, ruangan & kelas dicek otomatis</p></div></div></div><p class="redup" style="font-size:12.5px">Setiap jadwal baru, perubahan, dan kelas pengganti ditolak bila beririsan. Batas jam (selesai = mulai) tetap diizinkan.</p>' + (d.resch_menunggu ? '<a class="btn karamel penuh" style="margin-top:12px" href="#/jadwal?tab=reschedule">' + ik('swap') + d.resch_menunggu + ' reschedule menunggu</a>' : '') + '</div>' +
            '<div class="panel pad"><h3 style="margin-bottom:10px">Utilisasi ruangan minggu ini</h3>' + d.utilisasi_ruangan.map(function (r) { return '<div style="margin-bottom:10px"><div class="baris antara" style="font-size:12.5px;margin-bottom:4px"><span>' + e(r.nama) + '</span><b>' + r.jam + ' jam · ' + r.persen + '%</b></div>' + K.bar(r.persen, 'ungu') + '</div>'; }).join('') + '</div>' +
            '<div class="panel pad"><h3 style="margin-bottom:10px">Jam mengajar tentor</h3>' + d.utilisasi_tentor.map(function (t) { return '<div class="info-baris"><span>' + e(t.nama) + ' <small class="redup">(' + e(t.mapel) + ')</small></span><b>' + t.jam + ' jam</b></div>'; }).join('') + '</div></div>';
        }
        var aksi = p === 'admin' ? '<button class="btn" data-a="resch">' + ik('swap') + 'Pindahkan sesi</button><button class="btn karamel" data-a="baru" data-kunci="n">' + ik('plus') + 'Buat jadwal baru</button>' : p === 'tentor' ? '<button class="btn karamel" data-a="resch">' + ik('swap') + 'Ajukan reschedule</button>' : '';
        ctx.el.innerHTML = App.kepala({ eyebrow: p === 'admin' ? ['Engine anti-bentrok aktif', App.setting().SEMESTER || ''] : ['Jadwal'], judul: p === 'wali' ? 'Jadwal belajar' : 'Manajemen Jadwal Kelas', sub: p === 'admin' ? 'Penjadwalan terintegrasi dengan deteksi bentrok tentor, ruangan, & kelas otomatis.' : 'Jadwal minggu ' + K.tgl(d.mulai) + '.', aksi: aksi }) +
          (p === 'admin' || p === 'tentor' ? App.tabHp(ctx, p === 'admin' ? [['minggu', 'Mingguan'], ['daftar', 'Daftar'], ['reschedule', 'Reschedule']] : [['minggu', 'Mingguan'], ['reschedule', 'Reschedule']]) : '') +
          '<div class="' + (p === 'admin' ? 'grid g-utama' : '') + '"><div class="panel pad" style="min-width:0">' + filter + nav + '<div class="tabel-wadah"><div class="minggu tujuh" data-minggu>' + kol + '</div></div>' +
          (sesi.length ? '' : UI.kosong('Tidak ada sesi minggu ini', p === 'admin' ? 'Klik "Buat jadwal baru" untuk menambahkan.' : '', '', 'calendar')) + '</div>' + kanan + '</div>';
        ctx.on('click', '[data-jj]', function (b) { f.jenjang = b.dataset.jj; MR.Router.tampilkan({ diam: true }); });
        ctx.on('change', '[data-ft]', function (s) { f[s.dataset.ft] = s.value; MR.Router.tampilkan({ diam: true }); });
        ctx.aksi({
          minggu: function (b) { ctx.st.mulai = K.tambahHari(d.mulai, Number(b.dataset.n)); MR.Router.tampilkan({ diam: true, bingkai: true }); },
          kini: function () { ctx.st.mulai = ''; MR.Router.tampilkan({ diam: true, bingkai: true }); },
          baru: function () { formJadwal(null, d); },
          resch: function () { formResch(null, d); },
          slot: function (el) { var s = sesi.filter(function (x) { return x.key === el.dataset.key; })[0]; if (s) detailSesi(s, d); }
        });
      });
    }
  });
  function detailSesi(s, d) {
    var p = App.peran();
    var m = UI.modal({ judul: s.mapel + ' · ' + s.nama_paket, sub: K.tglPanjang(s.tanggal) + ' · ' + s.jam_mulai + '–' + s.jam_selesai, sempit: true,
      isi: '<div class="info-baris"><span>Tentor</span><b>' + e(s.nama_tentor) + '</b></div><div class="info-baris"><span>Ruangan</span><b>' + e(s.nama_ruangan) + ' (kap. ' + s.kapasitas + ')</b></div><div class="info-baris"><span>Siswa</span><b>' + s.jumlah_siswa + '</b></div><div class="info-baris"><span>Status</span>' + K.status(s.status === 'Terjadwal' ? 'Aktif' : s.status) + '</div>' + (s.topik ? '<div class="info-baris"><span>Topik</span><b>' + e(s.topik) + '</b></div>' : '') + (s.pindah_ke ? '<div class="catatan warn" style="margin-top:10px">' + ik('swap') + '<span>Sesi ini dipindah ke ' + e(s.pindah_ke) + '</span></div>' : ''),
      kaki: (p !== 'wali' && s.status !== 'Dipindah' ? '<a class="btn" href="#/presensi?j=' + e(s.id_jadwal) + '&t=' + e(s.tanggal) + '" data-tutup>' + ik('clipboard') + 'Presensi</a>' : '') + (p !== 'wali' && s.status === 'Terjadwal' && s.tanggal >= K.hariIni() ? '<button class="btn" data-pindah>' + ik('swap') + 'Pindahkan</button>' : '') + (p === 'admin' ? '<button class="btn putih" data-ubah>' + ik('edit') + 'Ubah jadwal</button>' : '<button class="btn putih" data-tutup>Tutup</button>') });
    var pb = m.el.querySelector('[data-pindah]'); if (pb) pb.onclick = function () { m.tutup(); formResch({ id_jadwal: s.id_jadwal, tanggal_asal: s.tanggal }, d); };
    var ub = m.el.querySelector('[data-ubah]'); if (ub) ub.onclick = function () { m.tutup(); formJadwal((d.master || []).filter(function (j) { return j.id === s.id_jadwal; })[0], d); };
  }
  function kotakBentrok(h, terapkan) {
    if (!h) return '';
    if (!h.bentrok.length) return '<div class="kotak-aman"><div class="baris">' + ik('check-circle') + '<b>Aman — tidak ada bentrok tentor, ruangan, atau kelas.</b></div>' + (h.peringatan ? '<p class="redup" style="font-size:12.5px;margin-top:6px">⚠️ ' + e(h.peringatan) + '</p>' : '') + '</div>';
    return '<div class="kotak-bentrok"><div class="baris" style="margin-bottom:8px">' + ik('alert') + '<b>Bentrok terdeteksi</b>' + K.pill('Kritis', 'bahaya') + '</div>' + h.bentrok.map(function (b) { return '<div style="font-size:12.5px;padding:3px 0">• ' + e(b.pesan) + '</div>'; }).join('') +
      (h.saran && h.saran.length ? '<div class="pemisah"></div><div class="baris rapat" style="margin-bottom:6px">' + ik('sparkles', 'kecil') + '<b style="font-size:12.5px">Rekomendasi slot kosong:</b></div>' + h.saran.map(function (s, i) { return '<button type="button" class="btn mini" style="margin:3px 4px 0 0" data-saran="' + i + '">' + e((s.hari ? K.HARI[s.hari] : K.tgl(s.tanggal)) + ' ' + s.jam_mulai + '–' + s.jam_selesai + ' · ' + s.nama_ruangan) + '</button>'; }).join('') : '') + '</div>';
  }
  function formJadwal(j, d) {
    var fields = [{ k: 'id_paket', label: 'Kelas / paket', tipe: 'select', opsi: App.opsiPaket(), wajib: true, l: 'l3' }, { k: 'mapel', label: 'Mata pelajaran', wajib: true, l: 'l3' }, { k: 'topik', label: 'Topik (opsional)' },
      { k: 'id_tentor', label: 'Tentor', tipe: 'select', opsi: App.opsiTentor(), wajib: true, l: 'l3' }, { k: 'id_ruangan', label: 'Ruangan', tipe: 'select', opsi: App.opsiRuangan(), wajib: true, l: 'l3' },
      { k: 'hari', label: 'Hari', tipe: 'select', opsi: [1, 2, 3, 4, 5, 6, 7].map(function (h) { return { v: h, l: K.HARI[h] }; }), wajib: true, l: 'l2' }, { k: 'jam_mulai', label: 'Jam mulai', tipe: 'time', wajib: true, l: 'l2' }, { k: 'jam_selesai', label: 'Jam selesai', tipe: 'time', wajib: true, l: 'l2' },
      { k: 'tgl_berlaku', label: 'Berlaku mulai', tipe: 'date', l: 'l2' }, { k: 'tgl_selesai', label: 'Sampai (opsional)', tipe: 'date', l: 'l2' }, { k: 'status', label: 'Status', tipe: 'select', opsi: ['Aktif', 'Nonaktif'], kosong: false, l: 'l2' }];
    var hasil = null;
    K.modalForm({ judul: j ? 'Ubah jadwal' : 'Buat jadwal baru', lebar: true, fields: fields, nilai: j || { tgl_berlaku: K.hariIni(), status: 'Aktif' }, bawah: '<div data-cek style="margin-top:14px"></div>',
      hapus: j ? function () { return T('jadwal.hapus', { id: j.id }).then(function (x) { UI.toast(x.message, 'ok'); }); } : null, pesanHapus: 'Bila jadwal sudah punya presensi, jadwal hanya dinonaktifkan agar riwayat tetap utuh.',
      saatBuka: function (m, form) {
        var cek = MR.U.debounce(function () {
          var x = K.bacaForm(form); if (!x.id_paket || !x.id_tentor || !x.id_ruangan || !x.hari || !x.jam_mulai || !x.jam_selesai) return;
          if (j) x.id = j.id;
          Data.api('jadwal.cek', x, { diam: true }).then(function (h) { hasil = h; m.el.querySelector('[data-cek]').innerHTML = kotakBentrok(h); }).catch(function (er) { m.el.querySelector('[data-cek]').innerHTML = '<div class="catatan warn">' + ik('alert') + '<span>' + e(er.message) + '</span></div>'; });
        }, 350);
        form.addEventListener('change', cek); if (j) cek();
        m.el.addEventListener('click', function (ev) { var b = ev.target.closest('[data-saran]'); if (!b || !hasil) return; var s = hasil.saran[+b.dataset.saran]; ['hari', 'jam_mulai', 'jam_selesai', 'id_ruangan'].forEach(function (k) { if (s[k]) form.querySelector('[name=' + k + ']').value = s[k]; }); cek(); });
      },
      simpan: function (x, m) {
        if (j) x.id = j.id;
        return T('jadwal.simpan', x).then(function (r) { UI.toast(r.message, 'ok'); }, function (er) { if (er.code === 'BENTROK') { hasil = er.res; m.el.querySelector('[data-cek]').innerHTML = kotakBentrok(er.res); } throw er; });
      }, selesai: function () { MR.Router.muatUlang(); } });
  }
  function formResch(awal, d) {
    var p = App.peran(), jad = (p === 'admin' ? (d && d.master) || [] : []).filter(function (j) { return j.status === 'Aktif'; });
    var opsiJadwal = p === 'admin' ? jad.map(function (j) { return { v: j.id, l: j.mapel + ' · ' + j.nama_paket + ' · ' + K.HARI[j.hari] + ' ' + j.jam_mulai }; }) :
      (function () { var s = {}, o = []; ((d && d.sesi) || []).forEach(function (x) { if (!s[x.id_jadwal]) { s[x.id_jadwal] = 1; o.push({ v: x.id_jadwal, l: x.mapel + ' · ' + x.nama_paket + ' · ' + K.HARI[x.hari] + ' ' + x.jam_mulai }); } }); return o; })();
    var hasil = null;
    K.modalForm({ judul: p === 'admin' ? 'Pindahkan sesi (kelas pengganti)' : 'Ajukan reschedule', sub: p === 'admin' ? 'Langsung disetujui dan dikabarkan ke wali & tentor.' : 'Admin akan meninjau. Slot baru dicek bentrok otomatis.', lebar: true,
      fields: [{ k: 'id_jadwal', label: 'Jadwal', tipe: 'select', opsi: opsiJadwal, wajib: true }, { k: 'tanggal_asal', label: 'Tanggal sesi asal', tipe: 'date', wajib: true, l: 'l3' }, { k: 'tanggal_baru', label: 'Tanggal pengganti', tipe: 'date', wajib: true, l: 'l3', min: K.hariIni() },
        { k: 'jam_mulai', label: 'Jam mulai baru', tipe: 'time', l: 'l2' }, { k: 'jam_selesai', label: 'Jam selesai baru', tipe: 'time', l: 'l2' }, { k: 'id_ruangan', label: 'Ruangan', tipe: 'select', opsi: App.opsiRuangan(), kosong: 'Ruangan sama', l: 'l2' }, { k: 'alasan', label: 'Alasan', tipe: 'textarea', baris: 2, wajib: p !== 'admin' }],
      nilai: awal || {}, bawah: '<div data-cek style="margin-top:14px"></div>',
      saatBuka: function (m, form) {
        var cek = MR.U.debounce(function () { var x = K.bacaForm(form); if (!x.id_jadwal || !x.tanggal_asal || !x.tanggal_baru) return; Data.api('resch.cek', x, { diam: true }).then(function (h) { hasil = h; m.el.querySelector('[data-cek]').innerHTML = kotakBentrok(h); }).catch(function (er) { m.el.querySelector('[data-cek]').innerHTML = '<div class="catatan warn">' + ik('alert') + '<span>' + e(er.message) + '</span></div>'; }); }, 350);
        form.addEventListener('change', cek);
        m.el.addEventListener('click', function (ev) { var b = ev.target.closest('[data-saran]'); if (!b || !hasil) return; var s = hasil.saran[+b.dataset.saran]; ['tanggal', 'jam_mulai', 'jam_selesai', 'id_ruangan'].forEach(function (k) { if (s[k]) form.querySelector('[name=' + (k === 'tanggal' ? 'tanggal_baru' : k) + ']').value = s[k]; }); cek(); });
      },
      simpan: function (x, m) { return T('resch.ajukan', x).then(function (r) { UI.toast(r.message, 'ok'); }, function (er) { if (er.code === 'BENTROK') m.el.querySelector('[data-cek]').innerHTML = kotakBentrok(er.res); throw er; }); },
      selesai: function () { MR.Router.muatUlang(); } });
  }
  function renderDaftarJadwal(ctx, d) {
    ctx.el.innerHTML = App.kepala({ eyebrow: ['Jadwal'], judul: 'Daftar jadwal mingguan', sub: d.master.length + ' jadwal tersimpan.', aksi: '<button class="btn karamel" data-a="baru">' + ik('plus') + 'Buat jadwal</button>' }) + App.tabHp(ctx, [['minggu', 'Mingguan'], ['daftar', 'Daftar'], ['reschedule', 'Reschedule']]) + '<div class="panel pad" data-tabel></div>';
    K.tabel(ctx.el.querySelector('[data-tabel]'), { data: d.master, st: ctx.st.dj = ctx.st.dj || {}, per: 15, ekspor: { nama: 'Jadwal mingguan' }, filter: [{ k: 'hari', label: 'Hari', opsi: [1, 2, 3, 4, 5, 6, 7].map(function (h) { return { v: h, l: K.HARI[h] }; }) }, { k: 'jenjang', label: 'Jenjang', opsi: App.jenjangOpsi }, { k: 'status', label: 'Status', opsi: ['Aktif', 'Nonaktif'] }],
      urutAwal: { k: 'hari', arah: 1 }, klik: function (r) { formJadwal(r, d); },
      kolom: [{ k: 'hari', label: 'Hari & jam', render: function (r) { return '<b>' + K.HARI[r.hari] + '</b><div class="sub-teks">' + e(r.jam_mulai + '–' + r.jam_selesai) + '</div>'; }, nilai: function (r) { return r.hari * 10000 + parseInt(String(r.jam_mulai).replace(':', ''), 10); }, nilaiEkspor: function (r) { return K.HARI[r.hari] + ' ' + r.jam_mulai + '-' + r.jam_selesai; } },
        { k: 'mapel', label: 'Mapel', utama: true, render: function (r) { return '<span class="utama-teks">' + e(r.mapel) + '</span><div class="sub-teks">' + e(r.topik || '') + '</div>'; } }, { k: 'nama_paket', label: 'Kelas' }, { k: 'nama_tentor', label: 'Tentor' }, { k: 'nama_ruangan', label: 'Ruangan' }, { k: 'jumlah_siswa', label: 'Siswa', kelas: 'tengah' }, { k: 'status', label: 'Status', render: function (r) { return K.status(r.status); } }] });
    ctx.aksi({ baru: function () { formJadwal(null, d); } });
  }
  function halResch(ctx) {
    var p = App.peran();
    return Promise.all([Q('resch.list', {}), Q('jadwal.list', {})]).then(function (x) {
      if (ctx.basi()) return;
      var rows = x[0], d = x[1];
      ctx.el.innerHTML = App.kepala({ eyebrow: ['Jadwal'], judul: 'Permintaan Reschedule', sub: p === 'admin' ? 'Setujui atau tolak pengajuan tentor. Slot dicek ulang saat disetujui.' : 'Ajukan pemindahan sesi; admin akan meninjau.', aksi: '<button class="btn karamel" data-a="ajukan">' + ik('swap') + (p === 'admin' ? 'Pindahkan sesi' : 'Ajukan reschedule') + '</button>' }) + App.tabHp(ctx, p === 'admin' ? [['minggu', 'Mingguan'], ['daftar', 'Daftar'], ['reschedule', 'Reschedule']] : [['minggu', 'Mingguan'], ['reschedule', 'Reschedule']]) +
        '<div class="grid g2">' + (rows.length ? rows.map(function (r) {
          return '<div class="panel pad"><div class="baris antara" style="margin-bottom:12px"><div class="duo">' + K.avatar(r.nama_tentor) + '<div class="tumpuk"><b>' + e(r.nama_tentor) + '</b><span class="redup" style="font-size:12px">' + e(r.mapel + ' · ' + r.nama_paket) + '</span></div></div>' + K.status(r.status) + '</div>' +
            '<div class="baris antara" style="padding:12px;border-radius:16px;background:var(--isian)"><div class="tumpuk"><span class="label-caps">Semula</span><b style="text-decoration:line-through;color:var(--bahaya)">' + e(K.tglPendek(r.tanggal_asal) + ', ' + r.jam_asal.split('–')[0]) + '</b><span class="redup" style="font-size:12px">' + e(r.ruangan_asal) + '</span></div>' + ik('arrow-right') + '<div class="tumpuk" style="text-align:right"><span class="label-caps">Diajukan</span><b style="color:var(--ok)">' + e(K.tglPendek(r.tanggal_baru) + ', ' + r.jam_mulai) + '</b><span class="redup" style="font-size:12px">' + e(r.ruangan_baru) + '</span></div></div>' +
            (r.alasan ? '<p class="redup" style="font-size:12.5px;font-style:italic;margin-top:10px">“' + e(r.alasan) + '”</p>' : '') + (r.catatan_admin ? '<p style="font-size:12.5px;margin-top:6px">Catatan admin: ' + e(r.catatan_admin) + '</p>' : '') +
            (p === 'admin' && r.status === 'Menunggu' ? '<div class="baris" style="margin-top:12px"><button class="btn hijau" style="flex:1" data-putus="1" data-id="' + e(r.id) + '">' + ik('check') + 'Setujui</button><button class="btn bahaya" style="flex:1" data-putus="0" data-id="' + e(r.id) + '">Tolak</button></div>' : '') + '</div>';
        }).join('') : '<div class="panel pad" style="grid-column:1/-1">' + UI.kosong('Belum ada pengajuan reschedule', '', '', 'swap') + '</div>') + '</div>';
      ctx.aksi({ ajukan: function () { formResch(null, d); } });
      ctx.on('click', '[data-putus]', function (b) {
        var setuju = b.dataset.putus === '1';
        K.modalForm({ judul: setuju ? 'Setujui reschedule' : 'Tolak reschedule', tombol: setuju ? 'Setujui' : 'Tolak', sempit: true, fields: [{ k: 'catatan', label: 'Catatan untuk tentor', tipe: 'textarea', wajib: !setuju }],
          simpan: function (x) { return T('resch.putus', { id: b.dataset.id, setuju: setuju, catatan: x.catatan }).then(function (r) { UI.toast(r.message, 'ok'); }); }, selesai: function () { MR.Router.muatUlang(); } });
      });
    });
  }

  /* =================== PRESENSI & JURNAL =================== */
  MR.Router.daftar('presensi', {
    judul: 'Presensi', kerangka: 'tabel', peran: ['admin', 'tentor'],
    tabs: function () { return App.peran() === 'admin' ? [['sesi', 'Isi Presensi'], ['rekap', 'Rekap Siswa'], ['tentor', 'Check-in Tentor'], ['jurnal', 'Jurnal']] : [['sesi', 'Isi Presensi'], ['rekap', 'Rekap'], ['jurnal', 'Jurnal']]; },
    render: function (ctx) {
      var tab = ctx.q.tab || 'sesi';
      if (ctx.q.j) return halRoster(ctx, ctx.q.j, ctx.q.t || K.hariIni());
      if (tab === 'rekap') return halRekapPresensi(ctx);
      if (tab === 'tentor') return halCheckinTentor(ctx);
      if (tab === 'jurnal') return halJurnal(ctx);
      return Promise.all([Q('jadwal.list', {}), Q('jadwal.list', { mulai: K.tambahHari(K.hariIni(), -7) })]).then(function (x) {
        if (ctx.basi()) return;
        var semua = x[1].sesi.concat(x[0].sesi).filter(function (s) { return s.status !== 'Dipindah' && s.tanggal <= K.hariIni() && s.tanggal >= K.tambahHari(K.hariIni(), -7); });
        var lihat = {}; semua = semua.filter(function (s) { if (lihat[s.key]) return false; lihat[s.key] = 1; return true; }).sort(function (a, b) { return (b.tanggal + b.jam_mulai).localeCompare(a.tanggal + a.jam_mulai); });
        var hari = semua.filter(function (s) { return s.tanggal === K.hariIni(); }), lalu = semua.filter(function (s) { return s.tanggal !== K.hariIni(); });
        var baris = function (s) { return '<a class="sesi-baris item-klik" style="text-decoration:none" href="#/presensi?j=' + e(s.id_jadwal) + '&t=' + e(s.tanggal) + '"><div class="jam-blok">' + e(s.jam_mulai) + '<small>' + e(K.tglPendek(s.tanggal).split(',')[0]) + '</small></div><div class="tumpuk tumbuh"><b>' + e(s.mapel) + ' · ' + e(s.nama_paket) + '</b><span class="redup" style="font-size:12px">' + e(s.nama_tentor + ' · ' + s.nama_ruangan) + '</span></div>' + (s.terisi ? K.pill(s.hadir + '/' + s.jumlah_siswa + ' hadir', 'ok') : K.pill('Belum diisi', 'warn')) + ik('chevron-right', 'kecil') + '</a>'; };
        ctx.el.innerHTML = App.kepala({ eyebrow: ['Modul 3', 'Presensi & Jurnal'], judul: 'Presensi kelas', sub: 'Pilih sesi untuk mengisi kehadiran siswa dan jurnal mengajar.', aksi: App.peran() === 'tentor' ? '<button class="btn karamel" data-a="scan">' + ik('scan') + 'Check-in via QR</button>' : '' }) + App.tabHp(ctx, [['sesi', 'Isi'], ['rekap', 'Rekap'], ['jurnal', 'Jurnal']]) +
          '<div class="grid g2"><div class="panel pad"><h3 style="margin-bottom:12px">Hari ini</h3>' + (hari.map(baris).join('') || '<p class="redup">Tidak ada sesi hari ini.</p>') + '</div><div class="panel pad"><h3 style="margin-bottom:12px">7 hari terakhir</h3>' + (lalu.map(baris).join('') || '<p class="redup">Tidak ada sesi.</p>') + '</div></div>';
        ctx.aksi({ scan: function () { K.pindaiQR('Check-in via QR kelas').then(function (kode) { if (kode) T('checkin', { kode: kode }).then(function (r) { UI.toast(r.message, 'ok'); }, UI.galat); }); } });
      });
    }
  });
  function halRoster(ctx, idJ, tgl) {
    return Data.api('presensi.sesi', { id_jadwal: idJ, tanggal: tgl }).then(function (d) {
      if (ctx.basi()) return;
      var s = d.sesi, p = App.peran(), st = {}, ck = d.checkin;
      d.roster.forEach(function (r) { st[r.id_siswa] = { status: r.status, catatan: r.catatan }; });
      var tombol = function (r) { return '<div class="st-pilih" role="group" aria-label="Status ' + e(r.nama) + '">' + [['Hadir', 'H'], ['Izin', 'I'], ['Sakit', 'S'], ['Alfa', 'A']].map(function (x) { return '<button type="button" data-s="' + x[0] + '" data-id="' + e(r.id_siswa) + '" class="' + (st[r.id_siswa].status === x[0] ? 'on' : '') + '" title="' + x[0] + '"' + (d.bisa_edit ? '' : ' disabled') + '>' + x[1] + '</button>'; }).join('') + '</div>'; };
      ctx.el.innerHTML = App.kepala({ eyebrow: ['Presensi', K.tglPanjang(tgl)], judul: s.mapel + ' · ' + s.nama_paket, sub: s.jam_mulai + '–' + s.jam_selesai + ' · ' + s.nama_ruangan + ' · ' + s.nama_tentor, aksi: '<a class="btn" href="#/presensi">' + ik('chevron-left') + 'Daftar sesi</a>' }) +
        '<div class="grid g-utama"><div class="panel pad"><div class="panel-kepala"><div><h2>Daftar hadir</h2><p>' + d.roster.length + ' siswa · ketuk H / I / S / A</p></div>' + (d.bisa_edit ? '<button class="btn kecil hijau" data-a="semua">' + ik('check', 'kecil') + 'Semua hadir</button>' : '') + '</div>' +
        (d.bisa_edit ? '' : '<div class="catatan warn" style="margin-bottom:12px">' + ik('lock') + '<span>Batas pengisian 2 hari terlewati. Hubungi admin untuk koreksi.</span></div>') +
        '<div class="roster">' + d.roster.map(function (r) { return '<div class="roster-item">' + K.avatar(r.nama, 'kecil') + '<div class="tumpuk tumbuh"><b>' + e(r.nama) + (r.keluar ? ' <span class="pill">pindah kelas</span>' : '') + '</b><span class="redup" style="font-size:12px">NIS ' + e(r.nis || '-') + (r.metode === 'QR' ? ' · check-in QR' : '') + '</span></div>' + tombol(r) + '</div>'; }).join('') + '</div>' +
        '<div class="pemisah"></div><h3 style="margin-bottom:10px">Jurnal mengajar</h3>' + K.form([{ k: 'topik', label: 'Topik yang diajarkan', nilai: (d.jurnal || {}).topik || s.topik || '', l: 'l3' }, { k: 'kendala', label: 'Kendala / catatan untuk wali', nilai: (d.jurnal || {}).kendala || '', l: 'l3' }]) +
        (d.bisa_edit ? '<div class="simpan-lengket"><span class="redup" data-ringkas></span><button class="btn putih" data-a="simpan">' + ik('check') + 'Simpan presensi</button></div>' : '') + '</div>' +
        '<div class="tumpukan"><div class="panel pad"><h3 style="margin-bottom:10px">Check-in tentor</h3>' + (ck ? '<div class="info-baris"><span>Masuk</span><b>' + e(K.jam(ck.check_in)) + (ck.telat_menit ? ' <span style="color:var(--warn)">(+' + ck.telat_menit + ' mnt)</span>' : '') + '</b></div><div class="info-baris"><span>Keluar</span><b>' + e(ck.check_out ? K.jam(ck.check_out) : '-') + '</b></div><div class="info-baris"><span>Metode</span><b>' + e(ck.metode) + '</b></div>' : '<p class="redup">Belum check-in.</p>') +
        (p === 'tentor' && tgl === K.hariIni() ? (!ck ? '<button class="btn karamel penuh" style="margin-top:10px" data-a="checkin">' + ik('check-circle') + 'Check-in sekarang</button>' : !ck.check_out ? '<button class="btn penuh" style="margin-top:10px" data-a="checkout">' + ik('logout') + 'Check-out</button>' : '') : '') +
        (p === 'admin' ? '<button class="btn penuh" style="margin-top:10px" data-a="koreksi">' + ik('edit') + 'Koreksi check-in</button>' : '') + '</div>' +
        (d.qr ? '<div class="panel pad" style="text-align:center"><h3>QR kelas</h3><p class="redup" style="font-size:12.5px;margin:4px 0 12px">Tampilkan di kelas: tentor check-in & siswa/wali check-in mandiri.</p><div class="kode-qr-besar" data-qr></div><div class="baris" style="justify-content:center;margin-top:10px"><button class="btn kecil" data-a="salinqr">' + ik('copy', 'kecil') + 'Salin kode</button></div></div>' : '') + '</div></div>';
      var ringkas = function () { var n = { Hadir: 0, Izin: 0, Sakit: 0, Alfa: 0, kosong: 0 }; Object.keys(st).forEach(function (k) { n[st[k].status || 'kosong']++; }); var el = ctx.el.querySelector('[data-ringkas]'); if (el) el.textContent = n.Hadir + ' hadir · ' + n.Izin + ' izin · ' + n.Sakit + ' sakit · ' + n.Alfa + ' alfa' + (n.kosong ? ' · ' + n.kosong + ' belum' : ''); };
      ringkas();
      ctx.on('click', '.st-pilih button', function (b) { st[b.dataset.id].status = b.dataset.s; MR.qsa('button', b.parentNode).forEach(function (x) { x.classList.toggle('on', x === b); }); ringkas(); });
      if (d.qr) K.qrSvg(d.qr, 220).then(function (svg) { var q = ctx.el.querySelector('[data-qr]'); if (q) q.innerHTML = svg; });
      ctx.aksi({
        semua: function () { Object.keys(st).forEach(function (k) { st[k].status = 'Hadir'; }); MR.qsa('.st-pilih button', ctx.el).forEach(function (b) { b.classList.toggle('on', b.dataset.s === 'Hadir'); }); ringkas(); },
        simpan: function (b) {
          var items = Object.keys(st).filter(function (k) { return st[k].status; }).map(function (k) { return { id_siswa: k, status: st[k].status, catatan: st[k].catatan || '' }; });
          var j = K.bacaForm(ctx.el.querySelector('form'));
          if (!items.length) return UI.toast('Pilih status kehadiran minimal satu siswa.', 'warn');
          UI.kerja(b, function () { return T('presensi.simpan', { id_jadwal: idJ, tanggal: tgl, items: items, jurnal: j }); }).then(function (r) { UI.toast(r.message, 'ok'); MR.Router.ke('presensi'); }).catch(function () { });
        },
        checkin: function (b) { UI.kerja(b, function () { return T('checkin', { id_jadwal: idJ }); }).then(function (r) { UI.toast(r.message, 'ok'); MR.Router.muatUlang(); }).catch(function () { }); },
        checkout: function (b) { UI.kerja(b, function () { return T('checkout', { id_jadwal: idJ, tanggal: tgl }); }).then(function (r) { UI.toast(r.message, 'ok'); MR.Router.muatUlang(); }).catch(function () { }); },
        salinqr: function () { K.salin(d.qr, 'Kode QR'); },
        koreksi: function () { K.modalForm({ judul: 'Koreksi check-in tentor', sub: 'Tercatat di log audit.', fields: [{ k: 'jam_in', label: 'Jam masuk', tipe: 'time', wajib: true, l: 'l3', nilai: ck ? K.jam(ck.check_in) : s.jam_mulai }, { k: 'jam_out', label: 'Jam keluar', tipe: 'time', wajib: true, l: 'l3', nilai: ck && ck.check_out ? K.jam(ck.check_out) : s.jam_selesai }, { k: 'catatan', label: 'Alasan koreksi', wajib: true }],
          simpan: function (x) { return T('ptentor.koreksi', Object.assign({ id_jadwal: idJ, tanggal: tgl }, x)).then(function (r) { UI.toast(r.message, 'ok'); }); }, selesai: function () { MR.Router.muatUlang(); } }); }
      });
    });
  }
  function halRekapPresensi(ctx) {
    var f = ctx.st.rk = ctx.st.rk || { dari: K.tambahHari(K.hariIni(), -30), sampai: K.hariIni(), id_paket: '' };
    return Q('presensi.rekap', f).then(function (d) {
      if (ctx.basi()) return;
      ctx.el.innerHTML = App.kepala({ eyebrow: ['Presensi'], judul: 'Rekap kehadiran siswa', sub: 'Rata-rata kehadiran ' + d.total.persen + '% (' + d.total.Hadir + ' hadir dari ' + d.total.total + ' catatan).' }) + App.tabHp(ctx, [['sesi', 'Isi'], ['rekap', 'Rekap'], ['jurnal', 'Jurnal']]) +
        '<div class="panel pad"><div class="baris wrap" style="margin-bottom:12px"><label class="baris rapat">Dari <input class="inp" type="date" data-f-rk="dari" value="' + f.dari + '" style="width:auto;height:38px"></label><label class="baris rapat">Sampai <input class="inp" type="date" data-f-rk="sampai" value="' + f.sampai + '" style="width:auto;height:38px"></label><select class="inp" data-f-rk="id_paket" style="width:auto;height:38px"><option value="">Semua kelas</option>' + App.opsiPaket().map(function (o) { return '<option value="' + o.v + '"' + (f.id_paket === o.v ? ' selected' : '') + '>' + e(o.l) + '</option>'; }).join('') + '</select></div><div data-tabel></div></div>';
      ctx.on('change', '[data-f-rk]', function (i) { f[i.dataset.fRk] = i.value; MR.Router.tampilkan({ diam: true, bingkai: true }); });
      K.tabel(ctx.el.querySelector('[data-tabel]'), { data: d.rows, kunci: 'id_siswa', per: 15, ekspor: { nama: 'Rekap presensi ' + f.dari + ' sd ' + f.sampai }, filter: [{ k: 'jenjang', label: 'Jenjang', opsi: App.jenjangOpsi }], urutAwal: { k: 'persen', arah: 1 },
        kolom: [{ k: 'nama', label: 'Siswa', utama: true, render: function (r) { return '<a class="utama-teks" href="#/murid/' + e(r.id_siswa) + '">' + e(r.nama) + '</a><div class="sub-teks">' + e(r.nama_paket) + '</div>'; } }, { k: 'Hadir', label: 'H', kelas: 'tengah' }, { k: 'Izin', label: 'I', kelas: 'tengah' }, { k: 'Sakit', label: 'S', kelas: 'tengah' }, { k: 'Alfa', label: 'A', kelas: 'tengah' },
          { k: 'persen', label: '% Hadir', render: function (r) { return '<div class="tumpuk" style="min-width:100px;gap:4px"><b>' + r.persen + '%</b>' + K.bar(r.persen, r.persen >= 80 ? 'hijau' : '') + '</div>'; } }] });
    });
  }
  function halCheckinTentor(ctx) {
    var per = ctx.st.per || K.bulanIni();
    return Q('ptentor.list', { periode: per }).then(function (rows) {
      if (ctx.basi()) return;
      ctx.el.innerHTML = App.kepala({ eyebrow: ['Presensi'], judul: 'Check-in tentor', sub: 'Dasar perhitungan honor. Periode ' + K.periode(per) + '.', aksi: '<input class="inp" type="month" value="' + per + '" data-per style="width:auto">' }) + '<div class="panel pad" data-tabel></div>';
      ctx.on('change', '[data-per]', function (i) { ctx.st.per = i.value; MR.Router.tampilkan({ diam: true, bingkai: true }); });
      K.tabel(ctx.el.querySelector('[data-tabel]'), { data: rows, per: 15, ekspor: { nama: 'Check-in tentor ' + per }, filter: [{ k: 'metode', label: 'Metode', opsi: ['Tombol', 'QR', 'Koreksi'] }],
        kolom: [{ k: 'tanggal', label: 'Tanggal', render: function (r) { return K.tglPendek(r.tanggal); } }, { k: 'nama_tentor', label: 'Tentor', utama: true }, { k: 'mapel', label: 'Kelas', render: function (r) { return e(r.mapel) + '<div class="sub-teks">' + e(r.nama_paket + ' · ' + r.jam) + '</div>'; } },
          { k: 'check_in', label: 'Masuk', render: function (r) { return e(K.jam(r.check_in)) + (r.telat_menit ? ' <span style="color:var(--warn)">+' + r.telat_menit + '</span>' : ''); } }, { k: 'check_out', label: 'Keluar', render: function (r) { return e(K.jam(r.check_out) || '-'); } }, { k: 'durasi_menit', label: 'Menit', kelas: 'tengah' }, { k: 'metode', label: 'Metode', render: function (r) { return K.pill(r.metode, r.metode === 'Koreksi' ? 'warn' : ''); } }] });
    });
  }
  function halJurnal(ctx) {
    return Q('jurnal.list', {}).then(function (rows) {
      if (ctx.basi()) return;
      ctx.el.innerHTML = App.kepala({ eyebrow: ['Presensi'], judul: 'Jurnal mengajar', sub: 'Topik & kendala per sesi (30 hari terakhir), terlihat oleh admin dan wali.' }) + App.tabHp(ctx, [['sesi', 'Isi'], ['rekap', 'Rekap'], ['jurnal', 'Jurnal']]) + '<div class="panel pad" data-tabel></div>';
      K.tabel(ctx.el.querySelector('[data-tabel]'), { data: rows, per: 15, ekspor: { nama: 'Jurnal mengajar' }, kolom: [{ k: 'tanggal', label: 'Tanggal', render: function (r) { return K.tglPendek(r.tanggal); } }, { k: 'mapel', label: 'Kelas', utama: true, render: function (r) { return '<span class="utama-teks">' + e(r.mapel) + '</span><div class="sub-teks">' + e(r.nama_paket) + '</div>'; } }, { k: 'nama_tentor', label: 'Tentor' }, { k: 'topik', label: 'Topik' }, { k: 'kendala', label: 'Kendala' }] });
    });
  }

  /* =================== PORTAL BELAJAR =================== */
  MR.Router.daftar('belajar', {
    judul: 'Portal Belajar', kerangka: 'tabel',
    tabs: function () { var k = App.dash().kpi || {}; return App.peran() === 'admin' ? [['seri', 'Seri Materi'], ['verifikasi', 'Verifikasi', k.materi_menunggu || '']] : null; },
    render: function (ctx) {
      if (ctx.arg[0]) return halSeri(ctx, ctx.arg[0], ctx.arg[1]);
      if (ctx.q.tab === 'verifikasi' && App.peran() === 'admin') return halVerifMateri(ctx);
      var p = App.peran(), idS = p === 'wali' ? App.anakAktif() : '';
      return Q('seri.list', idS ? { id_siswa: idS } : {}).then(function (rows) {
        if (ctx.basi()) return;
        var j = ctx.st.j || '';
        var tampil = rows.filter(function (r) { return !j || r.jenjang === j; });
        var kartu = function (r, i) {
          return '<a class="kartu-pastel ' + (PASTEL[r.jenjang] || 'sage') + ' klik seri-kartu" href="#/belajar/' + e(r.id) + '" style="text-decoration:none"><div class="baris antara"><span class="pill">' + e(r.jenjang + (r.kelas ? ' · Kelas ' + r.kelas : '') + ' · ' + r.mapel) + '</span>' + (r.status === 'Nonaktif' ? '<span class="pill gelap">Nonaktif</span>' : r.berurutan === 'YA' ? ik('lock', 'kecil') : '') + '</div>' +
            '<h3 style="font-size:17px">' + e(r.judul_seri) + '</h3><span class="redup" style="font-size:12.5px">' + e(r.bab ? 'Bab: ' + r.bab : r.deskripsi || '') + '</span><div class="baris wrap rapat" style="margin-top:auto"><span class="pill">' + ik('layers', 'kecil') + r.jumlah + ' episode</span>' + (r.video ? '<span class="pill">' + ik('video', 'kecil') + r.video + ' video</span>' : '') + (r.menit ? '<span class="pill">' + ik('clock', 'kecil') + r.menit + ' mnt</span>' : '') + (r.menunggu && p !== 'wali' ? '<span class="pill gelap">' + r.menunggu + ' menunggu</span>' : '') + '</div>' +
            (p === 'wali' ? '<div class="tumpuk" style="gap:4px"><span class="baris antara" style="font-size:12px"><span>Progres</span><b>' + r.persen + '%</b></span>' + K.bar(r.persen, 'gelap') + '</div>' : (r.nama_tentor ? '<span class="redup baris rapat" style="font-size:12px">' + ik('user', 'kecil') + e(r.nama_tentor) + '</span>' : '')) + '</a>';
        };
        ctx.el.innerHTML = App.kepala({ eyebrow: ['Modul 4', 'Portal Belajar Digital'], judul: p === 'wali' ? 'Lanjutkan belajar' : 'Portal belajar', sub: p === 'wali' ? 'Video berseri, modul, dan latihan sesuai paket anak Anda.' : 'Kelola seri materi: video YouTube (Unlisted), PDF/PPT/Docs, gambar & latihan.', aksi: p !== 'wali' ? '<button class="btn karamel" data-a="seri" data-kunci="n">' + ik('plus') + 'Seri baru</button>' : '' }) +
          (p === 'admin' ? App.tabHp(ctx, [['seri', 'Seri'], ['verifikasi', 'Verifikasi']]) : '') +
          '<div class="baris wrap rapat" style="margin-bottom:14px">' + ['', 'SD', 'SMP', 'SMA'].map(function (x) { return '<button class="chip ' + (j === x ? 'aktif' : '') + '" data-j="' + x + '">' + (x || 'Semua') + '</button>'; }).join('') + '</div>' +
          (tampil.length ? '<div class="grid g3">' + tampil.map(kartu).join('') + '</div>' : '<div class="panel pad">' + UI.kosong(p === 'wali' ? 'Belum ada materi untuk paket ini' : 'Belum ada seri materi', p === 'wali' ? 'Materi akan muncul setelah tentor mengunggah.' : 'Buat seri lalu tambahkan episode.', '', 'book') + '</div>');
        ctx.on('click', '[data-j]', function (b) { ctx.st.j = b.dataset.j; MR.Router.tampilkan({ diam: true }); });
        ctx.aksi({ seri: function () { formSeri(null); } });
      });
    }
  });
  function formSeri(s) {
    K.modalForm({ judul: s ? 'Ubah seri' : 'Seri materi baru', lebar: true, nilai: s || { status: 'Aktif', berurutan: 'TIDAK' },
      fields: [{ k: 'judul_seri', label: 'Judul seri', wajib: true, l: 'l4' }, { k: 'jenjang', label: 'Jenjang', tipe: 'select', opsi: App.jenjangOpsi, wajib: true, l: 'l2' }, { k: 'kelas', label: 'Kelas (kosong = semua)', l: 'l2' }, { k: 'mapel', label: 'Mata pelajaran', wajib: true, l: 'l2' }, { k: 'bab', label: 'Bab', l: 'l2' },
        { k: 'deskripsi', label: 'Deskripsi', tipe: 'textarea', baris: 2 }, { k: 'id_paket_akses', label: 'Akses paket (kosong = semua paket di jenjang ini)', tipe: 'cekgrup', opsi: App.opsiPaket() },
        { k: 'berurutan', label: 'Episode berurutan (episode berikutnya terkunci sampai yang sebelumnya selesai)', tipe: 'saklar', l: 'l4' }, { k: 'status', label: 'Status', tipe: 'select', opsi: ['Aktif', 'Nonaktif'], kosong: false, l: 'l2' }],
      hapus: s ? function () { return T('seri.hapus', { id: s.id }).then(function (x) { UI.toast(x.message, 'ok'); MR.Router.ke('belajar'); }); } : null,
      simpan: function (d) { if (s) d.id = s.id; return T('seri.simpan', d).then(function (x) { UI.toast(x.message, 'ok'); if (!s) MR.Router.ke('belajar/' + x.data.id); }); }, selesai: function () { MR.Router.muatUlang(); } });
  }
  function formMateri(seri, m) {
    var url = m ? m.url_atau_id_drive : '';
    K.modalForm({ judul: m ? 'Ubah episode' : 'Episode baru', sub: seri.judul_seri, lebar: true, nilai: m ? Object.assign({}, m, { lampiran_teks: (m.lampiran || []).map(function (l) { return l.judul + ' | ' + l.url; }).join('\n') }) : { tipe: 'Video', urutan_part: '' },
      fields: [{ k: 'judul', label: 'Judul episode', wajib: true, l: 'l4' }, { k: 'urutan_part', label: 'Urutan (Part)', tipe: 'number', min: 1, l: 'l2' }, { k: 'tipe', label: 'Tipe', tipe: 'select', opsi: ['Video', 'PDF', 'PPT', 'Docs', 'Gambar', 'Latihan', 'Tautan'], kosong: false, l: 'l2' },
        { k: 'url_atau_id_drive', label: 'Tautan YouTube / Google Drive / Docs', wajib: true, l: 'l4', ph: 'https://youtu.be/… atau https://drive.google.com/file/d/…', bantu: 'Untuk video gunakan YouTube "Tidak publik" (Unlisted). Atau unggah berkas →' },
        { k: 'durasi_menit', label: 'Durasi (menit)', tipe: 'number', min: 0, l: 'l2' }, { html: '<button type="button" class="btn kecil" data-unggah style="margin-top:24px">' + ik('upload', 'kecil') + 'Unggah berkas (PDF/PPT/DOC/gambar)</button>', l: 'l4' },
        { k: 'deskripsi', label: 'Ringkasan / rumus cepat', tipe: 'textarea', baris: 3 }, { k: 'lampiran_teks', label: 'Lampiran (satu per baris: Judul | tautan)', tipe: 'textarea', baris: 2, ph: 'Modul Bab 2 | https://drive.google.com/file/d/…' },
        { k: 'id_paket_akses', label: 'Batasi ke paket (opsional)', tipe: 'cekgrup', opsi: App.opsiPaket(function (p) { return p.jenjang === seri.jenjang; }) }],
      hapus: m ? function () { return T('materi.hapus', { id: m.id }).then(function (x) { UI.toast(x.message, 'ok'); }); } : null,
      saatBuka: function (md, form) {
        md.el.querySelector('[data-unggah]').onclick = function () {
          var b = this;
          K.pilihBerkas({ accept: '.pdf,.ppt,.pptx,.doc,.docx,image/jpeg,image/png,image/webp' }).then(function (f) {
            if (!f) return; return UI.kerja(b, function () { return T('berkas.unggah', { nama: f.nama, mime: f.mime, base64: f.base64, jenjang: seri.jenjang, mapel: seri.mapel }, { segarkanBoot: false }); }).then(function (r) {
              form.querySelector('[name=url_atau_id_drive]').value = 'https://drive.google.com/file/d/' + r.data.id + '/view';
              var t = form.querySelector('[name=tipe]'); if (t.value === 'Video') t.value = /pdf/.test(f.mime) ? 'PDF' : /image/.test(f.mime) ? 'Gambar' : /presentation|powerpoint/.test(f.mime) ? 'PPT' : 'Docs';
              UI.toast('Berkas terunggah: ' + r.data.nama, 'ok');
            });
          }).catch(UI.galat);
        };
      },
      simpan: function (d) {
        if (m) d.id = m.id; d.id_seri = seri.id;
        d.lampiran = String(d.lampiran_teks || '').split('\n').map(function (l) { var p = l.split('|'); return p.length > 1 ? { judul: p[0].trim(), url: p.slice(1).join('|').trim() } : null; }).filter(Boolean);
        return T('materi.simpan', d).then(function (x) { UI.toast(x.message, x.data.status_verifikasi === 'Menunggu' ? 'warn' : 'ok'); });
      }, selesai: function () { MR.Router.muatUlang(); } });
  }
  function pemutar(m) {
    if (!m) return '<div class="pemutar"><div class="tutup-kunci">' + ik('book', 'besar') + '<p>Pilih episode di samping.</p></div></div>';
    if (m.terkunci) return '<div class="pemutar"><div class="tutup-kunci"><div class="tumpuk" style="align-items:center;gap:10px">' + ik('lock', 'besar') + '<b>Episode terkunci</b><p class="redup" style="color:#ccc">Selesaikan episode sebelumnya terlebih dahulu.</p></div></div></div>';
    var md = K.media(m.url_atau_id_drive);
    if (m.tipe === 'Gambar' && md.thumb) return '<div class="pemutar" style="background:#fff"><img src="' + e(md.thumb) + '" alt="' + e(m.judul) + '" loading="lazy"></div>';
    if (md.embed) return '<div class="pemutar"><iframe src="' + e(md.embed) + '" title="' + e(m.judul) + '" allow="accelerometer; autoplay; clipboard-write; encrypted-media; picture-in-picture; fullscreen" allowfullscreen loading="lazy"></iframe></div>';
    return '<div class="pemutar"><div class="tutup-kunci"><div class="tumpuk" style="align-items:center;gap:12px">' + ik('external', 'besar') + '<b>Materi di tautan luar</b><a class="btn putih" target="_blank" rel="noopener" href="' + e(md.buka) + '">Buka materi</a></div></div></div>';
  }
  function halSeri(ctx, idSeri, idMateri) {
    var p = App.peran(), idS = p === 'wali' ? App.anakAktif() : '';
    return Q('materi.list', idS ? { id_seri: idSeri, id_siswa: idS } : { id_seri: idSeri }).then(function (d) {
      if (ctx.basi()) return;
      var seri = d.seri, eps = d.materi, aktif = eps.filter(function (m) { return m.id === idMateri; })[0] || eps.filter(function (m) { return !m.selesai && !m.terkunci; })[0] || eps[0];
      var bisaKelola = p === 'admin' || (p === 'tentor' && (!seri.id_tentor || seri.id_tentor === (Sesi.me.tentor || {}).id));
      var md = aktif ? K.media(aktif.url_atau_id_drive) : {};
      ctx.el.innerHTML = '<div class="baris wrap rapat redup" style="font-size:12.5px;margin-bottom:8px"><a href="#/belajar">Portal belajar</a>' + ik('chevron-right', 'kecil') + e(seri.jenjang + (seri.kelas ? ' kelas ' + seri.kelas : '')) + ik('chevron-right', 'kecil') + e(seri.mapel) + '</div>' +
        App.kepala({ judul: seri.judul_seri, sub: seri.deskripsi || (seri.bab ? 'Bab ' + seri.bab : ''), aksi: (bisaKelola ? '<button class="btn" data-a="ubahseri">' + ik('edit') + 'Ubah seri</button><button class="btn karamel" data-a="ep">' + ik('plus') + 'Episode</button>' : '') + (p === 'wali' && aktif && !aktif.terkunci ? '<button class="btn ' + (aktif.selesai ? '' : 'putih') + '" data-a="tandai">' + ik('check-circle') + (aktif.selesai ? 'Batalkan selesai' : 'Tandai selesai') + '</button>' : '') }) +
        '<div class="grid g-utama"><div class="tumpukan">' + pemutar(aktif) + (aktif ? '<div class="panel pad"><div class="baris antara wrap"><div class="tumpuk"><span class="label-caps">Part ' + aktif.urutan_part + ' · ' + e(aktif.tipe) + (aktif.durasi_menit ? ' · ' + aktif.durasi_menit + ' menit' : '') + '</span><h2 style="margin-top:4px">' + e(aktif.judul) + '</h2></div><div class="baris rapat">' +
          (md.buka && !aktif.terkunci ? '<a class="btn kecil" target="_blank" rel="noopener" href="' + e(md.buka) + '">' + ik('external', 'kecil') + 'Buka</a>' : '') + (md.unduh && !aktif.terkunci ? '<a class="btn kecil" target="_blank" rel="noopener" href="' + e(md.unduh) + '">' + ik('download', 'kecil') + 'Unduh</a>' : '') + (bisaKelola ? '<button class="btn kecil" data-a="ubahep">' + ik('edit', 'kecil') + 'Ubah</button>' : '') + '</div></div>' +
          (aktif.status_verifikasi && aktif.status_verifikasi !== 'Terbit' ? '<div class="catatan ' + (aktif.status_verifikasi === 'Ditolak' ? 'bahaya' : 'warn') + '" style="margin-top:10px">' + ik('info') + '<span>Status: ' + e(aktif.status_verifikasi) + (aktif.alasan ? ' — ' + e(aktif.alasan) : '') + '</span></div>' : '') +
          (aktif.deskripsi ? '<p style="margin-top:12px;white-space:pre-wrap;line-height:1.7">' + e(aktif.deskripsi) + '</p>' : '') +
          ((aktif.lampiran || []).length ? '<div class="pemisah"></div><h3 style="margin-bottom:8px">Lampiran</h3>' + aktif.lampiran.map(function (l) { var x = K.media(l.url); return '<a class="daftar-item item-klik" style="text-decoration:none" target="_blank" rel="noopener" href="' + e(x.unduh || x.buka) + '"><span class="ikon-bulat">' + ik('file', 'kecil') + '</span><b class="tumbuh">' + e(l.judul) + '</b>' + ik('download', 'kecil') + '</a>'; }).join('') : '') + '</div>' : '') + '</div>' +
        '<div class="panel pad" style="align-self:start"><div class="panel-kepala"><div><span class="label-caps">Silabus terstruktur</span><h3 style="margin-top:4px">Daftar episode</h3></div>' + (d.progres ? K.pill(Math.round(d.progres.selesai / Math.max(1, d.progres.total) * 100) + '% selesai', 'ok') : '') + '</div>' +
        (d.progres ? K.bar(d.progres.selesai / Math.max(1, d.progres.total) * 100, 'ungu') + '<div style="height:12px"></div>' : '') +
        (eps.length ? eps.map(function (m) { return '<a class="episode ' + (aktif && m.id === aktif.id ? 'aktif ' : '') + (m.terkunci ? 'kunci' : '') + '" href="#/belajar/' + e(seri.id) + '/' + e(m.id) + '" style="text-decoration:none;margin-bottom:8px"><span class="st ' + (m.selesai ? 'ok' : '') + '">' + ik(m.terkunci ? 'lock' : m.selesai ? 'check' : m.tipe === 'Video' ? 'play' : 'file', 'kecil') + '</span><div class="tumpuk tumbuh"><b class="potong" style="font-size:13.5px">' + e(m.judul) + '</b><span class="redup" style="font-size:11.5px">Part ' + m.urutan_part + ' · ' + e(m.tipe) + (m.durasi_menit ? ' · ' + m.durasi_menit + ' mnt' : '') + (m.status_verifikasi && m.status_verifikasi !== 'Terbit' ? ' · ' + m.status_verifikasi : '') + '</span></div></a>'; }).join('') : UI.kosong('Belum ada episode', bisaKelola ? 'Tambahkan episode pertama.' : '', '', 'layers')) + '</div></div>';
      ctx.aksi({
        ubahseri: function () { formSeri(seri); }, ep: function () { formMateri(seri, null); }, ubahep: function () { formMateri(seri, aktif); },
        tandai: function (b) { UI.kerja(b, function () { return T('progres.tandai', { id_siswa: idS, id_materi: aktif.id, selesai: !aktif.selesai }); }).then(function (r) { UI.toast(r.message, 'ok'); MR.Router.muatUlang(); }).catch(function () { }); }
      });
    });
  }
  function halVerifMateri(ctx) {
    return Q('materi.antrean', {}).then(function (rows) {
      if (ctx.basi()) return;
      ctx.el.innerHTML = App.kepala({ eyebrow: ['Portal belajar'], judul: 'Verifikasi konten', sub: 'Materi dari tentor tampil ke siswa setelah diterbitkan.' }) + App.tabHp(ctx, [['seri', 'Seri'], ['verifikasi', 'Verifikasi']]) +
        (rows.length ? '<div class="grid g2">' + rows.map(function (m) { var md = K.media(m.url_atau_id_drive); return '<div class="panel pad"><div class="baris antara"><span class="pill">' + e(m.jenjang + ' · ' + m.mapel + ' · ' + m.tipe) + '</span><span class="redup" style="font-size:12px">' + e(m.nama_tentor) + '</span></div><h3 style="margin:10px 0 4px">' + e(m.judul) + '</h3><p class="redup" style="font-size:12.5px">Seri: ' + e(m.judul_seri) + '</p>' + (md.thumb && m.tipe === 'Video' ? '<img src="' + e(md.thumb) + '" alt="" style="border-radius:14px;margin-top:10px;width:100%;aspect-ratio:16/9;object-fit:cover" loading="lazy">' : '') +
          '<div class="baris wrap" style="margin-top:12px"><a class="btn kecil" target="_blank" rel="noopener" href="' + e(md.buka) + '">' + ik('eye', 'kecil') + 'Pratinjau</a><button class="btn kecil hijau" data-v="1" data-id="' + e(m.id) + '">' + ik('check', 'kecil') + 'Terbitkan</button><button class="btn kecil bahaya" data-v="0" data-id="' + e(m.id) + '">Kembalikan</button></div></div>'; }).join('') + '</div>' : '<div class="panel pad">' + UI.kosong('Tidak ada antrean', 'Semua materi sudah diverifikasi.', '', 'check-circle') + '</div>');
      ctx.on('click', '[data-v]', function (b) {
        if (b.dataset.v === '1') UI.kerja(b, function () { return T('materi.verifikasi', { id: b.dataset.id, terima: true }); }).then(function (r) { UI.toast(r.message, 'ok'); MR.Router.muatUlang(); }).catch(function () { });
        else K.modalForm({ judul: 'Kembalikan ke tentor', tombol: 'Kembalikan', fields: [{ k: 'alasan', label: 'Alasan', tipe: 'textarea', wajib: true }], simpan: function (x) { return T('materi.verifikasi', { id: b.dataset.id, terima: false, alasan: x.alasan }); }, selesai: function () { MR.Router.muatUlang(); } });
      });
    });
  }

  /* =================== NILAI & TRYOUT =================== */
  MR.Router.daftar('nilai', {
    judul: 'Nilai & Tryout', kerangka: 'tabel',
    tabs: function () { return App.peran() === 'wali' ? null : [['input', 'Input Nilai'], ['rekap', 'Rekap Kelas'], ['daftar', 'Semua Nilai']]; },
    render: function (ctx) {
      var p = App.peran();
      if (p === 'wali') return W.halNilaiWali(ctx);
      var tab = ctx.q.tab || 'input', paketSaya = p === 'tentor' ? (App.ref().paket_saya || []) : null;
      var opsiPaket = App.opsiPaket(function (x) { return !paketSaya || paketSaya.indexOf(x.id) > -1; });
      if (tab === 'rekap') return halRekapNilai(ctx, opsiPaket);
      if (tab === 'daftar') return Q('nilai.list', {}).then(function (d) {
        if (ctx.basi()) return;
        ctx.el.innerHTML = App.kepala({ eyebrow: ['Modul 5'], judul: 'Semua nilai', sub: d.rows.length + ' nilai tersimpan.' }) + App.tabHp(ctx, [['input', 'Input'], ['rekap', 'Rekap'], ['daftar', 'Semua']]) + '<div class="panel pad" data-tabel></div>';
        var tb = K.tabel(ctx.el.querySelector('[data-tabel]'), { data: d.rows, st: ctx.st.dn = ctx.st.dn || {}, per: 15, pilih: true, aksiPilih: '<button class="btn mini bahaya" data-hapus-nilai>' + ik('trash', 'kecil') + 'Hapus terpilih</button>', ekspor: { nama: 'Nilai' },
          filter: [{ k: 'jenis', label: 'Jenis', opsi: ['Tryout', 'Kuis', 'Simulasi', 'Ulangan'] }, { k: 'nama_ujian', label: 'Ujian', opsi: d.ujian }, { k: 'mapel', label: 'Mapel', opsi: d.mapel }],
          kolom: [{ k: 'tanggal', label: 'Tanggal', render: function (r) { return K.tgl(r.tanggal); } }, { k: 'nama', label: 'Siswa', utama: true, render: function (r) { return '<a class="utama-teks" href="#/murid/' + e(r.id_siswa) + '">' + e(r.nama) + '</a><div class="sub-teks">' + e(r.nama_paket) + '</div>'; } }, { k: 'nama_ujian', label: 'Ujian' }, { k: 'mapel', label: 'Mapel / bab', render: function (r) { return e(r.mapel) + '<div class="sub-teks">' + e(r.bab || '') + '</div>'; } },
            { k: 'skor', label: 'Skor', kelas: 'kanan', render: function (r) { return '<b>' + r.skor + '</b><span class="sub-teks">/' + r.skor_maks + '</span>'; } }, { k: 'persen', label: '%', kelas: 'kanan', render: function (r) { return K.pill(r.persen + '%', r.persen >= 85 ? 'ok' : r.persen < 60 ? 'bahaya' : ''); } }] });
        ctx.on('click', '[data-hapus-nilai]', function (b) { var ids = tb.terpilih(); UI.konfirmasi({ judul: 'Hapus ' + ids.length + ' nilai?', ok: 'Hapus', bahaya: true }).then(function (y) { if (y) UI.kerja(b, function () { return T('nilai.hapus', { ids: ids }); }).then(function (r) { UI.toast(r.message, 'ok'); MR.Router.muatUlang(); }).catch(function () { }); }); });
      });
      var f = ctx.st.in = ctx.st.in || { id_paket: (opsiPaket[0] || {}).v || '', jenis: 'Tryout', tanggal: K.hariIni(), skor_maks: 100 };
      return Q('master.list', { entitas: 'siswa' }).then(function (sw) {
        if (ctx.basi()) return;
        var roster = sw.filter(function (s) { return s.id_paket_aktif === f.id_paket && s.status === 'Aktif'; });
        ctx.el.innerHTML = App.kepala({ eyebrow: ['Modul 5', 'Evaluasi & Tryout'], judul: 'Input nilai', sub: 'Isi skor per siswa untuk satu ujian sekaligus. Skor tidak boleh melebihi skor maksimum.' }) + App.tabHp(ctx, [['input', 'Input'], ['rekap', 'Rekap'], ['daftar', 'Semua']]) +
          '<div class="panel pad"><form class="form" novalidate data-kepala>' + K.field({ k: 'id_paket', label: 'Kelas / paket', tipe: 'select', opsi: opsiPaket, wajib: true, l: 'l2', kosong: false }, f.id_paket) + K.field({ k: 'jenis', label: 'Jenis', tipe: 'select', opsi: ['Tryout', 'Kuis', 'Simulasi', 'Ulangan'], kosong: false, l: 'l2' }, f.jenis) + K.field({ k: 'tanggal', label: 'Tanggal', tipe: 'date', l: 'l2' }, f.tanggal) +
          K.field({ k: 'nama_ujian', label: 'Nama ujian', wajib: true, ph: 'mis. Tryout UTBK Seri 04', l: 'l2' }, f.nama_ujian) + K.field({ k: 'mapel', label: 'Mapel / subtes', wajib: true, l: 'l2' }, f.mapel) + K.field({ k: 'bab', label: 'Bab', l: 'l1' }, f.bab) + K.field({ k: 'skor_maks', label: 'Skor maks', tipe: 'number', min: 1, l: 'l1' }, f.skor_maks) + '</form>' +
          '<div class="pemisah"></div>' + (roster.length ? '<div class="roster">' + roster.map(function (s) { return '<div class="roster-item">' + K.avatar(s.nama, 'kecil') + '<div class="tumpuk tumbuh"><b>' + e(s.nama) + '</b><span class="redup" style="font-size:12px">NIS ' + e(s.nis) + '</span></div><input class="inp skor-inp" type="number" inputmode="decimal" min="0" data-skor="' + e(s.id) + '" placeholder="skor" aria-label="Skor ' + e(s.nama) + '"></div>'; }).join('') + '</div>' : UI.kosong('Tidak ada siswa aktif di kelas ini', '', '', 'users')) +
          '<div class="simpan-lengket"><span class="redup" data-n></span><button class="btn putih" data-a="simpan">' + ik('check') + 'Simpan nilai</button></div></div>';
        var form = ctx.el.querySelector('[data-kepala]');
        form.addEventListener('change', function (ev) { Object.assign(f, K.bacaForm(form)); if (ev.target.name === 'id_paket') MR.Router.tampilkan({ diam: true }); });
        var hitung = function () { var n = MR.qsa('[data-skor]', ctx.el).filter(function (i) { return i.value !== ''; }).length; ctx.el.querySelector('[data-n]').textContent = n + ' dari ' + roster.length + ' siswa terisi'; };
        ctx.on('input', '[data-skor]', hitung); hitung();
        ctx.aksi({ simpan: function (b) {
          var h = K.bacaForm(form), fe = K.validasi([{ k: 'nama_ujian', wajib: true }, { k: 'mapel', wajib: true }, { k: 'skor_maks', wajib: true, tipe: 'number', min: 1 }], h);
          if (Object.keys(fe).length) return UI.tandaiGalat(form, fe);
          var items = MR.qsa('[data-skor]', ctx.el).filter(function (i) { return i.value !== ''; }).map(function (i) { return { id_siswa: i.dataset.skor, skor: Number(i.value) }; });
          var lebih = items.filter(function (x) { return x.skor > Number(h.skor_maks) || x.skor < 0; });
          if (lebih.length) { UI.toast(lebih.length + ' skor di luar 0–' + h.skor_maks + '.', 'warn'); MR.qsa('[data-skor]', ctx.el).forEach(function (i) { i.style.borderColor = i.value !== '' && (Number(i.value) > Number(h.skor_maks) || Number(i.value) < 0) ? 'var(--bahaya)' : ''; }); return; }
          if (!items.length) return UI.toast('Isi skor minimal satu siswa.', 'warn');
          UI.kerja(b, function () { return T('nilai.simpan', Object.assign(h, { items: items })); }).then(function (r) { UI.toast(r.message, 'ok'); MR.qsa('[data-skor]', ctx.el).forEach(function (i) { i.value = ''; }); hitung(); }).catch(function () { });
        } });
      });
    }
  });
  function halRekapNilai(ctx, opsiPaket) {
    var f = ctx.st.rn = ctx.st.rn || { id_paket: (opsiPaket[0] || {}).v || '', nama_ujian: '' };
    if (!f.id_paket) { ctx.el.innerHTML = UI.kosong('Belum ada kelas', '', '', 'users'); return; }
    return Promise.all([Q('nilai.rekap', f), Q('nilai.list', { id_paket: f.id_paket })]).then(function (x) {
      if (ctx.basi()) return;
      var d = x[0], uj = x[1].ujian;
      ctx.el.innerHTML = App.kepala({ eyebrow: ['Modul 5'], judul: 'Rekap nilai kelas', sub: 'Rata-rata kelas ' + d.rata_kelas + ' · ' + d.rows.length + ' siswa dinilai.' }) + App.tabHp(ctx, [['input', 'Input'], ['rekap', 'Rekap'], ['daftar', 'Semua']]) +
        '<div class="baris wrap" style="margin-bottom:14px"><select class="inp" data-rn="id_paket" style="width:auto">' + opsiPaket.map(function (o) { return '<option value="' + o.v + '"' + (o.v === f.id_paket ? ' selected' : '') + '>' + e(o.l) + '</option>'; }).join('') + '</select><select class="inp" data-rn="nama_ujian" style="width:auto"><option value="">Semua ujian</option>' + uj.map(function (u) { return '<option' + (u === f.nama_ujian ? ' selected' : '') + '>' + e(u) + '</option>'; }).join('') + '</select></div>' +
        '<div class="grid g-2-1"><div class="panel pad" data-tabel></div><div class="tumpukan"><div class="panel pad"><h3 style="margin-bottom:6px">Rata-rata per bab</h3><p class="redup" style="font-size:12.5px;margin-bottom:10px">Bab dengan nilai terendah = materi tersulit</p><div class="grafik" data-gr></div></div></div></div>';
      ctx.on('change', '[data-rn]', function (s) { f[s.dataset.rn] = s.value; if (s.dataset.rn === 'id_paket') f.nama_ujian = ''; MR.Router.tampilkan({ diam: true, bingkai: true }); });
      K.tabel(ctx.el.querySelector('[data-tabel]'), { data: d.rows, kunci: 'id_siswa', per: 15, ekspor: { nama: 'Rekap nilai' }, urutAwal: { k: 'peringkat', arah: 1 }, kolom: [{ k: 'peringkat', label: '#', kelas: 'tengah' }, { k: 'nama', label: 'Siswa', utama: true, render: function (r) { return '<a class="utama-teks" href="#/murid/' + e(r.id_siswa) + '">' + e(r.nama) + '</a>'; } }, { k: 'jumlah', label: 'Penilaian', kelas: 'tengah' }, { k: 'rata', label: 'Rata-rata (%)', kelas: 'kanan', render: function (r) { return '<b>' + r.rata + '</b>'; } }] });
      ctx.grafik(function () { K.grafik(ctx.el.querySelector('[data-gr]'), { jenis: 'batang', label: d.bab.map(function (b) { return b.bab.split(' · ')[1] || b.bab; }), labelPanjang: d.bab.map(function (b) { return b.bab; }), seri: [{ nama: 'Rata-rata', data: d.bab.map(function (b) { return b.rata; }) }], fmt: function (v) { return v + '%'; }, tinggi: 220, kiri: 36 }); });
    });
  }

  /* =================== HONOR (tentor) =================== */
  MR.Router.daftar('honor', {
    judul: 'Honor saya', kerangka: 'dashboard', peran: ['tentor'],
    render: function (ctx) {
      var per = ctx.st.per || K.bulanIni();
      return Promise.all([Q('honor.list', { periode: per }), Q('ptentor.list', { periode: per })]).then(function (x) {
        if (ctx.basi()) return;
        var h = x[0], ck = x[1], es = h.estimasi || {};
        ctx.el.innerHTML = App.kepala({ eyebrow: ['Honor tentor'], judul: 'Honor ' + K.periode(per), sub: 'Dihitung dari check-in/check-out × tarif per sesi.', aksi: '<input class="inp" type="month" value="' + per + '" data-per style="width:auto">' }) +
          '<div class="grid g3 kpi-baris"><div class="kartu-pastel krem kpi"><span class="label-caps">Estimasi berjalan</span><div class="nilai">' + e(K.rp(es.nominal)) + '</div><span class="redup" style="font-size:12px">' + es.sesi + ' sesi × ' + e(K.rp(es.tarif)) + '</span></div>' +
          '<div class="kartu-pastel lav kpi"><span class="label-caps">Total jam</span><div class="nilai">' + Math.round((es.menit || 0) / 6) / 10 + '<small>jam</small></div></div>' +
          '<div class="kartu-pastel mint kpi"><span class="label-caps">Status</span><div class="nilai" style="font-size:24px">' + (h.rows[0] ? e(h.rows[0].status_bayar) : 'Belum dihitung') + '</div><span class="redup" style="font-size:12px">' + (h.rows[0] && h.rows[0].tanggal_bayar ? 'Dibayar ' + K.tgl(h.rows[0].tanggal_bayar) : 'Admin menghitung di akhir bulan') + '</span></div></div>' +
          '<div class="panel pad" style="margin-top:18px"><h3 style="margin-bottom:12px">Riwayat check-in</h3><div data-tabel></div></div>';
        ctx.on('change', '[data-per]', function (i) { ctx.st.per = i.value; MR.Router.tampilkan({ diam: true, bingkai: true }); });
        K.tabel(ctx.el.querySelector('[data-tabel]'), { data: ck, per: 12, cari: false, ekspor: { nama: 'Check-in ' + per }, kolom: [{ k: 'tanggal', label: 'Tanggal', render: function (r) { return K.tglPendek(r.tanggal); } }, { k: 'mapel', label: 'Kelas', utama: true, render: function (r) { return e(r.mapel + ' · ' + r.nama_paket); } }, { k: 'check_in', label: 'Masuk', render: function (r) { return e(K.jam(r.check_in)) + (r.telat_menit ? ' <small style="color:var(--warn)">+' + r.telat_menit + '</small>' : ''); } }, { k: 'check_out', label: 'Keluar', render: function (r) { return e(K.jam(r.check_out) || '-'); } }, { k: 'durasi_menit', label: 'Menit', kelas: 'tengah' }] });
      });
    }
  });
})(window, document);
