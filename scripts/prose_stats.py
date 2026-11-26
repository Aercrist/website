#!/usr/bin/env python3
"""Measure how a page of prose is built: sentence and paragraph lengths, headings, connectives,
and the patterns that make text read as machine-written.

Three uses:

  prose_stats.py stats  PAGE [PAGE ...]     one JSON object per page (the measurements)
  prose_stats.py digest PAGE                a short text digest for a person to read
  prose_stats.py lint   PAGE --ref REF.json compare a draft with measurements of reference pages
  prose_stats.py ref    URL=PAGE [...]      measure reference pages and print REF.json

PAGE is an HTML file (the prose container is found by tag or class), a Markdown file or plain text.
Standard library only.
"""

from __future__ import annotations

import argparse
import json
import re
import statistics
import sys
from html.parser import HTMLParser
from pathlib import Path

SKIP = {"script", "style", "pre", "table", "nav", "aside", "footer", "form", "noscript", "svg",
        "button", "figure", "figcaption", "select", "iframe", "sup", "header"}
BLOCK = {"p", "li", "blockquote", "dd", "dt", "div", "section", "article", "main", "td", "ul", "ol"}
HEAD = {"h1", "h2", "h3", "h4"}
CONTENT_CLASS = re.compile(r"post-content|post-body|entry-content|post__body|article-body|note\b")
ABBREV = re.compile(r"\b(e\.g|i\.e|vs|Fig|fig|approx|No|cf|etc|al|Dr|Mr|Mrs|Ms|St|Inc|Ltd|Eq|Sec)\.$")

# Patterns that readers name when they say a text "reads as AI". Each is counted per 1,000 words.
TELLS = {
    "not_x_but_y": r"\b(?:is|are|was|were|it's|isn't|aren't|wasn't)\s+not\s+(?:just\s+|only\s+|merely\s+)?[^.;:]{3,60}?(?:;|,|\s—|\s-)\s*(?:it's|it is|they are|but)\b"
                   r"|\bnot\s+(?:just|only|merely)\b[^.]{3,80}\bbut\b",
    "no_x_no_y": r"\bNo\s+\w+(?:\s+\w+)?[,.]\s+[Nn]o\s+\w+",
    "colon_reveal": r"(?:^|(?<=[.!?]\s))(?:[A-Z][^.!?:]{0,40}):\s+[a-z][^.!?]{0,60}[.!?](?=\s|$)",
    "question": r"\?(?=\s|$)",
    "em_dash": r"\s[—–]\s|—",
    "that_is": r"\bThat (?:is|was|means)\b",
    "the_result": r"\bThe (?:result|answer|lesson|takeaway|upshot|point|catch|twist|problem|question)(?: is|:)",
    "heres": r"\b[Hh]ere(?:'s| is) (?:the|what|why|how)\b",
    "in_short": r"\b(?:In short|In other words|Put simply|Simply put|To be clear|Crucially|Importantly|Notably|"
                r"Ultimately|In essence|At its core|It's worth noting|It is worth noting|Let's)\b",
    "intensifier": r"\b(?:very|really|truly|incredibly|remarkably|dramatically|fundamentally|significantly|"
                   r"seamlessly|robust|powerful|game[- ]chang\w+|revolution\w+|unlock\w*|landscape|delve|"
                   r"leverag\w+|crucial|pivotal|key insight)\b",
}
CONNECTIVES = r"\b(?:because|so|which|although|though|since|while|but|however|whereas|unless|therefore|hence|" \
              r"instead|otherwise|still|yet|also|then)\b"
FIRST_PERSON = r"\b(?:I|we|We|my|My|our|Our|me|us|I'm|I've|I'd|we're|we've)\b"
LIMIT = re.compile(r"\b(?:didn't|did not|haven't|have not|not sure|don't know|do not know|unclear|"
                   r"I suspect|probably|might|may not|as far as I|not tested|untested|did not measure|"
                   r"didn't measure|no idea|can't tell|cannot tell|guess|assum\w+|caveat|limitation)\b")
