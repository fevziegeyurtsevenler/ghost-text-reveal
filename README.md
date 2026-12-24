# ghost-text-reveal — reveal invisible Unicode and detect hidden characters in text

**ghost-text-reveal** is a tiny, dependency-free tool to **reveal invisible Unicode**
and **detect hidden characters in text** — the zero-width, bidirectional
("Trojan Source"), Unicode tag-block, variation-selector and homoglyph characters
that your eyes cannot see but a machine still reads. It is a **zero width character
detector** and **bidi trojan source** inspector for the text you paste every day:
emails, pull requests, code review, chat messages, and prompts to an AI model.

It ships three ways, all sharing one small engine:

- **A static page** — [`static/index.html`](./static/index.html): paste text, see every
  hidden character revealed in place, copy the cleaned text back out. Runs fully
  client-side; nothing is uploaded.
- **A bookmarklet** — [`bookmarklet.md`](./bookmarklet.md): *paste this, watch the hidden
  instruction appear.* Select text on any page and click.
- **An npm library + CLI** — `reveal(text)` returns findings, `clean(text)` returns the
  neutralized string. Use it in a lint step, a commit hook, or an app.

> This is a **utility over well-known Unicode facts**, not a research contribution.
> No novelty is claimed. See [Prior art & honesty](#prior-art--honesty).

## Why hidden characters matter

The same look can hide different bytes. A few concrete cases this tool surfaces:

- **Zero-width smuggling.** `"pass␟word"` with a zero-width space reads as `"password"`
  to a human but is a different string to a machine — used to slip past filters, break
  copy-paste, or hide content in a document.
- **Trojan Source (bidi).** A right-to-left override can make source code *render* one
  way while it *executes* another (CVE-2021-42574). The classic `if (level != admin)`
  that isn't.
- **Invisible tag-block instructions.** The Unicode tag block (U+E0000–U+E007F) can
  mirror ASCII invisibly — an entire hidden sentence riding inside innocuous text.
- **Homoglyph look-alikes.** `раypal.com` (with Cyrillic letters) looks identical to
  `paypal.com` but resolves elsewhere (CVE-2021-42694 class; Unicode UTS #39 confusables).

## Install

```bash
# CLI (no install)
npx github:fevziegeyurtsevenler/ghost-text-reveal "paste your text here"

# or add the library to a project
npm install github:fevziegeyurtsevenler/ghost-text-reveal
```

Requires Node.js ≥ 16. Zero runtime dependencies.

## Library usage

```js
const { reveal, clean, scan } = require("ghost-text-reveal");

reveal("pass​word");
// [ { index: 4, byteOffset: 4, char: "​", codepoint: 8203,
//     cp: "U+200B", category: "zero-width", name: "ZERO WIDTH SPACE", note: "" } ]

clean("admin‮gnp.txt");
// "admingnp.txt"   (bidi override removed)

scan("раypal");
// { original, cleaned: "paypal", findings: [...],
//   counts: { homoglyph: 2 }, suspicious: true }
```

### API

| Function | Returns | Description |
|----------|---------|-------------|
| `reveal(text)` | `Finding[]` | One entry per flagged character, in order. |
| `clean(text)` | `string` | Removes invisibles; folds homoglyphs/fullwidth to ASCII. |
| `scan(text)` | `{ original, cleaned, findings, counts, suspicious }` | Everything at once. |

A **Finding** is `{ index, byteOffset, char, codepoint, cp, category, name, note }`,
where `index` is the code-point index, `byteOffset` is the UTF-8 byte offset, and
`category` is one of `zero-width`, `bidi`, `tag-block`, `variation-selector`, `homoglyph`.

## CLI usage

```bash
echo "transfer​ funds" | ghost-text-reveal        # human-readable report
ghost-text-reveal --json "раypal"                 # findings as JSON
ghost-text-reveal --clean "admin‮gnp.txt"          # print cleaned text only
ghost-text-reveal --quiet "text" && echo clean    # exit code only
```

Exit codes: **0** = no hidden characters, **2** = hidden characters found, **1** = usage error.
That makes it usable as a gate: `ghost-text-reveal -q "$MSG" || echo "hidden chars!"`.

## What it detects

| Class | Code points (subset) | Action in `clean()` |
|-------|----------------------|---------------------|
| zero-width | ZWSP/ZWNJ/ZWJ, word joiner, BOM, soft hyphen, filler chars | removed |
| bidi (Trojan Source) | U+202A–202E, U+2066–2069, marks | removed |
| tag-block | U+E0000–U+E007F | removed |
| variation-selector | U+FE00–FE0F, U+E0100–E01EF | removed |
| homoglyph / confusable | curated Cyrillic & Greek look-alikes; fullwidth Latin | folded to ASCII |

**Scope & limits (honest):** this flags a **curated, high-signal subset** — not every
confusable in Unicode (UTS #39 lists thousands) and not every possible invisible code
point. It does **not** claim to catch all obfuscation, and `clean()` is a normalizer,
not a security boundary: treat it as a reveal-and-tidy utility, not a guarantee.
False positives are possible: some flagged characters have legitimate uses —
directional marks (LRM/RLM) and soft hyphens appear in real bidirectional or
hyphenated text, and confusables fire on text that intentionally mixes scripts.
Inspect the findings; do not blind-`clean()` content whose language you don't control.

## Prior art & honesty

This tool implements widely documented facts; credit goes to the sources that
established them:

- **Trojan Source** — Boucher & Anderson, University of Cambridge:
  CVE-2021-42574 (bidirectional) and CVE-2021-42694 (homoglyph).
- **Unicode UTS #39**, *Unicode Security Mechanisms* (confusables / restriction levels).
- **Unicode UAX #9** (Bidirectional Algorithm) and **UTS #55**.

No "first / only / best" claim is made — several good invisible-character viewers exist.
`ghost-text-reveal` exists to be the **dependency-free, npm-installable + bookmarklet +
static-page** form for a broad audience.

## Related tools

- **[unicode-threat-reveal](https://github.com/fevziegeyurtsevenler/unicode-threat-reveal)**
  — the AI-security-framed sibling (a Hugging Face Space): same class of detection,
  oriented to red-teaming LLM prompts. `ghost-text-reveal` is deliberately distinct —
  general-purpose and installable, not AI-only.
- **[prompt-canon](https://pypi.org/project/prompt-canon/)** — the Python normalizer
  that *canonicalizes before you guard*: strips invisibles, maps homoglyphs to an ASCII
  skeleton, applies a locale-independent case fold, so a guardrail sees one canonical form.
- Other siblings on PyPI/GitHub:
  [prompt-lint](https://pypi.org/project/prompt-lint/),
  [casefold-fuzz](https://pypi.org/project/casefold-fuzz/),
  [rag-inject-guard](https://pypi.org/project/rag-inject-guard/),
  [mcp-poison-scan](https://pypi.org/project/mcp-poison-scan/).

## Responsible use

The examples here (bidi overrides, tag-block smuggling, homoglyph domains) are shown so
you can **detect and remove** them. This is defensive tooling: it reveals and strips
obfuscation, it does not author attacks. Use it to inspect text *you* received or are
about to send, not to evade someone else's filter.

## Development

```bash
npm test        # runs node --test (no dependencies)
```

## License

- Code: **Apache-2.0** — see [LICENSE](./LICENSE) and [NOTICE](./NOTICE).

Authored by Fevzi Ege Yurtsevenler.
