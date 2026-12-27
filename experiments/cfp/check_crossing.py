#!/usr/bin/env python3
"""Check the Washington's Crossing fact file against its sources. No model call, costs nothing.

  python3 experiments/cfp/check_crossing.py experiments/cfp/crossing-1776

For every line of crossing.json (the setup, each decision point's "when", its lines, its history line and Washington's
own words, and the "after" facts), every "checks" entry must stand in the source file named, word for word. Only white
space and a printed book's line-break hyphens are ignored. A line with no check must say which lines it follows from.
Also checks that the blind version of every question names no person, place or date of the real event, and that
data-pack.md is the sheet crossing.json gives. Exits 1 if anything is missing.
"""
import json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
# Words that would give the event away. None may stand in a blind question.
GIVEAWAYS = ["washington", "delaware", "trenton", "hessian", "1776", "christmas", "december", "british", "britain", "america", "new jersey", "pennsylvania",
             "philadelphia", "princeton", "bordentown", "congress", "reed", "gates", "sullivan", "cadwalader", "ewing", "rall", "mcconkey", "german",
             "new york", "continental", "stephen", "knox", "greene", "glover", "colonel", "king"]


# Stryker's appendix No. 37, the "diary" historians doubt: from its heading to the heading of No. 38.
DIARY = ("No. 37. From Diary of an Officer on Washington's Staff.", "No. 38.")


def norm(t):
    t = re.sub(r"-\n\s*", "", t)          # a printed book's line breaks: "re-\nceived"
    return re.sub(r"\s+", " ", t)


def main(folder):
    sys.path.insert(0, HERE)
    import crossing
    d = crossing.load(folder)
    cache = {}

    def src(name):
        if name not in cache:
            cache[name] = norm(open(os.path.join(folder, "sources", name), encoding="utf-8", errors="replace").read())
        return cache[name]

    bad, looked, lines = [], 0, 0

    def look(where, checks):
        nonlocal looked
        for c in checks:
            looked += 1
            text, find = src(c["file"]), norm(c["find"])
            if find not in text:
                bad.append(f"{where}: not found in {c['file']}: {c['find'][:80]}...")
            elif c["file"].startswith("stryker"):      # nothing may rest on the doubted "diary of an officer on Washington's staff"
                a = text.index(DIARY[0])
                b = text.index(DIARY[1], a)
                if all(a <= m.start() < b for m in re.finditer(re.escape(find), text)):
                    bad.append(f"{where}: stands only in the doubted diary: {c['find'][:80]}...")

    def line(x):
        nonlocal lines
        lines += 1
        if not x["checks"] and not x.get("follows_from"):
            bad.append(f"{x['id']}: no check and no follows_from")
        look(x["id"], x["checks"])

    for x in d["setup"]:
        line(x)
    for p in d["points"]:
        look(f"point {p['n']} when", p.get("when_checks", []))
        for x in p["lines"]:
            line(x)
        look(f"point {p['n']} history", p.get("history_checks", []))
        w = p["real_words"]
        look(f"point {p['n']} real words", w["checks"])
        if not any(norm(w["text"]).replace(";", " ;") in norm(c["find"]) or norm(w["text"]) in norm(c["find"]) for c in w["checks"]):
            bad.append(f"point {p['n']}: the words shown are not the words checked")
    for x in d["after"]:
        line(x)
    ids = [x["id"] for x in d["setup"]] + [x["id"] for p in d["points"] for x in p["lines"]] + [x["id"] for x in d["after"]]
    if len(set(ids)) != len(ids):
        bad.append("an id is used twice")
    for p in d["points"]:
        text = crossing.question(d, p["n"], "blind").lower()
        for g in GIVEAWAYS:
            if re.search(r"\b" + re.escape(g) + r"\b", text):
                bad.append(f"blind question {p['n']} says {g!r}")
    pack = open(os.path.join(folder, "data-pack.md"), encoding="utf-8").read()
    if pack != crossing.build_pack(folder):
        bad.append("data-pack.md is not the sheet crossing.json gives: run build_pack.py on the folder")
    print(f"{lines} lines, {len(d['points'])} decision points; {looked} passages looked up in sources/; sheet {len(pack):,} characters")
    for b in bad:
        print("MISSING:", b)
    print("OK: every line is backed by its source and the blind questions name nothing" if not bad else f"{len(bad)} problems")
    sys.exit(1 if bad else 0)


if __name__ == "__main__":
    main(sys.argv[1])
