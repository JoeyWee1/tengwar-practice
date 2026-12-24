// The step-by-step course: what each lesson teaches, in order.
// Every word in a lesson uses only letters and rules from that lesson or earlier ones
// (tests/lessons.test.mjs checks this against the transcriber).
import { transcribe, T, M, NAMES } from './tengwar.js';

const cp = (...c) => String.fromCodePoint(...c);
const on = (...m) => cp(T.shortCarrier, ...m);

// A character or mark to learn.
//   glyph: what is shown and traced    label: what it stands for (unique across the course)
//   keys:  the spelling features it unlocks, matching featuresOf() below
const letter = (code, label, keys, how) => ({ id: label, glyph: cp(code), label, name: NAMES[code], how, keys: keys.map((k) => `${k}>${code}`) });
const mark = (glyph, label, key, name, how) => ({ id: label, glyph, label, name, how, keys: [key] });

export const LESSONS = [
  {
    title: 'Stems and bows',
    idea: `<p>Most Tengwar are built from just two parts: a <b>stem</b> (the upright line) and a <b>bow</b> (the curve).</p>
      <p>Your first four letters all have a stem that drops <b>below</b> the line and a single bow. Only two things change:</p>
      <ul><li>Which side the bow is on: right for t and p, left for ch and k.</li>
      <li>Whether a bar closes the bow: open for t and ch, closed for p and k.</li></ul>
      <p>Learn these four well. Most of the alphabet is made by changing them slightly.</p>`,
    items: [
      letter(T.tinco, 't', ['t'], 'Stem down below the line, then an open bow on the right.'),
      letter(T.parma, 'p', ['p'], 'Like t, but a bar along the line closes the bow.'),
      letter(T.calma, 'ch', ['ch'], 'The mirror of t: an open bow on the left, then the stem down.'),
      letter(T.quesse, 'k, hard c', ['k', 'c'], 'Like ch, but a bar along the top closes the bow.'),
    ],
    words: [],
  },
  {
    title: 'Your first vowels: a, e, i',
    idea: `<p>Vowels are not letters here. They are small marks called <b>tehtar</b>, written <b>above</b> a consonant.</p>
      <p>In this mode a vowel sits on the consonant that comes <b>after</b> it. Read the mark first, then the letter under it.</p>
      <p>So “cat” is only two letters: c, then t with the a-mark on top.</p>`,
    show: ['cat', 'pet', 'kit'],
    note: 'The marks below sit on a plain short stem, just so you can see them on their own.',
    items: [
      mark(on(M.a), 'a', 'v:a', 'three dots', 'Three dots in a triangle.'),
      mark(on(M.e), 'e', 'v:e', 'acute', 'One slanted stroke, rising to the right.'),
      mark(on(M.i), 'i', 'v:i', 'single dot', 'One dot, just like our i.'),
    ],
    words: ['cat', 'pet', 'tip', 'cap', 'kit', 'chip', 'tap', 'chat'],
  },
  {
    title: 'Double the bow: d, b, j, g',
    idea: `<p>Doubling the bow adds your <b>voice</b>.</p>
      <p>Put a hand on your throat and say t, then d. Your mouth does the same thing, but d buzzes. Tengwar shows that buzz with a second bow.</p>
      <p>So t becomes d, p becomes b, ch becomes j, and k becomes g.</p>`,
    items: [
      letter(T.ando, 'd', ['d'], 'A t with two bows.'),
      letter(T.umbar, 'b', ['b'], 'A p with two bows.'),
      letter(T.anga, 'j', ['j'], 'A ch with two bows.'),
      letter(T.ungwe, 'g', ['g'], 'A k with two bows.'),
    ],
    words: ['bad', 'dig', 'jet', 'big', 'gap', 'bed', 'tag', 'jab'],
  },
  {
    title: 'Two curls: o and u',
    idea: `<p>The last two main vowels are both small curls, so they are easy to mix up.</p>
      <p><b>o</b> starts with the long stroke and <b>ends</b> in the curl. <b>u</b> <b>starts</b> with the curl and ends in the long stroke.</p>
      <p>They follow the same rule: write them on the consonant that comes after.</p>`,
    show: ['pot', 'cut'],
    items: [
      mark(on(M.o), 'o', 'v:o', 'right curl', 'A stroke rising to the right, which then curls over and down.'),
      mark(on(M.u), 'u', 'v:u', 'left curl', 'A small curl at the top, round to the right, then a long sweep down to the left.'),
    ],
    words: ['pot', 'cut', 'dog', 'cup', 'bug', 'job', 'dot', 'tub', 'chop'],
  },
  {
    title: 'Vowels with nothing to sit on',
    idea: `<p>What if there is no consonant after the vowel? At the end of “go”, the o has nowhere to sit.</p>
      <p>Then you write a <b>carrier</b>: a short stem with no sound of its own. It just holds the vowel.</p>
      <p>The same happens when two vowels are side by side, as in “duet”. The first one needs a carrier.</p>`,
    show: ['go', 'duet'],
    items: [
      mark(cp(T.shortCarrier), 'no sound, holds a vowel', 'carrier', 'short carrier', 'A short stem standing on the line, like an i without its dot.'),
    ],
    words: ['go', 'be', 'taco', 'tuba', 'judo', 'duet', 'data', 'patio'],
  },
  {
    title: 'No long stem: n, m',
    idea: `<p>Take the double-bowed letters d and b and shorten the stem so it stays on the line. You get <b>n</b> and <b>m</b>.</p>
      <p>Compare them with d and b: the mouth is in the same place, but the sound goes through your nose.</p>`,
    items: [
      letter(T.numen, 'n', ['n'], 'A d without the long stem: two open bows.'),
      letter(T.malta, 'm', ['m'], 'A b without the long stem: two bows closed by a bar.'),
    ],
    words: ['man', 'pen', 'mud', 'nap', 'map', 'gum', 'coconut', 'demon'],
  },
  {
    title: 'l and the two r’s',
    idea: `<p>These letters do not follow the stem-and-bow pattern so neatly.</p>
      <p>English mode has <b>two</b> letters for r, and you choose by looking at what comes next:</p>
      <ul><li>r <b>before a vowel</b>, as in “red”: <b>rómen</b>.</li>
      <li>r <b>anywhere else</b>, as in “car” or “bird”: <b>óre</b>.</li></ul>`,
    show: ['red', 'car', 'bird'],
    items: [
      letter(T.lambe, 'l', ['l'], 'A bar across the top, then a round bowl that swings below the line.'),
      letter(T.romen, 'r before a vowel', ['r'], 'Like a y, with a small curl at the foot.'),
      letter(T.ore, 'r at the end or before a consonant', ['r'], 'A t without the long stem: one open bow.'),
    ],
    words: ['red', 'car', 'bird', 'leg', 'run', 'corn', 'girl', 'crab', 'mordor'],
  },
  {
    title: 's and z, which flip over',
    idea: `<p>s and z have tall tops that leave no room for a vowel mark.</p>
      <p>So when a vowel belongs on them, you turn the letter <b>upside down</b>. The flipped form is called <i>nuquerna</i>, which means “reversed”.</p>
      <p>In “sit”, nothing sits on the s, so it is upright. In “nest”, the e sits on the s, so it flips.</p>`,
    show: ['sit', 'nest', 'zip'],
    items: [
      letter(T.silme, 's', ['s'], 'Shaped like a 6 with a long sweeping top.'),
      letter(T.silmeNuq, 's under a vowel', ['s'], 'The s turned upside down, like a 9.'),
      letter(T.esse, 'z', ['z'], 'Like s, with a second curl below.'),
      letter(T.esseNuq, 'z under a vowel', ['z'], 'The z turned upside down, a bit like a 3.'),
    ],
    words: ['sit', 'nest', 'bus', 'zip', 'mist', 'gas', 'lizard', 'sam', 'risk', 'legolas'],
  },
  {
    title: 'Raise the stem: th, f, sh',
    idea: `<p>Now lift the stem so it rises <b>above</b> the line instead of dropping below it.</p>
      <p>A raised stem means <b>breath</b>: the air keeps flowing. The stopped sound t becomes the breathy th, p becomes f, and ch becomes sh.</p>`,
    items: [
      letter(T.thule, 'th as in thin', ['th'], 'A t with its stem raised.'),
      letter(T.formen, 'f', ['f'], 'A p with its stem raised.'),
      letter(T.harma, 'sh', ['sh'], 'A ch with its stem raised.'),
    ],
    words: ['fish', 'thin', 'shop', 'moth', 'elf', 'ship', 'frog', 'frodo', 'path'],
  },
  {
    title: 'Raised stem, two bows: v and buzzing th',
    idea: `<p>Now combine the two ideas: a raised stem for <b>breath</b> and a second bow for <b>voice</b>.</p>
      <p>f becomes v. English also has two th sounds: “thin” is only breath, but “this” buzzes. Tengwar writes them differently.</p>
      <p>If you are unsure, put a hand on your throat while you say the th.</p>`,
    show: ['thin', 'this'],
    items: [
      letter(T.anto, 'th as in this', ['th'], 'A d with its stem raised.'),
      letter(T.ampa, 'v', ['v'], 'A b with its stem raised.'),
    ],
    words: ['this', 'van', 'that', 'then', 'seven', 'mother', 'vest', 'them', 'river'],
  },
  {
    title: 'h, w, wh and starting y',
    idea: `<p>Four more consonants, and then you have nearly the whole alphabet.</p>
      <p>w and y are short, single-bowed letters. In “wh”, the two letters become a single sign.</p>
      <p>This y is only for the <b>consonant</b>, as in “yes”. The y in “happy” is a vowel and comes later.</p>`,
    items: [
      letter(T.hyarmen, 'h', ['h'], 'A long slanted stroke with a short leg, like the Greek letter lambda.'),
      letter(T.vala, 'w', ['w'], 'A p without the long stem: one bow closed by a bar.'),
      letter(T.hwestaS, 'wh', ['wh'], 'A tall stem on the right, a round bow on the left, and a foot along the line.'),
      letter(T.anna, 'y as in yes', ['y'], 'A ch without the long stem: one open bow on the left.'),
    ],
    words: ['hat', 'win', 'when', 'yes', 'web', 'whip', 'with', 'yet', 'water', 'robin'],
  },
  {
    title: 'The bar above: n or m comes first',
    idea: `<p>When n or m comes just before another consonant, you often do not write it as a letter. You draw a <b>bar above</b> the next consonant instead.</p>
      <ul><li><b>n</b> before t, d, ch, j, k or th: wi<b>nt</b>er, ha<b>nd</b>, dri<b>nk</b>.</li>
      <li><b>m</b> before p or b: la<b>mp</b>, nu<b>mb</b>er.</li></ul>
      <p>You can tell which one it is by saying the word. Your lips close for p and b, so the bar means m there. Otherwise it means n.</p>
      <p>To remember it: <b>above comes before</b>. If there is a vowel too, it goes on top of the bar.</p>`,
    show: ['hand', 'lamp', 'drink'],
    items: [
      mark(cp(T.tinco, M.nasal), 'nt', 'nasal', 'nasal bar on t', 'Write t, then a short flat bar above it.'),
      mark(cp(T.ando, M.nasal), 'nd', 'nasal', 'nasal bar on d', 'Write d, then a flat bar above it.'),
      mark(cp(T.parma, M.nasal), 'mp', 'nasal', 'nasal bar on p', 'Write p, then a flat bar above it. Over p and b the bar means m.'),
    ],
    words: ['hand', 'lamp', 'winter', 'drink', 'number', 'bench', 'wind', 'ent', 'gondor', 'gandalf'],
  },
  {
    title: 'The bar below: double letters',
    idea: `<p>A <b>bar below</b> a consonant doubles it. You write one t with a bar under it for “tt”.</p>
      <p>You now have two bars: <b>above comes before, below means double</b>.</p>
      <p>There is one exception. Double l has its own letter, <b>alda</b>.</p>`,
    show: ['letter', 'bell'],
    items: [
      mark(cp(T.tinco, M.doubler), 'tt', 'double', 'doubling bar on t', 'Write t, then a flat bar underneath.'),
      mark(cp(T.umbar, M.doubler), 'bb', 'double', 'doubling bar on b', 'Write b, then a flat bar underneath.'),
      letter(T.alda, 'll', ['ll'], 'Like l, but the bowl is smaller and a second curl hangs below it.'),
    ],
    words: ['letter', 'bell', 'rabbit', 'hammer', 'hill', 'kitten', 'summer', 'hobbit', 'gollum', 'butter'],
  },
  {
    title: 'Pairs: ng, ee, oo, ck, ph',
    idea: `<p>Some letter pairs are written as one sign.</p>
      <ul><li><b>ng</b> as in “ring” has its own letter: a g without the long stem.</li>
      <li><b>ee</b> and <b>oo</b> repeat the vowel mark, side by side.</li>
      <li><b>ck</b> is just the k you know, and <b>ph</b> is just f.</li></ul>`,
    show: ['ring', 'tree', 'moon', 'duck'],
    items: [
      { ...letter(T.nwalme, 'ng', ['ng'], 'A g without the long stem: two bows closed by a bar on top.'), keys: [`ng>${T.nwalme}`, `ck>${T.quesse}`, `ph>${T.formen}`] },
      mark(on(M.ee), 'ee', 'v:ee', 'double acute', 'Two e strokes side by side.'),
      mark(on(M.o, M.o), 'oo', 'v:oo', 'double curl', 'Two o curls side by side.'),
    ],
    words: ['ring', 'tree', 'moon', 'duck', 'king', 'book', 'clock', 'graph', 'singer', 'green'],
  },
  {
    title: 'Silent e',
    idea: `<p>The e at the end of “home” makes no sound, so it does not get a normal vowel mark.</p>
      <p>Write it as a <b>dot below</b> the last consonant.</p>
      <p>Do not mix it up with i: i is a dot <b>above</b>.</p>`,
    show: ['home', 'smile'],
    items: [
      mark(cp(T.malta, M.dotBelow), 'm + silent e', 'silent', 'dot below', 'Write m, then one dot underneath.'),
      mark(cp(T.lambe, M.dotBelow), 'l + silent e', 'silent', 'dot below', 'Write l, then its dot. It tucks into the curve of the letter.'),
    ],
    words: ['home', 'smile', 'stone', 'hope', 'lake', 'apple', 'cave', 'bridge', 'little', 'shire'],
  },
  {
    title: 'y as a vowel',
    idea: `<p>In “happy” and “my”, y is a vowel, so it is a mark and not a letter.</p>
      <p>It is a small cup shape. As with any vowel, it goes on the next consonant, or on a carrier at the end of a word.</p>`,
    show: ['my', 'happy', 'mystery'],
    items: [
      mark(on(M.y), 'y as in happy', 'v:y', 'breve', 'A small cup, open at the top.'),
    ],
    words: ['my', 'happy', 'gym', 'sky', 'lily', 'story', 'merry', 'history', 'cherry'],
  },
  {
    title: 'Gliding vowels: rain, boy, snow',
    idea: `<p>Some vowels slide from one sound into another. The second half is written as a <b>letter</b>, and the first vowel sits on it.</p>
      <ul><li>ai, ay, oi, oy, ey: the second half is <b>anna</b>, the y you know from “yes”.</li>
      <li>aw, ow, ew: the second half is <b>vala</b>, the w.</li></ul>`,
    show: ['rain', 'boy', 'snow'],
    items: [
      mark(cp(T.anna, M.a), 'ai, ay', 'diph', 'a on anna', 'Write the y letter, then the three dots of a on top.'),
      mark(cp(T.anna, M.o), 'oi, oy', 'diph', 'o on anna', 'Write the y letter, then the o curl on top.'),
      mark(cp(T.vala, M.o), 'ow', 'diph', 'o on vala', 'Write the w letter, then the o curl on top.'),
    ],
    words: ['rain', 'boy', 'snow', 'day', 'coin', 'crown', 'paint', 'shadow', 'yellow', 'toy'],
  },
  {
    title: 'Hooks and waves: final s, x, qu',
    idea: `<p>Three small additions finish off common spellings.</p>
      <ul><li>A <b>final s</b> after a consonant is a hook hanging from that letter.</li>
      <li><b>x</b> sounds like “ks”, so it is k with the same hook.</li>
      <li><b>qu</b> is k with a <b>wave</b> above. The wave stands for the w sound.</li></ul>`,
    show: ['cats', 'fox', 'queen'],
    items: [
      mark(cp(T.tinco, M.sHook), 'ts at the end', 'hook', 's-hook on t', 'Write t, then a small hook hanging from it.'),
      { ...mark(cp(T.quesse, M.sHook), 'x', 'hook', 's-hook on k', 'Write k, then the same small hook.'), keys: ['hook', `x>${T.quesse}`] },
      { ...mark(cp(T.quesse, M.wave), 'qu', 'wave', 'wave on k', 'Write k, then a wavy line above it.'), keys: [`qu>${T.quesse}`] },
    ],
    words: ['cats', 'fox', 'queen', 'birds', 'box', 'quick', 'hobbits', 'lamps', 'baggins'],
  },
  {
    title: 'Soft c and gh',
    idea: `<p>Two spellings where you have to stop and think.</p>
      <ul><li><b>Soft c</b>, as in “city”, sounds like s, so write it with s. It comes before e, i or y, and it flips under a vowel just as s does.</li>
      <li><b>gh</b> has its own letter. Write it even when it is silent, as in “night”, because this mode follows the spelling.</li></ul>`,
    show: ['city', 'face', 'night'],
    items: [
      { ...letter(T.unque, 'gh', ['gh'], 'A g with its stem raised.'), keys: [`gh>${T.unque}`, `c>${T.silme}`, `c>${T.silmeNuq}`] },
    ],
    words: ['city', 'night', 'face', 'ghost', 'light', 'dance', 'knight', 'circle', 'laugh', 'voice'],
  },
  {
    title: 'the, of, and: writing phrases',
    idea: `<p>Three very common words have their own shortcuts.</p>
      <ul><li><b>the</b> is one letter: a d with a stem that goes both up and down.</li>
      <li><b>of</b> is a b with the same double-length stem.</li>
      <li><b>and</b> is a d with the nasal bar. The vowel is left out.</li></ul>
      <p>With these you can write whole phrases.</p>`,
    items: [
      mark(cp(T.extAndo), 'the', 'abbr', 'extended ando', 'Write d, but make the stem go up as well as down.'),
      mark(cp(T.extUmbar), 'of', 'abbr', 'extended umbar', 'Write b, but make the stem go up as well as down.'),
      mark(cp(T.ando, M.nasal), 'and', 'abbr', 'ando with a nasal bar', 'Write d, then a flat bar above it.'),
    ],
    words: ['the king', 'cat and dog', 'ring of power', 'sword and shield', 'the lord of the rings', 'one ring to rule them all'],
  },
];

// The spelling features a word needs, in the same terms as the items' keys.
export function featuresOf(text) {
  const out = new Set();
  for (const word of text.split(/\s+/).filter(Boolean)) {
    for (const u of transcribe(word).units) {
      if (u.vowelOnly) { out.add('carrier'); out.add(`v:${u.letters}`); continue; }
      const t = u.tok;
      if (!t) { out.add('abbr'); continue; }
      if (u.vowel) out.add(`v:${u.vowel.letters}`);
      if (t.hook) out.add('hook');
      if (t.silentE) out.add('silent');
      let l = t.letters;
      if (t.nasal) { out.add('nasal'); l = l.slice(1); }
      if (t.extra?.includes(M.doubler)) { out.add('double'); l = l[0]; }
      if (t.diph || (u.vowel && (l === 'y' || l === 'w'))) { out.add('diph'); continue; }
      out.add(`${l}>${u.base}`);
    }
  }
  return out;
}
export const canSpell = (known, text) => [...featuresOf(text)].every((f) => known.has(f));
export function keysThrough(lessons) {
  return new Set(lessons.flatMap((l) => l.items.flatMap((i) => i.keys)));
}
