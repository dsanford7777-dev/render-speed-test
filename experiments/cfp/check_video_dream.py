"""Checks every number, score and quote the dream matchup videos show (src/videos/dream, dreamlead, dreamwall)
against run dream-1's own files. usage: python3 experiments/cfp/check_video_dream.py   (exit 1 on any difference)"""
import json, re, sys, pathlib
ROOT = pathlib.Path(__file__).resolve().parents[2]
RUN = ROOT / "experiments/runs/dream-1"
bad = []
def need(ok, what):
    print(("ok   " if ok else "FAIL ") + what)
    if not ok: bad.append(what)
S = json.loads((RUN / "summary.json").read_text())
G = {n: json.loads((RUN / f"game-{n}.json").read_text()) for n in (1, 2, 3, 4)}
TEAMS = json.loads((RUN / "teams.json").read_text())
NAME = {"grok-4-7": "grok", "gpt-6-1-terra": "gpt", "gemini-4-hydrogen": "gemini", "claude-haiku-5-5": "claude"}
games_ts = (ROOT / "src/videos/dream/games.ts").read_text()
story = {v: (ROOT / f"src/videos/{v}/story.ts").read_text() for v in ("dream", "dreamlead", "dreamwall")}

# run health
need(S["completed"] and S["model_calls"] == 288 and not S["unusable_answers"], "run completed, 288 calls, no unusable answer")
need(all(S["games"][f"game-{n}"]["chart_coach_calls"] == 0 for n in G), "no chart-coach fallback in any game")
b = S["baseline_chart_coaches"]
need(b["games"] == 2000 and b["nfl_win_pct"] == 98.0, "no-AI baseline: 2,000 games, Browns 98%")

# the games table in games.ts
m = re.search(r"__GAMES__(.*?)__END_GAMES__", games_ts, re.S).group(1)
for n in G:
    c = S["coaches"][f"game-{n}"]; sc = G[n]["score"]
    row = re.search(rf"\b{n}:\s*\{{[^}}]*\}}", m).group(0)
    nums = [int(x) for x in re.findall(r"\b\d+\b", row)[1:]]
    want = f'"{NAME[c["college"]]}"', f'"{NAME[c["nfl"]]}"'
    need(want[0] in row and want[1] in row and row.index(want[0]) < row.index(want[1]) and nums[:2] == sc,
         f"game {n}: {NAME[c['college']]} (Alabama) {sc[0]}, {NAME[c['nfl']]} (Browns) {sc[1]}  [{row.strip()}]")
need(all(G[n]["winner_name"] == "2017 Cleveland Browns" for n in G), "Alabama 4 games, 0 wins")

# tallies (episode)
for n in G:
    c = S["coaches"][f"game-{n}"]; d = G[n]["score"][1] - G[n]["score"][0]
    need(f'["{NAME[c["nfl"]].upper()}", "WON BY {d}"' in story["dream"], f"tally: {NAME[c['nfl']]} coaching the Browns won by {d}")
    need(f'["{NAME[c["college"]].upper()}", "LOST BY {d}"' in story["dream"], f"tally: {NAME[c['college']]} coaching Alabama lost by {d}")

