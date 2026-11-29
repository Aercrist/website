#!/usr/bin/env python3
"""Check a built technical note: every number on the page must come from its generated data.

  python3 scripts/check_note.py SLUG            trace the numbers of .next/server/app/blog/SLUG.html
  python3 scripts/check_note.py SLUG --text F   also write the page as plain text to F

The page text is read from the built HTML (headings, paragraphs, lists, captions, table cells and
the text inside drawings). A number passes when it is a value in src/app/blog/SLUG/data.ts, or part
of a name listed in NAMES below (a format, a product, a standard), or one of the few literals in
LITERALS, each with its reason. Both lists are kept per note (PER_SLUG). Anything else is reported
and the script exits with 1.
"""

from __future__ import annotations

import json
import re
import sys
from html.parser import HTMLParser
from pathlib import Path

SITE = Path(__file__).resolve().parent.parent

# Names that contain digits. They are removed from the text before numbers are looked for.
# These two lists are the NVFP4 note's (nvfp4-dot-product-lane-asap7).
NAMES = [
    "Inkling 2 Small", "NVFP4", "MXFP8", "BF16", "FP32", "FP8", "E4M3", "E2M1", "binary32", "ASAP7",
    "IEEE 754", "Llama 3.1 8B", "WSE-3", "HC1", "H200", "7 nm", "M5", "M6", "S0", "S1", "S2", "S3", "S4",
    "w13", "2<sup>",
]
# Literals that are not measurements: (text, reason).
LITERALS = {
    "26 November 2026": "date of the note",
    "25 November 2026": "date of the runs",
    "Table 1": "label", "Table 2": "label", "Table 3": "label", "Table 4": "label", "Table 5": "label",
    "Figure 1": "label", "Figure 2": "label",
    "layer 0": "name of the layer the fixture comes from",
    "expert 0": "name of the expert the fixture comes from",
    "5 µm": "scale bar of Figure 1",
}

# The Ternary Bonsai note (ternary-bonsai-lane-asap7).
BONSAI_NAMES = ["Ternary Bonsai 2.5 27B", "7 nm", "Inkling 2 Small", "WSE-3", "arXiv:2610.14244",
                "MICRO 2017", "ISCA 2021", "ISSCC 2020", "ISSCC 2025", "CACM 2022", "VLSI 2018", "Hot Chips 2024", "EuroSys 2025"]
BONSAI_LITERALS = {
    "28 November 2026": "date of the note",
    "Table 1": "label", "Table 2": "label", "Table 3": "label", "Table 4": "label",
    "Figure 1": "label", "Figure 2": "label", "Figure 3": "label",
    "−1, 0 or +1": "the three ternary weight values",
}

# The companion post to the Bonsai note: the note's names, its own date and figure label.
VISION_LITERALS = {
    "29 November 2026": "date of the post",
    "Figure 1": "label",
    "−1, 0 or +1": "the three ternary weight values",
}

PER_SLUG = {
    "nvfp4-dot-product-lane-asap7": (NAMES, LITERALS),
    "ternary-bonsai-lane-asap7": (BONSAI_NAMES, BONSAI_LITERALS),
    "designing-hardware-for-ternary-bonsai": (BONSAI_NAMES, VISION_LITERALS),
}
# A page that shows another page's numbers reads that page's data.ts.
DATA_OF = {"designing-hardware-for-ternary-bonsai": "ternary-bonsai-lane-asap7"}

SKIP = {"script", "style", "noscript", "template", "head"}
BLOCK = {"p", "li", "h1", "h2", "h3", "figcaption", "caption", "tr", "text", "title", "time", "ul", "table", "figure", "svg", "div"}
CELL = {"td", "th"}


