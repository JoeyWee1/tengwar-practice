// Run with: node --test
import test from 'node:test';
import assert from 'node:assert/strict';
import { LESSONS, featuresOf, keysThrough } from '../lessons.js';
import { transcribe } from '../tengwar.js';

test('every lesson word uses only what has been taught by then', () => {
  LESSONS.forEach((l, i) => {
    const known = keysThrough(LESSONS.slice(0, i + 1));
    for (const w of [...l.words, ...(l.show || [])]) {
      const missing = [...featuresOf(w)].filter((f) => !known.has(f));
      assert.deepEqual(missing, [], `lesson ${i + 1} "${w}" needs ${missing}`);
    }
  });
});

test('item ids are unique and glyphs are only shared by nd/and', () => {
  const items = LESSONS.flatMap((l) => l.items);
  assert.equal(new Set(items.map((i) => i.id)).size, items.length);
  const shared = items.filter((a) => items.some((b) => a !== b && a.glyph === b.glyph)).map((i) => i.id);
  assert.deepEqual(shared.sort(), ['and', 'nd']);
});

test('no two words in a lesson look the same in Tengwar', () => {
  for (const l of LESSONS) {
    const t = l.words.map((w) => w.split(' ').map((x) => transcribe(x).text).join(' '));
    assert.equal(new Set(t).size, t.length);
  }
});
