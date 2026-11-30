/* =====================================================================
 * BelajarKu — js/hal-notif.js
 * Modul notifikasi WA (Fonnte) + Email & CRM kontak:
 * Blast WA per batch 10/20/50 dengan jeda, deteksi nomor WA, antrean &
 * riwayat (ulangi yang gagal), konfigurasi saklar + matriks event +
 * template, CRM Nama·Email·WA (sinkron, tag, opt-out, timeline,
 * impor CSV, gabung duplikat, ekspor).
 * ===================================================================== */
(function (W, D) {
  'use strict';
  var e = MR.U.e, ik = K.ikon, UI = MR.UI;
  var TABS = [['blast', 'Blast WA'], ['antrean', 'Antrean & Riwayat'], ['konfigurasi', 'Konfigurasi'], ['crm', 'CRM Kontak']];
  var VAR = ['nama', 'siswa', 'bimbel', 'link'];
  MR.Router.daftar('pesan', {
    judul: 'WA & CRM', kerangka: 'tabel', peran: ['admin'], tabs: TABS,
    render: function (ctx) { return ({ blast: halBlast, antrean: halAntrean, konfigurasi: halKonfig, crm: halCrm }[ctx.q.tab || 'blast'] || halBlast)(ctx); }
  });
  function head(ctx, judul, sub, aksi) { return App.kepala({ eyebrow: ['Notifikasi', 'WhatsApp · Email · CRM'], judul: judul, sub: sub, aksi: aksi }) + App.tabHp(ctx, TABS); }
  function isiVar(teks, v) { return String(teks || '').replace(/\{(\w+)\}/g, function (m, k) { return v[k] != null && v[k] !== '' ? v[k] : m; }); }
  function waFormat(t) { return e(t).replace(/\*([^*\n]+)\*/g, '<b>$1</b>').replace(/_([^_\n]+)_/g, '<i>$1</i>'); }

  /* =================== BLAST =================== */
  function halBlast(ctx) {
    var st = ctx.st.bl = ctx.st.bl || { sumber: 'crm', ukuran: 20, jeda: '5', judul: '', pesan: 'Assalamu\'alaikum {nama},\n\n\n— {bimbel}', aud: null, hanyaWa: false };
    return Promise.all([Q('notif.config', {}, { segar: 60000 }), Q('wa.blastList', {}, { segar: 5000 })]).then(function (x) {
      if (ctx.basi()) return;
      var cfg = x[0], riwayat = x[1], set = App.setting();
      st.ukuran = st.ukuran || cfg.batchDefault; st.jeda = st.jeda || cfg.jeda;
      var berjalan = riwayat.filter(function (b) { return b.status === 'Berjalan' && b.sisa > 0; });
      ctx.el.innerHTML = head(ctx, 'Blast WhatsApp', 'Kirim pengumuman per batch agar nomor aman dari blokir. Nomor ganda, tidak valid, & opt-out otomatis dilewati.') +
        (!cfg.waAktif ? '<div class="catatan warn" style="margin-bottom:16px">' + ik('alert') + '<span>WhatsApp belum aktif. Isi token Fonnte & nyalakan saklar di tab <a href="#/pesan?tab=konfigurasi"><b>Konfigurasi</b></a>.</span></div>' : '') +
        (berjalan.length ? '<div class="catatan" style="margin-bottom:16px;align-items:center">' + ik('send') + '<span class="tumbuh">' + berjalan.length + ' blast masih berjalan: ' + e(berjalan.map(function (b) { return b.judul + ' (' + b.sisa + ' sisa)'; }).join(', ')) + '</span><button class="btn mini" data-lanjut="' + e(berjalan[0].id) + '">Lanjutkan</button></div>' : '') +
        '<div class="grid g-2-1"><div class="tumpukan"><div class="panel pad"><h3 style="margin-bottom:12px">1 · Penerima</h3><form class="form" data-f-aud>' +
        K.field({ k: 'sumber', label: 'Sumber', tipe: 'select', kosong: false, l: 'l2', opsi: [{ v: 'crm', l: 'CRM kontak' }, { v: 'paket', l: 'Wali per kelas' }, { v: 'jenjang', l: 'Wali per jenjang' }, { v: 'tunggakan', l: 'Wali penunggak SPP' }, { v: 'manual', l: 'Ketik manual' }] }, st.sumber) +
        '<div class="fld l2" data-k="segmen"' + (st.sumber === 'crm' ? '' : ' hidden') + '><label>Segmen</label><select class="inp" name="segmen"><option value="">Semua segmen</option>' + ['Wali Siswa', 'Tentor', 'Calon Siswa', 'Staf', 'Prospek'].map(function (s) { return '<option' + (st.segmen === s ? ' selected' : '') + '>' + s + '</option>'; }).join('') + '</select></div>' +
        '<div class="fld l2" data-k="statusWA"' + (st.sumber === 'crm' ? '' : ' hidden') + '><label>Status WA</label><select class="inp" name="statusWA"><option value="">Semua</option><option' + (st.statusWA === 'Terdaftar' ? ' selected' : '') + '>Terdaftar</option></select></div>' +
        '<div class="fld l4" data-k="id_paket"' + (st.sumber === 'paket' ? '' : ' hidden') + '><label>Kelas</label><select class="inp" name="id_paket">' + App.opsiPaket().map(function (o) { return '<option value="' + o.v + '"' + (st.id_paket === o.v ? ' selected' : '') + '>' + e(o.l) + '</option>'; }).join('') + '</select></div>' +
        '<div class="fld l4" data-k="jenjang"' + (st.sumber === 'jenjang' ? '' : ' hidden') + '><label>Jenjang</label><select class="inp" name="jenjang">' + ['SD', 'SMP', 'SMA'].map(function (j) { return '<option' + (st.jenjang === j ? ' selected' : '') + '>' + j + '</option>'; }).join('') + '</select></div>' +
        '<div class="fld" data-k="teks"' + (st.sumber === 'manual' ? '' : ' hidden') + '><label>Daftar nomor (satu per baris: 08xx|Nama)</label><textarea class="inp" name="teks" rows="4" placeholder="081234567890|Ibu Rina">' + e(st.teks || '') + '</textarea></div></form>' +
        '<div class="baris wrap" style="margin-top:12px"><button class="btn" data-a="muat">' + ik('users') + 'Muat penerima</button>' + (st.aud ? '<button class="btn" data-a="deteksi">' + ik('scan') + 'Deteksi nomor WA</button><label class="cek"><input type="checkbox" data-hanya-wa' + (st.hanyaWa ? ' checked' : '') + '>Hanya yang terdaftar WA</label>' : '') + '</div><div data-aud style="margin-top:12px"></div></div>' +
        '<div class="panel pad"><h3 style="margin-bottom:12px">2 · Pesan</h3><form class="form" data-f-pesan>' + K.field({ k: 'judul', label: 'Judul blast (internal)', wajib: true, ph: 'mis. Info libur Natal', l: 'l6' }, st.judul) +
        '<div class="fld" data-k="pesan"><label>Isi pesan <span style="color:var(--bahaya)">*</span></label><div class="baris wrap rapat" style="margin-bottom:6px">' + VAR.map(function (v) { return '<button type="button" class="chip" data-var="' + v + '">{' + v + '}</button>'; }).join('') + '<span class="redup" style="font-size:11.5px">*tebal* _miring_</span></div><textarea class="inp" name="pesan" rows="7" maxlength="3000">' + e(st.pesan) + '</textarea><span class="galat"></span></div></form></div>' +
        '<div class="panel pad"><h3 style="margin-bottom:12px">3 · Kirim per batch</h3><div class="baris wrap" style="gap:16px"><div class="tumpuk" style="gap:6px"><span class="lbl">Ukuran batch</span><div class="seg" data-ukuran>' + [10, 20, 50].map(function (n) { return '<button type="button" data-v="' + n + '" class="' + (Number(st.ukuran) === n ? 'aktif' : '') + '">' + n + '</button>'; }).join('') + '</div></div>' +
        '<label class="tumpuk" style="gap:6px"><span class="lbl">Jeda antar pesan (detik)</span><input class="inp" data-jeda value="' + e(st.jeda) + '" style="width:120px" placeholder="5 atau 3-8"></label></div>' +
        '<div class="catatan" style="margin-top:12px">' + ik('shield') + '<span>Batch 10–20 dengan jeda acak 3–8 detik paling aman untuk nomor baru. Tiap batch diproses oleh server; Anda bisa menghentikan kapan saja.</span></div>' +
        '<button class="btn karamel penuh" style="margin-top:14px" data-a="kirim"' + (cfg.waAktif ? '' : ' disabled') + '>' + ik('send') + 'Buat blast & mulai kirim</button></div></div>' +
        '<div class="tumpukan"><div class="panel pad" style="position:sticky;top:0"><h3 style="margin-bottom:10px">Pratinjau</h3><div class="wa-preview" data-pratinjau></div><p class="redup" style="font-size:11.5px;margin-top:8px" data-pratinjau-ket></p></div>' +
        '<div class="panel pad"><h3 style="margin-bottom:10px">Riwayat blast</h3>' + (riwayat.length ? riwayat.slice(0, 8).map(function (b) { return '<div class="daftar-item"><div class="tumpuk tumbuh"><b class="potong">' + e(b.judul) + '</b><span class="redup" style="font-size:12px">' + e(K.relatif(b.tanggal)) + ' · ' + b.terkirim + '/' + b.total + ' terkirim' + (b.gagal ? ' · ' + b.gagal + ' gagal' : '') + '</span>' + K.bar(b.persen, 'ungu') + '</div>' + K.status(b.status) + (b.status === 'Berjalan' && b.sisa ? '<button class="btn mini" data-lanjut="' + e(b.id) + '">' + ik('play', 'kecil') + '</button>' : '') + '</div>'; }).join('') : '<p class="redup">Belum ada blast.</p>') + '</div></div></div>';
      var fAud = ctx.el.querySelector('[data-f-aud]'), fPesan = ctx.el.querySelector('[data-f-pesan]'), ta = fPesan.querySelector('[name=pesan]');
      var penerimaAktif = function () { if (!st.aud) return []; return st.aud.rows.filter(function (r) { return r.valid && !r.ganda && !r.optOut && (!st.hanyaWa || r.statusWA === 'Terdaftar'); }); };
      var pratinjau = function () {
        var p = penerimaAktif()[0] || { nama: 'Ibu Rina', vars: { siswa: 'Alya' } };
        ctx.el.querySelector('[data-pratinjau]').innerHTML = waFormat(isiVar(ta.value, Object.assign({ bimbel: set.NAMA_BIMBEL || 'BelajarKu', link: cfg.appUrl || K.urlApp() }, p.vars || {}, { nama: p.nama || 'Bapak/Ibu' })));
        ctx.el.querySelector('[data-pratinjau-ket]').textContent = st.aud ? 'Contoh untuk ' + (p.nama || p.hp) + '. ' + penerimaAktif().length + ' penerima akan dikirimi, ' + Math.ceil(penerimaAktif().length / st.ukuran) + ' batch.' : 'Muat penerima untuk melihat jumlah batch.';
      };
      var tampilAud = function () {
        if (!st.aud) return; var r = st.aud.ringkas;
        ctx.el.querySelector('[data-aud]').innerHTML = '<div class="baris wrap rapat">' + K.pill(r.total + ' total') + K.pill(r.valid + ' valid', 'ok') + (r.ganda ? K.pill(r.ganda + ' ganda', 'warn') : '') + (r.tidakValid ? K.pill(r.tidakValid + ' tidak valid', 'bahaya') : '') + (r.optOut ? K.pill(r.optOut + ' opt-out') : '') + K.pill(r.terdaftarWA + ' terdaftar WA', 'info') + (r.tidakTerdaftarWA ? K.pill(r.tidakTerdaftarWA + ' bukan WA', 'bahaya') : '') + '</div>' +
          '<div style="max-height:180px;overflow:auto;margin-top:10px">' + st.aud.rows.slice(0, 80).map(function (p) { return '<div class="info-baris" style="padding:5px 0"><span>' + e(p.nama || '-') + (p.vars && p.vars.siswa ? ' <small class="redup">(' + e(p.vars.siswa) + ')</small>' : '') + '</span><span class="sub-teks">' + e(p.hp) + ' ' + (!p.valid ? '⚠️' : p.ganda ? '↺' : p.optOut ? '⛔' : p.statusWA === 'Terdaftar' ? '✅' : p.statusWA === 'Tidak Terdaftar' ? '❌' : '') + '</span></div>'; }).join('') + '</div>';
        pratinjau();
      };
      tampilAud(); pratinjau();
      fAud.addEventListener('change', function (ev) { if (ev.target.name === 'sumber') { st.sumber = ev.target.value; ['segmen', 'statusWA', 'id_paket', 'jenjang', 'teks'].forEach(function (k) { var f = fAud.querySelector('[data-k=' + k + ']'); if (f) f.hidden = !({ segmen: st.sumber === 'crm', statusWA: st.sumber === 'crm', id_paket: st.sumber === 'paket', jenjang: st.sumber === 'jenjang', teks: st.sumber === 'manual' })[k]; }); } st.aud = null; ctx.el.querySelector('[data-aud]').innerHTML = ''; pratinjau(); });
      ta.addEventListener('input', MR.U.debounce(function () { st.pesan = ta.value; pratinjau(); }, 120));
      fPesan.querySelector('[name=judul]').addEventListener('input', function () { st.judul = this.value; });
      ctx.on('click', '[data-var]', function (b) { var s = ta.selectionStart || ta.value.length; ta.value = ta.value.slice(0, s) + '{' + b.dataset.var + '}' + ta.value.slice(ta.selectionEnd || s); ta.focus(); st.pesan = ta.value; pratinjau(); });
      ctx.on('click', '[data-ukuran] button', function (b) { st.ukuran = Number(b.dataset.v); MR.qsa('[data-ukuran] button', ctx.el).forEach(function (x) { x.classList.toggle('aktif', x === b); }); pratinjau(); });
      ctx.on('change', '[data-hanya-wa]', function (c) { st.hanyaWa = c.checked; pratinjau(); });
      ctx.on('input', '[data-jeda]', function (i) { st.jeda = i.value.trim(); });
      ctx.on('click', '[data-lanjut]', function (b) { prosesBlast(b.dataset.lanjut); });
      ctx.aksi({
        muat: function (b) { var f = K.bacaForm(fAud); Object.assign(st, f); UI.kerja(b, function () { return Data.api('wa.audience', f); }).then(function (a) { st.aud = a; MR.Router.tampilkan({ diam: true }); }).catch(function () { }); },
        deteksi: function (b) {
          var nomor = st.aud.rows.filter(function (r) { return r.valid && !r.ganda && !r.statusWA; }).slice(0, 50).map(function (r) { return r.hp; });
          if (!nomor.length) return UI.toast('Semua nomor sudah dicek.', 'info');
          UI.kerja(b, function () { return Data.api('wa.validate', { nomor: nomor }); }).then(function (h) { st.aud.rows.forEach(function (r) { if (h.hasil[r.hp]) r.statusWA = h.hasil[r.hp]; }); st.aud.ringkas.terdaftarWA = st.aud.rows.filter(function (r) { return r.statusWA === 'Terdaftar'; }).length; st.aud.ringkas.tidakTerdaftarWA = st.aud.rows.filter(function (r) { return r.statusWA === 'Tidak Terdaftar'; }).length; UI.toast(h.jumlah + ' nomor dicek' + (nomor.length === 50 ? ' (maks 50 per klik).' : '.'), 'ok'); tampilAud(); }).catch(function () { });
        },
        kirim: function (b) {
          var p = K.bacaForm(fPesan), fe = {}; if (!p.judul) fe.judul = 'Wajib diisi.'; if (!p.pesan.trim()) fe.pesan = 'Wajib diisi.';
          if (Object.keys(fe).length) return UI.tandaiGalat(fPesan, fe);
          var list = penerimaAktif(); if (!list.length) return UI.toast('Muat penerima terlebih dahulu.', 'warn');
          UI.konfirmasi({ judul: 'Kirim ke ' + list.length + ' penerima?', pesan: Math.ceil(list.length / st.ukuran) + ' batch × ' + st.ukuran + ' pesan, jeda ' + st.jeda + ' detik. Blast tidak bisa ditarik setelah terkirim.', ok: 'Mulai kirim' }).then(function (y) {
            if (!y) return;
            UI.kerja(b, function () { return T('wa.blastCreate', { judul: p.judul, pesan: p.pesan, ukuranBatch: st.ukuran, jeda: st.jeda, sasaran: st.sumber, penerima: list.map(function (r) { return { hp: r.hp, nama: r.nama, vars: r.vars }; }) }, { segarkanBoot: false }); }).then(function (r) { UI.toast(r.message, 'ok'); st.aud = null; st.judul = ''; prosesBlast(r.data.blastId); }).catch(function () { });
          });
        }
      });
    });
  }
  function prosesBlast(id) {
    var berhenti = false;
    var m = UI.modal({ judul: 'Mengirim blast', sub: 'Biarkan jendela ini terbuka. Antrean juga diproses otomatis oleh server tiap menit.', sempit: true, tanpaTutupLuar: true,
      isi: '<div class="tumpuk" style="gap:10px"><div class="baris antara"><b data-angka>0 / 0</b><span class="redup" data-ket>Memproses batch…</span></div>' + K.bar(0, 'ungu').replace('class="bar', 'data-bar class="bar') + '<div class="baris wrap rapat" data-pill></div></div>',
      kaki: '<button class="btn bahaya" data-stop>' + ik('x') + 'Hentikan blast</button><button class="btn" data-tutup>Tutup (lanjut di latar)</button>', saatTutup: function () { berhenti = true; MR.Router.muatUlang(); } });
    var tampil = function (r) {
      var sel = r.terkirim + r.gagal, p = r.total ? sel / r.total : 0;
      m.el.querySelector('[data-angka]').textContent = sel + ' / ' + r.total; m.el.querySelector('[data-bar] i').style.transform = 'scaleX(' + p + ')';
      m.el.querySelector('[data-pill]').innerHTML = K.pill(r.terkirim + ' terkirim', 'ok') + (r.gagal ? K.pill(r.gagal + ' gagal', 'bahaya') : '') + K.pill(r.sisa + ' sisa');
      m.el.querySelector('[data-ket]').textContent = r.status === 'Berjalan' && r.sisa ? 'Memproses batch berikutnya…' : r.status;
    };
    var jalan = function () {
      if (berhenti) return;
      Data.api('wa.blastProcess', { blastId: id }, { diam: true }).then(function (r) { tampil(r); if (r.status === 'Berjalan' && r.sisa > 0 && !berhenti) setTimeout(jalan, 1500); else if (!berhenti) { UI.toast('Blast selesai: ' + r.terkirim + ' terkirim' + (r.gagal ? ', ' + r.gagal + ' gagal.' : '.'), r.gagal ? 'warn' : 'ok'); m.el.querySelector('[data-stop]').hidden = true; } }, function (er) { UI.galat(er); if (!berhenti) setTimeout(jalan, 5000); });
    };
    m.el.querySelector('[data-stop]').onclick = function () { var b = this; UI.kerja(b, function () { return T('wa.blastStop', { blastId: id }, { segarkanBoot: false }); }).then(function (r) { UI.toast(r.message, 'ok'); m.tutup(); }).catch(function () { }); };
    jalan();
  }

  /* =================== ANTREAN & RIWAYAT =================== */
  function halAntrean(ctx) {
    var st = ctx.st.aq = ctx.st.aq || { status: '', kanal: '' };
    return Q('notif.queue', st, { segar: 5000 }).then(function (d) {
      if (ctx.basi()) return;
      var r = d.ringkas;
      ctx.el.innerHTML = head(ctx, 'Antrean & riwayat pesan', 'Semua notifikasi otomatis & blast melewati antrean ini, diproses tiap menit oleh trigger server.', '<button class="btn" data-a="proses">' + ik('send') + 'Proses sekarang</button>' + (r.Gagal ? '<button class="btn karamel" data-a="ulang">' + ik('refresh') + 'Ulangi ' + r.Gagal + ' gagal</button>' : '')) +
        '<div class="grid g4 kpi-baris" style="margin-bottom:16px">' + [['Antri', 'lav'], ['Terkirim', 'mint'], ['Gagal', 'krem'], ['Batal', 'sage']].map(function (x) { return '<button type="button" class="kartu-pastel ' + x[1] + ' kpi klik" data-st="' + (st.status === x[0] ? '' : x[0]) + '" style="text-align:left;border:' + (st.status === x[0] ? '2px solid #2B2230' : '0') + '"><span class="label-caps">' + x[0] + '</span><div class="nilai">' + K.angka(r[x[0]] || 0) + '</div></button>'; }).join('') + '</div>' +
        '<div class="panel pad"><div class="baris wrap" style="margin-bottom:12px"><div class="seg kecil">' + [['', 'Semua kanal'], ['WA', 'WhatsApp'], ['EMAIL', 'Email']].map(function (k) { return '<button type="button" data-kanal="' + k[0] + '" class="' + (st.kanal === k[0] ? 'aktif' : '') + '">' + k[1] + '</button>'; }).join('') + '</div></div><div data-tabel></div></div>';
      K.tabel(ctx.el.querySelector('[data-tabel]'), { data: d.rows, per: 20, ekspor: { nama: 'Antrean notifikasi' },
        kolom: [{ k: 'dibuat_pada', label: 'Waktu', render: function (x) { return '<span class="sub-teks">' + e(K.tglJam(x.dikirim_pada || x.dibuat_pada)) + '</span>'; } }, { k: 'nama', label: 'Penerima', utama: true, render: function (x) { return '<span class="utama-teks">' + e(x.nama || '-') + '</span><div class="sub-teks">' + K.pill(x.kanal, x.kanal === 'WA' ? 'ok' : 'info') + ' ' + e(x.tujuan) + '</div>'; } },
          { k: 'event', label: 'Event', render: function (x) { return '<b style="font-size:12px">' + e(x.event) + '</b><div class="sub-teks">' + e(x.pesan) + '</div>'; } }, { k: 'status', label: 'Status', render: function (x) { return K.status(x.status) + (x.status === 'Gagal' && x.respon ? '<div class="sub-teks" style="color:var(--bahaya)">' + e(String(x.respon).slice(0, 80)) + '</div>' : '') + (x.percobaan > 1 ? '<div class="sub-teks">' + x.percobaan + '× coba</div>' : ''); } }] });
      ctx.on('click', '[data-st]', function (b) { st.status = b.dataset.st; MR.Router.tampilkan({ diam: true, bingkai: true }); });
      ctx.on('click', '[data-kanal]', function (b) { st.kanal = b.dataset.kanal; MR.Router.tampilkan({ diam: true, bingkai: true }); });
      ctx.aksi({
        proses: function (b) { UI.kerja(b, function () { return Data.api('notif.proses', {}, { penuh: true }); }).then(function (x) { UI.toast(x.message, 'ok'); Data.cache.bersih(); MR.Router.muatUlang(); }).catch(function () { }); },
        ulang: function (b) { UI.kerja(b, function () { return T('notif.retry', {}, { segarkanBoot: false }); }).then(function (x) { UI.toast(x.message, 'ok'); MR.Router.muatUlang(); }).catch(function () { }); }
      });
    });
  }

  /* =================== KONFIGURASI =================== */
  function halKonfig(ctx) {
    return Q('notif.config', {}, { segar: 0 }).then(function (c) {
      if (ctx.basi()) return;
      var mat = c.matriks, kode = Object.keys(mat);
      ctx.el.innerHTML = head(ctx, 'Konfigurasi notifikasi', 'Token disimpan di Script Properties (tersamar). Saklar utama mematikan semua kiriman kanal tersebut.', '<button class="btn putih" data-a="simpan">' + ik('check') + 'Simpan</button>') +
        (!c.trigger ? '<div class="catatan warn" style="margin-bottom:16px">' + ik('alert') + '<span>Trigger antrean belum terpasang — akan dipasang otomatis saat Anda menyimpan.</span></div>' : '') +
        '<div class="grid g2"><div class="panel pad"><div class="panel-kepala"><div class="duo"><span class="ikon-bulat ok">' + ik('wa') + '</span><div><h3>WhatsApp (Fonnte)</h3><p>' + (c.tokenAda ? 'Token: <span class="mono">' + e(c.token) + '</span>' : 'Token belum diisi') + '</p></div></div></div><form class="form" data-f-wa>' +
        K.field({ k: 'waAktif', label: 'Kirim notifikasi WhatsApp', tipe: 'saklar', nilai: c.waAktif ? 'YA' : 'TIDAK' }) + K.field({ k: 'token', label: c.tokenAda ? 'Ganti token (kosongkan = tetap)' : 'Token perangkat Fonnte', tipe: 'password', ph: c.tokenAda ? c.token : 'token dari md.fonnte.com' }) +
        '<div class="fld l3"><label>Batch default</label><select class="inp" name="batchDefault">' + [10, 20, 50].map(function (n) { return '<option' + (n === c.batchDefault ? ' selected' : '') + '>' + n + '</option>'; }).join('') + '</select></div>' + K.field({ k: 'jeda', label: 'Jeda (detik, mis. 3-8)', l: 'l3' }, c.jeda) +
        K.field({ k: 'deteksiOtomatis', label: 'Deteksi nomor WA otomatis (maks 50 nomor / 10 menit)', tipe: 'saklar', nilai: c.deteksiOtomatis ? 'YA' : 'TIDAK' }) + K.field({ k: 'waAdmin', label: 'WA admin (penerima notifikasi bukti bayar & pendaftar)', tipe: 'tel' }, c.waAdmin) + '</form>' +
        '<div class="baris wrap" style="margin-top:12px"><button class="btn kecil" data-a="perangkat"' + (c.tokenAda ? '' : ' disabled') + '>' + ik('smartphone', 'kecil') + 'Cek perangkat</button><button class="btn kecil" data-a="tes-wa"' + (c.tokenAda ? '' : ' disabled') + '>' + ik('send', 'kecil') + 'Kirim tes WA</button>' + (c.tokenAda ? '<button class="btn kecil bahaya" data-a="hapus-token">Hapus token</button>' : '') + '</div><div data-info-wa style="margin-top:10px"></div></div>' +
        '<div class="panel pad"><div class="panel-kepala"><div class="duo"><span class="ikon-bulat info">' + ik('mail') + '</span><div><h3>Email (MailApp)</h3><p>Sisa kuota hari ini: <b>' + (c.kuotaEmail == null ? '-' : c.kuotaEmail) + '</b></p></div></div></div><form class="form" data-f-em>' +
        K.field({ k: 'emailAktif', label: 'Kirim notifikasi email', tipe: 'saklar', nilai: c.emailAktif ? 'YA' : 'TIDAK' }) + K.field({ k: 'namaPengirim', label: 'Nama pengirim', l: 'l3' }, c.namaPengirim) + K.field({ k: 'emailAdmin', label: 'Email admin', tipe: 'email', l: 'l3' }, c.emailAdmin) +
        K.field({ k: 'appUrl', label: 'Alamat aplikasi (untuk {link} & QR kuitansi)', ph: 'https://username.github.io/belajarku', bantu: 'Terisi otomatis saat admin login.' }, c.appUrl) + '</form><div class="baris wrap" style="margin-top:12px"><button class="btn kecil" data-a="tes-em">' + ik('send', 'kecil') + 'Kirim tes email</button></div></div></div>' +
        '<div class="panel pad" style="margin-top:16px"><div class="panel-kepala"><div><h3>Matriks event</h3><p>Pilih kanal per peristiwa & sunting template. Variabel ditulis {seperti_ini}.</p></div></div><div class="tabel-wadah"><table class="tabel responsif matriks"><thead><tr><th>Peristiwa</th><th class="tengah">WA</th><th class="tengah">Email</th><th>Template</th></tr></thead><tbody>' +
        kode.map(function (k) { var x = mat[k]; return '<tr><td class="utama-m" data-l="Peristiwa"><b>' + e(x.label) + '</b><div class="sub-teks mono">' + e(k) + '</div></td><td class="tengah" data-l="WA"><label class="saklar"><input type="checkbox" data-mx="' + k + '" data-kanal="wa"' + (x.wa ? ' checked' : '') + '><i></i></label></td><td class="tengah" data-l="Email"><label class="saklar"><input type="checkbox" data-mx="' + k + '" data-kanal="email"' + (x.email ? ' checked' : '') + '><i></i></label></td><td data-l="Template"><button class="btn mini" data-tpl="' + k + '">' + ik('edit', 'kecil') + 'Sunting' + (x.pesan !== x.pesanDefault || x.subjek !== x.subjekDefault ? ' •' : '') + '</button></td></tr>'; }).join('') + '</tbody></table></div></div>';
      ctx.on('click', '[data-tpl]', function (b) {
        var x = mat[b.dataset.tpl], vars = (x.pesanDefault.match(/\{\w+\}/g) || []).filter(function (v, i, a) { return a.indexOf(v) === i; });
        var m = UI.modal({ judul: x.label, sub: 'Variabel: ' + e(vars.join(' ')), lebar: true, isi: K.form([{ k: 'subjek', label: 'Subjek email', nilai: x.subjek }, { k: 'pesan', label: 'Isi pesan (WA & email)', tipe: 'textarea', baris: 8, nilai: x.pesan }]) + '<h3 style="margin:14px 0 8px">Pratinjau WA</h3><div class="wa-preview" data-pv></div>',
          kaki: '<button class="btn" data-reset style="margin-right:auto">Kembalikan bawaan</button><button class="btn" data-tutup>Batal</button><button class="btn putih" data-ok>Terapkan</button>' });
        var f = m.el.querySelector('form'), pv = function () { m.el.querySelector('[data-pv]').innerHTML = waFormat(f.pesan.value); };
        f.pesan.addEventListener('input', pv); pv();
        m.el.querySelector('[data-reset]').onclick = function () { f.subjek.value = x.subjekDefault; f.pesan.value = x.pesanDefault; pv(); };
        m.el.querySelector('[data-ok]').onclick = function () { x.subjek = f.subjek.value; x.pesan = f.pesan.value; m.tutup(); UI.toast('Template diterapkan. Klik Simpan untuk menyimpan.', 'info'); };
      });
      ctx.on('change', '[data-mx]', function (i) { mat[i.dataset.mx][i.dataset.kanal] = i.checked; });
      var kumpul = function () {
        var a = K.bacaForm(ctx.el.querySelector('[data-f-wa]')), b = K.bacaForm(ctx.el.querySelector('[data-f-em]'));
        var mx = {}; kode.forEach(function (k) { mx[k] = { wa: mat[k].wa, email: mat[k].email, subjek: mat[k].subjek, pesan: mat[k].pesan }; });
        return { waAktif: a.waAktif === 'YA', token: a.token, batchDefault: Number(a.batchDefault), jeda: a.jeda, deteksiOtomatis: a.deteksiOtomatis === 'YA', waAdmin: a.waAdmin, emailAktif: b.emailAktif === 'YA', namaPengirim: b.namaPengirim, emailAdmin: b.emailAdmin, appUrl: b.appUrl, matriks: mx };
      };
      ctx.aksi({
        simpan: function (b) { UI.kerja(b, function () { return T('notif.configSave', kumpul(), { segarkanBoot: false }); }, { form: ctx.el }).then(function () { UI.toast('Konfigurasi notifikasi tersimpan.', 'ok'); MR.Router.muatUlang(); }).catch(function () { }); },
        'hapus-token': function () { UI.konfirmasi({ judul: 'Hapus token Fonnte?', pesan: 'Kiriman WhatsApp berhenti sampai token diisi lagi.', ok: 'Hapus', bahaya: true }).then(function (y) { if (y) T('notif.configSave', { token: '__HAPUS__', waAktif: false }, { segarkanBoot: false }).then(function () { MR.Router.muatUlang(); }, UI.galat); }); },
        perangkat: function (b) { UI.kerja(b, function () { return Data.api('wa.device', {}); }).then(function (r) { ctx.el.querySelector('[data-info-wa]').innerHTML = '<div class="catatan ' + (r.device_status === 'connect' ? 'ok' : 'warn') + '">' + ik('smartphone') + '<span>Perangkat <b>' + e(r.device || '-') + '</b> · status <b>' + e(r.device_status || '-') + '</b>' + (r.quota ? ' · kuota ' + e(r.quota) : '') + (r.package ? ' · paket ' + e(r.package) : '') + '</span></div>'; }).catch(function () { }); },
        'tes-wa': function () { K.modalForm({ judul: 'Kirim tes WhatsApp', sempit: true, tombol: 'Kirim', fields: [{ k: 'nomor', label: 'Nomor tujuan', tipe: 'tel', wajib: true, nilai: c.waAdmin }], simpan: function (x) { return Data.api('wa.test', x, { penuh: true }).then(function (r) { UI.toast(r.message, 'ok'); }); } }); },
        'tes-em': function () { K.modalForm({ judul: 'Kirim tes email', sempit: true, tombol: 'Kirim', fields: [{ k: 'email', label: 'Email tujuan', tipe: 'email', wajib: true, nilai: c.emailAdmin }], simpan: function (x) { return Data.api('email.test', x, { penuh: true }).then(function (r) { UI.toast(r.message, 'ok'); }); } }); }
      });
    });
  }

  /* =================== CRM =================== */
  function halCrm(ctx) {
    var st = ctx.st.crm = ctx.st.crm || { halaman: 1, per: 50, cari: '', segmen: '', statusWA: '', tag: '', optOut: '', duplikat: '', masalah: '', pilih: {} };
    var q = { halaman: st.halaman, per: st.per, cari: st.cari, segmen: st.segmen, statusWA: st.statusWA, tag: st.tag, optOut: st.optOut, duplikat: st.duplikat ? 1 : '', masalah: st.masalah ? 1 : '' };
    return Promise.all([Q('crm.stats', {}, { segar: 30000 }), Q('crm.list', q, { segar: 15000 })]).then(function (x) {
      if (ctx.basi()) return;
      var s = x[0], d = x[1], maksHal = Math.max(1, Math.ceil(d.total / d.per));
      var kpi = [['Total kontak', s.total, 'lav', ''], ['WA terdaftar', s.wa_terdaftar, 'mint', 'Terdaftar'], ['Belum dicek', s.belum_cek, 'krem', 'belum'], ['Duplikat', s.duplikat, 'sage', 'dup'], ['Opt-out', s.opt_out, 'lav', 'opt'], ['Tak terjangkau', s.tak_terjangkau, 'krem', 'masalah']];
      ctx.el.innerHTML = head(ctx, 'CRM kontak', 'Wali, tentor, calon siswa & staf dalam satu daftar Nama · Email · WhatsApp. Sinkron otomatis tiap 30 menit.' + (d.sync ? ' Terakhir ' + K.relatif(new Date(d.sync).toISOString()) + '.' : ''),
        '<button class="btn" data-a="sync">' + ik('refresh') + 'Sinkronkan</button><button class="btn" data-a="impor">' + ik('upload') + 'Impor CSV</button><button class="btn" data-a="ekspor">' + ik('download') + 'Ekspor</button>') +
        '<div class="grid g3 kpi-baris" style="margin-bottom:16px;grid-template-columns:repeat(auto-fit,minmax(150px,1fr))">' + kpi.map(function (k) { return '<button type="button" class="kartu-pastel ' + k[2] + ' kpi klik" data-kpi="' + k[3] + '" style="text-align:left;border:0"><span class="label-caps">' + k[0] + '</span><div class="nilai">' + K.angka(k[1]) + '</div></button>'; }).join('') + '</div>' +
        '<div class="panel pad"><div class="tabel-alat"><div class="cari">' + ik('search') + '<input class="inp" data-cari placeholder="Cari nama, email, WA, tag…" value="' + e(st.cari) + '"></div>' +
        '<select class="inp" data-fc="segmen"><option value="">Segmen: Semua</option>' + Object.keys(d.facet.segmen).map(function (k) { return '<option value="' + e(k) + '"' + (st.segmen === k ? ' selected' : '') + '>' + e(k) + ' (' + d.facet.segmen[k] + ')</option>'; }).join('') + '</select>' +
        '<select class="inp" data-fc="statusWA"><option value="">Status WA: Semua</option>' + [['Terdaftar', 'Terdaftar'], ['Tidak Terdaftar', 'Tidak terdaftar'], ['belum', 'Belum dicek']].map(function (k) { return '<option value="' + k[0] + '"' + (st.statusWA === k[0] ? ' selected' : '') + '>' + k[1] + ' (' + (d.facet.statusWA[k[0]] || 0) + ')</option>'; }).join('') + '</select>' +
        (d.tags.length ? '<select class="inp" data-fc="tag"><option value="">Tag: Semua</option>' + d.tags.map(function (t) { return '<option' + (st.tag === t ? ' selected' : '') + '>' + e(t) + '</option>'; }).join('') + '</select>' : '') +
        '<label class="cek"><input type="checkbox" data-fb="duplikat"' + (st.duplikat ? ' checked' : '') + '>Duplikat</label><label class="cek"><input type="checkbox" data-fb="masalah"' + (st.masalah ? ' checked' : '') + '>Kontak bermasalah</label>' + (st.optOut ? '<button class="chip aktif" data-a="hapus-opt">Opt-out ✕</button>' : '') + '</div>' +
        '<div class="catatan" data-bulk hidden style="margin-bottom:10px;align-items:center"><b data-n></b><div class="baris wrap" style="margin-left:auto"><button class="btn mini" data-bulk-a="tag">' + ik('tag', 'kecil') + 'Tambah tag</button><button class="btn mini" data-bulk-a="untag">Hapus tag</button><button class="btn mini" data-bulk-a="deteksiWA">' + ik('scan', 'kecil') + 'Deteksi WA</button><button class="btn mini" data-bulk-a="optout">Opt-out</button><button class="btn mini" data-bulk-a="optin">Opt-in</button><button class="btn mini" data-bulk-a="merge">' + ik('layers', 'kecil') + 'Gabungkan</button></div></div>' +
        '<div class="tabel-wadah"><table class="tabel responsif"><thead><tr><th style="width:36px"><input type="checkbox" data-semua aria-label="Pilih semua"></th><th>Kontak</th><th>WhatsApp</th><th>Email</th><th>Segmen & tag</th><th class="kanan">Pesan</th></tr></thead><tbody>' +
        (d.rows.length ? d.rows.map(function (k) { return '<tr class="klik" data-id="' + e(k.id) + '"><td data-l=""><input type="checkbox" data-pk="' + e(k.id) + '"' + (st.pilih[k.id] ? ' checked' : '') + ' aria-label="Pilih"></td><td class="utama-m" data-l="Kontak"><div class="duo">' + K.avatar(k.nama, 'kecil') + '<div class="tumpuk"><span class="utama-teks">' + e(k.nama) + (k.duplikat ? ' <span class="pill warn">duplikat</span>' : '') + (k.opt_out === 'YA' ? ' <span class="pill">opt-out</span>' : '') + '</span><span class="sub-teks">' + e(k.info && k.info.nama ? 'Wali ' + k.info.nama : k.sumber) + '</span></div></div></td>' +
          '<td data-l="WhatsApp">' + (k.no_wa ? '<span class="mono">' + e(k.no_wa) + '</span> ' + (k.status_wa === 'Terdaftar' ? '✅' : k.status_wa === 'Tidak Terdaftar' ? '❌' : '<span class="sub-teks">belum dicek</span>') : '<span class="sub-teks">-</span>') + '</td><td data-l="Email">' + (k.email ? e(k.email) + (k.email_valid === 'TIDAK' ? ' ⚠️' : '') : '<span class="sub-teks">-</span>') + '</td>' +
          '<td data-l="Segmen">' + K.pill(k.segmen) + ' ' + String(k.tag || '').split(',').filter(String).map(function (t) { return '<span class="pill karamel">' + e(t) + '</span>'; }).join(' ') + '</td><td class="kanan" data-l="Pesan">' + k.jumlah_pesan + (k.terakhir_dihubungi ? '<div class="sub-teks">' + e(K.relatif(k.terakhir_dihubungi)) + '</div>' : '') + '</td></tr>'; }).join('') : '<tr><td colspan="6" class="utama-m">' + UI.kosong(d.total ? 'Tidak ada yang cocok' : 'CRM masih kosong', d.total ? 'Ubah filter pencarian.' : 'Klik Sinkronkan untuk menarik kontak dari data siswa, tentor, & pendaftar.', '', 'users') + '</td></tr>') + '</tbody></table></div>' +
        '<div class="halaman"><span>' + K.angka(d.total) + ' kontak · halaman ' + d.halaman + '/' + maksHal + '</span><div class="baris rapat"><button class="btn mini" data-hal="-1"' + (d.halaman <= 1 ? ' disabled' : '') + '>' + ik('chevron-left', 'kecil') + '</button><button class="btn mini" data-hal="1"' + (d.halaman >= maksHal ? ' disabled' : '') + '>' + ik('chevron-right', 'kecil') + '</button></div></div></div>';
      var pilihan = function () { return Object.keys(st.pilih).filter(function (k) { return st.pilih[k]; }); };
      var bar = function () { var n = pilihan().length, b = ctx.el.querySelector('[data-bulk]'); b.hidden = !n; b.querySelector('[data-n]').textContent = n + ' kontak dipilih'; };
      bar();
      var ulang = function () { MR.Router.tampilkan({ diam: true, bingkai: true }); };
      ctx.on('input', '[data-cari]', MR.U.debounce(function (i) { st.cari = i.value.trim(); st.halaman = 1; ulang(); }, 350));
      ctx.on('change', '[data-fc]', function (s2) { st[s2.dataset.fc] = s2.value; st.halaman = 1; ulang(); });
      ctx.on('change', '[data-fb]', function (c) { st[c.dataset.fb] = c.checked; st.halaman = 1; ulang(); });
      ctx.on('click', '[data-kpi]', function (b) { var k = b.dataset.kpi; st.statusWA = k === 'Terdaftar' || k === 'belum' ? k : ''; st.duplikat = k === 'dup'; st.optOut = k === 'opt' ? 'YA' : ''; st.masalah = k === 'masalah'; st.halaman = 1; ulang(); });
      ctx.on('click', '[data-hal]', function (b) { st.halaman = Math.min(maksHal, Math.max(1, st.halaman + Number(b.dataset.hal))); ulang(); });
      ctx.on('change', '[data-pk]', function (c) { st.pilih[c.dataset.pk] = c.checked; bar(); });
      ctx.on('change', '[data-semua]', function (c) { d.rows.forEach(function (k) { st.pilih[k.id] = c.checked; }); MR.qsa('[data-pk]', ctx.el).forEach(function (i) { i.checked = c.checked; }); bar(); });
      ctx.on('click', 'tr.klik', function (tr, ev) { if (ev.target.closest('input,a,button')) return; detailKontak(tr.dataset.id); });
      ctx.on('click', '[data-bulk-a]', function (b) {
        var ids = pilihan(), aksi = b.dataset.bulkA; if (!ids.length) return;
        var jalan = function (nilai) { UI.kerja(b, function () { return T('crm.bulk', { ids: ids, aksi: aksi, nilai: nilai }, { segarkanBoot: false }); }).then(function (r) { UI.toast(r.message, 'ok'); st.pilih = {}; MR.Router.muatUlang(); }).catch(function () { }); };
        if (aksi === 'tag' || aksi === 'untag') return K.modalForm({ judul: aksi === 'tag' ? 'Tambah tag' : 'Hapus tag', sempit: true, fields: [{ k: 'tag', label: 'Nama tag', wajib: true, ph: 'mis. alumni-2025' }], simpan: function (x) { jalan(x.tag); } });
        if (aksi === 'merge') {
          if (ids.length < 2) return UI.toast('Pilih minimal 2 kontak untuk digabung.', 'warn');
          var kd = d.rows.filter(function (k) { return ids.indexOf(k.id) > -1; });
          return K.modalForm({ judul: 'Gabungkan ' + ids.length + ' kontak', sub: 'Kontak lain ditandai "merged" dan tag/catatannya dipindah ke kontak utama.', sempit: true, tombol: 'Gabungkan', fields: [{ k: 'utama', label: 'Kontak utama', tipe: 'select', kosong: false, opsi: kd.map(function (k) { return { v: k.id, l: k.nama + ' · ' + (k.no_wa || k.email) }; }) }],
            simpan: function (x) { return T('crm.merge', { utama: x.utama, gabung: ids }, { segarkanBoot: false }).then(function (r) { UI.toast(r.message, 'ok'); st.pilih = {}; }); }, selesai: function () { MR.Router.muatUlang(); } });
        }
        jalan('');
      });
      ctx.aksi({
        'hapus-opt': function () { st.optOut = ''; ulang(); },
        sync: function (b) { UI.kerja(b, function () { return T('crm.sync', {}, { segarkanBoot: false }); }).then(function (r) { UI.toast(r.message, 'ok'); MR.Router.muatUlang(); }).catch(function () { }); },
        ekspor: function (b) { UI.kerja(b, function () { return Data.api('crm.export', { segmen: st.segmen }).then(function (rows) { return K.eksporExcel('CRM Kontak', rows); }); }).catch(function () { }); },
        impor: function () {
          var m = UI.modal({ judul: 'Impor kontak dari CSV/Excel', isi: '<div class="catatan">' + ik('info') + '<span>Kolom: <b>nama, wa, email, segmen, tag</b> (tag dipisah koma). Kontak dengan WA/email yang sudah ada dilewati.</span></div><div class="baris wrap" style="margin-top:12px"><button class="btn" data-tpl>' + ik('download') + 'Template</button><button class="btn putih" data-pilih>' + ik('upload') + 'Pilih berkas & impor</button></div><div data-hasil style="margin-top:12px"></div>' });
          m.el.querySelector('[data-tpl]').onclick = function () { K.unduhCsv('template-crm', [{ nama: 'Ibu Contoh', wa: '081234567890', email: 'contoh@email.com', segmen: 'Prospek', tag: 'brosur,expo' }]); };
          m.el.querySelector('[data-pilih]').onclick = function () { var b = this; K.bacaTabelBerkas().then(function (rows) { if (!rows) return; return UI.kerja(b, function () { return T('crm.import', { rows: rows }, { segarkanBoot: false }); }).then(function (r) { m.el.querySelector('[data-hasil]').innerHTML = '<div class="catatan ok">' + ik('check-circle') + '<span>' + e(r.message) + '</span></div>' + (r.data.galat.length ? '<div class="catatan warn" style="margin-top:8px">' + ik('alert') + '<span>' + r.data.galat.map(e).join('<br>') + '</span></div>' : ''); Data.cache.bersih(); }); }).catch(UI.galat); };
        }
      });
    });
  }
  function detailKontak(id) {
    var l = UI.laci({ judul: 'Kontak', isi: '<div class="pudar">' + UI.kerangka('tabel') + '</div>', kaki: false, saatTutup: function (v) { if (v === 'ubah') MR.Router.muatUlang(); } });
    Data.api('crm.detail', { id: id }).then(function (d) {
      var k = d.kontak;
      l.el.querySelector('h2').textContent = k.nama;
      l.isi.innerHTML = '<div class="baris wrap rapat" style="margin-bottom:12px">' + K.pill(k.segmen) + (k.status_wa ? K.pill('WA ' + k.status_wa, k.status_wa === 'Terdaftar' ? 'ok' : 'bahaya') : '') + (k.opt_out === 'YA' ? K.pill('Opt-out', 'warn') : '') + '</div>' +
        '<div class="baris wrap" style="margin-bottom:14px">' + (k.no_wa ? '<a class="btn hijau kecil" target="_blank" rel="noopener" href="' + W.waLink(k.no_wa) + '">' + ik('wa', 'kecil') + 'Chat WA</a>' : '') + (k.email ? '<a class="btn kecil" href="mailto:' + e(k.email) + '">' + ik('mail', 'kecil') + 'Email</a>' : '') + '</div>' +
        K.form([{ k: 'nama', label: 'Nama', nilai: k.nama }, { k: 'no_wa', label: 'WhatsApp', tipe: 'tel', nilai: k.no_wa, l: 'l3' }, { k: 'email', label: 'Email', tipe: 'email', nilai: k.email, l: 'l3' }, { k: 'tag', label: 'Tag (pisah koma)', nilai: k.tag }, { k: 'opt_out', label: 'Opt-out (tidak menerima blast)', tipe: 'saklar', nilai: k.opt_out }, { k: 'catatan', label: 'Catatan', tipe: 'textarea', baris: 2, nilai: k.catatan }]) +
        '<div class="baris" style="margin-top:10px"><button class="btn putih kecil" data-simpan-k>' + ik('check', 'kecil') + 'Simpan</button></div>' + (k.sumber !== 'manual' ? '<p class="redup" style="font-size:11.5px;margin-top:6px">Perubahan nama/WA/email ikut memperbarui data ' + e(k.sumber) + ' asal.</p>' : '') +
        '<div class="pemisah"></div><h3 style="margin-bottom:8px">Catat interaksi</h3><form class="form" data-f-int>' + K.field({ k: 'kanal', label: 'Kanal', tipe: 'select', kosong: false, opsi: ['Telepon', 'WhatsApp', 'Tatap muka', 'Email', 'Catatan'], l: 'l3' }) + K.field({ k: 'arah', label: 'Arah', tipe: 'select', kosong: false, opsi: ['Keluar', 'Masuk'], l: 'l3' }) + K.field({ k: 'ringkasan', label: 'Ringkasan', tipe: 'textarea', baris: 2, wajib: true }) + '</form><button class="btn kecil" style="margin-top:8px" data-int>' + ik('plus', 'kecil') + 'Catat</button>' +
        '<div class="pemisah"></div><h3 style="margin-bottom:8px">Riwayat</h3>' + (d.timeline.length ? d.timeline.map(function (t) { return '<div class="daftar-item"><span class="ikon-bulat ' + (t.arah === 'Masuk' ? 'info' : '') + '">' + ik(t.kanal === 'WA' || t.kanal === 'WhatsApp' ? 'wa' : t.kanal === 'EMAIL' || t.kanal === 'Email' ? 'mail' : 'message', 'kecil') + '</span><div class="tumpuk tumbuh"><span style="font-size:13px">' + e(t.ringkasan) + '</span><span class="redup" style="font-size:11.5px">' + e(K.tglJam(t.tanggal) + ' · ' + t.oleh) + (t.status ? ' · ' + t.status : '') + '</span></div></div>'; }).join('') : '<p class="redup">Belum ada riwayat.</p>');
      l.isi.querySelector('[data-simpan-k]').onclick = function () { var f = l.isi.querySelector('form'), x = K.bacaForm(f); x.id = k.id; UI.kerja(this, function () { return T('crm.save', x, { segarkanBoot: false }); }, { form: f }).then(function (r) { UI.toast(r.message, 'ok'); l.tutup('ubah'); }).catch(function () { }); };
      l.isi.querySelector('[data-int]').onclick = function () { var f = l.isi.querySelector('[data-f-int]'), x = K.bacaForm(f); if (!x.ringkasan) return UI.tandaiGalat(f, { ringkasan: 'Wajib diisi.' }); x.id_kontak = k.id; UI.kerja(this, function () { return T('crm.interaksi', x, { segarkanBoot: false }); }).then(function (r) { UI.toast(r.message, 'ok'); l.tutup(); detailKontak(id); }).catch(function () { }); };
    }, function (er) { UI.galat(er); l.tutup(); });
  }
})(window, document);
