/*
 * ghost-text-reveal bookmarklet — readable source.
 *
 * Select text on any page (or leave nothing selected to be prompted), then
 * click the bookmarklet. A small panel appears listing every invisible /
 * deceptive Unicode character and the cleaned text. Runs entirely locally;
 * makes no network request.
 *
 * The distributed one-line `javascript:` form in bookmarklet.md is this file
 * minified and URI-encoded. This copy exists so you can read and audit it.
 */
(function () {
  var ZW = {
    0x200b: "ZERO WIDTH SPACE", 0x200c: "ZERO WIDTH NON-JOINER",
    0x200d: "ZERO WIDTH JOINER", 0x2060: "WORD JOINER",
    0xfeff: "ZERO WIDTH NO-BREAK SPACE (BOM)", 0x00ad: "SOFT HYPHEN",
    0x180e: "MONGOLIAN VOWEL SEPARATOR", 0x061c: "ARABIC LETTER MARK",
    0x115f: "HANGUL CHOSEONG FILLER", 0x1160: "HANGUL JUNGSEONG FILLER",
    0x3164: "HANGUL FILLER", 0xffa0: "HALFWIDTH HANGUL FILLER"
  };
  var BD = {
    0x202a: "LRE", 0x202b: "RLE", 0x202c: "PDF", 0x202d: "LRO", 0x202e: "RLO",
    0x2066: "LRI", 0x2067: "RLI", 0x2068: "FSI", 0x2069: "PDI",
    0x200e: "LRM", 0x200f: "RLM"
  };
  var HG = {
    "а":"a","е":"e","о":"o","р":"p","с":"c","у":"y","х":"x","і":"i","ј":"j",
    "ԁ":"d","ԛ":"q","ѕ":"s","ѳ":"o","А":"A","В":"B","Е":"E","К":"K","М":"M",
    "Н":"H","О":"O","Р":"P","С":"C","Т":"T","Х":"X","ο":"o","α":"a","ε":"e",
    "ρ":"p","υ":"u","ι":"i","Ι":"I","Ο":"O","Α":"A","Β":"B","Ε":"E","Η":"H",
    "Κ":"K","Μ":"M","Ν":"N","Ρ":"P","Τ":"T","Χ":"X"
  };
  function isVS(c){ return (c>=0xfe00&&c<=0xfe0f)||(c>=0xe0100&&c<=0xe01ef); }
  function isFW(c){ return c>=0xff01&&c<=0xff5e; }
  function hx(c){ var h=c.toString(16).toUpperCase(); while(h.length<4)h="0"+h; return "U+"+h; }
  function has(o,k){ return Object.prototype.hasOwnProperty.call(o,k); }

  function scan(text) {
    var chars = Array.from(text), f = [], clean = "";
    for (var i = 0; i < chars.length; i++) {
      var ch = chars[i], cp = ch.codePointAt(0), hit = null;
      if (has(ZW, cp)) hit = { t: "zero-width", n: ZW[cp] };
      else if (has(BD, cp)) hit = { t: "bidi", n: BD[cp] + " (Trojan Source)" };
      else if (cp >= 0xe0000 && cp <= 0xe007f) {
        var m = cp - 0xe0000;
        hit = { t: "tag-block", n: "TAG " + (m >= 0x20 && m <= 0x7e ? JSON.stringify(String.fromCharCode(m)) : "") };
      } else if (isVS(cp)) hit = { t: "variation", n: "VARIATION SELECTOR" };
      else if (has(HG, ch)) hit = { t: "homoglyph", n: 'looks like "' + HG[ch] + '"' };
      else if (isFW(cp)) hit = { t: "homoglyph", n: 'fullwidth -> "' + String.fromCodePoint(cp - 0xfee0) + '"' };

      if (hit) { f.push({ i: i, cp: hx(cp), t: hit.t, n: hit.n }); }
      // build cleaned string
      if (has(ZW, cp) || has(BD, cp) || (cp >= 0xe0000 && cp <= 0xe007f) || isVS(cp)) continue;
      if (has(HG, ch)) { clean += HG[ch]; continue; }
      if (isFW(cp)) { clean += String.fromCodePoint(cp - 0xfee0); continue; }
      clean += ch;
    }
    return { findings: f, cleaned: clean };
  }

  var sel = (window.getSelection && String(window.getSelection())) || "";
  var text = sel || window.prompt("Paste text to reveal hidden Unicode:", "");
  if (text == null) return;

  var res = scan(text);

  // Build an overlay with DOM APIs only — user text via textContent (no XSS).
  var old = document.getElementById("__gtr_panel__");
  if (old) old.parentNode.removeChild(old);

  var box = document.createElement("div");
  box.id = "__gtr_panel__";
  box.setAttribute("style",
    "position:fixed;top:16px;right:16px;z-index:2147483647;max-width:420px;" +
    "max-height:70vh;overflow:auto;background:#141922;color:#e8ecf2;" +
    "font:13px/1.5 ui-monospace,Menlo,Consolas,monospace;border:1px solid #313a48;" +
    "border-radius:10px;box-shadow:0 10px 30px rgba(0,0,0,.45);padding:14px 16px;");

  function line(txt, color) {
    var d = document.createElement("div");
    if (color) d.style.color = color;
    d.textContent = txt;
    box.appendChild(d);
    return d;
  }

  var head = document.createElement("div");
  head.setAttribute("style", "display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;");
  var title = document.createElement("strong");
  title.textContent = "ghost-text-reveal";
  title.style.color = "#3fd0c9";
  var close = document.createElement("button");
  close.textContent = "×";
  close.setAttribute("style", "background:none;border:none;color:#aab3c0;font-size:18px;cursor:pointer;line-height:1;");
  close.onclick = function () { box.parentNode.removeChild(box); };
  head.appendChild(title); head.appendChild(close);
  box.appendChild(head);

  var COLORS = { "zero-width":"#3fd0c9","bidi":"#ff7a7a","tag-block":"#b79cff","variation":"#f0b657","homoglyph":"#ff8fce" };

  if (res.findings.length === 0) {
    line("Clean — no hidden or deceptive characters found.", "#3fd0c9");
  } else {
    line(res.findings.length + " hidden/deceptive character(s):", "#ff7a7a");
    for (var i = 0; i < res.findings.length; i++) {
      var f = res.findings[i];
      line("• idx " + f.i + "  " + f.cp + "  [" + f.t + "]  " + f.n, COLORS[f.t] || "#e8ecf2");
    }
    var sep = document.createElement("div");
    sep.setAttribute("style", "margin:10px 0 6px;border-top:1px solid #313a48;padding-top:8px;color:#aab3c0;");
    sep.textContent = "Cleaned text:";
    box.appendChild(sep);
    var pre = document.createElement("div");
    pre.setAttribute("style", "white-space:pre-wrap;word-break:break-word;color:#e8ecf2;");
    pre.textContent = res.cleaned;
    box.appendChild(pre);
  }

  document.body.appendChild(box);
})();
