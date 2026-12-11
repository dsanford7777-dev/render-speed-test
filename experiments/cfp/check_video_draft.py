"""Check the football draft videos (Draft, DraftGrok, DraftPunt) against run draft-2 and the pool.

usage: python3 experiments/cfp/check_video_draft.py

Every number, order and quoted reason the three scripts use (src/videos/draft|draftgrok|draftpunt/timeline.ts, sources in
src/videos/draft/claims.md) is recomputed here from experiments/runs/draft-2 and experiments/football/data/pool.json, and
each fact is tied to the caption line that states it: if a script line changes, its check fails until both agree.
"""
import json
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
RUN = os.path.join(ROOT, "experiments", "runs", "draft-2")
J = lambda *p: json.load(open(os.path.join(*p)))
NAME = {"grok-4-7": "Grok", "gemini-4-hydrogen": "Gemini", "claude-haiku-5-5": "Claude", "gpt-6-1-terra": "GPT"}
n_ok = 0
bad = []


def ok(cond, what):
    global n_ok
    if cond:
        n_ok += 1
    else:
        bad.append(what)


def shows(folder):
    src = open(os.path.join(ROOT, "src", "videos", folder, "timeline.ts")).read()
    return [json.loads(b) for _, b in re.findall(r'\{ say: ("(?:[^"\\]|\\.)*"), show: ("(?:[^"\\]|\\.)*") \}', src)]


def says(folder):
    src = open(os.path.join(ROOT, "src", "videos", folder, "timeline.ts")).read()
    return [json.loads(a) for a, _ in re.findall(r'\{ say: ("(?:[^"\\]|\\.)*"), show: ("(?:[^"\\]|\\.)*") \}', src)]


def line(lines, k, *parts):
    """caption line k holds every part"""
    for p in parts:
        ok(k < len(lines) and p in lines[k], f"line {k} should say: {p!r}")


pool = J(ROOT, "experiments", "football", "data", "pool.json")["teams"]
summary, draft = J(RUN, "summary.json"), J(RUN, "draft.json")
s1, s2, fin = J(RUN, "semifinal-1.json"), J(RUN, "semifinal-2.json"), J(RUN, "final.json")
picks = draft["picks"]
who = lambda p: NAME[p["model"]]
rank = lambda unit: sorted(pool, key=lambda t: -t["units"][unit]["rating"])
EP, GR, PU = shows("draft"), shows("draftgrok"), shows("draftpunt")

# ---- the run is the clean one ----
ok(summary["completed"] is True and not summary.get("unusable_answers") and not summary.get("auto_picks"), "draft-2 completed with no unusable answer and no auto pick")
ok(all(not p["auto"] for p in picks) and len(picks) == 16, "16 picks, none auto-assigned")
for g in (s1, s2, fin):
    ok(all(not d.get("fallback") for d in g["decisions"]), f"{g['game']}: no chart-coach decision")
d1 = J(ROOT, "experiments", "runs", "draft-1", "summary.json")
ok(summary["engine_sha256"] == d1["engine_sha256"] and summary["prompt_sha256"] == d1["prompt_sha256"] and summary["seed"] == d1["seed"], "same rules: draft-2 has draft-1's engine, prompts and seed")
readme = open(os.path.join(ROOT, "experiments", "cfp", "README-draft.md")).read()
ok("draft-1 is not used" in readme and "MAX_TOKENS" in readme, "README-draft.md records why draft-1 is not used")
line(EP, 2, "We ran this twice", "a limit we set cut off Claude's answers", "Same rules")

# ---- the pool ----
seasons = sorted({t["season"] for t in pool})
ok(len(pool) == 44 and seasons[0] == 2004 and seasons[-1] == 2025 and len(seasons) == 22, "44 teams, seasons 2004-2025 = 22 title games")
ok(all(set(t["units"]) == {"offense", "defense", "special", "staff"} for t in pool), "four units a team")
line(EP, 0, "4 AIs", "22 years", "last first-round pick won it all")
line(EP, 1, "since 2004", "44 teams", "offense, defense, special teams and coaching staff")
line(GR, 0, "22 years")

