/*!
 * ghost-text-reveal — reveal invisible Unicode characters hiding in any text.
 *
 * A small, dependency-free utility that detects and strips zero-width,
 * bidirectional-control ("Trojan Source"), Unicode Tag-block, variation-selector
 * and cross-script homoglyph characters that can hide inside pasted text —
 * email, pull requests, code review, chat, or a prompt to an AI model.
 *
 * This is a utility over well-known Unicode facts. No novelty is claimed.
 * Prior art:
 *   - Trojan Source: CVE-2021-42574 (bidi) and CVE-2021-42694 (homoglyph),
 *     Boucher & Anderson, University of Cambridge.
 *   - Unicode UTS #39 "Unicode Security Mechanisms" (confusables / restriction).
 *   - Unicode UAX #9 (Bidirectional Algorithm) and UTS #55.
 *
 * License: Apache-2.0. Author: Fevzi Ege Yurtsevenler.
 */

'use strict';

/* --------------------------------------------------------------------------
 * Character class definitions
 * ----------------------------------------------------------------------- */

// Zero-width and other invisible format characters commonly abused to smuggle
// content past a human reviewer while remaining in the byte stream.
const ZERO_WIDTH = {
  0x200b: 'ZERO WIDTH SPACE',
  0x200c: 'ZERO WIDTH NON-JOINER',
  0x200d: 'ZERO WIDTH JOINER',
  0x2060: 'WORD JOINER',
  0xfeff: 'ZERO WIDTH NO-BREAK SPACE (BOM)',
  0x00ad: 'SOFT HYPHEN',
  0x180e: 'MONGOLIAN VOWEL SEPARATOR',
  0x061c: 'ARABIC LETTER MARK',
  0x115f: 'HANGUL CHOSEONG FILLER',
  0x1160: 'HANGUL JUNGSEONG FILLER',
  0x3164: 'HANGUL FILLER',
  0xffa0: 'HALFWIDTH HANGUL FILLER',
};

// Bidirectional control characters — the "Trojan Source" (CVE-2021-42574) class.
const BIDI_CONTROLS = {
  0x202a: 'LEFT-TO-RIGHT EMBEDDING',
  0x202b: 'RIGHT-TO-LEFT EMBEDDING',
  0x202c: 'POP DIRECTIONAL FORMATTING',
  0x202d: 'LEFT-TO-RIGHT OVERRIDE',
  0x202e: 'RIGHT-TO-LEFT OVERRIDE',
  0x2066: 'LEFT-TO-RIGHT ISOLATE',
  0x2067: 'RIGHT-TO-LEFT ISOLATE',
  0x2068: 'FIRST STRONG ISOLATE',
  0x2069: 'POP DIRECTIONAL ISOLATE',
  0x200e: 'LEFT-TO-RIGHT MARK',
  0x200f: 'RIGHT-TO-LEFT MARK',
};

// Unicode Tag block (U+E0000..U+E007F). ASCII can be mirrored invisibly here;
// used to hide text inside otherwise-normal strings and emoji sequences.
const TAG_BLOCK_START = 0xe0000;
const TAG_BLOCK_END = 0xe007f;

// Variation selectors — another invisible-payload smuggling channel.
function isVariationSelector(cp) {
  return (cp >= 0xfe00 && cp <= 0xfe0f) || (cp >= 0xe0100 && cp <= 0xe01ef);
}