FAIL = re.compile(r"\b(?:didn't work|did not work|fail\w*|broke\w*|wrong|mistake|bug|surpris\w+|"
                  r"turns? out|turned out|unexpected\w*|to my|oops|worse|couldn't|could not)\b")
NUMBER = re.compile(r"(?<![\w.])\d[\d,]*(?:\.\d+)?")


class Extract(HTMLParser):
    """Collect headings and paragraphs from one container of an HTML page."""

    def __init__(self, want):
        super().__init__(convert_charrefs=True)
        self.want = want
        self.on = False
        self.tag = None
        self.depth = 0
        self.skip = 0
        self.kind = "p"
        self.buf: list[str] = []
        self.blocks: list[tuple[str, str]] = []
        self.counts = {"img": 0, "table": 0, "pre": 0, "figure": 0}
        self.done = False
        self.br = 0

    def flush(self):
        text = " ".join("".join(self.buf).split())
        if text:
            self.blocks.append((self.kind, text))
        self.buf = []
        self.kind = "p"

    def handle_starttag(self, tag, attrs):
        if self.done:
            return
        if not self.on:
            if self.want(tag, dict(attrs)):
                self.on, self.tag, self.depth = True, tag, 1
            return
        if tag == self.tag:
            self.depth += 1
        if tag in self.counts:
            self.counts[tag] += 1
        if tag in SKIP:
            self.skip += 1
            return
        if self.skip:
            return
        if tag == "br":
            self.br += 1
            if self.br >= 2:
                self.flush()
            else:
                self.buf.append(" ")
            return
        self.br = 0
        if tag in HEAD:
            self.flush()
            self.kind = tag
        elif tag in BLOCK:
            self.flush()
            self.kind = "li" if tag == "li" else "p"

    def handle_endtag(self, tag):
        if not self.on or self.done:
            return
        if tag in SKIP and self.skip:
            self.skip -= 1
            return
        if tag in HEAD or tag in BLOCK:
            self.flush()
        if tag == self.tag:
            self.depth -= 1
            if self.depth == 0:
                self.flush()
                self.done = True

    def handle_data(self, data):
        if self.on and not self.skip and not self.done:
            if data.strip():
                self.br = 0
            self.buf.append(data)


def read_html(text: str):
    tries = [
        lambda t, a: t in ("div", "section", "article", "main") and CONTENT_CLASS.search(a.get("class") or ""),
        lambda t, a: t == "article",
        lambda t, a: t == "main",
        lambda t, a: t == "body",
    ]
    best = None
    for want in tries:
        p = Extract(want)
        p.feed(text)
        p.flush()
        words = sum(len(b.split()) for k, b in p.blocks if k == "p")
        if words > 250:
            return p.blocks, p.counts
        if best is None or words > best[2]:
            best = (p.blocks, p.counts, words)
    return best[0], best[1]


def read_markdown(text: str):
    blocks, counts = [], {"img": 0, "table": 0, "pre": 0, "figure": 0}
    text = re.sub(r"```.*?```", lambda m: counts.__setitem__("pre", counts["pre"] + 1) or "", text, flags=re.S)
    for chunk in re.split(r"\n\s*\n", text):
        chunk = chunk.strip()
        if not chunk:
            continue
        if chunk.startswith("#"):
            level = len(chunk) - len(chunk.lstrip("#"))
            blocks.append((f"h{min(level, 4)}", chunk.lstrip("# ").strip()))
            continue
        if chunk.startswith("|"):
            counts["table"] += 1
            continue
        counts["img"] += len(re.findall(r"!\[", chunk))
        chunk = re.sub(r"!\[[^\]]*\]\([^)]*\)", "", chunk)
        chunk = re.sub(r"\[([^\]]+)\]\([^)]*\)", r"\1", chunk)
        chunk = re.sub(r"[*_`]", "", chunk)
        lines = chunk.split("\n")
        if all(re.match(r"\s*(?:[-*+]|\d+\.)\s", ln) for ln in lines):
            for ln in lines:
                blocks.append(("li", re.sub(r"^\s*(?:[-*+]|\d+\.)\s+", "", ln).strip()))
            continue
        blocks.append(("p", " ".join(chunk.split())))
    return blocks, counts


