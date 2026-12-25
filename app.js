import { transcribe, T, M, NAMES, PUNCTUATION } from './tengwar.js';
import { WORDS, display } from './words.js';
import { canSpell } from './lessons.js';
import { createLearn } from './learn.js';
import { createReader } from './reader.js';

const $ = (s) => document.querySelector(s);
const cp = (...c) => String.fromCodePoint(...c);

// ---------- settings & stats ----------
const DEFAULTS = { source: 'mix', level: '0', touch: 'auto', width: 3.5, pressure: true, lines: true, autoclear: true, theme: 'dark' };
const settings = { ...DEFAULTS, ...JSON.parse(localStorage.getItem('tw.settings') || '{}') };
const stats = JSON.parse(localStorage.getItem('tw.stats') || '{}'); // word -> {r, w}
const saveSettings = () => localStorage.setItem('tw.settings', JSON.stringify(settings));
const saveStats = () => localStorage.setItem('tw.stats', JSON.stringify(stats));

// ---------- word picking ----------
let current = null;
let history = [];
function pool() {
  if (settings.source === 'learned') {
    const known = learn.knownKeys();
    const words = WORDS.filter((w) => canSpell(known, w.word));
    const have = new Set(words.map((w) => w.word));
    return [...words, ...learn.finishedWords().filter((w) => !have.has(w)).map((word) => ({ word, level: 1, tag: 'english' }))];
  }
  return WORDS.filter((w) => {
    if (settings.level !== '0' && String(w.level) !== settings.level) return false;
    if (settings.source === 'english') return w.tag === 'english';
    if (settings.source === 'lotr') return w.tag === 'lotr';
    return true;
  });
}
function pickWord() {
  let p = pool();
  if (!p.length) p = WORDS;
  // mix: roughly 1 in 6 words from Tolkien
  if (settings.source === 'mix') {
    const wantLotr = Math.random() < 0.17;
    const sub = p.filter((w) => (w.tag === 'lotr') === wantLotr);
    if (sub.length) p = sub;
  }
  const recent = new Set(history.slice(-15));
  const weights = p.map((w) => {
    if (recent.has(w.word)) return 0.02;
    const s = stats[w.word];
    if (!s) return 1.5;                       // unseen
    return Math.max(0.2, 1 + 1.5 * s.w - 0.5 * s.r); // missed words come back more
  });
  let total = weights.reduce((a, b) => a + b, 0);
  let r = Math.random() * total;
  for (let i = 0; i < p.length; i++) { r -= weights[i]; if (r <= 0) return p[i]; }
  return p[p.length - 1];
}

function nextWord() {
  current = pickWord();
  history.push(current.word);
  $('#word').textContent = display(current);
  $('#tag').textContent = current.tag === 'lotr' ? 'Middle-earth' : 'English';
  hideAnswer();
  if (settings.autoclear) pad.clear();
  updateScore();
}
function updateScore() {
  const vals = Object.values(stats);
  const r = vals.reduce((a, s) => a + s.r, 0), n = vals.reduce((a, s) => a + s.r + s.w, 0);
  $('#score').textContent = n ? `${r}/${n} correct` : '';
}