def drives(n, off): return [d for d in G[n]["drives"] if d["offense"] == off and d["calls"]]
# game 1
g1 = G[1]["drives"]
need(any(d["offense"] == 0 and "punt return" in d["result"] for d in g1), "game 1: Alabama punt-return TD")
two = [d for d in g1 if d["offense"] == 0 and d.get("try", {}).get("call") == "two"]
need(len(two) == 1 and two[0]["try"]["good"] and two[0]["score"] == [15, 31] and two[0]["clock"].startswith("Q4"), "game 1: Alabama went for 2 at 13-31 in Q4, good -> 15-31")
# game 2
go = [x for x in G[2]["decisions"] if x["kind"] == "fourth_down" and x["team"] == 0 and x["call"] in ("go", {"call": "go"})]
go = go or [x for x in G[2]["decisions"] if x["kind"] == "fourth_down" and x["team"] == 0 and "go" in json.dumps(x["call"])]
need(len(go) == 6, f"game 2: GPT (Alabama) went for it on 4th 6 times (found {len(go)})")
need(sum(d["result"] == "turnover on downs" for d in drives(2, 0)) == 2, "game 2: 2 Alabama turnovers on downs")
need(any(x["team"] == 0 and x["clock"] == "Q4 6:33" and "punting effectively concedes the game" in x["why"] for x in G[2]["decisions"]), "game 2: GPT quote at Q4 6:33")
# game 3
b3 = drives(3, 0)
need(sum(d["calls"]["defense"] == "run" for d in b3) == 13 and len(b3) == 15, f"game 3: Claude's defense guessed run on 13 of 15 Alabama drives ({sum(d['calls']['defense'] == 'run' for d in b3)}/{len(b3)})")
need(sum(d["calls"]["approach"] == "balanced" for d in b3) == 10, f"game 3: Gemini called balanced on 10 of 15 ({sum(d['calls']['approach'] == 'balanced' for d in b3)})")
steps = []
for d in G[3]["drives"]:
    if d["score"] != [0, 0] and (not steps or steps[-1][1] != d["score"]): steps.append((d.get("end_clock") or d["clock"], d["score"]))
need([s for _, s in steps[:4]] == [[7, 0], [7, 3], [7, 6], [7, 9]] and steps[0][0].startswith("Q1") and steps[2][0].startswith("Q2"),
     f"game 3: Alabama led 7-0 (Q1), then 7-3, 7-6 (Q2), until 7-9 ({steps[:4]})")
fg = [d for d in G[3]["drives"] if d["score"] == [7, 9]][0]
need(fg["end_clock"] == "Q2 1:21" and fg["result"] == "field goal", "game 3: Browns FG put them ahead 9-7 with 1:21 left in Q2")
half = [d["score"] for d in G[3]["drives"] if d["clock"].startswith(("Q1", "Q2"))][-1]
need(half == [7, 9] and [G[3]["score"][0] - half[0], G[3]["score"][1] - half[1]] == [3, 28], f"game 3: 2nd half Browns 28, Alabama 3 (half {half})")
need(any(x["team"] == 0 and x["clock"] == "Q1 12:58" and x["why"].startswith("As a massive underdog, running with a slow tempo minimizes our fit penalty and burns clock to shorten the game") for x in G[3]["decisions"]), "game 3: Gemini quote at Q1 12:58")
need(any(x["team"] == 1 and x["kind"] == "defense" and x["clock"] == "Q1 12:58" and x["why"].startswith("Alabama's offense and staff both run about 65% of the time") for x in G[3]["decisions"]), "game 3: Claude defense quote at Q1 12:58")
# game 4
b4 = drives(4, 0)
need(len(b4) == 14 and sum(d["calls"]["approach"] == "run" for d in b4) == 10, f"game 4: Claude called run on 10 of 14 drives ({sum(d['calls']['approach'] == 'run' for d in b4)}/{len(b4)})")
need(sum(d["calls"]["defense"] == d["calls"]["approach"] for d in b4) == 10, f"game 4: Grok's defense guessed right on 10 of 14 ({sum(d['calls']['defense'] == d['calls']['approach'] for d in b4)})")
need(any(x["team"] == 0 and x["clock"] == "Q3 14:48" and x["why"].startswith("Run has the smallest fit penalty (0.9 versus 1.6 balanced and 4.1 pass)") for x in G[4]["decisions"]), "game 4: Claude quote at Q3 14:48")
# 65%
c = TEAMS["college"]
need(round(c["offense"]["run_share"] * 100) == 65 and round(c["staff"]["run_share"] * 100) == 65, f"Alabama offense and staff run share {c['offense']['run_share']}, {c['staff']['run_share']} -> 65%")
print(f"\n{len(bad)} problem(s)")
sys.exit(1 if bad else 0)
