"""Checks every pick, place, record and quote in the coach of the year episode and its two shorts (src/videos/coach,
coachumass, coachsnub) against run coach-1's own answer files and the file the AIs were given
(experiments/cfp/coach-2026/data-pack.md, finalists.json).
usage: python3 experiments/cfp/check_video_coach.py   (exit 1 on any difference)"""
import collections, json, pathlib, re, sys
HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parents[1]
RUN = ROOT / "experiments/runs/coach-1"
MODEL = {"claude": "claude-haiku-5-5", "gpt": "gpt-6-1-terra", "grok": "grok-4-7", "gemini": "gemini-4-hydrogen"}
bad = []
def need(ok, what):
    print(("ok   " if ok else "FAIL ") + what)
    if not ok: bad.append(what)
last = lambda name: name.split()[-1]

# ---------------- the 24 answers ----------------
ANS = {q: {t: [json.loads((RUN / m / f"{q}-try-{n}.json").read_text()) for n in (1, 2, 3)] for t, m in MODEL.items()} for q in ("open", "finalists")}
flat = [(q, t, n + 1, d) for q in ANS for t in MODEL for n, d in enumerate(ANS[q][t])]
need(len(flat) == 24, "24 answers on file (4 AIs x 2 questions x 3 tries)")
for q in ANS: need(len({d["prompt_sha256"] for qq, t, n, d in flat if qq == q}) == 1, f"one prompt (same sha256) for every '{q}' call")
need(all(ANS[q][t][0]["valid"] for q in ANS for t in MODEL), "all eight first answers are valid (the ones the videos show)")
invalid = sorted((q, t, n) for q, t, n, d in flat if not d["valid"])
need(invalid == [("finalists", "claude", 2), ("open", "grok", 3)], f"the two invalid answers are tries the videos never show ({invalid})")
FIN = [f["coach"] for f in json.loads((HERE / "coach-2026/finalists.json").read_text())["finalists"]]
need(len(FIN) == 11, "11 finalists in finalists.json")
rank = lambda d: [last(r["coach"]) for r in sorted(d["parsed"]["ranking"], key=lambda r: r["rank"])]
top5 = lambda d: [last(r["coach"]) for r in sorted(d["parsed"]["top_five"], key=lambda r: r["rank"])]
R1 = {t: rank(ANS["finalists"][t][0]) for t in MODEL}
O1 = {t: top5(ANS["open"][t][0]) for t in MODEL}

# what the videos' boards hold (story.ts of each video)
def boards(video):
    s = (ROOT / f"src/videos/{video}/story.ts").read_text()
    block = lambda name: {m.group(1): re.findall(r'"([^"]+)"', m.group(2)) for m in re.finditer(r"^\s+(claude|gpt|grok|gemini): \[(.*?)\],$", re.search(rf"export const {name}: .*?\n\}};", s, re.S).group(0), re.M)}
    return s, block("OPEN"), block("RANK"), re.findall(r'"([^"]+)"', re.search(r"export const CLAUDE3 = \[(.*?)\];", s).group(1))
for v in ("coach", "coachumass", "coachsnub"):
    s, OPEN, RANK, C3 = boards(v)
    need(RANK == R1, f"{v}: the four ranking boards are the first answers to the finalists question")
    need(OPEN == O1, f"{v}: the four top-five boards are the first answers to the blind question")
    need(C3 == rank(ANS["finalists"]["claude"][2]), f"{v}: 'Claude, another try' is Claude's third answer to the finalists question")