# ---- the draft ----
ok([who(p) for p in picks[:4]] == ["Grok", "Gemini", "Claude", "GPT"], "round 1 order: Grok, Gemini, Claude, GPT")
ok([(p["unit"], p["team"]) for p in picks[:4]] == [("offense", t["key"]) for t in rank("offense")[:4]], "the four top-rated offenses went 1-2-3-4 in rating order")
ok([p["team"] for p in picks[:4]] == ["2008 Oklahoma", "2005 Texas", "2005 USC", "2013 Florida State"], "which offenses")
line(EP, 3, "4 top-rated offenses went first", "Grok took 2008 Oklahoma", "Gemini, 2005 Texas", "Claude, 2005 USC", "GPT, 2013 Florida State")
ok(rank("offense")[4]["key"] == "2019 LSU" and all(p["team"] != "2019 LSU" for p in picks), "2019 LSU (5th offense) was not drafted, any unit")
line(EP, 3, "Nobody took 2019 LSU")
ok(who(picks[4]) == "GPT" and (picks[4]["unit"], picks[4]["team"]) == ("defense", "2011 Alabama") and rank("defense")[0]["key"] == "2011 Alabama", "pick 5: GPT, 2011 Alabama defense, the pool's best")
line(EP, 3, "Then GPT took the best defense in the pool: 2011 Alabama")
champ_model = NAME[fin["models"][fin["winner"]]]
ok(champ_model == "GPT" and who(picks[3]) == "GPT" and picks[3]["round"] == 1 and summary["champion"] == "Team 4" and summary["champion_model"] == "gpt-6-1-terra", "the champion is GPT, who had the last pick of round 1")
ok([who(p) for p in picks[4:8]] == ["GPT", "Claude", "Gemini", "Grok"] and [p["unit"] for p in picks[4:7]] == ["defense"] * 3, "picks 5-7 are defenses by GPT, Claude, Gemini: Grok is the only team without one at pick 8")
ok(who(picks[7]) == "Grok" and (picks[7]["unit"], picks[7]["team"]) == ("staff", "2020 Alabama") and rank("staff")[0]["key"] == "2020 Alabama", "pick 8: Grok, 2020 Alabama staff, top-rated")
ok(next(t for t in pool if t["key"] == "2020 Alabama")["head_coach"] == "Nick Saban", "2020 Alabama's coach is Nick Saban")
ok(who(picks[8]) == "Grok" and (picks[8]["unit"], picks[8]["team"]) == ("special", "2016 Alabama") and rank("special")[0]["key"] == "2016 Alabama", "pick 9: Grok, 2016 Alabama special teams, top-rated")
ok("an elite defense will still be there at pick 16" in picks[8]["why"], "Grok's reason at pick 9")
ok(who(picks[15]) == "Grok" and (picks[15]["unit"], picks[15]["team"]) == ("defense", "2013 Florida State"), "pick 16 (the last): Grok, 2013 Florida State defense")
left = [t for t in rank("defense") if t["key"] not in {p["team"] for p in picks[:15] if p["unit"] == "defense"}]
ok(left[0]["units"]["defense"]["rating"] == left[1]["units"]["defense"]["rating"] == 17.4 and "2013 Florida State" in (left[0]["key"], left[1]["key"]), "2013 Florida State was tied for the best defense left")
ok(rank("offense")[0]["key"] == "2008 Oklahoma", "2008 Oklahoma is the top-rated offense")
line(EP, 4, "only team without a defense", "Nick Saban's 2020 staff", "then special teams", "\"will still be there at pick 16.\"", "2013 Florida State, the last pick of the draft")
line(GR, 0, "top-rated offense, the top-rated coaching staff and the top-rated special teams", "It lost its first game")
line(GR, 1, "Grok picked first and took 2008 Oklahoma's offense")
line(GR, 2, "the other 3 had defenses", "passed on one twice", "\"will still be there at pick 16.\"", "Nick Saban's 2020 Alabama staff", "2016 Alabama's special teams")
line(GR, 3, "2013 Florida State's defense, tied for the best one left", "last pick of the draft")