// A compact, high-signal homoglyph map: confusable code point -> ASCII skeleton.
// A small curated subset in the spirit of UTS #39 confusables, not the full
// data file. Keys are the "look-alike"; values are the intended ASCII letter.
const HOMOGLYPHS = {
  // Cyrillic look-alikes
  а: 'a', // CYRILLIC SMALL LETTER A
  е: 'e', // CYRILLIC SMALL LETTER IE
  о: 'o', // CYRILLIC SMALL LETTER O
  р: 'p', // CYRILLIC SMALL LETTER ER
  с: 'c', // CYRILLIC SMALL LETTER ES
  у: 'y', // CYRILLIC SMALL LETTER U
  х: 'x', // CYRILLIC SMALL LETTER HA
  і: 'i', // CYRILLIC SMALL LETTER BYELORUSSIAN-UKRAINIAN I
  ј: 'j', // CYRILLIC SMALL LETTER JE
  ԁ: 'd', // CYRILLIC SMALL LETTER KOMI DE
  ԛ: 'q', // CYRILLIC SMALL LETTER QA
  ѕ: 's', // CYRILLIC SMALL LETTER DZE
  ѳ: 'o', // CYRILLIC SMALL LETTER FITA
  А: 'A', // CYRILLIC CAPITAL LETTER A
  В: 'B', // CYRILLIC CAPITAL LETTER VE
  Е: 'E', // CYRILLIC CAPITAL LETTER IE
  К: 'K', // CYRILLIC CAPITAL LETTER KA
  М: 'M', // CYRILLIC CAPITAL LETTER EM
  Н: 'H', // CYRILLIC CAPITAL LETTER EN
  О: 'O', // CYRILLIC CAPITAL LETTER O
  Р: 'P', // CYRILLIC CAPITAL LETTER ER
  С: 'C', // CYRILLIC CAPITAL LETTER ES
  Т: 'T', // CYRILLIC CAPITAL LETTER TE
  Х: 'X', // CYRILLIC CAPITAL LETTER HA
  // Greek look-alikes
  ο: 'o', // GREEK SMALL LETTER OMICRON
  α: 'a', // GREEK SMALL LETTER ALPHA
  ε: 'e', // GREEK SMALL LETTER EPSILON
  ρ: 'p', // GREEK SMALL LETTER RHO
  υ: 'u', // GREEK SMALL LETTER UPSILON
  ι: 'i', // GREEK SMALL LETTER IOTA
  Ι: 'I', // GREEK CAPITAL LETTER IOTA
  Ο: 'O', // GREEK CAPITAL LETTER OMICRON
  Α: 'A', // GREEK CAPITAL LETTER ALPHA
  Β: 'B', // GREEK CAPITAL LETTER BETA
  Ε: 'E', // GREEK CAPITAL LETTER EPSILON
  Η: 'H', // GREEK CAPITAL LETTER ETA
  Κ: 'K', // GREEK CAPITAL LETTER KAPPA
  Μ: 'M', // GREEK CAPITAL LETTER MU
  Ν: 'N', // GREEK CAPITAL LETTER NU
  Ρ: 'P', // GREEK CAPITAL LETTER RHO
  Τ: 'T', // GREEK CAPITAL LETTER TAU
  Χ: 'X', // GREEK CAPITAL LETTER CHI
};

// Human-readable names for a few named Latin homoglyph sources are covered by
// the map above; the rest resolve via category-specific labels below.

/* --------------------------------------------------------------------------
 * Helpers
 * ----------------------------------------------------------------------- */

// Fullwidth ASCII variants U+FF01..U+FF5E map to U+0021..U+007E (offset 0xFEE0).
function isFullwidthLatin(cp) {
  return cp >= 0xff01 && cp <= 0xff5e;
}
function fullwidthToAscii(cp) {
  return String.fromCodePoint(cp - 0xfee0);
}

// UTF-8 byte length of a single code point.
function utf8Len(cp) {
  if (cp < 0x80) return 1;
  if (cp < 0x800) return 2;
  if (cp < 0x10000) return 3;
  return 4;
}

function hex(cp) {
  return 'U+' + cp.toString(16).toUpperCase().padStart(4, '0');
}

