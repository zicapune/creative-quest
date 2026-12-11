/* =====================================================================
   ZICA CREATIVE QUEST — rewards.js
   Reward artwork for the reveal + certificate screens.
   Uses the images in assets/img when they exist (reward-tablet.webp + reward-pen.webp,
   reward-genai.webp, reward-studio.webp), otherwise the built-in vector art below.
   Everything is generic: no brands, no logos.
   ===================================================================== */
window.CQRewards = (function () {
  'use strict';
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var PNG = { tablet: 'assets/img/reward-tablet.webp', pen: 'assets/img/reward-pen.webp', genai: 'assets/img/reward-genai.webp', studio: 'assets/img/reward-studio.webp' };

  var TABLET = '<svg class="rart__tablet-svg" viewBox="0 0 360 240" aria-hidden="true"><defs>' +
    '<linearGradient id="tbBody" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2a2d36"/><stop offset=".45" stop-color="#16181e"/><stop offset="1" stop-color="#0b0c10"/></linearGradient>' +
    '<linearGradient id="tbPad" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1f222a"/><stop offset="1" stop-color="#121419"/></linearGradient>' +
    '<linearGradient id="tbRimA" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#5ce1e6" stop-opacity=".0"/><stop offset=".5" stop-color="#5ce1e6" stop-opacity=".55"/><stop offset="1" stop-color="#ffb547" stop-opacity=".7"/></linearGradient>' +
    '</defs>' +
    '<rect x="6" y="10" width="348" height="222" rx="18" fill="#050608" opacity=".55"/>' +
    '<rect x="4" y="4" width="348" height="222" rx="18" fill="url(#tbBody)"/>' +
    '<rect x="4.5" y="4.5" width="347" height="221" rx="17.5" fill="none" stroke="url(#tbRimA)" stroke-width="1.4"/>' +
    '<rect x="70" y="26" width="262" height="178" rx="8" fill="url(#tbPad)" stroke="#3a3f4f" stroke-width="1"/>' +
    '<g stroke="#5ce1e6" stroke-opacity=".55" stroke-width="2" fill="none"><path d="M70 40v-14h14"/><path d="M318 26h14v14"/><path d="M332 190v14h-14"/><path d="M84 204H70v-14"/></g>' +
    '<g fill="#22252e" stroke="#3a3f4f" stroke-width="1"><rect x="22" y="44" width="30" height="22" rx="5"/><rect x="22" y="74" width="30" height="22" rx="5"/><rect x="22" y="134" width="30" height="22" rx="5"/><rect x="22" y="164" width="30" height="22" rx="5"/></g>' +
    '<circle cx="37" cy="115" r="9" fill="#16181e" stroke="#3a3f4f"/><circle cx="37" cy="115" r="3" fill="#ffb547" class="rart__led"/>' +
    '<path d="M10 20 Q180 -6 350 20" stroke="#ffffff" stroke-opacity=".08" stroke-width="6" fill="none"/>' +
    '</svg>';

  var PEN = '<svg class="rart__pen-svg" viewBox="0 0 60 300" aria-hidden="true"><defs>' +
    '<linearGradient id="pnBody" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#0b0c10"/><stop offset=".35" stop-color="#2c2f38"/><stop offset=".55" stop-color="#3b3f4a"/><stop offset="1" stop-color="#0b0c10"/></linearGradient>' +
    '<linearGradient id="pnRing" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#6b6f7c"/><stop offset=".5" stop-color="#e9ecf3"/><stop offset="1" stop-color="#6b6f7c"/></linearGradient></defs>' +
    '<path d="M18 14 Q30 2 42 14 L42 222 L30 268 L18 222 Z" fill="url(#pnBody)"/>' +
    '<rect x="18" y="150" width="24" height="6" fill="url(#pnRing)"/>' +
    '<rect x="39" y="96" width="5" height="22" rx="2.5" fill="#2c2f38" stroke="#5ce1e6" stroke-opacity=".5"/>' +
    '<path d="M27 262 L30 290 L33 262 Z" fill="#c9ccd6"/>' +
    '<path d="M38 20 L38 210" stroke="#ffb547" stroke-opacity=".35" stroke-width="1.4"/>' +
    '</svg>';

  var GENAI = '<svg viewBox="0 0 300 300" aria-hidden="true"><defs>' +
    '<linearGradient id="gaH" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#0b0c10"/><stop offset=".6" stop-color="#2c2f38"/><stop offset="1" stop-color="#4a4f5c"/></linearGradient>' +
    '<radialGradient id="gaG" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffb547" stop-opacity=".9"/><stop offset="1" stop-color="#ffb547" stop-opacity="0"/></radialGradient></defs>' +
    '<circle cx="190" cy="104" r="96" fill="url(#gaG)" opacity=".55"/>' +
    '<g transform="rotate(-40 150 150)"><rect x="140" y="150" width="20" height="130" rx="10" fill="url(#gaH)"/><rect x="138" y="138" width="24" height="20" rx="3" fill="#c9ccd6"/>' +
    '<path d="M138 140 Q150 70 162 140 Z" fill="#ff7a1a"/></g>' +
    '<g stroke="#5ce1e6" stroke-width="1.6" stroke-opacity=".8" fill="none" class="rart__net"><path d="M150 112 L190 70 L238 84 L222 132 L180 150 Z"/><path d="M190 70 L222 132"/><path d="M150 112 L238 84"/><path d="M238 84 L262 46"/><path d="M190 70 L196 30"/></g>' +
    '<g fill="#ffb547"><circle cx="190" cy="70" r="6"/><circle cx="238" cy="84" r="6"/><circle cx="222" cy="132" r="5"/><circle cx="180" cy="150" r="4"/><circle cx="262" cy="46" r="4"/><circle cx="196" cy="30" r="4"/></g>' +
    '<g fill="#fff" class="rart__spark"><path d="M248 120 l4 10 10 4 -10 4 -4 10 -4 -10 -10 -4 10 -4z"/><path d="M120 60 l3 7 7 3 -7 3 -3 7 -3 -7 -7 -3 7 -3z"/><path d="M272 92 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2z"/></g>' +
    '</svg>';

  var STUDIO = '<svg viewBox="0 0 300 300" aria-hidden="true"><defs>' +
    '<linearGradient id="stB" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2c2f38"/><stop offset="1" stop-color="#0b0c10"/></linearGradient></defs>' +
    '<g transform="rotate(-8 140 170)"><rect x="54" y="130" width="170" height="110" rx="10" fill="url(#stB)" stroke="#3a3f4f"/>' +
    '<g transform="rotate(-14 54 128)"><rect x="54" y="98" width="170" height="30" rx="6" fill="#0d0e13" stroke="#3a3f4f"/>' +
    '<g fill="#eceef4"><path d="M70 98 h22 l-16 30 h-22z"/><path d="M114 98 h22 l-16 30 h-22z"/><path d="M158 98 h22 l-16 30 h-22z"/><path d="M202 98 h20 v6 l-12 24 h-22z"/></g></g>' +
    '<g fill="#ffb547" opacity=".9"><rect x="70" y="150" width="60" height="5" rx="2.5"/><rect x="70" y="166" width="96" height="5" rx="2.5"/><rect x="70" y="182" width="44" height="5" rx="2.5"/></g>' +
    '<rect x="70" y="204" width="138" height="20" rx="4" fill="none" stroke="#5ce1e6" stroke-opacity=".5"/></g>' +
    '<g fill="none" stroke="#5ce1e6" stroke-width="10" stroke-linecap="round"><path d="M196 92 a46 46 0 0 1 92 0"/></g>' +
    '<rect x="182" y="84" width="26" height="44" rx="10" fill="#ff7a1a"/><rect x="276" y="84" width="26" height="44" rx="10" fill="#ff7a1a"/>' +
    '<g fill="#fff" class="rart__spark"><path d="M246 160 l3 8 8 3 -8 3 -3 8 -3 -8 -8 -3 8 -3z"/><path d="M40 92 l2 6 6 2 -6 2 -2 6 -2 -6 -6 -2 6 -2z"/></g>' +
    '</svg>';

  var ART = { basic: 'tablet', intermediate: 'genai', pro: 'studio' };

  function tryPng(box, sel, src) {
    var im = new Image();
    im.onload = function () { var el = box.querySelector(sel); if (el) { el.innerHTML = ''; im.alt = ''; el.appendChild(im); el.classList.add('is-png'); } };
    im.src = src;
  }

  /** Build the artwork for a level ('basic' | 'intermediate' | 'pro') into a container. */
  function render(box, level, opts) {
    opts = opts || {};
    var kind = ART[level] || 'tablet';
    box.className = (box.className.replace(/\brart\S*/g, '') + ' rart rart--' + kind + (opts.small ? ' rart--small' : '')).trim();
    if (kind === 'tablet') {
      box.innerHTML = '<div class="rart__glow"></div><div class="rart__shadow"></div><div class="rart__tablet">' + TABLET + '</div><div class="rart__pen">' + PEN + '</div>';
      tryPng(box, '.rart__tablet', PNG.tablet);
      tryPng(box, '.rart__pen', PNG.pen);
    } else {
      box.innerHTML = '<div class="rart__glow"></div><div class="rart__shadow"></div><div class="rart__obj">' + (kind === 'genai' ? GENAI : STUDIO) + '</div>';
      tryPng(box, '.rart__obj', PNG[kind]);
    }
    if (opts.parallax && !reduce) parallax(box);
  }

  // Pen and tablet drift at different depths with the pointer / phone tilt
  function parallax(box) {
    var raf = 0, tx = 0, ty = 0;
    function apply() {
      raf = 0;
      box.style.setProperty('--px', tx.toFixed(3));
      box.style.setProperty('--py', ty.toFixed(3));
    }
    function set(x, y) { tx = Math.max(-1, Math.min(1, x)); ty = Math.max(-1, Math.min(1, y)); if (!raf) raf = requestAnimationFrame(apply); }
    window.addEventListener('pointermove', function (e) { set(e.clientX / window.innerWidth * 2 - 1, e.clientY / window.innerHeight * 2 - 1); }, { passive: true });
    window.addEventListener('deviceorientation', function (e) { if (e.gamma != null) set(e.gamma / 30, (e.beta - 40) / 30); }, { passive: true });
  }

  return { render: render };
})();
