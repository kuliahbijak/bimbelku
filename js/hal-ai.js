/* =====================================================================
 * BelajarKu — js/hal-ai.js
 * AI Analyst: semua angka dihitung di server (kode), AI hanya merangkum.
 * Prediksi arus kas, profit per kelas & kelas sepi, peringatan dini,
 * materi tersulit, kinerja tentor + korelasi, Ask AI (admin).
 * ===================================================================== */
(function (W, D) {
  'use strict';
  var e = MR.U.e, ik = K.ikon, UI = MR.UI;
  var SARAN = ['Berapa total tunggakan SPP per jenjang?', 'Prediksi pemasukan bulan depan?', 'Siapa siswa yang berisiko?', 'Materi apa yang paling sulit?', 'Paket mana paling menguntungkan?', 'Bagaimana kinerja tentor?'];
  function sumber(s, waktu) { return '<span class="pill ' + (s === 'gemini' ? 'karamel' : '') + '">' + ik(s === 'gemini' ? 'sparkles' : 'calc', 'kecil') + (s === 'gemini' ? 'Dirangkum Gemini' : 'Analisa otomatis') + '</span>' + (waktu ? '<span class="redup" style="font-size:11.5px">' + e(K.relatif(waktu)) + '</span>' : ''); }

  MR.Router.daftar('ai', {
    judul: 'AI Analyst', kerangka: 'dashboard', peran: ['admin', 'tentor'],
    tabs: function () { return App.peran() === 'admin' ? [['ringkasan', 'Ringkasan'], ['tanya', 'Tanya AI']] : null; },
    render: function (ctx) {
      var admin = App.peran() === 'admin';
      if (ctx.q.tab === 'tanya' && admin) return halTanya(ctx);
      return Q('ai.insight', {}, { segar: 120000 }).then(function (d) {
        if (ctx.basi()) return;
        var kas = d.kas, paket = d.paket || [], sepi = paket.filter(function (p) { return p.sepi; }), teratas = paket[0];
        var kepala = App.kepala({ eyebrow: ['Modul 7', 'AI Analyst'], judul: admin ? 'Analisa & prediksi' : 'Analisa kelas saya', sub: 'Angka dihitung langsung dari data; AI hanya merangkum. ' + (d.ai_aktif ? 'Gemini aktif.' : 'Gemini belum aktif — narasi disusun otomatis.'),
          aksi: '<button class="btn" data-a="segar">' + ik('refresh') + 'Analisa ulang</button>' + (admin ? '<a class="btn karamel" href="#/ai?tab=tanya">' + ik('message') + 'Tanya AI</a>' : '') }) + (admin ? App.tabHp(ctx, [['ringkasan', 'Ringkasan'], ['tanya', 'Tanya AI']]) : '');
        var ringkas = '<div class="panel pad" style="background:linear-gradient(135deg,var(--panel),var(--panel-2))"><div class="panel-kepala"><div class="duo"><span class="ikon-bulat">' + ik('bot') + '</span><div><h2>Ringkasan eksekutif</h2><p>' + e(K.tglPanjang(K.hariIni())) + '</p></div></div><div class="baris rapat wrap">' + sumber(d.ringkasan.sumber, d.ringkasan.waktu) + '</div></div><div style="white-space:pre-wrap;line-height:1.75;font-size:14px">' + e(d.ringkasan.teks) + '</div></div>';
        var kpi = admin ? '<div class="grid g4 kpi-baris">' +
          '<div class="kartu-pastel lav kpi"><span class="label-caps">Prediksi kas ' + e(kas.label) + '</span><div class="nilai">' + e(K.rpS(kas.prediksi_masuk)) + '</div><span class="redup" style="font-size:12px">' + (kas.perubahan >= 0 ? '▲ ' : '▼ ') + Math.abs(kas.perubahan) + '% vs bulan ini · keyakinan ' + kas.keyakinan + '%</span></div>' +
          '<div class="kartu-pastel mint kpi"><span class="label-caps">Rasio koleksi SPP</span><div class="nilai">' + kas.rasio_koleksi + '%</div><span class="redup" style="font-size:12px">Potensi ' + e(K.rpS(kas.tagihan_potensial)) + '/bulan</span></div>' +
          '<div class="kartu-pastel krem kpi"><span class="label-caps">Margin tertinggi (3 bln)</span><div class="nilai" style="font-size:20px">' + e(teratas ? teratas.nama_paket : '-') + '</div><span class="redup" style="font-size:12px">' + (teratas ? e(K.rp(teratas.margin)) + ' · ' + teratas.margin_persen + '%' : '') + '</span></div>' +
          '<div class="kartu-pastel sage kpi"><span class="label-caps">Kelas sepi peminat</span><div class="nilai">' + sepi.length + '</div><span class="redup" style="font-size:12px">' + e(sepi.slice(0, 2).map(function (p) { return p.nama_paket; }).join(', ') || 'Semua kelas terisi baik') + '</span></div></div>' : '';
        var ew = '<div class="panel pad"><div class="panel-kepala"><div class="duo"><span class="ikon-bulat bahaya">' + ik('target') + '</span><div><h3>Peringatan dini</h3><p>3 pertemuan absen, nilai turun, atau tunggakan</p></div></div>' + K.pill(d.peringatan.length + ' siswa', d.peringatan.length ? 'karamel' : 'ok') + '</div>' +
          (d.peringatan.length ? d.peringatan.slice(0, 12).map(function (p) { return '<div class="daftar-item"><a href="#/murid/' + e(p.id_siswa) + '">' + K.avatar(p.nama, 'kecil') + '</a><div class="tumpuk tumbuh"><a href="#/murid/' + e(p.id_siswa) + '" style="color:inherit"><b class="potong">' + e(p.nama) + '</b></a><span class="redup" style="font-size:12px">' + e(p.nama_paket) + '</span><span style="font-size:12px;color:' + (p.level === 'Kritis' ? 'var(--bahaya)' : 'var(--warn)') + '">' + e(p.alasan.join('; ')) + '</span></div>' + K.pill(p.level, p.level === 'Kritis' ? 'bahaya' : 'warn') +
            (p.kontak_wa ? '<a class="btn ikon mini" target="_blank" rel="noopener" title="WhatsApp wali" href="' + W.waLink(p.kontak_wa, 'Assalamu\'alaikum ' + (p.nama_wali || 'Bapak/Ibu') + ', kami dari ' + (App.setting().NAMA_BIMBEL || 'BelajarKu') + ' ingin berdiskusi tentang perkembangan ' + p.nama + ' (' + p.alasan.join(', ') + ').') + '">' + ik('wa', 'kecil') + '</a>' : '') + '</div>'; }).join('') : UI.kosong('Tidak ada siswa berisiko', '', '', 'shield')) + '</div>';
        var sulit = '<div class="panel pad"><div class="panel-kepala"><div class="duo"><span class="ikon-bulat warn">' + ik('book') + '</span><div><h3>Materi tersulit</h3><p>Bab dengan rata-rata nilai terendah (min. 3 nilai)</p></div></div></div>' +
          (d.sulit.length ? d.sulit.map(function (m) { return '<div style="margin-bottom:12px"><div class="baris antara" style="font-size:13px;margin-bottom:4px"><span><b>' + e(m.bab) + '</b> <span class="redup">· ' + e(m.mapel) + '</span></span><b>' + m.rata + '</b></div>' + K.bar(m.rata, m.rata < 60 ? '' : 'ungu') + '<div class="redup" style="font-size:11.5px;margin-top:3px">' + m.gagal + ' dari ' + m.peserta + ' nilai di bawah 60' + (m.ada_materi ? '' : ' · <b style="color:var(--warn)">belum ada materi pembahasan</b>') + '</div></div>'; }).join('') : '<p class="redup">Belum cukup data nilai per bab.</p>') + '</div>';
        var tentor = '<div class="panel pad"><div class="panel-kepala"><div class="duo"><span class="ikon-bulat">' + ik('teach') + '</span><div><h3>Kinerja tentor</h3><p>Disiplin check-in, kehadiran siswa & kenaikan nilai (90 hari)</p></div></div>' + (d.tentor.korelasi != null ? K.pill('Korelasi disiplin–nilai ' + d.tentor.korelasi, 'info') : '') + '</div><div data-tentor></div></div>';
        var grafikKas = admin ? '<div class="panel pad"><div class="panel-kepala"><div><h3>Arus kas & prediksi</h3><p>6 bulan terakhir + perkiraan ' + e(kas.label) + '</p></div></div><div class="grafik" data-gr style="min-height:220px"></div><div class="catatan" style="margin-top:10px">' + ik('info') + '<span>Prediksi = 60% potensi SPP × rasio koleksi 3 bulan + 40% tren linier + rata-rata pendaftaran. Pengeluaran = rata-rata 3 bulan.</span></div></div>' : '';
        var tabelPaket = admin ? '<div class="panel pad"><div class="panel-kepala"><div><h3>Profit per kelas (3 bulan)</h3><p>Pendapatan terverifikasi − biaya honor sesi</p></div></div><div data-paket></div></div>' : '';
        ctx.el.innerHTML = kepala + '<div class="tumpukan">' + ringkas + kpi + (admin ? '<div class="grid g-2-1">' + grafikKas + ew + '</div>' + tabelPaket : '<div class="grid g2">' + ew + sulit + '</div>') + '<div class="grid g-2-1">' + tentor + (admin ? sulit : '') + '</div></div>';
        K.tabel(ctx.el.querySelector('[data-tentor]'), { data: d.tentor.rows, per: 10, cari: false, tanpaAlat: !admin, ekspor: admin ? { nama: 'Kinerja tentor' } : null,
          kolom: [{ k: 'nama', label: 'Tentor', utama: true, render: function (t) { return '<div class="duo">' + K.avatar(t.nama, 'kecil') + '<div class="tumpuk"><span class="utama-teks">' + e(t.nama) + '</span><span class="sub-teks">' + e(t.mapel + ' · ' + t.sesi + ' sesi') + '</span></div></div>'; } },
            { k: 'disiplin', label: 'Tepat waktu', kelas: 'kanan', render: function (t) { return t.disiplin == null ? '-' : '<b>' + t.disiplin + '%</b>' + (t.rata_telat ? '<div class="sub-teks">rata telat ' + t.rata_telat + ' mnt</div>' : ''); } },
            { k: 'kehadiran_siswa', label: 'Hadir siswa', kelas: 'kanan', render: function (t) { return t.kehadiran_siswa == null ? '-' : t.kehadiran_siswa + '%'; } },
            { k: 'kenaikan_nilai', label: 'Δ nilai', kelas: 'kanan', render: function (t) { return t.kenaikan_nilai == null ? '-' : '<b style="color:' + (t.kenaikan_nilai >= 0 ? 'var(--ok)' : 'var(--bahaya)') + '">' + (t.kenaikan_nilai > 0 ? '+' : '') + t.kenaikan_nilai + '</b>'; } },
            { k: 'kategori', label: 'Kategori', render: function (t) { return K.pill(t.kategori, t.kategori === 'Top Rating' ? 'ok' : t.kategori === 'Perlu Evaluasi' ? 'warn' : t.kategori === 'Sangat Baik' ? 'info' : ''); } }] });
        if (admin) {
          K.tabel(ctx.el.querySelector('[data-paket]'), { data: paket, per: 10, cari: false, ekspor: { nama: 'Profit per kelas' }, filter: [{ k: 'jenjang', label: 'Jenjang', opsi: App.jenjangOpsi }],
            kolom: [{ k: 'nama_paket', label: 'Kelas', utama: true, render: function (p) { return '<span class="utama-teks">' + e(p.nama_paket) + '</span><div class="sub-teks">' + e(p.jenis + ' · ' + p.jenjang) + '</div>' + (p.sepi ? '<span class="pill warn" style="margin-top:4px">Sepi peminat</span>' : ''); } },
              { k: 'siswa', label: 'Siswa', render: function (p) { return '<div class="tumpuk" style="min-width:90px;gap:4px"><span>' + p.siswa + (p.kuota ? '/' + p.kuota : '') + '</span>' + (p.isi_persen != null ? K.bar(p.isi_persen, 'ungu') : '') + '</div>'; } },
              { k: 'pendapatan', label: 'Pendapatan', kelas: 'kanan', render: function (p) { return K.rp(p.pendapatan); } }, { k: 'biaya_tentor', label: 'Biaya tentor', kelas: 'kanan', render: function (p) { return K.rp(p.biaya_tentor); } },
              { k: 'margin', label: 'Margin', kelas: 'kanan', render: function (p) { return '<b style="color:' + (p.margin < 0 ? 'var(--bahaya)' : 'var(--ok)') + '">' + K.rp(p.margin) + '</b><div class="sub-teks">' + p.margin_persen + '%</div>'; } }] });
          var r = kas.riwayat, lab = r.map(function (x) { return x.label; }).concat([kas.label.slice(0, 3) + '*']);
          ctx.grafik(function () { K.grafik(ctx.el.querySelector('[data-gr]'), { label: lab, labelPanjang: r.map(function (x) { return K.periode(x.periode); }).concat(['Prediksi ' + kas.label]), seri: [{ nama: 'Pemasukan', data: r.map(function (x) { return x.masuk; }).concat([kas.prediksi_masuk]) }, { nama: 'Pengeluaran', data: r.map(function (x) { return x.keluar; }).concat([kas.prediksi_keluar]) }], fmt: K.rp, tinggi: 230, kiri: 46, area: true }); });
        }
        ctx.aksi({ segar: function (b) { UI.kerja(b, function () { return Data.api('ai.insight', { segar: true }); }).then(function () { Data.cache.bersih(); MR.Router.muatUlang(); }).catch(function () { }); } });
      });
    }
  });

  function halTanya(ctx) {
    var log = ctx.st.chat = ctx.st.chat || [];
    var gelembung = function (x) { return '<div class="gelembung ' + x.dari + '">' + e(x.teks) + (x.sumber ? '<div style="margin-top:8px;display:flex;gap:8px;align-items:center;flex-wrap:wrap">' + sumber(x.sumber) + '</div>' : '') + '</div>'; };
    ctx.el.innerHTML = App.kepala({ eyebrow: ['AI Analyst'], judul: 'Tanya AI', sub: 'Tanyakan apa saja tentang data bimbel. Jawaban hanya disusun dari data aplikasi.', aksi: log.length ? '<button class="btn" data-a="bersih">' + ik('trash') + 'Bersihkan</button>' : '' }) + App.tabHp(ctx, [['ringkasan', 'Ringkasan'], ['tanya', 'Tanya AI']]) +
      '<div class="panel pad" style="max-width:860px;margin:0 auto"><div class="chat" data-chat>' + (log.length ? log.map(gelembung).join('') : '<div class="gelembung ai">Halo! Saya AI Analyst BelajarKu. Contoh pertanyaan di bawah, atau ketik sendiri.</div>') + '</div>' +
      '<div class="baris wrap" style="margin:16px 0 12px">' + SARAN.map(function (s) { return '<button class="chip" data-saran>' + e(s) + '</button>'; }).join('') + '</div>' +
      '<form class="baris" data-form style="gap:8px"><input class="inp" name="q" placeholder="Tulis pertanyaan…" autocomplete="off" maxlength="300" style="flex:1"><button class="btn karamel" type="submit">' + ik('send') + 'Kirim</button></form></div>';
    var chat = ctx.el.querySelector('[data-chat]'), form = ctx.el.querySelector('[data-form]');
    var kirim = function (q) {
      q = String(q || '').trim(); if (!q) return;
      if (!log.length) chat.innerHTML = '';
      log.push({ dari: 'saya', teks: q }); chat.insertAdjacentHTML('beforeend', gelembung(log[log.length - 1]));
      chat.insertAdjacentHTML('beforeend', '<div class="gelembung ai" data-tunggu><span class="redup">Menganalisa data…</span></div>');
      var btn = form.querySelector('button'); form.q.value = '';
      MR.Gulir.ke(1e7);
      UI.kerja(btn, function () { return Data.api('ai.tanya', { pertanyaan: q }); }).then(function (r) {
        var t = chat.querySelector('[data-tunggu]'); if (t) t.remove();
        log.push({ dari: 'ai', teks: r.jawaban, sumber: r.sumber }); chat.insertAdjacentHTML('beforeend', gelembung(log[log.length - 1]));
        MR.Gulir.ke(1e7);
      }).catch(function () { var t = chat.querySelector('[data-tunggu]'); if (t) t.remove(); });
    };
    form.addEventListener('submit', function (ev) { ev.preventDefault(); kirim(form.q.value); });
    ctx.on('click', '[data-saran]', function (b) { kirim(b.textContent); });
    ctx.aksi({ bersih: function () { ctx.st.chat = []; MR.Router.tampilkan({ diam: true }); } });
  }
})(window, document);
