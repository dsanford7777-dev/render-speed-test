"""Checks every number and pick in the toughest-conference episode and its two shorts (src/videos/conf, confsked,
conftwo) against the runs' own answer files and the games file the AIs were given.
usage: python3 experiments/cfp/check_video_conf.py   (exit 1 on any difference)"""
import collections, json, pathlib, re, sys
HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parents[1]
sys.path.insert(0, str(HERE))
import conference  # noqa: E402

RUNS = {"claude": ROOT / "experiments/runs/conf-toughest-1/claude-haiku-5-5", "gpt": ROOT / "experiments/runs/conf-toughest-1b/gpt-6-1-terra",
        "grok": ROOT / "experiments/runs/conf-toughest-1b/grok-4-7", "gemini": ROOT / "experiments/runs/conf-toughest-1b/gemini-4-hydrogen"}
bad = []
def need(ok, what):
    print(("ok   " if ok else "FAIL ") + what)
    if not ok: bad.append(what)

# ---------------- the twelve answers ----------------
ANS = {t: [json.loads((p / f"try-{n}.json").read_text()) for n in (1, 2, 3)] for t, p in RUNS.items()}
need(all(d["valid"] for ds in ANS.values() for d in ds), "all 12 answers are valid")
need(len({d["prompt_sha256"] for ds in ANS.values() for d in ds}) == 1, "one prompt (same sha256) in both runs")
P = {t: [d["parsed"] for d in ds] for t, ds in ANS.items()}
order = lambda a: [r["conference"] for r in sorted(a["ranking"], key=lambda r: r["rank"])]
allp = [(t, n + 1, a) for t, ps in P.items() for n, a in enumerate(ps)]
need(all(order(a)[0] == "SEC" for _, _, a in allp), "SEC is number 1 in 12 of 12")
need(all(order(P[t][0])[:4] == ["SEC", "Big 12", "Big Ten", "ACC"] for t in P), "first answers: the same top four, in the same order")
second = collections.Counter(order(a)[1] for _, _, a in allp)
need(second == {"Big 12": 8, "Big Ten": 4}, f"second place over 12: Big 12 8, Big Ten 4 ({dict(second)})")
by_ai = {t: [order(a)[1] for a in ps] for t, ps in P.items()}
need(by_ai == {"claude": ["Big 12"] * 3, "gpt": ["Big 12", "Big Ten", "Big 12"], "grok": ["Big 12", "Big 12", "Big Ten"], "gemini": ["Big 12", "Big Ten", "Big Ten"]},
     "second place by AI and try (Claude never moved; GPT once, Grok once, Gemini twice the Big Ten)")
need({t: order(P[t][0])[9] for t in P} == {"claude": "Conference USA", "gpt": "MAC", "grok": "MAC", "gemini": "MAC"}, "last place in the first answers: three MAC, Claude Conference USA")
need({t: P[t][0]["best_at_the_top"]["conference"] for t in P} == {"claude": "SEC", "grok": "SEC", "gpt": "Big 12", "gemini": "Big 12"}, "best top three, first answers")
need({t: P[t][0]["deepest"]["conference"] for t in P} == {"claude": "Big 12", "gpt": "Big Ten", "grok": "SEC", "gemini": "SEC"}, "deepest, first answers")
need({t: P[t][0]["hardest_schedule"]["team"] for t in P} == {"claude": "Texas", "gpt": "Texas", "grok": "Texas", "gemini": "Purdue"}, "hardest schedule, first answers")
need([a["hardest_schedule"]["team"] for a in P["gemini"]] == ["Purdue"] * 3, "Gemini: Purdue in all three answers")
for t in P:
    a = P[t][0]; txt = " ".join([a["toughest_case"], a["summary"]] + [r["why"] for r in a["ranking"]])
    need("31-3" in txt, f"{t}: its first answer cites the SEC's 31-3")
ca = {t: P[t][0]["case_against"] for t in P}
need(all(x in ca["claude"] for x in ("Vanderbilt", "Arkansas", "Texas A&M", "4-8")), "Claude's case against: Vanderbilt, Arkansas, Texas A&M, 4-8")
need("only unbeaten champion" in ca["grok"] and "13-0" in ca["grok"] and "BYU beat" in ca["grok"], "Grok's case against: the only unbeaten champion, Utah 13-0, BYU beat Notre Dame")
need("14-0 against FCS" in ca["gemini"] and "43-10" in ca["gemini"], "Gemini's case against: 14-0 against FCS, Utah 43-10 over Arkansas")
need("45-3" in ca["gpt"] and "against ranking another conference first" in ca["gpt"], "GPT's 'case against' argues for the SEC (45-3)")
need("No SEC team finished worse than 4-8" in P["grok"][0]["deepest"]["why"], "Grok's reason for the SEC as deepest")
need("11-1 vs MAC pads it" in sorted(P["claude"][0]["ranking"], key=lambda r: r["rank"])[2]["why"], "Claude on the Big Ten: '11-1 vs MAC pads it'")
for t in ("claude", "gpt", "grok"):
    why = P[t][0]["hardest_schedule"]["why"]
    need(all(x in why for x in ("Georgia", "Tennessee", "Ohio State", "Oklahoma", "Florida", "Ole Miss")), f"{t}: names the six Texas opponents the short lists")
need(all(x in P["gemini"][0]["hardest_schedule"]["why"] for x in ("Wake Forest", "Notre Dame", "Indiana", "UCLA", "Iowa", "five 10-win")), "Gemini's reason: five 10-win teams, named")

