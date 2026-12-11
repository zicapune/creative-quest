/* =====================================================================
   ZICA CREATIVE QUEST — visuals.js
   Original animated SVG visuals for every question (no image files).
   Palette = the ZICA Pune deck's "viewport" theme:
   graphite · keyframe amber · selection orange · active cyan.
   Use in the Questions sheet → Asset column as  svg:<name>
   Or put an https:// image / GIF / .mp4 URL there instead.
   ===================================================================== */
var CQVisuals = (function () {
  'use strict';

  var INK = '#0d0e13', P2 = '#15171f', P3 = '#1d2030', LINE = '#2b2f42', TXT = '#eceef4', MUTE = '#8d93a8',
      KEY = '#ffb547', SEL = '#ff7a1a', ACT = '#5ce1e6', NO = '#ff5c6c', MONO = "'JetBrains Mono', ui-monospace, monospace";
  var uid = 0;
  function id(p) { uid += 1; return 'v' + p + uid; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function wrap(inner) { return '<svg class="viz" viewBox="0 0 400 240" role="img" aria-label="" xmlns="http://www.w3.org/2000/svg">' + inner + '</svg>'; }
  function badge(x, y, t) {
    return '<rect x="' + (x - 14) + '" y="' + (y - 14) + '" width="28" height="28" rx="8" fill="' + P3 + '" stroke="' + KEY + '" stroke-width="1.5"/>' +
      '<text x="' + x + '" y="' + (y + 5) + '" text-anchor="middle" font-family="' + MONO + '" font-size="14" font-weight="700" fill="' + KEY + '">' + t + '</text>';
  }
  function label(x, y, t, fill, anchor, size) {
    return '<text x="' + x + '" y="' + y + '" text-anchor="' + (anchor || 'middle') + '" font-family="' + MONO + '" font-size="' + (size || 11) + '" fill="' + (fill || MUTE) + '">' + t + '</text>';
  }
  function floor(y0, color, op) { // viewport floor grid, converging to a horizon
    var g = '<g stroke="' + (color || ACT) + '" stroke-opacity="' + (op || 0.18) + '" stroke-width="1">';
    for (var i = -10; i <= 10; i++) g += '<line x1="' + (200 + i * 14) + '" y1="' + y0 + '" x2="' + (200 + i * 70) + '" y2="240"/>';
    [0, 6, 14, 26, 42, 62].forEach(function (d) { g += '<line x1="0" y1="' + (y0 + d) + '" x2="400" y2="' + (y0 + d) + '"/>'; });
    return g + '</g>';
  }
  function smooth(pts) { // Catmull-Rom → cubic segments
    var d = '';
    for (var i = 0; i < pts.length - 1; i++) {
      var p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
      d += ' C' + (p1[0] + (p2[0] - p0[0]) / 6).toFixed(1) + ' ' + (p1[1] + (p2[1] - p0[1]) / 6).toFixed(1) + ' ' +
        (p2[0] - (p3[0] - p1[0]) / 6).toFixed(1) + ' ' + (p2[1] - (p3[1] - p1[1]) / 6).toFixed(1) + ' ' + p2[0].toFixed(1) + ' ' + p2[1].toFixed(1);
    }
    return d;
  }
  function radial(idv, stops, cx, cy) {
    return '<radialGradient id="' + idv + '" cx="' + (cx || 0.35) + '" cy="' + (cy || 0.3) + '" r=".8">' +
      stops.map(function (s) { return '<stop offset="' + s[0] + '" stop-color="' + s[1] + '"/>'; }).join('') + '</radialGradient>';
  }

  var V = {};

  /* ================================================================ SET A */

  /* A01 — Blender-style viewport, wireframe cube orbiting (selection outline) */
  V.viewport = function () {
    var frames = [], N = 48;
    var vs = [[-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1], [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]];
    var E = [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]];
    var tilt = -0.42;
    for (var f = 0; f <= N; f++) {
      var a = f / N * Math.PI * 2;
      var P = vs.map(function (v) {
        var x = v[0] * Math.cos(a) + v[2] * Math.sin(a), z = -v[0] * Math.sin(a) + v[2] * Math.cos(a), y = v[1];
        var y2 = y * Math.cos(tilt) - z * Math.sin(tilt), z2 = y * Math.sin(tilt) + z * Math.cos(tilt);
        var s = 260 / (z2 + 6);
        return [200 + x * s, 112 + y2 * s];
      });
      frames.push(E.map(function (e) { return 'M' + P[e[0]][0].toFixed(1) + ' ' + P[e[0]][1].toFixed(1) + 'L' + P[e[1]][0].toFixed(1) + ' ' + P[e[1]][1].toFixed(1); }).join(''));
    }
    var d = frames.join(';');
    return wrap(
      '<rect width="400" height="240" fill="#14161e"/>' + floor(150, ACT, 0.16) +
      '<line x1="0" y1="198" x2="400" y2="198" stroke="' + NO + '" stroke-opacity=".45"/>' +
      '<line x1="200" y1="150" x2="200" y2="240" stroke="#7ddc5a" stroke-opacity=".45"/>' +
      '<path d="' + frames[0] + '" fill="none" stroke="' + SEL + '" stroke-width="2.2" stroke-linejoin="round"><animate attributeName="d" dur="14s" repeatCount="indefinite" values="' + d + '"/></path>' +
      '<g transform="translate(360 40)"><circle r="20" fill="' + P3 + '" opacity=".8"/>' +
      '<line x1="0" y1="0" x2="14" y2="5" stroke="' + NO + '" stroke-width="2.5"/><circle cx="14" cy="5" r="4" fill="' + NO + '"/>' +
      '<line x1="0" y1="0" x2="-6" y2="-14" stroke="#7ddc5a" stroke-width="2.5"/><circle cx="-6" cy="-14" r="4" fill="#7ddc5a"/>' +
      '<line x1="0" y1="0" x2="-9" y2="9" stroke="#4d8dff" stroke-width="2.5"/><circle cx="-9" cy="9" r="4" fill="#4d8dff"/></g>' +
      label(14, 22, 'User Perspective', MUTE, 'start') + label(14, 36, '(1) Collection | Cube', TXT, 'start'));
  };

  /* A02 — 2D vs 3D */
  V.dims = function () {
    return wrap(
      '<ellipse cx="110" cy="182" rx="56" ry="8" fill="#000" opacity=".4"/>' +
      '<rect x="62" y="70" width="96" height="96" rx="3" fill="' + SEL + '"/>' +
      '<ellipse cx="290" cy="182" rx="62" ry="10" fill="#000" opacity=".5"/>' +
      '<polygon points="290,58 344,86 290,114 236,86" fill="#ffd08a"/>' +
      '<polygon points="236,86 290,114 290,176 236,148" fill="' + KEY + '"/>' +
      '<polygon points="290,114 344,86 344,148 290,176" fill="#c06a12"/>' +
      badge(110, 212, 'A') + badge(290, 212, 'B'));
  };

  /* A03 — squash & stretch */
  V.ball = function () {
    var g = id('b');
    return wrap('<defs>' + radial(g, [[0, '#ffe6bf'], [0.35, KEY], [1, '#b8460a']]) + '</defs>' +
      floor(150, ACT, 0.1) +
      '<line x1="40" y1="212" x2="360" y2="212" stroke="' + LINE + '" stroke-width="2"/>' +
      '<ellipse class="v-ball-shadow" cx="200" cy="214" rx="30" ry="5" fill="#000"/>' +
      '<circle class="v-ball" cx="200" cy="186" r="26" fill="url(#' + g + ')"/>');
  };

  /* A04 — storyboard */
  V.board = function () {
    var paper = '#eceef4', pen = '#1d2030';
    function panel(x, n, art) {
      return '<rect x="' + x + '" y="52" width="104" height="80" rx="4" fill="' + paper + '"/>' +
        badge(x + 14, 34, n) +
        '<g fill="none" stroke="' + pen + '" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">' + art + '</g>' +
        '<rect x="' + x + '" y="146" width="88" height="6" rx="3" fill="' + LINE + '"/>' +
        '<rect x="' + x + '" y="160" width="62" height="6" rx="3" fill="' + LINE + '"/>';
    }
    var p1 = '<line x1="30" y1="118" x2="116" y2="118"/><rect x="70" y="84" width="34" height="34"/><polyline points="66,86 87,68 108,86"/>' +
      '<circle cx="44" cy="88" r="6"/><line x1="44" y1="94" x2="44" y2="108"/><line x1="44" y1="108" x2="38" y2="118"/><line x1="44" y1="108" x2="50" y2="118"/><line x1="36" y1="99" x2="52" y2="99"/>';
    var p2 = '<circle cx="200" cy="96" r="30"/><circle cx="189" cy="90" r="3" fill="' + pen + '"/><circle cx="211" cy="90" r="3" fill="' + pen + '"/><path d="M186 106 q14 12 28 0"/><path d="M174 80 q26 -26 52 0"/>';
    var p3 = '<circle cx="334" cy="76" r="6"/><line x1="334" y1="82" x2="326" y2="100"/><line x1="326" y1="100" x2="338" y2="118"/><line x1="326" y1="100" x2="314" y2="112"/><line x1="331" y1="89" x2="344" y2="96"/><line x1="331" y1="89" x2="318" y2="86"/>' +
      '<line x1="296" y1="80" x2="310" y2="80"/><line x1="292" y1="92" x2="308" y2="92"/><line x1="296" y1="104" x2="308" y2="104"/><line x1="292" y1="122" x2="370" y2="122"/>';
    var arrow = function (x) { return '<path d="M' + x + ' 92 l8 0 m-4 -5 l5 5 -5 5" fill="none" stroke="' + KEY + '" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>'; };
    return wrap(panel(20, '1', p1) + panel(148, '2', p2) + panel(276, '3', p3) + arrow(130) + arrow(258) +
      label(200, 210, 'SC 04 — 3 panels', MUTE));
  };

  /* A05 — key light direction */
  V.light = function () {
    var g = id('l'), f = id('f');
    return wrap('<defs>' + radial(g, [[0, '#ffffff'], [0.1, '#fff1d6'], [0.42, '#e0904a'], [0.8, '#4a2410'], [1, '#1b0f08']], 0.3, 0.26) +
      '<filter id="' + f + '" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="7"/></filter></defs>' +
      '<rect x="0" y="160" width="400" height="80" fill="' + P2 + '"/>' + floor(160, ACT, 0.08) +
      '<ellipse cx="236" cy="184" rx="92" ry="15" fill="#000" opacity=".8" filter="url(#' + f + ')" transform="rotate(8 236 184)"/>' +
      '<circle cx="180" cy="116" r="64" fill="url(#' + g + ')"/>');
  };

  /* A06 — keyframes (the deck's timeline) */
  V.keys = function () {
    var ticks = '', x;
    for (var i = 0; i < 24; i++) {
      x = 60 + i * (280 / 23);
      ticks += '<line x1="' + x.toFixed(1) + '" y1="' + (i % 4 === 0 ? 186 : 190) + '" x2="' + x.toFixed(1) + '" y2="198" stroke="#4a4f66" stroke-width="1.2"/>';
    }
    var ghosts = '';
    [0.12, 0.3, 0.5, 0.7, 0.88].forEach(function (t) { ghosts += '<circle cx="' + (60 + t * 280) + '" cy="96" r="5" fill="' + ACT + '" opacity=".25"/>'; });
    function diamond(cx) { return '<rect x="' + (cx - 7) + '" y="164" width="14" height="14" transform="rotate(45 ' + cx + ' 171)" fill="' + KEY + '"/>'; }
    return wrap(
      '<line x1="60" y1="96" x2="340" y2="96" stroke="' + LINE + '" stroke-width="1.5" stroke-dasharray="4 6"/>' + ghosts +
      '<circle cx="60" cy="96" r="22" fill="none" stroke="' + KEY + '" stroke-width="1.5" stroke-dasharray="4 4"/>' +
      '<circle cx="340" cy="96" r="22" fill="none" stroke="' + KEY + '" stroke-width="1.5" stroke-dasharray="4 4"/>' +
      '<g class="v-key-move"><circle cx="60" cy="96" r="18" fill="' + SEL + '"/><circle cx="54" cy="90" r="6" fill="#ffd08a" opacity=".85"/></g>' +
      '<rect x="40" y="156" width="320" height="48" rx="8" fill="' + P2 + '" stroke="' + LINE + '"/>' + ticks + diamond(60) + diamond(340) +
      label(60, 226, '1', TXT, 'middle', 13) + label(340, 226, '24', TXT, 'middle', 13) + label(200, 226, 'frames', MUTE) +
      '<g class="v-key-move"><line x1="60" y1="150" x2="60" y2="206" stroke="' + ACT + '" stroke-width="2"/><polygon points="54,146 66,146 60,154" fill="' + ACT + '"/></g>');
  };

  /* A07 — Rubin's vase */
  V.vase = function () {
    var half = [[12, 76], [32, 70], [56, 60], [74, 55], [86, 62], [110, 34], [124, 52], [134, 45], [142, 51], [150, 46], [164, 58], [180, 45], [198, 60], [228, 72]];
    var right = half.map(function (p) { return [200 + p[1], p[0]]; });
    var left = half.slice().reverse().map(function (p) { return [200 - p[1], p[0]]; });
    var d = 'M' + right[0][0] + ' ' + right[0][1] + smooth(right) + ' L' + left[0][0] + ' ' + left[0][1] + smooth(left) + ' Z';
    return wrap('<rect x="92" y="10" width="216" height="220" rx="10" fill="' + INK + '" stroke="' + LINE + '"/><path d="' + d + '" fill="' + TXT + '"/>');
  };

  /* A08 — compositing */
  V.layers = function () {
    function castle(x, y, s) {
      return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')" fill="#07080c">' +
        '<rect x="8" y="30" width="88" height="40"/><rect x="0" y="12" width="22" height="58"/><rect x="82" y="12" width="22" height="58"/><rect x="40" y="2" width="24" height="68"/>' +
        '<rect x="0" y="6" width="6" height="8"/><rect x="8" y="6" width="6" height="8"/><rect x="16" y="6" width="6" height="8"/>' +
        '<rect x="82" y="6" width="6" height="8"/><rect x="90" y="6" width="6" height="8"/><rect x="98" y="6" width="6" height="8"/>' +
        '<rect x="40" y="-4" width="6" height="8"/><rect x="49" y="-4" width="6" height="8"/><rect x="58" y="-4" width="6" height="8"/>' +
        '<rect x="47" y="48" width="10" height="22" rx="5" fill="' + KEY + '" opacity=".8"/></g>';
    }
    function sky(x, cid) {
      return '<clipPath id="' + cid + '"><rect x="' + x + '" y="70" width="104" height="80" rx="6"/></clipPath>' +
        '<g clip-path="url(#' + cid + ')"><rect x="' + x + '" y="70" width="104" height="80" fill="#1b2a44"/>' +
        '<rect x="' + x + '" y="116" width="104" height="34" fill="#5a2f1c"/><circle cx="' + (x + 80) + '" cy="88" r="9" fill="#ffd08a"/>' + castle(x + 6, 92, 0.88) + '</g>';
    }
    function actor(cx, by) { return '<g fill="#2b2f42"><circle cx="' + cx + '" cy="' + (by - 44) + '" r="9" fill="#d9a07a"/><rect x="' + (cx - 12) + '" y="' + (by - 33) + '" width="24" height="33" rx="10"/></g>'; }
    var c1 = id('c'), c2 = id('c');
    return wrap(
      '<rect x="12" y="70" width="104" height="80" rx="6" fill="#2fbf71"/>' + actor(64, 150) +
      '<text x="136" y="118" text-anchor="middle" font-size="26" font-weight="800" fill="' + KEY + '">+</text>' + sky(148, c1) +
      '<text x="270" y="118" text-anchor="middle" font-size="26" font-weight="800" fill="' + KEY + '">=</text>' + sky(284, c2) + actor(336, 150) +
      '<rect x="284" y="70" width="104" height="80" rx="6" fill="none" stroke="' + KEY + '" stroke-width="2"/>' +
      label(64, 174, 'footage') + label(200, 174, 'CGI plate') + label(336, 174, 'final shot', KEY));
  };

  /* A09 — anticipation */
  V.jump = function () {
    return wrap(floor(150, ACT, 0.12) +
      '<line x1="60" y1="206" x2="340" y2="206" stroke="' + LINE + '" stroke-width="2"/>' +
      '<ellipse class="v-jump-shadow" cx="200" cy="208" rx="34" ry="5" fill="#000"/>' +
      '<g class="v-jump"><rect x="172" y="132" width="56" height="74" rx="28" fill="' + ACT + '"/>' +
      '<rect x="178" y="138" width="20" height="40" rx="10" fill="#c6f7f8" opacity=".5"/>' +
      '<circle cx="190" cy="160" r="7" fill="#fff"/><circle cx="210" cy="160" r="7" fill="#fff"/>' +
      '<circle cx="192" cy="161" r="3.2" fill="' + INK + '"/><circle cx="212" cy="161" r="3.2" fill="' + INK + '"/>' +
      '<path d="M193 178 q7 5 14 0" fill="none" stroke="' + INK + '" stroke-width="2.4" stroke-linecap="round"/></g>');
  };

  /* A10 — rig */
  V.rig = function () {
    var mesh = 'stroke="#2b2f42" stroke-width="22" stroke-linecap="round" fill="none"';
    var bone = 'stroke="' + SEL + '" stroke-width="3" stroke-linecap="round" fill="none"';
    function j(x, y) { return '<circle cx="' + x + '" cy="' + y + '" r="5" fill="' + KEY + '" stroke="' + INK + '" stroke-width="2"/>'; }
    return wrap(floor(170, ACT, 0.1) +
      '<g ' + mesh + '><line x1="200" y1="84" x2="200" y2="146"/><line x1="168" y1="90" x2="150" y2="124"/><line x1="150" y1="124" x2="142" y2="156"/>' +
      '<line x1="190" y1="148" x2="184" y2="184"/><line x1="184" y1="184" x2="180" y2="218"/><line x1="210" y1="148" x2="216" y2="184"/><line x1="216" y1="184" x2="220" y2="218"/>' +
      '<line x1="168" y1="90" x2="232" y2="90"/></g><circle cx="200" cy="52" r="22" fill="#2b2f42"/>' +
      '<g class="v-arm"><line x1="232" y1="90" x2="252" y2="122" ' + mesh + '/><line x1="252" y1="122" x2="262" y2="154" ' + mesh + '/>' +
      '<line x1="232" y1="90" x2="252" y2="122" ' + bone + '/><line x1="252" y1="122" x2="262" y2="154" ' + bone + '/>' + j(252, 122) + j(262, 154) + '</g>' +
      '<g ' + bone + '><line x1="200" y1="52" x2="200" y2="80"/><line x1="200" y1="80" x2="200" y2="146"/>' +
      '<line x1="200" y1="88" x2="168" y2="90"/><line x1="200" y1="88" x2="232" y2="90"/><line x1="168" y1="90" x2="150" y2="124"/><line x1="150" y1="124" x2="142" y2="156"/>' +
      '<line x1="200" y1="146" x2="190" y2="148"/><line x1="200" y1="146" x2="210" y2="148"/><line x1="190" y1="148" x2="184" y2="184"/><line x1="184" y1="184" x2="180" y2="218"/>' +
      '<line x1="210" y1="148" x2="216" y2="184"/><line x1="216" y1="184" x2="220" y2="218"/></g>' +
      j(200, 52) + j(200, 80) + j(200, 112) + j(200, 146) + j(168, 90) + j(232, 90) + j(150, 124) + j(142, 156) +
      j(190, 148) + j(210, 148) + j(184, 184) + j(216, 184) + j(180, 218) + j(220, 218));
  };

  /* A11 — vanishing point */
  V.vp = function () {
    var sky = id('s'), glow = id('g'), poles = '';
    [0, 0.34, 0.58, 0.75, 0.86, 0.93].forEach(function (t) {
      var h = 92 * (1 - t) + 4, lx = 18 + (200 - 18) * t, ly = 236 + (100 - 236) * t, rx = 382 + (200 - 382) * t, w = (3.5 * (1 - t) + 0.8).toFixed(1);
      poles += '<line x1="' + lx.toFixed(1) + '" y1="' + ly.toFixed(1) + '" x2="' + lx.toFixed(1) + '" y2="' + (ly - h).toFixed(1) + '" stroke="' + ACT + '" stroke-width="' + w + '" stroke-linecap="round"/>' +
        '<line x1="' + rx.toFixed(1) + '" y1="' + ly.toFixed(1) + '" x2="' + rx.toFixed(1) + '" y2="' + (ly - h).toFixed(1) + '" stroke="' + ACT + '" stroke-width="' + w + '" stroke-linecap="round"/>';
    });
    var dashes = '';
    [[104, 108], [114, 122], [130, 144], [156, 178], [196, 232]].forEach(function (s) {
      dashes += '<line x1="200" y1="' + s[0] + '" x2="200" y2="' + s[1] + '" stroke="' + KEY + '" stroke-width="' + ((s[1] - 100) / 40 + 0.6).toFixed(1) + '" stroke-linecap="round"/>';
    });
    return wrap('<defs><linearGradient id="' + sky + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0d0e13"/><stop offset=".7" stop-color="#3a1d12"/><stop offset="1" stop-color="#c25a14"/></linearGradient>' +
      '<radialGradient id="' + glow + '" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="' + KEY + '" stop-opacity=".75"/><stop offset="1" stop-color="' + KEY + '" stop-opacity="0"/></radialGradient></defs>' +
      '<rect x="0" y="0" width="400" height="100" fill="url(#' + sky + ')"/><ellipse cx="200" cy="100" rx="120" ry="34" fill="url(#' + glow + ')"/>' +
      '<rect x="0" y="100" width="400" height="140" fill="#101219"/><polygon points="40,240 360,240 200,100" fill="#1d2030"/>' +
      '<line x1="40" y1="240" x2="200" y2="100" stroke="' + SEL + '" stroke-width="2"/><line x1="360" y1="240" x2="200" y2="100" stroke="' + SEL + '" stroke-width="2"/>' +
      '<line x1="0" y1="100" x2="400" y2="100" stroke="#4a4f66"/>' + dashes + poles +
      '<circle cx="200" cy="100" r="3.2" fill="#fff"/><circle class="v-pulse" cx="200" cy="100" r="6" fill="none" stroke="#fff" stroke-width="1.2"/>');
  };

  /* A12 — materials */
  V.mats = function () {
    var a = id('m'), b = id('m'), c = id('m'), cl = id('m');
    return wrap('<defs>' + radial(a, [[0, '#ffb894'], [0.5, '#d2582e'], [1, '#4e1a0b']], 0.38, 0.32) + radial(b, [[0, '#c6f7f8'], [0.5, '#1fa7ad'], [1, '#063539']], 0.4, 0.35) +
      '<linearGradient id="' + c + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fafaff"/><stop offset=".22" stop-color="#9ea3b8"/><stop offset=".44" stop-color="#1d2030"/>' +
      '<stop offset=".5" stop-color="#eceef4"/><stop offset=".62" stop-color="#5a5f73"/><stop offset=".85" stop-color="#262a38"/><stop offset="1" stop-color="#c0c4d2"/></linearGradient>' +
      '<clipPath id="' + cl + '"><circle cx="320" cy="108" r="44"/></clipPath></defs>' + floor(160, ACT, 0.1) +
      '<ellipse cx="80" cy="158" rx="40" ry="7" fill="#000" opacity=".55"/><ellipse cx="200" cy="158" rx="40" ry="7" fill="#000" opacity=".55"/><ellipse cx="320" cy="158" rx="40" ry="7" fill="#000" opacity=".55"/>' +
      '<circle cx="80" cy="108" r="44" fill="url(#' + a + ')"/><circle cx="200" cy="108" r="44" fill="url(#' + b + ')"/>' +
      '<ellipse cx="184" cy="88" rx="10" ry="6" fill="#fff" transform="rotate(-30 184 88)"/>' +
      '<g clip-path="url(#' + cl + ')"><rect x="270" y="60" width="100" height="100" fill="url(#' + c + ')" transform="rotate(-18 320 108)"/></g>' +
      '<circle cx="320" cy="108" r="44" fill="none" stroke="#fff" stroke-opacity=".25"/><ellipse cx="305" cy="80" rx="7" ry="3.5" fill="#fff" transform="rotate(-30 305 80)"/>' +
      label(80, 198, 'rubber', TXT, 'middle', 13) + label(200, 198, 'plastic', TXT, 'middle', 13) + label(320, 198, 'metal', TXT, 'middle', 13));
  };

  /* A13 — game engine: real-time scene */
  V.engine = function () {
    var sky = id('e');
    return wrap('<defs><linearGradient id="' + sky + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#14304a"/><stop offset="1" stop-color="#2d5b6e"/></linearGradient></defs>' +
      '<rect width="400" height="240" fill="url(#' + sky + ')"/>' +
      '<circle cx="320" cy="60" r="22" fill="#ffd08a" opacity=".9"/>' +
      '<path d="M0 200 L60 150 L110 185 L170 130 L240 190 L300 150 L400 200 L400 240 L0 240Z" fill="#1d3b4a"/>' +
      '<rect x="40" y="184" width="110" height="16" rx="3" fill="' + SEL + '"/><rect x="40" y="200" width="110" height="40" fill="#5a2f1c"/>' +
      '<rect x="190" y="150" width="70" height="12" rx="3" fill="' + SEL + '"/><rect x="290" y="118" width="64" height="12" rx="3" fill="' + SEL + '"/>' +
      '<g class="v-coin"><circle cx="322" cy="100" r="7" fill="' + KEY + '"/><circle cx="322" cy="100" r="3" fill="#fff3d6"/></g>' +
      '<g class="v-hop"><rect x="84" y="158" width="20" height="26" rx="6" fill="' + ACT + '"/><rect x="88" y="164" width="5" height="5" fill="' + INK + '"/><rect x="96" y="164" width="5" height="5" fill="' + INK + '"/></g>' +
      '<rect x="10" y="10" width="84" height="22" rx="6" fill="' + INK + '" opacity=".75"/>' + label(52, 25, '▶ PLAY', '#7ddc5a') +
      '<rect x="306" y="206" width="84" height="22" rx="6" fill="' + INK + '" opacity=".75"/>' + label(348, 221, '60 FPS', KEY));
  };

  /* A14 — palettes */
  V.palettes = function () {
    var rows = [['A', ['#0b3d91', '#1565c0', '#1e88e5', '#26c6da', '#80deea']], ['B', ['#b71c1c', '#e64a19', '#fb8c00', '#ffb300', '#ffe082']],
                ['C', ['#212121', '#424242', '#757575', '#9e9e9e', '#e0e0e0']], ['D', ['#1b5e20', '#2e7d32', '#43a047', '#26a69a', '#80cbc4']]];
    var out = '';
    rows.forEach(function (r, i) {
      var y = 34 + i * 48;
      out += badge(46, y + 18, r[0]);
      r[1].forEach(function (col, k) { out += '<rect x="' + (78 + k * 58) + '" y="' + y + '" width="52" height="36" rx="' + (k === 0 ? 8 : 3) + '" fill="' + col + '"/>'; });
    });
    return wrap(out);
  };

  /* A15 — close-up in a viewfinder */
  V.shot = function () {
    var cl = id('s');
    var corner = function (x, y, dx, dy) { return '<path d="M' + x + ' ' + (y + dy * 18) + ' L' + x + ' ' + y + ' L' + (x + dx * 18) + ' ' + y + '" fill="none" stroke="' + TXT + '" stroke-width="3" stroke-linecap="round"/>'; };
    return wrap('<defs><clipPath id="' + cl + '"><rect x="24" y="22" width="352" height="196" rx="6"/></clipPath></defs>' +
      '<rect x="24" y="22" width="352" height="196" rx="6" fill="#1d2030"/>' +
      '<g clip-path="url(#' + cl + ')"><circle cx="200" cy="150" r="118" fill="#e8a77a"/>' +
      '<path d="M82 120 Q92 20 200 24 Q308 20 318 120 Q300 70 200 64 Q100 70 82 120Z" fill="#3b2a22"/>' +
      '<ellipse cx="156" cy="128" rx="20" ry="23" fill="#fff"/><ellipse cx="244" cy="128" rx="20" ry="23" fill="#fff"/>' +
      '<circle cx="158" cy="132" r="10" fill="' + INK + '"/><circle cx="242" cy="132" r="10" fill="' + INK + '"/><circle cx="162" cy="128" r="3" fill="#fff"/><circle cx="246" cy="128" r="3" fill="#fff"/>' +
      '<path d="M130 92 Q156 78 180 92" fill="none" stroke="#3b2a22" stroke-width="7" stroke-linecap="round"/><path d="M220 92 Q244 78 270 92" fill="none" stroke="#3b2a22" stroke-width="7" stroke-linecap="round"/>' +
      '<ellipse cx="200" cy="196" rx="15" ry="19" fill="#5a2230"/><path d="M196 150 q4 10 0 16" fill="none" stroke="#c9845a" stroke-width="3" stroke-linecap="round"/></g>' +
      corner(36, 34, 1, 1) + corner(364, 34, -1, 1) + corner(36, 206, 1, -1) + corner(364, 206, -1, -1) +
      '<circle class="v-rec" cx="52" cy="50" r="5" fill="' + NO + '"/>' + label(62, 54, 'REC', TXT, 'start', 12) + label(350, 54, '00:00:12:08', TXT, 'end'));
  };

  /* A16 — rule of thirds */
  V.thirds = function () {
    var sky = id('t');
    var dots = '';
    [[133, 80], [267, 80], [133, 160], [267, 160]].forEach(function (p) { dots += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="4" fill="' + KEY + '"/>'; });
    return wrap('<defs><linearGradient id="' + sky + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b2135"/><stop offset=".65" stop-color="#7a3a1a"/><stop offset="1" stop-color="#e07a2a"/></linearGradient></defs>' +
      '<rect width="400" height="240" fill="url(#' + sky + ')"/>' +
      '<circle cx="267" cy="80" r="16" fill="#ffd08a"/>' +
      '<path d="M0 175 Q80 150 160 168 T320 160 T400 170 L400 240 L0 240Z" fill="#1d1410"/>' +
      '<path d="M0 205 Q120 186 220 200 T400 196 L400 240 L0 240Z" fill="#0d0a08"/>' +
      '<g fill="#0d0a08"><rect x="131" y="118" width="5" height="52"/><circle cx="133" cy="112" r="18"/><circle cx="122" cy="124" r="12"/><circle cx="145" cy="124" r="12"/></g>' +
      '<g stroke="' + ACT + '" stroke-opacity=".75" stroke-width="1.2" stroke-dasharray="5 5"><line x1="133" y1="0" x2="133" y2="240"/><line x1="267" y1="0" x2="267" y2="240"/><line x1="0" y1="80" x2="400" y2="80"/><line x1="0" y1="160" x2="400" y2="160"/></g>' + dots);
  };


  /* A18 — colour wheel, complementary pair */
  V.wheel = function () {
    var cols = ['#ff3b30', '#ff7a1a', '#ffb547', '#ffe14d', '#a5d63f', '#3dbd5d', '#1fb5a7', '#2a8fd6', '#2f5bdb', '#6a4ce0', '#a63ec9', '#e0397d'];
    var out = '', cx = 200, cy = 118, R = 92, r = 44;
    cols.forEach(function (c, i) {
      var a0 = (i / 12) * Math.PI * 2 - Math.PI / 2 - Math.PI / 12, a1 = a0 + Math.PI / 6;
      var hi = i === 1 || i === 7;
      var RR = hi ? R + 10 : R;
      var p = function (a, rad) { return (cx + Math.cos(a) * rad).toFixed(1) + ' ' + (cy + Math.sin(a) * rad).toFixed(1); };
      out += '<path d="M' + p(a0, r) + ' L' + p(a0, RR) + ' A' + RR + ' ' + RR + ' 0 0 1 ' + p(a1, RR) + ' L' + p(a1, r) + ' A' + r + ' ' + r + ' 0 0 0 ' + p(a0, r) + 'Z" fill="' + c + '" opacity="' + (hi ? 1 : 0.35) + '" stroke="' + INK + '" stroke-width="2"/>';
    });
    var a = (1 / 12) * Math.PI * 2 - Math.PI / 2, b = (7 / 12) * Math.PI * 2 - Math.PI / 2;
    out += '<line x1="' + (cx + Math.cos(a) * 54).toFixed(1) + '" y1="' + (cy + Math.sin(a) * 54).toFixed(1) + '" x2="' + (cx + Math.cos(b) * 54).toFixed(1) + '" y2="' + (cy + Math.sin(b) * 54).toFixed(1) + '" stroke="' + TXT + '" stroke-width="2.4" stroke-dasharray="5 4" class="v-dash"/>';
    out += '<circle cx="' + cx + '" cy="' + cy + '" r="5" fill="' + TXT + '"/>';
    return wrap(out);
  };

  /* A19 — silhouette test */
  V.silhouette = function () {
    var fig = '<circle cx="200" cy="58" r="17"/>' +
      '<path d="M200 76 L196 140 L178 196 M196 140 L232 176 L222 200" stroke-width="16" stroke-linecap="round" stroke-linejoin="round" fill="none"/>' +
      '<path d="M199 86 L160 60 L146 30 M199 88 L240 104 L268 88" stroke-width="12" stroke-linecap="round" stroke-linejoin="round" fill="none"/>' +
      '<rect x="186" y="78" width="26" height="60" rx="11"/>';
    return wrap(floor(190, ACT, 0.12) +
      '<g fill="' + ACT + '" stroke="' + ACT + '">' + fig + '</g>' +
      '<g fill="' + SEL + '" stroke="' + SEL + '" opacity=".9"><path d="M146 30 l-6 -10 m6 10 l10 -6" stroke-width="5" stroke-linecap="round"/></g>' +
      '<g class="v-sil" fill="#050608" stroke="#050608">' + fig + '<path d="M146 30 l-6 -10 m6 10 l10 -6" stroke-width="5" stroke-linecap="round"/></g>' +
      label(330, 34, 'fill: black', MUTE, 'start'));
  };

  /* A20 — slow in & slow out */
  V.ease = function () {
    var ticks = '';
    for (var i = 0; i <= 10; i++) {
      var t = i / 10, e = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      var x = 70 + e * 260;
      ticks += '<line x1="' + x.toFixed(1) + '" y1="150" x2="' + x.toFixed(1) + '" y2="170" stroke="' + KEY + '" stroke-width="2"/><circle cx="' + x.toFixed(1) + '" cy="120" r="5" fill="' + ACT + '" opacity=".22"/>';
    }
    return wrap('<line x1="60" y1="160" x2="340" y2="160" stroke="' + LINE + '" stroke-width="2"/>' + ticks +
      '<circle class="v-ease" cx="70" cy="120" r="18" fill="' + SEL + '"/>' +
      label(70, 196, 'slow', MUTE) + label(200, 196, 'fast', MUTE) + label(330, 196, 'slow', MUTE));
  };

  /* A21 — arcs */
  V.arcs = function () {
    var path = 'M50 196 Q200 -20 350 196';
    var ghosts = '';
    for (var i = 1; i < 8; i++) {
      var t = i / 8, x = (1 - t) * (1 - t) * 50 + 2 * (1 - t) * t * 200 + t * t * 350, y = (1 - t) * (1 - t) * 196 + 2 * (1 - t) * t * -20 + t * t * 196;
      ghosts += '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="10" fill="' + ACT + '" opacity="' + (0.12 + i * 0.03).toFixed(2) + '"/>';
    }
    return wrap(floor(196, ACT, 0.1) + '<path d="' + path + '" fill="none" stroke="' + KEY + '" stroke-width="2" stroke-dasharray="3 7"/>' + ghosts +
      '<circle r="13" fill="' + SEL + '"><animateMotion dur="2.2s" repeatCount="indefinite" path="' + path + '" keyPoints="0;1" keyTimes="0;1" calcMode="spline" keySplines=".3 0 .7 1"/></circle>' +
      '<line x1="30" y1="198" x2="370" y2="198" stroke="' + LINE + '" stroke-width="2"/>');
  };

  /* A22 — depth of field */
  V.dof = function () {
    var b1 = id('d'), b2 = id('d'), g1 = id('d'), g2 = id('d'), g3 = id('d');
    return wrap('<defs><filter id="' + b1 + '" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="7"/></filter>' +
      '<filter id="' + b2 + '" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="4"/></filter>' +
      radial(g1, [[0, '#ffd8b0'], [0.5, SEL], [1, '#3a1608']]) + radial(g2, [[0, '#d9fbff'], [0.5, ACT], [1, '#0c3a44']]) + radial(g3, [[0, '#fff1d6'], [0.5, KEY], [1, '#4a2a06']]) + '</defs>' +
      floor(150, ACT, 0.1) +
      '<circle cx="306" cy="90" r="26" fill="url(#' + g3 + ')" filter="url(#' + b2 + ')"/>' +
      '<circle cx="196" cy="120" r="40" fill="url(#' + g2 + ')"/>' +
      '<circle cx="80" cy="168" r="60" fill="url(#' + g1 + ')" filter="url(#' + b1 + ')"/>' +
      '<g fill="none" stroke="' + KEY + '" stroke-width="2.2" class="v-focus"><path d="M144 68 h-8 v14 M248 68 h8 v14 M144 172 h-8 v-14 M248 172 h8 v-14"/></g>' +
      label(196, 196, 'focus', KEY));
  };

  /* A23 — polygons */
  V.mesh = function () {
    var cx = 200, cy = 118, R = 84, lat = 6, lon = 10, pts = [], out = '';
    for (var i = 0; i <= lat; i++) {
      var phi = -Math.PI / 2 + (i / lat) * Math.PI, row = [];
      for (var j = 0; j < lon; j++) {
        var th = (j / lon) * Math.PI * 2 + 0.25;
        var x = Math.cos(phi) * Math.cos(th), z = Math.cos(phi) * Math.sin(th), y = Math.sin(phi);
        var y2 = y * Math.cos(-0.35) - z * Math.sin(-0.35), z2 = y * Math.sin(-0.35) + z * Math.cos(-0.35);
        row.push([cx + x * R, cy + y2 * R, z2]);
      }
      pts.push(row);
    }
    for (var a = 0; a < lat; a++) for (var b = 0; b < lon; b++) {
      var p = [pts[a][b], pts[a][(b + 1) % lon], pts[a + 1][(b + 1) % lon], pts[a + 1][b]];
      var z = (p[0][2] + p[1][2] + p[2][2] + p[3][2]) / 4;
      if (z < -0.05) continue;
      var hi = a === 2 && b === 3;
      out += '<polygon points="' + p.map(function (q) { return q[0].toFixed(1) + ',' + q[1].toFixed(1); }).join(' ') + '" fill="' + (hi ? SEL : '#1d2030') + '" ' +
        (hi ? 'class="v-blink" ' : '') + 'fill-opacity="' + (hi ? 0.9 : (0.35 + z * 0.4).toFixed(2)) + '" stroke="' + ACT + '" stroke-opacity=".7" stroke-width="1.1"/>';
    }
    pts.forEach(function (row) { row.forEach(function (q) { if (q[2] > -0.05) out += '<circle cx="' + q[0].toFixed(1) + '" cy="' + q[1].toFixed(1) + '" r="2" fill="' + TXT + '"/>'; }); });
    return wrap(out + label(330, 214, 'faces: 60', MUTE, 'start'));
  };

  /* A24 — UV unwrap: cube ↔ flat cross */
  V.uv = function () {
    function pips(x, y, s, n) {
      var P = { 1: [[.5, .5]], 2: [[.25, .25], [.75, .75]], 3: [[.25, .25], [.5, .5], [.75, .75]], 4: [[.25, .25], [.75, .25], [.25, .75], [.75, .75]],
        5: [[.25, .25], [.75, .25], [.5, .5], [.25, .75], [.75, .75]], 6: [[.25, .22], [.75, .22], [.25, .5], [.75, .5], [.25, .78], [.75, .78]] }[n];
      return P.map(function (p) { return '<circle cx="' + (x + p[0] * s).toFixed(1) + '" cy="' + (y + p[1] * s).toFixed(1) + '" r="' + (s * 0.08).toFixed(1) + '" fill="' + INK + '"/>'; }).join('');
    }
    var s = 40, ox = 220, oy = 40, net = '';
    [[1, 0, 1], [0, 1, 2], [1, 1, 3], [2, 1, 4], [3, 1, 5], [1, 2, 6]].forEach(function (c) {
      var x = ox + c[0] * s, y = oy + c[1] * s;
      net += '<rect x="' + x + '" y="' + y + '" width="' + s + '" height="' + s + '" fill="' + (c[2] === 3 ? KEY : TXT) + '" stroke="' + SEL + '" stroke-width="1.5"/>' + pips(x, y, s, c[2]);
    });
    var cube = '<polygon points="96,62 146,86 96,110 46,86" fill="' + TXT + '" stroke="' + SEL + '" stroke-width="1.5"/>' +
      '<polygon points="46,86 96,110 96,170 46,146" fill="#c9ccd6" stroke="' + SEL + '" stroke-width="1.5"/>' +
      '<polygon points="96,110 146,86 146,146 96,170" fill="' + KEY + '" stroke="' + SEL + '" stroke-width="1.5"/>' +
      '<circle cx="96" cy="86" r="4" fill="' + INK + '"/><circle cx="62" cy="108" r="3.4" fill="' + INK + '"/><circle cx="80" cy="148" r="3.4" fill="' + INK + '"/>' +
      '<circle cx="112" cy="116" r="3.4" fill="' + INK + '"/><circle cx="130" cy="140" r="3.4" fill="' + INK + '"/><circle cx="121" cy="128" r="3.4" fill="' + INK + '"/>';
    return wrap('<rect x="210" y="30" width="180" height="140" rx="6" fill="' + P2 + '" stroke="' + LINE + '"/>' +
      '<g class="v-uv-net">' + net + '</g><g class="v-uv-cube">' + cube + '</g>' +
      '<path d="M160 116 h36 m-8 -6 l8 6 -8 6" fill="none" stroke="' + ACT + '" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>' +
      label(96, 200, '3D model', MUTE) + label(300, 200, 'flat layout', MUTE));
  };

  /* A25 — pixel vs vector */
  V.vector = function () {
    var px = '', cx = 60, cy = 200, R = 140, step = 14;
    for (var y = 40; y < 196; y += step) for (var x = 40; x < 186; x += step) {
      var d = Math.hypot(x + step / 2 - cx, y + step / 2 - cy);
      if (d < R) px += '<rect x="' + x + '" y="' + y + '" width="' + step + '" height="' + step + '" fill="' + SEL + '" stroke="' + INK + '" stroke-width="1"/>';
    }
    var cl = id('p'), cl2 = id('p');
    return wrap('<defs><clipPath id="' + cl + '"><rect x="40" y="40" width="146" height="156" rx="6"/></clipPath><clipPath id="' + cl2 + '"><rect x="214" y="40" width="146" height="156" rx="6"/></clipPath></defs>' +
      '<rect x="40" y="40" width="146" height="156" rx="6" fill="' + P2 + '" stroke="' + LINE + '"/><g clip-path="url(#' + cl + ')">' + px + '</g>' +
      '<rect x="214" y="40" width="146" height="156" rx="6" fill="' + P2 + '" stroke="' + LINE + '"/>' +
      '<g clip-path="url(#' + cl2 + ')"><circle cx="234" cy="200" r="140" fill="' + SEL + '"/></g>' +
      '<g stroke="' + ACT + '" stroke-width="1.4" fill="none"><line x1="250" y1="62" x2="330" y2="78"/><line x1="356" y1="150" x2="340" y2="110"/></g>' +
      '<g fill="' + INK + '" stroke="' + ACT + '" stroke-width="1.6"><rect x="285" y="64" width="9" height="9"/><rect x="345" y="121" width="9" height="9"/></g>' +
      '<g fill="' + ACT + '"><circle cx="250" cy="62" r="3.5"/><circle cx="330" cy="78" r="3.5"/><circle cx="356" cy="150" r="3.5"/><circle cx="340" cy="110" r="3.5"/></g>' +
      badge(113, 222, 'A') + badge(287, 222, 'B') + label(200, 26, 'zoom 1600%', MUTE));
  };

  /* ================================================================ SET B */

  /* B01 — follow through */
  V.follow = function () {
    return wrap(floor(160, ACT, 0.12) + '<line x1="20" y1="196" x2="380" y2="196" stroke="' + LINE + '" stroke-width="2"/>' +
      '<g class="v-slide"><ellipse cx="200" cy="198" rx="40" ry="5" fill="#000" opacity=".5"/>' +
      '<g class="v-antenna"><path d="M200 120 Q202 90 210 70" fill="none" stroke="' + TXT + '" stroke-width="3" stroke-linecap="round"/><circle cx="210" cy="68" r="8" fill="' + SEL + '"/></g>' +
      '<rect x="164" y="118" width="72" height="62" rx="20" fill="' + ACT + '"/><rect x="176" y="134" width="48" height="22" rx="10" fill="' + INK + '"/>' +
      '<circle cx="190" cy="145" r="5" fill="' + KEY + '"/><circle cx="210" cy="145" r="5" fill="' + KEY + '"/>' +
      '<circle cx="180" cy="186" r="10" fill="' + P3 + '" stroke="' + TXT + '" stroke-width="2"/><circle cx="220" cy="186" r="10" fill="' + P3 + '" stroke="' + TXT + '" stroke-width="2"/></g>');
  };

  /* B02 — timing: 4 frames vs 12 frames */
  V.timing = function () {
    var a = '', b = '';
    for (var i = 0; i < 4; i++) a += '<rect x="' + (70 + i * (260 / 3) - 1) + '" y="96" width="2" height="12" fill="' + KEY + '"/>';
    for (var k = 0; k < 12; k++) b += '<rect x="' + (70 + k * (260 / 11) - 1) + '" y="186" width="2" height="12" fill="' + KEY + '"/>';
    return wrap('<line x1="60" y1="102" x2="340" y2="102" stroke="' + LINE + '" stroke-width="2"/>' + a +
      '<line x1="60" y1="192" x2="340" y2="192" stroke="' + LINE + '" stroke-width="2"/>' + b +
      '<circle class="v-time-a" cx="70" cy="74" r="16" fill="' + ACT + '"/><circle class="v-time-b" cx="70" cy="164" r="16" fill="' + SEL + '"/>' +
      badge(28, 74, 'A') + badge(28, 164, 'B') + label(372, 106, '4 fr', MUTE, 'end') + label(372, 196, '12 fr', MUTE, 'end'));
  };

  /* B03 — exaggeration */
  V.exagg = function () {
    function face(cx, k) {
      var eye = 9 + k * 12, brow = 10 + k * 16, mouthH = 6 + k * 26;
      return '<circle cx="' + cx + '" cy="112" r="62" fill="#e8a77a"/>' +
        '<ellipse cx="' + (cx - 22) + '" cy="102" rx="' + eye + '" ry="' + (eye * 1.15) + '" fill="#fff"/><ellipse cx="' + (cx + 22) + '" cy="102" rx="' + eye + '" ry="' + (eye * 1.15) + '" fill="#fff"/>' +
        '<circle cx="' + (cx - 22) + '" cy="104" r="' + (4 + k * 2) + '" fill="' + INK + '"/><circle cx="' + (cx + 22) + '" cy="104" r="' + (4 + k * 2) + '" fill="' + INK + '"/>' +
        '<path d="M' + (cx - 36) + ' ' + (88 - brow) + ' q14 -' + (6 + k * 6) + ' 26 0 M' + (cx + 10) + ' ' + (88 - brow) + ' q14 -' + (6 + k * 6) + ' 26 0" fill="none" stroke="#3b2a22" stroke-width="5" stroke-linecap="round"/>' +
        '<ellipse cx="' + cx + '" cy="' + (140 + k * 8) + '" rx="' + (8 + k * 6) + '" ry="' + mouthH / 2 + '" fill="#5a2230"/>';
    }
    return wrap(face(110, 0) + '<g class="v-boing">' + face(290, 1) + '</g>' + badge(110, 210, 'A') + badge(290, 210, 'B'));
  };

  /* B04 — staging */
  V.stage = function () {
    var cone = id('s');
    function guy(x, col, o) { return '<g opacity="' + o + '"><circle cx="' + x + '" cy="128" r="13" fill="' + col + '"/><rect x="' + (x - 14) + '" y="144" width="28" height="44" rx="12" fill="' + col + '"/></g>'; }
    return wrap('<defs><linearGradient id="' + cone + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + KEY + '" stop-opacity=".5"/><stop offset="1" stop-color="' + KEY + '" stop-opacity=".05"/></linearGradient></defs>' +
      '<rect width="400" height="240" fill="#08090c"/><rect x="0" y="186" width="400" height="54" fill="#1d1410"/>' +
      '<path d="M0 0 h50 q-10 120 0 186 h-50z M400 0 h-50 q10 120 0 186 h50z" fill="#5a1414"/>' +
      '<polygon class="v-spot" points="186,0 214,0 260,196 140,196" fill="url(#' + cone + ')"/>' +
      '<ellipse cx="200" cy="194" rx="62" ry="9" fill="' + KEY + '" opacity=".35"/>' +
      guy(110, '#3a3f55', 0.6) + guy(290, '#3a3f55', 0.6) + guy(200, SEL, 1) +
      '<circle cx="195" cy="126" r="2.5" fill="' + INK + '"/><circle cx="205" cy="126" r="2.5" fill="' + INK + '"/>');
  };


  /* B06 — turnaround */
  V.turn = function () {
    var out = '<g stroke="' + ACT + '" stroke-opacity=".35" stroke-dasharray="4 4"><line x1="20" y1="56" x2="380" y2="56"/><line x1="20" y1="128" x2="380" y2="128"/><line x1="20" y1="200" x2="380" y2="200"/></g>';
    var xs = [65, 155, 245, 335], names = ['front', '3/4', 'side', 'back'];
    xs.forEach(function (x, i) {
      out += '<rect x="' + (x - 18) + '" y="96" width="36" height="66" rx="14" fill="' + (i === 3 ? '#c0611a' : SEL) + '"/>' +
        '<rect x="' + (x - 13) + '" y="160" width="10" height="40" rx="4" fill="' + P3 + '"/><rect x="' + (x + 3) + '" y="160" width="10" height="40" rx="4" fill="' + P3 + '"/>' +
        '<circle cx="' + x + '" cy="74" r="20" fill="#e8a77a"/>';
      if (i === 0) out += '<path d="M' + (x - 20) + ' 70 q20 -30 40 0" fill="#3b2a22"/><circle cx="' + (x - 7) + '" cy="76" r="2.6" fill="' + INK + '"/><circle cx="' + (x + 7) + '" cy="76" r="2.6" fill="' + INK + '"/>';
      if (i === 1) out += '<path d="M' + (x - 20) + ' 70 q16 -30 40 -2 q-14 -6 -22 6" fill="#3b2a22"/><circle cx="' + (x + 2) + '" cy="76" r="2.6" fill="' + INK + '"/><circle cx="' + (x + 13) + '" cy="76" r="2.4" fill="' + INK + '"/>';
      if (i === 2) out += '<path d="M' + (x - 20) + ' 74 q6 -32 34 -18 q-14 -2 -16 16 q-6 -6 -18 2" fill="#3b2a22"/><circle cx="' + (x + 11) + '" cy="76" r="2.6" fill="' + INK + '"/><path d="M' + (x + 19) + ' 78 l5 4 -5 2" fill="#e8a77a"/>';
      if (i === 3) out += '<path d="M' + (x - 20) + ' 76 q20 -40 40 0 q-20 12 -40 0" fill="#3b2a22"/>';
      out += label(x, 226, names[i], MUTE);
    });
    return wrap(out);
  };


  /* B08 — colour temperature */
  V.temp = function () {
    var g = id('k'), w = id('k'), c = id('k');
    return wrap('<defs><linearGradient id="' + g + '" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ff8a1a"/><stop offset=".35" stop-color="#ffd8a0"/><stop offset=".55" stop-color="#ffffff"/><stop offset="1" stop-color="#7fb2ff"/></linearGradient>' +
      radial(w, [[0, '#ffcf80'], [0.5, '#7a3a10'], [1, '#160b06']], 0.5, 0.55) + radial(c, [[0, '#a8ccff'], [0.5, '#1a2e5a'], [1, '#070b16']], 0.5, 0.4) + '</defs>' +
      '<rect x="16" y="16" width="180" height="150" rx="8" fill="url(#' + w + ')"/><rect x="204" y="16" width="180" height="150" rx="8" fill="url(#' + c + ')"/>' +
      '<rect x="100" y="104" width="12" height="34" rx="2" fill="#f1e6d0"/><path class="v-flame" d="M106 82 q-9 12 0 22 q9 -10 0 -22" fill="' + KEY + '"/>' +
      '<circle cx="320" cy="60" r="18" fill="#dbe8ff"/><circle cx="328" cy="54" r="16" fill="#152447"/>' +
      '<rect x="40" y="184" width="320" height="14" rx="7" fill="url(#' + g + ')"/>' +
      label(40, 220, '2000 K', MUTE, 'start') + label(200, 220, '5500 K', MUTE) + label(360, 220, '10000 K', MUTE, 'end'));
  };

  /* B09 — low-angle shot */
  V.lowangle = function () {
    var sky = id('l');
    return wrap('<defs><linearGradient id="' + sky + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#14304a"/><stop offset="1" stop-color="#e07a2a"/></linearGradient></defs>' +
      '<rect width="400" height="240" fill="url(#' + sky + ')"/>' +
      '<polygon points="160,230 240,230 226,90 174,90" fill="' + SEL + '"/>' +
      '<polygon points="150,240 196,240 194,226 156,226" fill="' + INK + '"/><polygon points="204,240 250,240 244,226 206,226" fill="' + INK + '"/>' +
      '<polygon points="174,96 140,150 150,154 182,110" fill="#c0611a"/><polygon points="226,96 260,150 250,154 218,110" fill="#c0611a"/>' +
      '<circle cx="200" cy="72" r="20" fill="#e8a77a"/><path d="M182 66 q18 -22 36 0" fill="#3b2a22"/>' +
      '<path d="M226 92 q50 20 40 70" fill="none" stroke="' + NO + '" stroke-width="10" stroke-linecap="round" opacity=".85"/>' +
      '<g transform="translate(62 214) rotate(-35)"><rect x="-20" y="-12" width="40" height="24" rx="5" fill="' + INK + '" stroke="' + TXT + '" stroke-width="2"/><circle cx="22" cy="0" r="7" fill="' + INK + '" stroke="' + ACT + '" stroke-width="2"/></g>' +
      '<g stroke="' + ACT + '" stroke-width="1.4" stroke-dasharray="4 5" opacity=".8"><line x1="80" y1="200" x2="200" y2="60"/><line x1="80" y1="200" x2="250" y2="140"/></g>');
  };

  /* B10 — establishing shot */
  V.establish = function () {
    var sky = id('e'), win = '';
    var bld = [[20, 120, 40], [64, 90, 34], [102, 140, 30], [136, 70, 44], [184, 110, 36], [224, 60, 40], [268, 100, 34], [306, 130, 30], [340, 84, 44]];
    var out = '';
    bld.forEach(function (b, i) {
      out += '<rect x="' + b[0] + '" y="' + b[1] + '" width="' + b[2] + '" height="' + (220 - b[1]) + '" fill="' + (i % 2 ? '#141722' : '#181c29') + '"/>';
      for (var y = b[1] + 10; y < 210; y += 14) for (var x = b[0] + 6; x < b[0] + b[2] - 6; x += 10) if ((x * 7 + y * 3 + i) % 5 === 0) win += '<rect x="' + x + '" y="' + y + '" width="4" height="6" fill="' + KEY + '" opacity=".85"/>';
    });
    return wrap('<defs><linearGradient id="' + sky + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0d0e13"/><stop offset=".6" stop-color="#3a1d4a"/><stop offset="1" stop-color="#e07a2a"/></linearGradient></defs>' +
      '<rect width="400" height="240" fill="url(#' + sky + ')"/><circle cx="300" cy="50" r="2" fill="#fff"/><circle cx="60" cy="34" r="1.5" fill="#fff"/><circle cx="180" cy="22" r="1.5" fill="#fff"/>' +
      out + win + '<rect x="0" y="216" width="400" height="24" fill="#08090c"/>' +
      '<g transform="translate(18 16)"><rect width="96" height="44" rx="4" fill="' + INK + '" stroke="' + TXT + '" stroke-width="1.4"/>' +
      '<path d="M0 0 h96 v10 h-96z" fill="' + TXT + '"/><g fill="' + INK + '"><path d="M10 0 h12 l-8 10 h-12z M34 0 h12 l-8 10 h-12z M58 0 h12 l-8 10 h-12z M82 0 h12 l-8 10 h-12z"/></g>' +
      '<text x="8" y="26" font-family="' + MONO + '" font-size="9" fill="' + TXT + '">SCENE 1</text><text x="8" y="38" font-family="' + MONO + '" font-size="9" fill="' + KEY + '">SHOT 1</text></g>');
  };

  /* B11 — chroma key */
  V.greenscreen = function () {
    var cols = ['#ff3b30', '#ff7a1a', '#ffb547', '#ffe14d', '#a5d63f', '#00d14a', '#1fb5a7', '#2a8fd6', '#2f5bdb', '#6a4ce0', '#a63ec9', '#e0397d'];
    var bar = '';
    cols.forEach(function (c, i) { bar += '<rect x="' + (220 + i * 13) + '" y="104" width="13" height="22" fill="' + c + '"/>'; });
    return wrap('<rect x="16" y="20" width="176" height="200" rx="8" fill="#00d14a"/>' +
      '<g><circle cx="104" cy="96" r="22" fill="#d9a07a"/><path d="M84 88 q20 -28 40 0" fill="#3b2a22"/><rect x="76" y="122" width="56" height="98" rx="22" fill="#2b2f42"/>' +
      '<rect x="64" y="128" width="16" height="60" rx="8" fill="#d9a07a"/><rect x="128" y="128" width="16" height="60" rx="8" fill="#d9a07a"/></g>' +
      '<rect x="212" y="70" width="172" height="100" rx="8" fill="' + P2 + '" stroke="' + LINE + '"/>' + label(298, 90, 'hue', MUTE) + bar +
      '<g><polygon points="246,132 240,144 252,144" fill="#d9a07a"/><polygon points="292,132 286,144 298,144" fill="#00d14a"/></g>' +
      label(232, 160, 'skin', '#d9a07a', 'start') + label(282, 160, 'screen', '#00d14a', 'start') +
      '<path d="M252 150 h32" stroke="' + KEY + '" stroke-width="1.6" stroke-dasharray="3 3"/>');
  };


  /* B13 — rotoscoping */
  V.roto = function () {
    var body = [[200, 46], [214, 52], [216, 70], [208, 84], [232, 96], [262, 82], [270, 90], [238, 112], [228, 140], [250, 196], [238, 200], [212, 150], [196, 152], [176, 200], [162, 196], [184, 140], [174, 110], [140, 96], [142, 86], [176, 94], [192, 84], [186, 68], [188, 52]];
    var d = 'M' + body[0][0] + ' ' + body[0][1] + smooth(body.concat([body[0]])) + 'Z';
    var dots = body.filter(function (p, i) { return i % 2 === 0; }).map(function (p) { return '<rect x="' + (p[0] - 3) + '" y="' + (p[1] - 3) + '" width="6" height="6" fill="' + INK + '" stroke="' + SEL + '" stroke-width="1.5"/>'; }).join('');
    return wrap('<rect x="20" y="16" width="360" height="208" rx="6" fill="#262a38"/><rect x="20" y="170" width="360" height="54" fill="#1d2030"/>' +
      '<path d="' + d + '" fill="#5a5f73"/>' +
      '<path class="v-trace" d="' + d + '" fill="none" stroke="' + SEL + '" stroke-width="2.2" stroke-dasharray="6 4"/>' + dots +
      '<rect x="20" y="16" width="360" height="22" fill="' + INK + '" opacity=".7"/>' + label(30, 31, 'ROTO · shape_01', TXT, 'start') + label(370, 31, 'frame 042', KEY, 'end'));
  };

  /* B14 — motion tracking */
  V.track = function () {
    function mark(x, y) {
      return '<g transform="translate(' + x + ' ' + y + ')"><line x1="-16" y1="0" x2="-4" y2="0" stroke="' + ACT + '" stroke-opacity=".5" stroke-width="2"/>' +
        '<path d="M-5 -5 L5 5 M-5 5 L5 -5" stroke="' + KEY + '" stroke-width="2.2"/><rect x="-9" y="-9" width="18" height="18" fill="none" stroke="' + ACT + '" stroke-width="1"/></g>';
    }
    return wrap('<defs><clipPath id="' + id('t') + 'c"><rect width="400" height="240"/></clipPath></defs>' +
      '<g class="v-pan"><rect x="-40" y="0" width="480" height="240" fill="#1a1d28"/>' +
      '<rect x="-30" y="40" width="120" height="140" fill="#262a38"/><rect x="110" y="20" width="90" height="160" fill="#2e3344"/><rect x="220" y="56" width="130" height="124" fill="#262a38"/><rect x="370" y="30" width="80" height="150" fill="#2e3344"/>' +
      '<polygon points="-40,180 440,180 440,240 -40,240" fill="#121520"/><path d="M-40 214 H440" stroke="#4a4f66" stroke-width="3" stroke-dasharray="20 16"/>' +
      mark(30, 70) + mark(150, 60) + mark(260, 90) + mark(330, 150) + mark(80, 196) + mark(220, 206) + mark(390, 120) + '</g>' +
      '<rect x="0" y="0" width="400" height="22" fill="' + INK + '" opacity=".75"/>' + label(10, 15, 'CAMERA TRACK', TXT, 'start') + label(390, 15, 'solve 0.31 px', '#7ddc5a', 'end'));
  };

  /* B15 — rendering (bucket tiles reveal the finished render) */
  V.render = function () {
    var g = id('r'), tiles = '', n = 0;
    for (var y = 0; y < 4; y++) for (var x = 0; x < 6; x++) {
      tiles += '<rect class="v-tile" style="animation-delay:' + (n * 0.11).toFixed(2) + 's" x="' + (80 + x * 40) + '" y="' + (30 + y * 40) + '" width="40" height="40" fill="' + P2 + '" stroke="' + KEY + '" stroke-opacity=".25"/>';
      n++;
    }
    var wire = '';
    for (var i = -3; i <= 3; i++) wire += '<ellipse cx="200" cy="110" rx="' + Math.abs(70 * Math.cos(i / 3.4 * Math.PI / 2)).toFixed(1) + '" ry="70" fill="none"/>';
    for (var j = -3; j <= 3; j++) wire += '<ellipse cx="200" cy="' + (110 + j * 20) + '" rx="' + (70 * Math.sqrt(1 - Math.pow(j / 3.5, 2))).toFixed(1) + '" ry="5" fill="none"/>';
    return wrap('<defs>' + radial(g, [[0, '#ffe6bf'], [0.4, SEL], [1, '#2a0f04']]) + '</defs>' +
      '<rect x="80" y="30" width="240" height="160" fill="#1d2030"/><circle cx="200" cy="110" r="70" fill="url(#' + g + ')"/>' +
      '<ellipse cx="226" cy="168" rx="60" ry="8" fill="#000" opacity=".35"/>' +
      tiles + '<g stroke="' + ACT + '" stroke-opacity=".35" stroke-width="1">' + wire + '</g>' +
      '<rect x="80" y="30" width="240" height="160" fill="none" stroke="' + LINE + '"/>' +
      '<rect x="80" y="204" width="240" height="8" rx="4" fill="' + P3 + '"/><rect class="v-bar" x="80" y="204" width="240" height="8" rx="4" fill="' + KEY + '"/>' +
      label(80, 228, 'Rendering…', MUTE, 'start') + label(320, 228, 'Cycles', MUTE, 'end'));
  };

  /* B16 — extrude */
  V.extrude = function () {
    var lo = { t: '200,92 260,120 200,148 140,120', l: '140,120 200,148 200,190 140,162', r: '200,148 260,120 260,162 200,190' };
    var hi = { t: '200,42 260,70 200,98 140,70', l: '140,70 200,98 200,190 140,162', r: '200,98 260,70 260,162 200,190' };
    function poly(a, b, fill, stroke) {
      return '<polygon points="' + a + '" fill="' + fill + '" stroke="' + stroke + '" stroke-width="1.6"><animate attributeName="points" dur="3s" repeatCount="indefinite" values="' + a + ';' + b + ';' + b + ';' + a + ';' + a + '" keyTimes="0;.35;.6;.9;1" calcMode="spline" keySplines=".3 0 .2 1;0 0 1 1;.3 0 .2 1;0 0 1 1"/></polygon>';
    }
    return wrap(floor(150, ACT, 0.12) +
      poly(lo.l, hi.l, '#2b2f42', ACT) + poly(lo.r, hi.r, '#1d2030', ACT) + poly(lo.t, hi.t, SEL, KEY) +
      '<g><line x1="200" y1="120" x2="200" y2="70" stroke="#4d8dff" stroke-width="3"><animate attributeName="y1" dur="3s" repeatCount="indefinite" values="120;70;70;120;120" keyTimes="0;.35;.6;.9;1"/><animate attributeName="y2" dur="3s" repeatCount="indefinite" values="70;20;20;70;70" keyTimes="0;.35;.6;.9;1"/></line>' +
      '<polygon points="194,74 206,74 200,62" fill="#4d8dff"><animateTransform attributeName="transform" type="translate" dur="3s" repeatCount="indefinite" values="0 0;0 -50;0 -50;0 0;0 0" keyTimes="0;.35;.6;.9;1"/></polygon></g>' +
      label(300, 214, 'E  ↑', KEY, 'start', 13));
  };

  /* B17 — isometric */
  V.iso = function () {
    function tile(cx, cy, col) { return '<polygon points="' + cx + ',' + (cy - 15) + ' ' + (cx + 30) + ',' + cy + ' ' + cx + ',' + (cy + 15) + ' ' + (cx - 30) + ',' + cy + '" fill="' + col + '" stroke="' + INK + '" stroke-width="1"/>'; }
    var out = '';
    for (var r = 0; r < 5; r++) for (var c = 0; c < 5; c++) {
      var cx = 200 + (c - r) * 30, cy = 52 + (c + r) * 15;
      out += tile(cx, cy, (r === 2 || c === 1) ? '#b8875a' : ((r + c) % 2 ? '#3d8b4a' : '#46a055'));
    }
    var house = '<polygon points="200,92 230,107 230,135 200,150 170,135 170,107" fill="#2b2f42"/>' +
      '<polygon points="170,107 200,122 200,150 170,135" fill="#e8dcc8"/><polygon points="200,122 230,107 230,135 200,150" fill="#cdbfa8"/>' +
      '<polygon points="166,106 200,74 234,106 200,124" fill="' + SEL + '"/><polygon points="200,74 234,106 200,124" fill="#c0611a"/>' +
      '<rect x="210" y="128" width="8" height="14" fill="' + INK + '" transform="skewY(-26.5) translate(0 106)"/>';
    function tree(x, y) { return '<rect x="' + (x - 2) + '" y="' + (y - 10) + '" width="4" height="12" fill="#5a2f1c"/><circle cx="' + x + '" cy="' + (y - 18) + '" r="11" fill="#1f6b33"/><circle cx="' + (x - 3) + '" cy="' + (y - 21) + '" r="5" fill="#2f8f46"/>'; }
    return wrap('<rect width="400" height="240" fill="#0f1f2c"/>' + out + house + tree(290, 134) + tree(110, 134) + tree(260, 182));
  };

  /* B18 — HUD */
  V.hud = function () {
    var sky = id('h');
    var hearts = '';
    for (var i = 0; i < 3; i++) hearts += '<path transform="translate(' + (20 + i * 22) + ' 20)" d="M8 15 L1 8 a4.2 4.2 0 0 1 7 -5 a4.2 4.2 0 0 1 7 5z" fill="' + (i < 2 ? NO : '#3a3f55') + '"/>';
    return wrap('<defs><linearGradient id="' + sky + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b3a5a"/><stop offset="1" stop-color="#40806e"/></linearGradient></defs>' +
      '<rect width="400" height="240" fill="url(#' + sky + ')"/><path d="M0 180 Q100 150 200 176 T400 168 V240 H0Z" fill="#26493a"/>' +
      '<g class="v-hop"><rect x="186" y="150" width="22" height="30" rx="7" fill="' + KEY + '"/><rect x="191" y="157" width="5" height="5" fill="' + INK + '"/><rect x="199" y="157" width="5" height="5" fill="' + INK + '"/></g>' +
      '<g class="v-hud">' + hearts + '<rect x="20" y="42" width="110" height="8" rx="4" fill="' + INK + '" opacity=".6"/><rect x="20" y="42" width="72" height="8" rx="4" fill="#7ddc5a"/>' +
      '<circle cx="356" cy="44" r="30" fill="' + INK + '" opacity=".7" stroke="' + TXT + '" stroke-width="1.5"/><path d="M340 40 h18 v10 h10" fill="none" stroke="' + MUTE + '" stroke-width="2"/><circle class="v-blink" cx="356" cy="44" r="3.5" fill="' + KEY + '"/>' +
      '<rect x="138" y="206" width="124" height="24" rx="6" fill="' + INK + '" opacity=".7"/>' + label(200, 222, 'SCORE 004250', TXT) +
      '<rect x="20" y="206" width="56" height="24" rx="6" fill="' + INK + '" opacity=".7"/>' + label(48, 222, '◆ 12', ACT) + '</g>');
  };

  /* B19 — hitbox */
  V.hitbox = function () {
    var px = function (x, y, w, h, c) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + c + '"/>'; };
    var hero = px(132, 96, 32, 28, '#e8a77a') + px(128, 88, 40, 12, '#3b2a22') + px(152, 104, 6, 6, INK) + px(128, 124, 40, 40, SEL) +
      px(118, 128, 10, 26, '#e8a77a') + px(168, 128, 10, 26, '#e8a77a') + px(132, 164, 12, 30, '#2b2f42') + px(152, 164, 12, 30, '#2b2f42');
    return wrap('<rect width="400" height="240" fill="#121520"/>' + floor(194, ACT, 0.12) + '<line x1="0" y1="196" x2="400" y2="196" stroke="' + LINE + '" stroke-width="2"/>' + hero +
      '<rect class="v-hit" x="112" y="84" width="72" height="112" fill="' + NO + '" fill-opacity="0" stroke="' + ACT + '" stroke-width="2" stroke-dasharray="6 4"/>' +
      '<rect x="126" y="86" width="44" height="40" fill="none" stroke="' + KEY + '" stroke-width="1.5" stroke-dasharray="3 3"/>' +
      '<g class="v-fireball"><circle cx="350" cy="130" r="12" fill="' + SEL + '"/><circle cx="350" cy="130" r="6" fill="#fff3d6"/>' +
      '<rect x="336" y="116" width="28" height="28" fill="none" stroke="' + ACT + '" stroke-width="1.5" stroke-dasharray="4 3"/></g>');
  };

  /* B20 — sprite sheet */
  V.sprites = function () {
    var poses = [[-8, 8, 8, -8], [-3, 3, 3, -3], [8, -8, -8, 8], [3, -3, -3, 3], [-8, 8, 8, -8], [0, 0, 0, 0]];
    function runner(dx, dy, p) {
      var x = dx, y = dy;
      return '<rect x="' + (x - 6) + '" y="' + (y - 26) + '" width="12" height="12" fill="#e8a77a"/><rect x="' + (x - 7) + '" y="' + (y - 14) + '" width="14" height="16" fill="' + ACT + '"/>' +
        '<rect x="' + (x - 6 + p[0]) + '" y="' + (y + 2) + '" width="5" height="14" fill="' + TXT + '"/><rect x="' + (x + 1 + p[1]) + '" y="' + (y + 2) + '" width="5" height="14" fill="' + MUTE + '"/>' +
        '<rect x="' + (x - 11 + p[2] / 2) + '" y="' + (y - 12) + '" width="4" height="12" fill="#e8a77a"/><rect x="' + (x + 7 + p[3] / 2) + '" y="' + (y - 12) + '" width="4" height="12" fill="#e8a77a"/>';
    }
    var grid = '', prev = '';
    for (var i = 0; i < 6; i++) {
      var gx = 30 + (i % 3) * 64, gy = 50 + Math.floor(i / 3) * 76;
      grid += '<rect x="' + gx + '" y="' + gy + '" width="60" height="72" fill="' + P2 + '" stroke="' + LINE + '"/>' + runner(gx + 30, gy + 46, poses[i]) + label(gx + 6, gy + 12, String(i + 1), MUTE, 'start', 9);
      prev += '<g class="v-sframe" style="animation-delay:' + (i * 0.12).toFixed(2) + 's">' + runner(312, 150, poses[i]) + '</g>';
    }
    return wrap(grid + '<rect class="v-sel6" x="30" y="50" width="60" height="72" fill="none" stroke="' + SEL + '" stroke-width="2.5"/>' +
      '<rect x="252" y="70" width="120" height="120" rx="8" fill="' + P2 + '" stroke="' + LINE + '"/>' + prev + label(312, 206, 'preview', MUTE));
  };


  /* B22 — kerning */
  V.kerning = function () {
    return wrap('<line x1="40" y1="186" x2="360" y2="186" stroke="' + LINE + '" stroke-width="2"/>' +
      '<polygon points="96,186 140,52 166,52 210,186 184,186 174,152 132,152 122,186" fill="' + TXT + '"/><polygon points="138,128 168,128 153,82" fill="' + INK + '"/>' +
      '<g class="v-kern"><polygon points="186,52 212,52 244,156 276,52 302,52 258,186 230,186" fill="' + KEY + '"/>' +
      '<g stroke="' + ACT + '" stroke-width="2"><line x1="210" y1="204" x2="236" y2="204"/><line x1="210" y1="198" x2="210" y2="210"/></g></g>' +
      label(330, 222, 'AV −80', ACT, 'end'));
  };


  /* B24 — rotation sequence */
  V.sequence = function () {
    var out = '<rect x="10" y="40" width="380" height="160" rx="6" fill="#08090c"/>';
    for (var i = 0; i < 26; i++) { out += '<rect x="' + (18 + i * 14.6) + '" y="48" width="8" height="8" rx="2" fill="' + LINE + '"/><rect x="' + (18 + i * 14.6) + '" y="184" width="8" height="8" rx="2" fill="' + LINE + '"/>'; }
    [0, 90, 180].forEach(function (rot, k) {
      var x = 20 + k * 93;
      out += '<rect x="' + x + '" y="64" width="85" height="112" rx="4" fill="' + P2 + '" stroke="' + LINE + '"/>' +
        '<g transform="translate(' + (x + 42.5) + ' 120) rotate(' + rot + ')"><path d="M0 -30 L18 -6 H7 V28 H-7 V-6 H-18Z" fill="' + KEY + '"/></g>' + label(x + 8, 78, String(k + 1), MUTE, 'start', 10);
    });
    out += '<rect x="299" y="64" width="85" height="112" rx="4" fill="' + P2 + '" stroke="' + SEL + '" stroke-width="2" class="v-pulse-soft"/>' +
      '<text x="341" y="136" text-anchor="middle" font-size="44" font-weight="800" fill="' + SEL + '">?</text>' + label(307, 78, '4', MUTE, 'start', 10);
    return wrap(out);
  };

  /* B25 — editing timeline */
  V.timeline = function () {
    var wave = '';
    for (var i = 0; i < 64; i++) { var h = 3 + Math.abs(Math.sin(i * 0.7) * 10 + Math.sin(i * 0.23) * 6); wave += '<rect x="' + (64 + i * 4.8) + '" y="' + (190 - h / 2) + '" width="2.4" height="' + h.toFixed(1) + '" fill="#7ddc5a" opacity=".8"/>'; }
    return wrap('<rect x="10" y="10" width="380" height="220" rx="8" fill="' + P2 + '" stroke="' + LINE + '"/>' +
      '<rect x="10" y="10" width="380" height="24" rx="8" fill="' + P3 + '"/>' + label(22, 26, '00:00:08:12', KEY, 'start') + label(378, 26, 'my_short_film.prproj', MUTE, 'end', 9) +
      '<g font-family="' + MONO + '" font-size="10" fill="' + MUTE + '"><text x="22" y="74">V2</text><text x="22" y="122">V1</text><text x="22" y="194">A1</text></g>' +
      '<rect x="120" y="58" width="80" height="26" rx="4" fill="#a63ec9"/>' +
      '<rect x="60" y="104" width="90" height="30" rx="4" fill="#2a8fd6"/><rect x="152" y="104" width="70" height="30" rx="4" fill="#1fb5a7"/><rect x="224" y="104" width="110" height="30" rx="4" fill="#2a8fd6"/><rect x="336" y="104" width="44" height="30" rx="4" fill="#1fb5a7"/>' +
      '<rect x="60" y="176" width="320" height="30" rx="4" fill="#1d3b2a"/>' + wave +
      '<g class="v-playhead"><line x1="80" y1="40" x2="80" y2="218" stroke="' + SEL + '" stroke-width="2"/><polygon points="72,40 88,40 80,50" fill="' + SEL + '"/></g>');
  };


  /* ================================================================ v4 — new questions */

  /* K01 — colour mixing: blue + yellow blobs flowing into a "?" swatch */
  V.mix = function () {
    return wrap('<rect width="400" height="240" fill="' + INK + '"/>' +
      '<g class="v-mixL"><path d="M70 120c0-36 26-58 54-58s50 26 44 58-30 50-56 48-42-12-42-48z" fill="#2f6fe8"/></g>' +
      '<g class="v-mixR"><path d="M232 120c0-36 26-58 54-58s50 26 44 58-30 50-56 48-42-12-42-48z" fill="#ffd23a"/></g>' +
      '<text x="200" y="132" text-anchor="middle" font-size="40" font-weight="800" fill="' + TXT + '">+</text>' +
      label(120, 214, 'BLUE', MUTE) + label(282, 214, 'YELLOW', MUTE) +
      '<rect x="168" y="20" width="64" height="40" rx="8" fill="' + P2 + '" stroke="' + SEL + '" stroke-width="2" class="v-pulse-soft"/>' +
      '<text x="200" y="48" text-anchor="middle" font-size="22" font-weight="800" fill="' + SEL + '">?</text>');
  };

  /* K02 — still life: vase, apple, pear on a table */
  V.still = function () {
    var g = id('s');
    return wrap('<defs>' + radial(g, [[0, '#ffcf8a'], [1, '#b8611a']]) + '</defs><rect width="400" height="240" fill="' + INK + '"/>' +
      '<rect x="0" y="168" width="400" height="72" fill="' + P2 + '"/><line x1="0" y1="168" x2="400" y2="168" stroke="' + LINE + '"/>' +
      '<path d="M170 168c-26-10-30-46-14-70 6-9 6-18 2-26h44c-4 8-4 17 2 26 16 24 12 60-14 70z" fill="url(#' + g + ')"/>' +
      '<rect x="160" y="64" width="44" height="10" rx="4" fill="#d9883a"/>' +
      '<circle cx="250" cy="150" r="20" fill="#e2453c"/><path d="M250 130q4-10 12-12" stroke="#7ddc5a" stroke-width="3" fill="none"/>' +
      '<path d="M296 168c-16 0-22-14-16-26s4-22 12-26 14 8 14 20 6 32-10 32z" fill="#b6d64a"/>' +
      '<ellipse cx="200" cy="172" rx="60" ry="5" fill="#000" opacity=".35"/>' +
      '<g stroke="' + KEY + '" stroke-opacity=".5" stroke-dasharray="3 5"><line x1="40" y1="30" x2="40" y2="200"/><line x1="360" y1="30" x2="360" y2="200"/></g>' + label(200, 222, 'drawn from life', MUTE));
  };

  /* K03 — flipbook: stacked pages, figure jumping frame by frame */
  V.flipbook = function () {
    var out = '<rect width="400" height="240" fill="' + INK + '"/>';
    for (var i = 4; i >= 1; i--) out += '<rect x="' + (110 + i * 6) + '" y="' + (30 + i * 4) + '" width="180" height="170" rx="6" fill="' + (i % 2 ? P3 : P2) + '" stroke="' + LINE + '"/>';
    out += '<rect x="110" y="30" width="180" height="170" rx="6" fill="#f3efe6"/>';
    [[0, 0], [1, -18], [2, -34], [3, -18]].forEach(function (f) {
      var y = 150 + f[1];
      out += '<g class="v-flip v-flip' + f[0] + '"><circle cx="200" cy="' + (y - 38) + '" r="11" fill="#14112a"/><path d="M200 ' + (y - 26) + 'v26M200 ' + y + 'l-14 18M200 ' + y + 'l14 18M186 ' + (y - 16) + 'h28" stroke="#14112a" stroke-width="5" stroke-linecap="round" fill="none"/></g>';
    });
    out += '<line x1="150" y1="186" x2="250" y2="186" stroke="#14112a" stroke-opacity=".3" stroke-width="2"/>' + label(300, 218, 'frame ▸▸', KEY, 'end');
    return wrap(out);
  };

  /* K04 — phone with four app icons */
  V.icons = function () {
    function tile(x, letter, icon) {
      return '<rect x="' + x + '" y="92" width="56" height="56" rx="14" fill="' + P3 + '" stroke="' + LINE + '"/>' +
        '<g transform="translate(' + (x + 28) + ' 120)" fill="none" stroke="' + TXT + '" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">' + icon + '</g>' + label(x + 28, 170, letter, KEY);
    }
    return wrap('<rect width="400" height="240" fill="' + INK + '"/><rect x="62" y="22" width="276" height="196" rx="26" fill="' + P2 + '" stroke="' + LINE + '" stroke-width="2"/>' +
      '<rect x="170" y="32" width="60" height="6" rx="3" fill="' + LINE + '"/>' +
      tile(78, 'gear', '<circle r="6"/><path d="M0-14v5M0 9v5M-14 0h5M9 0h5M-10-10l3.5 3.5M6.5 6.5L10 10M10-10l-3.5 3.5M-6.5 6.5L-10 10"/>') +
      tile(142, 'bell', '<path d="M-9 6h18l-3-4v-7a6 6 0 00-12 0v7z"/><path d="M-2 10h4"/>') +
      tile(206, 'magnifier', '<circle cx="-3" cy="-3" r="8"/><path d="M3 3l8 8"/>') +
      tile(270, 'house', '<path d="M-12 0L0-11 12 0"/><path d="M-8-3v13h16V-3"/>'));
  };

  /* K08 — camera on a tripod */
  V.tripod = function () {
    return wrap('<rect width="400" height="240" fill="' + INK + '"/>' + floor(180) +
      '<g stroke="#8d93a8" stroke-width="5" stroke-linecap="round"><line x1="200" y1="118" x2="150" y2="214"/><line x1="200" y1="118" x2="250" y2="214"/><line x1="200" y1="118" x2="200" y2="220"/></g>' +
      '<rect x="190" y="104" width="20" height="16" fill="#5f6579"/>' +
      '<rect x="150" y="56" width="100" height="52" rx="8" fill="' + P3 + '" stroke="' + LINE + '" stroke-width="2"/>' +
      '<circle cx="200" cy="82" r="18" fill="#08090c" stroke="' + ACT + '" stroke-width="3"/><circle cx="200" cy="82" r="7" fill="#1b2a4a"/>' +
      '<rect x="160" y="48" width="26" height="10" rx="3" fill="' + LINE + '"/><circle cx="236" cy="66" r="4" fill="' + NO + '" class="v-pulse-soft"/>');
  };

  /* I02 — app wireframe */
  V.wireframe = function () {
    var s = '#8d93a8';
    return wrap('<rect width="400" height="240" fill="' + INK + '"/><rect x="128" y="12" width="144" height="216" rx="18" fill="' + P2 + '" stroke="' + LINE + '" stroke-width="2"/>' +
      '<g fill="none" stroke="' + s + '" stroke-width="1.6" stroke-dasharray="4 3"><rect x="142" y="34" width="116" height="16" rx="3"/><rect x="142" y="60" width="116" height="62" rx="4"/>' +
      '<path d="M142 60l116 62M258 60l-116 62"/><rect x="142" y="132" width="54" height="40" rx="4"/><rect x="204" y="132" width="54" height="40" rx="4"/><rect x="142" y="182" width="116" height="14" rx="7"/></g>' +
      '<rect x="142" y="182" width="116" height="14" rx="7" fill="' + KEY + '" fill-opacity=".25" class="v-pulse-soft"/>' +
      label(70, 70, 'header', MUTE) + label(70, 96, 'image', MUTE) + label(70, 154, 'cards', MUTE) + label(70, 194, 'button', KEY));
  };

  /* I03 — stippled ball */
  V.stipple = function () {
    var dots = '', seed = 3;
    for (var i = 0; i < 900; i++) {
      seed = (seed * 9301 + 49297) % 233280; var a = seed / 233280 * Math.PI * 2;
      seed = (seed * 9301 + 49297) % 233280; var r = Math.sqrt(seed / 233280) * 70;
      var x = 200 + Math.cos(a) * r, y = 120 + Math.sin(a) * r;
      var shade = ((x - 170) + (y - 90)) / 140; // darker towards bottom-right
      seed = (seed * 9301 + 49297) % 233280;
      if (seed / 233280 < Math.max(0.05, shade)) dots += '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="1.6"/>';
    }
    return wrap('<rect width="400" height="240" fill="#f3efe6"/><circle cx="200" cy="120" r="70" fill="none" stroke="#14112a" stroke-opacity=".25"/><g fill="#14112a">' + dots + '</g>' +
      '<ellipse cx="214" cy="200" rx="60" ry="8" fill="#14112a" opacity=".15"/>' + label(370, 226, 'dots only', '#6b6f7c', 'end'));
  };


  /* I06 — golden hour landscape */
  V.golden = function () {
    var g = id('g');
    return wrap('<defs><linearGradient id="' + g + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3b2a5e"/><stop offset=".55" stop-color="#ff9a3c"/><stop offset="1" stop-color="#ffd27a"/></linearGradient></defs>' +
      '<rect width="400" height="240" fill="url(#' + g + ')"/><circle cx="270" cy="160" r="30" fill="#fff1c1" class="v-pulse-soft"/>' +
      '<path d="M0 170q60-30 120-8t130-4 150 12v70H0z" fill="#3a2234"/><path d="M0 196q90-22 190 0t210-6v50H0z" fill="#22141f"/>' +
      '<path d="M90 190l-60 30" stroke="#22141f" stroke-width="2"/>' + label(20, 24, 'sun low on the horizon', '#fff1c1', 'start'));
  };

  /* P01 — proximity: dots in three groups */
  V.proximity = function () {
    var out = '<rect width="400" height="240" fill="' + INK + '"/>';
    [[60, ACT], [170, KEY], [280, SEL]].forEach(function (g) {
      for (var r = 0; r < 3; r++) for (var c = 0; c < 3; c++) out += '<circle cx="' + (g[0] + c * 22) + '" cy="' + (88 + r * 22) + '" r="7" fill="' + g[1] + '"/>';
    });
    return wrap(out + label(200, 200, 'same dots · three groups', MUTE));
  };

  /* P02 — leading */
  V.leading = function () {
    var out = '<rect width="400" height="240" fill="#f3efe6"/>';
    [50, 96, 142].forEach(function (y, i) { out += '<text x="60" y="' + y + '" font-size="26" font-weight="700" fill="#14112a">' + ['Design is how', 'it works, not just', 'how it looks.'][i] + '</text>'; });
    out += '<rect x="56" y="56" width="300" height="22" fill="' + SEL + '" fill-opacity=".25" class="v-pulse-soft"/><path d="M370 52v28M364 58l6-6 6 6M364 74l6 6 6-6" stroke="' + SEL + '" stroke-width="2" fill="none"/>';
    return wrap(out + label(200, 200, 'the gap between the lines', '#6b6f7c'));
  };



  /* P07 — alpha cut-out over checkerboard */
  V.alpha = function () {
    var out = '<rect width="400" height="240" fill="' + INK + '"/>', c = 0;
    for (var y = 30; y < 210; y += 20) for (var x = 100; x < 300; x += 20) out += '<rect x="' + x + '" y="' + y + '" width="20" height="20" fill="' + ((((x - 100) / 20 + (y - 30) / 20) % 2) ? '#c9ccd6' : '#f3f4f7') + '"/>';
    out += '<path d="M200 50l20 44 48 6-35 33 9 47-42-23-42 23 9-47-35-33 48-6z" fill="' + SEL + '"/>';
    return wrap(out + label(200, 230, 'see-through background', MUTE));
  };

  /* P08 — chiaroscuro */
  V.chiaro = function () {
    var g = id('c'), cone = id('k'), blur = id('b'), sh = id('s');
    return wrap('<defs>' + radial(g, [[0, '#fff6e2'], [.28, '#e0a25c'], [.62, '#3a2414'], [1, '#070505']], .32, .3) +
      '<linearGradient id="' + cone + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe9c4" stop-opacity=".55"/><stop offset=".55" stop-color="#ffcf8a" stop-opacity=".12"/><stop offset="1" stop-color="#ffcf8a" stop-opacity="0"/></linearGradient>' +
      '<filter id="' + blur + '" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="9"/></filter>' +
      '<radialGradient id="' + sh + '" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#000" stop-opacity=".85"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient></defs>' +
      '<rect width="400" height="240" fill="#050404"/>' +
      '<path d="M0 0 L120 0 L300 240 L120 240 Z" fill="url(#' + cone + ')" filter="url(#' + blur + ')" class="v-pulse-soft"/>' +
      '<ellipse cx="248" cy="204" rx="92" ry="14" fill="url(#' + sh + ')"/>' +
      '<circle cx="200" cy="128" r="68" fill="url(#' + g + ')"/>' +
      '<path d="M0 214 H400" stroke="#2a1d14" stroke-width="1"/>' + label(372, 228, 'one light · deep shadow', '#7a6650', 'end'));
  };

  /* P09 — visual hierarchy card */
  V.hierarchy = function () {
    return wrap('<rect width="400" height="240" fill="' + INK + '"/><rect x="90" y="24" width="220" height="192" rx="12" fill="' + P2 + '" stroke="' + LINE + '"/>' +
      '<text x="110" y="78" font-size="34" font-weight="800" fill="' + TXT + '">SALE 50%</text>' +
      '<rect x="110" y="96" width="150" height="8" rx="4" fill="#5f6579"/><rect x="110" y="112" width="170" height="6" rx="3" fill="#3a3f55"/><rect x="110" y="124" width="140" height="6" rx="3" fill="#3a3f55"/>' +
      '<rect x="110" y="160" width="120" height="34" rx="10" fill="' + KEY + '"/>' + label(170, 182, 'BUY NOW', INK) +
      '<g fill="' + SEL + '"><circle cx="82" cy="66" r="10"/><circle cx="82" cy="177" r="10"/></g>' + label(82, 70, '1', INK) + label(82, 181, '2', INK));
  };

  /* ---------- v4.2 redraws ---------- */
  function seq(n, i, dur) { // one-of-n discrete frame switcher (SMIL)
    var v = []; for (var k = 0; k < n; k++) v.push(k === i ? 1 : 0);
    return '<animate attributeName="opacity" values="' + v.join(';') + '" calcMode="discrete" dur="' + dur + 's" repeatCount="indefinite"/>';
  }
  function limb(x, y, a, L) { var r = a * Math.PI / 180; return [x + Math.sin(r) * L, y + Math.cos(r) * L]; }
  function seg(p, q, w, c) { return '<line x1="' + p[0].toFixed(1) + '" y1="' + p[1].toFixed(1) + '" x2="' + q[0].toFixed(1) + '" y2="' + q[1].toFixed(1) + '" stroke="' + c + '" stroke-width="' + w + '" stroke-linecap="round"/>'; }
  /* side-view character. p = [thighN, shinN, thighF, shinF, armN, foreN, armF, foreF, lean] (deg from straight down, + = forward) */
  function fig(x, y, s, p, cN, cF, skin) {
    cN = cN || SEL; cF = cF || '#a84a12'; skin = skin || '#f0b48a';
    var lean = (p[8] || 0) * Math.PI / 180, sh = [x + Math.sin(lean) * 34 * s, y - Math.cos(lean) * 34 * s];
    function leg(t, sn, c) { var k = limb(x, y, t, 25 * s); return seg([x, y], k, 9 * s, c) + seg(k, limb(k[0], k[1], sn, 25 * s), 8.5 * s, c) +
      seg(limb(k[0], k[1], sn, 25 * s), limb(limb(k[0], k[1], sn, 25 * s)[0], limb(k[0], k[1], sn, 25 * s)[1], 90, 7 * s), 6 * s, c); }
    function arm(u, f, c) { var e = limb(sh[0], sh[1], u, 19 * s); return seg(sh, e, 7 * s, c) + seg(e, limb(e[0], e[1], f, 17 * s), 6.5 * s, c); }
    var head = [sh[0] + Math.sin(lean) * 15 * s, sh[1] - Math.cos(lean) * 15 * s];
    return '<g>' + arm(p[6], p[7], cF) + leg(p[2], p[3], cF) + seg([x, y], sh, 15 * s, cN) + leg(p[0], p[1], cN) +
      '<circle cx="' + head[0].toFixed(1) + '" cy="' + head[1].toFixed(1) + '" r="' + (11 * s).toFixed(1) + '" fill="' + skin + '"/>' +
      '<circle cx="' + (head[0] + 5 * s).toFixed(1) + '" cy="' + (head[1] - 1.5 * s).toFixed(1) + '" r="' + (1.7 * s).toFixed(1) + '" fill="' + INK + '"/>' +
      arm(p[4], p[5], cN) + '</g>';
  }

  /* B23 — Kanizsa triangle (illusory contours) */
  V.kanizsa = function () {
    var A = [200, 42], B = [108, 196], C = [292, 196], r = 32;
    function ang(p, q) { return Math.atan2(q[1] - p[1], q[0] - p[0]); }
    function pac(p, q1, q2) {
      var a1 = ang(p, q1), a2 = ang(p, q2);
      return '<path d="M' + p[0] + ' ' + p[1] + ' L' + (p[0] + Math.cos(a1) * r).toFixed(1) + ' ' + (p[1] + Math.sin(a1) * r).toFixed(1) +
        ' A' + r + ' ' + r + ' 0 1 0 ' + (p[0] + Math.cos(a2) * r).toFixed(1) + ' ' + (p[1] + Math.sin(a2) * r).toFixed(1) + ' Z" fill="' + INK + '"/>';
    }
    var D = [200, 226], E = [132, 92], F = [268, 92];
    function corner(p, q1, q2) { function at(q) { return (p[0] + (q[0] - p[0]) * 0.27).toFixed(1) + ' ' + (p[1] + (q[1] - p[1]) * 0.27).toFixed(1); }
      return '<path d="M' + at(q1) + ' L' + p[0] + ' ' + p[1] + ' L' + at(q2) + '" fill="none" stroke="' + INK + '" stroke-width="3" stroke-linejoin="miter"/>'; }
    return wrap('<rect width="400" height="240" fill="#f4f1ea"/>' + corner(D, E, F) + corner(E, D, F) + corner(F, D, E) +
      pac(A, C, B) + pac(B, A, C) + pac(C, B, A));
  };

  /* A17 — frames per second: strip scrolls, stopwatch ticks one second */
  V.fps = function () {
    var cells = '', n = 26;
    for (var i = 0; i < n; i++) {
      var x = i * 40, h = Math.abs(Math.cos((i % 12) / 12 * Math.PI)) * 34;
      cells += '<rect x="' + (x + 4) + '" y="12" width="32" height="44" rx="3" fill="#20243a"/>' +
        '<circle cx="' + (x + 20) + '" cy="' + (50 - h).toFixed(1) + '" r="5" fill="' + KEY + '"/><line x1="' + (x + 8) + '" y1="56" x2="' + (x + 32) + '" y2="56" stroke="' + LINE + '"/>' +
        '<rect x="' + (x + 14) + '" y="2" width="12" height="6" rx="1.5" fill="' + INK + '"/><rect x="' + (x + 14) + '" y="60" width="12" height="6" rx="1.5" fill="' + INK + '"/>';
    }
    return wrap('<rect width="400" height="240" fill="' + INK + '"/>' +
      '<g transform="translate(200 72)"><circle r="44" fill="' + P2 + '" stroke="' + TXT + '" stroke-width="5"/><rect x="-8" y="-58" width="16" height="10" rx="3" fill="' + TXT + '"/>' +
      [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(function (k) { var a = k * 30 * Math.PI / 180; return '<line x1="' + (Math.sin(a) * 34).toFixed(1) + '" y1="' + (-Math.cos(a) * 34).toFixed(1) + '" x2="' + (Math.sin(a) * 39).toFixed(1) + '" y2="' + (-Math.cos(a) * 39).toFixed(1) + '" stroke="' + MUTE + '" stroke-width="2"/>'; }).join('') +
      '<line x1="0" y1="0" x2="0" y2="-32" stroke="' + SEL + '" stroke-width="3.5" stroke-linecap="round"><animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="2s" repeatCount="indefinite"/></line>' +
      '<circle r="5" fill="' + SEL + '"/></g>' + label(200, 140, '1 second', TXT, 'middle', 12) +
      '<g transform="translate(0 154)"><rect x="0" y="0" width="400" height="68" fill="#111320"/><g><animateTransform attributeName="transform" type="translate" from="0 0" to="-480 0" dur="2s" repeatCount="indefinite"/>' + cells + '</g></g>' +
      label(200, 236, 'how many frames pass in that one second?', MUTE, 'middle', 10));
  };

  /* B05 — walk cycle: 8 poses looping, the 4 key poses below */
  V.walk = function () {
    var P = [ // contact, down, passing, up  (near leg first)
      [28, 18, -24, -42, -28, -12, 24, 40, 4], [20, 2, -14, -60, -18, -6, 16, 30, 6],
      [-2, -6, 18, -44, 0, 6, 2, 16, 4], [-18, -22, 32, 22, 18, 32, -16, -6, 2]];
    var bob = [0, 4, 0, -3], big = '', strip = '';
    for (var i = 0; i < 8; i++) {
      var q = P[i % 4].slice(); if (i > 3) q = [q[2], q[3], q[0], q[1], q[6], q[7], q[4], q[5], q[8]];
      big += '<g opacity="' + (i ? 0 : 1) + '">' + seq(8, i, 0.96) + fig(150, 126 + bob[i % 4], 1.25, q) + '</g>';
    }
    ['contact', 'down', 'pass', 'up'].forEach(function (nm, k) { strip += fig(278 + k * 30, 166 + bob[k] * 0.5, 0.55, P[k], '#c96a2c', '#6e3a18', '#d9a37f') + label(278 + k * 30, 204, nm, MUTE, 'middle', 8); });
    return wrap(floor(186, ACT, 0.1) + '<line x1="40" y1="194" x2="250" y2="194" stroke="' + LINE + '" stroke-width="2"/>' +
      '<ellipse cx="152" cy="196" rx="34" ry="5" fill="#000" opacity=".45"/>' + big +
      '<rect x="256" y="102" width="128" height="112" rx="10" fill="' + P2 + '" stroke="' + LINE + '"/>' + strip +
      '<path d="M372 120 q8 -16 -12 -18 h-76" fill="none" stroke="' + KEY + '" stroke-width="2" stroke-dasharray="4 3"/><path d="M290 98 l-8 4 8 5" fill="none" stroke="' + KEY + '" stroke-width="2"/>' +
      label(320, 228, 'poses repeat seamlessly', KEY, 'middle', 9));
  };

  /* B12 — particles: campfire emitter */
  V.particles = function () {
    var out = '';
    for (var i = 0; i < 64; i++) {
      var dx = ((i * 37) % 90) - 45, dy = 90 + ((i * 53) % 110), dl = ((i * 0.173) % 2.2).toFixed(2), sz = 1.2 + (i % 5) * 0.7;
      out += '<circle class="v-part" style="--dx:' + dx + 'px;--dy:-' + dy + 'px;animation-delay:-' + dl + 's" cx="' + (196 + (i % 9)) + '" cy="178" r="' + sz.toFixed(1) + '" fill="' + ['#fff3d6', KEY, SEL, '#ffd27a'][i % 4] + '"/>';
    }
    var fl = id('fl');
    return wrap('<defs>' + radial(fl, [[0, '#ffe7a8'], [0.35, '#ff9a2e'], [1, 'rgba(255,90,20,0)']], '.5', '.5') + '</defs><rect width="400" height="240" fill="#07080b"/>' + floor(196, ACT, 0.08) +
      '<circle cx="200" cy="164" r="64" fill="url(#' + fl + ')" opacity=".35"><animate attributeName="opacity" values=".28;.42;.32;.4;.28" dur="1.3s" repeatCount="indefinite"/></circle>' +
      '<path d="M200 118 C214 140 226 150 222 170 C220 186 180 186 178 170 C175 152 192 146 200 118Z" fill="' + SEL + '"><animate attributeName="d" dur=".9s" repeatCount="indefinite" values="M200 118 C214 140 226 150 222 170 C220 186 180 186 178 170 C175 152 192 146 200 118Z;M203 112 C218 138 228 152 222 170 C220 186 180 186 178 170 C174 150 196 140 203 112Z;M200 118 C214 140 226 150 222 170 C220 186 180 186 178 170 C175 152 192 146 200 118Z"/></path>' +
      '<path d="M200 140 C208 152 212 160 210 172 C208 182 192 182 190 172 C188 162 196 154 200 140Z" fill="#ffd27a"/>' + out +
      '<g stroke-linecap="round"><line x1="170" y1="190" x2="232" y2="178" stroke="#5a3a24" stroke-width="11"/><line x1="168" y1="178" x2="230" y2="190" stroke="#6e4a2e" stroke-width="11"/></g>' +
      label(26, 30, 'emitter ▸ thousands of tiny points', MUTE, 'start', 10));
  };

  /* B21 — serifs: same letter with and without the little feet */
  V.serif = function () {
    var T = 'M84 46 H196 V90 H186 Q184 66 160 64 H150 V176 Q152 192 172 194 V202 H108 V194 Q128 192 130 176 V64 H120 Q96 66 94 90 H84 Z';
    var spots = [[89, 84], [191, 84], [116, 197], [164, 197]].map(function (p, i) {
      return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="11" fill="none" stroke="' + SEL + '" stroke-width="2.5"><animate attributeName="r" values="9;13;9" dur="1.6s" begin="' + (i * 0.2) + 's" repeatCount="indefinite"/></circle>';
    }).join('');
    return wrap('<rect width="400" height="240" fill="' + INK + '"/><rect x="50" y="24" width="180" height="194" rx="12" fill="#f4f1ea"/><path d="' + T + '" fill="#14112a"/>' + spots +
      '<rect x="250" y="24" width="120" height="194" rx="12" fill="' + P2 + '" stroke="' + LINE + '"/><path d="M262 54 H358 V76 H322 V196 H298 V76 H262 Z" fill="#8d93a8"/>' +
      label(140, 234, 'with the little feet', KEY, 'middle', 10) + label(310, 234, 'without', MUTE, 'middle', 10));
  };

  /* I04 — print: halftone rosette under a magnifier, four unlabeled inks */
  V.cmyk = function () {
    var pat = id('ht'), clip = id('lens'), dots = '';
    [['#00aeef', 0, 0], ['#ec008c', 6, 3], ['#fff200', 3, 6], ['#1a1a1a', 9, 9]].forEach(function (c, k) {
      for (var y = 0; y < 5; y++) for (var x = 0; x < 6; x++) dots += '<circle cx="' + (262 + x * 22 + c[1]) + '" cy="' + (58 + y * 22 + c[2]) + '" r="' + (3 + ((x + y + k) % 3) * 2) + '" fill="' + c[0] + '" style="mix-blend-mode:multiply"/>';
    });
    return wrap('<defs><pattern id="' + pat + '" width="6" height="6" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r="1.6" fill="#ec008c"/><circle cx="0" cy="0" r="1.4" fill="#e8b800"/></pattern>' +
      '<clipPath id="' + clip + '"><circle cx="318" cy="104" r="64"/></clipPath></defs>' +
      '<rect width="400" height="240" fill="' + INK + '"/><g transform="rotate(-4 120 120)"><rect x="40" y="26" width="170" height="190" rx="4" fill="#f7f5f0"/>' +
      '<circle cx="125" cy="100" r="46" fill="url(#' + pat + ')"/><rect x="62" y="160" width="126" height="8" rx="3" fill="#c9ccd6"/><rect x="62" y="176" width="90" height="8" rx="3" fill="#c9ccd6"/></g>' +
      '<line x1="160" y1="96" x2="258" y2="102" stroke="' + MUTE + '" stroke-dasharray="3 4"/>' +
      '<g clip-path="url(#' + clip + ')"><rect x="250" y="36" width="140" height="140" fill="#f7f5f0"/>' + dots + '</g>' +
      '<circle cx="318" cy="104" r="64" fill="none" stroke="' + TXT + '" stroke-width="6"/><line x1="362" y1="150" x2="388" y2="178" stroke="' + TXT + '" stroke-width="12" stroke-linecap="round"/>' +
      ['#00aeef', '#ec008c', '#fff200', '#1a1a1a'].map(function (c, i) { return '<path d="M' + (270 + i * 26) + ' 202 q8 10 0 18 q-8 -8 0 -18z" transform="translate(0 0)" fill="' + c + '" stroke="' + LINE + '"/>'; }).join('') +
      label(316, 236, 'printing inks', MUTE, 'middle', 9));
  };

  /* P06 — 180-degree rule, top view with safe side and wrong side */
  V.line180 = function () {
    function actor(x, dir, col, t) { return '<circle cx="' + x + '" cy="112" r="20" fill="' + col + '"/><path d="M' + (x + dir * 18) + ' 104 l' + (dir * 12) + ' 8 -' + (dir * 12) + ' 8z" fill="' + col + '"/>' + label(x, 117, t, INK, 'middle', 13); }
    function cam(x, y, rot, col) { return '<g transform="translate(' + x + ' ' + y + ') rotate(' + rot + ')"><rect x="-15" y="-10" width="24" height="20" rx="3" fill="' + P3 + '" stroke="' + col + '" stroke-width="2"/><path d="M9 -6 l12 -7 v26 l-12 -7z" fill="' + P3 + '" stroke="' + col + '" stroke-width="2"/></g>'; }
    return wrap('<rect width="400" height="240" fill="' + INK + '"/><rect x="0" y="112" width="400" height="128" fill="#3ddc84" fill-opacity=".07"/><rect x="0" y="0" width="400" height="112" fill="' + NO + '" fill-opacity=".05"/>' +
      '<line x1="20" y1="112" x2="380" y2="112" stroke="' + KEY + '" stroke-width="2.5" stroke-dasharray="10 6"/>' + label(372, 104, 'the line', KEY, 'end', 10) +
      actor(150, 1, KEY, 'A') + actor(250, -1, ACT, 'B') +
      cam(110, 196, -60, '#3ddc84') + cam(290, 196, -120, '#3ddc84') + cam(200, 210, -90, '#3ddc84') +
      '<path d="M124 194 L148 140M276 194 L252 140" stroke="#3ddc84" stroke-opacity=".5" stroke-dasharray="3 4"/>' +
      cam(200, 34, 90, NO) + '<path d="M222 22 l16 16 m0 -16 l-16 16" stroke="' + NO + '" stroke-width="3"/>' +
      label(70, 228, 'safe side', '#3ddc84', 'middle', 10) + label(60, 36, 'crossing flips A and B', NO, 'start', 9));
  };

  /* P04 — normal map: purple-blue bump texture, applied to a low-poly ball */
  V.normal = function () {
    var g = id('nb'), sp = id('ns'), out = '';
    for (var r = 0; r < 4; r++) for (var c = 0; c < 4; c++) out += '<circle cx="' + (78 + c * 38) + '" cy="' + (62 + r * 38) + '" r="14" fill="url(#' + g + ')"/>';
    var facets = '';
    for (var k = 0; k < 8; k++) { var a = k * 45 * Math.PI / 180, b = (k + 1) * 45 * Math.PI / 180;
      facets += '<path d="M300 120 L' + (300 + Math.cos(a) * 62).toFixed(1) + ' ' + (120 + Math.sin(a) * 62).toFixed(1) + ' L' + (300 + Math.cos(b) * 62).toFixed(1) + ' ' + (120 + Math.sin(b) * 62).toFixed(1) + 'Z" fill="none" stroke="#ffffff" stroke-opacity=".18"/>'; }
    var bumps = '';
    for (var i = 0; i < 5; i++) for (var j = 0; j < 5; j++) { var x = 256 + i * 22, y = 76 + j * 22; if ((x - 300) * (x - 300) + (y - 120) * (y - 120) < 2900) bumps += '<circle cx="' + x + '" cy="' + y + '" r="6" fill="#fff" opacity=".22"/><circle cx="' + (x + 1.5) + '" cy="' + (y + 1.5) + '" r="6" fill="#000" opacity=".25"/><circle cx="' + x + '" cy="' + y + '" r="5" fill="#7a8195"/>'; }
    return wrap('<defs><linearGradient id="' + g + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#55a8ff"/><stop offset=".5" stop-color="#8080ff"/><stop offset="1" stop-color="#d06aff"/></linearGradient>' +
      radial(sp, [[0, '#a9aec2'], [1, '#3a3f52']], '.35', '.3') + '</defs><rect width="400" height="240" fill="' + INK + '"/>' +
      '<rect x="56" y="40" width="160" height="160" rx="6" fill="#8080ff"/>' + out +
      '<path d="M226 120 h18 m-6 -6 l6 6 -6 6" stroke="' + KEY + '" stroke-width="2.5" fill="none"/>' +
      '<polygon points="' + [0, 1, 2, 3, 4, 5, 6, 7].map(function (k) { var a = k * 45 * Math.PI / 180; return (300 + Math.cos(a) * 62).toFixed(1) + ',' + (120 + Math.sin(a) * 62).toFixed(1); }).join(' ') + '" fill="url(#' + sp + ')"/>' + facets + bumps +
      label(136, 222, 'texture', MUTE) + label(300, 222, 'only 8 sides · still looks bumpy', MUTE, 'middle', 10));
  };

  /* B07 — three-point lighting, top view, rim light glowing behind */
  V.threepoint = function () {
    function lamp(x, y, rot, col, txt, cls) {
      var gid = id('lp');
      return '<defs><linearGradient id="' + gid + '" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="' + col + '" stop-opacity=".45"/><stop offset="1" stop-color="' + col + '" stop-opacity="0"/></linearGradient></defs>' +
        '<g' + (cls ? ' class="' + cls + '"' : '') + ' transform="translate(' + x + ' ' + y + ') rotate(' + rot + ')"><polygon points="8,0 96,-34 96,34" fill="url(#' + gid + ')"/><rect x="-16" y="-12" width="26" height="24" rx="5" fill="' + col + '"/></g>' +
        label(x, y + (y > 120 ? 32 : -20), txt, col, 'middle', 11);
    }
    return wrap('<rect width="400" height="240" fill="' + INK + '"/>' + floor(30, ACT, 0.06) +
      lamp(80, 178, -36, KEY, 'key') + lamp(320, 178, -144, ACT, 'fill') + lamp(200, 34, 90, '#e8ecff', '?', 'v-pulse-soft') +
      '<circle cx="200" cy="120" r="27" fill="' + SEL + '"/><circle cx="200" cy="120" r="27" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="40 130" transform="rotate(-140 200 120)"/>' +
      '<circle cx="200" cy="110" r="10" fill="#f0b48a"/>' +
      '<g transform="translate(200 214)"><rect x="-18" y="-12" width="36" height="22" rx="4" fill="' + TXT + '"/><rect x="-7" y="-20" width="14" height="9" rx="2" fill="' + TXT + '"/><circle r="6" fill="' + INK + '"/></g>' + label(232, 218, 'camera', MUTE, 'start', 10));
  };

  /* K05 — same symbol on app, bag, shirt and shop sign */
  V.logo = function () {
    function mark(x, y, s, d) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')"><circle r="12" fill="' + SEL + '"/><path d="M-5 -4 h10 l-10 9 h10" fill="none" stroke="#fff" stroke-width="2.6" stroke-linejoin="round"/>' +
      '<animateTransform attributeName="transform" additive="sum" type="scale" values="1;1.18;1" dur="2.4s" begin="' + d + 's" repeatCount="indefinite"/></g>'; }
    return wrap('<rect width="400" height="240" fill="' + INK + '"/>' + floor(200, ACT, 0.08) +
      '<rect x="34" y="70" width="70" height="70" rx="18" fill="#fff"/>' + mark(69, 105, 1.7, 0) + label(69, 166, 'app', MUTE) +
      '<path d="M128 92 h66 l-6 86 h-54z" fill="#e9dcc6"/><path d="M146 92 q15 -28 30 0" fill="none" stroke="#b9a684" stroke-width="4"/>' + mark(161, 134, 1.4, 0.3) + label(161, 196, 'bag', MUTE) +
      '<path d="M222 82 l22 -10 q14 10 28 0 l22 10 14 26 -18 8 -6 -10 v64 h-52 v-64 l-6 10 -18 -8z" fill="#2b5fd9"/>' + mark(258, 122, 1.2, 0.6) + label(258, 196, 'T-shirt', MUTE) +
      '<rect x="322" y="54" width="56" height="34" rx="5" fill="' + P3 + '" stroke="' + LINE + '"/>' + mark(350, 71, 1, 0.9) + '<rect x="326" y="96" width="48" height="84" fill="#1a1d2c"/><rect x="336" y="120" width="28" height="60" fill="#2a2f45"/>' + label(350, 196, 'shop', MUTE) +
      label(200, 32, 'the same little symbol, everywhere', KEY, 'middle', 11));
  };

  /* K06 — a level being planned: map, rules, enemies, goal */
  V.gamedesign = function () {
    return wrap('<rect width="400" height="240" fill="' + INK + '"/><rect x="24" y="22" width="250" height="196" rx="8" fill="#f4f1ea"/>' +
      '<g stroke="#d6d2c6">' + [52, 82, 112, 142, 172, 202].map(function (y) { return '<line x1="24" y1="' + y + '" x2="274" y2="' + y + '"/>'; }).join('') + '</g>' +
      '<rect x="40" y="168" width="70" height="14" rx="3" fill="#6b8f5a"/><rect x="128" y="138" width="60" height="14" rx="3" fill="#6b8f5a"/><rect x="200" y="104" width="60" height="14" rx="3" fill="#6b8f5a"/>' +
      '<path d="M60 160 q40 -60 92 -30 q30 -40 80 -36" fill="none" stroke="' + SEL + '" stroke-width="2.5" stroke-dasharray="6 5"><animate attributeName="stroke-dashoffset" values="0;-22" dur="1s" repeatCount="indefinite"/></path>' +
      '<circle cx="58" cy="158" r="8" fill="' + ACT + '"/>' + '<path d="M246 74 v30 M246 74 l18 7 -18 7" stroke="#14112a" stroke-width="2.5" fill="' + NO + '"/>' +
      [[100, 120], [118, 112], [136, 108]].map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="5" fill="' + KEY + '" stroke="#b07a1a"/>'; }).join('') +
      '<path d="M150 132 l8 -10 8 10z" fill="#7a3fd1"/><circle cx="154" cy="128" r="1.4" fill="#fff"/><circle cx="162" cy="128" r="1.4" fill="#fff"/>' +
      '<text x="36" y="44" font-family="' + MONO + '" font-size="11" fill="#5a5f73">LEVEL 1 — draft</text>' +
      '<g font-family="' + MONO + '" font-size="11">' + [['3 lives', ACT], ['coin = +10', KEY], ['avoid spikes', NO], ['reach the flag', '#3ddc84']].map(function (r, i) {
        return '<rect x="288" y="' + (34 + i * 46) + '" width="96" height="34" rx="7" fill="' + P2 + '" stroke="' + LINE + '"/><circle cx="302" cy="' + (51 + i * 46) + '" r="4" fill="' + r[1] + '"/><text x="312" y="' + (55 + i * 46) + '" fill="' + TXT + '">' + r[0] + '</text>'; }).join('') + '</g>' +
      label(330, 30, 'rules', MUTE, 'middle', 9));
  };

  /* K07 — wireframe spaceship becomes a finished VFX shot */
  V.cgi = function () {
    var ship = 'M0 -10 L58 0 L0 10 L-18 22 L-12 0 L-18 -22 Z', boom = id('bm');
    return wrap('<defs>' + radial(boom, [[0, '#fff6d8'], [0.3, '#ffb547'], [0.7, '#ff5a1a'], [1, 'rgba(255,60,0,0)']], '.5', '.5') + '</defs><rect width="400" height="240" fill="' + INK + '"/>' +
      '<rect x="20" y="40" width="160" height="130" rx="8" fill="#0a0c14" stroke="' + LINE + '"/>' +
      '<g transform="translate(92 105)"><path d="' + ship + '" fill="none" stroke="' + ACT + '" stroke-width="1.5"/><path d="M0 -10 L-12 0 L0 10 M-12 0 L58 0 M20 -6 L20 6 M38 -3 L38 3" stroke="' + ACT + '" stroke-width="1" fill="none"/></g>' + label(100, 190, 'computer model', MUTE) +
      '<path d="M188 105 h20 m-7 -7 l7 7 -7 7" stroke="' + KEY + '" stroke-width="2.5" fill="none"/>' +
      '<rect x="216" y="40" width="166" height="130" rx="8" fill="#140d24"/>' +
      [[236, 58], [370, 66], [300, 50], [250, 150], [360, 156], [330, 120]].map(function (s) { return '<circle cx="' + s[0] + '" cy="' + s[1] + '" r="1.2" fill="#fff"/>'; }).join('') +
      '<circle cx="335" cy="80" r="30" fill="url(#' + boom + ')"><animate attributeName="r" values="10;38;10" dur="1.8s" repeatCount="indefinite"/></circle>' +
      '<g transform="translate(270 118) rotate(-12)"><path d="' + ship + '" fill="#c9ccd6"/><path d="M0 -10 L-12 0 L0 10 Z" fill="#8d93a8"/><path d="M-18 -8 h-16 l6 8 -6 8 h16" fill="' + SEL + '"><animate attributeName="opacity" values="1;.5;1" dur=".3s" repeatCount="indefinite"/></path></g>' +
      label(299, 190, 'final movie shot', KEY));
  };

  /* K09 — a big friendly button being tapped */
  V.tap = function () {
    return wrap('<rect width="400" height="240" fill="' + INK + '"/>' +
      '<rect x="128" y="14" width="144" height="250" rx="22" fill="#05060a" stroke="' + LINE + '" stroke-width="3"/><rect x="138" y="26" width="124" height="230" rx="14" fill="' + P2 + '"/>' +
      '<rect x="152" y="46" width="70" height="8" rx="3" fill="' + MUTE + '"/><rect x="152" y="62" width="96" height="6" rx="3" fill="' + LINE + '"/><rect x="152" y="74" width="80" height="6" rx="3" fill="' + LINE + '"/>' +
      '<rect x="150" y="160" width="100" height="40" rx="12" fill="' + KEY + '"/><text x="200" y="185" text-anchor="middle" font-family="' + MONO + '" font-size="12" font-weight="700" fill="' + INK + '">CONTINUE</text>' +
      '<circle cx="214" cy="182" r="6" fill="#fff" opacity="0"><animate attributeName="r" values="6;34" dur="1.4s" repeatCount="indefinite"/><animate attributeName="opacity" values=".6;0" dur="1.4s" repeatCount="indefinite"/></circle>' +
      '<g><animateTransform attributeName="transform" type="translate" values="0 0;-6 -8;0 0" dur="1.4s" repeatCount="indefinite"/><path d="M226 192 q-6 -10 2 -14 q8 -2 12 8 l10 22 q8 18 -4 32 l-30 12 q-16 4 -24 -12 l-8 -24 q-2 -8 6 -8 q6 0 10 8z" fill="#f0b48a" stroke="#c98a62" stroke-width="2"/></g>' +
      label(60, 120, 'easy to', MUTE, 'middle', 11) + label(60, 136, 'find + tap', KEY, 'middle', 12) +
      '<g opacity=".5"><rect x="306" y="96" width="62" height="104" rx="10" fill="' + P2 + '" stroke="' + LINE + '"/><rect x="316" y="182" width="10" height="5" rx="1" fill="' + MUTE + '"/><rect x="330" y="182" width="10" height="5" rx="1" fill="' + MUTE + '"/></g>' + label(337, 218, 'tiny buttons?', MUTE, 'middle', 9));
  };

  /* K10 — painter's palette, four mystery colours */
  V.paints = function () {
    var blobs = [[150, 92, '#2e9d4f'], [206, 74, '#e02424'], [262, 92, '#7b3fb8'], [286, 146, '#ff8a1a']];
    return wrap('<rect width="400" height="240" fill="' + INK + '"/>' +
      '<path d="M200 36 C290 36 352 82 340 140 C330 186 280 176 262 196 C240 220 200 214 160 210 C90 204 54 168 58 122 C64 70 120 36 200 36Z" fill="#c99a62"/><ellipse cx="118" cy="158" rx="20" ry="16" fill="' + INK + '"/>' +
      blobs.map(function (b, i) { return '<path d="M' + b[0] + ' ' + (b[1] - 16) + ' q20 4 18 18 q-2 16 -18 16 q-18 0 -20 -14 q0 -16 20 -20z" fill="' + b[2] + '"/><circle cx="' + (b[0] - 6) + '" cy="' + (b[1] - 6) + '" r="4" fill="#fff" opacity=".35"/>' +
        '<text x="' + b[0] + '" y="' + (b[1] + 34) + '" text-anchor="middle" font-family="' + MONO + '" font-size="11" fill="#5a3a1a">?</text>'; }).join('') +
      '<g transform="rotate(32 300 60)"><rect x="296" y="-10" width="8" height="90" rx="3" fill="#6b4a2e"/><rect x="295" y="78" width="10" height="12" fill="#c9ccd6"/><path d="M295 90 q5 18 10 0z" fill="#e02424"/></g>' +
      label(200, 232, 'which one can’t be mixed from others?', MUTE, 'middle', 10));
  };

  /* I01 — a user’s journey through an app: confused vs happy */
  V.ux = function () {
    function screen(x, col, t, i) { return '<g><rect x="' + x + '" y="70" width="64" height="104" rx="10" fill="' + P2 + '" stroke="' + col + '" stroke-width="2"/><rect x="' + (x + 10) + '" y="86" width="44" height="6" rx="3" fill="' + MUTE + '"/>' +
      '<rect x="' + (x + 10) + '" y="148" width="44" height="14" rx="5" fill="' + col + '"><animate attributeName="opacity" values=".4;1;.4" dur="1.8s" begin="' + (i * 0.4) + 's" repeatCount="indefinite"/></rect>' + label(x + 32, 192, t, MUTE, 'middle', 10) + '</g>'; }
    return wrap('<rect width="400" height="240" fill="' + INK + '"/>' +
      '<circle cx="40" cy="104" r="14" fill="#f0b48a"/><path d="M20 150 q20 -34 40 0z" fill="' + ACT + '"/>' + label(40, 176, 'person', MUTE, 'middle', 10) +
      screen(78, ACT, 'find', 0) + screen(170, KEY, 'choose', 1) + screen(262, SEL, 'done', 2) +
      '<g stroke="' + MUTE + '" stroke-width="2" fill="none"><path d="M146 122 h20 m-6 -5 l6 5 -6 5"/><path d="M238 122 h20 m-6 -5 l6 5 -6 5"/></g>' +
      '<circle cx="364" cy="120" r="22" fill="' + KEY + '"/><circle cx="356" cy="114" r="2.6" fill="' + INK + '"/><circle cx="372" cy="114" r="2.6" fill="' + INK + '"/><path d="M354 126 q10 10 20 0" stroke="' + INK + '" stroke-width="2.6" fill="none" stroke-linecap="round"/>' +
      '<g fill="' + KEY + '">' + [0, 1, 2, 3, 4].map(function (k) { return '<path transform="translate(' + (130 + k * 30) + ' 34) scale(.9)" d="M0 -9 l2.6 6 6.4 .6 -4.8 4.3 1.4 6.3 -5.6 -3.3 -5.6 3.3 1.4 -6.3 -4.8 -4.3 6.4 -.6z"/>'; }).join('') + '</g>' +
      label(200, 222, 'how it feels to use, from start to finish', MUTE, 'middle', 10));
  };

  /* I05 — shapes animate into a title, keyframes below */
  V.motion = function () {
    return wrap('<rect width="400" height="240" fill="' + INK + '"/><rect x="40" y="20" width="320" height="150" rx="10" fill="#11131d" stroke="' + LINE + '"/>' +
      '<circle cx="140" cy="94" r="22" fill="' + SEL + '"><animate attributeName="cx" values="60;140;140" keyTimes="0;.35;1" dur="2.6s" repeatCount="indefinite"/></circle>' +
      '<rect x="182" y="72" width="44" height="44" rx="6" fill="' + ACT + '"><animateTransform attributeName="transform" type="rotate" values="-90 204 94;0 204 94;0 204 94" keyTimes="0;.45;1" dur="2.6s" repeatCount="indefinite"/></rect>' +
      '<polygon points="262,72 286,116 238,116" fill="' + KEY + '"><animate attributeName="opacity" values="0;0;1;1" keyTimes="0;.4;.55;1" dur="2.6s" repeatCount="indefinite"/></polygon>' +
      '<rect x="120" y="128" width="0" height="16" rx="4" fill="' + TXT + '"><animate attributeName="width" values="0;0;160;160" keyTimes="0;.5;.75;1" dur="2.6s" repeatCount="indefinite"/></rect>' +
      '<rect x="56" y="186" width="288" height="34" rx="6" fill="' + P2 + '" stroke="' + LINE + '"/><line x1="70" y1="203" x2="330" y2="203" stroke="' + LINE + '"/>' +
      [80, 160, 220, 300].map(function (x) { return '<rect x="' + (x - 5) + '" y="198" width="10" height="10" transform="rotate(45 ' + x + ' 203)" fill="' + KEY + '"/>'; }).join('') +
      '<line x1="70" y1="190" x2="70" y2="216" stroke="' + ACT + '" stroke-width="2"><animate attributeName="x1" values="70;330" dur="2.6s" repeatCount="indefinite"/><animate attributeName="x2" values="70;330" dur="2.6s" repeatCount="indefinite"/></line>');
  };

  /* P03 — 360° photo wraps around the scene and lights the CG ball */
  V.hdri = function () {
    var sky = id('sk'), ball = id('cb'), clip = id('cc');
    function pano(x, y, w, h) {
      return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="url(#' + sky + ')"/>' +
        '<circle cx="' + (x + w * 0.7) + '" cy="' + (y + h * 0.32) + '" r="' + (h * 0.12) + '" fill="#fff6d8"/>' +
        '<path d="M' + x + ' ' + (y + h * 0.78) + [0.08, 0.16, 0.24, 0.34, 0.46, 0.58, 0.66, 0.8, 0.9, 1].map(function (t, i) { return ' L' + (x + w * t).toFixed(1) + ' ' + (y + h * (i % 2 ? 0.6 : 0.72)).toFixed(1); }).join('') + ' V' + (y + h) + ' H' + x + 'Z" fill="#2a2338"/>' +
        '<rect x="' + x + '" y="' + (y + h * 0.86) + '" width="' + w + '" height="' + (h * 0.14) + '" fill="#4a3b2e"/>';
    }
    return wrap('<defs><linearGradient id="' + sky + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a6fd8"/><stop offset=".6" stop-color="#ffb07a"/><stop offset="1" stop-color="#ff8a4a"/></linearGradient>' +
      radial(ball, [[0, 'rgba(255,255,255,.9)'], [0.25, 'rgba(255,255,255,0)'], [1, 'rgba(0,0,0,.55)']], '.35', '.3') + '<clipPath id="' + clip + '"><circle cx="200" cy="168" r="44"/></clipPath></defs>' +
      '<rect width="400" height="240" fill="' + INK + '"/>' + pano(20, 14, 360, 80) +
      '<g stroke="#fff" stroke-opacity=".25">' + [110, 200, 290].map(function (x) { return '<line x1="' + x + '" y1="14" x2="' + x + '" y2="94"/>'; }).join('') + '</g>' + label(200, 108, '360° photo of the real location', MUTE, 'middle', 10) +
      '<path d="M60 96 Q100 168 152 168 M340 96 Q300 168 248 168" fill="none" stroke="' + KEY + '" stroke-width="1.8" stroke-dasharray="4 4"><animate attributeName="stroke-dashoffset" values="0;-16" dur="1s" repeatCount="indefinite"/></path>' +
      '<ellipse cx="200" cy="214" rx="50" ry="8" fill="#000" opacity=".5"/><g clip-path="url(#' + clip + ')"><g transform="translate(200 168) scale(1 -1) translate(-200 -168)">' + pano(140, 124, 120, 88) + '</g></g>' +
      '<circle cx="200" cy="168" r="44" fill="url(#' + ball + ')"/><circle cx="200" cy="168" r="44" fill="none" stroke="#c9ccd6" stroke-opacity=".4"/>' + label(300, 196, 'CG chrome ball', MUTE, 'start', 10));
  };

  /* P05 — key, ??, key: the in-between pose that shows HOW */
  V.breakdown = function () {
    var k1 = [6, 4, -6, -4, -8, -4, 8, 4, 0], bd = [12, 6, -10, -18, 70, 20, -40, -20, 10], k2 = [10, 4, -10, -6, 160, 170, 150, 165, -4];
    return wrap('<rect width="400" height="240" fill="' + INK + '"/>' + floor(170, ACT, 0.08) +
      '<rect x="20" y="22" width="110" height="150" rx="10" fill="' + P2 + '" stroke="' + LINE + '"/>' + fig(75, 128, 1.05, k1) +
      '<rect x="145" y="22" width="110" height="150" rx="10" fill="#1f1a10" stroke="' + KEY + '" stroke-width="2" stroke-dasharray="6 4"/>' + fig(200, 128, 1.05, bd) +
      '<path d="M178 56 q14 -26 40 -16" fill="none" stroke="' + KEY + '" stroke-width="1.6" stroke-dasharray="3 3"/>' + label(200, 40, '?', KEY, 'middle', 16) +
      '<rect x="270" y="22" width="110" height="150" rx="10" fill="' + P2 + '" stroke="' + LINE + '"/>' + fig(325, 128, 1.05, k2) +
      '<line x1="40" y1="206" x2="360" y2="206" stroke="' + LINE + '" stroke-width="2"/>' +
      '<rect x="69" y="200" width="12" height="12" transform="rotate(45 75 206)" fill="' + MUTE + '"/><rect x="319" y="200" width="12" height="12" transform="rotate(45 325 206)" fill="' + MUTE + '"/>' +
      '<rect x="194" y="200" width="12" height="12" transform="rotate(45 200 206)" fill="' + KEY + '"><animate attributeName="opacity" values="1;.35;1" dur="1.4s" repeatCount="indefinite"/></rect>' +
      label(75, 228, 'key', MUTE) + label(325, 228, 'key', MUTE));
  };

  /* ---- Built-in "final render" medal for the score screen ---- */
  function trophy() {
    var g = id('t');
    return '<svg viewBox="0 0 120 120" aria-hidden="true"><defs><linearGradient id="' + g + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe2b0"/><stop offset=".45" stop-color="' + KEY + '"/><stop offset="1" stop-color="' + SEL + '"/></linearGradient></defs>' +
      '<rect x="22" y="22" width="76" height="76" rx="8" transform="rotate(45 60 60)" fill="url(#' + g + ')"/>' +
      '<rect x="36" y="36" width="48" height="48" rx="5" transform="rotate(45 60 60)" fill="' + INK + '"/>' +
      '<path d="M46 61 l10 10 l19 -22" fill="none" stroke="' + KEY + '" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  }

  function isVideo(u) { return /\.(mp4|webm)(\?|#|$)/i.test(u); }

  function render(asset, alt) {
    asset = String(asset || '').trim();
    if (!asset) return '';
    if (asset.indexOf('svg:') === 0) {
      var fn = V[asset.slice(4)];
      return fn ? fn().replace('aria-label=""', 'aria-label="' + esc(alt || '') + '"') : '';
    }
    if (!/^https:\/\//i.test(asset)) return '';
    if (isVideo(asset)) return '<video src="' + esc(asset) + '" autoplay muted loop playsinline preload="auto" aria-label="' + esc(alt || '') + '"></video>';
    return '<img src="' + esc(asset) + '" alt="' + esc(alt || '') + '" decoding="async">';
  }

  function preload(list) {
    (list || []).forEach(function (a) { if (a && /^https:\/\//i.test(a) && !isVideo(a)) { var im = new Image(); im.src = a; } });
  }

  return { render: render, preload: preload, trophy: trophy, names: function () { return Object.keys(V); } };
})();