// ---------- answer panel ----------
function renderBreakdown(el, res) {
  el.innerHTML = '';
  for (const u of res.units) {
    const li = document.createElement('li');
    const g = document.createElement('span');
    g.className = 'tg';
    g.textContent = cp(...u.cps);
    li.append(g, document.createTextNode(u.parts.join('; ')));
    el.append(li);
  }
}
// Put text on the pad's tracing layer, shrunk if needed so long words fit.
function setGhost(text, show) {
  const g = $('#ghost');
  g.classList.toggle('show', show);
  g.innerHTML = '';
  const span = document.createElement('span');
  span.textContent = text;
  g.append(span);
  g.style.fontSize = '';
  if (!show) return;
  const room = g.clientWidth * 0.92;
  if (span.offsetWidth > room) g.style.fontSize = `${parseFloat(getComputedStyle(g).fontSize) * room / span.offsetWidth}px`;
}
let graded = false;
function showAnswer() {
  const res = transcribe(current.word);
  $('#answer-tengwar').textContent = res.text;
  renderBreakdown($('#breakdown'), res);
  $('#answer').hidden = false;
  $('#btn-reveal').textContent = 'Hide answer';
  graded = false;
  pad.resize();
}
function hideAnswer() {
  $('#answer').hidden = true;
  $('#btn-reveal').textContent = 'Show answer';
  $('#ghost').classList.remove('show');
  $('#btn-trace').classList.remove('on');
  pad.resize();
}
function grade(ok) {
  if (!graded) {
    const s = (stats[current.word] ||= { r: 0, w: 0 });
    ok ? s.r++ : s.w++;
    saveStats();
    graded = true;
  }
  nextWord();
}

// ---------- drawing pad (low-latency) ----------
const pad = (() => {
  const canvas = $('#canvas');
  // Plain, opaque canvas. The "desynchronized" low-latency mode is not used: on Samsung tablets it
  // showed a black backing and held strokes back for seconds. Drawing happens straight in the
  // pointer handlers, so ink appears on the very next frame.
  const ctx = canvas.getContext('2d', { alpha: false });
  const colors = () => (settings.theme === 'light'
    ? { bg: '#f6efe0', ink: '#1a140e' }
    : { bg: '#14120f', ink: '#fff8e6' });
  let dpr = 1;
  const strokes = [];       // finished strokes: {pts:[[x,y,w]], erase}
  let active = new Map();   // pointerId -> stroke
  let penSeen = false;

  function resize() {
    const r = canvas.getBoundingClientRect();
    dpr = window.devicePixelRatio || 1;
    const w = Math.round(r.width * dpr), h = Math.round(r.height * dpr);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w; canvas.height = h;
      redraw();
    }
  }
  function setStyle(s) {
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const c = colors();
    ctx.strokeStyle = s.erase ? c.bg : c.ink; ctx.fillStyle = ctx.strokeStyle;
    ctx.globalCompositeOperation = 'source-over';
  }
  function widthFor(e) {
    const base = settings.width * dpr;
    if (!settings.pressure || e.pointerType !== 'pen') return base;
    const p = e.pressure || 0.5;
    return base * (0.7 + 0.8 * p); // light touches still leave a clearly visible line
  }
  function seg(s, a, b) {
    ctx.lineWidth = s.erase ? 28 * dpr : (a[2] + b[2]) / 2;
    ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
  }
  function dot(s, a) {
    ctx.beginPath(); ctx.arc(a[0], a[1], (s.erase ? 28 * dpr : a[2]) / 2, 0, Math.PI * 2); ctx.fill();
  }
  function drawStroke(s) {
    setStyle(s);
    const p = s.pts;
    if (p.length === 1) { dot(s, p[0]); return; }
    for (let i = 1; i < p.length; i++) seg(s, p[i - 1], p[i]);
  }
  function redraw() {
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = colors().bg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    for (const s of strokes) drawStroke(s);
    for (const s of active.values()) drawStroke(s);
  }
  function allowed(e) {
    if (e.pointerType === 'pen') { penSeen = true; return true; }
    if (e.pointerType === 'mouse') return true;
    if (settings.touch === 'on') return true;
    if (settings.touch === 'off') return false;
    return !penSeen; // auto: fingers draw only until the pen has been used
  }
  function point(e, rect) {
    return [(e.clientX - rect.left) * dpr, (e.clientY - rect.top) * dpr, widthFor(e)];
  }
  let rect = null;
  canvas.addEventListener('pointerdown', (e) => {
    if (!allowed(e)) return;
    e.preventDefault();
    if (e.pointerType === 'pen') {
      // a palm that landed before the pen: drop any touch strokes in progress
      for (const [id, s] of active) if (s.type === 'touch') active.delete(id);
    }
    canvas.setPointerCapture(e.pointerId);
    rect = canvas.getBoundingClientRect();
    const erase = e.pointerType === 'pen' && (e.buttons & 32 || e.button === 5);
    const s = { pts: [point(e, rect)], erase, type: e.pointerType };
    active.set(e.pointerId, s);
    setStyle(s); dot(s, s.pts[0]);
    $('#pen-hint').style.display = 'none';
  });
  canvas.addEventListener('pointermove', (e) => {
    const s = active.get(e.pointerId);
    if (!s) return;
    e.preventDefault();
    const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
    setStyle(s);
    for (const ce of (evs.length ? evs : [e])) {
      const pt = point(ce, rect);
      const last = s.pts[s.pts.length - 1];
      if (Math.abs(pt[0] - last[0]) + Math.abs(pt[1] - last[1]) < 0.5) continue;
      s.pts.push(pt);
      seg(s, last, pt);
    }
  });
  const end = (e) => {
    const s = active.get(e.pointerId);
    if (!s) return;
    active.delete(e.pointerId);
    if (e.type === 'pointercancel' && s.type === 'touch') { redraw(); return; }
    strokes.push(s);
  };
  canvas.addEventListener('pointerup', end);
  canvas.addEventListener('pointercancel', end);
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  // stop the browser treating touches on the pad as scroll/zoom gestures
  canvas.addEventListener('touchstart', (e) => e.preventDefault(), { passive: false });
  canvas.addEventListener('touchmove', (e) => e.preventDefault(), { passive: false });

  new ResizeObserver(resize).observe(canvas);
  return {
    resize,
    clear() { strokes.length = 0; active.clear(); redraw(); },
    undo() { strokes.pop(); redraw(); },
    redraw,
  };
})();