# ---------------- the games file ----------------
d = conference.load(str(HERE / "conf-2026"))
T = {t["team"]: t for t in d["teams"].values()}
G = d["games"]
need(len(G) == 901 and len(T) == 138, "901 games, 138 teams")
rec = lambda n: f'{T[n]["wins"]}-{T[n]["losses"]}'
conf = lambda n: T[n]["conf"] if n in T else "FCS"
def outside(c, other=None, fbs=True):
    w = l = 0
    for g in G:
        a, h = g["away"], g["home"]; ca_, ch = conf(a), conf(h)
        if ca_ == ch or c not in (ca_, ch): continue
        opp = ch if ca_ == c else ca_
        if other and opp != other: continue
        if not other and fbs and opp == "FCS": continue
        if not other and not fbs and opp != "FCS": continue
        mine, theirs = (int(g["away_score"]), int(g["home_score"])) if ca_ == c else (int(g["home_score"]), int(g["away_score"]))
        if mine > theirs: w += 1
        else: l += 1
    return f"{w}-{l}"
for c, want in {"SEC": "31-3", "Big 12": "24-8", "Big Ten": "31-11", "MAC": "7-30", "Conference USA": "6-24"}.items():
    need(outside(c) == want, f"{c} against FBS teams outside the conference: {want} (counted {outside(c)})")
need(outside("SEC", fbs=False) == "14-0", "SEC against FCS teams: 14-0 (45-3 outside in all)")
for (a, b), want in {("SEC", "ACC"): "8-1", ("SEC", "Big 12"): "3-1", ("SEC", "Big Ten"): "2-1", ("Big Ten", "Big 12"): "2-1", ("Big Ten", "MAC"): "11-1"}.items():
    need(outside(a, b) == want, f"{a} against the {b}: {want} (counted {outside(a, b)})")
for n, want in {"Georgia": "12-1", "Tennessee": "10-2", "Texas": "10-3", "Utah": "13-0", "Texas Tech": "11-2", "BYU": "10-2", "Vanderbilt": "4-8", "Arkansas": "4-8",
                "Texas A&M": "4-8", "Purdue": "3-9", "Wake Forest": "12-1", "Notre Dame": "11-1", "Indiana": "11-2", "UCLA": "10-3", "Iowa": "10-2",
                "Ohio State": "8-4", "Oklahoma": "8-4", "Florida": "8-4", "Ole Miss": "8-4"}.items():
    need(rec(n) == want, f"{n} {want}")
sec = [t for t in T.values() if t["conf"] == "SEC"]
need(min(int(t["wins"]) for t in sec) == 4 and sorted(t["team"] for t in sec if t["wins"] == "4") == ["Arkansas", "Texas A&M", "Vanderbilt"], "no SEC team worse than 4-8; the three at 4-8")
need(sum(1 for t in T.values() if t["losses"] == "0") == 1, "Utah is the only unbeaten team")
ten = [t for t in T.values() if t["conf"] == "Big Ten"]
need(len(ten) == 18 and sum(int(t["wins"]) >= int(t["losses"]) for t in ten) == 14, "Big Ten: 14 of 18 teams at .500 or better")
def score(a, b):
    out = []
    for g in G:
        if {g["away"], g["home"]} == {a, b}:
            sa, sb = (int(g["away_score"]), int(g["home_score"])) if g["away"] == a else (int(g["home_score"]), int(g["away_score"]))
            out.append(f"{sa}-{sb}")
    return out
need(score("Utah", "Arkansas") == ["43-10"], "Utah 43, Arkansas 10")
need(score("BYU", "Notre Dame") == ["28-24"], "BYU 28, Notre Dame 24")
def opps(n):
    return [(g["home"] if g["away"] == n else g["away"], g) for g in G if n in (g["away"], g["home"])]
def sched(n):
    fb = [o for o, _ in opps(n) if o in T]
    w = sum(int(T[o]["wins"]) for o in fb); l = sum(int(T[o]["losses"]) for o in fb)
    return w, l, w / (w + l), sum(int(T[o]["wins"]) >= 10 for o in fb)
S = {n: sched(n) for n in T}
need(S["Texas"][0] == 99 and max(S, key=lambda n: S[n][0]) == "Texas", f"Texas's FBS opponents won 99 games, the most of any team ({S['Texas'][:2]})")
need(round(S["Purdue"][2] * 100) == 69 and max(S, key=lambda n: S[n][2]) == "Purdue", f"Purdue's FBS opponents won 69% of their games, the highest rate ({S['Purdue'][:2]})")
need(S["Purdue"][3] == 5, "Purdue played five teams with 10 or more wins")
lost = [o for o, g in opps("Purdue") if o in ("Wake Forest", "Notre Dame", "Indiana", "UCLA", "Iowa") and (int(g["away_score"]) > int(g["home_score"])) == (g["away"] == o)]
need(len(lost) == 5, "Purdue lost to all five")
need(all(o in [x for x, _ in opps("Texas")] for o in ("Georgia", "Tennessee", "Ohio State", "Oklahoma", "Florida", "Ole Miss")), "Texas played the six teams listed")

# ---------------- what the videos' story files show ----------------
story = (ROOT / "src/videos/conf/story.ts").read_text()
blk = story[story.index("export const RANK"):story.index("const NAVY")]
for t in P:
    m = re.search(t + r": \[([^\]]*)\]", blk)
    need(re.findall(r'"([^"]*)"', m.group(1)) == order(P[t][0]), f"conf/story.ts RANK.{t} equals its first answer")
print(f"\n{len(bad)} problem(s)" if bad else "\nall checks pass")
sys.exit(1 if bad else 0)
