# ghost-text-reveal bookmarklet — paste this, watch the hidden instruction appear

A one-click browser bookmarklet. **Select any text on a page (or click with nothing
selected to get a paste prompt), then click the bookmarklet** — a small panel appears
listing every invisible / deceptive Unicode character and the cleaned text.

It runs **entirely in your browser** and makes **no network request**. The readable,
auditable source is [`bookmarklet.js`](./bookmarklet.js); the link below is that file
minified and URI-encoded.

## Install

1. Show your browser bookmarks bar (Chrome/Edge: <kbd>Ctrl/Cmd</kbd>+<kbd>Shift</kbd>+<kbd>B</kbd>).
2. Create a new bookmark (right-click the bar → *Add page…*).
3. Name it **Ghost Text Reveal**.
4. Paste the entire line below into the **URL / Location** field:

```
javascript:(function%20()%20%7B%20var%20ZW%20%3D%20%7B%200x200b%3A%20%22ZERO%20WIDTH%20SPACE%22%2C%200x200c%3A%20%22ZERO%20WIDTH%20NON-JOINER%22%2C%200x200d%3A%20%22ZERO%20WIDTH%20JOINER%22%2C%200x2060%3A%20%22WORD%20JOINER%22%2C%200xfeff%3A%20%22ZERO%20WIDTH%20NO-BREAK%20SPACE%20(BOM)%22%2C%200x00ad%3A%20%22SOFT%20HYPHEN%22%2C%200x180e%3A%20%22MONGOLIAN%20VOWEL%20SEPARATOR%22%2C%200x061c%3A%20%22ARABIC%20LETTER%20MARK%22%2C%200x115f%3A%20%22HANGUL%20CHOSEONG%20FILLER%22%2C%200x1160%3A%20%22HANGUL%20JUNGSEONG%20FILLER%22%2C%200x3164%3A%20%22HANGUL%20FILLER%22%2C%200xffa0%3A%20%22HALFWIDTH%20HANGUL%20FILLER%22%20%7D%3B%20var%20BD%20%3D%20%7B%200x202a%3A%20%22LRE%22%2C%200x202b%3A%20%22RLE%22%2C%200x202c%3A%20%22PDF%22%2C%200x202d%3A%20%22LRO%22%2C%200x202e%3A%20%22RLO%22%2C%200x2066%3A%20%22LRI%22%2C%200x2067%3A%20%22RLI%22%2C%200x2068%3A%20%22FSI%22%2C%200x2069%3A%20%22PDI%22%2C%200x200e%3A%20%22LRM%22%2C%200x200f%3A%20%22RLM%22%20%7D%3B%20var%20HG%20%3D%20%7B%20%22%D0%B0%22%3A%22a%22%2C%22%D0%B5%22%3A%22e%22%2C%22%D0%BE%22%3A%22o%22%2C%22%D1%80%22%3A%22p%22%2C%22%D1%81%22%3A%22c%22%2C%22%D1%83%22%3A%22y%22%2C%22%D1%85%22%3A%22x%22%2C%22%D1%96%22%3A%22i%22%2C%22%D1%98%22%3A%22j%22%2C%20%22%D4%81%22%3A%22d%22%2C%22%D4%9B%22%3A%22q%22%2C%22%D1%95%22%3A%22s%22%2C%22%D1%B3%22%3A%22o%22%2C%22%D0%90%22%3A%22A%22%2C%22%D0%92%22%3A%22B%22%2C%22%D0%95%22%3A%22E%22%2C%22%D0%9A%22%3A%22K%22%2C%22%D0%9C%22%3A%22M%22%2C%20%22%D0%9D%22%3A%22H%22%2C%22%D0%9E%22%3A%22O%22%2C%22%D0%A0%22%3A%22P%22%2C%22%D0%A1%22%3A%22C%22%2C%22%D0%A2%22%3A%22T%22%2C%22%D0%A5%22%3A%22X%22%2C%22%CE%BF%22%3A%22o%22%2C%22%CE%B1%22%3A%22a%22%2C%22%CE%B5%22%3A%22e%22%2C%20%22%CF%81%22%3A%22p%22%2C%22%CF%85%22%3A%22u%22%2C%22%CE%B9%22%3A%22i%22%2C%22%CE%99%22%3A%22I%22%2C%22%CE%9F%22%3A%22O%22%2C%22%CE%91%22%3A%22A%22%2C%22%CE%92%22%3A%22B%22%2C%22%CE%95%22%3A%22E%22%2C%22%CE%97%22%3A%22H%22%2C%20%22%CE%9A%22%3A%22K%22%2C%22%CE%9C%22%3A%22M%22%2C%22%CE%9D%22%3A%22N%22%2C%22%CE%A1%22%3A%22P%22%2C%22%CE%A4%22%3A%22T%22%2C%22%CE%A7%22%3A%22X%22%20%7D%3B%20function%20isVS(c)%7B%20return%20(c%3E%3D0xfe00%26%26c%3C%3D0xfe0f)%7C%7C(c%3E%3D0xe0100%26%26c%3C%3D0xe01ef)%3B%20%7D%20function%20isFW(c)%7B%20return%20c%3E%3D0xff01%26%26c%3C%3D0xff5e%3B%20%7D%20function%20hx(c)%7B%20var%20h%3Dc.toString(16).toUpperCase()%3B%20while(h.length%3C4)h%3D%220%22%2Bh%3B%20return%20%22U%2B%22%2Bh%3B%20%7D%20function%20has(o%2Ck)%7B%20return%20Object.prototype.hasOwnProperty.call(o%2Ck)%3B%20%7D%20function%20scan(text)%20%7B%20var%20chars%20%3D%20Array.from(text)%2C%20f%20%3D%20%5B%5D%2C%20clean%20%3D%20%22%22%3B%20for%20(var%20i%20%3D%200%3B%20i%20%3C%20chars.length%3B%20i%2B%2B)%20%7B%20var%20ch%20%3D%20chars%5Bi%5D%2C%20cp%20%3D%20ch.codePointAt(0)%2C%20hit%20%3D%20null%3B%20if%20(has(ZW%2C%20cp))%20hit%20%3D%20%7B%20t%3A%20%22zero-width%22%2C%20n%3A%20ZW%5Bcp%5D%20%7D%3B%20else%20if%20(has(BD%2C%20cp))%20hit%20%3D%20%7B%20t%3A%20%22bidi%22%2C%20n%3A%20BD%5Bcp%5D%20%2B%20%22%20(Trojan%20Source)%22%20%7D%3B%20else%20if%20(cp%20%3E%3D%200xe0000%20%26%26%20cp%20%3C%3D%200xe007f)%20%7B%20var%20m%20%3D%20cp%20-%200xe0000%3B%20hit%20%3D%20%7B%20t%3A%20%22tag-block%22%2C%20n%3A%20%22TAG%20%22%20%2B%20(m%20%3E%3D%200x20%20%26%26%20m%20%3C%3D%200x7e%20%3F%20JSON.stringify(String.fromCharCode(m))%20%3A%20%22%22)%20%7D%3B%20%7D%20else%20if%20(isVS(cp))%20hit%20%3D%20%7B%20t%3A%20%22variation%22%2C%20n%3A%20%22VARIATION%20SELECTOR%22%20%7D%3B%20else%20if%20(has(HG%2C%20ch))%20hit%20%3D%20%7B%20t%3A%20%22homoglyph%22%2C%20n%3A%20'looks%20like%20%22'%20%2B%20HG%5Bch%5D%20%2B%20'%22'%20%7D%3B%20else%20if%20(isFW(cp))%20hit%20%3D%20%7B%20t%3A%20%22homoglyph%22%2C%20n%3A%20'fullwidth%20-%3E%20%22'%20%2B%20String.fromCodePoint(cp%20-%200xfee0)%20%2B%20'%22'%20%7D%3B%20if%20(hit)%20%7B%20f.push(%7B%20i%3A%20i%2C%20cp%3A%20hx(cp)%2C%20t%3A%20hit.t%2C%20n%3A%20hit.n%20%7D)%3B%20%7D%20if%20(has(ZW%2C%20cp)%20%7C%7C%20has(BD%2C%20cp)%20%7C%7C%20(cp%20%3E%3D%200xe0000%20%26%26%20cp%20%3C%3D%200xe007f)%20%7C%7C%20isVS(cp))%20continue%3B%20if%20(has(HG%2C%20ch))%20%7B%20clean%20%2B%3D%20HG%5Bch%5D%3B%20continue%3B%20%7D%20if%20(isFW(cp))%20%7B%20clean%20%2B%3D%20String.fromCodePoint(cp%20-%200xfee0)%3B%20continue%3B%20%7D%20clean%20%2B%3D%20ch%3B%20%7D%20return%20%7B%20findings%3A%20f%2C%20cleaned%3A%20clean%20%7D%3B%20%7D%20var%20sel%20%3D%20(window.getSelection%20%26%26%20String(window.getSelection()))%20%7C%7C%20%22%22%3B%20var%20text%20%3D%20sel%20%7C%7C%20window.prompt(%22Paste%20text%20to%20reveal%20hidden%20Unicode%3A%22%2C%20%22%22)%3B%20if%20(text%20%3D%3D%20null)%20return%3B%20var%20res%20%3D%20scan(text)%3B%20var%20old%20%3D%20document.getElementById(%22__gtr_panel__%22)%3B%20if%20(old)%20old.parentNode.removeChild(old)%3B%20var%20box%20%3D%20document.createElement(%22div%22)%3B%20box.id%20%3D%20%22__gtr_panel__%22%3B%20box.setAttribute(%22style%22%2C%20%22position%3Afixed%3Btop%3A16px%3Bright%3A16px%3Bz-index%3A2147483647%3Bmax-width%3A420px%3B%22%20%2B%20%22max-height%3A70vh%3Boverflow%3Aauto%3Bbackground%3A%23141922%3Bcolor%3A%23e8ecf2%3B%22%20%2B%20%22font%3A13px%2F1.5%20ui-monospace%2CMenlo%2CConsolas%2Cmonospace%3Bborder%3A1px%20solid%20%23313a48%3B%22%20%2B%20%22border-radius%3A10px%3Bbox-shadow%3A0%2010px%2030px%20rgba(0%2C0%2C0%2C.45)%3Bpadding%3A14px%2016px%3B%22)%3B%20function%20line(txt%2C%20color)%20%7B%20var%20d%20%3D%20document.createElement(%22div%22)%3B%20if%20(color)%20d.style.color%20%3D%20color%3B%20d.textContent%20%3D%20txt%3B%20box.appendChild(d)%3B%20return%20d%3B%20%7D%20var%20head%20%3D%20document.createElement(%22div%22)%3B%20head.setAttribute(%22style%22%2C%20%22display%3Aflex%3Bjustify-content%3Aspace-between%3Balign-items%3Acenter%3Bmargin-bottom%3A8px%3B%22)%3B%20var%20title%20%3D%20document.createElement(%22strong%22)%3B%20title.textContent%20%3D%20%22ghost-text-reveal%22%3B%20title.style.color%20%3D%20%22%233fd0c9%22%3B%20var%20close%20%3D%20document.createElement(%22button%22)%3B%20close.textContent%20%3D%20%22%C3%97%22%3B%20close.setAttribute(%22style%22%2C%20%22background%3Anone%3Bborder%3Anone%3Bcolor%3A%23aab3c0%3Bfont-size%3A18px%3Bcursor%3Apointer%3Bline-height%3A1%3B%22)%3B%20close.onclick%20%3D%20function%20()%20%7B%20box.parentNode.removeChild(box)%3B%20%7D%3B%20head.appendChild(title)%3B%20head.appendChild(close)%3B%20box.appendChild(head)%3B%20var%20COLORS%20%3D%20%7B%20%22zero-width%22%3A%22%233fd0c9%22%2C%22bidi%22%3A%22%23ff7a7a%22%2C%22tag-block%22%3A%22%23b79cff%22%2C%22variation%22%3A%22%23f0b657%22%2C%22homoglyph%22%3A%22%23ff8fce%22%20%7D%3B%20if%20(res.findings.length%20%3D%3D%3D%200)%20%7B%20line(%22Clean%20%E2%80%94%20no%20hidden%20or%20deceptive%20characters%20found.%22%2C%20%22%233fd0c9%22)%3B%20%7D%20else%20%7B%20line(res.findings.length%20%2B%20%22%20hidden%2Fdeceptive%20character(s)%3A%22%2C%20%22%23ff7a7a%22)%3B%20for%20(var%20i%20%3D%200%3B%20i%20%3C%20res.findings.length%3B%20i%2B%2B)%20%7B%20var%20f%20%3D%20res.findings%5Bi%5D%3B%20line(%22%E2%80%A2%20idx%20%22%20%2B%20f.i%20%2B%20%22%20%20%22%20%2B%20f.cp%20%2B%20%22%20%20%5B%22%20%2B%20f.t%20%2B%20%22%5D%20%20%22%20%2B%20f.n%2C%20COLORS%5Bf.t%5D%20%7C%7C%20%22%23e8ecf2%22)%3B%20%7D%20var%20sep%20%3D%20document.createElement(%22div%22)%3B%20sep.setAttribute(%22style%22%2C%20%22margin%3A10px%200%206px%3Bborder-top%3A1px%20solid%20%23313a48%3Bpadding-top%3A8px%3Bcolor%3A%23aab3c0%3B%22)%3B%20sep.textContent%20%3D%20%22Cleaned%20text%3A%22%3B%20box.appendChild(sep)%3B%20var%20pre%20%3D%20document.createElement(%22div%22)%3B%20pre.setAttribute(%22style%22%2C%20%22white-space%3Apre-wrap%3Bword-break%3Abreak-word%3Bcolor%3A%23e8ecf2%3B%22)%3B%20pre.textContent%20%3D%20res.cleaned%3B%20box.appendChild(pre)%3B%20%7D%20document.body.appendChild(box)%3B%20%7D)()%3B
```

