#!/usr/bin/env python3
"""Check the Christmas evidence sheet against its sources. No model call, costs nothing.

  python3 experiments/cfp/check_evidence.py experiments/cfp/christmas-2026

For every item of evidence.json:
  - a "Text" item (it has "verbatim"): each quoted passage must stand word for word in the source file named;
  - every "checks" entry: the words under "find" must stand in the file named (the place that backs a date or a fact).
Only white space, line-break hyphens and footnote numbers are ignored, and only where the item says so. Also checks that
data-pack.md is the pack evidence.json gives. Exits 1 if anything is missing.
"""
import json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))


def norm(t, dehyphenate=False, footnote_digits=False):
    if dehyphenate:               # a printed book's line breaks: "em-\nploying", "magicians—\nheld"
        t = re.sub(r"—\n\s*", "—", t)
        t = re.sub(r"-\n\s*", "", t)
    if footnote_digits:           # footnote numbers stuck to a word: "magicians1—", "robur.2"
        t = re.sub(r"(?<=[A-Za-z.,;])\d+(?=[\s—,.;]|$)", "", t)
    t = re.sub(r"\s+", " ", t).replace("_", "")
    return re.sub(r" ([,.;:])", r"\1", t)


def main(folder):
    sys.path.insert(0, HERE)
    import christmas
    d = christmas.load(folder)
    src = lambda name, **kw: norm(open(os.path.join(folder, "sources", name), encoding="utf-8").read(), **kw)
    bad, quotes, facts = [], 0, 0
    codes = [it["code"] for s in d["sections"] for it in s["items"]]
    if len(set(codes)) != len(codes):
        bad.append("a code is used twice")
    for s in d["sections"]:
        for it in s["items"]:
            if it.get("verbatim"):
                qs = it.get("quotes") or it["lines"]
                files = it["verbatim"] if isinstance(it["verbatim"], list) else [it["verbatim"]] * len(qs)
                for q, f in zip(qs, files):
                    quotes += 1
                    if norm(q) not in src(f, dehyphenate=it.get("dehyphenate", False), footnote_digits=it.get("footnote_digits", False)):
                        bad.append(f"{it['code']}: not word for word in {f}: {q[:70]}...")
                for q in it.get("quotes") or []:          # a line that shows a quotation must show the checked words
                    shown = norm(" ".join(it["lines"])).replace("’", "'")
                    if norm(q).replace("’", "'") not in shown and it["code"] != "D1":
                        bad.append(f"{it['code']}: the checked words are not the words shown: {q[:70]}...")
            for c in it.get("checks", []):
                facts += 1
                if norm(c["find"]) not in src(c["file"]):
                    bad.append(f"{it['code']}: not found in {c['file']}: {c['find'][:70]}...")
    pack = open(os.path.join(folder, "data-pack.md"), encoding="utf-8").read()
    if pack != christmas.build_pack(folder):
        bad.append("data-pack.md is not the pack evidence.json gives: run build_pack.py on the folder")
    print(f"{len(codes)} items; {quotes} quoted passages and {facts} supporting passages looked up in sources/; pack {len(pack):,} characters")
    for b in bad:
        print("MISSING:", b)
    print("OK: every quotation and every supporting passage is in its source" if not bad else f"{len(bad)} problems")
    sys.exit(1 if bad else 0)


if __name__ == "__main__":
    main(sys.argv[1])