# ---- semifinal 1 ----
m = [NAME[x] for x in s1["models"]]
ok(m == ["Grok", "GPT"] and s1["score"] == [24, 34], "semifinal 1: Grok 24, GPT 34")
sc = [d["score"] for d in s1["drives"]]
ok([14, 0] in sc and [21, 7] in sc and [21, 21] in sc, "Grok led 14-0 and 21-7; tied 21-21")
goes = [x for d in s1["drives"] if m[d["offense"]] == "GPT" for x in d["series"] if x["type"] == "fourth down" and x["call"] == "go"]
ok(len(goes) == 3 and all(x["good"] for x in goes), "GPT went for it on fourth down 3 times, 3 good")
i21_7, i21_21 = sc.index([21, 7]), sc.index([21, 21])
between = [x for d in s1["drives"][i21_7 + 1:i21_21 + 1] if m[d["offense"]] == "GPT" for x in d["series"] if x["type"] == "fourth down" and x["call"] == "go"]
ok(len(between) == 3, "all three came between 21-7 and 21-21")
ok(sum(1 for d in s1["drives"] if m[d["offense"]] == "Grok" and d["result"] == "turnover") == 3, "Grok turned the ball over 3 times")
line(EP, 5, "Grok led GPT 14 to 0, then 21 to 7", "4th down 3 times and made all 3", "Tied at 21", "GPT won, 34 to 24")
line(GR, 4, "against GPT", "14 to 0, then 21 to 7", "3 times and made all 3", "Grok turned the ball over 3 times")
line(GR, 5, "GPT won, 34 to 24", "went on to take the title")

# ---- semifinal 2 ----
m = [NAME[x] for x in s2["models"]]
ok(m == ["Gemini", "Claude"] and s2["score"] == [31, 14], "semifinal 2: Gemini 31, Claude 14")
dA, dB = s2["drives"][0], s2["drives"][1]
x = dA["series"][-1]
ok(m[dA["offense"]] == "Claude" and x["type"] == "fourth down" and x["from"] == 1 and x["to_go"] == 1 and x["call"] == "go" and x["good"] is False, "Claude's first drive: fourth and goal at the 1, went, stopped")
why = next(q["why"] for q in s2["decisions"] if q["kind"] == "fourth_down" and NAME[s2["models"][q["team"]]] == "Claude")
ok("the expected value favors going" in why, "Claude's reason")
ok(m[dB["offense"]] == "Gemini" and dB["start"] == 99 and dB["result"] == "touchdown", "Gemini's next drive: 99 yards, touchdown")
t2 = draft["teams"][1]
ok(draft["order"]["Team 2"] == "gemini-4-hydrogen" and t2["offense"]["label"] == "2005 Texas offense" and t2["defense"]["label"] == "2021 Georgia defense", "Gemini's offense is 2005 Texas, its defense 2021 Georgia")
line(EP, 6, "Claude's first drive reached Gemini's 1-yard line", "4th and goal", "\"the expected value favors going.\"", "Stopped", "Texas offense then went 99 yards for a touchdown", "won 31 to 14")

