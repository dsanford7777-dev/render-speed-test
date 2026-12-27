#!/usr/bin/env python3
"""Check the story-of-2026 fact sheet against its sources. No model call, costs nothing.

  python3 experiments/cfp/check_story.py experiments/cfp/story-2026

For every story of stories.json:
  - every fact has at least one "checks" entry, and the words under "find" must stand in the source file named;
  - every number written in a fact (digits) must stand in one of that fact's "find" passages, so that no number on the
    sheet is a typing slip (a fact may list "no_number_check": ["2026", ...] for numbers that are part of a name);
  - every list under "named_by" (the year-end lists that put the story on the sheet) needs a passage found in that list's file,
    and a story needs lists of at least two different publishers (the rule of the sheet, see README-story.md: two
    Wikipedia articles count as one).
Only white space is ignored. Also checks that data-pack.md is the pack stories.json gives. Exits 1 if anything is missing.
"""
import json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))


def norm(t):
    t = t.replace(" ", " ").replace("&nbsp;", " ")
    return re.sub(r"\s+", " ", t)


def numbers(t):
    """The numbers written in a text, without thousands separators: '6,500' -> '6500', '1:59:30' -> '1', '59', '30'."""
    return [n.replace(",", "") for n in re.findall(r"\d[\d,]*(?:\.\d+)?", t)]


def main(folder):
    sys.path.insert(0, HERE)
    import story
    d = story.load(folder)
    cache = {}

    def src(name):
        if name not in cache:
            cache[name] = norm(open(os.path.join(folder, "sources", name), encoding="utf-8").read())
        return cache[name]

    bad, facts, passages, listed = [], 0, 0, 0
    lists = {x["id"]: x for x in d["lists"]}
    codes = [s["code"] for s in d["stories"]]
    if len(set(codes)) != len(codes):
        bad.append("a code is used twice")
    for s in d["stories"]:
        if not re.fullmatch(r"[a-z][a-z0-9_]{2,30}", s["code"]):
            bad.append(f"{s['code']}: a code is lower-case letters, digits and underscores")
        named = s.get("named_by", [])
        if len({lists[n["list"]]["publisher"] for n in named if n["list"] in lists}) < 2:
            bad.append(f"{s['code']}: named by year-end lists of fewer than two publishers")
        for n in named:
            listed += 1
            if n["list"] not in lists:
                bad.append(f"{s['code']}: unknown list {n['list']}")
            elif norm(n["find"]) not in src(lists[n["list"]]["file"]):
                bad.append(f"{s['code']}: not found in the list {n['list']}: {n['find'][:70]}...")
        for f in s["facts"]:
            facts += 1
            if not f.get("checks"):
                bad.append(f"{s['code']}: a fact has no source passage: {f['text'][:60]}...")
            found = ""
            for c in f.get("checks", []):
                passages += 1
                if norm(c["find"]) not in src(c["file"]):
                    bad.append(f"{s['code']}: not found in {c['file']}: {c['find'][:70]}...")
                found += " " + c["find"]
            have = set(numbers(found))
            for n in numbers(f["text"]):
                if n not in have and n not in f.get("no_number_check", []):
                    bad.append(f"{s['code']}: the number {n} is in no source passage of the fact: {f['text'][:60]}...")
    pack = open(os.path.join(folder, "data-pack.md"), encoding="utf-8").read()
    if pack != story.build_pack(folder):
        bad.append("data-pack.md is not the pack stories.json gives: run build_pack.py on the folder")
    print(f"{len(codes)} stories; {facts} facts backed by {passages} source passages; {listed} year-end list entries looked up; pack {len(pack):,} characters")
    for b in bad:
        print("MISSING:", b)
    print("OK: every fact, every number and every list entry is in its source" if not bad else f"{len(bad)} problems")
    sys.exit(1 if bad else 0)


if __name__ == "__main__":
    main(sys.argv[1])
