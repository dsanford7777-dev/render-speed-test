"""Checks that the fields, scores and counts shown in the 24-team video (src/videos/cfpbig/story.ts) equal the run's own
answer files (experiments/runs/cfp-24team-1) and the season file.
usage: python3 experiments/cfp/check_video24.py   (exit 1 on any difference)"""
import json, re, sys, pathlib, csv
ROOT = pathlib.Path(__file__).resolve().parents[2]
RUN = ROOT / "experiments/runs/cfp-24team-1"
MODELS = {"claude": "claude-haiku-5-5", "gpt": "gpt-6-1-terra", "grok": "grok-4-7", "gemini": "gemini-4-hydrogen"}
story = (ROOT / "src/videos/cfpbig/story.ts").read_text()
pack = (ROOT / "experiments/cfp/season-2026/data-pack.md").read_text()
bad = []
def need(ok, what):
    print(("ok   " if ok else "FAIL ") + what)
    if not ok: bad.append(what)
def ans(model, n):
    d = json.loads((RUN / model / f"try-{n}.json").read_text())
    if not d["valid"]: return None
    p = d["parsed"]
    field = [r["team"] for r in sorted(p["field"], key=lambda r: r["seed"])]
    return {"field": field, "seed": {t: i + 1 for i, t in enumerate(field)}, "games": {g["game"]: g for g in p["games"]}, "champion": p["champion"], "p": p}
def ts_list(name, text):
    m = re.search(name + r"[^\[]*\[([^\]]*)\]", text)
    return re.findall(r'"([^"]*)"', m.group(1))
FIELD_BLOCK = story[story.index("export const FIELD"):story.index("export const TOP23")]
T = {t: ans(m, 1) for t, m in MODELS.items()}
need(all(T.values()), "all four first tries are valid (so each AI's first try is the one shown)")
for t, m in MODELS.items():
    need(ts_list(t + r": ", FIELD_BLOCK) == T[t]["field"], f"{t}: story.ts FIELD equals {m}/try-1.json")
