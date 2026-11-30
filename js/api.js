/* =====================================================================
 * BelajarKu — js/api.js
 * Satu-satunya pintu ke GAS REST API: fetch POST text/plain (tanpa CORS
 * preflight), batas waktu + coba ulang, reqId idempoten untuk tulis,
 * cache SWR per pengguna (localStorage), penggabung batch, drain antrean
 * notifikasi, warmup server, pengukur kinerja (Perf.table()).
 * ===================================================================== */
(function (W) {
  'use strict';
  var CFG = W.APP_CONFIG || {};
  var LS = 'bk:v1:';

  /* ---------- sesi ---------- */
  var Sesi = {
    token: '', me: null, boot: null,
    muat: function () { try { var o = JSON.parse(localStorage.getItem(LS + 'sesi') || 'null'); if (o && o.token) { this.token = o.token; this.me = o.me; this.boot = o.boot; } } catch (e) { } return !!this.token; },
    simpan: function () { try { localStorage.setItem(LS + 'sesi', JSON.stringify({ token: this.token, me: this.me, boot: this.boot })); } catch (e) { try { localStorage.setItem(LS + 'sesi', JSON.stringify({ token: this.token, me: this.me })); } catch (x) { } } },
    set: function (d) { this.token = d.token || this.token; this.me = d.me || this.me; if (d.boot) this.boot = d.boot; this.simpan(); },
    hapus: function () { this.token = ''; this.me = null; this.boot = null; try { localStorage.removeItem(LS + 'sesi'); } catch (e) { } Cache.bersih(true); },
    peran: function () { return this.me ? this.me.peran : ''; },
    kunci: function () { return this.me ? this.me.id : 'anon'; }
  };

  /* ---------- pengukur ---------- */
  var Perf = {
    rows: [],
    add: function (action, total, server) { this.rows.push({ aksi: action, total: total, server: server == null ? null : server, jaringan: server != null ? total - server : null, waktu: new Date().toLocaleTimeString() }); if (this.rows.length > 200) this.rows.shift(); },
    table: function () { console.table(this.rows.slice(-30)); },
    summary: function () { var m = {}; this.rows.forEach(function (r) { var x = m[r.aksi] = m[r.aksi] || { n: 0, total: 0, server: 0 }; x.n++; x.total += r.total; x.server += r.server || 0; }); Object.keys(m).forEach(function (k) { m[k].rata = Math.round(m[k].total / m[k].n); m[k].server = Math.round(m[k].server / m[k].n); delete m[k].total; }); console.table(m); }
  };

  function siapKonfig() { return CFG.GAS_URL && /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(CFG.GAS_URL) && !/GANTI|XXXX/.test(CFG.GAS_URL); }
  function galat(res) { var e = new Error(res.message || 'Terjadi kesalahan.'); e.code = res.code || ''; e.fields = res.fields || null; e.res = res; return e; }
  function uuid() { return W.crypto && crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2); }
  function tunggu(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function tungguOnline(ms) { return new Promise(function (r) { if (navigator.onLine !== false) return r(); var t = setTimeout(done, ms); function done() { clearTimeout(t); W.removeEventListener('online', done); r(); } W.addEventListener('online', done); }); }

  function sekali(action, data, timeout, reqId) {
    var ctrl = W.AbortController ? new AbortController() : null, t0 = performance.now();
    var timer = setTimeout(function () { if (ctrl) ctrl.abort(); }, timeout);
    return fetch(CFG.GAS_URL, { method: 'POST', redirect: 'follow', cache: 'no-store', signal: ctrl ? ctrl.signal : undefined,
      headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action: action, token: Sesi.token || '', reqId: reqId || '', data: data || {} }) })
      .then(function (res) { return res.text().then(function (txt) { try { var j = JSON.parse(txt); Perf.add(action, Math.round(performance.now() - t0), j.ms); return j; } catch (e) { return { success: false, network: true, retryable: res.status >= 500 || res.status === 429 || res.status === 200, message: 'Server membalas tidak valid (HTTP ' + res.status + '). Periksa URL /exec dan akses "Siapa saja".' }; } }); })
      .catch(function (err) { return { success: false, network: true, retryable: true, message: err && err.name === 'AbortError' ? 'Server terlalu lama merespons.' : 'Koneksi terputus. Periksa internet Anda.' }; })
      .then(function (r) { clearTimeout(timer); return r; });
  }

  /* api(aksi, data, {tulis, diam, penuh}) → data (atau respons penuh bila penuh:true) */
  function api(action, data, o) {
    o = o || {};
    if (!siapKonfig()) return Promise.reject(galat({ message: 'Konfigurasi belum lengkap: isi GAS_URL di js/config.js dengan URL /exec dari Apps Script.', code: 'CONFIG' }));
    var tulis = !!o.tulis, reqId = tulis ? (o.reqId || uuid()) : '', coba = tulis ? 2 : 3, i = 0;
    if (!o.diam) MR.Muat.mulai();
    function jalan() {
      return sekali(action, data, tulis ? 90000 : (i ? 40000 : 25000), reqId).then(function (res) {
        if (!res.success && res.retryable && ++i < coba) return tunggu(1200 * i).then(function () { return tungguOnline(15000); }).then(jalan);
        return res;
      });
    }
    return jalan().then(function (res) {
      if (!o.diam) MR.Muat.selesai();
      if (res.nq) Drain.jadwal();
      if (!res.success) {
        if (res.code === 'AUTH' && Sesi.token) { Sesi.hapus(); MR.UI.toast('Sesi berakhir. Silakan masuk kembali.', 'warn'); MR.Router.ke('masuk'); }
        throw galat(res);
      }
      return o.penuh ? res : res.data;
    }, function (e) { if (!o.diam) MR.Muat.selesai(); throw e; });
  }

  /* ---------- cache SWR ---------- */
  var Cache = {
    mem: {},
    k: function (action, data) { return action + '|' + JSON.stringify(data || {}); },
    lsKey: function (k) { return LS + 'c:' + Sesi.kunci() + ':' + k; },
    ambil: function (k) {
      if (this.mem[k]) return this.mem[k];
      try { var v = localStorage.getItem(this.lsKey(k)); if (v) return (this.mem[k] = JSON.parse(v)); } catch (e) { }
      return null;
    },
    taruh: function (k, d) {
      var s = JSON.stringify(d), e = { t: Date.now(), h: hash(s), d: d };
      this.mem[k] = e;
      if (s.length < 250000) try { localStorage.setItem(this.lsKey(k), JSON.stringify(e)); } catch (x) { this.pangkas(); }
      return e;
    },
    pangkas: function () { try { Object.keys(localStorage).filter(function (x) { return x.indexOf(LS + 'c:') === 0; }).slice(0, 30).forEach(function (x) { localStorage.removeItem(x); }); } catch (e) { } },
    bersih: function (semua) {
      var self = this; this.mem = {};
      try { Object.keys(localStorage).filter(function (x) { return x.indexOf(LS + 'c:' + (semua ? '' : Sesi.kunci() + ':')) === 0; }).forEach(function (x) { localStorage.removeItem(x); }); } catch (e) { }
      Object.keys(inflight).forEach(function (k) { delete inflight[k]; });
      epoch++;
    }
  };
  function hash(s) { var h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return h + ':' + s.length; }
  var inflight = {}, epoch = 0;

  /* Penggabung batch: baca yang diminta pada tik yang sama → 1 eksekusi GAS */
  var Batcher = {
    q: null,
    add: function (action, data, diam) {
      var self = this;
      return new Promise(function (res, rej) { if (!self.q) { self.q = []; setTimeout(function () { self.flush(); }, 0); } self.q.push({ action: action, data: data || {}, diam: diam, res: res, rej: rej }); });
    },
    flush: function () {
      var q = this.q; this.q = null;
      if (q.length === 1) return api(q[0].action, q[0].data, { diam: q[0].diam }).then(q[0].res, q[0].rej);
      var calls = q.slice(0, 10).map(function (x, i) { return { action: x.action, data: x.data, key: 'k' + i }; });
      var sisa = q.slice(10); if (sisa.length) { this.q = sisa; setTimeout(this.flush.bind(this), 0); }
      api('batch', { calls: calls }, { diam: q.every(function (x) { return x.diam; }) }).then(function (out) {
        q.slice(0, 10).forEach(function (x, i) { var r = out['k' + i]; if (r && r.success) x.res(r.data); else x.rej(galat(r || {})); });
      }, function (e) { q.slice(0, 10).forEach(function (x) { x.rej(e); }); });
    }
  };

  /* Q = baca dengan SWR. o.segar = umur maksimal cache (ms) sebelum disegarkan di latar */
  function Q(action, data, o) {
    o = o || {};
    var k = Cache.k(action, data), c = Cache.ambil(k), umur = o.segar == null ? 30000 : o.segar;
    var ambil = function (diam) {
      var key = epoch + '|' + k;
      if (inflight[key]) return inflight[key];
      var p = (o.publik ? api(action, data, { diam: diam }) : Batcher.add(action, data, diam)).then(function (d) { var lama = Cache.ambil(k); var e = Cache.taruh(k, d); if (diam && lama && lama.h !== e.h && o.diamUlang !== false) MR.Router.segarkanDiam(); return d; });
      inflight[key] = p; p.then(function () { delete inflight[key]; }, function () { delete inflight[key]; });
      return p;
    };
    if (c && !o.paksa) {
      if (Date.now() - c.t > umur) ambil(true).catch(function () { });
      return Promise.resolve(c.d);
    }
    return ambil(!!o.diam);
  }
  /* T = tulis. Cache dibuang agar baca berikutnya mengambil data baru */
  function T(action, data, o) {
    o = o || {};
    return api(action, data, { tulis: true, penuh: true, diam: o.diam }).then(function (res) {
      Cache.bersih();
      if (o.segarkanBoot !== false && Sesi.token) segarkanBoot();
      return res;
    });
  }
  /* Prefetch saat idle: hanya yang belum ada di cache */
  function prefetch(daftar) {
    var jalan = function () { daftar.forEach(function (x) { if (!Cache.ambil(Cache.k(x[0], x[1]))) Q(x[0], x[1], { diam: true, diamUlang: false }).catch(function () { }); }); };
    (W.requestIdleCallback || function (f) { return setTimeout(f, 1200); })(jalan, { timeout: 3000 });
  }
  var segarkanBoot = MR.U.debounce(function () {
    api('boot', { id_siswa: W.App && App.anakAktif ? App.anakAktif() : '' }, { diam: true }).then(function (b) { Sesi.boot = b; Sesi.simpan(); if (W.App && App.saatBoot) App.saatBoot(); }).catch(function () { });
  }, 600);

  /* ---------- drain antrean notifikasi ---------- */
  var Drain = {
    t: null, n: 0,
    jadwal: function () { var self = this; clearTimeout(this.t); this.t = setTimeout(function () { self.n = 0; self.jalan(); }, 400); },
    jalan: function () { var self = this; api('notif.drain', {}, { diam: true }).then(function (d) { if (d && d.left && ++self.n < 3) setTimeout(function () { self.jalan(); }, 1500); }).catch(function () { }); }
  };
  /* ---------- warmup server (GET no-cors, maks 1×/4 menit per lingkup) ---------- */
  function warmUp(scope) {
    if (!siapKonfig()) return;
    var k = 'bk_warm_' + scope, t = Number(sessionStorage.getItem(k) || 0);
    if (Date.now() - t < 240000) return;
    try { sessionStorage.setItem(k, String(Date.now())); } catch (e) { }
    fetch(CFG.GAS_URL + '?w=' + scope + '&_=' + Date.now(), { mode: 'no-cors', cache: 'no-store' }).catch(function () { });
  }
  function urlGet(params) { return CFG.GAS_URL + '?' + Object.keys(params).map(function (k) { return encodeURIComponent(k) + '=' + encodeURIComponent(params[k]); }).join('&'); }
  function getPublik(params) { return fetch(urlGet(params), { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (j) { if (!j.success) throw galat(j); return j.data; }); }

  W.Sesi = Sesi; W.Perf = Perf; W.Data = { api: api, Q: Q, T: T, prefetch: prefetch, cache: Cache, siapKonfig: siapKonfig, warmUp: warmUp, getPublik: getPublik, segarkanBoot: segarkanBoot, drain: Drain };
  W.Q = Q; W.T = T;
})(window);