need(all(r[0] == "Scalley" and r[1] == "Dickert" for r in R1.values()), "finalists question, first answers: all four have Scalley 1, Dickert 2")
need(all(last(ANS["finalists"][t][0]["parsed"]["winner"]) == "Scalley" for t in MODEL), "all four name Scalley the winner")
need({t: r[2] for t, r in R1.items()} == {"claude": "Smart", "grok": "Smart", "gemini": "Smart", "gpt": "Chesney"}, "third place: Smart for Claude, Grok, Gemini; Chesney for GPT")
need({t: r[10] for t, r in R1.items()} == {"claude": "Harasymiak", "grok": "Harasymiak", "gemini": "Harasymiak", "gpt": "Danielson"}, "last place: Harasymiak for three, Danielson for GPT")
need(R1["gpt"].index("Harasymiak") == 8, "GPT has Harasymiak ninth")
need(R1["grok"].index("Danielson") == 3, "Grok has Danielson fourth")
need({t: o[0] for t, o in O1.items()} == {"claude": "Scalley", "grok": "Scalley", "gemini": "Scalley", "gpt": "Dickert"}, "blind question, first answers: Scalley first for Claude, Grok, Gemini; Dickert for GPT")
first8 = collections.Counter([r[0] for r in R1.values()] + [o[0] for o in O1.values()])
need(first8 == {"Scalley": 7, "Dickert": 1}, f"the eight first answers: only two names come first ({dict(first8)})")
firsts = collections.Counter((rank(d) if q == "finalists" else top5(d))[0] for q, t, n, d in flat if d["valid"])
need(set(firsts) == {"Scalley", "Dickert"} and sum(firsts.values()) == 22, f"the same holds in all 22 valid answers ({dict(firsts)}); the invalid Claude try is a broken reply full of the word 'placeholder'")
named = {c for o in O1.values() for c in o}
finl = {last(c) for c in FIN}
need(sorted(named - finl) == ["Chadwell", "Cignetti", "Jacobs", "Morris", "Polasek"], "five coaches in the first top fives are not finalists: Chadwell, Cignetti, Jacobs, Morris, Polasek")
need(sorted(finl - named) == ["Danielson", "Eck", "Ferentz", "Harasymiak", "Heupel", "McGuire"], "six finalists are in no first top five")
team_of = {last(r["coach"]): r["team"] for t in MODEL for r in ANS["open"][t][0]["parsed"]["top_five"]}
need({c: team_of[c] for c in ("Chadwell", "Morris", "Jacobs", "Polasek", "Cignetti")} == {"Chadwell": "Liberty", "Morris": "Oklahoma State", "Jacobs": "Toledo", "Polasek": "North Dakota State", "Cignetti": "Indiana"}, "their teams: Liberty, Oklahoma State, Toledo, North Dakota State, Indiana")
need(O1["gpt"].index("Morris") == 3 and O1["gemini"].index("Morris") == 4 and "Morris" not in O1["claude"] + O1["grok"], "Morris: GPT fourth, Gemini fifth")
need(O1["claude"].index("Chadwell") == 2, "Chadwell: Claude third")
out2 = {t: [last(r["coach"]) for r in ANS["open"][t][0]["parsed"]["next_two_out"]] for t in MODEL}
need(all("Chadwell" in out2[t] for t in ("gpt", "grok", "gemini")), "Chadwell is in 'next two out' for GPT, Grok and Gemini")
need(not any(re.search(r"Harasymiak|UMass|Massachusetts", d["reply"]) for q, t, n, d in flat if q == "open"), "blind question: Harasymiak / UMass is in none of the 12 replies")
c3 = ANS["finalists"]["claude"][2]
need(c3["valid"] and rank(c3).index("Harasymiak") == 3 and R1["claude"].index("Harasymiak") == 10, "Claude: Harasymiak last in the first answer, fourth in the third (a valid answer)")

# quotes and reasons
P = {t: ANS["finalists"][t][0]["parsed"] for t in MODEL}
need("perfection and a conference championship carried the most weight" in json.dumps(P["gpt"]), "GPT's words: 'perfection and a conference championship carried the most weight'")
for t in ("claude", "gpt", "gemini"): need("11-2" in P[t]["case_against"], f"{t}'s case against Scalley: the 11-2 team he took over")
need("34-33" in P["grok"]["case_against"] and "11-2" not in P["grok"]["case_against"], "Grok's case against Scalley: the 34-33 title game")
why = lambda t, c: next(r["why"] for r in P[t]["ranking"] if last(r["coach"]) == c)
need("big turnaround" in why("claude", "Harasymiak") and "3-5" in why("claude", "Harasymiak"), "Claude on Harasymiak: 'big turnaround', 3-5 in conference")
need("enormous" in why("gpt", "Harasymiak"), "GPT on Harasymiak: 'enormous'")

# ---------------- the file the AIs were given ----------------
pack = (HERE / "coach-2026/data-pack.md").read_text()
sec1, sec2 = pack.split("## 2. Every team, every game")
T = {}
for ln in sec1.splitlines():
    c = [x.strip() for x in ln.split("|")]
    if len(c) == 8 and c[0] != "Team": T[c[0]] = dict(conf=c[1], coach=c[2], new=c[3], rec=c[4], crec=c[5], r25=c[6], r24=c[7])