// ---------- guide ----------
function buildGuide() {
  const cell = (tg, lt, nm) => `<div class="cell"><span class="tg">${tg}</span><span class="lt">${lt}</span><span class="nm">${nm}</span></div>`;
  const td = (c, lt) => `<td><span class="tg">${cp(c)}</span><span class="lt">${lt}</span><span class="nm">${NAMES[c]}</span></td>`;
  const ex = (w) => `<div class="example"><span class="tg">${transcribe(w).text}</span><span>${w}</span></div>`;
  const onT = (m) => cp(T.tinco, m);
  const carrier = (m) => cp(T.shortCarrier, m);
  $('#guide-content').innerHTML = `<div class="guide">
  <h3>The main consonants</h3>
  <p>Four columns (series), six rows (grades). Each row has the same shape idea: stems up or down, one bow or two.</p>
  <table class="series">
    <tr><th></th><th>I · t-series</th><th>II · p-series</th><th>III · ch-series</th><th>IV · k-series</th></tr>
    <tr><th>1</th>${td(T.tinco, 't')}${td(T.parma, 'p')}${td(T.calma, 'ch')}${td(T.quesse, 'c, k, q, ck')}</tr>
    <tr><th>2</th>${td(T.ando, 'd')}${td(T.umbar, 'b')}${td(T.anga, 'j')}${td(T.ungwe, 'g')}</tr>
    <tr><th>3</th>${td(T.thule, 'th (thin)')}${td(T.formen, 'f, ph')}${td(T.harma, 'sh')}${td(T.hwesta, '(kh)')}</tr>
    <tr><th>4</th>${td(T.anto, 'th (this)')}${td(T.ampa, 'v')}${td(T.anca, '(zh)')}${td(T.unque, 'gh')}</tr>
    <tr><th>5</th>${td(T.numen, 'n')}${td(T.malta, 'm')}${td(T.noldo, '(ng, unused)')}${td(T.nwalme, 'ng')}</tr>
    <tr><th>6</th>${td(T.ore, 'r (not before a vowel)')}${td(T.vala, 'w')}${td(T.anna, 'y (consonant)')}${td(T.vilya, '(unused)')}</tr>
  </table>

  <h3>Additional letters</h3>
  <div class="grid">
    ${cell(cp(T.romen), 'r', 'rómen: r before a vowel')}
    ${cell(cp(T.lambe), 'l', 'lambë')}
    ${cell(cp(T.alda), 'll', 'alda')}
    ${cell(cp(T.silme), 's', 'silmë; soft c too')}
    ${cell(cp(T.silmeNuq), 's + vowel', 'silmë nuquerna (flipped to hold a tehta)')}
    ${cell(cp(T.esse), 'z', 'essë')}
    ${cell(cp(T.esseNuq), 'z + vowel', 'essë nuquerna')}
    ${cell(cp(T.hyarmen), 'h', 'hyarmen')}
    ${cell(cp(T.hwestaS), 'wh', 'hwesta sindarinwa')}
    ${cell(cp(T.shortCarrier), '—', 'short carrier: holds a vowel with no consonant after it')}
  </div>

  <h3>Vowels (tehtar)</h3>
  <p>A vowel is written as a mark <b>above the next consonant</b>. Read it before the letter it sits on. If no consonant follows (end of word, or another vowel next), put it on a short carrier.</p>
  <div class="grid">
    ${cell(carrier(M.a), 'a', 'three dots')}
    ${cell(carrier(M.e), 'e', 'acute stroke')}
    ${cell(carrier(M.i), 'i', 'single dot')}
    ${cell(carrier(M.o), 'o', 'right curl')}
    ${cell(carrier(M.u), 'u', 'left curl')}
    ${cell(carrier(M.y), 'y (vowel)', 'breve-like arc')}
    ${cell(carrier(M.ee), 'ee', 'doubled acute')}
    ${cell(carrier(M.o, M.o), 'oo', 'doubled curl')}
  </div>
  ${ex('cat')}${ex('stone')}${ex('idea')}

  <h3>Special marks</h3>
  <div class="grid">
    ${cell(cp(T.lambe, M.dotBelow), 'silent e', 'dot under the last consonant')}
    ${cell(onT(M.doubler), 'tt, pp…', 'bar below = doubled consonant')}
    ${cell(onT(M.nasal), 'nt, nd, mp…', 'bar above = n or m before it')}
    ${cell(cp(T.tinco, M.sHook), 'final s', 'hook after a consonant')}
    ${cell(cp(T.quesse, M.sHook), 'x', 'k with an s-hook')}
    ${cell(cp(T.quesse, M.wave), 'qu', 'quessë with a wave')}
  </div>
  ${ex('hope')}${ex('little')}${ex('hand')}${ex('stamp')}${ex('hobbits')}

  <h3>Diphthongs</h3>
  <p>In ai, ay, oi, oy, ey the second half is <b>anna</b> and the first vowel sits on it. In aw, ow, ew it is <b>vala</b>.</p>
  ${ex('rain')}${ex('boy')}${ex('snow')}

  <h3>Short words</h3>
  <div class="grid">
    ${cell(transcribe('the').text, 'the', 'extended ando')}
    ${cell(transcribe('of').text, 'of', 'extended umbar')}
    ${cell(transcribe('and').text, 'and', 'ando + nasal bar')}
  </div>

  <h3>Punctuation</h3>
  <div class="grid">
    ${[[',', 'comma'], ['.', 'full stop'], [':', 'colon'], ['!', 'exclamation mark'], ['?', 'question mark']].map(([c, nm]) => cell(cp(T.tinco) + PUNCTUATION[c], c, nm)).join('')}
  </div>
  <p>Reading mode leaves out quotation marks and apostrophes: "don't" is written as "dont".</p>

  <h3>Tips</h3>
  <ul>
    <li>Spell the word, not the sound: "night" keeps its gh (unquë), "knight" keeps its k.</li>
    <li>The o curl and u curl are mirror images; they are easy to swap.</li>
    <li>Use the Trace button after revealing an answer to write over a faint copy.</li>
  </ul>
  </div>`;
}

