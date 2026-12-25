// English orthographic-mode transcriber for the Tengwar.
// Conventions follow the English Mode section of the Tecendil Tengwar Handbook
// (tehtar on the FOLLOWING tengwa, dot below for silent e, bar below for doubled
// consonants, bar above for nasals, hook for final s, abbreviations for the/of/and).
// Output uses the CSUR / Free Tengwar code points supported by the Alcarin Tengwar font.

const T = {
  tinco: 0xE000, parma: 0xE001, calma: 0xE002, quesse: 0xE003,
  ando: 0xE004, umbar: 0xE005, anga: 0xE006, ungwe: 0xE007,
  thule: 0xE008, formen: 0xE009, harma: 0xE00A, hwesta: 0xE00B,
  anto: 0xE00C, ampa: 0xE00D, anca: 0xE00E, unque: 0xE00F,
  numen: 0xE010, malta: 0xE011, noldo: 0xE012, nwalme: 0xE013,
  ore: 0xE014, vala: 0xE015, anna: 0xE016, vilya: 0xE017,
  extAndo: 0xE01C, extUmbar: 0xE01D,
  romen: 0xE020, arda: 0xE021, lambe: 0xE022, alda: 0xE023,
  silme: 0xE024, silmeNuq: 0xE025, esse: 0xE026, esseNuq: 0xE027,
  hyarmen: 0xE028, hwestaS: 0xE029, yanta: 0xE02A, ure: 0xE02B,
  longCarrier: 0xE02C, shortCarrier: 0xE02E,
};
const M = {
  a: 0xE040,          // three dots above
  dotBelow: 0xE045,   // silent e
  e: 0xE046,          // acute
  ee: 0xE048,         // double acute
  i: 0xE044,          // dot above
  o: 0xE04A,          // right curl
  u: 0xE04C,          // left curl
  wave: 0xE04F,       // w-glide (qu)
  nasal: 0xE050,      // bar above
  doubler: 0xE051,    // bar below
  y: 0xE053,          // breve-shaped omatehta
  sHook: 0xE059,      // sa-rincë (final s hook)
  barBelowExt: 0xE051,
};

const NAMES = {
  [T.tinco]: 'tinco', [T.parma]: 'parma', [T.calma]: 'calma', [T.quesse]: 'quessë',
  [T.ando]: 'ando', [T.umbar]: 'umbar', [T.anga]: 'anga', [T.ungwe]: 'ungwë',
  [T.thule]: 'súlë (thúlë)', [T.formen]: 'formen', [T.harma]: 'harma', [T.hwesta]: 'hwesta',
  [T.anto]: 'anto', [T.ampa]: 'ampa', [T.anca]: 'anca', [T.unque]: 'unquë',
  [T.numen]: 'númen', [T.malta]: 'malta', [T.noldo]: 'noldo', [T.nwalme]: 'ñwalmë',
  [T.ore]: 'óre', [T.vala]: 'vala', [T.anna]: 'anna', [T.vilya]: 'vilya',
  [T.extAndo]: 'extended ando', [T.extUmbar]: 'extended umbar',
  [T.romen]: 'rómen', [T.lambe]: 'lambë', [T.alda]: 'alda',
  [T.silme]: 'silmë', [T.silmeNuq]: 'silmë nuquerna', [T.esse]: 'essë', [T.esseNuq]: 'essë nuquerna',
  [T.hyarmen]: 'hyarmen', [T.hwestaS]: 'hwesta sindarinwa',
  [T.shortCarrier]: 'short carrier (telco)', [T.longCarrier]: 'long carrier',
};
const MARK_NAMES = {
  [M.a]: 'a (three dots)', [M.e]: 'e (acute)', [M.ee]: 'ee (double acute)', [M.i]: 'i (dot)',
  [M.o]: 'o (right curl)', [M.u]: 'u (left curl)', [M.y]: 'y (breve)',
  [M.wave]: 'w-glide (wave)', [M.nasal]: 'nasal bar above', [M.doubler]: 'doubling bar below',
  [M.dotBelow]: 'silent e (dot below)', [M.sHook]: 's-hook',
};