class Text(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.on = False
        self.depth = 0
        self.skip = 0
        self.buf: list[str] = []
        self.lines: list[tuple[str, str]] = []
        self.kind = "p"

    def flush(self, kind=None):
        text = " ".join("".join(self.buf).split())
        if text:
            self.lines.append((self.kind, text))
        self.buf = []
        self.kind = kind or "p"

    def handle_starttag(self, tag, attrs):
        if tag == "article":
            self.on = True
        if not self.on:
            return
        if tag in SKIP:
            self.skip += 1
        if self.skip:
            return
        if tag == "sup":
            self.buf.append("^")
        if tag in BLOCK:
            self.flush(tag)
        if tag in CELL and self.buf and "".join(self.buf).strip():
            self.buf.append(" | ")
        if tag == "img":
            alt = dict(attrs).get("alt")
            if alt:
                self.lines.append(("img", alt))

    def handle_endtag(self, tag):
        if not self.on:
            return
        if tag in SKIP and self.skip:
            self.skip -= 1
            return
        if tag in BLOCK:
            self.flush()
        if tag == "article":
            self.on = False

    def handle_data(self, data):
        if self.on and not self.skip:
            self.buf.append(data)


# Hover text of one flip-flop in the register map: a register name, not a measurement.
REGISTER = re.compile(r"^\w+(\[\d+\])?, stage S\d$")


def page_lines(slug: str):
    html = (SITE / f".next/server/app/blog/{slug}.html").read_text()
    t = Text()
    t.feed(html)
    t.flush()
    return [(kind, text) for kind, text in t.lines if not REGISTER.match(text)]


def as_text(lines) -> str:
    out = []
    for kind, text in lines:
        if kind in ("h1", "h2", "h3"):
            out.append("\n" + ("# " if kind == "h1" else "## ") + text + "\n")
        elif kind == "li":
            out.append("- " + text)
        elif kind == "tr":
            out.append("| " + text + " |")
        elif kind == "caption":
            out.append("\n[" + text + "]")
        elif kind == "figcaption":
            out.append("\n[" + text + "]\n")
        elif kind == "img":
            out.append("\n[picture: " + text + "]")
        elif kind in ("text", "title"):
            out.append("  (drawing) " + text)
        else:
            out.append("\n" + text)
    return "\n".join(out).strip() + "\n"


NUM = re.compile(r"(?<![\w.])[+−-]?\d[\d,]*(?:\.\d+)?(?:e\d+)?")


def numbers(text: str) -> list[str]:
    return [m.group(0).rstrip(",").lstrip("+") for m in NUM.finditer(text)]


def main() -> int:
    slug = sys.argv[1]
    names, literals = PER_SLUG[slug]
    lines = page_lines(slug)
    if "--text" in sys.argv:
        Path(sys.argv[sys.argv.index("--text") + 1]).write_text(as_text(lines))
    data = (SITE / f"src/app/blog/{DATA_OF.get(slug, slug)}/data.ts").read_text()
    D = json.loads(data[data.index("{", data.index("export const D")): data.rindex("}") + 1])
    allowed: set[str] = set()
    for v in D.values():
        allowed.update(numbers(str(v)))
        allowed.update(n.lstrip("−-") for n in numbers(str(v)))
    unknown = []
    count = 0
    for kind, text in lines:
        clean = text.replace("2^", " ")
        for lit in literals:
            clean = clean.replace(lit, " ")
        for name in names:
            clean = clean.replace(name, " ")
        for n in numbers(clean):
            count += 1
            if n not in allowed and n.lstrip("−-") not in allowed:
                unknown.append((n, kind, text[:110]))
    print(f"{slug}: {count} numbers on the page, {len(D)} values in data.ts")
    if unknown:
        print(f"NUMBER TRACE: {len(unknown)} number(s) not in data.ts")
        for n, kind, text in unknown:
            print(f"  {n!r} in <{kind}>: {text}")
        return 1
    print("NUMBER TRACE: every number on the page is in data.ts or is a listed name or literal")
    return 0


if __name__ == "__main__":
    sys.exit(main())