5. Save. Now select text anywhere and click the bookmark.

> Some sites set a strict Content-Security-Policy that blocks `javascript:` bookmarklets.
> On those pages, use the [static page](./static/index.html) instead and paste your text there.

## Try it

Copy this line (it contains a zero-width space and a right-to-left override), select it
on any page, and run the bookmarklet:

```
transfer​ funds to acct 90210‮ // looks normal, is not
```

## What it flags

| Class | Examples | Why it matters |
|-------|----------|----------------|
| zero-width | ZWSP, ZWNJ, word joiner, BOM, soft hyphen | Splits or pads words invisibly; smuggles text past a reader |
| bidi | RLO/LRO/RLI… (**Trojan Source**, CVE-2021-42574) | Reorders how source/text *renders* vs. what a machine reads |
| tag-block | U+E0000–U+E007F | Mirrors ASCII invisibly — an entire hidden instruction |
| variation-selector | U+FE00–FE0F, U+E0100+ | Another invisible smuggling channel |
| homoglyph | Cyrillic/Greek look-alikes, fullwidth (CVE-2021-42694 class) | \`раypal\` vs \`paypal\` — different bytes, same look |

## Related

- **[static/index.html](./static/index.html)** — the full page version with a findings table and copyable cleaned output.
- **npm:** \`npx github:fevziegeyurtsevenler/ghost-text-reveal\` (CLI) or \`require("ghost-text-reveal")\` (library).
- **[unicode-threat-reveal](https://github.com/fevziegeyurtsevenler/unicode-threat-reveal)** — the AI-security-framed Hugging Face Space sibling.
- **[prompt-canon](https://pypi.org/project/prompt-canon/)** — the Python normalizer (canonicalize before you guard).

_Utility over well-known Unicode facts (Trojan Source CVE-2021-42574 / CVE-2021-42694; Unicode UTS #39). No novelty claimed._
