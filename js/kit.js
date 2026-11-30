/* =====================================================================
 * BelajarKu — js/kit.js
 * Komponen bersama: ikon (sprite SVG lokal), format Rupiah/tanggal, form
 * builder + validasi, tabel data (cari/filter/urut/paginasi/ekspor Excel
 * & PDF), grafik SVG ringan dengan tooltip, unggah + kompres gambar, QR,
 * pemindai QR kamera, PDF kuitansi & rapor (jsPDF dimuat saat perlu).
 * ===================================================================== */
(function (W, D) {
  'use strict';
  var U = MR.U, e = U.e;
  var K = W.K = {};

  /* ---------- ikon ---------- */
  var P = {
    home: 'M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z', calendar: 'M4 5h16v16H4zM4 9.5h16M8 3v4M16 3v4',
    clipboard: 'M9 3h6v3H9zM7 5H5v16h14V5h-2M9 14l2 2 4-4', book: 'M2 5c3-1.5 6-1.5 10 0v15c-4-1.5-7-1.5-10 0zM22 5c-3-1.5-6-1.5-10 0v15c4-1.5 7-1.5 10 0z',
    trending: 'M3 17l6-6 4 4 8-8M15 7h6v6', wallet: 'M3 7a2 2 0 0 1 2-2h13v4M3 7v11a2 2 0 0 0 2 2h15V9H5a2 2 0 0 1-2-2zM16 14.5h2',
    sparkles: 'M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8zM19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z',
    settings: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z',
    logout: 'M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9', bell: 'M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.9 1.9 0 0 0 3.4 0',
    search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM21 21l-4.3-4.3', plus: 'M12 5v14M5 12h14',
    users: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8',
    user: 'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z', 'chevron-left': 'M15 18l-6-6 6-6', 'chevron-right': 'M9 18l6-6-6-6', 'chevron-down': 'M6 9l6 6 6-6',
    x: 'M18 6 6 18M6 6l12 12', check: 'M20 6 9 17l-5-5', 'check-circle': 'M22 11.1V12a10 10 0 1 1-5.9-9.1M22 4 12 14l-3-3',
    upload: 'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12', download: 'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3',
    file: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M8 13h8M8 17h6', video: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM10 8l6 4-6 4z', play: 'M7 4l13 8-13 8z',
    image: 'M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM8.5 10a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zM21 15l-5-5L5 21',
    qr: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h3v3h-3zM18 18h3v3h-3zM14 20h1M20 14h1', clock: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 6v6l4 2',
    pin: 'M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0zM12 13a3 3 0 1 0 0-6 3 3 0 0 0 0 6z', alert: 'M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0zM12 9v4M12 17h.01',
    info: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 16v-4M12 8h.01', message: 'M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z', send: 'M22 2 11 13M22 2l-7 20-4-9-9-4z',
    edit: 'M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z', trash: 'M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6',
    eye: 'M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z', filter: 'M22 3H2l8 9.5V19l4 2v-8.5z', refresh: 'M21 12a9 9 0 1 1-2.6-6.4L21 8M21 3v5h-5',
    lock: 'M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4', star: 'M12 2l3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z', award: 'M12 15a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM8.2 13.9 7 23l5-3 5 3-1.2-9.1',
    flame: 'M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.4-.5-2-1-3-1.1-2.1-.2-4 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.2.4-2.3 1-3.3.4 1.4 1.6 2.4 3.5 2.8z',
    moon: 'M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9z', sun: 'M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM12 1v2M12 21v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M1 12h2M21 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4',
    menu: 'M4 6h16M4 12h16M4 18h16', more: 'M12 13a1 1 0 1 0 0-2 1 1 0 0 0 0 2zM19 13a1 1 0 1 0 0-2 1 1 0 0 0 0 2zM5 13a1 1 0 1 0 0-2 1 1 0 0 0 0 2z',
    phone: 'M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z',
    mail: 'M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM22 6l-10 7L2 6', layers: 'M12 2 2 7l10 5 10-5zM2 17l10 5 10-5M2 12l10 5 10-5',
    door: 'M13 4h3a2 2 0 0 1 2 2v14M2 20h3M13 20h9M10 12v.01M13 4.6v16.8a1 1 0 0 1-1.2 1L5 21V5.6a2 2 0 0 1 1.5-2l4-1A2 2 0 0 1 13 4.6z',
    package: 'M16.5 9.4 7.5 4.2M21 16V8a2 2 0 0 0-1-1.7l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.7l7 4a2 2 0 0 0 2 0l7-4a2 2 0 0 0 1-1.7zM3.3 7 12 12l8.7-5M12 22V12',
    percent: 'M19 5 5 19M6.5 9a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM17.5 20a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z', receipt: 'M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1zM16 8H8M16 12H8M13 16H8',
    printer: 'M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2M6 14h12v8H6z', share: 'M18 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM6 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM18 22a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM8.6 13.5l6.8 4M15.4 6.5l-6.8 4',
    bookmark: 'M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z', inbox: 'M22 12h-6l-2 3h-4l-2-3H2M5.5 5.1 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.5-6.9A2 2 0 0 0 16.8 4H7.2a2 2 0 0 0-1.7 1.1z',
    compass: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM16.2 7.8l-2.1 6.4-6.4 2.1 2.1-6.4z', 'wifi-off': 'M2 2l20 20M8.5 16.5a5 5 0 0 1 7 0M5 13a10 10 0 0 1 5.2-2.8M19 13a10 10 0 0 0-2-1.5M2 8.8a15 15 0 0 1 4.2-2.6M22 8.8A15 15 0 0 0 10.7 5M12 20h.01',
    graduation: 'M22 10 12 5 2 10l10 5 10-5zM6 12v5c3 2 9 2 12 0v-5', chart: 'M3 3v18h18M7 16v-5M12 16V8M17 16v-8', zap: 'M13 2 3 14h9l-1 8 10-12h-9z',
    copy: 'M9 9h11v11H9zM5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1', link: 'M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7',
    scan: 'M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2M7 12h10', wa: 'M7.9 20A9 9 0 1 0 4 16.1L2 22zM9 10c.5 2 2.5 4 5 5l1.2-1.2 2 1-1 2c-4 0-8-4-8-8l2-1 1 2z',
    swap: 'M16 3l4 4-4 4M20 7H4M8 21l-4-4 4-4M4 17h16', 'arrow-right': 'M5 12h14M12 5l7 7-7 7', 'arrow-up': 'M12 19V5M5 12l7-7 7 7', 'arrow-down': 'M12 5v14M19 12l-7 7-7-7',
    external: 'M15 3h6v6M10 14 21 3M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6', database: 'M12 8c4.4 0 8-1.3 8-3s-3.6-3-8-3-8 1.3-8 3 3.6 3 8 3zM4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3',
    shield: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z', key: 'M15.5 7.5 19 4M21 2l-2 2M11.4 11.6a5.5 5.5 0 1 1-7.8 7.8 5.5 5.5 0 0 1 7.8-7.8zM15.5 7.5l3 3L22 7l-3-3',
    tag: 'M20.6 13.4l-7.2 7.2a2 2 0 0 1-2.8 0L2 12V2h10l8.6 8.6a2 2 0 0 1 0 2.8zM7 7h.01', smartphone: 'M7 2h10a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zM12 18h.01',
    camera: 'M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2zM12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8z', grid: 'M3 3h7v7H3zM14 3h7v7h-7zM14 14h7v7h-7zM3 14h7v7H3z',
    list: 'M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01', money: 'M2 6h20v12H2zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM6 12h.01M18 12h.01',
    target: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 18a6 6 0 1 0 0-12 6 6 0 0 0 0 12zM12 14a2 2 0 1 0 0-4 2 2 0 0 0 0 4z', activity: 'M22 12h-4l-3 9L9 3l-3 9H2',
    teach: 'M2 3h20M21 3v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V3M7 21l5-5 5 5', bot: 'M12 8V4H8M4 8h16v12H4zM2 14h2M20 14h2M15 13v2M9 13v2', calc: 'M4 2h16v20H4zM8 6h8M8 10h.01M12 10h.01M16 10h.01M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h4'
  };
  K.ikon = function (n, kls) { return '<svg class="ik' + (kls ? ' ' + kls : '') + '" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-' + n + '"/></svg>'; };
  K.pasangIkon = function () {
    if (D.getElementById('ikon-sprite')) return;
    var s = '<svg id="ikon-sprite" xmlns="http://www.w3.org/2000/svg" style="display:none">' + Object.keys(P).map(function (k) { return '<symbol id="i-' + k + '" viewBox="0 0 24 24"><path d="' + P[k] + '"/></symbol>'; }).join('') + '</svg>';
    D.body.insertAdjacentHTML('afterbegin', s);
  };

  /* ---------- format ---------- */
  var BLN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  var HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
  K.BLN = BLN; K.HARI = ['', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];
  K.rp = function (n) { n = Math.round(Number(n) || 0); return (n < 0 ? '-' : '') + 'Rp ' + String(Math.abs(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); };
  K.rpS = function (n) { n = Number(n) || 0; var a = Math.abs(n); if (a >= 1e9) return 'Rp ' + (n / 1e9).toFixed(2).replace('.', ',').replace(/,?0+$/, '') + ' M'; if (a >= 1e6) return 'Rp ' + (n / 1e6).toFixed(2).replace('.', ',').replace(/,?0+$/, '') + ' Jt'; if (a >= 1e4) return 'Rp ' + Math.round(n / 1e3) + ' rb'; return K.rp(n); };
  K.angka = function (n) { return String(Math.round(Number(n) || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); };
  function tglObj(s) { var m = String(s || '').match(/^(\d{4})-(\d{2})-(\d{2})/); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; }
  K.tgl = function (s) { var d = tglObj(s); return d ? d.getDate() + ' ' + BLN[d.getMonth()].slice(0, 3) + ' ' + d.getFullYear() : (s || '-'); };
  K.tglPanjang = function (s) { var d = tglObj(s); return d ? HARI[d.getDay()] + ', ' + d.getDate() + ' ' + BLN[d.getMonth()] + ' ' + d.getFullYear() : (s || '-'); };
  K.tglPendek = function (s) { var d = tglObj(s); return d ? HARI[d.getDay()].slice(0, 3) + ', ' + d.getDate() + ' ' + BLN[d.getMonth()].slice(0, 3) : (s || '-'); };
  K.jam = function (iso) { var m = String(iso || '').match(/T(\d{2}:\d{2})/); return m ? m[1] : ''; };
  K.tglJam = function (iso) { return iso ? K.tgl(iso) + (K.jam(iso) ? ', ' + K.jam(iso) : '') : '-'; };
  K.periode = function (p) { var m = String(p || '').match(/^(\d{4})-(\d{2})/); return m ? BLN[+m[2] - 1] + ' ' + m[1] : (p || '-'); };
  K.relatif = function (iso) {
    if (!iso) return '-'; var t = new Date(iso).getTime(); if (isNaN(t)) return K.tgl(iso);
    var s = (Date.now() - t) / 1000; if (s < 60) return 'baru saja'; if (s < 3600) return Math.floor(s / 60) + ' menit lalu'; if (s < 86400) return Math.floor(s / 3600) + ' jam lalu';
    if (s < 172800) return 'Kemarin, ' + K.jam(iso); return K.tglJam(iso);
  };
  K.hariIni = function () { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); };
  K.bulanIni = function () { return K.hariIni().slice(0, 7); };
  K.tambahHari = function (s, n) { var d = tglObj(s); d.setDate(d.getDate() + n); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); };
  K.tambahBulan = function (p, n) { var m = p.match(/^(\d{4})-(\d{2})/), d = new Date(+m[1], +m[2] - 1 + n, 1); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2); };
  K.inisial = function (n) { return String(n || '?').replace(/[^A-Za-z\s]/g, ' ').trim().split(/\s+/).slice(0, 2).map(function (w) { return w.charAt(0); }).join('').toUpperCase() || '?'; };
  var WARNA_AV = ['#D9D2EE', '#CFE8DD', '#F0E6C8', '#D5DCD5', '#F3D9D9', '#D6E4F2'];
  K.avatar = function (nama, kls, foto) { var h = 0; String(nama || '').split('').forEach(function (c) { h = (h + c.charCodeAt(0)) % 997; }); return '<span class="avatar ' + (kls || '') + '" style="background:' + WARNA_AV[h % WARNA_AV.length] + '" title="' + e(nama) + '">' + (foto ? '<img src="' + e(foto) + '" alt="">' : e(K.inisial(nama))) + '</span>'; };
  K.pill = function (teks, jenis, ikon) { return '<span class="pill ' + (jenis || '') + '">' + (ikon ? K.ikon(ikon, 'kecil') : '') + e(teks) + '</span>'; };
  var ST = { 'Lunas': 'ok', 'Terverifikasi': 'ok', 'Hadir': 'ok', 'Aktif': 'ok', 'Terbit': 'ok', 'Disetujui': 'ok', 'Diverifikasi': 'ok', 'Terkirim': 'ok', 'Dibayar': 'ok', 'Selesai': 'ok', 'Gratis': 'info',
    'Menunggu Verifikasi': 'warn', 'Menunggu': 'warn', 'Izin': 'info', 'Sakit': 'warn', 'Baru': 'info', 'Draft': '', 'Antri': 'info', 'Proses': 'info', 'Berjalan': 'info', 'Daftar Tunggu': 'warn', 'Cuti': 'warn',
    'Belum Bayar': '', 'Terlambat': 'bahaya', 'Alfa': 'bahaya', 'Ditolak': 'bahaya', 'Gagal': 'bahaya', 'Batal': '', 'Nonaktif': '', 'Dihentikan': '', 'Kritis': 'bahaya', 'Perhatian': 'warn' };
  K.status = function (s) { return K.pill(s || '-', ST[s] || ''); };
  K.debounce = U.debounce;

  /* ---------- muat skrip vendor saat perlu ---------- */
  var _skrip = {};
  K.muatSkrip = function (src) {
    return _skrip[src] || (_skrip[src] = new Promise(function (ok, gagal) { var s = D.createElement('script'); s.src = src; s.onload = ok; s.onerror = function () { delete _skrip[src]; gagal(new Error('Gagal memuat ' + src)); }; D.head.appendChild(s); }));
  };

  /* =====================================================================
   * FORM
   * fields: [{k, label, tipe, wajib, opsi, l:'l3', bantu, ph, min, max, nilai, attr}]
   * tipe: text email tel number rupiah date time month select textarea saklar cekgrup hidden
   * ===================================================================== */
  function opsiHtml(opsi, nilai) {
    return (opsi || []).map(function (o) { var v = typeof o === 'object' ? o.v : o, l = typeof o === 'object' ? o.l : o; return '<option value="' + e(v) + '"' + (String(v) === String(nilai == null ? '' : nilai) ? ' selected' : '') + '>' + e(l) + '</option>'; }).join('');
  }
  K.field = function (f, nilai) {
    var v = nilai !== undefined && nilai !== null ? nilai : (f.nilai !== undefined ? f.nilai : ''), id = 'f-' + f.k + '-' + Math.random().toString(36).slice(2, 7);
    var attr = (f.wajib ? ' required' : '') + (f.ph ? ' placeholder="' + e(f.ph) + '"' : '') + (f.min != null ? ' min="' + f.min + '"' : '') + (f.max != null ? ' max="' + f.max + '"' : '') + (f.attr || '');
    var inp;
    if (f.tipe === 'hidden') return '<input type="hidden" name="' + f.k + '" value="' + e(v) + '">';
    if (f.tipe === 'select') inp = '<select class="inp" id="' + id + '" name="' + f.k + '"' + attr + '>' + (f.kosong !== false ? '<option value="">' + e(f.kosong || '— Pilih —') + '</option>' : '') + opsiHtml(typeof f.opsi === 'function' ? f.opsi() : f.opsi, v) + '</select>';
    else if (f.tipe === 'textarea') inp = '<textarea class="inp" id="' + id + '" name="' + f.k + '" rows="' + (f.baris || 3) + '"' + attr + '>' + e(v) + '</textarea>';
    else if (f.tipe === 'saklar') return '<div class="fld ' + (f.l || '') + '" data-k="' + f.k + '"><label class="saklar"><input type="checkbox" name="' + f.k + '"' + (v === true || v === 'YA' ? ' checked' : '') + '><i></i>' + e(f.label) + '</label>' + (f.bantu ? '<span class="bantu">' + e(f.bantu) + '</span>' : '') + '<span class="galat"></span></div>';
    else if (f.tipe === 'cekgrup') { var pilih = String(v || '').split(',').filter(String); inp = '<div class="baris wrap" style="gap:8px 14px">' + (typeof f.opsi === 'function' ? f.opsi() : f.opsi || []).map(function (o) { return '<label class="cek"><input type="checkbox" name="' + f.k + '" value="' + e(o.v) + '"' + (pilih.indexOf(String(o.v)) > -1 ? ' checked' : '') + '>' + e(o.l) + '</label>'; }).join('') + '</div>'; }
    else if (f.tipe === 'rupiah') inp = '<input class="inp" id="' + id + '" name="' + f.k + '" inputmode="numeric" data-rupiah value="' + e(v === '' ? '' : K.angka(v)) + '"' + attr + '>';
    else inp = '<input class="inp" id="' + id + '" name="' + f.k + '" type="' + (f.tipe || 'text') + '" value="' + e(v) + '"' + (f.tipe === 'tel' ? ' inputmode="tel"' : '') + (f.tipe === 'number' ? ' inputmode="decimal" step="' + (f.langkah || 'any') + '"' : '') + attr + '>';
    return '<div class="fld ' + (f.l || '') + '" data-k="' + f.k + '"><label for="' + id + '">' + e(f.label) + (f.wajib ? ' <span style="color:var(--bahaya)">*</span>' : '') + '</label>' + inp + (f.bantu ? '<span class="bantu">' + e(f.bantu) + '</span>' : '') + '<span class="galat"></span></div>';
  };
  K.form = function (fields, nilai) { nilai = nilai || {}; return '<form class="form" novalidate autocomplete="off">' + fields.map(function (f) { return f.html ? '<div class="fld ' + (f.l || '') + '">' + f.html + '</div>' : K.field(f, nilai[f.k]); }).join('') + '</form>'; };
  K.bacaForm = function (form) {
    var o = {};
    MR.qsa('input,select,textarea', form).forEach(function (i) {
      if (!i.name) return;
      if (i.type === 'checkbox') {
        var grup = form.querySelectorAll('input[type=checkbox][name="' + i.name + '"]');
        if (grup.length > 1 || i.value !== 'on') { o[i.name] = MR.qsa('input[type=checkbox][name="' + i.name + '"]', form).filter(function (x) { return x.checked; }).map(function (x) { return x.value; }).join(','); }
        else o[i.name] = i.checked ? 'YA' : 'TIDAK';
      } else if (i.hasAttribute('data-rupiah')) o[i.name] = Number(String(i.value).replace(/\D/g, '')) || 0;
      else if (i.type === 'number') o[i.name] = i.value === '' ? '' : Number(i.value);
      else o[i.name] = i.value.trim();
    });
    return o;
  };
  K.validasi = function (fields, o) {
    var f = {};
    fields.forEach(function (x) {
      var v = o[x.k];
      if (x.wajib && (v === '' || v == null)) f[x.k] = 'Wajib diisi.';
      else if (v && x.tipe === 'email' && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)) f[x.k] = 'Format email salah.';
      else if (v && x.tipe === 'tel' && !/^(\+?62|0)8\d{8,12}$/.test(String(v).replace(/[\s\-]/g, ''))) f[x.k] = 'Gunakan nomor WA, mis. 081234567890.';
      else if (v !== '' && (x.tipe === 'number' || x.tipe === 'rupiah') && Number(v) < (x.min || 0)) f[x.k] = 'Minimal ' + (x.min || 0) + '.';
    });
    return f;
  };
  /* format ribuan saat mengetik nominal */
  D.addEventListener('input', function (ev) { var i = ev.target; if (i && i.hasAttribute && i.hasAttribute('data-rupiah')) { var n = String(i.value).replace(/\D/g, ''); i.value = n ? K.angka(n) : ''; } });
  /* buka form dalam modal → Promise berisi data valid (atau null) */
  K.modalForm = function (o) {
    return new Promise(function (selesai) {
      var m = MR.UI.modal({ judul: o.judul, sub: o.sub, lebar: o.lebar, sempit: o.sempit, isi: (o.atas || '') + K.form(o.fields, o.nilai) + (o.bawah || ''),
        kaki: (o.hapus ? '<button type="button" class="btn bahaya" data-hapus style="margin-right:auto">' + K.ikon('trash') + 'Hapus</button>' : '') + '<button type="button" class="btn" data-tutup>Batal</button><button type="button" class="btn putih" data-simpan>' + K.ikon('check') + e(o.tombol || 'Simpan') + '</button>',
        saatTutup: function () { selesai(null); } });
      var form = m.el.querySelector('form');
      form.addEventListener('submit', function (ev) { ev.preventDefault(); m.el.querySelector('[data-simpan]').click(); });
      if (o.saatBuka) o.saatBuka(m, form);
      if (o.hapus) m.el.querySelector('[data-hapus]').onclick = function () { MR.UI.konfirmasi({ judul: 'Hapus data?', pesan: o.pesanHapus || 'Data yang dihapus tidak bisa dikembalikan.', ok: 'Hapus', bahaya: true }).then(function (y) { if (y) MR.UI.kerja(m.el.querySelector('[data-hapus]'), o.hapus).then(function (r) { m.tutup(true); if (o.selesai) o.selesai(r); }).catch(function () { }); }); };
      m.el.querySelector('[data-simpan]').onclick = function () {
        var d = K.bacaForm(form), f = K.validasi(o.fields, d);
        if (Object.keys(f).length) { MR.UI.tandaiGalat(form, f); return; }
        MR.UI.kerja(this, function () { return o.simpan(d, m); }, { form: form }).then(function (r) { if (r === false) return; m.tutup(true); if (o.selesai) o.selesai(r); }).catch(function () { });
      };
    });
  };

  /* =====================================================================
   * TABEL DATA: cari, filter, urut, paginasi, pilih, ekspor
   * ===================================================================== */
  K.tabel = function (wadah, cfg) {
    var st = cfg.st || {}; st.q = st.q || ''; st.hal = st.hal || 1; st.urut = st.urut || cfg.urutAwal || null; st.f = st.f || {}; st.pilih = st.pilih || {};
    var data = cfg.data || [], per = cfg.per || 10;
    var kol = cfg.kolom;
    function nilaiTeks(r, c) { var v = c.nilai ? c.nilai(r) : r[c.k]; return v == null ? '' : String(v); }
    function tersaring() {
      var q = st.q.toLowerCase();
      var out = data.filter(function (r) {
        for (var k in st.f) if (st.f[k] !== '' && String(r[k]) !== String(st.f[k]) && !(cfg.filterFn && cfg.filterFn(k, st.f[k], r))) return false;
        if (!q) return true;
        return (cfg.cariTeks ? cfg.cariTeks(r) : kol.map(function (c) { return nilaiTeks(r, c); }).join(' ')).toLowerCase().indexOf(q) > -1;
      });
      if (st.urut) { var c = kol.filter(function (x) { return x.k === st.urut.k; })[0]; if (c) out.sort(function (a, b) { var x = c.nilai ? c.nilai(a) : a[c.k], y = c.nilai ? c.nilai(b) : b[c.k]; if (typeof x === 'number' && typeof y === 'number') return (x - y) * st.urut.arah; return String(x == null ? '' : x).localeCompare(String(y == null ? '' : y), 'id', { numeric: true }) * st.urut.arah; }); }
      return out;
    }
    function render() {
      var rows = tersaring(), maksHal = Math.max(1, Math.ceil(rows.length / per)); if (st.hal > maksHal) st.hal = maksHal;
      var hal = rows.slice((st.hal - 1) * per, st.hal * per);
      var nPilih = Object.keys(st.pilih).filter(function (k) { return st.pilih[k]; }).length;
      var tb = wadah.querySelector('tbody');
      tb.innerHTML = hal.length ? hal.map(function (r) {
        var id = r[cfg.kunci || 'id'];
        return '<tr' + (cfg.klik ? ' class="klik"' : '') + ' data-id="' + e(id) + '">' + (cfg.pilih ? '<td data-l="" style="width:36px"><input type="checkbox" data-pilih="' + e(id) + '"' + (st.pilih[id] ? ' checked' : '') + ' aria-label="Pilih"></td>' : '') +
          kol.map(function (c) { return '<td class="' + (c.kelas || '') + (c.utama ? ' utama-m' : '') + '" data-l="' + e(c.label) + '">' + (c.render ? c.render(r) : e(r[c.k] == null ? '' : r[c.k])) + '</td>'; }).join('') + '</tr>';
      }).join('') : '<tr><td colspan="' + (kol.length + (cfg.pilih ? 1 : 0)) + '" class="utama-m">' + MR.UI.kosong((cfg.kosong || {}).judul || (st.q ? 'Tidak ada yang cocok' : 'Belum ada data'), (cfg.kosong || {}).sub || (st.q ? 'Coba kata kunci lain.' : ''), '', (cfg.kosong || {}).ikon) + '</td></tr>';
      wadah.querySelector('[data-info]').textContent = rows.length ? 'Menampilkan ' + ((st.hal - 1) * per + 1) + '–' + Math.min(rows.length, st.hal * per) + ' dari ' + K.angka(rows.length) + (rows.length !== data.length ? ' (disaring dari ' + K.angka(data.length) + ')' : '') : '0 data';
      wadah.querySelector('[data-hal]').textContent = 'Hal. ' + st.hal + ' / ' + maksHal;
      wadah.querySelector('[data-sebelum]').disabled = st.hal <= 1; wadah.querySelector('[data-sesudah]').disabled = st.hal >= maksHal;
      MR.qsa('th[data-urut]', wadah).forEach(function (th) { var p = th.querySelector('.panah'); p.textContent = st.urut && st.urut.k === th.dataset.urut ? (st.urut.arah > 0 ? '▲' : '▼') : ''; });
      var bp = wadah.querySelector('[data-bar-pilih]'); if (bp) { bp.hidden = !nPilih; var n = bp.querySelector('[data-npilih]'); if (n) n.textContent = nPilih + ' dipilih'; }
      if (cfg.setelahRender) cfg.setelahRender(rows);
    }
    var alat = '<div class="tabel-alat">' + (cfg.cari !== false ? '<div class="cari">' + K.ikon('search') + '<input class="inp" data-f="q" placeholder="' + e(cfg.cari || 'Cari…') + '" value="' + e(st.q) + '" aria-label="Cari"></div>' : '') +
      (cfg.filter || []).map(function (f) { return '<select class="inp" data-filter="' + f.k + '" aria-label="' + e(f.label) + '"><option value="">' + e(f.label) + ': Semua</option>' + opsiHtml(f.opsi, st.f[f.k]) + '</select>'; }).join('') +
      (cfg.alat || '') + (cfg.ekspor ? '<button type="button" class="btn kecil" data-ekspor="xlsx">' + K.ikon('download', 'kecil') + 'Excel</button><button type="button" class="btn kecil" data-ekspor="pdf">' + K.ikon('printer', 'kecil') + 'PDF</button>' : '') + '</div>' +
      (cfg.pilih ? '<div class="catatan" data-bar-pilih hidden style="margin-bottom:10px;align-items:center"><b data-npilih></b><div class="baris wrap" style="margin-left:auto">' + (cfg.aksiPilih || '') + '</div></div>' : '');
    wadah.innerHTML = (cfg.tanpaAlat ? '' : alat) + '<div class="tabel-wadah"><table class="tabel responsif"><thead><tr>' + (cfg.pilih ? '<th style="width:36px"><input type="checkbox" data-pilih-semua aria-label="Pilih semua"></th>' : '') +
      kol.map(function (c) { return '<th class="' + (c.kelas || '') + (c.sort !== false ? ' urut' : '') + '"' + (c.sort !== false ? ' data-urut="' + c.k + '"' : '') + '>' + e(c.label) + (c.sort !== false ? '<span class="panah"></span>' : '') + '</th>'; }).join('') + '</tr></thead><tbody></tbody></table></div>' +
      '<div class="halaman"><span data-info></span><div class="baris rapat"><button type="button" class="btn mini" data-sebelum>' + K.ikon('chevron-left', 'kecil') + '</button><span data-hal style="min-width:72px;text-align:center"></span><button type="button" class="btn mini" data-sesudah>' + K.ikon('chevron-right', 'kecil') + '</button></div></div>';
    var cariInp = wadah.querySelector('[data-f=q]');
    if (cariInp) cariInp.addEventListener('input', U.debounce(function () { st.q = cariInp.value.trim(); st.hal = 1; render(); }, 220));
    wadah.addEventListener('change', function (ev) {
      var t = ev.target;
      if (t.dataset.filter) { st.f[t.dataset.filter] = t.value; st.hal = 1; render(); }
      if (t.dataset.pilih) { st.pilih[t.dataset.pilih] = t.checked; render(); }
      if (t.hasAttribute('data-pilih-semua')) { tersaring().slice((st.hal - 1) * per, st.hal * per).forEach(function (r) { st.pilih[r[cfg.kunci || 'id']] = t.checked; }); render(); }
    });
    wadah.addEventListener('click', function (ev) {
      var t = ev.target.closest('button,th[data-urut],tr.klik'); if (!t || !wadah.contains(t)) return;
      if (t.dataset.urut) { st.urut = st.urut && st.urut.k === t.dataset.urut ? { k: t.dataset.urut, arah: -st.urut.arah } : { k: t.dataset.urut, arah: 1 }; render(); return; }
      if (t.hasAttribute('data-sebelum')) { st.hal--; render(); return; }
      if (t.hasAttribute('data-sesudah')) { st.hal++; render(); return; }
      if (t.dataset.ekspor) { ekspor(t.dataset.ekspor, t); return; }
      if (t.tagName === 'TR' && cfg.klik && !ev.target.closest('input,button,a,select')) { var id = t.dataset.id; cfg.klik(data.filter(function (r) { return String(r[cfg.kunci || 'id']) === id; })[0], t); }
    });
    function ekspor(jenis, tombol) {
      var rows = tersaring(), kolE = (cfg.ekspor.kolom || kol.filter(function (c) { return c.ekspor !== false; }));
      var tabel = rows.map(function (r) { var o = {}; kolE.forEach(function (c) { var v = c.nilaiEkspor ? c.nilaiEkspor(r) : (c.nilai ? c.nilai(r) : r[c.k]); o[c.label] = v == null ? '' : v; }); return o; });
      MR.UI.kerja(tombol, function () { return jenis === 'xlsx' ? K.eksporExcel(cfg.ekspor.nama, tabel) : K.eksporPdf(cfg.ekspor.judul || cfg.ekspor.nama, kolE.map(function (c) { return c.label; }), tabel); }).catch(function () { });
    }
    render();
    return { segarkan: render, data: function (d) { data = d; render(); }, terpilih: function () { return Object.keys(st.pilih).filter(function (k) { return st.pilih[k]; }); }, kosongkanPilihan: function () { st.pilih = {}; render(); }, baris: function () { return tersaring(); } };
  };

  K.eksporExcel = function (nama, rows) {
    return K.muatSkrip('js/vendor/xlsx.mini.min.js').then(function () {
      var ws = XLSX.utils.json_to_sheet(rows.length ? rows : [{ Info: 'Tidak ada data' }]), wb = XLSX.utils.book_new();
      ws['!cols'] = Object.keys(rows[0] || { Info: 1 }).map(function (k) { return { wch: Math.min(40, Math.max(k.length, ...rows.slice(0, 200).map(function (r) { return String(r[k] == null ? '' : r[k]).length; })) + 2) }; });
      XLSX.utils.book_append_sheet(wb, ws, String(nama).slice(0, 30));
      XLSX.writeFile(wb, String(nama).replace(/[^\w\- ]/g, '') + ' ' + K.hariIni() + '.xlsx');
    });
  };
  function muatPdf() { return K.muatSkrip('js/vendor/jspdf.umd.min.js').then(function () { return W.jspdf.jsPDF; }); }
  K.eksporPdf = function (judul, header, rows) {
    return muatPdf().then(function (jsPDF) {
      var lanskap = header.length > 5, doc = new jsPDF({ orientation: lanskap ? 'landscape' : 'portrait', unit: 'mm', format: 'a4' });
      var W2 = doc.internal.pageSize.getWidth(), H = doc.internal.pageSize.getHeight(), m = 12, y = 16;
      var nama = (Sesi.boot && Sesi.boot.setting && Sesi.boot.setting.NAMA_BIMBEL) || 'BelajarKu';
      doc.setFont('helvetica', 'bold'); doc.setFontSize(14); doc.text(judul, m, y);
      doc.setFont('helvetica', 'normal'); doc.setFontSize(9); doc.setTextColor(110); doc.text(nama + ' · dicetak ' + K.tglPanjang(K.hariIni()) + ' · ' + rows.length + ' baris', m, y + 6); doc.setTextColor(0);
      y += 13;
      var lebar = (W2 - 2 * m) / header.length, sel = function (v) { return String(v == null ? '' : v); };
      var kepala = function () { doc.setFillColor(58, 48, 66); doc.rect(m, y - 5, W2 - 2 * m, 8, 'F'); doc.setTextColor(255); doc.setFont('helvetica', 'bold'); doc.setFontSize(8); header.forEach(function (h, i) { doc.text(doc.splitTextToSize(h, lebar - 2)[0], m + i * lebar + 1.5, y); }); doc.setTextColor(0); doc.setFont('helvetica', 'normal'); y += 6; };
      kepala();
      rows.forEach(function (r, ri) {
        var sel2 = header.map(function (h) { return doc.splitTextToSize(sel(r[h]), lebar - 2.5); }), tinggi = Math.max.apply(null, sel2.map(function (x) { return x.length; })) * 3.8 + 2;
        if (y + tinggi > H - 14) { doc.addPage(); y = 16; kepala(); }
        if (ri % 2) { doc.setFillColor(247, 244, 250); doc.rect(m, y - 3.5, W2 - 2 * m, tinggi, 'F'); }
        doc.setFontSize(8); sel2.forEach(function (lines, i) { doc.text(lines, m + i * lebar + 1.5, y); }); y += tinggi;
      });
      var n = doc.internal.getNumberOfPages();
      for (var i = 1; i <= n; i++) { doc.setPage(i); doc.setFontSize(8); doc.setTextColor(140); doc.text('Halaman ' + i + ' / ' + n, W2 - m, H - 6, { align: 'right' }); }
      doc.save(String(judul).replace(/[^\w\- ]/g, '') + ' ' + K.hariIni() + '.pdf');
    });
  };

  /* =====================================================================
   * GRAFIK SVG (garis & batang) — legenda ≥ 2 seri, tooltip, satu sumbu
   * ===================================================================== */
  function warnaSeri(i) { var s = getComputedStyle(D.documentElement); return s.getPropertyValue('--s' + (i % 3 + 1)).trim() || ['#A985DB', '#CC8F3E', '#45AACF'][i % 3]; }
  function skala(maks) { if (maks <= 0) return { maks: 1, tik: [0, 1] }; var p = Math.pow(10, Math.floor(Math.log10(maks))), n = Math.ceil(maks / p); var langkah = n <= 2 ? p / 2 : n <= 5 ? p : 2 * p; var m = Math.ceil(maks / langkah) * langkah, t = []; for (var v = 0; v <= m + 1e-9; v += langkah) t.push(v); return { maks: m, tik: t }; }
  function legenda(seri) { return seri.length > 1 ? '<div class="legenda" style="margin-bottom:8px">' + seri.map(function (s, i) { return '<span><i style="background:' + (s.warna || warnaSeri(i)) + '"></i>' + e(s.nama) + '</span>'; }).join('') + '</div>' : ''; }
  K.grafik = function (el, o) {
    if (!el) return;
    var jenis = o.jenis || 'garis', seri = o.seri || [], label = o.label || [], fmt = o.fmt || K.angka;
    var lebar = Math.max(260, el.clientWidth || 600), tinggi = o.tinggi || 220, kiri = o.kiri || 52, bawah = 26, atas = 10, kanan = 12;
    var w = lebar - kiri - kanan, h = tinggi - atas - bawah, n = label.length;
    var semua = [].concat.apply([], seri.map(function (s) { return s.data; })).filter(function (v) { return v != null; });
    var maksData = o.tumpuk ? Math.max.apply(null, label.map(function (_, i) { return seri.reduce(function (a, s) { return a + (s.data[i] || 0); }, 0); }).concat([0])) : Math.max.apply(null, semua.concat([o.ambang ? o.ambang.nilai : 0, 0]));
    var minData = o.min != null ? o.min : 0, sk = skala(maksData - minData), maks = minData + sk.maks;
    var Y = function (v) { return atas + h - (v - minData) / (maks - minData) * h; };
    var lebarSlot = w / Math.max(1, n), X = function (i) { return kiri + (jenis === 'garis' ? (n > 1 ? i * w / (n - 1) : w / 2) : i * lebarSlot + lebarSlot / 2); };
    var svg = '<svg viewBox="0 0 ' + lebar + ' ' + tinggi + '" role="img" aria-label="' + e(o.judul || 'Grafik') + '">';
    sk.tik.forEach(function (t) { var v = minData + t; svg += '<line class="gr-grid" x1="' + kiri + '" x2="' + (lebar - kanan) + '" y1="' + Y(v) + '" y2="' + Y(v) + '"/><text class="gr-sumbu" x="' + (kiri - 8) + '" y="' + (Y(v) + 3.5) + '" text-anchor="end">' + e(o.fmtSumbu ? o.fmtSumbu(v) : (fmt === K.rp ? K.rpS(v).replace('Rp ', '') : K.angka(v))) + '</text>'; });
    var langkahLabel = Math.ceil(n / Math.max(1, Math.floor(w / 64)));
    label.forEach(function (l, i) { if (i % langkahLabel === 0 || i === n - 1) svg += '<text class="gr-sumbu" x="' + X(i) + '" y="' + (tinggi - 6) + '" text-anchor="middle">' + e(l) + '</text>'; });
    if (o.ambang) svg += '<line x1="' + kiri + '" x2="' + (lebar - kanan) + '" y1="' + Y(o.ambang.nilai) + '" y2="' + Y(o.ambang.nilai) + '" stroke="var(--karamel)" stroke-dasharray="5 4" stroke-width="1.5"/><text class="gr-sumbu" x="' + (kiri + 6) + '" y="' + (Y(o.ambang.nilai) - 5) + '" text-anchor="start" style="fill:var(--karamel)">' + e(o.ambang.label) + '</text>';
    if (jenis === 'batang') {
      var nS = o.tumpuk ? 1 : seri.length, bw = Math.max(4, Math.min(30, (lebarSlot - 10) / nS - 2));
      label.forEach(function (_, i) {
        var dasar = 0;
        seri.forEach(function (s, si) {
          var v = s.data[i] || 0; if (!v && !o.tumpuk) return;
          var x = o.tumpuk ? X(i) - bw / 2 : X(i) - (nS * (bw + 2)) / 2 + si * (bw + 2), y1 = Y(dasar + v), y0 = Y(dasar), hh = Math.max(0, y0 - y1 - (o.tumpuk && si ? 2 : 0));
          svg += '<path class="gr-batang" data-i="' + i + '" fill="' + (s.warna || warnaSeri(si)) + '" d="' + batangPath(x, y1, bw, hh, !o.tumpuk || si === seri.length - 1) + '"/>';
          if (o.tumpuk) dasar += v;
        });
      });
    } else {
      seri.forEach(function (s, si) {
        var d = '', c = s.warna || warnaSeri(si);
        s.data.forEach(function (v, i) { if (v == null) return; d += (d ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(v).toFixed(1); });
        if (o.area && si === 0 && d) svg += '<path d="' + d + 'L' + X(n - 1) + ' ' + Y(minData) + 'L' + X(0) + ' ' + Y(minData) + 'Z" fill="' + c + '" opacity=".12"/>';
        svg += '<path class="gr-garis" d="' + d + '" stroke="' + c + '"/>';
        s.data.forEach(function (v, i) { if (v != null && (n <= 14 || i === n - 1)) svg += '<circle class="gr-titik" cx="' + X(i) + '" cy="' + Y(v) + '" r="' + (i === n - 1 ? 5 : 3.5) + '" fill="' + c + '"/>'; });
      });
      svg += '<line class="gr-silang" data-silang x1="0" x2="0" y1="' + atas + '" y2="' + (atas + h) + '" opacity="0"/>';
    }
    svg += '<rect data-hit x="' + kiri + '" y="' + atas + '" width="' + w + '" height="' + h + '" fill="transparent"/></svg>';
    el.innerHTML = legenda(seri) + svg + '<div class="gr-tip"></div>';
    var sv = el.querySelector('svg'), tip = el.querySelector('.gr-tip'), sil = el.querySelector('[data-silang]');
    var tunjuk = function (ev) {
      var r = sv.getBoundingClientRect(), px = (ev.touches ? ev.touches[0].clientX : ev.clientX) - r.left, sx = px * lebar / r.width;
      var i = jenis === 'garis' ? Math.round((sx - kiri) / (w / Math.max(1, n - 1))) : Math.floor((sx - kiri) / lebarSlot);
      if (i < 0 || i >= n) return sembunyi();
      tip.innerHTML = '<b>' + e(o.labelPanjang ? o.labelPanjang[i] : label[i]) + '</b>' + seri.map(function (s, si) { return '<div class="k"><i style="background:' + (s.warna || warnaSeri(si)) + '"></i>' + e(s.nama) + ': <b style="display:inline;margin:0">' + e(s.data[i] == null ? '-' : fmt(s.data[i])) + '</b></div>'; }).join('');
      tip.style.left = (X(i) * r.width / lebar) + 'px'; tip.style.top = (Math.max(30, Y(Math.max.apply(null, seri.map(function (s) { return s.data[i] || 0; }))) * r.height / tinggi)) + 'px'; tip.classList.add('tampil');
      if (sil) { sil.setAttribute('x1', X(i)); sil.setAttribute('x2', X(i)); sil.setAttribute('opacity', 1); }
      MR.qsa('.gr-batang', sv).forEach(function (b) { b.classList.toggle('redup-b', b.dataset.i != i); });
    };
    var sembunyi = function () { tip.classList.remove('tampil'); if (sil) sil.setAttribute('opacity', 0); MR.qsa('.gr-batang', sv).forEach(function (b) { b.classList.remove('redup-b'); }); };
    sv.addEventListener('mousemove', tunjuk); sv.addEventListener('touchstart', tunjuk, { passive: true }); sv.addEventListener('mouseleave', sembunyi);
    if (jenis === 'garis') MR.animasiGaris(el);
  };
  function batangPath(x, y, w, h, bulat) { var r = Math.min(4, w / 2, h); if (!bulat || h < 1) return 'M' + x + ' ' + (y + h) + 'V' + y + 'H' + (x + w) + 'V' + (y + h) + 'Z'; return 'M' + x + ' ' + (y + h) + 'V' + (y + r) + 'Q' + x + ' ' + y + ' ' + (x + r) + ' ' + y + 'H' + (x + w - r) + 'Q' + (x + w) + ' ' + y + ' ' + (x + w) + ' ' + (y + r) + 'V' + (y + h) + 'Z'; }
  K.spark = function (data, warna) {
    data = (data || []).map(Number); if (data.length < 2) return '';
    var mx = Math.max.apply(null, data), mn = Math.min.apply(null, data), d = data.map(function (v, i) { return (i ? 'L' : 'M') + (i * 110 / (data.length - 1)).toFixed(1) + ' ' + (34 - (mx === mn ? 15 : (v - mn) / (mx - mn) * 30)).toFixed(1); }).join('');
    return '<svg class="spark" viewBox="-2 -2 114 40" aria-hidden="true"><path d="' + d + '" stroke="' + (warna || 'var(--ok)') + '"/><circle cx="110" cy="' + (34 - (mx === mn ? 15 : (data[data.length - 1] - mn) / (mx - mn) * 30)) + '" r="3.5" fill="' + (warna || 'var(--ok)') + '"/></svg>';
  };
  K.ring = function (persen, ukuran, warna, tebal) {
    ukuran = ukuran || 56; tebal = tebal || 6; var r = (ukuran - tebal) / 2, kel = 2 * Math.PI * r, v = Math.max(0, Math.min(100, Number(persen) || 0));
    return '<div class="ring" style="width:' + ukuran + 'px;height:' + ukuran + 'px"><svg width="' + ukuran + '" height="' + ukuran + '"><circle class="jalur" cx="' + ukuran / 2 + '" cy="' + ukuran / 2 + '" r="' + r + '" stroke-width="' + tebal + '"/><circle class="busur" cx="' + ukuran / 2 + '" cy="' + ukuran / 2 + '" r="' + r + '" stroke-width="' + tebal + '" stroke="' + (warna || 'var(--ok)') + '" stroke-dasharray="' + kel + '" stroke-dashoffset="' + (kel * (1 - v / 100)) + '"/></svg><b>' + Math.round(v) + '%</b></div>';
  };
  K.bar = function (persen, kls) { return '<div class="bar ' + (kls || '') + '"><i style="transform:scaleX(' + Math.max(0, Math.min(1, (Number(persen) || 0) / 100)) + ')"></i></div>'; };

  /* =====================================================================
   * BERKAS: pilih + kompres gambar → base64
   * ===================================================================== */
  K.pilihBerkas = function (o) {
    o = o || {};
    return new Promise(function (ok, gagal) {
      var i = D.createElement('input'); i.type = 'file'; i.accept = o.accept || 'image/*,application/pdf';
      if (o.kamera) i.capture = 'environment';
      i.onchange = function () {
        var f = i.files[0]; if (!f) return ok(null);
        var maks = (o.maksMB || Number((Sesi.boot && Sesi.boot.setting && Sesi.boot.setting.MAKS_UNGGAH_MB) || 5)) * 1048576;
        var baca = function (blob, mime, nama) { var r = new FileReader(); r.onload = function () { var b64 = String(r.result).split(',')[1]; if (b64.length * .75 > maks) return gagal(new Error('Ukuran berkas melebihi ' + Math.round(maks / 1048576) + ' MB.')); ok({ nama: nama, mime: mime, base64: b64, ukuran: Math.round(b64.length * .75), pratinjau: /^image/.test(mime) ? r.result : '' }); }; r.onerror = function () { gagal(new Error('Berkas tidak bisa dibaca.')); }; r.readAsDataURL(blob); };
        if (/^image\/(jpeg|png|webp)$/.test(f.type) && o.kompres !== false && f.size > 350000) {
          var img = new Image(), url = URL.createObjectURL(f);
          img.onload = function () {
            var s = Math.min(1, 1600 / Math.max(img.width, img.height)), c = D.createElement('canvas'); c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
            c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
            c.toBlob(function (b) { baca(b, 'image/jpeg', f.name.replace(/\.\w+$/, '') + '.jpg'); }, 'image/jpeg', .82);
          };
          img.onerror = function () { baca(f, f.type, f.name); };
          img.src = url;
        } else baca(f, f.type, f.name);
      };
      i.click();
    });
  };

  /* =====================================================================
   * MEDIA: tautan pratinjau & unduh dari 'yt:' / 'drive:' / 'gdoc:' / 'url:'
   * ===================================================================== */
  K.media = function (ref) {
    var s = String(ref || ''), p = s.indexOf(':'), j = s.slice(0, p), v = s.slice(p + 1);
    if (j === 'yt') return { jenis: 'video', embed: 'https://www.youtube-nocookie.com/embed/' + v + '?rel=0&modestbranding=1', buka: 'https://youtu.be/' + v, thumb: 'https://i.ytimg.com/vi/' + v + '/hqdefault.jpg' };
    if (j === 'drive') return { jenis: 'drive', embed: 'https://drive.google.com/file/d/' + v + '/preview', buka: 'https://drive.google.com/file/d/' + v + '/view', unduh: 'https://drive.google.com/uc?export=download&id=' + v, thumb: 'https://drive.google.com/thumbnail?id=' + v + '&sz=w1200' };
    if (j === 'gdoc') { var q = v.split(':'); return { jenis: 'doc', embed: 'https://docs.google.com/' + q[0] + '/d/' + q[1] + (q[0] === 'presentation' ? '/embed' : '/preview'), buka: 'https://docs.google.com/' + q[0] + '/d/' + q[1] + '/view', unduh: 'https://docs.google.com/' + q[0] + '/d/' + q[1] + '/export?format=' + (q[0] === 'presentation' ? 'pptx' : q[0] === 'spreadsheets' ? 'xlsx' : 'docx') }; }
    if (j === 'url') return { jenis: 'url', embed: '', buka: v };
    return { jenis: '', embed: '', buka: '' };
  };

  /* =====================================================================
   * QR & PDF
   * ===================================================================== */
  function muatQr() { return K.muatSkrip('js/vendor/qrcode.js').then(function () { return W.qrcode; }); }
  K.qrSvg = function (teks, ukuran) {
    return muatQr().then(function (qrcode) {
      var q = qrcode(0, 'M'); q.addData(String(teks)); q.make();
      var n = q.getModuleCount(), m = 2, sel = (ukuran || 160) / (n + m * 2), d = '';
      for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) if (q.isDark(r, c)) d += 'M' + ((c + m) * sel).toFixed(2) + ' ' + ((r + m) * sel).toFixed(2) + 'h' + sel.toFixed(2) + 'v' + sel.toFixed(2) + 'h-' + sel.toFixed(2) + 'z';
      return '<svg viewBox="0 0 ' + (ukuran || 160) + ' ' + (ukuran || 160) + '" width="' + (ukuran || 160) + '" height="' + (ukuran || 160) + '" role="img" aria-label="Kode QR"><rect width="100%" height="100%" fill="#fff"/><path d="' + d + '" fill="#2B2230"/></svg>';
    });
  };
  function qrKePdf(doc, teks, x, y, ukuran) {
    var q = W.qrcode(0, 'M'); q.addData(String(teks)); q.make();
    var n = q.getModuleCount(), s = ukuran / n; doc.setFillColor(43, 34, 48);
    for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) if (q.isDark(r, c)) doc.rect(x + c * s, y + r * s, s + .02, s + .02, 'F');
  }
  K.terbilang = function (n) {
    n = Math.floor(Math.abs(Number(n) || 0));
    var s = ['', 'satu', 'dua', 'tiga', 'empat', 'lima', 'enam', 'tujuh', 'delapan', 'sembilan', 'sepuluh', 'sebelas'];
    var f = function (x) { return x < 12 ? s[x] : x < 20 ? f(x - 10) + ' belas' : x < 100 ? f(Math.floor(x / 10)) + ' puluh ' + f(x % 10) : x < 200 ? 'seratus ' + f(x - 100) : x < 1000 ? f(Math.floor(x / 100)) + ' ratus ' + f(x % 100) : x < 2000 ? 'seribu ' + f(x - 1000) : x < 1e6 ? f(Math.floor(x / 1000)) + ' ribu ' + f(x % 1000) : x < 1e9 ? f(Math.floor(x / 1e6)) + ' juta ' + f(x % 1e6) : f(Math.floor(x / 1e9)) + ' miliar ' + f(x % 1e9); };
    var t = f(n).replace(/\s+/g, ' ').trim(); return (t ? t.charAt(0).toUpperCase() + t.slice(1) : 'Nol') + ' rupiah';
  };
  K.urlApp = function () { return location.origin + location.pathname.replace(/index\.html$/, ''); };
  K.pdfKuitansi = function (k) {
    return Promise.all([muatPdf(), muatQr()]).then(function (r) {
      var jsPDF = r[0], doc = new jsPDF({ unit: 'mm', format: 'a5' }), W2 = 148, m = 12, y = 14, b = k.bimbel || {};
      var url = K.urlApp() + '#/kuitansi/' + k.kode;
      doc.setFillColor(58, 48, 66); doc.rect(0, 0, W2, 30, 'F');
      doc.setTextColor(255); doc.setFont('helvetica', 'bold'); doc.setFontSize(15); doc.text(b.NAMA_BIMBEL || 'BelajarKu', m, y + 2);
      doc.setFont('helvetica', 'normal'); doc.setFontSize(8); doc.text([b.CABANG || '', b.ALAMAT || '', b.TELEPON ? 'Telp/WA ' + b.TELEPON : ''].filter(String).join(' · ').slice(0, 95), m, y + 8);
      doc.setFontSize(9); doc.setFont('helvetica', 'bold'); doc.text('KUITANSI PEMBAYARAN', W2 - m, y + 2, { align: 'right' }); doc.setFont('helvetica', 'normal'); doc.text(k.no, W2 - m, y + 8, { align: 'right' });
      doc.setTextColor(43, 34, 48); y = 40;
      var baris = function (a, v) { doc.setFontSize(9); doc.setTextColor(110); doc.text(a, m, y); doc.setTextColor(43, 34, 48); doc.text(String(v || '-'), m + 34, y); y += 6; };
      baris('Tanggal', K.tglJam(k.tanggal)); baris('Diterima dari', (k.nama_wali ? k.nama_wali + ' (wali)' : '-')); baris('Untuk siswa', k.nama + ' · NIS ' + (k.nis || '-')); baris('Kelas / Paket', k.kelas + ' · ' + k.nama_paket); baris('Metode', k.metode + (k.no_referensi ? ' · Ref ' + k.no_referensi : ''));
      y += 2; doc.setDrawColor(226, 216, 234); doc.line(m, y, W2 - m, y); y += 6;
      doc.setFont('helvetica', 'bold'); doc.setFontSize(9); doc.text('Rincian', m, y); doc.text('Jumlah', W2 - m, y, { align: 'right' }); doc.setFont('helvetica', 'normal'); y += 6;
      k.items.forEach(function (it) { doc.text(doc.splitTextToSize(it.nama_tagihan + (it.potongan ? ' (potongan ' + K.rp(it.potongan) + ')' : ''), 90), m, y); doc.text(K.rp(it.nominal), W2 - m, y, { align: 'right' }); y += 6; });
      if (k.kelebihan) { doc.text('Kelebihan transfer', m, y); doc.text(K.rp(k.kelebihan), W2 - m, y, { align: 'right' }); y += 6; }
      doc.line(m, y - 2, W2 - m, y - 2); y += 4;
      doc.setFont('helvetica', 'bold'); doc.setFontSize(12); doc.text('TOTAL', m, y); doc.text(K.rp(k.total), W2 - m, y, { align: 'right' }); y += 6;
      doc.setFont('helvetica', 'italic'); doc.setFontSize(8.5); doc.text(doc.splitTextToSize('Terbilang: ' + K.terbilang(k.total), W2 - 2 * m), m, y); y += 12;
      qrKePdf(doc, url, m, y, 30);
      doc.setFont('helvetica', 'normal'); doc.setFontSize(8); doc.setTextColor(90);
      doc.text(doc.splitTextToSize('Kuitansi digital sah tanpa tanda tangan basah. Pindai QR atau buka tautan berikut untuk memeriksa keasliannya:', W2 - 2 * m - 36), m + 36, y + 4);
      doc.setTextColor(88, 59, 104); doc.text(doc.splitTextToSize(url, W2 - 2 * m - 36), m + 36, y + 16);
      doc.setTextColor(90); doc.text('Diverifikasi oleh: ' + (k.diverifikasi_oleh || '-'), m + 36, y + 27);
      doc.save('Kuitansi ' + k.no + '.pdf');
    });
  };
  K.pdfRapor = function (r) {
    return Promise.all([muatPdf(), muatQr()]).then(function (x) {
      var jsPDF = x[0], doc = new jsPDF({ unit: 'mm', format: 'a4' }), W2 = 210, m = 16, y = 18, b = r.bimbel || {}, s = r.siswa;
      var cekHal = function (t) { if (y + t > 282) { doc.addPage(); y = 18; } };
      doc.setFillColor(58, 48, 66); doc.rect(0, 0, W2, 34, 'F'); doc.setTextColor(255); doc.setFont('helvetica', 'bold'); doc.setFontSize(17); doc.text('Rapor Ringkas Belajar', m, 16);
      doc.setFontSize(10); doc.setFont('helvetica', 'normal'); doc.text((b.NAMA_BIMBEL || 'BelajarKu') + ' · ' + (b.SEMESTER || ''), m, 24); doc.text('Periode ' + K.tgl(r.dari) + ' – ' + K.tgl(r.sampai), m, 29.5);
      doc.setTextColor(43, 34, 48); y = 46;
      doc.setFont('helvetica', 'bold'); doc.setFontSize(13); doc.text(s.nama, m, y); doc.setFont('helvetica', 'normal'); doc.setFontSize(9.5); doc.text('NIS ' + (s.nis || '-') + ' · ' + s.jenjang + ' Kelas ' + s.kelas + ' · ' + s.nama_paket + (s.asal_sekolah ? ' · ' + s.asal_sekolah : ''), m, y + 6); y += 16;
      var judul = function (t) { cekHal(14); doc.setFillColor(240, 230, 200); doc.roundedRect(m, y - 5, W2 - 2 * m, 8, 2, 2, 'F'); doc.setFont('helvetica', 'bold'); doc.setFontSize(10.5); doc.text(t, m + 3, y); doc.setFont('helvetica', 'normal'); doc.setFontSize(9.5); y += 9; };
      judul('Kehadiran'); var p = r.presensi; doc.text('Hadir ' + p.Hadir + ' · Izin ' + p.Izin + ' · Sakit ' + p.Sakit + ' · Alfa ' + p.Alfa + ' — tingkat kehadiran ' + p.persen + '% dari ' + p.total + ' pertemuan.', m, y); y += 10;
      judul('Rata-rata nilai per mata pelajaran');
      if (!r.mapel.length) { doc.text('Belum ada nilai.', m, y); y += 8; }
      r.mapel.forEach(function (mp) { cekHal(8); doc.text(mp.mapel, m, y); doc.text(String(mp.rata), m + 95, y); doc.setFillColor(217, 210, 238); doc.rect(m + 110, y - 3, 60, 3.5, 'F'); doc.setFillColor(126, 91, 166); doc.rect(m + 110, y - 3, 60 * Math.min(1, mp.rata / 100), 3.5, 'F'); doc.text((mp.naik >= 0 ? '+' : '') + mp.naik, W2 - m, y, { align: 'right' }); y += 7; });
      y += 2; judul('Riwayat nilai');
      r.nilai.slice(-12).forEach(function (n) { cekHal(7); doc.text(K.tgl(n.tanggal), m, y); doc.text(doc.splitTextToSize(n.nama_ujian + ' · ' + n.mapel + (n.bab ? ' (' + n.bab + ')' : ''), 105)[0], m + 30, y); doc.text(n.skor + '/' + n.skor_maks, W2 - m, y, { align: 'right' }); y += 6; });
      if (!r.nilai.length) { doc.text('Belum ada nilai pada periode ini.', m, y); y += 7; }
      if (r.lemah.length) { y += 2; judul('Bab yang perlu diperkuat'); r.lemah.forEach(function (l) { cekHal(7); doc.text('• ' + l.bab + ' (rata-rata ' + l.rata + ')', m, y); y += 6; }); }
      if (r.belajar.length) { y += 2; judul('Progres portal belajar'); r.belajar.forEach(function (bl) { cekHal(7); doc.text(bl.seri + ' (' + bl.mapel + ')', m, y); doc.text(bl.selesai + '/' + bl.total + ' · ' + bl.persen + '%', W2 - m, y, { align: 'right' }); y += 6; }); }
      if (r.jurnal.length) { y += 2; judul('Catatan pembelajaran terbaru'); r.jurnal.forEach(function (j) { cekHal(7); doc.text(K.tgl(j.tanggal) + ' — ' + doc.splitTextToSize(j.topik || '-', 140)[0], m, y); y += 6; }); }
      cekHal(40); y += 6; qrKePdf(doc, r.kode, m, y, 26);
      doc.setFontSize(8.5); doc.setTextColor(110); doc.text(['Kode dokumen: ' + r.kode, 'Dibuat otomatis ' + K.tglJam(r.dibuat) + ' oleh sistem ' + (b.NAMA_BIMBEL || 'BelajarKu') + '.'], m + 32, y + 8);
      doc.save('Rapor ' + s.nama + ' ' + r.sampai + '.pdf');
    });
  };

  /* pemindai QR (kamera via BarcodeDetector; cadangan: ketik kode) */
  K.pindaiQR = function (judul) {
    return new Promise(function (selesai) {
      var stream = null, jalan = true, bisa = 'BarcodeDetector' in W;
      var m = MR.UI.modal({ judul: judul || 'Pindai QR', sempit: true, isi: (bisa ? '<div class="pemutar" style="aspect-ratio:1"><video playsinline muted style="width:100%;height:100%;object-fit:cover"></video></div><p class="redup" style="margin:10px 0">Arahkan kamera ke kode QR di kelas.</p>' : '<div class="catatan warn">' + K.ikon('info') + '<span>Browser ini belum mendukung pemindai kamera. Tempel kode QR di bawah.</span></div>') +
        '<div class="fld" style="margin-top:10px"><label>Atau ketik/tempel kode</label><input class="inp" data-kode placeholder="BKQ1.JDW00001.2026-11-29.xxxx"></div>',
        kaki: '<button type="button" class="btn" data-tutup>Batal</button><button type="button" class="btn putih" data-ok>Gunakan kode</button>', saatTutup: function (v) { jalan = false; if (stream) stream.getTracks().forEach(function (t) { t.stop(); }); selesai(typeof v === 'string' ? v : null); } });
      m.el.querySelector('[data-ok]').onclick = function () { var v = m.el.querySelector('[data-kode]').value.trim(); if (v) m.tutup(v); };
      if (!bisa || !navigator.mediaDevices) return;
      var det = new W.BarcodeDetector({ formats: ['qr_code'] }), vid = m.el.querySelector('video');
      navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } }).then(function (s) {
        stream = s; vid.srcObject = s; vid.play();
        (function lihat() { if (!jalan) return; det.detect(vid).then(function (r) { if (r.length && r[0].rawValue) m.tutup(r[0].rawValue); else setTimeout(lihat, 250); }).catch(function () { setTimeout(lihat, 400); }); })();
      }).catch(function () { MR.UI.toast('Kamera tidak bisa dibuka. Ketik kode secara manual.', 'warn'); });
    });
  };
  K.salin = function (teks, label) { (navigator.clipboard ? navigator.clipboard.writeText(teks) : Promise.reject()).then(function () { MR.UI.toast((label || 'Teks') + ' tersalin.', 'ok'); }, function () { W.prompt('Salin teks berikut:', teks); }); };
  K.unduhCsv = function (nama, rows) {
    var kol = Object.keys(rows[0] || {}); var csv = [kol.join(',')].concat(rows.map(function (r) { return kol.map(function (k) { return '"' + String(r[k] == null ? '' : r[k]).replace(/"/g, '""') + '"'; }).join(','); })).join('\n');
    var a = D.createElement('a'); a.href = URL.createObjectURL(new Blob(['﻿' + csv], { type: 'text/csv' })); a.download = nama + '.csv'; a.click();
  };
  K.bacaTabelBerkas = function () {
    return new Promise(function (ok, gagal) {
      var i = D.createElement('input'); i.type = 'file'; i.accept = '.csv,.xlsx,.xls';
      i.onchange = function () {
        var f = i.files[0]; if (!f) return ok(null);
        K.muatSkrip('js/vendor/xlsx.mini.min.js').then(function () {
          var r = new FileReader();
          r.onload = function () { try { var wb = XLSX.read(r.result, { type: 'array' }), ws = wb.Sheets[wb.SheetNames[0]]; var rows = XLSX.utils.sheet_to_json(ws, { defval: '', raw: false }); ok(rows.map(function (o) { var x = {}; Object.keys(o).forEach(function (k) { x[String(k).trim().toLowerCase().replace(/\s+/g, '_')] = o[k]; }); return x; })); } catch (x) { gagal(new Error('Berkas tidak bisa dibaca. Gunakan template yang disediakan.')); } };
          r.readAsArrayBuffer(f);
        }, gagal);
      };
      i.click();
    });
  };
})(window, document);