// ---------- lessons ----------
const learn = createLearn({
  pad,
  renderBreakdown,
  setGhost,
  enter() { hideAnswer(); },
  leave() { nextWord(); },
  practiseLearned() {
    settings.source = 'learned';
    settings.level = '0';
    $('#set-source').value = 'learned';
    $('#set-level').value = '0';
    saveSettings();
  },
});

const reader = createReader({ renderBreakdown, knownKeys: () => learn.knownKeys(), resizePad: () => pad.resize() });

// ---------- wiring ----------
function bind() {
  $('#btn-next').onclick = () => nextWord();
  $('#btn-reveal').onclick = () => ($('#answer').hidden ? showAnswer() : hideAnswer());
  $('#btn-right').onclick = () => grade(true);
  $('#btn-wrong').onclick = () => grade(false);
  $('#btn-trace').onclick = () => {
    const on = !$('#ghost').classList.contains('show');
    setGhost(transcribe(current.word).text, on);
    $('#btn-trace').classList.toggle('on', on);
  };
  $('#btn-undo').onclick = () => pad.undo();
  $('#btn-clear').onclick = () => pad.clear();
  $('#btn-guide').onclick = () => { $('#guide').showModal(); };
  $('#btn-learn').onclick = () => learn.open();
  $('#btn-read').onclick = () => reader.open();
  $('#btn-settings').onclick = () => { $('#settings').showModal(); };
  document.querySelectorAll('dialog .close').forEach((b) => (b.onclick = () => b.closest('dialog').close()));
  document.querySelectorAll('dialog').forEach((d) => d.addEventListener('click', (e) => { if (e.target === d) d.close(); }));

  const inp = $('#lookup-input');
  inp.addEventListener('input', () => {
    const words = inp.value.trim().split(/\s+/).filter(Boolean);
    const results = words.map((w) => transcribe(w));
    $('#lookup-out').textContent = results.map((r) => r.text).join('  ');
    const bd = $('#lookup-breakdown');
    bd.innerHTML = '';
    if (results.length === 1) renderBreakdown(bd, results[0]);
  });

  // settings
  const src = $('#set-source'), lvl = $('#set-level'), tch = $('#set-touch'), wid = $('#set-width');
  const thm = $('#set-theme'), prs = $('#set-pressure'), lns = $('#set-lines'), acl = $('#set-autoclear');
  src.value = settings.source; lvl.value = settings.level; tch.value = settings.touch; wid.value = settings.width;
  thm.value = settings.theme; prs.checked = settings.pressure; lns.checked = settings.lines; acl.checked = settings.autoclear;
  const apply = () => {
    Object.assign(settings, { theme: thm.value, source: src.value, level: lvl.value, touch: tch.value, width: Number(wid.value), pressure: prs.checked, lines: lns.checked, autoclear: acl.checked });
    $('#guidelines').classList.toggle('show', settings.lines);
    document.body.classList.toggle('light', settings.theme === 'light');
    pad.redraw();
    saveSettings();
  };
  [thm, src, lvl, tch, wid, prs, lns, acl].forEach((el) => el.addEventListener('change', apply));
  src.addEventListener('change', nextWord); lvl.addEventListener('change', nextWord);
  $('#reset-stats').onclick = () => {
    if (confirm('Reset your progress, including lessons?')) { learn.reset(); reader.reset(); for (const k in stats) delete stats[k]; saveStats(); updateScore(); }
  };
  $('#guidelines').classList.toggle('show', settings.lines);
  document.body.classList.toggle('light', settings.theme === 'light');
}

async function start() {
  bind();
  buildGuide();
  try { await document.fonts.load("40px 'Alcarin Tengwar'", cp(T.tinco)); } catch {}
  nextWord();
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js').then((reg) => reg.update()).catch(() => {});
    // when a new version takes over, reload once so the installed app runs the new code
    let reloaded = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (reloaded || !navigator.serviceWorker.controller) return;
      reloaded = true;
      location.reload();
    });
  }
}
start();