def read_page(path: Path):
    text = path.read_text(encoding="utf-8", errors="replace")
    head = text[:2000].lower()
    if "<html" in head or "<!doctype" in head or "<body" in head or "<div" in head:
        return read_html(text)
    return read_markdown(text)


def sentences(par: str) -> list[str]:
    parts, start = [], 0
    for m in re.finditer(r"[.!?][\"')\]]*\s+(?=[\"'(\[]?[A-Z0-9])", par):
        cand = par[start:m.end()].strip()
        if ABBREV.search(cand.rstrip("\"')] ")):
            continue
        parts.append(cand)
        start = m.end()
    tail = par[start:].strip()
    if tail:
        parts.append(tail)
    return parts


def nwords(s: str) -> int:
    return len(re.findall(r"[A-Za-z0-9][\w'’.,/%-]*", s))


def pct(xs, q):
    xs = sorted(xs)
    if not xs:
        return 0
    i = (len(xs) - 1) * q
    lo, hi = int(i), min(int(i) + 1, len(xs) - 1)
    return xs[lo] + (xs[hi] - xs[lo]) * (i - lo)


def measure(path: Path) -> dict:
    blocks, counts = read_page(path)
    heads = [(k, t) for k, t in blocks if k.startswith("h")]
    paras = [t for k, t in blocks if k == "p" and nwords(t) >= 8]
    items = [t for k, t in blocks if k == "li"]
    per_par = [sentences(p) for p in paras]
    sents = [s for ss in per_par for s in ss]
    lens = [nwords(s) for s in sents]
    words = sum(lens) or 1
    body = " ".join(paras)
    multi = [ss for ss in per_par if len(ss) >= 3]
    short_close = [ss for ss in multi if nwords(ss[-1]) <= 7]
    short_open = [ss for ss in multi if nwords(ss[0]) <= 6]
    runs, run = [], 1
    for a, b in zip(lens, lens[1:]):
        if abs(a - b) <= 3:
            run += 1
        else:
            runs.append(run)
            run = 1
    runs.append(run)
    per_k = lambda n: round(1000 * n / words, 2)
    tells = {k: per_k(len(re.findall(v, body, flags=re.M))) for k, v in TELLS.items()}
    starts = [re.match(r"[\"'(\[]?(\w+)", s).group(1) if re.match(r"[\"'(\[]?(\w+)", s) else "" for s in sents]
    return {
        "page": str(path),
        "words": words,
        "list_items": len(items),
        "headings": [t for _, t in heads],
        "heading_words_mean": round(statistics.mean([nwords(t) for _, t in heads]), 1) if heads else 0,
        "words_per_heading": round(words / max(1, len(heads))),
        "figures": counts["img"] + counts["figure"],
        "tables": counts["table"],
        "code_blocks": counts["pre"],
        "words_per_figure_or_table": round(words / max(1, counts["img"] + counts["figure"] + counts["table"])),
        "paragraphs": len(paras),
        "sentences": len(sents),
        "sentences_per_paragraph": {
            "mean": round(statistics.mean([len(ss) for ss in per_par]), 2) if per_par else 0,
            "p10": pct([len(ss) for ss in per_par], 0.1),
            "p90": pct([len(ss) for ss in per_par], 0.9),
            "one_sentence_share": round(sum(len(ss) == 1 for ss in per_par) / max(1, len(per_par)), 3),
        },
        "sentence_words": {
            "mean": round(statistics.mean(lens), 1) if lens else 0,
            "median": statistics.median(lens) if lens else 0,
            "sd": round(statistics.pstdev(lens), 1) if lens else 0,
            "p10": pct(lens, 0.1),
            "p90": pct(lens, 0.9),
            "share_le_8": round(sum(x <= 8 for x in lens) / max(1, len(lens)), 3),
            "share_ge_30": round(sum(x >= 30 for x in lens) / max(1, len(lens)), 3),
        },
        "longest_run_of_similar_lengths": max(runs) if runs else 0,
        "short_closer_share": round(len(short_close) / max(1, len(multi)), 3),
        "short_opener_share": round(len(short_open) / max(1, len(multi)), 3),
        "first_person_per_1000": per_k(len(re.findall(FIRST_PERSON, body))),
        "connectives_per_1000": per_k(len(re.findall(CONNECTIVES, body, flags=re.I))),
        "sentences_starting_and_but_so": round(sum(w in ("And", "But", "So") for w in starts) / max(1, len(sents)), 3),
        "parentheses_per_1000": per_k(body.count("(")),
        "semicolons_per_1000": per_k(body.count(";")),
        "numbers_per_1000": per_k(len(NUMBER.findall(body))),
        "tells_per_1000": tells,
        "tells_total_per_1000": round(sum(tells.values()), 2),
    }