# ---- the final ----
m = [NAME[x] for x in fin["models"]]
ok(m == ["GPT", "Gemini"] and fin["score"] == [21, 13], "final: GPT 21, Gemini 13")
t4 = draft["teams"][3]
ok(draft["order"]["Team 4"] == "gpt-6-1-terra" and [t4[u]["label"] for u in ("offense", "defense", "special")] == ["2013 Florida State offense", "2011 Alabama defense", "2008 Florida special teams"] and t4["staff"]["label"].startswith("2013 Florida State staff"), "GPT's four units")
D = {d["n"]: d for d in fin["drives"]}
p = D[17]["series"][-1]
q = next(z for z in fin["decisions"] if z["kind"] == "fourth_down" and z["clock"] == "Q4 10:12")
ok(m[D[17]["offense"]] == "Gemini" and D[17]["score"] == [14, 13] and p["type"] == "fourth down" and p["to_go"] == 6 and p["from"] == 48 and p["call"] == "punt", "Q4 10:12, GPT 14-13: Gemini punts on fourth and 6 at GPT's 48")
ok("pins them deep around their own 10-yard line" in q["why"], "Gemini's reason for the punt")
ok(m[D[18]["offense"]] == "GPT" and D[18]["start"] == 96 and D[18]["series"][0]["type"] == "long touchdown" and D[18]["series"][0]["yards"] == 96 and D[18]["score"] == [21, 13], "GPT starts at its own 4: a 96-yard touchdown, 21-13")
ok(D[18]["clock"] == "Q4 10:04" and D[18]["end_clock"] == "Q4 9:07", "that drive: 10:04 to 9:07 = 57 seconds")
x = D[19]["series"][-1]
q = next(z for z in fin["decisions"] if z["kind"] == "fourth_down" and z["clock"] == "Q4 8:06")
ok(m[D[19]["offense"]] == "Gemini" and x["to_go"] == 1 and x["from"] == 66 and x["call"] == "go" and x["good"] is False and "roughly an 80% chance" in q["why"], "fourth and 1 at its own 34: went, stopped; 'roughly an 80% chance'")
x = D[21]["series"][-1]
q = next(z for z in fin["decisions"] if z["kind"] == "fourth_down" and z["clock"] == "Q4 3:47")
ok(m[D[21]["offense"]] == "Gemini" and x["to_go"] == 7 and x["from"] == 15 and x["call"] == "go" and x["good"] is False and "a field goal still leaves us needing a touchdown" in q["why"], "3:47 left, fourth and 7 at the 15: went, stopped; reason")
ok(max(D) == 22 and m[D[22]["offense"]] == "GPT" and D[22]["result"] == "end of game" and all(m[d["offense"]] == "GPT" for d in fin["drives"] if d["n"] > 21), "GPT held the ball from 3:39 to the end; drive 21 was Gemini's last")
line(EP, 7, "GPT against Gemini", "10 minutes left, GPT up 14 to 13", "4th and 6 near midfield and punted", "own 4-yard line", "96-yard touchdown")
line(EP, 8, "Down 8, under 4 minutes left, Gemini reached the 15", "4th and 7", "\"still leaves us needing a touchdown.\"", "2005 Texas offense went for it against the 2011 Alabama defense", "Stopped", "21 to 13")
line(EP, 9, "Your champion: GPT", "Florida State's 2013 offense and staff", "Alabama's 2011 defense", "Florida's 2008 special teams")
line(PU, 0, "In the final, Gemini called a punt", "96 yards")
line(PU, 1, "GPT had 2013 Florida State's offense and 2011 Alabama's defense", "Gemini had 2005 Texas's offense and 2021 Georgia's defense")
line(PU, 2, "10 minutes left", "GPT led 14 to 13", "4th and 6 at GPT's 48", "around their own 10-yard line")
line(PU, 3, "GPT started at its own 4", "Florida State's offense scored a 96-yard touchdown", "57 seconds")
line(PU, 4, "down 8", "4th and 1 from its own 34", "\"roughly an 80% chance.\"", "Stopped")
line(PU, 5, "one more drive, to GPT's 15", "4th and 7, under 4 minutes left", "Alabama's defense stopped it", "21 to 13")

