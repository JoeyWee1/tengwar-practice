// Lesson player: runs the course in lessons.js on top of the practice app's writing pad.
import { transcribe, transcribePhrase } from './tengwar.js';
import { LESSONS, keysThrough } from './lessons.js';
import { WORDS, display } from './words.js';

const $ = (s) => document.querySelector(s);
const shuffle = (a) => {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; }
  return b;
};
const sample = (a, n) => shuffle(a).slice(0, n);
const ITEMS = new Map(LESSONS.flatMap((l) => l.items.map((i) => [i.id, i])));
const shown = (w) => display(WORDS.find((x) => x.word === w) || { word: w }); // capitalises names
const tengwar = (w) => transcribePhrase(w);

export function createLearn({ pad, renderBreakdown, setGhost, enter, leave, practiseLearned }) {
  // done: finished lesson numbers. misses: item id or word -> how many times to bring it back.
  // at: the lesson in progress, saved after every step so closing the app loses nothing.
  const saved = JSON.parse(localStorage.getItem('tw.learn') || '{}');
  const state = { done: saved.done || [], misses: saved.misses || {}, at: saved.at || null };
  const save = () => localStorage.setItem('tw.learn', JSON.stringify(state));

  const finished = () => LESSONS.filter((_, i) => state.done.includes(i));
  const nextLesson = () => LESSONS.findIndex((_, i) => !state.done.includes(i));

  // ---------- building a lesson ----------
  // Steps are plain data so they can be saved: {k: kind, id | w, opts?}
  function lessonSteps(n) {
    const l = LESSONS[n];
    const ids = l.items.map((i) => i.id);
    const steps = [{ k: 'idea' }];
    // meet the characters two at a time: trace both, then write both from memory
    for (let i = 0; i < ids.length; i += 2) {
      const pair = ids.slice(i, i + 2);
      steps.push(...pair.map((id) => ({ k: 'trace', id })), ...pair.map((id) => ({ k: 'recall', id })));
    }
    const earlier = LESSONS.slice(0, n).flatMap((x) => x.items.map((i) => i.id));
    const old = pickWeighted(earlier, 2);
    steps.push(...shuffle([...ids, ...old]).map((id, i) => pickStep(id, n, i % 2 ? 'sound' : 'glyph')));
    if (l.words.length) {
      const words = shuffle(l.words);
      const reads = words.length > 6 ? 3 : 2;
      steps.push(...words.slice(0, reads).map((w) => readStep(w, l.words)));
      steps.push(...words.slice(reads, reads + 5).map((w) => ({ k: 'write', w })));
    } else {
      steps.push(...shuffle(ids).map((id) => ({ k: 'recall', id })));
    }
    return steps;
  }
  function reviewSteps() {
    const done = finished();
    const last = Math.max(...state.done);
    const ids = pickWeighted(done.flatMap((l) => l.items.map((i) => i.id)), 8);
    const words = pickWeighted(done.flatMap((l) => l.words), 6);
    return [
      ...ids.map((id, i) => (i % 2 ? { k: 'recall', id } : pickStep(id, last, i % 4 ? 'sound' : 'glyph'))),
      ...words.map((w, i) => (i % 3 ? { k: 'write', w } : readStep(w, done.find((l) => l.words.includes(w)).words))),
    ];
  }
  // missed things first, the rest at random
  const pickWeighted = (list, n) => shuffle(list).sort((a, b) => (state.misses[b] || 0) - (state.misses[a] || 0)).slice(0, n);
  function pickStep(id, n, show) {
    const item = ITEMS.get(id);
    const all = LESSONS.slice(0, n + 1).flatMap((l) => l.items).filter((i) => i.glyph !== item.glyph);
    const near = LESSONS.find((l) => l.items.includes(item)).items.filter((i) => all.includes(i));
    const wrong = [...new Set([...shuffle(near), ...shuffle(all)])].slice(0, 3);
    return { k: 'pick', id, show, opts: shuffle([id, ...wrong.map((i) => i.id)]) };
  }
  const readStep = (w, list) => ({ k: 'read', w, opts: shuffle([w, ...sample(list.filter((x) => x !== w), 3)]) });

  // ---------- running ----------
  let run = null; // {n: lesson number or 'review', steps, i}
  function start(n) {
    begin({ n, steps: n === 'review' ? reviewSteps() : lessonSteps(n), i: 0 });
  }
  function begin(r) {
    run = r;
    $('#learn').close();
    enter();
    document.body.classList.add('learning');
    $('#lesson').hidden = false;
    show();
  }
  function exit() {
    run = null;
    document.body.classList.remove('learning', 'no-pad');
    $('#lesson').hidden = true;
    setGhost('', false);
    pad.clear();
    leave();
  }
  function advance() { run.i += 1; show(); }
  function result(key, ok) {
    if (ok) {
      if (state.misses[key] > 1) state.misses[key] -= 1; else delete state.misses[key];
    } else {
      state.misses[key] = Math.min(3, (state.misses[key] || 0) + 1);
      run.steps.push({ ...run.steps[run.i], again: true });
    }
  }
  function show() {
    const step = run.steps[run.i];
    state.at = step ? run : null;
    if (!step && run.n !== 'review' && !state.done.includes(run.n)) state.done.push(run.n);
    save();
    $('#lesson-title').textContent = run.n === 'review' ? 'Review' : `Lesson ${run.n + 1} · ${LESSONS[run.n].title}`;
    $('#lesson-progress').style.width = `${(100 * run.i) / run.steps.length}%`;
    const kind = step ? step.k : 'end';
    document.body.classList.toggle('no-pad', !['trace', 'recall', 'write'].includes(kind));
    pad.clear();
    setGhost('', false);
    const body = $('#lesson-body');
    body.className = `step-${kind}`;
    body.scrollTop = 0;
    VIEWS[kind](body, step);
    pad.resize();
  }

  // ---------- step views ----------
  const btn = (label, cls, fn) => {
    const b = document.createElement('button');
    b.textContent = label; b.className = cls; b.onclick = fn;
    return b;
  };
  const row = (...els) => {
    const d = document.createElement('div');
    d.className = 'step-actions'; d.append(...els);
    return d;
  };
  const again = (s) => (s.again ? '<span class="again">Let’s try this one again</span>' : '');

  const VIEWS = {
    idea(el) {
      const l = LESSONS[run.n];
      el.innerHTML = `<div class="idea"><h2>${l.title}</h2>${l.idea}
        ${l.show ? `<div class="shown">${l.show.map((w) => `<div><span class="tengwar">${tengwar(w)}</span><span>${shown(w)}</span></div>`).join('')}</div>` : ''}
        <h3>In this lesson</h3>${l.note ? `<p class="small">${l.note}</p>` : ''}
        <div class="shown">${l.items.map((i) => `<div><span class="tengwar">${i.glyph}</span><span>${i.label}</span></div>`).join('')}</div></div>`;
      el.append(row(btn('Start writing', 'primary', advance)));
    },
    trace(el, s) {
      const i = ITEMS.get(s.id);
      el.innerHTML = `<div class="ask"><span class="tengwar big">${i.glyph}</span>
        <div><div class="what">${i.label}</div><div class="who">${i.name}</div><p>${i.how}</p><p class="small">Trace the faint shape a few times, saying the sound.</p></div></div>`;
      setTimeout(() => { if (run?.steps[run.i] === s) setGhost(i.glyph, true); });
      const clear = btn('Trace again', '', () => pad.clear());
      el.append(row(clear, btn('Next', 'primary', advance)));
    },
    recall(el, s) {
      const i = ITEMS.get(s.id);
      writeFromMemory(el, s, s.id, i.label, i.glyph, (box) => {
        box.innerHTML = `<div class="who">${i.name}</div><p>${i.how}</p>`;
      });
    },
    write(el, s) {
      writeFromMemory(el, s, s.w, shown(s.w), tengwar(s.w), (box) => {
        const units = s.w.split(' ').flatMap((w) => transcribe(w).units);
        const ol = document.createElement('ol');
        ol.className = 'breakdown';
        renderBreakdown(ol, { units });
        box.append(ol);
      });
    },
    pick(el, s) {
      const i = ITEMS.get(s.id);
      const glyph = s.show === 'glyph';
      choose(el, s, s.id, glyph ? 'What does this stand for?' : 'Which one is this?',
        glyph ? `<span class="tengwar big">${i.glyph}</span>` : `<span class="what">${i.label}</span>`,
        (o) => (glyph ? { text: ITEMS.get(o).label } : { text: ITEMS.get(o).glyph, tengwar: true }),
        `<b>${i.label}</b>: ${i.name}. ${i.how}`);
    },
    read(el, s) {
      choose(el, s, s.w, 'Which word is this?', `<span class="tengwar big">${tengwar(s.w)}</span>`, (o) => ({ text: shown(o) }), `It says <b>${shown(s.w)}</b>.`);
    },
    end(el) {
      const review = run.n === 'review';
      const next = nextLesson();
      const missed = [...new Set(run.steps.filter((s) => s.again).map((s) => s.id || shown(s.w)))];
      el.innerHTML = `<div class="idea"><h2>${review ? 'Review finished' : `Lesson ${run.n + 1} finished`}</h2>
        ${next === -1 && !review ? '<p>That was the last lesson. You can now write English in Tengwar!</p>' : ''}
        <p>${missed.length ? `Worth another look: <b>${missed.join('</b>, <b>')}</b>. Review will bring these back first.` : 'You got everything right first time.'}</p></div>`;
      const r = row();
      if (finished().some((l) => l.words.length)) r.append(btn('Practise words I can spell', '', () => { practiseLearned(); exit(); }));
      if (next === -1) r.append(btn('Back to lessons', 'primary', () => { exit(); open(); }));
      else r.append(btn(`Lesson ${next + 1}: ${LESSONS[next].title}`, 'primary', () => start(next)));
      el.append(r);
    },
  };

  function writeFromMemory(el, s, key, prompt, answer, explain) {
    el.innerHTML = `<div class="ask"><div>${again(s)}<div class="small">Write this from memory</div><div class="what">${prompt}</div></div></div>`;
    const reveal = btn('Show answer', 'primary', () => {
      const ask = el.querySelector('.ask');
      const g = document.createElement('span');
      g.className = 'tengwar big'; g.textContent = answer;
      ask.append(g);
      const box = document.createElement('div');
      box.className = 'explain';
      explain(box);
      ask.append(box);
      const trace = btn('Trace', '', () => {
        const on = !trace.classList.contains('on');
        trace.classList.toggle('on', on);
        setGhost(answer, on);
      });
      const grade = (ok) => () => { result(key, ok); advance(); };
      actions.replaceWith(row(trace, btn('✗ Not quite', 'bad', grade(false)), btn('✓ Got it', 'good', grade(true))));
      pad.resize();
    });
    const actions = row(reveal);
    el.append(actions);
  }

  function choose(el, s, key, question, prompt, option, explanation) {
    el.innerHTML = `<div class="quiz">${again(s)}<div class="small">${question}</div>${prompt}<div class="options"></div><p class="verdict" aria-live="polite"></p></div>`;
    const right = s.id || s.w;
    const box = el.querySelector('.options');
    const buttons = s.opts.map((o) => {
      const { text, tengwar: tg } = option(o);
      const b = btn(text, tg ? 'tengwar' : '', () => {
        const ok = o === right;
        result(key, ok);
        buttons.forEach((x, i) => { x.disabled = true; if (s.opts[i] === right) x.classList.add('good'); });
        if (!ok) b.classList.add('bad');
        el.querySelector('.verdict').innerHTML = `${ok ? 'Yes.' : 'Not quite.'} ${explanation}`;
        el.append(row(btn('Next', 'primary', advance)));
      });
      return b;
    });
    box.append(...buttons);
  }

  // ---------- lesson list ----------
  function open() {
    const next = nextLesson();
    const top = $('#learn-top');
    top.innerHTML = `<p>${state.done.length ? `${state.done.length} of ${LESSONS.length} lessons finished.` : 'Twenty short lessons, from your first strokes to whole phrases. Each one uses only what you have already learned.'}</p>`;
    const r = row();
    if (state.at) {
      const { at } = state;
      r.append(btn(at.n === 'review' ? 'Continue review' : `Continue lesson ${at.n + 1}`, 'primary', () => begin(at)));
    } else if (next !== -1) {
      r.append(btn(`Start lesson ${next + 1}`, 'primary', () => start(next)));
    }
    if (state.done.length) r.append(btn('Review what I’ve learned', '', () => start('review')));
    top.append(r);
    $('#learn-list').replaceChildren(...LESSONS.map((l, i) => {
      const li = document.createElement('li');
      const b = btn('', `lesson-row${state.done.includes(i) ? ' done' : ''}${i === next ? ' next' : ''}`, () => start(i));
      b.innerHTML = `<span class="num">${state.done.includes(i) ? '✓' : i + 1}</span><span class="name">${l.title}</span><span class="tengwar">${l.items.map((x) => x.glyph).join(' ')}</span>`;
      li.append(b);
      return li;
    }));
    $('#learn').showModal();
  }

  $('#lesson-exit').onclick = exit;
  $('#lesson-guide').onclick = () => $('#guide').showModal();

  return {
    open,
    knownKeys: () => keysThrough(finished()),
    finishedWords: () => finished().flatMap((l) => l.words).filter((w) => !w.includes(' ')),
    reset() { state.done = []; state.misses = {}; state.at = null; save(); },
  };
}
