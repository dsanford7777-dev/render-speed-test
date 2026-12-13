#!/usr/bin/env python3
"""Check the coaching hires sheet against its sources. No model call, costs nothing.

  python3 experiments/cfp/check_hires.py experiments/cfp/hires-2026

For every hire of hires.json:
  - the hire itself, how the job came open, and every fact line: each "checks" entry must stand word for word in the
    source file named (only white space is ignored);
  - the birth date the age is worked out from must stand in the coach's Wikipedia file;
  - the school's 2026 record is read from season-2026/teams.csv (the season data of the playoff experiments), and a
    fact line that quotes another team's record ("team_record") or says two teams share a conference
    ("same_conference") must agree with that file too;
  - every record written as wins-losses in a fact line must appear in one of that line's passages.
Also checks that data-pack.md is the pack hires.json gives. Exits 1 if anything is missing.
"""
import json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
norm = lambda t: re.sub(r"\s+", " ", t)


def main(folder):
    sys.path.insert(0, HERE)
    import hires
    d = hires.load(folder)
    T = hires.teams(folder, d)
    cache = {}

    def src(name):
        if name not in cache:
            cache[name] = norm(open(os.path.join(folder, "sources", name), encoding="utf-8").read())
        return cache[name]

    bad, looked = [], 0

    def look(where, checks):
        nonlocal looked
        if not checks:
            bad.append(f"{where}: no source passage")
        for c in checks:
            looked += 1
            if norm(c["find"]).strip() not in src(c["file"]):
                bad.append(f"{where}: not found in {c['file']}: {c['find'][:70]}...")

    look("open jobs", d["open_jobs"]["checks"])
    codes = [h["id"] for h in d["hires"]]
    if len(set(codes)) != len(codes):
        bad.append("a code is used twice")
    for h in d["hires"]:
        w = h["id"]
        if h["team"] not in T:
            bad.append(f"{w}: no team {h['team']} in teams.csv")
        look(f"{w} hired", h["hired"])
        if len(h["hired"]) < 2:
            bad.append(f"{w}: the hire needs two sources")
        if not any(h["coach"].split()[-1] in c["find"] for c in h["hired"]):
            bad.append(f"{w}: no passage names {h['coach']}")
        look(f"{w} born", [h["born_check"]])
        if not all(str(int(x)) in re.findall(r"\d+", h["born_check"]["find"].replace("|0", "|")) for x in h["born"]):
            bad.append(f"{w}: the birth date {h['born']} is not the one in the passage")
        look(f"{w} opening", h["opening"]["checks"])
        for i, f in enumerate([h["opening"]] + h["facts"]):
            where = f"{w} line {i}"
            if i:
                look(where, f["checks"])
            passages = " ".join(c["find"] for c in f["checks"]).replace("–", "-")
            own = [f"{T[x[0]]['wins']}-{T[x[0]]['losses']}" for x in [f.get("team_record")] if x] + [f"{T[h['team']]['wins']}-{T[h['team']]['losses']}"]
            for rec in re.findall(r"\b\d{1,3}-\d{1,3}(?:-\d)?\b", f["text"]):
                wl = rec.split("-")
                spaced = re.search(rf"\|{wl[0]}\|{wl[1]}(\||\b)", passages)          # {{winpct|26|13}} in wikitext
                if rec not in passages and rec not in own and not spaced:
                    bad.append(f"{where}: the record {rec} is in no passage of that line")
            if f.get("team_record"):
                t = T.get(f["team_record"][0])
                if not t or f"{t['wins']}-{t['losses']}" != f["team_record"][1] or f["team_record"][1] not in f["text"]:
                    bad.append(f"{where}: team_record {f['team_record']} is not what teams.csv says")
            if f.get("same_conference"):
                a, b = (T.get(x) for x in f["same_conference"])
                if not a or not b or a["conference"] != b["conference"]:
                    bad.append(f"{where}: {f['same_conference']} are not in one conference in teams.csv")
    pack = open(os.path.join(folder, "data-pack.md"), encoding="utf-8").read()
    if pack != hires.build_pack(folder):
        bad.append("data-pack.md is not the pack hires.json gives: run build_pack.py on the folder")
    lines = sum(1 + len(h["facts"]) for h in d["hires"])
    print(f"{len(codes)} hires, {lines} lines; {looked} passages looked up in sources/; pack {len(pack):,} characters")
    for b in bad:
        print("MISSING:", b)
    print("OK: every line of the sheet has its passage in a source" if not bad else f"{len(bad)} problems")
    sys.exit(1 if bad else 0)


if __name__ == "__main__":
    main(sys.argv[1])