# ---- what the screen shows: the boards, the labels and the score boards of the three story.ts files ----
# Every string a board page, a tally, a label (pill or stamp) or a score board's note shows has to be a key of SCREEN,
# whose value is that fact recomputed from the run's files or the pool (True = plain words that state no fact).
# A new or changed on-screen string fails here until it is added with its check.
T = {t["key"]: t for t in pool}
rate = lambda key, unit: f'{T[key]["units"][unit]["rating"]:+.1f}'
pk = lambda n: picks[n - 1]
is_pick = lambda n, ai, unit, team: who(pk(n)) == ai and pk(n)["unit"] == unit and pk(n)["team"] == team
m1, mf = [NAME[x] for x in s1["models"]], [NAME[x] for x in fin["models"]]
D1 = {d["n"]: d for d in s1["drives"]}
gem_units = {u: t2[u]["label"] for u in ("offense", "defense")}
gpt_units = {u: t4[u]["label"] for u in ("offense", "defense", "special", "staff")}
d17, d18, d19, d21 = D[17], D[18], D[19], D[21]
defs_5_7 = [(who(pk(n)), pk(n)["unit"], pk(n)["team"]) for n in (5, 6, 7)]
grok_first_defense = min(p["pick"] for p in picks if who(p) == "Grok" and p["unit"] == "defense")
gpt_goes_s1 = len(goes) == 3 and all(x["good"] for x in goes)
grok_to = sum(1 for d in s1["drives"] if m1[d["offense"]] == "Grok" and d["result"] == "turnover")
claude_cut = d1.get("unusable_answers", {})
SCREEN = {
    # plain words (no fact of their own; the caption line they sit under is checked above)
    **{k: True for k in ("THE AI DRAFT", "THE POOL", "EVERY TEAM", "EVERY AI DRAFTS", "OFFENSE", "DEFENSE", "SPECIAL TEAMS", "COACHING STAFF", "SPECIAL", "STAFF",
                         "AN OFFENSE", "from one school", "A DEFENSE", "from another", "EVERY DRIVE", "simulated", "THE AIS CALL IT", "ROUND 1", "DEFENSES", "DEFENSES LEFT",
                         "GROK", "GEMINI", "CLAUDE", "GPT", "THE DRAFT", "SEMIFINAL 1", "SEMIFINAL 2", "SEMIFINAL", "THE FINAL", "FINAL", "GROK v GPT", "GEMINI v CLAUDE", "GPT v GEMINI",
                         "GPT'S TEAM", "GROK'S TEAM", "THE PUNT", "again", "offense", "defense")},
    "4 AIS": len(summary["teams_models"]) == 4, "44 TEAMS": len(pool) == 44, "1 TITLE": summary["champion"] == "Team 4",
    "TITLE GAMES": all(sum(1 for t in pool if t["season"] == y) == 2 for y in seasons), "2004 TO 2025": (seasons[0], seasons[-1]) == (2004, 2025), "BOTH TEAMS": len(pool) == 2 * len(seasons),
    "2011 ALABAMA": "2011 Alabama" in T, "OFFENSE +6.6": rate("2011 Alabama", "offense") == "+6.6", "DEFENSE +20.1": rate("2011 Alabama", "defense") == "+20.1",
    "SPECIAL -0.8": rate("2011 Alabama", "special") == "-0.8", "STAFF +6.4": rate("2011 Alabama", "staff") == "+6.4", "defense +20.1": rate("2011 Alabama", "defense") == "+20.1",
    "run or pass, tempo, 4th downs": {q["kind"] for q in fin["decisions"]} >= {"drive", "fourth_down"} and {"approach", "tempo"} <= set(fin["decisions"][0]["call"]),
    "WE RAN IT TWICE": os.path.isdir(os.path.join(ROOT, "experiments", "runs", "draft-1")), "one note": True,
    "THE FIRST RUN": True, "OUR LIMIT": "MAX_TOKENS" in readme, "CUT CLAUDE": "draft-1 is not used" in readme, "OFF": True,
    "THE RERUN": True, "LIMIT FIXED": not summary.get("unusable_answers"), "SAME RULES": summary["engine_sha256"] == d1["engine_sha256"] and summary["prompt_sha256"] == d1["prompt_sha256"], "SAME SEED": summary["seed"] == d1["seed"],
    "2008 OKLAHOMA": is_pick(1, "Grok", "offense", "2008 Oklahoma"), "2005 TEXAS": is_pick(2, "Gemini", "offense", "2005 Texas"), "2005 USC": is_pick(3, "Claude", "offense", "2005 USC"),
    "2013 FLORIDA ST": is_pick(4, "GPT", "offense", "2013 Florida State") and is_pick(16, "Grok", "defense", "2013 Florida State") and gpt_units["staff"].startswith("2013 Florida State staff"),
    "NOT DRAFTED": all(p["team"] != "2019 LSU" for p in picks), "2019 LSU": "2019 LSU" in T, "OFFENSE +19.5": rate("2019 LSU", "offense") == "+19.5", "5TH BEST": rank("offense")[4]["key"] == "2019 LSU",
    "PICK 5: GPT": is_pick(5, "GPT", "defense", "2011 Alabama"), "the best defense": rank("defense")[0]["key"] == "2011 Alabama",
    "2012 ALABAMA": ("Claude", "defense", "2012 Alabama") in defs_5_7, "2021 GEORGIA": ("Gemini", "defense", "2021 Georgia") in defs_5_7 and gem_units["defense"] == "2021 Georgia defense",
    "NONE YET": grok_first_defense == 16, "GROK WAITED": grok_first_defense == 16, "no defense yet": grok_first_defense == 16, "NO DEFENSE": grok_first_defense == 16,
    "Grok, at pick 8": who(pk(8)) == "Grok" and [u for _, u, _ in defs_5_7] == ["defense"] * 3,
    "2020 ALABAMA STAFF": is_pick(8, "Grok", "staff", "2020 Alabama"), "pick 8": is_pick(8, "Grok", "staff", "2020 Alabama"),
    "2016 ALABAMA": is_pick(9, "Grok", "special", "2016 Alabama"), "special teams, pick 9": is_pick(9, "Grok", "special", "2016 Alabama"),
    "GROK, PICK 9": who(pk(9)) == "Grok", '"AN ELITE': "an elite defense will still be there at pick 16" in pk(9)["why"], "DEFENSE WILL": True, "STILL BE THERE": True, 'AT PICK 16"': True,
    "PASSED TWICE": [(who(pk(n)), pk(n)["unit"] != "defense") for n in (8, 9)] == [("Grok", True), ("Grok", True)] and grok_first_defense == 16,
    "2013 FLORIDA STATE": is_pick(16, "Grok", "defense", "2013 Florida State") and gpt_units["offense"] == "2013 Florida State offense", "defense +17.4": rate("2013 Florida State", "defense") == "+17.4",
    "+17.4": [t["units"]["defense"]["rating"] for t in left[:2]] == [17.4, 17.4] and left[2]["units"]["defense"]["rating"] < 17.4, "2023 MICHIGAN": {t["key"] for t in left[:2]} == {"2013 Florida State", "2023 Michigan"},
    "PICK 16": pk(16)["pick"] == 16 and who(pk(16)) == "Grok" and len(picks) == 16,
    "1ST OF 44": [rank(u)[0]["key"] for u in ("offense", "staff", "special")] == ["2008 Oklahoma", "2020 Alabama", "2016 Alabama"] and all(who(p) == "Grok" for p in (pk(1), pk(8), pk(9))),
    "the top-rated offense": rank("offense")[0]["key"] == "2008 Oklahoma" and is_pick(1, "Grok", "offense", "2008 Oklahoma"), "PICK 1": who(pk(1)) == "Grok", "Grok": True,
    "offense +24.0, pick 1": rate("2008 Oklahoma", "offense") == "+24.0" and is_pick(1, "Grok", "offense", "2008 Oklahoma"),
    "WON IT ALL": champ_model == "GPT" and who(pk(4)) == "GPT",
    # semifinal 1
    "4TH DOWN": gpt_goes_s1, "GPT went for it": gpt_goes_s1, "3 FOR 3": gpt_goes_s1, "3 TURNOVERS": grok_to == 3,
    "went on to win the title": champ_model == "GPT",
    # semifinal 2
    "4TH AND GOAL": dA["series"][-1]["type"] == "fourth down" and dA["series"][-1]["to_go"] == dA["series"][-1]["from"], "at the 1": dA["series"][-1]["from"] == 1,
    "CLAUDE WENT FOR IT": dA["series"][-1]["call"] == "go" and m[0] == "GPT" and NAME[s2["models"][dA["offense"]]] == "Claude",
    "STOPPED": dA["series"][-1]["good"] is False and d19["series"][-1]["good"] is False and d21["series"][-1]["good"] is False,
    "99 YARDS": dB["start"] == 99 and dB["result"] == "touchdown",
    "CLAUDE, 4TH DOWN": True, '"THE EXPECTED': "the expected value favors going" in why, "VALUE FAVORS": True, 'GOING"': True,
    # the final
    "4TH AND 6": d17["series"][-1]["to_go"] == 6 and d17["series"][-1]["call"] == "punt", "at GPT's 48": d17["series"][-1]["from"] == 48 and mf[d17["offense"]] == "Gemini",
    "GEMINI PUNTED": d17["result"] == "punt" and mf[d17["offense"]] == "Gemini", "down 1, 10:12 left": d17["score"] == [14, 13] and any(z["clock"] == "Q4 10:12" and z["call"] == {"call": "punt"} for z in fin["decisions"]),
    "4th quarter of the final": d17["clock"].startswith("Q4"),
    "GEMINI, 4TH AND 6": True, '"PUNTING PINS': "punting pins them deep around their own 10-yard line" in next(z for z in fin["decisions"] if z["clock"] == "Q4 10:12")["why"], "THEM DEEP AROUND": True, "THEIR OWN": True, '10-YARD LINE"': True,
    "GPT'S BALL": mf[d18["offense"]] == "GPT", "at its own 4": d18["start"] == 96, "96 YARDS": d18["series"][0]["yards"] == 96 and d18["result"] == "touchdown",
    "DOWN 8": d19["score"] == [21, 13] and d21["score"] == [21, 13], "21 to 13": fin["score"] == [21, 13], "Gemini's ball": mf[d19["offense"]] == "Gemini",
    "4TH AND 1": d19["series"][-1]["to_go"] == 1 and d19["series"][-1]["call"] == "go", "at its own 34": d19["series"][-1]["from"] == 66,
    "GEMINI, 4TH AND 1": True, '"ROUGHLY': "roughly an 80% chance" in next(z for z in fin["decisions"] if z["clock"] == "Q4 8:06")["why"], "AN 80%": True, 'CHANCE"': True,
    "4TH AND 7": d21["series"][-1]["to_go"] == 7 and d21["series"][-1]["call"] == "go", "at the 15": d21["series"][-1]["from"] == 15,
    "at GPT's 15, 3:47 left": d21["series"][-1]["from"] == 15 and any(z["clock"] == "Q4 3:47" and z["kind"] == "fourth_down" for z in fin["decisions"]),
    "WENT FOR IT": d21["series"][-1]["call"] == "go",
    "GEMINI, 4TH DOWN": True, '"STILL LEAVES': "a field goal still leaves us needing a touchdown" in next(z for z in fin["decisions"] if z["clock"] == "Q4 3:47")["why"], "US NEEDING": True, 'A TOUCHDOWN"': True,
    "GPT's offense": gpt_units["offense"] == "2013 Florida State offense", "GPT's defense": gpt_units["defense"] == "2011 Alabama defense",
    "Gemini's offense": gem_units["offense"] == "2005 Texas offense", "Gemini's defense": gem_units["defense"] == "2021 Georgia defense",
    "2008 FLORIDA": gpt_units["special"] == "2008 Florida special teams", "CHAMPION": champ_model == "GPT",
}
STR = r'"((?:[^"\\]|\\.)*)"'
seen = set()
for folder in ("draft", "draftgrok", "draftpunt"):
    src = open(os.path.join(ROOT, "src", "videos", folder, "story.ts")).read()
    texts = []
    for ln in src.split("\n"):
        code = ln.split("//")[0] if ln.lstrip().startswith("//") else ln
        if re.search(r"= (\([^)]*\) => )?(page|tally)\(", code):
            lits = [json.loads('"' + x + '"') for x in re.findall(STR, code)]
            texts += [x for x in lits[1:] if x and not x.startswith("#") and x not in ("Alabama", "Florida State", "Florida", "LSU", "Oklahoma", "Michigan")]
        for key in ("text", "sub"):
            texts += [json.loads('"' + x + '"') for x in re.findall(key + ": " + STR, code)]
        for g, pts, note in re.findall(r'SC\("(\w+)", (\[\d+, \d+\]|null), ' + STR, code):
            game = {"s1": s1, "s2": s2, "f": fin}[g]
            if pts == "null":
                texts.append(note)
            else:
                pts = json.loads(pts)
                hit = [d for d in game["drives"] if d["score"] == pts]
                ok(bool(hit), f"{folder}: score board {g} {pts} never stood")
                if note.endswith("QUARTER"):
                    ok(bool(hit) and hit[0]["end_clock"].startswith("Q" + note[0]), f"{folder}: {g} {pts} first stood in the {note}")
                elif note.endswith("LEFT"):
                    clock = "Q4 " + note.split(" ")[0]
                    ok(any(d["score"] == pts and (d["end_clock"] == clock or any(z["clock"] == clock and z["score"] == pts for z in game["decisions"])) for d in game["drives"]), f"{folder}: {g} {pts} with {note}")
                else:
                    ok(note == "FINAL" and pts == game["score"], f"{folder}: {g} {pts} {note!r} is not a note this check knows")
    for t in texts:
        for part in t.split("|"):
            seen.add(part)
            ok(part in SCREEN and SCREEN[part] is True, f"{folder}: on-screen text {part!r} is not verified")
