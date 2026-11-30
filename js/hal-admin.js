/* =====================================================================
 * BelajarKu — js/hal-admin.js
 * Beranda admin, Data (siswa, pendaftaran, tentor, ruangan, paket),
 * profil siswa 360°, laporan, pengaturan (umum, pengguna, keamanan &
 * integrasi, migrasi, sistem, log).
 * ===================================================================== */
(function (W, D) {
  'use strict';
  var e = MR.U.e, ik = K.ikon, UI = MR.UI;
  W.Beranda = W.Beranda || {};
  MR.Router.daftar('beranda', { judul: 'Beranda', kerangka: 'dashboard', tabs: function () { return App.peran() === 'admin' ? [['ringkasan', 'Ringkasan'], ['operasional', 'Operasional']] : null; }, render: function (ctx) { return W.Beranda[App.peran()](ctx); } });
  var PASTEL = ['lav', 'mint', 'sage', 'krem'];
  function waLink(hp, teks) { hp = String(hp || '').replace(/\D/g, '').replace(/^0/, '62'); return hp ? 'https://wa.me/' + hp + (teks ? '?text=' + encodeURIComponent(teks) : '') : ''; }
  W.waLink = waLink;

  /* =================== BERANDA ADMIN =================== */
  W.Beranda.admin = function (ctx) {
    var tab = ctx.q.tab || 'ringkasan';
    return Q('dash.admin', {}, { segar: 20000 }).then(function (d) {
      if (ctx.basi()) return;
      Sesi.boot.dash = d;
      var k = d.kpi, s = App.setting(), persenTarget = k.target ? Math.round(k.pemasukan / k.target * 100) : 0;
      var kpi = '<div class="grid g4 kpi-baris">' +
        '<div class="panel kpi"><div class="atas"><span class="label-caps">Siswa Terdaftar</span>' + K.pill('+' + k.siswa_baru + ' bln ini', 'ok', 'trending') + '</div><div class="bawah"><div class="tumpuk"><div class="nilai">' + K.angka(k.siswa_aktif) + '<small>siswa aktif</small></div><span class="sub">' + k.siswa_cuti + ' cuti · ' + k.pendaftar_baru + ' pendaftar menunggu</span></div>' + K.spark(d.siswa_per_bulan, 'var(--ok)') + '</div></div>' +
        '<div class="panel kpi"><div class="atas"><span class="label-caps">Pemasukan bulan ini</span>' + K.pill(persenTarget + '%', persenTarget >= 90 ? 'ok' : 'warn', 'arrow-up') + '</div><div class="bawah"><div class="tumpuk"><div class="nilai">' + e(K.rpS(k.pemasukan)) + '</div><span class="sub">Target ' + e(K.rp(k.target)) + '</span></div>' + K.spark(d.kas_tren.map(function (x) { return x.masuk; }), 'var(--karamel)') + '</div>' + K.bar(persenTarget) + '</div>' +
        '<div class="panel kpi klik" onclick="location.hash=\'#/keuangan?tab=tunggakan\'"><div class="atas"><span class="label-caps">Tunggakan SPP</span>' + K.pill(k.tunggakan_siswa + ' siswa', k.tunggakan_siswa ? 'bahaya' : 'ok', 'alert') + '</div><div class="nilai bahaya">' + e(K.rpS(k.tunggakan)) + '</div><span class="sub">' + (k.tunggakan_30 ? k.tunggakan_30 + ' siswa menunggak > 30 hari' : 'Jatuh tempo tiap tgl ' + e(s.JATUH_TEMPO_HARI || 10)) + '</span></div>' +
        '<div class="panel kpi"><div class="atas"><span class="label-caps">Presensi Siswa</span>' + K.pill(k.presensi_persen >= 85 ? 'Optimal' : 'Perlu perhatian', k.presensi_persen >= 85 ? 'info' : 'warn') + '</div><div class="bawah"><div class="tumpuk"><div class="nilai">' + k.presensi_persen + '%<small>30 hari</small></div><span class="sub">' + (k.presensi_total_hari ? k.presensi_hadir_hari + ' hadir dari ' + k.presensi_total_hari + ' tercatat hari ini' : 'Belum ada presensi hari ini') + '</span></div>' + K.ring(k.presensi_persen, 54, 'var(--ok)') + '</div></div></div>';
      var kelas = d.kelas_hari_ini.length ? d.kelas_hari_ini.map(function (x, i) {
        return '<div class="kartu-pastel ' + PASTEL[i % 4] + ' sesi-kartu klik" data-a="sesi" data-j="' + e(x.id_jadwal) + '" data-t="' + e(x.tanggal) + '"><div class="baris antara"><div class="duo">' + K.avatar(x.nama_tentor, 'kecil') + '<div class="tumpuk"><b style="font-size:13px" class="potong">' + e(x.nama_tentor) + '</b><span class="redup" style="font-size:11.5px">' + e(x.mapel) + '</span></div></div>' + (x.tentor_checkin ? '<span title="Tentor sudah check-in">' + ik('check-circle') + '</span>' : ik('clock')) + '</div>' +
          '<div class="baris wrap rapat"><span class="pill gelap">' + e(x.jam_mulai + ' – ' + x.jam_selesai) + '</span>' + (x.status_kini === 'Live' ? '<span class="pill live" style="background:#E07A7A;color:#fff"><span class="titik"></span>Live</span>' : x.status_kini === 'Selesai' ? '<span class="pill">Selesai</span>' : '<span class="pill">Mendatang</span>') + (x.status === 'Pengganti' ? '<span class="pill">Pengganti</span>' : '') + '</div>' +
          '<span class="pill" style="align-self:flex-start">' + e(x.jenjang + ' ' + x.kelas + ' · ' + x.jenis_paket) + '</span><h3>' + e(x.topik || x.mapel) + '</h3><span class="redup baris rapat" style="font-size:12.5px">' + ik('door', 'kecil') + e(x.nama_ruangan) + '</span>' +
          '<div class="kaki"><span class="pill">' + ik('users', 'kecil') + (x.terisi ? x.hadir + '/' + x.jumlah_siswa + ' hadir' : x.jumlah_siswa + ' siswa') + '</span><span class="btn ikon kecil" style="background:#2B2230;color:#fff;border:0">' + ik('clipboard', 'kecil') + '</span></div></div>';
      }).join('') : '<div class="panel pad" style="grid-column:1/-1">' + UI.kosong('Tidak ada kelas hari ini', 'Jadwal mingguan bisa diatur di menu Jadwal.', '<a class="btn kecil putih" href="#/jadwal">Buka jadwal</a>', 'calendar') + '</div>';
      var filterR = ctx.st.filterR || 'Semua';
      var riwayat = d.riwayat.filter(function (r) { return filterR === 'Semua' || r.kategori === filterR; });
      var ikonKat = { Pembayaran: 'receipt', Presensi: 'clipboard', Akademik: 'book', Lainnya: 'activity' };
      var tabelR = '<div class="panel pad kaca"><div class="panel-kepala"><div><h2>Riwayat Terbaru</h2><p>Log transaksi operasional & kehadiran hari ini</p></div><div class="seg kecil" data-filter-r>' + ['Semua', 'Pembayaran', 'Presensi', 'Akademik'].map(function (f) { return '<button type="button" data-v="' + f + '" class="' + (f === filterR ? 'aktif' : '') + '">' + f + '</button>'; }).join('') + '</div></div>' +
        (riwayat.length ? '<div class="tabel-wadah"><table class="tabel responsif"><thead><tr><th>Event</th><th>Oleh</th><th>Kategori</th><th>Detail</th><th class="kanan">Waktu</th></tr></thead><tbody>' + riwayat.map(function (r) {
          return '<tr><td class="utama-m"><div class="duo"><span class="ikon-bulat">' + ik(ikonKat[r.kategori], 'kecil') + '</span><div class="tumpuk"><span class="utama-teks">' + e(labelAksi(r.aksi)) + '</span><span class="sub-teks">' + e(r.objek) + '</span></div></div></td><td data-l="Oleh"><div class="duo">' + K.avatar(r.pengguna, 'kecil') + '<span>' + e(r.pengguna) + '</span></div></td><td data-l="Kategori">' + K.pill(r.kategori, r.kategori === 'Pembayaran' ? 'ok' : r.kategori === 'Presensi' ? 'info' : '') + '</td><td data-l="Detail"><span class="sub-teks">' + e(String(r.detail || '').slice(0, 80)) + '</span></td><td data-l="Waktu" class="kanan sub-teks">' + e(K.relatif(r.waktu)) + '</td></tr>';
        }).join('') + '</tbody></table></div>' : UI.kosong('Belum ada aktivitas', '', '', 'activity')) + '<div class="halaman"><span>Menampilkan ' + riwayat.length + ' aktivitas terakhir</span><a href="#/pengaturan?tab=log" style="color:var(--karamel);font-weight:700;text-decoration:none">Buka log lengkap →</a></div></div>';
      var spp = d.spp, persenSpp = spp.tagihan ? Math.round(spp.terkumpul / spp.tagihan * 100) : 0;
      var sorotan = '<div class="sorotan"><div class="baris antara"><div class="duo">' + K.avatar(Sesi.me.nama) + '<div class="tumpuk"><b>' + e(Sesi.me.nama) + '</b><span class="redup" style="font-size:12px">Admin ' + e(s.CABANG || '') + '</span></div></div><a class="btn ikon kecil" style="background:#fff;color:#2B2230;border:0" href="#/laporan" title="Laporan">' + ik('chart', 'kecil') + '</a></div>' +
        '<div class="panel pad" style="background:#2B2230;border:0;color:#fff"><div class="label-caps" style="color:#E8C79F">Arus kas 6 bulan</div><div class="grafik" data-gr-kas style="min-height:150px"></div></div>' +
        '<div><div class="label-caps">Performa kas & tagihan</div><h2 style="font-size:26px;margin-top:4px">Pemasukan SPP</h2><p class="redup" style="font-size:13px">Pelunasan SPP periode ' + e(spp.label) + '</p></div>' + K.bar(persenSpp, 'gelap') +
        '<div class="baris wrap"><span class="pill putih" style="height:40px;padding:0 14px">' + ik('graduation', 'kecil') + spp.siswa_lunas + '/' + spp.siswa_total + ' lunas</span><a class="btn karamel" href="#/keuangan" style="flex:1">' + ik('money') + e(K.rp(spp.terkumpul)) + '</a></div></div>';
      var ew = '<div class="panel pad"><div class="panel-kepala"><div class="duo"><span class="ikon-bulat bahaya">' + ik('target') + '</span><div><h3>Peringatan Dini AI</h3><p style="color:var(--karamel)">Presensi, nilai & tunggakan</p></div></div>' + (d.jumlah_peringatan ? K.pill(d.jumlah_peringatan + ' siswa', 'karamel') : '') + '</div>' +
        (d.peringatan.length ? d.peringatan.slice(0, 4).map(function (p) { return '<div class="daftar-item item-klik" data-a="murid" data-id="' + e(p.id_siswa) + '">' + K.avatar(p.nama, 'kecil') + '<div class="tumpuk tumbuh"><b class="potong">' + e(p.nama) + ' <span class="redup" style="font-weight:500">(' + e(p.jenjang + ' ' + p.kelas) + ')</span></b><span style="font-size:12px;color:' + (p.level === 'Kritis' ? 'var(--bahaya)' : 'var(--warn)') + '">' + e(p.alasan.join('; ')) + '</span></div>' + (p.kontak_wa ? '<a class="btn ikon mini" target="_blank" rel="noopener" href="' + waLink(p.kontak_wa, 'Assalamu\'alaikum ' + (p.nama_wali || 'Bapak/Ibu') + ', kami dari ' + (s.NAMA_BIMBEL || 'BelajarKu') + ' ingin berdiskusi tentang perkembangan ' + p.nama + '.') + '" title="WhatsApp wali">' + ik('wa', 'kecil') + '</a>' : '') + '</div>'; }).join('') + '<a class="btn karamel penuh" href="#/ai" style="margin-top:12px">' + ik('sparkles') + 'Buka AI Analyst</a>' : UI.kosong('Tidak ada siswa berisiko', 'Kehadiran, nilai, dan pembayaran terpantau aman.', '', 'shield')) + '</div>';
      var tentor = uniqTentor(d.kelas_hari_ini);
      var bertugas = '<div class="panel pad"><div class="baris antara"><div class="duo"><div class="baris" style="gap:0">' + tentor.slice(0, 4).map(function (t, i) { return '<span style="margin-left:' + (i ? -10 : 0) + 'px">' + K.avatar(t, 'kecil') + '</span>'; }).join('') + '</div><div class="tumpuk"><b>' + d.tentor_bertugas + ' Tentor Bertugas</b><span class="redup" style="font-size:12px">' + d.kelas_hari_ini.length + ' sesi hari ini</span></div></div><a class="btn ikon kecil" href="#/jadwal" title="Jadwal">' + ik('calendar', 'kecil') + '</a></div></div>';
      var aksi = '<button class="btn" data-a="segarkan" title="Ambil data terbaru">' + ik('refresh') + 'Segarkan</button>' + (k.menunggu_verifikasi ? '<a class="btn karamel" href="#/keuangan?tab=verifikasi">' + ik('receipt') + k.menunggu_verifikasi + ' bukti menunggu</a>' : '');
      var head = App.kepala({ eyebrow: [s.SEMESTER || 'Semester', s.CABANG || 'Cabang'], judul: tab === 'operasional' ? 'Operasional Hari Ini' : 'Dasbor Operasional & Akademik', sub: K.tglPanjang(K.hariIni()), aksi: aksi });
      if (tab === 'operasional') {
        ctx.el.innerHTML = head + '<div class="grid g4 kpi-baris" style="margin-bottom:18px">' + [['Bukti bayar menunggu', k.menunggu_verifikasi, '#/keuangan?tab=verifikasi', 'receipt'], ['Pendaftar baru', k.pendaftar_baru, '#/data?tab=pendaftaran', 'users'], ['Reschedule menunggu', k.resch_menunggu, '#/jadwal?tab=reschedule', 'swap'], ['Materi menunggu', k.materi_menunggu, '#/belajar?tab=verifikasi', 'book']].map(function (x, i) {
          return '<a class="kartu-pastel ' + PASTEL[i] + ' klik" href="' + x[2] + '" style="text-decoration:none;display:flex;flex-direction:column;gap:8px"><span class="baris antara"><span class="label-caps">' + x[0] + '</span>' + ik(x[3]) + '</span><span class="angka" style="font-size:34px;font-weight:700">' + (x[1] || 0) + '</span><span class="redup" style="font-size:12px">Ketuk untuk menindaklanjuti →</span></a>';
        }).join('') + '</div><h2 style="margin-bottom:12px">Kelas Hari Ini</h2><div class="' + (d.kelas_hari_ini.length ? 'rak' : '') + '">' + kelas + '</div><div style="margin-top:18px">' + tabelR + '</div>';
      } else {
        ctx.el.innerHTML = head + kpi + '<div class="grid g-utama" style="margin-top:22px"><div class="tumpukan"><div class="panel-kepala" style="margin:0"><div><h2 style="font-size:24px">Kelas Hari Ini</h2><p>Sesi terjadwal ' + e(s.CABANG || '') + '</p></div><div class="baris rapat"><button class="btn ikon" data-a="geser" data-arah="-1" aria-label="Sebelumnya">' + ik('chevron-left') + '</button><button class="btn ikon" data-a="geser" data-arah="1" aria-label="Berikutnya">' + ik('chevron-right') + '</button></div></div><div class="' + (d.kelas_hari_ini.length ? 'rak' : '') + '" data-rak>' + kelas + '</div>' + tabelR + '</div><div class="tumpukan">' + sorotan + ew + bertugas + '</div></div>';
      }
      ctx.on('click', '[data-filter-r] button', function (b) { ctx.st.filterR = b.dataset.v; MR.Router.tampilkan({ diam: true }); });
      ctx.aksi({
        sesi: function (el) { location.hash = '#/presensi?j=' + el.dataset.j + '&t=' + el.dataset.t; },
        murid: function (el, ev) { if (ev.target.closest('a[href^=http]')) return; location.hash = '#/murid/' + el.dataset.id; },
        geser: function (b) { var r = ctx.el.querySelector('[data-rak]'); if (r) r.scrollBy({ left: Number(b.dataset.arah) * r.clientWidth * .8, behavior: 'smooth' }); },
        segarkan: function (b) { UI.kerja(b, function () { return Q('dash.admin', {}, { paksa: true }); }).then(function () { MR.Router.tampilkan({ diam: true }); }).catch(function () { }); }
      });
      ctx.grafik(function () { K.grafik(ctx.el.querySelector('[data-gr-kas]'), { jenis: 'batang', label: d.kas_tren.map(function (x) { return x.label; }), labelPanjang: d.kas_tren.map(function (x) { return K.periode(x.periode); }), seri: [{ nama: 'Masuk', data: d.kas_tren.map(function (x) { return x.masuk; }), warna: '#C9A6F0' }, { nama: 'Keluar', data: d.kas_tren.map(function (x) { return x.keluar; }), warna: '#E2A256' }], fmt: K.rp, tinggi: 160, kiri: 40 }); });
    });
  };
  function uniqTentor(sesi) { var s = {}, o = []; sesi.forEach(function (x) { if (!s[x.nama_tentor]) { s[x.nama_tentor] = 1; o.push(x.nama_tentor); } }); return o; }
  var LABEL_AKSI = { VERIFIKASI_BAYAR: 'Pembayaran diverifikasi', KIRIM_BUKTI: 'Bukti bayar masuk', TOLAK_BAYAR: 'Bukti ditolak', ISI_PRESENSI: 'Presensi kelas', KOREKSI_PRESENSI: 'Koreksi presensi', CHECKIN: 'Check-in tentor',
    VERIFIKASI_PENDAFTARAN: 'Siswa baru diverifikasi', PENDAFTARAN: 'Pendaftaran online', TERBIT_TAGIHAN: 'Tagihan diterbitkan', BAYAR_HONOR: 'Honor dibayar', SIMPAN_NILAI: 'Nilai disimpan', TAMBAH_MATERI: 'Materi baru', AJUKAN_RESCHEDULE: 'Pengajuan reschedule', PUTUS_RESCHEDULE: 'Keputusan reschedule', TAMBAH_KAS: 'Catatan kas', TAMBAH_SISWA: 'Siswa ditambahkan', UBAH_SISWA: 'Data siswa diubah', TAMBAH_JADWAL: 'Jadwal dibuat', UBAH_JADWAL: 'Jadwal diubah' };
  function labelAksi(a) { return LABEL_AKSI[a] || String(a || '').replace(/_/g, ' ').toLowerCase().replace(/^\w/, function (c) { return c.toUpperCase(); }); }
  W.labelAksi = labelAksi;

  /* =================== DATA (master & pendaftaran) =================== */
  var FORM = {
    siswa: function () { return [{ k: 'nama', label: 'Nama lengkap', wajib: true, l: 'l4' }, { k: 'nis', label: 'NIS', ph: 'otomatis', l: 'l2' }, { k: 'jenjang', label: 'Jenjang', tipe: 'select', opsi: App.jenjangOpsi, wajib: true, l: 'l2' }, { k: 'kelas', label: 'Kelas', wajib: true, l: 'l2' },
      { k: 'status', label: 'Status', tipe: 'select', opsi: ['Aktif', 'Cuti', 'Nonaktif', 'Alumni'], kosong: false, l: 'l2' }, { k: 'id_paket_aktif', label: 'Paket / kelas bimbel', tipe: 'select', opsi: App.opsiPaket(), l: 'l4' }, { k: 'asal_sekolah', label: 'Asal sekolah', l: 'l2' },
      { k: 'nama_wali', label: 'Nama wali', l: 'l2' }, { k: 'kontak_wa', label: 'WhatsApp wali', tipe: 'tel', ph: '0812…', l: 'l2' }, { k: 'email_wali', label: 'Email wali', tipe: 'email', l: 'l2' },
      { k: 'tanggal_lahir', label: 'Tanggal lahir', tipe: 'date', l: 'l2' }, { k: 'jenis_kelamin', label: 'Jenis kelamin', tipe: 'select', opsi: [{ v: 'L', l: 'Laki-laki' }, { v: 'P', l: 'Perempuan' }], l: 'l2' }, { k: 'tanggal_masuk', label: 'Tanggal masuk', tipe: 'date', l: 'l2' },
      { k: 'alamat', label: 'Alamat', tipe: 'textarea', baris: 2 }, { k: 'catatan', label: 'Catatan', tipe: 'textarea', baris: 2 }]; },
    tentor: function () { return [{ k: 'nama', label: 'Nama tentor', wajib: true, l: 'l4' }, { k: 'mapel', label: 'Mata pelajaran', wajib: true, l: 'l2' }, { k: 'email', label: 'Email (untuk login Google)', tipe: 'email', l: 'l3' }, { k: 'kontak', label: 'WhatsApp', tipe: 'tel', l: 'l3' },
      { k: 'tarif_per_sesi', label: 'Tarif per sesi (Rp)', tipe: 'rupiah', min: 0, l: 'l3' }, { k: 'status', label: 'Status', tipe: 'select', opsi: ['Aktif', 'Nonaktif'], kosong: false, l: 'l3' }, { k: 'bank_rekening', label: 'Rekening honor', ph: 'BCA 123… a.n. …' }]; },
    ruangan: function () { return [{ k: 'nama', label: 'Nama ruangan', wajib: true, l: 'l4' }, { k: 'kapasitas', label: 'Kapasitas', tipe: 'number', min: 0, wajib: true, l: 'l2' }, { k: 'fasilitas', label: 'Fasilitas', l: 'l4' }, { k: 'status', label: 'Status', tipe: 'select', opsi: ['Aktif', 'Nonaktif'], kosong: false, l: 'l2' }]; },
    paket: function () { return [{ k: 'nama_paket', label: 'Nama paket / kelas', wajib: true, l: 'l4' }, { k: 'jenis', label: 'Jenis', tipe: 'select', opsi: ['Reguler', 'Privat', 'UTBK-TKA'], kosong: false, l: 'l2' }, { k: 'jenjang', label: 'Jenjang', tipe: 'select', opsi: App.jenjangOpsi, wajib: true, l: 'l2' }, { k: 'kelas', label: 'Kelas', l: 'l2' },
      { k: 'kuota_maks', label: 'Kuota maksimal', tipe: 'number', min: 0, l: 'l2' }, { k: 'biaya_bulanan', label: 'Biaya bulanan (SPP)', tipe: 'rupiah', wajib: true, l: 'l3' }, { k: 'biaya_pendaftaran', label: 'Biaya pendaftaran', tipe: 'rupiah', l: 'l3' },
      { k: 'status', label: 'Status', tipe: 'select', opsi: ['Aktif', 'Nonaktif'], kosong: false, l: 'l2' }, { k: 'deskripsi', label: 'Deskripsi', tipe: 'textarea', baris: 2 }]; }
  };
  function bukaFormMaster(entitas, r, ctx) {
    var label = { siswa: 'Siswa', tentor: 'Tentor', ruangan: 'Ruangan', paket: 'Paket' }[entitas], baru = !r;
    var bawah = entitas === 'siswa' ? '<div class="baris wrap" style="margin-top:12px;gap:16px">' + (baru ? '<label class="cek"><input type="checkbox" data-akun checked>Buat akun portal wali (ID = NIS, PIN acak)</label>' : '') + '<label class="cek"><input type="checkbox" data-paksa>Abaikan kuota kelas</label></div>' : '';
    K.modalForm({ judul: (baru ? 'Tambah ' : 'Ubah ') + label, lebar: entitas === 'siswa', fields: FORM[entitas](), nilai: r || { status: 'Aktif', tanggal_masuk: K.hariIni() }, bawah: bawah,
      hapus: baru ? null : function () { return T('master.hapus', { entitas: entitas, id: r.id }).then(function (x) { UI.toast(x.message, 'ok'); }); },
      simpan: function (d, m) {
        if (r) d.id = r.id;
        var akun = m.el.querySelector('[data-akun]'), paksa = m.el.querySelector('[data-paksa]');
        return T('master.simpan', { entitas: entitas, data: d, buat_akun: !!(akun && akun.checked), paksa: !!(paksa && paksa.checked) }).then(function (x) { UI.toast(x.message, 'ok'); if (x.data.akun && x.data.akun.pin) tampilAkun(x.data.akun, d.nama, d.kontak_wa); return x; });
      }, selesai: function () { MR.Router.muatUlang(); } });
  }
  function tampilAkun(a, nama, hp) {
    var s = App.setting(), teks = 'Assalamu\'alaikum, akun portal wali ' + (s.NAMA_BIMBEL || 'BelajarKu') + ' untuk ' + nama + ':\nAlamat: ' + K.urlApp() + '\nID: ' + a.username + '\nPIN: ' + a.pin + '\nSegera ganti PIN setelah masuk.';
    UI.modal({ judul: 'Akun portal wali dibuat', sempit: true, isi: '<div class="catatan ok">' + ik('check-circle') + '<span>Catat atau kirim sekarang — PIN hanya ditampilkan sekali.</span></div><div class="panel pad" style="margin-top:12px"><div class="info-baris"><span>ID</span><b class="mono">' + e(a.username) + '</b></div><div class="info-baris"><span>PIN</span><b class="mono" style="font-size:20px">' + e(a.pin) + '</b></div></div>',
      kaki: '<button class="btn" data-salin>' + ik('copy') + 'Salin</button>' + (hp ? '<a class="btn hijau" target="_blank" rel="noopener" href="' + waLink(hp, teks) + '">' + ik('wa') + 'Kirim via WA</a>' : '') + '<button class="btn putih" data-tutup>Selesai</button>' }).el.querySelector('[data-salin]').onclick = function () { K.salin(teks, 'Info akun'); };
  }
  W.tampilAkun = tampilAkun;

  MR.Router.daftar('data', {
    judul: 'Data Master', kerangka: 'tabel', peran: ['admin'],
    tabs: function () { var k = (App.dash().kpi || {}); return [['siswa', 'Siswa'], ['pendaftaran', 'Pendaftaran', k.pendaftar_baru || ''], ['tentor', 'Tentor'], ['ruangan', 'Ruangan'], ['paket', 'Paket']]; },
    render: function (ctx) {
      var tab = ctx.q.tab || 'siswa', st = (ctx.st[tab] = ctx.st[tab] || {});
      if (ctx.q.q && !st._qDiset) { st.q = ctx.q.q; st._qDiset = true; }
      if (tab === 'pendaftaran') return halPendaftaran(ctx, st);
      return Q('master.list', { entitas: tab }).then(function (rows) {
        if (ctx.basi()) return;
        var judul = { siswa: 'Data Siswa', tentor: 'Data Tentor', ruangan: 'Ruangan Kelas', paket: 'Paket Belajar' }[tab];
        var aksi = (tab === 'siswa' ? '<button class="btn" data-a="impor">' + ik('upload') + 'Impor Excel/CSV</button>' : '') + '<button class="btn putih" data-a="tambah" data-kunci="n">' + ik('plus') + 'Tambah <kbd class="petunjuk">N</kbd></button>';
        ctx.el.innerHTML = App.kepala({ eyebrow: ['Modul 1', 'Master Data'], judul: judul, sub: rows.length + ' data tersimpan.', aksi: aksi }) + App.tabHp(ctx, [['siswa', 'Siswa'], ['pendaftaran', 'Pendaftaran'], ['tentor', 'Tentor'], ['ruangan', 'Ruangan'], ['paket', 'Paket']]) + '<div class="panel pad" data-tabel></div>';
        var kol = {
          siswa: [{ k: 'nama', label: 'Siswa', utama: true, render: function (r) { return '<div class="duo">' + K.avatar(r.nama, 'kecil') + '<div class="tumpuk"><span class="utama-teks">' + e(r.nama) + '</span><span class="sub-teks">NIS ' + e(r.nis) + '</span></div></div>'; } },
            { k: 'kelas', label: 'Jenjang/Kelas', nilai: function (r) { return r.jenjang + ' ' + r.kelas; } }, { k: 'nama_paket', label: 'Paket' },
            { k: 'nama_wali', label: 'Wali', render: function (r) { return '<div class="tumpuk"><span>' + e(r.nama_wali || '-') + '</span>' + (r.kontak_wa ? '<a class="sub-teks" target="_blank" rel="noopener" href="' + waLink(r.kontak_wa) + '">' + e(r.kontak_wa) + '</a>' : '') + '</div>'; } },
            { k: 'status', label: 'Status', render: function (r) { return K.status(r.status); } }],
          tentor: [{ k: 'nama', label: 'Tentor', utama: true, render: function (r) { return '<div class="duo">' + K.avatar(r.nama, 'kecil') + '<div class="tumpuk"><span class="utama-teks">' + e(r.nama) + '</span><span class="sub-teks">' + e(r.email || '') + '</span></div></div>'; } },
            { k: 'mapel', label: 'Mapel' }, { k: 'kontak', label: 'WhatsApp' }, { k: 'tarif_per_sesi', label: 'Tarif/sesi', kelas: 'kanan', render: function (r) { return K.rp(r.tarif_per_sesi); } }, { k: 'jumlah_sesi_mingguan', label: 'Sesi/minggu', kelas: 'tengah' },
            { k: 'status', label: 'Status', render: function (r) { return K.status(r.status); } }, { k: 'akun', label: '', sort: false, ekspor: false, render: function (r) { return '<button class="btn mini" data-akun-tentor="' + e(r.id) + '">' + ik('key', 'kecil') + 'Akun login</button>'; } }],
          ruangan: [{ k: 'nama', label: 'Ruangan', utama: true, render: function (r) { return '<div class="duo"><span class="ikon-bulat">' + ik('door', 'kecil') + '</span><span class="utama-teks">' + e(r.nama) + '</span></div>'; } }, { k: 'kapasitas', label: 'Kapasitas', kelas: 'tengah' }, { k: 'fasilitas', label: 'Fasilitas' }, { k: 'status', label: 'Status', render: function (r) { return K.status(r.status); } }],
          paket: [{ k: 'nama_paket', label: 'Paket', utama: true, render: function (r) { return '<div class="tumpuk"><span class="utama-teks">' + e(r.nama_paket) + '</span><span class="sub-teks">' + e(r.jenis + ' · ' + r.jenjang + (r.kelas ? ' kelas ' + r.kelas : '')) + '</span></div>'; } },
            { k: 'biaya_bulanan', label: 'SPP/bulan', kelas: 'kanan', render: function (r) { return K.rp(r.biaya_bulanan); } }, { k: 'biaya_pendaftaran', label: 'Pendaftaran', kelas: 'kanan', render: function (r) { return K.rp(r.biaya_pendaftaran); } },
            { k: 'jumlah_siswa', label: 'Terisi', render: function (r) { var p = r.kuota_maks ? Math.round(r.jumlah_siswa / r.kuota_maks * 100) : 0; return '<div class="tumpuk" style="min-width:110px;gap:4px"><span>' + r.jumlah_siswa + (r.kuota_maks ? '/' + r.kuota_maks : '') + ' siswa</span>' + (r.kuota_maks ? K.bar(p, p >= 100 ? '' : 'ungu') : '') + '</div>'; } },
            { k: 'status', label: 'Status', render: function (r) { return K.status(r.status); } }]
        }[tab];
        var filter = tab === 'siswa' ? [{ k: 'jenjang', label: 'Jenjang', opsi: App.jenjangOpsi }, { k: 'status', label: 'Status', opsi: ['Aktif', 'Cuti', 'Nonaktif', 'Alumni'] }, { k: 'id_paket_aktif', label: 'Paket', opsi: App.opsiPaket() }] : tab === 'paket' ? [{ k: 'jenjang', label: 'Jenjang', opsi: App.jenjangOpsi }] : [];
        K.tabel(ctx.el.querySelector('[data-tabel]'), { kolom: kol, data: rows, st: st, filter: filter, per: 12, cari: 'Cari ' + tab + '…', ekspor: { nama: judul }, kosong: { judul: 'Belum ada ' + tab, ikon: 'users' },
          klik: function (r) { if (tab === 'siswa') location.hash = '#/murid/' + r.id; else bukaFormMaster(tab, r, ctx); } });
        ctx.aksi({ tambah: function () { bukaFormMaster(tab, null, ctx); }, impor: imporSiswa });
        ctx.on('click', '[data-akun-tentor]', function (b, ev) { ev.stopPropagation(); var t = rows.filter(function (x) { return x.id === b.dataset.akunTentor; })[0]; bukaFormPengguna({ peran: 'tentor', id_relasi: t.id, nama: t.nama, email: t.email, kontak_wa: t.kontak, username: String(t.nama).toLowerCase().split(/[\s,]+/)[0].replace(/[^a-z]/g, '') + String(t.id).slice(-3) }); });
        if (ctx.q.baru && tab === 'siswa') { history.replaceState(null, '', '#/data?tab=siswa'); setTimeout(function () { bukaFormMaster('siswa', null, ctx); }, 50); }
      });
    }
  });
  function imporSiswa() {
    var m = UI.modal({ judul: 'Impor siswa dari Excel/CSV', lebar: true, isi: '<div class="catatan">' + ik('info') + '<span>Kolom yang dibaca: <b>nama, jenjang (SD/SMP/SMA), kelas, asal_sekolah, paket, nama_wali, kontak_wa, email_wali, nis</b>. Baris yang sudah ada (NIS atau nama + WA sama) dilewati.</span></div>' +
      '<div class="baris wrap" style="margin:14px 0"><button class="btn" data-tpl>' + ik('download') + 'Unduh template</button><button class="btn putih" data-pilih>' + ik('upload') + 'Pilih berkas…</button><label class="cek"><input type="checkbox" data-akun checked>Buat akun portal wali</label></div><div data-hasil></div>', kaki: '<button class="btn" data-tutup>Tutup</button><button class="btn karamel" data-jalan disabled>' + ik('check') + 'Impor sekarang</button>' });
    var rows = null;
    m.el.querySelector('[data-tpl]').onclick = function () { K.unduhCsv('template-impor-siswa', [{ nis: '', nama: 'Contoh Siswa', jenjang: 'SMP', kelas: '8', asal_sekolah: 'SMPN 1', paket: (App.ref().paket[0] || {}).nama_paket || '', nama_wali: 'Ibu Contoh', kontak_wa: '081234567890', email_wali: '' }]); };
    m.el.querySelector('[data-pilih]').onclick = function () {
      K.bacaTabelBerkas().then(function (r) { if (!r) return; rows = r; return Data.api('siswa.impor', { rows: rows, dryRun: true }); }).then(function (h) {
        if (!h) return; m.el.querySelector('[data-hasil]').innerHTML = '<div class="grid g3"><div class="kartu-pastel mint"><span class="label-caps">Siswa baru</span><div class="angka" style="font-size:28px;font-weight:700">' + h.ditambah + '</div></div><div class="kartu-pastel sage"><span class="label-caps">Sudah ada</span><div class="angka" style="font-size:28px;font-weight:700">' + h.dilewati + '</div></div><div class="kartu-pastel krem"><span class="label-caps">Bermasalah</span><div class="angka" style="font-size:28px;font-weight:700">' + h.galat.length + '</div></div></div>' + (h.galat.length ? '<div class="catatan warn" style="margin-top:12px">' + ik('alert') + '<span>' + h.galat.map(e).join('<br>') + '</span></div>' : '');
        m.el.querySelector('[data-jalan]').disabled = !h.ditambah;
      }).catch(UI.galat);
    };
    m.el.querySelector('[data-jalan]').onclick = function () { var b = this; UI.kerja(b, function () { return T('siswa.impor', { rows: rows, buat_akun: m.el.querySelector('[data-akun]').checked }); }).then(function (r) { UI.toast(r.message, 'ok'); m.tutup(); MR.Router.muatUlang(); }).catch(function () { }); };
  }
  function halPendaftaran(ctx, st) {
    return Q('daftar.list', {}).then(function (rows) {
      if (ctx.basi()) return;
      var baru = rows.filter(function (r) { return r.status === 'Baru'; }).length;
      ctx.el.innerHTML = App.kepala({ eyebrow: ['Modul 1', 'Pendaftaran Online'], judul: 'Verifikasi Pendaftar', sub: baru + ' pendaftar baru menunggu verifikasi. Bagikan formulir: ' + K.urlApp() + '#/daftar', aksi: '<button class="btn" data-a="salin">' + ik('link') + 'Salin tautan formulir</button><a class="btn" target="_blank" href="#/daftar">' + ik('external') + 'Lihat formulir</a>' }) + App.tabHp(ctx, [['siswa', 'Siswa'], ['pendaftaran', 'Pendaftaran'], ['tentor', 'Tentor'], ['ruangan', 'Ruangan'], ['paket', 'Paket']]) + '<div class="panel pad" data-tabel></div>';
      K.tabel(ctx.el.querySelector('[data-tabel]'), { data: rows, st: st, per: 12, cari: 'Cari nama calon/wali…', ekspor: { nama: 'Pendaftaran' }, filter: [{ k: 'status', label: 'Status', opsi: ['Baru', 'Daftar Tunggu', 'Diverifikasi', 'Ditolak'] }, { k: 'jenjang', label: 'Jenjang', opsi: App.jenjangOpsi }],
        kolom: [{ k: 'nama_calon', label: 'Calon siswa', utama: true, render: function (r) { return '<div class="duo">' + K.avatar(r.nama_calon, 'kecil') + '<div class="tumpuk"><span class="utama-teks">' + e(r.nama_calon) + '</span><span class="sub-teks">' + e(r.id + ' · ' + K.relatif(r.tanggal)) + '</span></div></div>'; } },
          { k: 'jenjang', label: 'Jenjang', nilai: function (r) { return r.jenjang + ' ' + r.kelas; } }, { k: 'nama_paket', label: 'Paket' },
          { k: 'nama_wali', label: 'Wali', render: function (r) { return '<div class="tumpuk"><span>' + e(r.nama_wali) + '</span><a class="sub-teks" target="_blank" rel="noopener" href="' + waLink(r.kontak) + '">' + e(r.kontak) + '</a></div>'; } },
          { k: 'status', label: 'Status', render: function (r) { return K.status(r.status) + (r.alasan ? '<div class="sub-teks" style="margin-top:4px">' + e(r.alasan) + '</div>' : ''); } },
          { k: 'aksi', label: '', sort: false, ekspor: false, render: function (r) { return r.status === 'Diverifikasi' ? '<a class="btn mini" href="#/murid/' + e(r.id_siswa) + '">Profil</a>' : '<div class="baris rapat"><button class="btn mini hijau" data-verif="' + e(r.id) + '">' + ik('check', 'kecil') + 'Verifikasi</button><button class="btn mini bahaya" data-tolak="' + e(r.id) + '">Tolak</button></div>'; } }] });
      ctx.aksi({ salin: function () { K.salin(K.urlApp() + '#/daftar', 'Tautan formulir'); } });
      ctx.on('click', '[data-verif]', function (b) {
        var r = rows.filter(function (x) { return x.id === b.dataset.verif; })[0];
        K.modalForm({ judul: 'Verifikasi ' + r.nama_calon, sub: r.jenjang + ' kelas ' + r.kelas + ' · wali ' + r.nama_wali, tombol: 'Verifikasi & jadikan siswa', fields: [{ k: 'id_paket', label: 'Paket', tipe: 'select', opsi: App.opsiPaket(function (p) { return p.jenjang === r.jenjang; }), wajib: true, nilai: r.id_paket },
          { k: 'buat_akun', label: 'Buat akun portal wali & kirim ID + PIN', tipe: 'saklar', nilai: 'YA' }, { k: 'tagih_daftar', label: 'Terbitkan tagihan biaya pendaftaran', tipe: 'saklar', nilai: 'YA' }, { k: 'paksa', label: 'Abaikan kuota bila kelas penuh', tipe: 'saklar', nilai: 'TIDAK' }],
          simpan: function (d) { return T('daftar.verifikasi', { id: r.id, id_paket: d.id_paket, buat_akun: d.buat_akun === 'YA', tagih_daftar: d.tagih_daftar === 'YA', paksa: d.paksa === 'YA' }).then(function (x) { UI.toast(x.message, x.data.penuh ? 'warn' : 'ok'); if (x.data.akun && x.data.akun.pin) tampilAkun(x.data.akun, r.nama_calon, r.kontak); return x; }); },
          selesai: function () { MR.Router.muatUlang(); } });
      });
      ctx.on('click', '[data-tolak]', function (b) {
        var r = rows.filter(function (x) { return x.id === b.dataset.tolak; })[0];
        K.modalForm({ judul: 'Tolak pendaftaran ' + r.nama_calon, tombol: 'Tolak', fields: [{ k: 'alasan', label: 'Alasan (dikirim ke wali)', tipe: 'textarea', wajib: true }], simpan: function (d) { return T('daftar.tolak', { id: r.id, alasan: d.alasan }).then(function (x) { UI.toast(x.message, 'ok'); }); }, selesai: function () { MR.Router.muatUlang(); } });
      });
    });
  }

  /* =================== PROFIL SISWA 360° =================== */
  MR.Router.daftar('murid', {
    judul: 'Profil Siswa', kerangka: 'dashboard', peran: ['admin', 'tentor'],
    render: function (ctx) {
      var id = ctx.arg[0];
      return Promise.all([Q('master.list', { entitas: 'siswa' }), Q('presensi.riwayat', { id_siswa: id }), Q('nilai.tren', { id_siswa: id }), App.peran() === 'admin' ? Q('tagihan.milik', { id_siswa: id }) : Promise.resolve(null)]).then(function (x) {
        if (ctx.basi()) return;
        var s = x[0].filter(function (r) { return r.id === id; })[0]; if (!s) { ctx.el.innerHTML = UI.kosong('Siswa tidak ditemukan', '', '<a class="btn" href="#/data">Kembali</a>'); return; }
        var pr = x[1], nl = x[2], tg = x[3], admin = App.peran() === 'admin';
        var rata = nl.rows.length ? Math.round(nl.rows.reduce(function (a, r) { return a + r.persen; }, 0) / nl.rows.length) : 0;
        ctx.el.innerHTML = App.kepala({ eyebrow: ['Profil siswa', s.nis], judul: s.nama, sub: s.jenjang + ' kelas ' + s.kelas + ' · ' + s.nama_paket + (s.asal_sekolah ? ' · ' + s.asal_sekolah : ''),
          aksi: (s.kontak_wa ? '<a class="btn hijau" target="_blank" rel="noopener" href="' + waLink(s.kontak_wa) + '">' + ik('wa') + 'WA wali</a>' : '') + '<button class="btn" data-a="rapor">' + ik('printer') + 'Rapor PDF</button>' + (admin ? '<button class="btn putih" data-a="ubah">' + ik('edit') + 'Ubah</button>' : '') }) +
          '<div class="grid g4 kpi-baris"><div class="kartu-pastel lav kpi"><span class="label-caps">Kehadiran</span><div class="nilai">' + pr.rekap.persen + '%</div><span class="redup" style="font-size:12px">' + pr.rekap.Hadir + ' hadir · ' + pr.rekap.Alfa + ' alfa dari ' + pr.rekap.total + '</span></div>' +
          '<div class="kartu-pastel mint kpi"><span class="label-caps">Rata-rata nilai</span><div class="nilai">' + rata + '</div><span class="redup" style="font-size:12px">' + nl.rows.length + ' penilaian' + (nl.peringkat ? ' · peringkat ' + nl.peringkat.ke + '/' + nl.peringkat.dari : '') + '</span></div>' +
          '<div class="kartu-pastel krem kpi"><span class="label-caps">Tagihan belum bayar</span><div class="nilai">' + (tg ? e(K.rpS(tg.total_belum)) : '-') + '</div><span class="redup" style="font-size:12px">' + (tg ? tg.jumlah_belum + ' tagihan' : 'Khusus admin') + '</span></div>' +
          '<div class="kartu-pastel sage kpi"><span class="label-caps">Status</span><div class="nilai" style="font-size:26px">' + e(s.status) + '</div><span class="redup" style="font-size:12px">Masuk ' + e(K.tgl(s.tanggal_masuk)) + '</span></div></div>' +
          '<div class="grid g-2-1" style="margin-top:18px"><div class="tumpukan"><div class="panel pad"><div class="panel-kepala"><div><h2>Tren nilai</h2><p>Persentase skor per penilaian</p></div></div><div class="grafik" data-gr></div></div>' +
          '<div class="panel pad"><div class="panel-kepala"><div><h2>Riwayat kehadiran</h2></div></div><div data-prs></div></div></div><div class="tumpukan">' +
          '<div class="panel pad"><h3 style="margin-bottom:10px">Kontak wali</h3><div class="info-baris"><span>Nama</span><b>' + e(s.nama_wali || '-') + '</b></div><div class="info-baris"><span>WhatsApp</span><b>' + e(s.kontak_wa || '-') + '</b></div><div class="info-baris"><span>Email</span><b>' + e(s.email_wali || '-') + '</b></div></div>' +
          (nl.lemah.length ? '<div class="panel pad"><h3 style="margin-bottom:10px">Bab perlu diperkuat</h3>' + nl.lemah.map(function (b) { return '<div class="info-baris"><span>' + e(b.bab) + '</span>' + K.pill(String(b.rata), b.rata < 55 ? 'bahaya' : 'warn') + '</div>'; }).join('') + '</div>' : '') +
          (tg ? '<div class="panel pad"><div class="panel-kepala"><h3>Tagihan</h3>' + (tg.jumlah_belum ? '<button class="btn mini" data-a="ingatkan">' + ik('bell', 'kecil') + 'Ingatkan</button>' : '') + '</div>' + (tg.tagihan.slice(0, 8).map(function (t) { return '<div class="info-baris"><span>' + e(t.nama_tagihan) + '<br><small class="redup">' + K.rp(t.nominal) + '</small></span>' + K.status(t.status_tampil) + '</div>'; }).join('') || '<p class="redup">Belum ada tagihan.</p>') + '</div>' : '') + '</div></div>';
        K.tabel(ctx.el.querySelector('[data-prs]'), { data: pr.rows, kunci: 'tanggal', per: 8, cari: false, tanpaAlat: true, kolom: [{ k: 'tanggal', label: 'Tanggal', render: function (r) { return K.tglPendek(r.tanggal); } }, { k: 'mapel', label: 'Mapel' }, { k: 'nama_tentor', label: 'Tentor' }, { k: 'status', label: 'Status', render: function (r) { return K.status(r.status); } }] });
        ctx.grafik(function () { K.grafik(ctx.el.querySelector('[data-gr]'), { label: nl.rows.map(function (r) { return K.tgl(r.tanggal).slice(0, 6); }), labelPanjang: nl.rows.map(function (r) { return r.nama_ujian + ' · ' + r.mapel; }), seri: [{ nama: 'Skor (%)', data: nl.rows.map(function (r) { return r.persen; }) }], min: 0, area: true, fmt: function (v) { return v + '%'; }, ambang: { nilai: 70, label: 'KKM 70' } }); });
        ctx.aksi({
          ubah: function () { bukaFormMaster('siswa', s, ctx); },
          rapor: function (b) { UI.kerja(b, function () { return Data.api('rapor.data', { id_siswa: id }).then(K.pdfRapor); }).catch(function () { }); },
          ingatkan: function (b) { UI.kerja(b, function () { return T('tagihan.ingatkan', { id_siswa: id }); }).then(function (r) { UI.toast(r.message, 'ok'); }).catch(function () { }); }
        });
      });
    }
  });

  /* =================== LAPORAN =================== */
  MR.Router.daftar('laporan', {
    judul: 'Laporan', kerangka: 'tabel', peran: ['admin'], tabs: [['keuangan', 'Keuangan'], ['tunggakan', 'Tunggakan'], ['pendaftaran', 'Pendaftaran'], ['presensi_kelas', 'Presensi'], ['honor', 'Honor']],
    render: function (ctx) {
      var j = ctx.q.tab || 'keuangan';
      return Q('laporan', { jenis: j }).then(function (d) {
        if (ctx.basi()) return;
        var judul = { keuangan: 'Tren Pemasukan vs Pengeluaran', tunggakan: 'Tunggakan SPP per Jenjang', pendaftaran: 'Pendaftaran Siswa Baru', presensi_kelas: 'Rekap Presensi per Kelas', honor: 'Rekap Honor Tentor' }[j];
        ctx.el.innerHTML = App.kepala({ eyebrow: ['Laporan & Ekspor'], judul: judul, sub: 'Grafik statistik + tabel dengan pencarian, filter, dan unduhan Excel/PDF.' }) + App.tabHp(ctx, [['keuangan', 'Keuangan'], ['tunggakan', 'Tunggakan'], ['pendaftaran', 'Pendaftaran'], ['presensi_kelas', 'Presensi'], ['honor', 'Honor']]) +
          (j !== 'honor' ? '<div class="panel pad" style="margin-bottom:18px"><div class="grafik" data-gr style="min-height:240px"></div></div>' : '') + '<div class="panel pad" data-tabel></div>';
        var g = ctx.el.querySelector('[data-gr]'), t = ctx.el.querySelector('[data-tabel]');
        if (j === 'keuangan') {
          ctx.grafik(function () { K.grafik(g, { jenis: 'batang', label: d.tren.map(function (x) { return x.label; }), labelPanjang: d.tren.map(function (x) { return K.periode(x.periode); }), seri: [{ nama: 'Pemasukan', data: d.tren.map(function (x) { return x.masuk; }) }, { nama: 'Pengeluaran', data: d.tren.map(function (x) { return x.keluar; }) }], fmt: K.rp, tinggi: 260 }); });
          K.tabel(t, { data: d.tren.slice().reverse(), kunci: 'periode', cari: false, ekspor: { nama: 'Laporan Keuangan' }, kolom: [{ k: 'periode', label: 'Bulan', utama: true, render: function (r) { return '<b>' + K.periode(r.periode) + '</b>'; }, nilaiEkspor: function (r) { return K.periode(r.periode); } }, { k: 'masuk', label: 'Pemasukan', kelas: 'kanan', render: function (r) { return K.rp(r.masuk); } }, { k: 'keluar', label: 'Pengeluaran', kelas: 'kanan', render: function (r) { return K.rp(r.keluar); } }, { k: 'saldo', label: 'Saldo', kelas: 'kanan', render: function (r) { return '<b style="color:' + (r.saldo < 0 ? 'var(--bahaya)' : 'var(--ok)') + '">' + K.rp(r.saldo) + '</b>'; } }] });
        } else if (j === 'tunggakan') {
          ctx.grafik(function () { K.grafik(g, { jenis: 'batang', label: d.per_jenjang.map(function (x) { return x.jenjang; }), seri: [{ nama: 'Tunggakan', data: d.per_jenjang.map(function (x) { return x.total; }) }], fmt: K.rp, tinggi: 220 }); });
          K.tabel(t, { data: d.rows, kunci: 'id_siswa', ekspor: { nama: 'Tunggakan SPP' }, filter: [{ k: 'jenjang', label: 'Jenjang', opsi: App.jenjangOpsi }], kolom: [{ k: 'nama', label: 'Siswa', utama: true, render: function (r) { return '<a href="#/murid/' + e(r.id_siswa) + '" class="utama-teks">' + e(r.nama) + '</a><div class="sub-teks">' + e(r.nama_paket) + '</div>'; } }, { k: 'jenjang', label: 'Jenjang' }, { k: 'jumlah', label: 'Tagihan', kelas: 'tengah' }, { k: 'total', label: 'Total', kelas: 'kanan', render: function (r) { return '<b style="color:var(--bahaya)">' + K.rp(r.total) + '</b>'; } }, { k: 'hari', label: 'Telat (hari)', kelas: 'tengah' }, { k: 'nama_wali', label: 'Wali', render: function (r) { return e(r.nama_wali || '-') + (r.kontak_wa ? '<div><a class="sub-teks" target="_blank" href="' + waLink(r.kontak_wa) + '">' + e(r.kontak_wa) + '</a></div>' : ''); } }] });
        } else if (j === 'pendaftaran') {
          ctx.grafik(function () { K.grafik(g, { jenis: 'batang', tumpuk: true, label: d.rows.map(function (x) { return x.label; }), labelPanjang: d.rows.map(function (x) { return K.periode(x.periode); }), seri: ['SD', 'SMP', 'SMA'].map(function (k) { return { nama: k, data: d.rows.map(function (x) { return x[k]; }) }; }), tinggi: 240 }); });
          K.tabel(t, { data: d.rows.slice().reverse(), kunci: 'periode', cari: false, ekspor: { nama: 'Pendaftaran per bulan' }, kolom: [{ k: 'periode', label: 'Bulan', utama: true, render: function (r) { return '<b>' + K.periode(r.periode) + '</b>'; } }, { k: 'SD', label: 'SD', kelas: 'tengah' }, { k: 'SMP', label: 'SMP', kelas: 'tengah' }, { k: 'SMA', label: 'SMA', kelas: 'tengah' }, { k: 'total', label: 'Total', kelas: 'tengah' }, { k: 'diverifikasi', label: 'Jadi siswa', kelas: 'tengah' }] });
        } else if (j === 'presensi_kelas') {
          ctx.grafik(function () { K.grafik(g, { jenis: 'batang', label: d.rows.map(function (x) { return x.nama_paket.slice(0, 14); }), labelPanjang: d.rows.map(function (x) { return x.nama_paket; }), seri: [{ nama: 'Kehadiran (%)', data: d.rows.map(function (x) { return x.persen; }) }], fmt: function (v) { return v + '%'; }, tinggi: 240 }); });
          K.tabel(t, { data: d.rows, kunci: 'id_paket', ekspor: { nama: 'Rekap presensi per kelas' }, kolom: [{ k: 'nama_paket', label: 'Kelas', utama: true }, { k: 'jenjang', label: 'Jenjang' }, { k: 'Hadir', label: 'Hadir', kelas: 'tengah' }, { k: 'Izin', label: 'Izin', kelas: 'tengah' }, { k: 'Sakit', label: 'Sakit', kelas: 'tengah' }, { k: 'Alfa', label: 'Alfa', kelas: 'tengah' }, { k: 'persen', label: '% Hadir', kelas: 'kanan', render: function (r) { return '<b>' + r.persen + '%</b>'; } }] });
        } else {
          K.tabel(t, { data: d.rows, kunci: 'periode', ekspor: { nama: 'Rekap honor tentor' }, filter: [{ k: 'status_bayar', label: 'Status', opsi: ['Draft', 'Dibayar'] }], kolom: [{ k: 'periode', label: 'Periode', render: function (r) { return K.periode(r.periode); } }, { k: 'nama_tentor', label: 'Tentor', utama: true }, { k: 'total_sesi', label: 'Sesi', kelas: 'tengah' }, { k: 'total_menit', label: 'Menit', kelas: 'tengah' }, { k: 'nominal', label: 'Nominal', kelas: 'kanan', render: function (r) { return K.rp(r.nominal); } }, { k: 'status_bayar', label: 'Status', render: function (r) { return K.status(r.status_bayar); } }] });
        }
      });
    }
  });

  /* =================== PENGATURAN =================== */
  function bukaFormPengguna(u) {
    var baru = !u || !u.id;
    var fields = [{ k: 'nama', label: 'Nama', wajib: true, l: 'l3' }, { k: 'peran', label: 'Peran', tipe: 'select', opsi: [{ v: 'admin', l: 'Admin' }, { v: 'tentor', l: 'Tentor' }, { v: 'wali', l: 'Wali / Siswa' }], wajib: true, l: 'l3' },
      { k: 'username', label: 'Username / ID', l: 'l3', bantu: 'Dipakai untuk masuk dengan PIN' }, { k: 'email', label: 'Email (login Google)', tipe: 'email', l: 'l3' }, { k: 'kontak_wa', label: 'WhatsApp', tipe: 'tel', l: 'l3' },
      { k: 'status_aktif', label: 'Status', tipe: 'select', opsi: [{ v: 'YA', l: 'Aktif' }, { v: 'TIDAK', l: 'Nonaktif' }], kosong: false, l: 'l3' },
      { k: 'id_relasi_t', label: 'Data tentor (untuk peran tentor)', tipe: 'select', opsi: App.opsiTentor() }, { k: 'id_relasi_w', label: 'Anak (untuk peran wali)', tipe: 'cekgrup', opsi: (App.ref().siswa || []).map(function (s) { return { v: s.id, l: s.nama + ' (' + s.jenjang + ' ' + s.kelas + ')' }; }) },
      { k: 'pin', label: baru ? 'PIN (kosongkan = acak)' : 'PIN baru (kosongkan = tetap)', tipe: 'password' }];
    var nilai = Object.assign({ status_aktif: 'YA' }, u || {}); nilai.id_relasi_t = nilai.peran === 'tentor' ? nilai.id_relasi : ''; nilai.id_relasi_w = nilai.peran === 'wali' ? nilai.id_relasi : '';
    K.modalForm({ judul: baru ? 'Tambah pengguna' : 'Ubah ' + u.nama, lebar: true, fields: fields, nilai: nilai,
      atas: '<div class="catatan" style="margin-bottom:14px">' + ik('info') + '<span>Wali bisa masuk dengan ID + PIN atau akun Google (bila email diisi & login Google aktif). Satu akun wali dapat memegang beberapa anak.</span></div>',
      saatBuka: function (m, form) { var sel = form.querySelector('[name=peran]'), atur = function () { form.querySelector('[data-k=id_relasi_t]').hidden = sel.value !== 'tentor'; form.querySelector('[data-k=id_relasi_w]').hidden = sel.value !== 'wali'; }; sel.addEventListener('change', atur); atur(); },
      hapus: baru ? null : function () { return T('pengguna.hapus', { id: u.id }).then(function (x) { UI.toast(x.message, 'ok'); MR.Router.muatUlang(); }); },
      simpan: function (d) { d.id = u && u.id; d.id_relasi = d.peran === 'tentor' ? d.id_relasi_t : d.peran === 'wali' ? d.id_relasi_w : ''; return T('pengguna.simpan', d).then(function (x) { UI.toast(x.message, 'ok'); if (x.data.pin) tampilAkun({ username: d.username || d.email, pin: x.data.pin }, d.nama, d.kontak_wa); }); },
      selesai: function () { if (MR.Router.sekarang.id === 'pengaturan') MR.Router.muatUlang(); } });
  }
  W.bukaFormPengguna = bukaFormPengguna;

  MR.Router.daftar('pengaturan', {
    judul: 'Pengaturan', kerangka: 'tabel', peran: ['admin'], tabs: [['umum', 'Umum'], ['pengguna', 'Pengguna'], ['keamanan', 'Keamanan & Integrasi'], ['migrasi', 'Impor Data'], ['sistem', 'Sistem'], ['log', 'Log']],
    render: function (ctx) {
      var tab = ctx.q.tab || 'umum', head = function (j, sub, aksi) { return App.kepala({ eyebrow: ['Pengaturan'], judul: j, sub: sub, aksi: aksi }) + App.tabHp(ctx, [['umum', 'Umum'], ['pengguna', 'Pengguna'], ['keamanan', 'Keamanan'], ['migrasi', 'Impor'], ['sistem', 'Sistem'], ['log', 'Log']]); };
      if (tab === 'umum') return Q('pengaturan.get', {}).then(function (p) {
        if (ctx.basi()) return;
        var v = p.nilai, kel = [['Identitas bimbel', [['NAMA_BIMBEL', 'Nama bimbel', 'l3'], ['CABANG', 'Cabang', 'l3'], ['ALAMAT', 'Alamat', ''], ['TELEPON', 'Telepon/WA', 'l2'], ['EMAIL_ADMIN', 'Email admin', 'l2'], ['WA_ADMIN', 'WA admin (notifikasi)', 'l2'], ['LOGO_URL', 'URL logo (opsional)', 'l3'], ['SEMESTER', 'Label semester', 'l3']]],
          ['Keuangan', [['JATUH_TEMPO_HARI', 'Tanggal jatuh tempo SPP (1–28)', 'l2'], ['TARGET_PEMASUKAN', 'Target pemasukan bulanan (Rp)', 'l2'], ['REKENING_INFO', 'Info rekening pembayaran', 'l2']]],
          ['Akademik & presensi', [['TOLERANSI_TELAT_MENIT', 'Toleransi telat check-in (menit)', 'l2'], ['VERIFIKASI_MATERI', 'Materi tentor perlu verifikasi (YA/TIDAK)', 'l2'], ['PERINGKAT_TAMPIL', 'Tampilkan peringkat ke wali (YA/TIDAK)', 'l2'], ['MAKS_UNGGAH_MB', 'Batas unggah (MB)', 'l2']]],
          ['Gamifikasi (SD–SMP)', [['GAMIFIKASI_AKTIF', 'Aktif (YA/TIDAK)', 'l2'], ['GAMIFIKASI_JENJANG', 'Jenjang', 'l2'], ['POIN_HADIR', 'Poin hadir', 'l2'], ['POIN_MATERI', 'Poin materi selesai', 'l3'], ['POIN_NILAI_TINGGI', 'Poin nilai ≥ 85%', 'l3']]]];
        ctx.el.innerHTML = head('Pengaturan umum', 'Nilai di sini tersimpan di sheet Pengaturan. Rahasia (token/API key) TIDAK disimpan di sini.', '<button class="btn putih" data-a="simpan">' + ik('check') + 'Simpan</button>') +
          kel.map(function (g) { return '<div class="panel pad" style="margin-bottom:16px"><h3 style="margin-bottom:12px">' + g[0] + '</h3>' + K.form(g[1].map(function (f) { return { k: f[0], label: f[1], l: f[2], bantu: p.keterangan[f[0]] }; }), v) + '</div>'; }).join('');
        ctx.aksi({ simpan: function (b) { var d = {}; MR.qsa('form', ctx.el).forEach(function (f) { Object.assign(d, K.bacaForm(f)); }); UI.kerja(b, function () { return T('pengaturan.simpan', { nilai: d }); }, { form: ctx.el }).then(function (r) { UI.toast(r.message, 'ok'); }).catch(function () { }); } });
      });
      if (tab === 'pengguna') return Q('pengguna.list', {}).then(function (rows) {
        if (ctx.basi()) return;
        ctx.el.innerHTML = head('Pengguna & hak akses', 'Admin: kelola semua · Tentor: kelasnya · Wali: data anaknya. Hak akses diperiksa di server.', '<button class="btn putih" data-a="tambah">' + ik('plus') + 'Tambah pengguna</button>') + '<div class="panel pad" data-tabel></div>';
        var sw = {}; (App.ref().siswa || []).forEach(function (s) { sw[s.id] = s.nama; });
        K.tabel(ctx.el.querySelector('[data-tabel]'), { data: rows, st: ctx.st.p = ctx.st.p || {}, per: 12, ekspor: { nama: 'Pengguna' }, filter: [{ k: 'peran', label: 'Peran', opsi: ['admin', 'tentor', 'wali'] }, { k: 'status_aktif', label: 'Status', opsi: [{ v: 'YA', l: 'Aktif' }, { v: 'TIDAK', l: 'Nonaktif' }] }],
          kolom: [{ k: 'nama', label: 'Nama', utama: true, render: function (r) { return '<div class="duo">' + K.avatar(r.nama, 'kecil') + '<div class="tumpuk"><span class="utama-teks">' + e(r.nama) + '</span><span class="sub-teks">' + e([r.username, r.email].filter(String).join(' · ')) + '</span></div></div>'; } },
            { k: 'peran', label: 'Peran', render: function (r) { return K.pill(r.peran, r.peran === 'admin' ? 'karamel' : r.peran === 'tentor' ? 'info' : ''); } }, { k: 'id_relasi', label: 'Relasi', render: function (r) { return '<span class="sub-teks">' + e(String(r.id_relasi || '').split(',').map(function (x) { return sw[x] || x; }).join(', ') || '-') + '</span>'; } },
            { k: 'terakhir_login', label: 'Login terakhir', render: function (r) { return '<span class="sub-teks">' + e(K.relatif(r.terakhir_login)) + '</span>'; } }, { k: 'status_aktif', label: 'Status', render: function (r) { return K.status(r.status_aktif === 'TIDAK' ? 'Nonaktif' : 'Aktif'); } },
            { k: 'aksi', label: '', sort: false, ekspor: false, render: function (r) { return '<button class="btn mini" data-reset="' + e(r.id) + '">' + ik('key', 'kecil') + 'Reset PIN</button>'; } }], klik: function (r) { bukaFormPengguna(r); } });
        ctx.aksi({ tambah: function () { bukaFormPengguna(null); } });
        ctx.on('click', '[data-reset]', function (b, ev) { ev.stopPropagation(); var u = rows.filter(function (x) { return x.id === b.dataset.reset; })[0];
          UI.konfirmasi({ judul: 'Reset PIN ' + u.nama + '?', pesan: 'PIN lama tidak berlaku dan semua sesi akun ini dikeluarkan.', ok: 'Reset PIN', isiTambahan: '<label class="cek" style="margin-top:12px"><input type="checkbox" data-kirim checked>Kirim PIN baru via WA/Email (bila notifikasi aktif)</label>', ambil: function (m) { return { kirim: m.el.querySelector('[data-kirim]').checked }; } })
            .then(function (o) { if (!o) return; T('pengguna.resetPin', { id: u.id, kirim: o.kirim }).then(function (x) { tampilAkun({ username: u.username || u.email, pin: x.data.pin }, u.nama, u.kontak_wa); }, UI.galat); }); });
      });
      if (tab === 'keamanan') return Q('rahasia.status', {}, { segar: 0 }).then(function (r) {
        if (ctx.basi()) return;
        var kartu = function (kunci, judul, ket, ph) { var x = r[kunci]; return '<div class="panel pad"><div class="panel-kepala"><div><h3>' + judul + '</h3><p>' + ket + '</p></div>' + K.pill(x.ada ? 'Terisi' : 'Kosong', x.ada ? 'ok' : 'warn') + '</div><div class="fld"><input class="inp" type="password" autocomplete="off" data-rahasia="' + kunci + '" placeholder="' + e(x.ada ? x.samar : ph) + '"></div><div class="baris" style="margin-top:10px"><button class="btn putih kecil" data-simpan-r="' + kunci + '">' + ik('check', 'kecil') + 'Simpan</button>' + (x.ada ? '<button class="btn bahaya kecil" data-hapus-r="' + kunci + '">Hapus</button>' : '') + '</div></div>'; };
        ctx.el.innerHTML = head('Keamanan & integrasi', 'Token & API key disimpan di Script Properties (tidak di spreadsheet, tidak dikirim ke browser). Yang tampil hanya versi tersamar.') +
          '<div class="grid g2">' + kartu('GOOGLE_CLIENT_ID', 'Login dengan Google', 'OAuth Client ID (…apps.googleusercontent.com). Tambahkan ' + e(location.origin) + ' di Authorized JavaScript origins.', '1234-abc.apps.googleusercontent.com') +
          kartu('GEMINI_API_KEY', 'AI Analyst (Gemini)', 'API key dari Google AI Studio. Tanpa key, analisa tetap jalan dengan narasi otomatis.', 'AIza…') +
          kartu('FONNTE_TOKEN', 'WhatsApp (Fonnte)', 'Token perangkat Fonnte. Atur saklar & matriks di menu WA & CRM.', 'token fonnte') +
          '<div class="panel pad"><div class="panel-kepala"><div><h3>Akses darurat</h3><p>Akun cadangan pemilik (5× salah → terkunci 15 menit). Ganti sandi setelah login pertama.</p></div>' + K.pill(r.darurat.terkunci ? 'Terkunci' : 'Siap', r.darurat.terkunci ? 'bahaya' : 'ok') + '</div>' +
          K.form([{ k: 'username', label: 'Nama pengguna', nilai: r.darurat.user || 'darurat', l: 'l2' }, { k: 'sandiBaru', label: 'Sandi baru (≥12, huruf + angka)', tipe: 'password', l: 'l4' }]) + '<button class="btn putih kecil" data-a="darurat" style="margin-top:10px">' + ik('shield', 'kecil') + 'Ganti sandi darurat</button></div></div>';
        ctx.on('click', '[data-simpan-r]', function (b) { var k = b.dataset.simpanR, i = ctx.el.querySelector('[data-rahasia="' + k + '"]'); if (!i.value.trim()) return UI.toast('Isi nilainya dulu.', 'warn'); UI.kerja(b, function () { return T('rahasia.simpan', { kunci: k, nilai: i.value.trim() }); }).then(function (x) { i.value = ''; UI.toast(x.message, 'ok'); MR.Router.muatUlang(); }).catch(function () { }); });
        ctx.on('click', '[data-hapus-r]', function (b) { UI.konfirmasi({ judul: 'Hapus nilai ini?', pesan: 'Integrasi terkait akan berhenti bekerja.', ok: 'Hapus', bahaya: true }).then(function (y) { if (y) T('rahasia.simpan', { kunci: b.dataset.hapusR, nilai: '__HAPUS__' }).then(function () { MR.Router.muatUlang(); }, UI.galat); }); });
        ctx.aksi({ darurat: function (b) { var f = b.parentNode.querySelector('form'), d = K.bacaForm(f); UI.kerja(b, function () { return T('darurat.ganti', d); }, { form: f }).then(function (x) { UI.toast(x.message, 'ok'); f.reset(); }).catch(function () { }); } });
      });
      if (tab === 'migrasi') {
        ctx.el.innerHTML = head('Impor data dari aplikasi lama', 'Spreadsheet lama hanya DIBACA. Cocokkan berdasarkan nama kolom, aman diulang (tanpa data ganda). Jalankan Pindai dulu, lalu Impor. Ulangi tepat sebelum pindah (delta sync).') +
          '<div class="grid g-2-1"><div class="panel pad"><div class="form">' + K.field({ k: 'sumber', label: 'URL atau ID spreadsheet lama', ph: 'https://docs.google.com/spreadsheets/d/…', wajib: true }) +
          '<div class="fld"><span class="lbl">Tabel yang diimpor</span><div class="baris wrap" style="gap:8px 16px">' + ['Paket', 'Ruangan', 'Tentor', 'Siswa', 'Pengguna', 'Jadwal', 'Seri', 'Materi', 'Pendaftaran', 'Nilai', 'Tagihan', 'Pembayaran', 'PotonganTagihan', 'Honor', 'Kas', 'Presensi', 'PresensiTentor', 'Jurnal', 'Pengaturan'].map(function (t) { return '<label class="cek"><input type="checkbox" name="sheets" value="' + t + '"' + (['Presensi', 'PresensiTentor', 'Jurnal', 'Pengaturan'].indexOf(t) > -1 ? '' : ' checked') + '>' + t + '</label>'; }).join('') + '</div></div>' +
          '<div class="fld"><label class="cek"><input type="checkbox" name="timpa">Timpa data yang sudah ada (default: hanya menambah)</label></div></div><div class="baris" style="margin-top:14px"><button class="btn" data-a="pindai">' + ik('search') + 'Pindai (tanpa menulis)</button><button class="btn karamel" data-a="jalan">' + ik('database') + 'Jalankan impor</button></div><div data-hasil style="margin-top:16px"></div></div>' +
          '<div class="panel pad"><h3>Catatan</h3><ul class="redup" style="padding-left:18px;font-size:13px;line-height:1.7"><li>Gunakan akun Google yang sama dengan pemilik aplikasi lama agar berkas Drive (bukti, materi) tetap terbaca.</li><li>Akun admin lama tidak diimpor.</li><li>Sesi login tidak ikut pindah — pengguna cukup masuk ulang.</li><li>Untuk data siswa dari Excel, gunakan tombol <b>Impor Excel/CSV</b> di menu Data → Siswa.</li></ul></div></div>';
        var jalan = function (b, aksi) { var f = ctx.el.querySelector('.form'), d = K.bacaForm(f); if (!d.sumber) return UI.tandaiGalat(ctx.el, { sumber: 'Wajib diisi.' }); var data = { sumber: d.sumber, sheets: d.sheets ? d.sheets.split(',') : [], timpa: d.timpa === 'YA' };
          UI.kerja(b, function () { return aksi === 'migrasi.pindai' ? Data.api(aksi, data) : T(aksi, data).then(function (x) { return x.data; }); }, { form: ctx.el }).then(function (h) {
            ctx.el.querySelector('[data-hasil]').innerHTML = '<div class="catatan ' + (h.dryRun ? '' : 'ok') + '">' + ik(h.dryRun ? 'search' : 'check-circle') + '<span>' + (h.dryRun ? 'Hasil pindai' : 'Impor selesai') + ' dari <b>' + e(h.sumber.nama) + '</b></span></div><div class="tabel-wadah" style="margin-top:10px"><table class="tabel"><thead><tr><th>Tabel</th><th class="kanan">Di app lama</th><th class="kanan">Ditambah</th><th class="kanan">Diperbarui</th><th class="kanan">Dilewati</th></tr></thead><tbody>' +
              Object.keys(h.report).map(function (k) { var x = h.report[k]; return '<tr><td>' + e(k) + '</td>' + (x.ada ? '<td class="kanan">' + x.sumber + '</td><td class="kanan">' + x.ditambah + '</td><td class="kanan">' + x.diperbarui + '</td><td class="kanan">' + x.dilewati + '</td>' : '<td colspan="4" class="kanan redup">sheet tidak ada</td>') + '</tr>'; }).join('') + '</tbody></table></div>' + (h.warnings.length ? '<div class="catatan warn" style="margin-top:10px">' + ik('alert') + '<span>' + h.warnings.map(e).join('<br>') + '</span></div>' : '');
          }).catch(function () { }); };
        ctx.aksi({ pindai: function (b) { jalan(b, 'migrasi.pindai'); }, jalan: function (b) { UI.konfirmasi({ judul: 'Jalankan impor?', pesan: 'Data baru ditulis ke database aplikasi ini. Spreadsheet lama tidak diubah.', ok: 'Impor' }).then(function (y) { if (y) jalan(b, 'migrasi.jalankan'); }); } });
        return;
      }
      if (tab === 'sistem') return Q('sistem.status', {}, { segar: 0 }).then(function (s) {
        if (ctx.basi()) return;
        ctx.el.innerHTML = head('Status sistem', 'Kesehatan server, cache, kuota, dan berkas database.', '<button class="btn" data-a="segar">' + ik('refresh') + 'Segarkan cache</button><button class="btn putih" data-a="backup">' + ik('database') + 'Backup sekarang</button>') +
          '<div class="grid g3"><div class="panel pad"><h3 style="margin-bottom:10px">Server</h3><div class="info-baris"><span>Versi</span><b>' + e(s.versi) + '</b></div><div class="info-baris"><span>Versi skema</span><b>' + s.schema + '</b></div><div class="info-baris"><span>Trigger</span><span>' + (s.trigger.length ? s.trigger.map(function (t) { return K.pill(t, 'ok'); }).join(' ') : K.pill('Belum ada', 'bahaya')) + '</span></div><div class="info-baris"><span>Keep-warm</span><b>' + e(s.keep_warm) + '</b></div><div class="info-baris"><span>Cache terakhir hangat</span><span>' + e(s.warm ? K.relatif(s.warm.at) : '-') + '</span></div></div>' +
          '<div class="panel pad"><h3 style="margin-bottom:10px">Kuota & integrasi</h3><div class="info-baris"><span>Script Properties</span><b>' + s.properties_kb + ' KB / 500 KB</b></div><div class="info-baris"><span>Sisa kuota email hari ini</span><b>' + (s.kuota_email == null ? '-' : s.kuota_email) + '</b></div><div class="info-baris"><span>Antrean notifikasi</span>' + K.pill(s.antrean ? 'Ada' : 'Kosong', s.antrean ? 'warn' : 'ok') + '</div><div class="info-baris"><span>WhatsApp</span>' + K.pill(s.wa ? 'Aktif' : 'Nonaktif', s.wa ? 'ok' : '') + '</div><div class="info-baris"><span>Gemini AI</span>' + K.pill(s.ai ? 'Aktif' : 'Nonaktif', s.ai ? 'ok' : '') + '</div></div>' +
          '<div class="panel pad"><h3 style="margin-bottom:10px">Database</h3>' + Object.keys(s.tabel).map(function (k) { return '<div class="info-baris"><span>' + e(k) + '</span><b>' + K.angka(s.tabel[k] || 0) + ' baris</b></div>'; }).join('') + '<div class="baris wrap" style="margin-top:12px"><a class="btn kecil" target="_blank" rel="noopener" href="' + e(s.spreadsheet) + '">' + ik('external', 'kecil') + 'Spreadsheet</a><a class="btn kecil" target="_blank" rel="noopener" href="' + e(s.folder) + '">' + ik('external', 'kecil') + 'Folder Drive</a></div></div></div>' +
          '<div class="catatan" style="margin-top:16px">' + ik('info') + '<span>Mengedit spreadsheet langsung? Tekan <b>Segarkan cache</b> agar aplikasi membaca data terbaru. Ketik <code>Perf.table()</code> di Console browser untuk melihat waktu respons.</span></div>';
        ctx.aksi({ segar: function (b) { UI.kerja(b, function () { return T('sistem.segarkan', {}); }).then(function (x) { UI.toast(x.message, 'ok'); }).catch(function () { }); }, backup: function (b) { UI.kerja(b, function () { return Data.api('sistem.backup', {}, { penuh: true }); }).then(function (x) { UI.toast(x.message, 'ok'); }).catch(function () { }); } });
      });
      return Q('log.list', { n: 300 }, { segar: 10000 }).then(function (rows) {
        if (ctx.basi()) return;
        ctx.el.innerHTML = head('Log aktivitas', 'Jejak audit perubahan data keuangan, presensi, dan pengaturan.') + '<div class="panel pad" data-tabel></div>';
        K.tabel(ctx.el.querySelector('[data-tabel]'), { data: rows.map(function (r, i) { r._i = i; return r; }), kunci: '_i', per: 15, ekspor: { nama: 'Log aktivitas' }, filter: [{ k: 'peran', label: 'Peran', opsi: ['admin', 'tentor', 'wali', 'publik', 'system'] }],
          kolom: [{ k: 'waktu', label: 'Waktu', render: function (r) { return '<span class="sub-teks">' + e(K.tglJam(r.waktu)) + '</span>'; } }, { k: 'pengguna', label: 'Pengguna', utama: true }, { k: 'peran', label: 'Peran' }, { k: 'aksi', label: 'Aksi', render: function (r) { return e(labelAksi(r.aksi)); } }, { k: 'objek', label: 'Objek' }, { k: 'detail', label: 'Detail', render: function (r) { return '<span class="sub-teks">' + e(String(r.detail || '').slice(0, 120)) + '</span>'; } }] });
      });
    }
  });
})(window, document);
