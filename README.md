# Tengwar Practice

A tablet-first web app (installable PWA) for practising handwriting in the Tengwar, English orthographic mode.

- English word on top, writing pad below (low-latency pen input: pointer events, coalesced events, desynchronized canvas, palm rejection).
- **Show answer** reveals the Tengwar spelling with a letter-by-letter breakdown; **Trace** shows it faintly on the pad.
- **Learn** is a 20-lesson course (`lessons.js`, run by `learn.js`): each lesson explains one idea, then has you trace, recall, recognise, read and write using only what has been taught so far.
- **Guide** has the letter tables, vowel marks, special rules and a type-any-word lookup.

Spelling rules follow the English Mode section of the Tecendil Tengwar Handbook: vowel tehtar on the following tengwa, dot below for silent e, bar below for doubled letters, bar above for nasals, hook for final s, abbreviations for *the*, *of*, *and*.

Font: [Alcarin Tengwar](https://github.com/Tosche/Alcarin-Tengwar) by Toshi Omagari, SIL Open Font License 1.1 (see `fonts/OFL.txt`).

Tests: `node --test` checks that every lesson word uses only letters and rules already taught.
