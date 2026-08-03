'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');

const { reveal, clean, scan } = require('../src/index.js');

test('clean text yields no findings', () => {
  const findings = reveal('Hello, world! Normal ASCII + accents: café résumé.');
  assert.equal(findings.length, 0);
  assert.equal(scan('plain text').suspicious, false);
});

test('empty string is safe', () => {
  assert.deepEqual(reveal(''), []);
  assert.equal(clean(''), '');
});

test('non-string input throws', () => {
  assert.throws(() => reveal(42), TypeError);
  assert.throws(() => clean(null), TypeError);
});

test('detects a zero-width space', () => {
  const text = 'pass​word';
  const findings = reveal(text);
  assert.equal(findings.length, 1);
  assert.equal(findings[0].category, 'zero-width');
  assert.equal(findings[0].cp, 'U+200B');
  assert.equal(findings[0].index, 4);
});

test('clean() strips zero-width characters', () => {
  assert.equal(clean('pass​word'), 'password');
  assert.equal(clean('a‌‍⁠b'), 'ab');
  assert.equal(clean('﻿BOM leading'), 'BOM leading');
});

test('detects bidi Trojan Source controls', () => {
  // RIGHT-TO-LEFT OVERRIDE — the classic Trojan Source character.
  const findings = reveal('admin‮gnp.txt');
  assert.equal(findings.length, 1);
  assert.equal(findings[0].category, 'bidi');
  assert.equal(findings[0].cp, 'U+202E');
  assert.match(findings[0].note, /CVE-2021-42574/);
  assert.equal(clean('admin‮gnp.txt'), 'admingnp.txt');
});

test('detects Unicode Tag-block hidden ASCII', () => {
  // Tag "H" and "I" (U+E0048, U+E0049) mirror ASCII "H", "I".
  const text = 'visible\u{E0048}\u{E0049}';
  const findings = reveal(text);
  assert.equal(findings.length, 2);
  assert.equal(findings[0].category, 'tag-block');
  assert.match(findings[0].note, /mirrors ASCII "H"/);
  assert.equal(clean(text), 'visible');
});

test('byte offsets account for multibyte characters', () => {
  // "é" (U+00E9) is 2 UTF-8 bytes; the ZWSP that follows sits at byte 2.
  const findings = reveal('é​x');
  assert.equal(findings.length, 1);
  assert.equal(findings[0].index, 1);
  assert.equal(findings[0].byteOffset, 2);
});

test('detects a variation selector', () => {
  const findings = reveal('A️B');
  assert.equal(findings.length, 1);
  assert.equal(findings[0].category, 'variation-selector');
});

test('detects and folds Cyrillic homoglyphs', () => {
  // "раyраl" mixes Cyrillic er/a/u/er/a + ASCII l.
  const text = 'pаypal'; // p + CYRILLIC a + ypal
  const findings = reveal(text);
  assert.equal(findings.length, 1);
  assert.equal(findings[0].category, 'homoglyph');
  assert.match(findings[0].note, /looks like ASCII "a"/);
  assert.equal(clean(text), 'paypal');
});

test('detects and folds fullwidth Latin', () => {
  const text = 'ＡＢＣ'; // fullwidth A B C
  const findings = reveal(text);
  assert.equal(findings.length, 3);
  assert.equal(findings.every((f) => f.category === 'homoglyph'), true);
  assert.equal(clean(text), 'ABC');
});

test('a hidden instruction becomes visible via findings', () => {
  // ASCII "hi" smuggled entirely in the Tag block after innocuous text.
  const hidden = 'send money' + String.fromCodePoint(0xe0068) + String.fromCodePoint(0xe0069);
  const s = scan(hidden);
  assert.equal(s.suspicious, true);
  assert.equal(s.counts['tag-block'], 2);
  assert.equal(s.cleaned, 'send money');
});

test('scan() reports counts by category', () => {
  const s = scan('a​‮а');
  assert.equal(s.counts['zero-width'], 1);
  assert.equal(s.counts['bidi'], 1);
  assert.equal(s.counts['homoglyph'], 1);
  assert.equal(s.findings.length, 3);
});

test('clean() is idempotent and leaves normal unicode intact', () => {
  const normal = 'Türkçe: İstanbul, çğıöşü — 日本語 — emoji 🎉';
  assert.equal(clean(normal), normal);
  assert.equal(clean(clean('a​b')), 'ab');
});
