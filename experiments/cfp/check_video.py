"""Checks that the brackets and counts shown in the video (src/videos/cfp/story.ts) equal the run's own answer files.
usage: python3 experiments/cfp/check_video.py   (exit 1 on any difference)"""
import json, re, sys, pathlib
ROOT = pathlib.Path(__file__).resolve().parents[2]
RUN = ROOT / "experiments/runs/cfp-bracket-1"
MODELS = {"gpt": "gpt-6-1-terra", "grok": "grok-4-7", "gemini": "gemini-4-hydrogen", "claude": "claude-haiku-5-5"}
COMMITTEE = ["Georgia", "Utah", "Notre Dame", "Wake Forest", "Texas", "Tennessee", "Miami", "BYU", "Indiana", "Texas Tech", "Iowa", "Boise State"]
story = (ROOT / "src/videos/cfp/story.ts").read_text()
bad = []
def need(ok, what):
    print(("ok   " if ok else "FAIL ") + what)
    if not ok: bad.append(what)
def answer(model, n):
    d = json.loads((RUN / model / f"try-{n}.json").read_text())
    if not d["valid"]: return d, None, None
    p = d["parsed"]
    return d, [r["team"] for r in sorted(p["bracket"], key=lambda r: r["seed"])], p.get("champion")
PICKS_BLOCK = story[story.index("export const PICKS"):story.index("export const GROK23")]
def ts_list(name, text=story):
    m = re.search(name + r"[^\[]*\[([^\]]*)\]", text)
    return re.findall(r'"([^"]*)"', m.group(1))
# the bracket each town shows = the first valid try
shown = {}
for town, model in MODELS.items():
    for n in (1, 2, 3):
        d, rows, champ = answer(model, n)
        if rows: shown[town] = (n, rows, champ); break
    need(ts_list(town + r": ", PICKS_BLOCK) == shown[town][1], f"{town}: story.ts PICKS equals {model}/try-{shown[town][0]}.json")
need(shown["claude"][0] == 2 and all(shown[t][0] == 1 for t in ("gpt", "grok", "gemini")), "first valid try: Claude 2, the others 1")
d, _, _ = answer("claude-haiku-5-5", 1)
cut = d["reply"].replace("[CUT OFF AT MAX_TOKENS]", "").rstrip()
need(not d["valid"] and d["output_tokens"] == 6000 and cut.endswith('"champion_why": "Only one-loss-free? No: Georg'), "Claude try 1 is not valid: stopped at the 6,000-token limit, ending 'Only one-loss-free? No: Georg'")
# its 12 seeds were written before the cut, so the "all 12 answers" counts include that bracket
c1 = [t for _, t in sorted((int(a), b) for a, b in re.findall(r'"seed":\s*(\d+),\s*"team":\s*"([^"]+)"', d["reply"]))]
need(len(c1) == 12, "Claude try 1 had listed all 12 seeds before it was cut off")
g2, g3 = answer("grok-4-7", 2)[1], answer("grok-4-7", 3)[1]
need(g2 == g3 == ts_list("GROK23 = "), "Grok tries 2 and 3 are the same bracket and equal story.ts GROK23")
# the counts the narration and the tally board use
allv = [(m, n) + answer(m, n)[1:] for m in MODELS.values() for n in (1, 2, 3)]
need(len(allv) == 12 and sum(1 for a in allv if a[2]) == 11, "12 answers, 11 valid")
valid = [a if a[2] else (a[0], a[1], c1, None) for a in allv]   # all 12 brackets
need(sum("Alabama" in a[2] for a in valid) == 0, "Alabama in the field: 0 of 12")
usc = [(m, n) for m, n, r, c in valid if "USC" in r and "Boise State" not in r]
need(usc == [("gpt-6-1-terra", 1), ("gpt-6-1-terra", 2), ("grok-4-7", 2), ("grok-4-7", 3)], "USC in for Boise State: GPT tries 1-2, Grok tries 2-3")
need(sum(r.index("Indiana") < 8 for _, _, r, _ in valid) == 11, "Indiana seeded 1 to 8: 11 of 12")
need(all(r.index("Texas") >= 4 for _, _, r, _ in valid), "Texas above 5th: 0 of 12")
need(all(r != COMMITTEE for _, _, r, _ in valid), "same order as the committee: 0 of 12")
need([shown[t][2] for t in ("gpt", "grok", "gemini", "claude")] == ["Georgia", "Georgia", "Georgia", "Utah"], "champions shown: Georgia x3, Claude Utah")
need(sorted(shown["grok"][1]) == sorted(COMMITTEE) and sorted(shown["gemini"][1]) == sorted(COMMITTEE) and sorted(shown["claude"][1]) == sorted(COMMITTEE), "Grok, Gemini, Claude shown brackets: the committee's 12 teams")
ind = [shown[t][1].index("Indiana") + 1 for t in ("gpt", "grok", "gemini", "claude")]
tex = [shown[t][1].index("Texas") + 1 for t in ("gpt", "grok", "gemini", "claude")]
need(ind == [5, 6, 6, 8], f"Indiana's seeds in the four shown brackets: {ind}")
need(tex == [7, 12, 10, 5], f"Texas's seeds in the four shown brackets: {tex}")
sys.exit(1 if bad else 0)