def digest(path: Path) -> str:
    blocks, _ = read_page(path)
    m = measure(path)
    paras = [t for k, t in blocks if k == "p" and nwords(t) >= 8]
    sents = [s for p in paras for s in sentences(p)]
    cut = lambda s, n=60: " ".join(s.split()[:n]) + (" ..." if len(s.split()) > n else "")
    out = [f"PAGE {path}", f"words {m['words']}  paragraphs {m['paragraphs']}  sentences {m['sentences']}  "
           f"figures {m['figures']}  tables {m['tables']}  code {m['code_blocks']}  list items {m['list_items']}"]
    out.append("sentence words: " + json.dumps(m["sentence_words"]))
    out.append("sentences/paragraph: " + json.dumps(m["sentences_per_paragraph"]))
    out.append(f"short closer {m['short_closer_share']}  short opener {m['short_opener_share']}  "
               f"longest similar run {m['longest_run_of_similar_lengths']}  first person/1000 {m['first_person_per_1000']}  "
               f"connectives/1000 {m['connectives_per_1000']}  And/But/So starts {m['sentences_starting_and_but_so']}  "
               f"parens/1000 {m['parentheses_per_1000']}  numbers/1000 {m['numbers_per_1000']}")
    out.append("tells/1000: " + json.dumps(m["tells_per_1000"]))
    out.append("HEADINGS: " + " | ".join(m["headings"][:40]))
    out.append("OPENING: " + cut(paras[0], 90) if paras else "")
    if len(paras) > 1:
        out.append("SECOND PARAGRAPH: " + cut(paras[1], 70))
    first_num = next((s for s in sents if NUMBER.search(s)), None)
    out.append("FIRST SENTENCE WITH A NUMBER: " + cut(first_num or "-", 50))
    lim = [s for s in sents if LIMIT.search(s) and 8 <= nwords(s) <= 45]
    fail = [s for s in sents if FAIL.search(s) and 8 <= nwords(s) <= 45]
    step = lambda xs, n: xs[:: max(1, len(xs) // n)][:n]
    out.append("LIMITS / UNCERTAINTY:")
    out += ["  - " + s for s in step(lim, 5)]
    out.append("FAILURES / SURPRISES:")
    out += ["  - " + s for s in step(fail, 5)]
    mid = [p for p in paras if 4 <= len(sentences(p)) <= 7]
    if mid:
        p = mid[len(mid) // 2]
        ss = sentences(p)
        out.append(f"A TYPICAL PARAGRAPH ({len(ss)} sentences, words per sentence {[nwords(s) for s in ss]}):")
        out.append("  " + cut(p, 140))
    out.append("ENDING: " + cut(" ".join(sents[-2:]), 70))
    return "\n".join(out)


def lint(path: Path, ref_path: Path) -> int:
    ref = json.loads(ref_path.read_text())
    m = measure(path)
    lo, hi = ref["range"]["low"], ref["range"]["high"]
    problems = []

    def check(name, value, low=None, high=None):
        if low is not None and value < low:
            problems.append(f"{name} = {value}, below the reference pages ({low} to {high})")
        if high is not None and value > high:
            problems.append(f"{name} = {value}, above the reference pages ({low} to {high})")

    sw = m["sentence_words"]
    check("mean words per sentence", sw["mean"], lo["sentence_mean"], hi["sentence_mean"])
    check("spread (sd) of words per sentence", sw["sd"], lo["sentence_sd"], None)
    check("share of sentences of 8 words or fewer", sw["share_le_8"], None, hi["share_le_8"])
    check("share of sentences of 30 words or more", sw["share_ge_30"], lo["share_ge_30"], hi["share_ge_30"])
    spp = m["sentences_per_paragraph"]
    check("spread of paragraph length (p90 - p10, in sentences)", round(spp["p90"] - spp["p10"], 1), lo["paragraph_spread"], None)
    check("share of paragraphs that end on a short sentence", m["short_closer_share"], None, hi["short_closer"])
    check("share of one-sentence paragraphs", m["sentences_per_paragraph"]["one_sentence_share"], None, hi["one_sentence"])
    check("connectives per 1,000 words", m["connectives_per_1000"], lo["connectives"], None)
    check("longest run of sentences of similar length", m["longest_run_of_similar_lengths"], None, hi["similar_run"])
    for k, v in m["tells_per_1000"].items():
        # a single occurrence in a short text is above any rate measured on a long one; ask for two
        if v > hi["tells"].get(k, 0) and v * m["words"] / 1000 > 1.5:
            problems.append(f"pattern '{k}' at {v} per 1,000 words, reference pages reach {hi['tells'].get(k, 0)}")
    print(json.dumps(m, indent=1))
    if problems:
        print("\nPROSE LINT: " + str(len(problems)) + " finding(s)")
        for p in problems:
            print("  - " + p)
        return 1
    print("\nPROSE LINT: clean against " + str(len(ref["pages"])) + " reference pages")
    return 0


def reference(pairs: list[str]) -> dict:
    """Measure the reference pages. The limits a draft is held to are the extremes seen in them."""
    pages = []
    for pair in pairs:
        url, _, path = pair.partition("=")
        m = measure(Path(path))
        m["page"] = url
        pages.append(m)
    sw = [m["sentence_words"] for m in pages]
    low = {
        "sentence_mean": min(x["mean"] for x in sw),
        "sentence_sd": min(x["sd"] for x in sw),
        "share_ge_30": min(x["share_ge_30"] for x in sw),
        "connectives": min(m["connectives_per_1000"] for m in pages),
        "paragraph_spread": min(m["sentences_per_paragraph"]["p90"] - m["sentences_per_paragraph"]["p10"] for m in pages),
    }
    high = {
        "sentence_mean": max(x["mean"] for x in sw),
        "share_ge_30": max(x["share_ge_30"] for x in sw),
        "share_le_8": max(x["share_le_8"] for x in sw),
        "short_closer": max(m["short_closer_share"] for m in pages),
        "one_sentence": max(m["sentences_per_paragraph"]["one_sentence_share"] for m in pages),
        "similar_run": max(m["longest_run_of_similar_lengths"] for m in pages),
        "tells": {k: max(m["tells_per_1000"][k] for m in pages) for k in TELLS},
    }
    return {"pages": pages, "range": {"low": low, "high": high}}


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("mode", choices=["stats", "digest", "lint", "ref"])
    ap.add_argument("pages", nargs="+")
    ap.add_argument("--ref", type=Path)
    a = ap.parse_args()
    if a.mode == "ref":
        print(json.dumps(reference(a.pages), indent=1))
        return 0
    a.pages = [Path(p) for p in a.pages]
    if a.mode == "stats":
        print(json.dumps([measure(p) for p in a.pages], indent=1))
        return 0
    if a.mode == "digest":
        for p in a.pages:
            print(digest(p))
            print()
        return 0
    if not a.ref:
        ap.error("lint needs --ref")
    return lint(a.pages[0], a.ref)


if __name__ == "__main__":
    sys.exit(main())