const VOWEL_MARK = { a: M.a, e: M.e, i: M.i, o: M.o, u: M.u, y: M.y };

// Words where "th" is voiced (as in "this") -> anto.
const VOICED_TH = new Set([
  'this', 'that', 'these', 'those', 'than', 'then', 'there', 'their', 'theirs', 'they',
  'them', 'themselves', 'though', 'thus', 'thee', 'thine', 'thou', 'thy', 'with', 'within',
  'without', 'other', 'others', 'another', 'mother', 'father', 'brother', 'together',
  'weather', 'whether', 'either', 'neither', 'feather', 'rather', 'northern', 'southern',
  'gather', 'leather', 'smooth', 'breathe', 'bathe', 'clothes', 'worthy', 'farther', 'further',
  'altogether', 'therein', 'therewith', 'therefore', 'hither', 'thither', 'bother', 'brothers', 'mothers', 'fathers',
  // contractions, as they look once the apostrophe is dropped
  'thats', 'theres', 'theyll', 'theyre', 'theyve', 'theyd',
]);

// Words where "ng" before e/i is still the single sound of "ring" (unlike "finger" or "danger").
const PLAIN_NG = new Set([
  'singer', 'singers', 'singing', 'ringing', 'ringer', 'bringing', 'bringer', 'hanging', 'hanger',
  'longing', 'belonging', 'winged', 'ringed', 'swinging', 'clinging',
]);

const ABBREV = {
  the: { cps: [T.extAndo], note: 'Abbreviation: "the" is written with extended ando.' },
  of: { cps: [T.extUmbar], note: 'Abbreviation: "of" is written with extended umbar.' },
  and: { cps: [T.ando, M.nasal], note: 'Abbreviation: "and" is ando with a nasal bar, vowel left out.' },
};

const isVowelLetter = (c) => 'aeiou'.includes(c);

// Turn a word into tokens: {type:'C'|'V', letters, ...}
function tokenize(word) {
  const w = word;
  const toks = [];
  let i = 0;
  const at = (k) => w[k] || '';
  while (i < w.length) {
    const c = w[i];
    const two = w.slice(i, i + 2);

    // vowels
    if (isVowelLetter(c) || (c === 'y' && isVowelY(w, i))) {
      // diphthongs ai / oi: second element is written as anna (consonant-like)
      if ((two === 'ee' || two === 'oo')) {
        toks.push({ type: 'V', letters: two, mark: two === 'ee' ? [M.ee] : [M.o, M.o] });
        i += 2; continue;
      }
      toks.push({ type: 'V', letters: c, mark: [VOWEL_MARK[c]] });
      i += 1; continue;
    }

    // consonants
    let tok = null;
    const next = at(i + 2);
    if (two === 'th') tok = { letters: 'th', base: VOICED_TH.has(w) ? T.anto : T.thule };
    else if (two === 'sh') tok = { letters: 'sh', base: T.harma };
    else if (two === 'ch') tok = { letters: 'ch', base: T.calma };
    else if (two === 'ph') tok = { letters: 'ph', base: T.formen };
    else if (two === 'wh') tok = { letters: 'wh', base: T.hwestaS };
    else if (two === 'gh') tok = { letters: 'gh', base: T.unque };
    else if (two === 'ck') tok = { letters: 'ck', base: T.quesse };
    else if (two === 'qu') tok = { letters: 'qu', base: T.quesse, extra: [M.wave] };
    else if (two === 'll') tok = { letters: 'll', base: T.alda };
    else if (two === 'ng') {
      if (next && 'eiy'.includes(next) && !PLAIN_NG.has(w)) tok = { letters: 'ng', base: T.ungwe, extra: [M.nasal], note: 'n + soft g' };
      else tok = { letters: 'ng', base: T.nwalme };
    }
    if (tok) { tok.type = 'C'; toks.push(tok); i += 2; continue; }

    // doubled single consonant (not ll handled above)
    const base = singleConsonant(w, i);
    if (base == null) { i += 1; continue; } // skip unknown chars
    if (c === at(i + 1) && c !== 'h' && c !== 'w' && c !== 'y') {
      toks.push({ type: 'C', letters: c + c, base, extra: [M.doubler] });
      i += 2; continue;
    }
    toks.push({ type: 'C', letters: c, base });
    i += 1;
  }
  return toks;
}