# the committee's ranking, from the season file
rank = {}
for name, r in re.findall(r"^([A-Z][A-Za-z&.' ]+): \d+-\d+,.*committee No\. (\d+)", pack, re.M): rank[int(r)] = name
top = [rank[i] for i in range(1, 26)]
need(ts_list("TOP23 = ", story) == top[:23], "story.ts TOP23 equals the committee's No. 1 to No. 23")
need(all(set(top[:23]) <= set(T[t]["field"]) for t in T), "all four fields hold the committee's top 23")
last = {t: [x for x in T[t]["field"] if x not in top[:23]] for t in T}
need(last == {"claude": ["Boise State"], "gpt": ["Boise State"], "gemini": ["Boise State"], "grok": ["Kentucky"]}, f"the 24th team: {last}")
need([T[t]["seed"]["Alabama"] for t in T] == [13] * 4, "Alabama is seed 13 in all four")
need([T[t]["seed"].get("Boise State") for t in ("claude", "gpt", "gemini")] == [23, 21, 24], "Boise State's seed: Claude 23, GPT 21, Gemini 24")
need(T["grok"]["field"] == top[:24], "Grok's field is the committee's top 24 in the committee's order")
need("Boise State" in T["grok"]["p"]["rules_note"] and "highest-ranked Group of Six team (Boise State)" in T["grok"]["p"]["rules_note"], "Grok's rules_note says Boise State is in")
def upsets(a): return [(g["game"], g["winner"], g["loser"], g["score"]) for g in a["p"]["games"] if a["seed"][g["winner"]] > a["seed"][g["loser"]]]
need(upsets(T["grok"]) == [], "Grok: the higher seed won all 23 games")
need(upsets(T["claude"]) == [("R1-14v19", "Ohio State", "Oklahoma", "28-24")] and T["claude"]["seed"]["Ohio State"] == 19 and T["claude"]["seed"]["Oklahoma"] == 14, "Claude: one upset, 19 Ohio State over 14 Oklahoma 28-24")
def g(t, game): x = T[t]["games"][game]; return (x["winner"], x["loser"], x["score"])
need(g("grok", "FINAL") == ("Georgia", "Utah", "27-24"), "Grok final: Georgia 27, Utah 24")
need(g("claude", "FINAL") == ("Georgia", "Utah", "30-24"), "Claude final: Georgia 30, Utah 24")
need(g("gpt", "SF-B") == ("Notre Dame", "Utah", "31-28"), "GPT semifinal: Notre Dame 31, Utah 28")
need("stronger scoring margin and Miami victory" in T["gpt"]["games"]["SF-B"]["why"], "GPT's reason names the scoring margin and the Miami win")
need(g("gpt", "FINAL") == ("Georgia", "Notre Dame", "31-24"), "GPT final: Georgia 31, Notre Dame 24")
need(g("gemini", "R2-4") == ("Alabama", "Wake Forest", "31-27") and T["gemini"]["seed"]["Wake Forest"] == 4, "Gemini round 2: 13 Alabama 31, 4 Wake Forest 27")
need(g("gemini", "QF-4v5") == ("Texas", "Alabama", "27-20"), "Gemini quarterfinal: Texas 27, Alabama 20")
need(g("gemini", "SF-B") == ("Notre Dame", "Utah", "27-24"), "Gemini semifinal: Notre Dame 27, Utah 24")
need(g("gemini", "FINAL") == ("Georgia", "Notre Dame", "34-24"), "Gemini final: Georgia 34, Notre Dame 24")
gm = [ans("gemini-4-hydrogen", n) for n in (1, 2, 3)]
need([(x["games"]["R2-4"]["winner"], x["games"]["R2-4"]["loser"], x["games"]["R2-4"]["score"]) for x in gm] == [("Alabama", "Wake Forest", "31-27"), ("Alabama", "Wake Forest", "31-27"), ("Alabama", "Wake Forest", "31-28")], "Gemini picked Alabama over Wake Forest in all 3 tries (31-27, 31-27, 31-28)")
# every try
allv = [(m, n, ans(m, n)) for m in MODELS.values() for n in (1, 2, 3)]
valid = [a for _, _, a in allv if a]
need(len(allv) == 12 and len(valid) == 11 and [(m, n) for m, n, a in allv if not a] == [("grok-4-7", 3)], "12 answers, 11 valid; the one not valid is Grok try 3")
prob = json.loads((RUN / "grok-4-7/try-3.json").read_text())["problems"]
need(any("should be" in x for x in prob), "Grok try 3: its games do not match its own field")
need(all(a["champion"] == "Georgia" for a in valid), "Georgia is champion in all 11")
lost = [next(k for k, x in a["games"].items() if x["loser"] == "Utah") for a in valid]
need(lost.count("FINAL") == 5 and sum(k.startswith("SF") for k in lost) == 6, "Utah lost the final 5 times and a semifinal 6 times")
need(all(a["games"][k]["winner"] == ("Georgia" if k == "FINAL" else "Notre Dame") for a, k in zip(valid, lost)), "those finals were lost to Georgia, those semifinals to Notre Dame")
semis = [a["seed"][x] for a in valid for k in ("SF-A", "SF-B") for x in (a["games"][k]["winner"], a["games"][k]["loser"])]
need(len(semis) == 44 and max(semis) <= 5, "all 44 semifinal places went to seeds 1 to 5")
def gaps(a): return [(a["seed"][x["winner"]] - a["seed"][x["loser"]], x["winner"], x["loser"]) for x in a["p"]["games"]]
shown = sorted((d, t, w, l) for t in T for d, w, l in gaps(T[t]) if d > 0)
need(shown[-1] == (9, "gemini", "Alabama", "Wake Forest") and shown[-2][0] < 9, "the biggest upset by seeds in the four brackets shown: Gemini's 13 Alabama over 4 Wake Forest")
need(max(d for a in valid for d, _, _ in gaps(a)) == 9, "no upset in any of the 11 has a bigger seed gap (Grok try 2 has one equal: 21 Washington over 12 UCLA)")
need(all("Alabama" in a["field"] for a in valid), "Alabama is in all 11 fields")
# the first video's count the narration repeats
R1 = ROOT / "experiments/runs/cfp-bracket-1"
n12 = 0
for m in MODELS.values():
    for n in (1, 2, 3):
        d = json.loads((R1 / m / f"try-{n}.json").read_text())
        rows = [r["team"] for r in d["parsed"]["bracket"]] if d["valid"] else [b for _, b in re.findall(r'"seed":\s*(\d+),\s*"team":\s*"([^"]+)"', d["reply"])]
        assert len(rows) == 12, (m, n, len(rows))
        n12 += "Alabama" in rows
need(n12 == 0, "12-team run: Alabama in 0 of 12 answers")
# the real-season numbers on the boards
teams = {r["team"]: r for r in csv.DictReader(open(ROOT / "experiments/cfp/season-2026/teams.csv"))}
need([t for t, r in teams.items() if r["losses"] == "0"] == ["Utah"] and teams["Utah"]["wins"] == "13", "Utah, 13-0, is the only unbeaten team")
need("Notre Dame: 11-1, points 471-158" in pack and "Utah: 13-0, conference 9-0, points 503-264" in pack, "points: Notre Dame 471-158, Utah 503-264")
need(re.search(r"Nov 7\s+W 31-24\s+home\s+Miami", pack) is not None, "Nov 7: Notre Dame 31, Miami 24")
need("ACC Championship: Wake Forest 34, Miami 31" in pack and "Big 12 Championship: Utah 34, Texas Tech 33" in pack and "Pac-12 Championship: Boise State 28, San Diego State 17" in pack, "Wake Forest is ACC champion, Utah Big 12 champion, Boise State Pac-12 champion")
summ = json.loads((RUN / "summary.json").read_text())
need(summ["prompt_characters"] == 87703 and summ["tries_per_model"] == 3, "one prompt for every try (summary.json)")
sys.exit(1 if bad else 0)
