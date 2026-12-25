// Run with: node --test
import test from 'node:test';
import assert from 'node:assert/strict';
import { TEXTS } from '../texts.js';
import { ALL, readWord } from '../reader.js';
import { PUNCTUATION } from '../tengwar.js';

test('every sentence can be shown completely in Tengwar', () => {
  for (const s of ALL) {
    for (const token of s.text.split(' ')) {
      assert.match(token, /^[A-Za-z]+(’[A-Za-z]+)?[,.:!?]?$/, `"${token}" in: ${s.text}`);
      const { word, tengwar } = readWord(token);
      assert.ok(word && tengwar, token);
      const mark = token.at(-1);
      if (PUNCTUATION[mark]) assert.ok(tengwar.endsWith(PUNCTUATION[mark]), token);
    }
  }
});

test('sentences and book ids are unique', () => {
  assert.equal(new Set(ALL.map((s) => s.text)).size, ALL.length);
  assert.equal(new Set(TEXTS.map((t) => t.id)).size, TEXTS.length);
});

test('every book has short, medium and long sentences', () => {
  for (const t of TEXTS) {
    const n = ALL.filter((s) => s.book === t).map((s) => s.length);
    assert.ok(n.some((x) => x <= 8) && n.some((x) => x > 8 && x <= 15) && n.some((x) => x > 15), t.id);
  }
});