function isVowelY(w, i) {
  // consonant y: word-initial before a vowel, or after a vowel (diphthong ay/ey/oy/uy)
  const prev = w[i - 1] || '';
  const next = w[i + 1] || '';
  if (i === 0 && (isVowelLetter(next))) return false;
  if (isVowelLetter(prev)) return false;
  return true;
}

function singleConsonant(w, i) {
  const c = w[i];
  const next = w[i + 1] || '';
  switch (c) {
    case 't': return T.tinco;
    case 'p': return T.parma;
    case 'c': return next && 'eiy'.includes(next) ? T.silme : T.quesse;
    case 'k': return T.quesse;
    case 'q': return T.quesse;
    case 'd': return T.ando;
    case 'b': return T.umbar;
    case 'j': return T.anga;
    case 'g': return T.ungwe;
    case 'f': return T.formen;
    case 'v': return T.ampa;
    case 'n': return T.numen;
    case 'm': return T.malta;
    case 'r': return T.romen; // decided later (rómen vs óre)
    case 'w': return T.vala;
    case 'y': return T.anna;
    case 'l': return T.lambe;
    case 's': return T.silme;
    case 'z': return T.esse;
    case 'h': return T.hyarmen;
    case 'x': return T.quesse; // + s-hook
    default: return null;
  }
}

const NASAL_TARGETS = {
  n: new Set([T.tinco, T.ando, T.thule, T.anto, T.calma, T.anga, T.quesse]),
  m: new Set([T.parma, T.umbar]),
};