need(len(T) == 138, "138 teams (head coaches) in the file")
need(len(re.findall(r"^[A-Z][a-z]{2} \d+ +[WL] ", sec2, re.M)) == 2 * 901 - len(re.findall(r"\(FCS\)", sec2)), "901 games in the file")
wins = lambda r: int(r.split("-")[0]) if r[0].isdigit() else None
need([n for n, t in T.items() if t["rec"].endswith("-0")] == ["Utah"], "Utah is the only team without a loss")
for n, want in {"Utah": ("13-0", "9-0", "11-2", "5-7"), "Wake Forest": ("12-1", None, "9-4", "4-8"), "Georgia": ("12-1", None, None, None), "UCLA": ("10-3", None, "3-9", None),
                "Liberty": ("11-2", None, "4-8", None), "Oklahoma State": ("8-4", None, "1-11", None), "Massachusetts": ("6-6", "3-5", "0-12", None), "Texas Tech": ("11-2", None, None, None),
                "Boise State": ("11-2", None, None, None), "New Mexico": ("11-2", None, None, None), "Iowa": ("10-2", None, None, None), "Notre Dame": ("11-1", None, None, None),
                "Tennessee": ("10-2", None, None, None), "Toledo": ("11-2", None, None, None), "North Dakota State": ("10-3", None, None, None), "Indiana": ("11-2", None, None, None)}.items():
    got = (T[n]["rec"], T[n]["crec"], T[n]["r25"], T[n]["r24"])
    need(all(w is None or w == g for w, g in zip(want, got)), f"{n}: {' / '.join(w for w in want if w)}")
need(T["Utah"]["new"] == "yes" and T["UCLA"]["new"] == "yes" and T["Utah"]["coach"] == "Morgan Scalley", "Scalley (Utah) and Chesney (UCLA) are in their first season")
for c, n in {"Jake Dickert": "Wake Forest", "Kirby Smart": "Georgia", "Bob Chesney": "UCLA", "Jamey Chadwell": "Liberty", "Eric Morris": "Oklahoma State", "Joe Harasymiak": "Massachusetts",
             "Spencer Danielson": "Boise State", "Mike Jacobs": "Toledo", "Tim Polasek": "North Dakota State", "Curt Cignetti": "Indiana"}.items():
    need(T[n]["coach"].startswith(c), f"{c} coaches {n}")
gain = {n: wins(t["rec"]) - wins(t["r25"]) for n, t in T.items() if wins(t["r25"]) is not None}
top = max(gain.values())
need(top == 7 and sorted(n for n, g in gain.items() if g == 7) == ["Liberty", "Oklahoma State", "UCLA"], "most wins added over 2025: seven, by UCLA, Oklahoma State and Liberty only")
need(T["Massachusetts"]["conf"] == "MAC", "UMass plays in the MAC")
games = lambda n: re.search(rf"^{re.escape(n)} \([^\n]*\n((?:[A-Z][a-z]{{2}} \d[^\n]*\n)+)", sec2, re.M).group(1).splitlines()
def title(n, score, opp):
    g = games(n)[-1]
    need(g.startswith("Dec") and f" W {score} " in g and "neutral" in g and f"{opp} ({T[n]['conf']}," in g, f"{n} won its conference title game {score} over {opp} ({g.strip()})")
title("Utah", "34-33", "Texas Tech")
title("Wake Forest", "34-31", "Miami")
g = games("Georgia")[-1]
need(g.startswith("Dec") and " W " in g and "neutral" in g and "(SEC," in g, f"Georgia won the SEC title game ({g.strip()})")
prompt = (RUN / "prompt-open.txt").read_text()
need(all(x in prompt for x in ("no polls", "no rankings", "no award lists", "no betting odds")), "the question says: no polls, no rankings, no award lists, no betting odds")
need("finalist" not in prompt and "Eddie Robinson" not in prompt, "the blind question never mentions finalists or the award")
summ = json.loads((RUN / "summary.json").read_text())
need(summ["tries_per_model"] == 3, "three tries per AI and question")

print(f"\n{len(bad)} problems" if bad else "\nall checks pass")
sys.exit(1 if bad else 0)