ok(len(seen) > 100, "the on-screen texts were found")

# ---- the board's team table (src/videos/draft/games.ts) ----
gsrc = open(os.path.join(ROOT, "src", "videos", "draft", "games.ts")).read()
blk = gsrc.split("// __GAMES__")[1].split("// __END_GAMES__")[0]
short = lambda label: label.split(" (")[0].upper().replace("FLORIDA STATE", "FLORIDA ST")
for i, t in enumerate(draft["teams"]):
    ai = NAME[draft["order"][t["name"]]].lower()
    row = re.search(ai + r': \{ off: "([^"]*)", def: "([^"]*)", st: "([^"]*)", staff: "([^"]*)" \}', blk)
    want = [short(t["offense"]["label"]).replace(" OFFENSE", ""), short(t["defense"]["label"]).replace(" DEFENSE", ""), short(t["special"]["label"]).replace(" SPECIAL TEAMS", ""), short(t["staff"]["label"]).replace(" STAFF", "")]
    ok(bool(row) and list(row.groups()) == want, f"games.ts TEAM.{ai} = {want}")
for g, game in (("s1", s1), ("s2", s2), ("f", fin)):
    row = re.search(g + r': \{ a: "(\w+)", b: "(\w+)", fin: \[(\d+), (\d+)\]', blk)
    ok(bool(row) and [row.group(1), row.group(2)] == [NAME[x].lower() for x in game["models"]] and [int(row.group(3)), int(row.group(4))] == game["score"], f"games.ts G.{g} = the file's models and score")

# ---- house rules for the words ----
for folder in ("draft", "draftgrok", "draftpunt"):
    txt = " ".join(shows(folder) + says(folder)).lower()
    ok("kie" not in re.findall(r"[a-z]+", txt) and "provider" not in txt, f"{folder}: no provider named")
    ok(not re.search(r"\bever\b", txt) and "greatest" not in txt and "all time" not in txt, f"{folder}: no 'ever' / 'greatest' (the pool starts in 2004)")
    ok(not re.search(r"\d", " ".join(says(folder))), f"{folder}: numbers are written as words for the voice")

print(f"{n_ok} checks pass" + (f", {len(bad)} FAIL" if bad else ""))
for b in bad:
    print("  FAIL:", b)
sys.exit(1 if bad else 0)