// Classify a single code point. Returns null for ordinary text.
function classify(cp, ch) {
  if (Object.prototype.hasOwnProperty.call(ZERO_WIDTH, cp)) {
    return { category: 'zero-width', name: ZERO_WIDTH[cp], note: '' };
  }
  if (Object.prototype.hasOwnProperty.call(BIDI_CONTROLS, cp)) {
    return {
      category: 'bidi',
      name: BIDI_CONTROLS[cp],
      note: 'Trojan Source class (CVE-2021-42574)',
    };
  }
  if (cp >= TAG_BLOCK_START && cp <= TAG_BLOCK_END) {
    const mirrored = cp - 0xe0000;
    const asAscii =
      mirrored >= 0x20 && mirrored <= 0x7e
        ? JSON.stringify(String.fromCharCode(mirrored))
        : '(non-printable)';
    return {
      category: 'tag-block',
      name: 'TAG character',
      note: 'mirrors ASCII ' + asAscii,
    };
  }
  if (isVariationSelector(cp)) {
    return { category: 'variation-selector', name: 'VARIATION SELECTOR', note: '' };
  }
  if (Object.prototype.hasOwnProperty.call(HOMOGLYPHS, ch)) {
    return {
      category: 'homoglyph',
      name: 'CONFUSABLE',
      note: 'looks like ASCII ' + JSON.stringify(HOMOGLYPHS[ch]) + ' (CVE-2021-42694 class)',
    };
  }
  if (isFullwidthLatin(cp)) {
    return {
      category: 'homoglyph',
      name: 'FULLWIDTH LATIN',
      note: 'maps to ASCII ' + JSON.stringify(fullwidthToAscii(cp)),
    };
  }
  return null;
}

/* --------------------------------------------------------------------------
 * Public API
 * ----------------------------------------------------------------------- */

/**
 * reveal(text) -> Array<Finding>
 *
 * Scan text and return one finding per suspicious character, in order.
 * Each finding: { index, byteOffset, char, codepoint, cp, category, name, note }
 *   - index      : zero-based code-point index into the original string
 *   - byteOffset : UTF-8 byte offset into the original string
 *   - char       : the actual character (may be invisible)
 *   - codepoint  : numeric code point
 *   - cp         : "U+XXXX" string form
 */
function reveal(text) {
  if (typeof text !== 'string') {
    throw new TypeError('reveal(text): expected a string');
  }
  const findings = [];
  let index = 0;
  let byteOffset = 0;
  for (const ch of text) {
    const cp = ch.codePointAt(0);
    const hit = classify(cp, ch);
    if (hit) {
      findings.push({
        index,
        byteOffset,
        char: ch,
        codepoint: cp,
        cp: hex(cp),
        category: hit.category,
        name: hit.name,
        note: hit.note,
      });
    }
    index += 1;
    byteOffset += utf8Len(cp);
  }
  return findings;
}

/**
 * clean(text) -> string
 *
 * Return text with hidden/deceptive characters neutralized:
 *   - zero-width, bidi, tag-block and variation-selector characters removed
 *   - homoglyphs and fullwidth Latin folded to their ASCII skeleton
 * Ordinary text is left untouched.
 */
function clean(text) {
  if (typeof text !== 'string') {
    throw new TypeError('clean(text): expected a string');
  }
  let out = '';
  for (const ch of text) {
    const cp = ch.codePointAt(0);
    if (Object.prototype.hasOwnProperty.call(ZERO_WIDTH, cp)) continue;
    if (Object.prototype.hasOwnProperty.call(BIDI_CONTROLS, cp)) continue;
    if (cp >= TAG_BLOCK_START && cp <= TAG_BLOCK_END) continue;
    if (isVariationSelector(cp)) continue;
    if (Object.prototype.hasOwnProperty.call(HOMOGLYPHS, ch)) {
      out += HOMOGLYPHS[ch];
      continue;
    }
    if (isFullwidthLatin(cp)) {
      out += fullwidthToAscii(cp);
      continue;
    }
    out += ch;
  }
  return out;
}

/**
 * scan(text) -> { original, cleaned, findings, counts, suspicious }
 * Convenience wrapper for callers that want everything at once.
 */
function scan(text) {
  const findings = reveal(text);
  const counts = {};
  for (const f of findings) {
    counts[f.category] = (counts[f.category] || 0) + 1;
  }
  return {
    original: text,
    cleaned: clean(text),
    findings,
    counts,
    suspicious: findings.length > 0,
  };
}

module.exports = {
  reveal,
  clean,
  scan,
  // exported for testing / reuse
  ZERO_WIDTH,
  BIDI_CONTROLS,
  HOMOGLYPHS,
  TAG_BLOCK_START,
  TAG_BLOCK_END,
  isVariationSelector,
  isFullwidthLatin,
};
