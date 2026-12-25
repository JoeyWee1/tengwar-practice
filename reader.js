// Reading mode: shows a sentence from texts.js in Tengwar, with the English one tap away.
import { transcribe, PUNCTUATION } from './tengwar.js';
import { canSpell } from './lessons.js';
import { TEXTS } from './texts.js';

const $ = (s) => document.querySelector(s);

export const ALL = TEXTS.flatMap((book) => book.sentences.map((text, i) => ({
  id: `${book.id}:${i}`, book, text, length: text.split(' ').length,
})));

const LEVELS = {
  all: () => true,
  short: (s) => s.length <= 8,
  medium: (s) => s.length > 8 && s.length <= 15,
  long: (s) => s.length > 15,
};

// "word," -> { word, tengwar } with the punctuation in Tengwar and quotation marks left out
export function readWord(token) {
  const [, before, word, after] = token.match(/^([^\p{L}]*)(.*?)([^\p{L}]*)$/u);
  const marks = (s) => [...s].map((c) => PUNCTUATION[c] || '').join('');
  return { word, tengwar: marks(before) + transcribe(word).text + marks(after) };
}

export function createReader({ renderBreakdown, knownKeys, resizePad }) {
  const saved = JSON.parse(localStorage.getItem('tw.read') || '{}');
  const state = { book: saved.book || 'all', level: saved.level || 'all', seen: saved.seen || [], at: saved.at || null };
  const save = () => localStorage.setItem('tw.read', JSON.stringify(state));
  let trail = []; // sentences shown since opening, for Back
  let pos = -1;

  function pool() {
    const known = state.level === 'learned' ? knownKeys() : null;
    const fits = known ? (s) => canSpell(known, s.text) : LEVELS[state.level];
    return ALL.filter((s) => (state.book === 'all' || s.book.id === state.book) && fits(s));
  }

  function next() {
    if (pos < trail.length - 1) { pos += 1; show(); return; }
    const p = pool();
    let fresh = p.filter((s) => !state.seen.includes(s.id));
    if (!fresh.length) {
      // everything here has been read: start over, without repeating the current one straight away
      const ids = new Set(p.map((s) => s.id));
      state.seen = state.seen.filter((id) => !ids.has(id));
      fresh = p.filter((s) => s !== trail[pos]);
      if (!fresh.length) fresh = p;
    }
    if (!fresh.length) { show(); return; }
    trail.push(fresh[Math.floor(Math.random() * fresh.length)]);
    pos = trail.length - 1;
    show();
  }

  function show() {
    const s = trail[pos];
    const box = $('#reader-text');
    $('#reader-word').hidden = true;
    $('#reader-back').disabled = pos < 1;
    $('#reader-show').disabled = !s;
    $('#reader-hint').hidden = !s;
    showEnglish(false);
    box.classList.toggle('plain', !s);
    $('.reader-page').scrollTop = 0;
    if (!s) {
      box.textContent = state.level === 'learned'
        ? 'Your finished lessons don’t cover a whole sentence here yet. Whole sentences start to fit from about lesson 11. Until then, choose another length or book.'
        : 'There are no sentences of this length in this book. Choose another length or book.';
      return;
    }
    if (!state.seen.includes(s.id)) state.seen.push(s.id);
    state.at = s.id;
    save();
    box.replaceChildren(...s.text.split(' ').flatMap((token) => {
      const { word, tengwar } = readWord(token);
      const b = document.createElement('button');
      b.textContent = tengwar;
      b.onclick = () => explain(b, word);
      return [b, ' '];
    }));
    $('#reader-english p').textContent = s.text;
    $('#reader-english cite').textContent = `${s.book.title}, ${s.book.author} (${s.book.year})`;
  }

  function explain(b, word) {
    const again = b.classList.contains('on');
    document.querySelectorAll('#reader-text .on').forEach((x) => x.classList.remove('on'));
    b.classList.toggle('on', !again);
    const box = $('#reader-word');
    box.hidden = again;
    if (again) return;
    box.querySelector('b').textContent = word;
    renderBreakdown(box.querySelector('ol'), transcribe(word));
    box.scrollIntoView({ block: 'nearest' });
  }

  function showEnglish(on) {
    const box = $('#reader-english');
    box.hidden = !on;
    $('#reader-show').textContent = on ? 'Hide English' : 'Show English';
    if (on) box.scrollIntoView({ block: 'nearest' });
  }

  function restart() { trail = []; pos = -1; next(); }

  function open() {
    document.body.classList.add('reading');
    $('#reader').hidden = false;
    if (trail.length) return;
    const last = pool().find((s) => s.id === state.at);
    if (last) { trail = [last]; pos = 0; show(); } else next();
  }
  function close() {
    document.body.classList.remove('reading');
    $('#reader').hidden = true;
    resizePad();
  }

  const book = $('#reader-book'), level = $('#reader-level');
  book.append(new Option('All books', 'all'), ...TEXTS.map((t) => new Option(t.title, t.id)));
  book.value = state.book;
  level.value = state.level;
  book.onchange = () => { state.book = book.value; save(); restart(); };
  level.onchange = () => { state.level = level.value; save(); restart(); };
  $('#reader-exit').onclick = close;
  $('#reader-guide').onclick = () => $('#guide').showModal();
  $('#reader-show').onclick = () => showEnglish($('#reader-english').hidden);
  $('#reader-next').onclick = next;
  $('#reader-back').onclick = () => { pos -= 1; show(); };

  return { open, reset() { state.seen = []; state.at = null; trail = []; pos = -1; save(); } };
}
