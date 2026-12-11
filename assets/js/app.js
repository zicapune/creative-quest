/* =====================================================================
   ZICA CREATIVE QUEST — app.js  (v4 · levels + rewards)
   welcome → about you (name · mobile · education — saved straight away)
           → pick a level (Basic / Intermediate / Pro)
           → 10 random questions (answers revealed at the end; Back / refresh safe) → result + review + reward ladder
              ↳ level up for a bigger reward, or try again with new questions
           → email ("Continue with Google" or type it) → confirm name (locked after issue)
           → reward reveal (confetti → reward) → certificate + how to claim
   Answers, scores, levels and certificates are all decided on the server.
   ===================================================================== */
(function () {
  'use strict';

  var CFG = window.CQ_CONFIG || {};
  var C = Object.assign({}, CFG.DEFAULTS || {});
  var API = window.CQ_API;
  var LETTERS = ['A', 'B', 'C', 'D'];
  var LEVELS = ['basic', 'intermediate', 'pro'];
  var LABEL = { basic: 'Basic', intermediate: 'Intermediate', pro: 'Pro' };
  var LEVEL_INFO = {
    basic: { who: 'School students & beginners', desc: 'Everyday creative questions — colours, cartoons, apps, games and movies.' },
    intermediate: { who: 'Know a bit of design, animation or film', desc: 'Studio basics — animation principles, VFX, typography, UI and camera.' },
    pro: { who: 'Creators who already use creative software', desc: 'Pro-level craft — 3D, compositing, lighting, UX and film language.' }
  };
  var $ = function (id) { return document.getElementById(id); };
  var reduceMotion = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  var torusA = null, torusB = null;
  var S = {
    name: '', profile: null, level: 'basic', bestLevel: '', tries: {}, finished: [],
    attemptId: '', attemptNo: 0, questions: [], answers: [], pending: {}, idx: 0, selected: -1,
    busy: false, result: null, startPromise: null,
    lead: null,            // { id, key }
    contact: null,         // { name, email, phone, national, verified, … }
    otp: null,             // only when otp_enabled (dormant)
    certificate: null,
    google: null,          // { token, email, name, exp } after "Continue with Google"
    mode: ''               // 'google' | 'manual'
  };
  var SUPA = String(CFG.SUPABASE_URL || '').replace(/\/+$/, '');
  var googleReady = false;
  function googleAvailable() { return API.mode === 'live' && !!SUPA && C.googleLogin !== false && googleReady; }
  if (API.mode === 'live' && SUPA && window.fetch) {
    fetch(SUPA + '/auth/v1/settings', { headers: { apikey: CFG.SUPABASE_ANON_KEY || '' } })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) { googleReady = !!(j && j.external && j.external.google); })
      .catch(function () { googleReady = false; });
  }
  function otpOn() { return C.otpEnabled === true; }
  function rank(l) { return LEVELS.indexOf(l); }
  function nextLevel(l) { return LEVELS[rank(l) + 1] || ''; }
  function passMark() { return Math.min(Number(C.passMark) || 6, (S.result && S.result.total) || 10); }
  function rewards() {
    var list = (C.cert && C.cert.rewards) || [];
    return LEVELS.map(function (l, i) { var r = list[i] || {}; return { level: l, title: r.title || ((CFG.DEFAULTS.rewards || {})[l] || {}).title || '', for: r.for || ((CFG.DEFAULTS.rewards || {})[l] || {}).for || '' }; });
  }
  function rewardsUpTo(l) { return rewards().slice(0, rank(l) + 1); }

  /* ---------------------------- helpers ---------------------------- */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function store(k, v) { try { if (v == null) sessionStorage.removeItem('cq_' + k); else sessionStorage.setItem('cq_' + k, JSON.stringify(v)); } catch (e) {} }
  function recall(k) { try { return JSON.parse(sessionStorage.getItem('cq_' + k) || 'null'); } catch (e) { return null; } }
  function keep(k, v) { try { localStorage.setItem('cq_' + k, JSON.stringify(v)); } catch (e) {} }
  function kept(k) { try { return JSON.parse(localStorage.getItem('cq_' + k) || 'null'); } catch (e) { return null; } }
  function device() {
    var w = window.innerWidth || 1024;
    var coarse = window.matchMedia && matchMedia('(pointer: coarse)').matches;
    return coarse && w < 768 ? 'mobile' : (coarse && w < 1366 ? 'tablet' : 'desktop');
  }
  function firstName() {
    var f = S.name ? S.name.split(' ')[0] : '';
    return f ? f.charAt(0).toUpperCase() + f.slice(1) : '';
  }
  function errText(err) {
    var m = String(err && err.message || err || '');
    return m.replace(/^Error:\s*/, '') || 'Something went wrong. Please try again.';
  }
  function isExpired(err) { return err && (err.code === 'expired' || /SESSION_EXPIRED/.test(String(err.message))); }

  var toastTimer;
  function toast(msg, ms) {
    var t = $('toast');
    t.textContent = msg;
    t.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('is-on'); }, ms || 4000);
  }
  function busy(btn, on) {
    if (!btn) return;
    btn.classList.toggle('is-busy', !!on);
    btn.setAttribute('aria-busy', on ? 'true' : 'false');
  }
  function diamonds(n) { var h = ''; for (var i = 0; i < 3; i++) h += '<i class="' + (i < n ? 'on' : '') + '"></i>'; return '<span class="dia" aria-hidden="true">' + h + '</span>'; }

  /* ---------------------------- screens ---------------------------- */
  var current = 'welcome';
  function show(name, focusId) {
    var prev = document.querySelector('.screen.is-active');
    if (prev) prev.classList.remove('is-active');
    var next = document.querySelector('.screen[data-screen="' + name + '"]');
    next.classList.add('is-active');
    document.body.setAttribute('data-screen', name);
    current = name;
    if (RESTORABLE.indexOf(name) >= 0) store('screen', name);
    $('toast').classList.remove('is-on');
    $('hudRight').textContent = HUD[name] || '';
    if (name === 'welcome' && torusA) torusA.start();
    window.scrollTo(0, 0);
    var f = focusId ? $(focusId) : next.querySelector('h2[tabindex="-1"], h1');
    if (f) setTimeout(function () { try { f.focus({ preventScroll: true }); } catch (e) { f.focus(); } }, 60);
  }
  var RESTORABLE = ['welcome', 'about', 'level', 'quiz', 'result', 'contact', 'confirm', 'otp', 'certificate'];
  var HUD = { welcome: 'viewport · persp', about: 'scene setup', level: 'difficulty', quiz: 'timeline', result: 'render complete', contact: 'export settings',
    confirm: 'final check', otp: 'verify', certificate: 'export · pdf', error: 'render failed' };
  function showFatal(msg) { $('errText').textContent = msg; show('error', 'errTitle'); }

  /* --------------------------- branding --------------------------- */
  function fillSelect(sel, list, keepFirst) {
    if (sel.options.length > (keepFirst ? 1 : 0) || !list || !list.length) return;
    list.forEach(function (c) { var o = document.createElement('option'); o.value = c; o.textContent = c; sel.appendChild(o); });
  }
  function applyBranding() {
    var logo = document.querySelector('.brand__logo');
    if (logo && C.logoUrl && logo.getAttribute('src').replace(/\.\w+$/, '') !== C.logoUrl.replace(/\.\w+$/, '')) logo.src = C.logoUrl; // same logo in a lighter format stays
    if (C.bgImageUrl) {
      var b = new Image();
      b.onload = function () { $('bgImg').style.backgroundImage = 'url("' + C.bgImageUrl.replace(/"/g, '%22') + '")'; $('bgImg').classList.add('is-on'); };
      b.src = C.bgImageUrl;
    }
    if (C.tagline) $('welcomeTagline').textContent = C.tagline;
    if (C.intro) $('welcomeIntro').textContent = C.intro;
    if (C.title) document.title = C.title;
    fillSelect($('aEdu'), C.education || (CFG.DEFAULTS || {}).education, true);
    fillSelect($('fCourse'), C.courses, true);
    $('courseField').hidden = !(C.courses && C.courses.length);
    $('waLessonRow').hidden = true;
    if (C.privacyUrl && !$('notice').querySelector('a')) {
      $('notice').insertAdjacentHTML('beforeend', ' <a href="' + esc(C.privacyUrl) + '" target="_blank" rel="noopener">Privacy policy</a>.');
      $('aboutNotice').insertAdjacentHTML('beforeend', ' <a href="' + esc(C.privacyUrl) + '" target="_blank" rel="noopener">Privacy policy</a>.');
    }
    if (!marketingTouched) $('fMarketing').checked = C.marketingPreticked !== false;
    if (C.eligibilityNote) { $('eligNote').textContent = C.eligibilityNote; $('eligNote').hidden = false; }
    var want = $('fCourse').getAttribute('data-want');
    if (want) { $('fCourse').value = want; if ($('fCourse').value === want) $('fCourse').removeAttribute('data-want'); }
    var n = C.totalQuestions || 10;
    $('welcomeMeta').textContent = '3 levels · ' + n + ' questions · ~' + Math.max(2, Math.round(n / 3)) + ' min · certificate + reward';
    $('levelSub').textContent = n + ' questions · score ' + (C.passMark || 6) + ' or more to clear a level · each level hides a bigger reward';
    if (API.mode === 'demo') $('modeBadge').innerHTML = '<span class="demo-badge" title="Nothing is saved. Connect Supabase in assets/js/config.js to go live.">Demo mode</span>';
  }

  API.call('boot').then(function (live) {
    C = Object.assign({}, C, live || {});
    if (live && live.cert) C.cert = Object.assign({}, (CFG.DEFAULTS || {}).cert, live.cert);
    applyBranding();
  }).catch(function () { /* defaults are fine */ });

  var qs = new URLSearchParams(location.search);
  var BOOT = {
    src: (qs.get('src') || qs.get('utm_source') || 'direct').replace(/[^\w.\-]/g, '_').slice(0, 60),
    campaign: (qs.get('utm_campaign') || qs.get('campaign') || '').replace(/[^\w.\-]/g, '_').slice(0, 80)
  };

  /* ============================ 1. WELCOME ============================ */
  $('btnStart').addEventListener('click', openAbout);

  /* ========================== 2. ABOUT YOU ========================== */
  function openAbout() {
    var p = S.profile || {};
    if (p.name && !$('aName').value) $('aName').value = p.name;
    if (p.phone && !$('aPhone').value) { $('aPhone').value = p.phone; phoneUI('aPhone', false); }
    if (p.education && !$('aEdu').value) {
      $('aEdu').value = p.education;
      if ($('aEdu').value !== p.education && p.education) { $('aEdu').value = 'Other'; $('aEduOther').hidden = false; $('aEduOther').value = p.education; }
    }
    show('about', 'aboutTitle');
  }
  $('aEdu').addEventListener('change', function () {
    var other = this.value === 'Other';
    $('aEduOther').hidden = !other;
    if (other) $('aEduOther').focus();
    setErr('aEdu', 'eAEdu', '');
  });
  $('aName').addEventListener('input', function () { if ($('eAName').textContent) setErr('aName', 'eAName', ''); });
  $('aEduOther').addEventListener('input', function () { if ($('eAEdu').textContent) setErr('aEdu', 'eAEdu', ''); });

  var aboutBusy = false;
  $('aboutForm').addEventListener('submit', function (e) {
    e.preventDefault();
    if (aboutBusy) return;
    var name = $('aName').value.replace(/[<>]/g, '').replace(/\s+/g, ' ').trim();
    var edu = $('aEdu').value === 'Other' ? $('aEduOther').value.trim() : $('aEdu').value;
    var ok = true, first = null;
    if (!/[A-Za-zÀ-ɏऀ-ॿ]{2,}/.test(name)) { setErr('aName', 'eAName', 'Please tell us your name.'); ok = false; first = 'aName'; } else setErr('aName', 'eAName', '');
    if (!phoneUI('aPhone', true)) { ok = false; first = first || 'aPhone'; }
    if (!edu) { setErr('aEdu', 'eAEdu', $('aEdu').value === 'Other' ? 'Please type your education.' : 'Please choose your education.'); ok = false; first = first || ($('aEdu').value === 'Other' ? 'aEduOther' : 'aEdu'); } else setErr('aEdu', 'eAEdu', '');
    if (!ok) { $(first).focus(); return; }
    aboutBusy = true;
    var btn = $('btnAbout');
    busy(btn, true);
    API.call('register', {
      name: name, phone: $('aPhone').value, education: edu, leadKey: S.lead ? S.lead.key : '',
      website: $('aWebsite').value, src: BOOT.src, campaign: BOOT.campaign
    }).then(function (res) {
      aboutBusy = false; busy(btn, false);
      if (!res.ok) {
        var er = res.errors || {};
        setErr('aName', 'eAName', er.name); setErr('aPhone', 'eAPhone', er.phone); setErr('aEdu', 'eAEdu', er.education);
        $(er.name ? 'aName' : (er.phone ? 'aPhone' : 'aEdu')).focus();
        return;
      }
      if (res.leadId) S.lead = { id: res.leadId, key: res.leadKey };
      if (res.known) toast('This number was used before with a Google sign-in. At the end, continue with that same Google account — or use a different number.', 8000);
      S.profile = { name: name, phone: indianMobile($('aPhone').value), education: edu };
      S.name = name;
      saveSession();
      showLevel();
    }).catch(function (err) { aboutBusy = false; busy(btn, false); toast(errText(err)); });
  });

  /* ============================ 2b. LEVEL ============================ */
  function suggestedLevel() {
    var edu = (S.profile && S.profile.education) || '';
    var list = C.education || (CFG.DEFAULTS || {}).education || [];
    var i = list.indexOf(edu);
    if (i < 0) return 'basic';
    if (/working/i.test(edu)) return 'pro';
    if (/graduat|post/i.test(edu) && !/pursuing/i.test(edu)) return 'intermediate';
    if (/graduation|diploma/i.test(edu)) return 'intermediate';
    return 'basic';
  }
  function showLevel() {
    var sug = suggestedLevel(), pm = C.passMark || 6, n = C.totalQuestions || 10;
    $('levelCards').innerHTML = LEVELS.map(function (l, i) {
      var info = LEVEL_INFO[l], cleared = S.bestLevel && rank(l) <= rank(S.bestLevel);
      var known = S.certificate && S.certificate.level && rank(l) <= rank(S.certificate.level) ? rewards()[i].title : '';
      var resume = quizOpen(l) ? answeredCount() : -1;
      return '<button type="button" class="lcard lcard--' + l + (cleared ? ' is-cleared' : '') + '" data-level="' + l + '" role="listitem">' +
        '<span class="lcard__top">' + diamonds(i + 1) + (l === sug && !cleared ? '<span class="lcard__tag">suggested for you</span>' : '') +
        (cleared ? '<span class="lcard__tag lcard__tag--ok">cleared ✓</span>' : '') + '</span>' +
        '<span class="lcard__name">' + LABEL[l] + '</span>' +
        '<span class="lcard__who">' + esc(info.who) + '</span>' +
        '<span class="lcard__desc">' + esc(info.desc) + '</span>' +
        '<span class="lcard__reward"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 018 0v3"/></svg>' +
          (known ? esc(known) + ' · unlocked' : (i === 0 ? 'Mystery reward' : (i === 1 ? 'Bigger mystery reward' : 'Biggest mystery reward')) + ' · clear ' + pm + '/' + n) + '</span>' +
        '<span class="lcard__go">' + (resume >= 0 ? 'Continue ' + LABEL[l] + ' · ' + resume + '/' + S.questions.length + ' answered →' : 'Start ' + LABEL[l] + ' →') + '</span>' +
      '</button>';
    }).join('');
    show('level', 'levelTitle');
  }
  $('levelCards').addEventListener('click', function (e) {
    var c = e.target.closest('.lcard');
    if (c) startLevel(c.getAttribute('data-level'));
  });
  function startLevel(l) {
    if (quizOpen(l)) { // unfinished quiz at this level: carry on from the first unanswered question
      for (var u = 0; u < S.questions.length && S.answers[u] != null; u++);
      S.idx = Math.min(u, S.questions.length - 1);
      return beginQuiz(true);
    }
    S.level = LEVELS.indexOf(l) >= 0 ? l : 'basic';
    S.tries[S.level] = (S.tries[S.level] || 0) + 1;
    startAttempt();
    beginQuiz();
  }

  /* ============================== 3. QUIZ ============================== */
  // Answers are saved as you go but only revealed at the end, so a student can step back,
  // change an answer, refresh or close the tab, and carry on from the same question.
  function startAttempt() {
    S.attemptNo = (Number(recall('attempts')) || 0) + 1;
    store('attempts', S.attemptNo);
    var seen = kept('seen_' + S.level) || [];
    S.attemptId = ''; S.questions = []; S.answers = []; S.idx = 0; S.pending = {};
    S.startPromise = API.call('start', { level: S.level, seen: seen, src: BOOT.src, campaign: BOOT.campaign, device: device(), attemptNo: S.attemptNo })
      .then(function (res) {
        S.attemptId = res.attemptId;
        S.questions = res.questions || [];
        keep('seen_' + S.level, seen.concat(S.questions.map(function (q) { return q.id; })).slice(-80));
        CQVisuals.preload(S.questions.map(function (q) { return q.asset; }));
        saveQuiz();
        return res;
      });
    S.startPromise.catch(function () {});
    return S.startPromise;
  }
  function saveQuiz() {
    store('quiz', S.attemptId && S.questions.length ? { attemptId: S.attemptId, attemptNo: S.attemptNo, level: S.level, questions: S.questions, answers: S.answers, idx: S.idx } : null);
  }
  function quizOpen(l) { return !!(S.attemptId && S.questions.length && S.finished.indexOf(S.attemptId) < 0 && (!l || S.level === l)); }
  function answeredCount() { var n = 0; for (var i = 0; i < S.questions.length; i++) if (S.answers[i] != null) n++; return n; }

  function beginQuiz(resume) {
    var n = C.totalQuestions || 10;
    if (!resume) { S.idx = 0; S.answers = []; }
    S.result = null;
    show('quiz', 'qCount');
    $('qCategory').textContent = LABEL[S.level] + ' level';
    if (resume && S.questions.length) { buildStrip(S.questions.length); renderQuestion(); return; }
    $('qLoading').hidden = false;
    $('qLayout').hidden = true;
    setCount(0, n);
    $('qCheer').innerHTML = greetingLine();
    buildStrip(n);
    (S.startPromise || startAttempt()).then(function () {
      if (!S.questions.length) throw new Error('No questions are active right now.');
      buildStrip(S.questions.length);
      renderQuestion();
    }).catch(function (err) { $('qLoading').hidden = true; showFatal(errText(err)); });
  }

  function greetingLine() {
    return firstName() ? 'Hi <strong>' + esc(firstName()) + '</strong>! Answers are revealed at the end — trust your eye.' : 'Answers are revealed at the end — trust your eye.';
  }
  var CHEERS = ['You\'re making progress — keep going!', 'Nice rhythm. Keep it rolling!', 'Changed your mind? Tap Back anytime.', 'Trust your eye — artists do.', 'Look closely — the details tell the story.'];
  function cheerFor(i, total) {
    if (i === 0) return greetingLine();
    if (i === total - 1) return 'Final question — then we reveal your score!';
    if (i === Math.floor(total / 2)) return 'Halfway there' + (firstName() ? ', ' + esc(firstName()) : '') + ' — nice work!';
    return CHEERS[i % CHEERS.length];
  }

  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function setCount(i, total) {
    $('qCount').innerHTML = '<span class="q-count__n">' + pad2(i + 1) + '</span><span class="q-count__of">/ ' + total + '</span>';
    $('qCount').setAttribute('aria-label', 'Question ' + (i + 1) + ' of ' + total);
  }
  function buildStrip(n) {
    var html = '';
    for (var i = 0; i < n; i++) html += '<i class="tl__key" data-i="' + i + '" style="left:' + (n > 1 ? (i / (n - 1) * 100) : 0).toFixed(3) + '%"></i>';
    $('tlKeys').innerHTML = html;
    $('tl').setAttribute('aria-valuemax', String(n));
    updateStrip();
  }
  function updateStrip() {
    var keys = $('tlKeys').children, n = keys.length, done = answeredCount();
    for (var i = 0; i < n; i++) {
      keys[i].classList.toggle('is-right', S.answers[i] != null && i !== S.idx);
      keys[i].classList.toggle('is-done', false);
      keys[i].classList.toggle('is-now', i === S.idx);
    }
    var pos = n > 1 ? (Math.min(S.idx, n - 1) / (n - 1) * 100) : 0;
    $('tlHead').style.left = pos + '%';
    $('tlHead').setAttribute('data-f', 'f' + pad2(Math.min(S.idx + 1, n)));
    $('tlFill').style.width = pos + '%';
    $('tl').setAttribute('aria-valuenow', String(done));
    $('tl').setAttribute('aria-valuetext', done + ' of ' + n + ' answered');
  }

  function renderQuestion() {
    clearTimeout(advanceTimer);
    var q = S.questions[S.idx], total = S.questions.length, sel = S.answers[S.idx];
    S.selected = sel == null ? -1 : sel;
    $('qLoading').hidden = true;
    $('qLayout').hidden = false;
    setCount(S.idx, total);
    $('qCategory').textContent = q.category || '';
    $('qCheer').innerHTML = cheerFor(S.idx, total);
    $('qNudge').textContent = '';

    var vis = CQVisuals.render(q.asset, q.assetAlt);
    var hint = q.type === 'animation' ? '▶ watch closely' : (q.type === 'puzzle' ? '◆ creative puzzle' : (vis ? 'cam_01 · look closely' : ''));
    $('qVisual').innerHTML = vis;
    $('qHint').textContent = hint;
    $('qLayout').classList.toggle('no-visual', !vis);

    $('qText').textContent = q.text;
    var short = q.options.every(function (o) { return o.length <= 22; });
    var opts = $('opts');
    opts.className = 'opts' + (short && q.options.length === 4 ? ' opts--grid' : '');
    opts.innerHTML = q.options.map(function (o, i) {
      return '<button type="button" class="opt-card" role="radio" aria-checked="' + (i === S.selected) + '" data-i="' + i + '" tabindex="' + ((S.selected < 0 ? i === 0 : i === S.selected) ? '0' : '-1') + '">' +
        '<span class="opt-card__key">' + LETTERS[i] + '</span><span class="opt-card__text">' + esc(o) + '</span></button>';
    }).join('');
    var last = S.idx >= total - 1, btn = $('btnSubmit');
    btn.textContent = last ? 'Finish & See My Score' : 'Next Question →';
    btn.classList.toggle('is-dim', S.selected < 0);
    busy(btn, false);
    $('btnPrev').hidden = S.idx === 0;
    updateStrip();
    saveQuiz();
    setTimeout(function () { try { $('qText').focus({ preventScroll: true }); } catch (e) {} }, 40);
  }

  var advanceTimer = null;
  function select(i) {
    if (S.busy) return;
    S.selected = i;
    S.answers[S.idx] = i;
    var cards = $('opts').querySelectorAll('.opt-card');
    for (var k = 0; k < cards.length; k++) {
      cards[k].setAttribute('aria-checked', k === i ? 'true' : 'false');
      cards[k].setAttribute('tabindex', k === i ? '0' : '-1');
    }
    $('btnSubmit').classList.remove('is-dim');
    $('qNudge').textContent = '';
    saveQuiz();
    sendAnswer(S.idx);
    updateStrip();
    clearTimeout(advanceTimer);
    if (S.idx < S.questions.length - 1) advanceTimer = setTimeout(nextQuestion, 420);
    else setTimeout(function () { try { $('btnSubmit').focus({ preventScroll: true }); } catch (e) {} }, 60);
  }
  /** Saves one answer in the background; the newest choice always wins. */
  function sendAnswer(i, retry) {
    var q = S.questions[i], choice = S.answers[i], attempt = S.attemptId;
    if (!q || choice == null) return Promise.resolve();
    var p = API.call('answer', { attemptId: attempt, qid: q.id, choice: choice }).catch(function (err) {
      if (isExpired(err) || attempt !== S.attemptId) throw err;
      if (!retry) return new Promise(function (r) { setTimeout(r, 900); }).then(function () { return S.answers[i] === choice ? sendAnswer(i, true) : null; });
      throw err;
    });
    S.pending[q.id] = p;
    p.catch(function () {});
    return p;
  }
  $('opts').addEventListener('click', function (e) {
    var card = e.target.closest('.opt-card');
    if (card) select(Number(card.getAttribute('data-i')));
  });
  $('opts').addEventListener('keydown', function (e) {
    var n = $('opts').children.length;
    if (['ArrowDown', 'ArrowRight', 'ArrowUp', 'ArrowLeft'].indexOf(e.key) < 0) return;
    e.preventDefault();
    var dir = (e.key === 'ArrowDown' || e.key === 'ArrowRight') ? 1 : -1;
    var i = ((S.selected < 0 ? (dir > 0 ? -1 : 0) : S.selected) + dir + n) % n;
    S.selected = i;
    var cards = $('opts').querySelectorAll('.opt-card');
    for (var k = 0; k < cards.length; k++) cards[k].setAttribute('tabindex', k === i ? '0' : '-1');
    cards[i].focus();
  });
  $('btnSubmit').addEventListener('click', nextQuestion);
  $('btnPrev').addEventListener('click', prevQuestion);

  function prevQuestion() {
    if (S.busy || S.idx === 0) return;
    S.idx -= 1;
    renderQuestion();
  }
  function nextQuestion() {
    clearTimeout(advanceTimer);
    if (S.busy || current !== 'quiz') return;
    if (S.answers[S.idx] == null) {
      $('qNudge').textContent = 'Pick an option first — any guess is fine!';
      var opts = $('opts');
      opts.classList.remove('shake'); void opts.offsetWidth; opts.classList.add('shake');
      return;
    }
    if (S.idx < S.questions.length - 1) { S.idx += 1; renderQuestion(); return; }
    finishQuiz();
  }

  function finishQuiz(again) {
    var btn = $('btnSubmit');
    S.busy = true; busy(btn, true);
    var waits = Object.keys(S.pending).map(function (k) { return S.pending[k].catch(function () {}); });
    Promise.all(waits).then(function () { return API.call('finish', { attemptId: S.attemptId }); }).then(function (res) {
      S.busy = false;
      if (res.incomplete) {
        var at = S.questions.findIndex(function (q) { return q.id === res.missing[0]; });
        if (!again && at >= 0 && S.answers[at] != null) { // answer was chosen but never reached us — resend, then retry once
          busy(btn, false);
          res.missing.forEach(function (id) { var j = S.questions.findIndex(function (q) { return q.id === id; }); if (j >= 0) sendAnswer(j); });
          return finishQuiz(true);
        }
        busy(btn, false);
        S.idx = Math.max(0, at);
        renderQuestion();
        toast('One question still needs an answer.');
        return;
      }
      S.result = res;
      res.level = res.level || S.level;
      if (S.finished.indexOf(S.attemptId) < 0) S.finished.push(S.attemptId);
      if (res.passed && rank(res.level) > rank(S.bestLevel)) S.bestLevel = res.level;
      store('quiz', null);
      saveSession();
      showResult();
      if (S.lead) API.call('link', { attemptId: S.attemptId, leadId: S.lead.id, leadKey: S.lead.key }).catch(function () {});
    }).catch(function (err) {
      S.busy = false; busy(btn, false);
      if (isExpired(err)) return restartExpired();
      toast(errText(err));
    });
  }

  function restartExpired() {
    toast('Your quest timed out, so we started a fresh one.');
    store('quiz', null);
    startAttempt();
    beginQuiz();
  }

  document.addEventListener('keydown', function (e) {
    if (current !== 'quiz' || e.altKey || e.ctrlKey || e.metaKey || S.busy) return;
    if (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
    var map = { '1': 0, '2': 1, '3': 2, '4': 3, A: 0, B: 1, C: 2, D: 3 };
    var k = e.key.toUpperCase();
    if (map[k] !== undefined && map[k] < $('opts').children.length) { select(map[k]); return; }
    if (e.key === 'Enter' && document.activeElement && document.activeElement.classList.contains('opt-card')) { e.preventDefault(); select(Number(document.activeElement.getAttribute('data-i'))); return; }
    if (e.key === 'Enter' && document.activeElement === $('btnSubmit')) return;
    if (e.key === 'Enter') { e.preventDefault(); nextQuestion(); }
  });

  /* ============================ 5. RESULT ============================ */
  function showResult() {
    var r = S.result, lv = r.level || S.level, pm = r.passMark || passMark(), passed = !!r.passed, nx = nextLevel(lv);
    var nm = firstName();
    $('resTitle').textContent = passed ? (nm ? 'Level cleared, ' + nm + '!' : 'Level cleared!') : (nm ? 'So close, ' + nm + '!' : 'So close!');
    $('resKicker').textContent = LABEL[lv].toLowerCase() + ' level · ' + (passed ? 'cleared' : 'not cleared yet');
    $('scoreTotal').textContent = r.total;
    $('scoreNum').textContent = '0';
    $('scoreCorrect').textContent = r.score + ' correct out of ' + r.total + ' · clear mark ' + pm;
    var msg;
    if (passed && nx) msg = 'Your ' + LABEL[lv] + ' reward is unlocked — we reveal it at the very end. Feeling brave? Clear ' + LABEL[nx] + ' to unlock a bigger one.';
    else if (passed) msg = 'You cleared the toughest level. Your biggest reward is waiting — time for the reveal.';
    else if (S.bestLevel) msg = 'You needed ' + pm + ' correct answers to clear ' + LABEL[lv] + '. Don\'t worry — your ' + LABEL[S.bestLevel] + ' reward is safe.';
    else if ((S.tries[lv] || 0) < 2) msg = 'You needed ' + pm + ' correct answers to clear ' + LABEL[lv] + '. Try again with ' + r.total + ' new questions — you\'ve got this.';
    else msg = 'You needed ' + pm + ' correct answers to clear ' + LABEL[lv] + '. Grab your certificate now — you can come back and play again anytime.';
    $('resMsg').textContent = msg;
    paintReview(r);
    $('keystrip').innerHTML = (r.recap || []).map(function (it, i) { return '<i class="' + (it.correct ? 'is-right' : '') + '" style="--i:' + i + '"></i>'; }).join('');
    paintLadder(lv, passed);
    paintResultActions(lv, passed);
    $('renderLabel2').innerHTML = 'final render · <b>0%</b>';
    if (!torusB && window.CQTorus) torusB = CQTorus($('torus2'), { mix: 0 });
    if (torusB) { torusB.set(0); torusB.start(); }
    show('result', 'resTitle');
    setTimeout(function () {
      countUp($('scoreNum'), r.score, 1100);
      if (torusB) torusB.set(passed ? 1 : 0.45);
      renderPercent(1600, passed ? 100 : 60);
      if (passed) confetti();
    }, 250);
  }
  /** All answers, revealed together at the end: theirs, the right one, and why. */
  function paintReview(r) {
    var list = r.review || [];
    $('reviewBox').hidden = !list.length;
    $('reviewSum').textContent = 'See all ' + list.length + ' answers · ' + r.score + ' right';
    $('reviewList').innerHTML = list.map(function (it, i) {
      var ok = it.chosen === it.correct, mine = it.options[it.chosen], right = it.options[it.correct];
      return '<li class="rv ' + (ok ? 'rv--ok' : 'rv--no') + '"><p class="rv__q"><span class="rv__n mono">' + pad2(i + 1) + '</span>' + esc(it.text) + '</p>' +
        '<p class="rv__a"><span class="rv__mark" aria-hidden="true">' + (ok ? '✓' : '✗') + '</span>Your answer: <b>' + esc(mine == null ? '—' : mine) + '</b>' + (ok ? '' : '<br><span class="rv__right">Correct: <b>' + esc(right) + '</b></span>') + '</p>' +
        (it.explanation ? '<p class="rv__why">' + esc(it.explanation) + '</p>' : '') + '</li>';
    }).join('');
    $('reviewBox').open = false;
  }
  function paintLadder(lv, passed) {
    var pm = passMark();
    $('ladder').innerHTML = LEVELS.map(function (l, i) {
      var cleared = S.bestLevel && rank(l) <= rank(S.bestLevel);
      var st = cleared ? 'is-cleared' : (l === lv ? 'is-current' : 'is-locked');
      var note = cleared ? 'Reward unlocked · revealed at the end' : (l === lv ? 'Clear ' + pm + '/10 to unlock' : (rank(l) > rank(S.bestLevel || '') ? 'Bigger reward hidden here' : ''));
      return '<li class="ladder__rung ' + st + '">' + diamonds(i + 1) + '<span class="ladder__name">' + LABEL[l] + '</span><span class="ladder__note">' + note + '</span>' +
        '<span class="ladder__icon" aria-hidden="true">' + (cleared ? '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>' : '<svg viewBox="0 0 24 24"><rect x="5" y="10" width="14" height="10" rx="2"/><path d="M8 10V7a4 4 0 018 0v3"/></svg>') + '</span></li>';
    }).join('');
  }
  function paintResultActions(lv, passed) {
    var box = $('resActions'), nx = nextLevel(lv), html = [], n = C.totalQuestions || 10;
    function b(id, cls, text) { html.push('<button class="btn ' + cls + ' btn--block" id="' + id + '" type="button">' + esc(text) + '</button>'); }
    if (passed && nx) { b('raUp', 'btn--key btn--xl', 'Level Up to ' + LABEL[nx] + ' — Bigger Reward'); b('raReveal', 'btn--ghost', 'Reveal My Reward Now'); }
    else if (passed) b('raReveal', 'btn--key btn--xl', 'Reveal My Reward');
    else {
      if ((S.tries[lv] || 0) < 2) b('raRetry', 'btn--key btn--xl', 'Try Again — ' + n + ' New Questions');
      if (S.bestLevel) b('raReveal', (S.tries[lv] || 0) < 2 ? 'btn--ghost' : 'btn--key btn--xl', 'Reveal My ' + LABEL[S.bestLevel] + ' Reward');
      else if (rank(lv) > 0) b('raEasier', 'btn--ghost', 'Try the ' + LABEL[LEVELS[rank(lv) - 1]] + ' Level');
      if (!S.bestLevel) {
        if (html.length) html.push('<button class="btn btn--link" id="raCert" type="button">Just get my certificate</button>');
        else b('raCert', 'btn--key btn--xl', 'Get My Certificate');
      }
    }
    box.innerHTML = html.join('');
    var on = function (id, fn) { var el = $(id); if (el) el.addEventListener('click', fn); };
    on('raUp', function () { startLevel(nx); });
    on('raReveal', claim);
    on('raRetry', function () { startLevel(lv); });
    on('raEasier', function () { startLevel(LEVELS[rank(lv) - 1]); });
    on('raCert', claim);
  }
  function renderPercent(ms, to) {
    var t0 = performance.now(), el = $('renderLabel2');
    (function tick(t) {
      var k = Math.min(1, (t - t0) / ms);
      el.innerHTML = 'final render · <b>' + Math.round((to || 100) * (1 - Math.pow(1 - k, 2))) + '%</b>';
      if (k < 1) requestAnimationFrame(tick);
    })(t0);
  }
  function countUp(el, to, ms) {
    if (reduceMotion || to === 0) { el.textContent = String(to); return; }
    var t0 = performance.now();
    (function tick(t) {
      var k = Math.min(1, (t - t0) / ms);
      el.textContent = String(Math.round(to * (1 - Math.pow(1 - k, 3))));
      if (k < 1) requestAnimationFrame(tick);
    })(t0);
  }
  function confetti(box, count) {
    if (reduceMotion) return;
    if (!box) {
      box = document.querySelector('.result__copy .confetti');
      if (!box) { box = document.createElement('div'); box.className = 'confetti'; document.querySelector('.result__copy').appendChild(box); }
    }
    var cols = ['#ffb547', '#ff7a1a', '#5ce1e6', '#eceef4', '#ffb547', '#ff7a1a'], html = '', N = count || 34, spread = count ? 2.6 : 1;
    for (var i = 0; i < N; i++) {
      var a = (Math.PI * 2 * i) / N + Math.random() * .3, d = (70 + Math.random() * 90) * spread;
      html += '<i style="--x:' + Math.round(Math.cos(a) * d) + 'px;--y:' + Math.round(Math.sin(a) * d - 30) + 'px;--r:' +
        Math.round(Math.random() * 720 - 360) + 'deg;--c:' + cols[i % cols.length] + ';--d:' + (Math.random() * .25).toFixed(2) + 's"></i>';
    }
    box.innerHTML = '';
    void box.offsetWidth;
    box.innerHTML = html;
  }

  /** "Reveal my reward" / "Just get my certificate" → email → confirm → certificate. */
  function claim() {
    if (S.certificate && (S.certificate.level || '') === (S.bestLevel || '')) return showCertificate(false);
    if (S.contact && S.contact.email) return linkAll().then(openConfirm);
    openContact();
  }
  // Make sure every finished attempt (e.g. Basic cleared, then Intermediate tried) is on the lead.
  function linkAll() {
    if (!S.lead) return Promise.resolve();
    var ids = S.finished.slice();
    return ids.reduce(function (p, id) {
      return p.then(function () { return API.call('link', { attemptId: id, leadId: S.lead.id, leadKey: S.lead.key }).catch(function () {}); });
    }, Promise.resolve());
  }

  /* ============================ 6. CONTACT (email) ============================ */
  var marketingTouched = false;
  $('fMarketing').addEventListener('change', function () { marketingTouched = true; });

  function prefillContact() {
    var p = S.profile || {};
    if (!$('fName').value.trim()) $('fName').value = p.name || S.name || '';
    if (p.phone && !$('fPhone').value) $('fPhone').value = p.phone;
  }
  function openContact() {
    prefillContact();
    if (S.google && !googleExpired()) return showLeadForm('google');
    if (!googleAvailable()) return showLeadForm('manual');
    $('signinBox').hidden = false;
    $('leadForm').hidden = true;
    busy($('btnGoogle'), false);
    show('contact', 'contactTitle');
  }

  function showLeadForm(mode) {
    var g = mode === 'google' && !!S.google;
    S.mode = g ? 'google' : 'manual';
    prefillContact();
    $('signinBox').hidden = true;
    $('leadForm').hidden = false;
    $('gBadge').hidden = !g;
    $('emailLock').hidden = !g;
    var em = $('fEmail');
    if (g) {
      $('gEmailLine').textContent = S.google.email;
      if (!$('btnGoogleSwitch')) {
        $('gBadge').insertAdjacentHTML('beforeend', '<button type="button" class="gbadge__switch" id="btnGoogleSwitch">Not you?</button>');
        $('btnGoogleSwitch').addEventListener('click', function () {
          S.google = null; store('google', null);
          $('fEmail').value = ''; $('fEmail').readOnly = false;
          openContact();
        });
      }
      em.value = S.google.email;
      em.readOnly = true; em.setAttribute('aria-readonly', 'true');
    } else {
      if (em.readOnly) em.value = '';
      em.readOnly = false; em.removeAttribute('aria-readonly');
    }
    // Name + mobile come from step 1; they only show if something is missing.
    $('nameField').hidden = $('fName').value.trim().length >= 2;
    $('phoneField').hidden = !!indianMobile($('fPhone').value);
    setErr('fEmail', 'eEmail', '');
    $('btnBackScore').textContent = googleAvailable() ? 'Back' : 'Back to my score';
    show('contact', g ? 'contactTitle' : 'fEmail');
    if ($('fPhone').value) phoneUI('fPhone', false);
  }

  $('btnNoGoogle').addEventListener('click', function () { showLeadForm('manual'); });
  $('btnBackScore0').addEventListener('click', backToScore);
  $('btnBackScore').addEventListener('click', function () {
    if (googleAvailable()) { $('signinBox').hidden = false; $('leadForm').hidden = true; busy($('btnGoogle'), false); show('contact', 'contactTitle'); }
    else backToScore();
  });
  function backToScore() { if (S.result) showResult(); else showLevel(); }

  /* ---- Google (Supabase Auth, implicit flow: the token comes back in the URL #fragment) ---- */
  function googleExpired() { return !S.google || (S.google.exp && S.google.exp * 1000 < Date.now() + 60000); }
  $('btnGoogle').addEventListener('click', function () {
    if (S.google && !googleExpired()) return showLeadForm('google');
    var btn = $('btnGoogle');
    busy(btn, true);
    // The page reloads after Google, so remember where the student is.
    saveSession();
    store('resume', {
      attemptId: S.attemptId, attemptNo: S.attemptNo, level: S.level, result: S.result, name: S.name,
      src: BOOT.src, campaign: BOOT.campaign,
      course: $('fCourse').value, marketing: $('fMarketing').checked, marketingTouched: marketingTouched,
      at: Date.now()
    });
    var back = location.origin + location.pathname;
    location.assign(SUPA + '/auth/v1/authorize?provider=google&redirect_to=' + encodeURIComponent(back));
    setTimeout(function () { busy(btn, false); }, 10000); // if the page didn't leave (offline)
  });

  function jwtPayload(t) {
    try {
      var b = String(t).split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
      while (b.length % 4) b += '=';
      return JSON.parse(decodeURIComponent(escape(atob(b))));
    } catch (e) { return null; }
  }

  /** Runs once on page load: picks up the Google sign-in result (or error) from the URL. */
  function handleAuthReturn() {
    var hp = new URLSearchParams(location.hash.replace(/^#/, ''));
    var qp = new URLSearchParams(location.search);
    var token = hp.get('access_token') || '';
    var err = hp.get('error_description') || hp.get('error') || qp.get('error_description') || qp.get('error') || '';
    if (!token && !err) return;
    googleReady = true; // we just came back from Google, so the provider is on
    ['error', 'error_code', 'error_description', 'code'].forEach(function (k) { qp.delete(k); });
    try { history.replaceState(null, '', location.pathname + (qp.toString() ? '?' + qp.toString() : '')); } catch (e) {}

    var r = recall('resume');
    store('resume', null);
    if (r && r.at && Date.now() - r.at < 2 * 3600 * 1000) {
      S.attemptId = r.attemptId || ''; S.attemptNo = r.attemptNo || S.attemptNo; S.level = r.level || S.level;
      S.result = r.result || null; S.name = r.name || S.name;
      if (r.src) BOOT.src = r.src;
      if (r.campaign) BOOT.campaign = r.campaign;
      if (r.course) { $('fCourse').setAttribute('data-want', r.course); $('fCourse').value = r.course; }
      $('fMarketing').checked = r.marketing !== false;
      marketingTouched = !!r.marketingTouched;
    } else r = null;

    if (token) {
      var p = jwtPayload(token) || {};
      var md = p.user_metadata || {};
      S.google = { token: token, email: String(p.email || md.email || '').toLowerCase(), name: String(md.full_name || md.name || '').trim(), exp: p.exp || 0 };
      store('google', S.google);
    }
    if (r && r.result) {
      if (token && S.google.email) showLeadForm('google');
      else { openContact(); toast('Google sign-in didn\'t finish. Try again, or type your email instead.', 7000); }
    } else if (token) {
      toast('Signed in with Google — start the quest and we\'ll use this account at the end.', 6000);
    } else if (err) {
      toast('Google sign-in didn\'t finish. You can type your email at the end of the quest.', 6000);
    }
  }

  /* ---- validation ---- */
  var PHONE_MSG = 'Enter a 10-digit Indian mobile number starting with 6, 7, 8 or 9.';
  // Strip spaces, dashes and a leading +91 / 91 / 0 → exactly 10 digits starting 6–9 → stored as +91XXXXXXXXXX
  function indianMobile(raw) {
    var d = String(raw || '').trim().replace(/[\s\-().]/g, '');
    if (d.indexOf('+91') === 0) d = d.slice(3);
    else if (d.indexOf('0091') === 0) d = d.slice(4);
    else if (d.length === 12 && d.indexOf('91') === 0) d = d.slice(2);
    else if (d.length === 11 && d.charAt(0) === '0') d = d.slice(1);
    return /^[6-9]\d{9}$/.test(d) ? d : '';
  }
  function validEmail(e) {
    e = String(e || '').trim().toLowerCase();
    return e.length <= 254 && /^[a-z0-9._%+'-]+@[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}$/.test(e);
  }
  function setErr(inputId, errId, msg) {
    $(errId).textContent = msg || '';
    $(inputId).classList.toggle('is-invalid', !!msg);
    $(inputId).setAttribute('aria-invalid', msg ? 'true' : 'false');
    if (msg) $(inputId).setAttribute('aria-describedby', errId); else $(inputId).removeAttribute('aria-describedby');
  }
  // Inline phone check: once the student has typed 10+ digits (or left the field), the error
  // stays until the number is valid; a cyan tick shows when it is.
  var phoneTouched = {};
  function phoneUI(id, force) {
    var el = $(id), wrap = el.closest('.phone'), nat = indianMobile(el.value), ok = !!nat;
    // Once valid, show it tidily as "98765 43210" (the +91 sits in front of the field)
    if (ok && el.value !== nat.slice(0, 5) + ' ' + nat.slice(5)) el.value = nat.slice(0, 5) + ' ' + nat.slice(5);
    var digits = el.value.replace(/\D/g, '');
    wrap.classList.toggle('is-valid', ok);
    var msg = '';
    if (!ok && (force || ((phoneTouched[id] || digits.length >= 10) && el.value.trim()))) msg = PHONE_MSG;
    if (id === 'fPhone') setErr('fPhone', 'ePhone', msg);
    else if (id === 'aPhone') setErr('aPhone', 'eAPhone', msg);
    else setDetailErr('phone', msg);
    return ok;
  }
  ['fPhone', 'edPhone', 'aPhone'].forEach(function (id) {
    $(id).addEventListener('input', function () { phoneUI(id, false); });
    $(id).addEventListener('blur', function () { if (this.value.trim()) { phoneTouched[id] = true; phoneUI(id, false); } });
  });

  function validateForm() {
    var ok = true, first = null;
    if (C.requireName !== false && $('fName').value.trim().length < 2) { setErr('fName', 'eName', 'Please tell us your name.'); ok = false; first = first || 'fName'; }
    else setErr('fName', 'eName', '');
    if (S.mode !== 'google') {
      if (!validEmail($('fEmail').value)) { setErr('fEmail', 'eEmail', 'Please check your email address.'); ok = false; first = first || 'fEmail'; }
      else setErr('fEmail', 'eEmail', '');
    }
    if (!phoneUI('fPhone', true)) { ok = false; first = first || 'fPhone'; }
    if (first) $(first).focus();
    return ok;
  }
  [['fName', 'eName'], ['fEmail', 'eEmail']].forEach(function (p) {
    $(p[0]).addEventListener('input', function () { if ($(p[1]).textContent) setErr(p[0], p[1], ''); });
  });

  var leadBusy = false;
  $('leadForm').addEventListener('submit', function (e) {
    e.preventDefault();
    if (leadBusy || !validateForm()) return;
    var useGoogle = S.mode === 'google' && !!S.google;
    if (useGoogle && googleExpired()) {
      S.google = null; store('google', null);
      toast('Your Google sign-in expired — tap "Continue with Google" again, or type your email.', 7000);
      openContact();
      return;
    }
    leadBusy = true;
    var btn = $('btnLead');
    busy(btn, true);
    API.call('lead', {
      attemptId: S.attemptId, leadKey: S.lead ? S.lead.key : '',
      accessToken: useGoogle ? S.google.token : '',
      name: $('fName').value, email: useGoogle ? '' : $('fEmail').value, phone: $('fPhone').value,
      education: (S.profile && S.profile.education) || '',
      course: $('fCourse').value, waLesson: false,
      marketing: $('fMarketing').checked,
      consentSource: $('fMarketing').checked ? (marketingTouched ? 'Ticked by user' : 'Pre-ticked, kept') : (marketingTouched ? 'Unticked by user' : 'Not ticked'),
      website: $('fWebsite').value, src: BOOT.src, campaign: BOOT.campaign
    }).then(function (res) {
      if (!res.ok) {
        leadBusy = false; busy(btn, false);
        var er = res.errors || {};
        setErr('fName', 'eName', er.name); setErr('fEmail', 'eEmail', er.email); setErr('fPhone', 'ePhone', er.phone);
        if (er.name) $('nameField').hidden = false;
        if (er.phone) $('phoneField').hidden = false;
        if (er.email && S.mode === 'google') toast(er.email, 7000);
        $(er.name ? 'fName' : (er.email && S.mode !== 'google' ? 'fEmail' : 'fPhone')).focus();
        return;
      }
      S.lead = { id: res.leadId, key: res.leadKey };
      S.contact = res.contact || null;
      if ($('fName').value.trim()) S.name = $('fName').value.trim();
      saveSession();
      return linkAll().then(function () { leadBusy = false; busy(btn, false); openConfirm(); });
    }).catch(function (err) {
      leadBusy = false; busy(btn, false);
      if (err && err.code === 'google_expired') { S.google = null; store('google', null); openContact(); toast(errText(err), 7000); return; }
      toast(errText(err));
    });
  });

  function saveSession() {
    store('lead', S.lead); store('contact', S.contact); store('cert', S.certificate); store('profile', S.profile);
    store('best', S.bestLevel); store('finished', S.finished); store('tries', S.tries); store('result', S.result);
  }

  /* ========================= 8. CONFIRM DETAILS ========================= */
  var preview = null;
  var draft = {};

  function certName(n) {
    n = String(n || '').replace(/[‘’`]/g, "'").replace(/\s+/g, ' ').trim();
    if (!/^[A-Za-zÀ-ÖØ-öø-ÿ][A-Za-zÀ-ÖØ-öø-ÿ .'-]{1,59}$/.test(n)) return '';
    if (n === n.toLowerCase() || n === n.toUpperCase()) {
      n = n.toLowerCase().replace(/(^|[\s'-])([a-zà-öø-ÿ])/g, function (m, p, c) { return p + c.toUpperCase(); });
    }
    return n;
  }
  function prettyPhone(nat) {
    var d = indianMobile(nat) || String(nat || '').replace(/\D/g, '');
    if (d.length === 10) d = d.slice(0, 5) + ' ' + d.slice(5);
    return '+91 ' + d;
  }

  function openConfirm() {
    var c = S.contact || {};
    draft = {
      name: certName(c.name) || c.name || S.name || '',
      email: c.email || '',
      national: c.national || ''
    };
    detailEl('email').classList.toggle('is-locked', !!c.verified);
    // After the certificate exists, the printed name is final.
    var locked = !!S.certificate;
    detailEl('name').classList.toggle('is-locked', locked);
    if (locked) draft.name = S.certificate.name;
    if (!preview) {
      preview = CQCert.render($('certPreview'), { name: draft.name, level: S.bestLevel }, C.cert || {}, { placeholderName: 'Your Name' });
    } else preview.setLevel(S.bestLevel);
    paintDetails();
    ['name', 'email', 'phone'].forEach(function (f) { closeEditor(f); setDetailErr(f, ''); });
    $('fConfirm').checked = false;
    $('otpHint').innerHTML = otpOn() ? otpHint() : (S.certificate ? 'Your certificate already exists, so the name stays as printed.' : 'Your certificate is created straight away.');
    $('btnSendCode').textContent = otpOn() ? 'Send My Verification Code' : (S.bestLevel ? 'Create Certificate & Reveal Reward' : 'Create My Certificate');
    show('confirm', 'confirmTitle');
    // Names that can't be printed open the editor straight away
    if (!certName(draft.name)) {
      openEditor('name');
      setDetailErr('name', 'Please type your name in English letters, exactly as it should be printed.');
    }
  }

  function otpHint() {
    return C.otpChannel === 'whatsapp'
      ? 'We\'ll send a 6-digit code to your <strong>WhatsApp</strong> to confirm it\'s really you.'
      : 'We\'ll send a 6-digit code to your <strong>email</strong> to confirm it\'s really you.';
  }

  function paintDetails() {
    var c = S.contact || {};
    $('dvName').textContent = draft.name || 'Add your name';
    $('dvEmail').textContent = draft.email;
    $('dvPhone').textContent = prettyPhone(draft.national);
    $('bdEmail').textContent = c.verified ? 'Verified · Google' : '';
    $('bdPhone').textContent = c.phoneVerified ? 'Verified' : '';
    if (preview) preview.setName(certName(draft.name) || draft.name);
  }

  function detailEl(f) { return document.querySelector('.detail[data-field="' + f + '"]'); }
  function openEditor(f) {
    var el = detailEl(f);
    if (el.classList.contains('is-locked')) return;
    el.classList.add('is-editing');
    el.querySelector('.detail__editor').hidden = false;
    el.querySelector('.detail__edit').setAttribute('aria-expanded', 'true');
    if (f === 'name') { $('edName').value = draft.name; $('edName').focus(); }
    if (f === 'email') { $('edEmail').value = draft.email; $('edEmail').focus(); }
    if (f === 'phone') { $('edPhone').value = draft.national; phoneUI('edPhone', false); $('edPhone').focus(); }
  }
  function closeEditor(f) {
    var el = detailEl(f);
    el.classList.remove('is-editing');
    el.querySelector('.detail__editor').hidden = true;
    el.querySelector('.detail__edit').setAttribute('aria-expanded', 'false');
  }
  function setDetailErr(f, msg) {
    var id = { name: 'ecName', email: 'ecEmail', phone: 'ecPhone' }[f];
    $(id).textContent = msg || '';
    detailEl(f).classList.toggle('has-error', !!msg);
  }

  Array.prototype.forEach.call(document.querySelectorAll('.detail__edit'), function (b) {
    b.addEventListener('click', function () {
      var f = b.closest('.detail').getAttribute('data-field');
      if (detailEl(f).classList.contains('is-editing')) { commitEditor(f); closeEditor(f); }
      else openEditor(f);
    });
  });

  // Live updates while typing (preview follows the name instantly)
  $('edName').addEventListener('input', function () {
    draft.name = this.value;
    $('dvName').textContent = draft.name;
    if (preview) preview.setName(certName(draft.name) || draft.name);
    setDetailErr('name', '');
  });
  $('edEmail').addEventListener('input', function () { draft.email = this.value.trim(); $('dvEmail').innerHTML = esc(draft.email).replace('@', '@<wbr>'); setDetailErr('email', ''); });
  $('edPhone').addEventListener('input', function () {
    draft.national = $('edPhone').value.trim();
    $('dvPhone').textContent = prettyPhone(draft.national);
  });
  ['edName', 'edEmail', 'edPhone'].forEach(function (id) {
    $(id).addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { e.preventDefault(); var f = this.closest('.detail').getAttribute('data-field'); commitEditor(f); closeEditor(f); }
      if (e.key === 'Escape') { e.preventDefault(); var g = this.closest('.detail').getAttribute('data-field'); closeEditor(g); }
    });
  });
  function commitEditor(f) {
    if (f === 'name') { var n = certName(draft.name); if (n) draft.name = n; }
    paintDetails();
  }

  function localCheck() {
    var ok = true;
    if (!certName(draft.name)) { setDetailErr('name', 'Use English letters (2–60), exactly as it should be printed.'); openEditor('name'); ok = false; }
    if (!detailEl('email').classList.contains('is-locked') && !validEmail(draft.email)) { setDetailErr('email', 'Please check your email address.'); if (ok) openEditor('email'); ok = false; }
    if (!indianMobile(draft.national)) { setDetailErr('phone', PHONE_MSG); if (ok) openEditor('phone'); ok = false; }
    return ok;
  }

  var sendBusy = false;
  $('btnSendCode').addEventListener('click', function () {
    if (sendBusy) return;
    ['name', 'email', 'phone'].forEach(function (f) { if (detailEl(f).classList.contains('is-editing')) { commitEditor(f); } });
    if (!localCheck()) return;
    if (!$('fConfirm').checked) {
      toast('Please tick the box to confirm your details are correct.');
      var chk = document.querySelector('.confirm__check');
      chk.classList.remove('shake'); void chk.offsetWidth; chk.classList.add('shake');
      return;
    }
    ['name', 'email', 'phone'].forEach(closeEditor);
    sendBusy = true;
    var btn = $('btnSendCode');
    busy(btn, true);
    API.call('confirm', { leadId: S.lead.id, leadKey: S.lead.key, name: draft.name, email: draft.email, phone: draft.national })
      .then(function (res) {
        if (!res.ok) {
          var er = res.errors || {};
          ['name', 'email', 'phone'].forEach(function (f) { if (er[f]) { setDetailErr(f, er[f]); openEditor(f); } });
          throw null;
        }
        S.contact = res.contact;
        if (res.contact && res.contact.name) { draft.name = res.contact.name; S.name = res.contact.name; }
        if (res.contact && res.contact.bestLevel && rank(res.contact.bestLevel) > rank(S.bestLevel)) S.bestLevel = res.contact.bestLevel;
        saveSession();
        paintDetails();
        if (otpOn()) return API.call('otp_send', { leadId: S.lead.id, leadKey: S.lead.key }).then(function (otp) { return { otp: otp }; });
        return API.call('cert_issue', { leadId: S.lead.id, leadKey: S.lead.key }).then(function (res) { return { cert: res }; });
      })
      .then(function (out) {
        sendBusy = false; busy(btn, false);
        if (out.otp) { S.otp = out.otp; openOtp(); return; }
        var res = out.cert;
        S.certificate = Object.assign({}, res.certificate, { emailed: res.emailed, masked: res.masked });
        if (S.certificate.level && rank(S.certificate.level) > rank(S.bestLevel)) S.bestLevel = S.certificate.level;
        saveSession();
        showCertificate(true);
      })
      .catch(function (err) {
        sendBusy = false; busy(btn, false);
        if (!err) return;
        if (err.code === 'no_lead') { S.lead = null; saveSession(); openContact(); }
        if (err.code === 'otp_required') { C.otpEnabled = true; }
        if (err.code === 'cooldown' && S.otp) { openOtp(); return; }
        toast(errText(err));
      });
  });
  $('btnBackDone').addEventListener('click', backToScore);

  /* ============================== 9. OTP ============================== */
  var resendTimer = null;
  function openOtp() {
    var o = S.otp || {};
    var where = o.channel === 'whatsapp' ? 'WhatsApp' : 'email';
    $('otpSentTo').innerHTML = 'We sent it to your ' + where + ' <strong>' + esc(o.masked || '') + '</strong>.';
    var tc = $('testCode');
    if (o.testCode) {
      tc.innerHTML = '<strong>' + (API.mode === 'demo' ? 'Demo mode' : 'Test mode') + '</strong> — no message is sent yet. Your code is <span class="testcode__code">' + esc(o.testCode) + '</span>';
      tc.hidden = false;
    } else tc.hidden = true;
    $('otpInput').value = '';
    $('otpErr').textContent = '';
    show('otp', 'otpTitle');
    setTimeout(function () { $('otpInput').focus(); }, 120);
    startResendTimer(45);
  }
  function startResendTimer(sec) {
    var b = $('btnResend');
    clearInterval(resendTimer);
    b.disabled = true;
    var left = sec;
    b.textContent = 'Send a new code (' + left + 's)';
    resendTimer = setInterval(function () {
      left -= 1;
      if (left <= 0) { clearInterval(resendTimer); b.disabled = false; b.textContent = 'Send a new code'; return; }
      b.textContent = 'Send a new code (' + left + 's)';
    }, 1000);
  }
  $('otpInput').addEventListener('input', function () {
    this.value = this.value.replace(/\D/g, '').slice(0, 6);
    $('otpErr').textContent = '';
    if (this.value.length === 6) verifyCode();
  });
  $('otpForm').addEventListener('submit', function (e) { e.preventDefault(); verifyCode(); });

  var verifyBusy = false;
  function verifyCode() {
    var code = $('otpInput').value;
    if (verifyBusy) return;
    if (code.length !== 6) { $('otpErr').textContent = 'Enter all 6 digits.'; return; }
    verifyBusy = true;
    busy($('btnVerify'), true);
    API.call('otp_verify', { leadId: S.lead.id, leadKey: S.lead.key, code: code }).then(function (res) {
      verifyBusy = false; busy($('btnVerify'), false);
      S.certificate = Object.assign({}, res.certificate, { emailed: res.emailed, masked: res.masked });
      saveSession();
      clearInterval(resendTimer);
      showCertificate(true);
    }).catch(function (err) {
      verifyBusy = false; busy($('btnVerify'), false);
      $('otpErr').textContent = errText(err);
      $('otpInput').select();
    });
  }
  $('btnResend').addEventListener('click', function () {
    var b = $('btnResend');
    busy(b, true);
    API.call('otp_send', { leadId: S.lead.id, leadKey: S.lead.key }).then(function (otp) {
      busy(b, false);
      S.otp = otp;
      openOtp();
      toast('A new code is on its way.');
    }).catch(function (err) { busy(b, false); toast(errText(err)); });
  });
  $('btnChangeDetails').addEventListener('click', function () { clearInterval(resendTimer); openConfirm(); });

  /* ===================== 10. REWARD REVEAL + CERTIFICATE ===================== */
  var finalPreview = null, revealTimer = null;
  function topReward(l) { var list = rewardsUpTo(l); return list[list.length - 1] || null; }

  function openReveal(level, done) {
    var r = topReward(level), rv = $('reveal');
    if (!r) { done(); return; }
    $('revealKicker').textContent = LABEL[level].toLowerCase() + ' level cleared · reward unlocked';
    $('revealTitle').textContent = r.title;
    $('revealFor').textContent = 'Yours with admission to ' + r.for.replace(/^./, function (c) { return c.toLowerCase(); }) + '*';
    CQRewards.render($('revealArt'), level, { parallax: true });
    rv.classList.remove('is-settling');
    rv.classList.add('is-open');
    rv.setAttribute('aria-hidden', 'false');
    document.body.classList.add('is-revealing');
    setTimeout(function () { confetti($('revealConfetti'), 70); }, 350);
    setTimeout(function () { try { $('btnRevealNext').focus({ preventScroll: true }); } catch (e) {} }, 1400);
    var closed = false;
    function close() {
      if (closed) return; closed = true;
      clearTimeout(revealTimer);
      rv.classList.add('is-settling');
      setTimeout(function () {
        rv.classList.remove('is-open', 'is-settling');
        rv.setAttribute('aria-hidden', 'true');
        document.body.classList.remove('is-revealing');
        done();
      }, 650);
    }
    $('btnRevealNext').onclick = close;
    revealTimer = setTimeout(close, 7000);
  }

  function showCertificate(fresh) {
    var cert = S.certificate, level = cert.level || '';
    if (fresh && level) { openReveal(level, function () { paintCertificate(true); }); paintCertificate(false); return; }
    paintCertificate(fresh);
  }

  function paintCertificate(drop) {
    var cert = S.certificate, level = cert.level || '';
    var nm = cert.name.split(' ')[0];
    $('certKicker').textContent = level ? 'render complete · ' + LABEL[level].toLowerCase() + ' level' : 'render complete';
    $('certTitle').textContent = (level ? 'Congratulations, ' : 'Well played, ') + nm + '!';
    $('certSub').textContent = level
      ? 'You cleared the ' + LABEL[level] + ' level. Download your certificate and bring it to ZICA Pune · Kothrud to claim your reward.'
      : 'Your certificate is ready. Clear any level to unlock a reward — you can try again anytime.';
    $('certFinal').innerHTML = '';
    finalPreview = CQCert.render($('certFinal'), cert, C.cert || {});

    // Reward card
    var card = $('rewardCard');
    card.hidden = !level;
    if (level) {
      var list = rewardsUpTo(level), top = list[list.length - 1];
      CQRewards.render($('rcardArt'), level, { small: true });
      $('rcardTag').textContent = list.length > 1 ? 'rewards unlocked · pick by programme' : 'reward unlocked';
      $('rcardTitle').textContent = top.title;
      $('rcardList').innerHTML = list.slice().reverse().map(function (r) {
        return '<li><strong>' + esc(r.title) + '</strong><span>with ' + esc(r.for) + '</span></li>';
      }).join('');
      card.classList.remove('is-dropping');
      if (drop && !reduceMotion) { void card.offsetWidth; card.classList.add('is-dropping'); }
    }
    $('claimBox').hidden = !level;
    $('claimTerms').textContent = '* ' + ((C.cert && C.cert.terms) || (CFG.DEFAULTS.cert || {}).terms || '');

    var pdf = $('btnPdf'), pr = $('btnPrint');
    if (cert.pdfUrl) { pdf.href = cert.pdfUrl; pr.href = cert.pdfUrl + '&view=1'; pdf.hidden = false; pr.hidden = false; }
    else { pdf.hidden = true; pr.hidden = true; }

    var wa = $('btnWa'), num = String(C.claimWhatsapp || '').replace(/\D/g, '');
    wa.hidden = !(num && level);
    if (num && level) {
      var t = 'Hi ZICA Pune, I\'m ' + cert.name + '. I cleared the ' + LABEL[level] + ' level of the Creative Quest (certificate ' + cert.id + '). I\'d like to know about the "' + topReward(level).title + '" offer and your courses.';
      wa.href = 'https://wa.me/' + num + '?text=' + encodeURIComponent(t);
    }
    var ex = $('btnExplore');
    ex.hidden = !C.siteHomeUrl;
    if (C.siteHomeUrl) ex.href = C.siteHomeUrl;

    var nx = level ? nextLevel(level) : 'basic', up = $('btnNextLevel');
    up.hidden = !nx;
    up.textContent = level ? 'Go for ' + LABEL[nx] + ' — Unlock a Bigger Reward' : 'Try a Level Again to Unlock a Reward';
    up.onclick = function () { if (level) startLevel(nx); else showLevel(); };

    var note;
    if (API.mode === 'demo') note = 'Demo mode: connect Supabase to create the downloadable PDF.';
    else if (cert.emailed) note = 'We\'ve also emailed your certificate link to ' + esc(cert.masked || 'your inbox') + '.';
    else note = 'Save the PDF now — keep it on your phone or print it for your visit.';
    $('certNote').innerHTML = note;
    if (current !== 'certificate') show('certificate', 'certTitle');
  }
  $('btnShare').addEventListener('click', function () {
    var cert = S.certificate || {};
    var url = String(cert.pageUrl || location.href).replace(/&k=[^&]+/, '');
    var data = { title: 'My ZICA Creative Quest certificate', text: 'I just cleared the ZICA Creative Quest! Try it yourself:', url: url };
    if (navigator.share) { navigator.share(data).catch(function () {}); return; }
    if (navigator.clipboard) navigator.clipboard.writeText(url).then(function () { toast('Link copied — paste it anywhere to share.'); });
  });
  // Close: back to the main ZICA Pune website when it's set, otherwise to the start.
  $('btnClose').addEventListener('click', function () {
    if (C.siteHomeUrl) { try { window.top.location.href = C.siteHomeUrl; } catch (e) { location.href = C.siteHomeUrl; } return; }
    show('welcome');
  });

  /* =============================== init =============================== */
  if (window.CQTorus) { torusA = CQTorus($('torus'), { mix: 0 }); torusA.start(); }
  $('btnStart').addEventListener('pointerenter', function () { if (torusA) { torusA.set(0.35); $('renderLabel').innerHTML = 'viewport · <b>rendering…</b>'; } });
  $('btnStart').addEventListener('pointerleave', function () { if (torusA) { torusA.set(0); $('renderLabel').innerHTML = 'viewport · <b>wireframe</b>'; } });
  try { applyBranding(); } catch (e) { if (window.console) console.error(e); }
  S.lead = recall('lead');
  S.contact = recall('contact');
  S.certificate = recall('cert');
  S.profile = recall('profile');
  S.bestLevel = recall('best') || '';
  S.finished = recall('finished') || [];
  S.tries = recall('tries') || {};
  if (S.profile) S.name = S.profile.name || '';
  S.result = recall('result');
  S.google = recall('google');
  if (S.google && googleExpired()) { S.google = null; store('google', null); }
  restoreScreen();
  handleAuthReturn();
  armBack();

  /** A refresh or reopened tab lands back on the same screen (and the same question). */
  function restoreScreen() {
    var q = recall('quiz'), scr = recall('screen');
    if (q && q.attemptId && (S.finished || []).indexOf(q.attemptId) < 0) {
      S.attemptId = q.attemptId; S.attemptNo = q.attemptNo || 1; S.level = q.level || 'basic';
      S.questions = q.questions || []; S.answers = q.answers || []; S.idx = Math.min(q.idx || 0, Math.max(0, S.questions.length - 1));
    }
    if (!S.profile || !scr || scr === 'welcome') return;
    try {
      if (scr === 'quiz' && quizOpen()) return beginQuiz(true);
      if (scr === 'certificate' && S.certificate) return paintCertificate(false);
      if (scr === 'result' && S.result) return showResult();
      if (scr === 'contact' && (S.result || S.bestLevel)) return openContact();
      if ((scr === 'confirm' || scr === 'otp') && S.contact && S.contact.email) return openConfirm();
      if (scr === 'about') return openAbout();
      showLevel();
    } catch (e) { if (window.console) console.error(e); }
  }

  /* Phone / browser Back steps back one screen inside the quest instead of leaving it
     (one spare history entry is kept; on the welcome screen Back leaves as normal). */
  function armBack() { try { history.pushState({ cq: 1 }, ''); } catch (e) {} }
  window.addEventListener('popstate', function () {
    if (current === 'welcome' && !$('reveal').classList.contains('is-open')) { history.back(); return; }
    armBack();
    goBack();
  });
  function goBack() {
    if ($('reveal').classList.contains('is-open')) { $('btnRevealNext').click(); return; }
    if (S.busy) return;
    switch (current) {
      case 'about': show('welcome'); break;
      case 'level': openAbout(); break;
      case 'quiz': if (S.idx > 0) prevQuestion(); else showLevel(); break;
      case 'contact':
        if (!$('leadForm').hidden && googleAvailable()) $('btnBackScore').click(); else backToScore();
        break;
      case 'confirm': backToScore(); break;
      case 'otp': openConfirm(); break;
      case 'result': case 'certificate': showLevel(); break;
      default: show('welcome');
    }
  }
})();