// Main entry: returns { text, units, notes }
// units: [{ letters, base, above:[], below:[], parts:[strings] }]
export function transcribe(raw) {
  const word = raw.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z]/g, '');
  if (!word) return { text: '', units: [], notes: [] };
  if (ABBREV[word]) {
    const a = ABBREV[word];
    return {
      text: String.fromCodePoint(...a.cps),
      units: [{ letters: word, cps: a.cps, parts: [a.note] }],
      notes: [a.note],
    };
  }

  let toks = tokenize(word);
  const notes = [];

  // diphthongs ai / oi: treat the i as anna carrying nothing
  for (let k = 0; k < toks.length - 1; k++) {
    const a = toks[k], b = toks[k + 1];
    if (a.type === 'V' && b.type === 'V' && b.letters === 'i' && (a.letters === 'a' || a.letters === 'o')) {
      toks[k + 1] = { type: 'C', letters: 'i', base: T.anna, diph: true };
    }
  }

  // x -> quesse + s-hook
  toks.forEach((t) => { if (t.letters === 'x') t.extra = [...(t.extra || []), M.sHook]; });

  // silent final e
  let silentE = false;
  const last = toks[toks.length - 1];
  if (last && last.type === 'V' && last.letters === 'e' && toks.length >= 3) {
    const prev = toks[toks.length - 2];
    const hasEarlierVowel = toks.slice(0, -2).some((t) => t.type === 'V' || t.diph);
    if (prev.type === 'C' && hasEarlierVowel) {
      toks.pop();
      prev.below = [...(prev.below || []), M.dotBelow];
      prev.silentE = true;
      silentE = true;
    }
  }

  // final s after a consonant -> hook on the previous tengwa
  const lt = toks[toks.length - 1];
  const pt = toks[toks.length - 2];
  if (lt && pt && lt.type === 'C' && lt.letters === 's' && pt.type === 'C' && !pt.silentE && pt.letters !== 'x' && !pt.letters.includes('s')) {
    toks.pop();
    pt.hook = true;
  }

  // rómen before a vowel, óre otherwise
  toks.forEach((t, k) => {
    if (t.base === T.romen) {
      const n = toks[k + 1];
      if (!(n && n.type === 'V')) t.base = T.ore;
    }
  });

  // nasal bar: n before t/d/th/ch/j/k, m before p/b -> merge
  const merged = [];
  for (let k = 0; k < toks.length; k++) {
    const t = toks[k], n = toks[k + 1];
    if (t.type === 'C' && (t.letters === 'n' || t.letters === 'm') && n && n.type === 'C' && !n.extra?.includes(M.doubler) && NASAL_TARGETS[t.letters].has(n.base) && !n.extra?.includes(M.nasal)) {
      n.letters = t.letters + n.letters;
      n.extra = [M.nasal, ...(n.extra || [])];
      n.nasal = true;
      continue;
    }
    merged.push(t);
  }
  toks = merged;

  // place vowels on the following tengwa
  const units = [];
  let pending = null;
  const flush = () => {
    if (pending) {
      units.push({ letters: pending.letters, base: T.shortCarrier, above: pending.mark, below: [], vowelOnly: true });
      pending = null;
    }
  };
  for (const t of toks) {
    if (t.type === 'V') {
      flush();
      pending = t;
    } else {
      const u = {
        letters: (pending ? pending.letters : '') + t.letters,
        base: t.base,
        above: [...(t.extra || []).filter((m) => m !== M.doubler && m !== M.sHook)],
        below: [...(t.extra || []).filter((m) => m === M.doubler || m === M.sHook), ...(t.below || [])],
        tok: t,
        vowel: pending,
      };
      if (pending) {
        u.above.push(...pending.mark);
        if (u.base === T.silme) u.base = T.silmeNuq;
        if (u.base === T.esse) u.base = T.esseNuq;
      }
      if (t.hook) { u.below.push(M.sHook); u.letters += 's'; }
      if (t.silentE) u.letters += 'e';
      pending = null;
      units.push(u);
    }
  }
  flush();

  // explanations
  for (const u of units) {
    const parts = [];
    if (u.vowelOnly) {
      parts.push(`"${u.letters}" has no following consonant, so it sits on a short carrier with ${markName(u.above)}`);
    } else {
      const t = u.tok;
      let cons = t.letters;
      if (t.nasal) cons = t.letters;
      let s = `"${cons}" → ${NAMES[u.base] || '?'}`;
      if (t.nasal) s += ' with a bar above (nasal before same-series consonant)';
      if (t.letters.length === 2 && t.letters[0] === t.letters[1] && t.letters !== 'll') s += ' with a bar below (doubled letter)';
      if (t.letters === 'll') s += ' (ll is written alda)';
      if (t.letters === 'qu') s += ' with a wave above (qu)';
      if (t.letters === 'x') s += ' with a hook (x = k + s)';
      if (t.diph) s += ' (second half of a diphthong)';
      if (t.note) s += ' with a bar above (' + t.note + ')';
      if (u.base === T.silmeNuq || u.base === T.esseNuq) s += ' — flipped (nuquerna) to make room for the vowel';
      parts.push(s);
      if (u.vowel) parts.push(`vowel "${u.vowel.letters}" before it goes on top: ${markName(u.vowel.mark)}`);
      if (t.hook) parts.push('final "s" is a hook on this tengwa');
      if (t.silentE) parts.push('final silent "e" is a dot below this tengwa');
    }
    u.parts = parts;
    u.cps = [u.base, ...u.below, ...u.above];
  }

  const text = units.map((u) => String.fromCodePoint(...u.cps)).join('');
  return { text, units, notes };
}

function markName(marks) {
  if (marks.length === 2 && marks[0] === M.o && marks[1] === M.o) return 'oo (two right curls)';
  return marks.map((m) => MARK_NAMES[m]).join(' + ');
}

// Punctuation from the handbook: dots (pusta) for pauses, and Tengwar forms of ! and ?.
export const PUNCTUATION = { ',': '\uE060', '.': '\uE061', ':': '\uE062', '!': '\uE065', '?': '\uE066' };

export function transcribePhrase(s) {
  return s.trim().split(/\s+/).map((w) => transcribe(w).text).join(' ');
}

export { T, M, NAMES };
