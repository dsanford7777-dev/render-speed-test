"""Checks every count, verdict and quotation in the Christmas idol worship episode and its two shorts
(src/videos/xmas, xmassun, xmastree) against the run's own answer files (experiments/runs/christmas-1), the evidence
sheet the AIs were given (christmas-2026/data-pack.md) and the outside Bible passages an AI named (sources/outside-*).
usage: python3 experiments/cfp/check_video_xmas.py   (exit 1 on any difference)"""
import json, pathlib, re, sys
HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parents[1]
RUN = ROOT / "experiments/runs/christmas-1"
M = {"claude": "claude-haiku-5-5", "gpt": "gpt-6-1-terra", "grok": "grok-4-7", "gemini": "gemini-4-hydrogen"}
EX = ["december_25", "christmas_tree", "wreath", "mistletoe", "bowing_to_the_sun"]
bad = []
def need(ok, what):
    print(("ok   " if ok else "FAIL ") + what)
    if not ok: bad.append(what)

# ---------------- the twelve answers ----------------
ANS = {t: [json.loads((RUN / m / f"try-{n}.json").read_text()) for n in (1, 2, 3)] for t, m in M.items()}
flat = [(t, n + 1, d) for t, ds in ANS.items() for n, d in enumerate(ds)]
valid = [(t, n, d["parsed"]) for t, n, d in flat if d["valid"]]
need(len(flat) == 12 and all(d["answered"] for _, _, d in flat), "12 answers came back")
need(len(valid) == 9, "9 valid answers")
need(sorted((t, n) for t, n, d in flat if not d["valid"]) == [("claude", 1), ("claude", 3), ("gemini", 2)], "the invalid ones: Claude 1 and 3, Gemini 2")
need(len({d["prompt_sha256"] for _, _, d in flat}) == 1, "one prompt (same sha256) for all 12")
need(all("gregory_plan" in [e.get("exhibit") for e in ANS["claude"][n]["parsed"]["exhibits"]] and len(ANS["claude"][n]["parsed"]["exhibits"]) == 6 for n in (0, 2)), "Claude 1 and 3 broke the format: six exhibits listed")
# the answers the videos show: the first valid one of each AI
SHOWN = {t: next(d["parsed"] for d in ds if d["valid"]) for t, ds in ANS.items()}
need([next(n + 1 for n, d in enumerate(ds) if d["valid"]) for ds in ANS.values()] == [2, 1, 1, 1], "shown answers: Claude's second, the others' first")
w = lambda x: re.sub(r"[\s-]+", "_", str(x).strip().lower())
ex = lambda a, k: next(e for e in a["exhibits"] if e["exhibit"] == k)
need(all(w(a["christmas_is_idol_worship"]) == "no" for _, _, a in valid), "Is Christmas idol worship? no in 9 of 9 valid answers")
need(all(w(ex(a, "bowing_to_the_sun")["verdict"]) == "idol_worship" for _, _, a in valid), "bowing to the sun: idol worship in 9 of 9")
need(all(w(ex(a, "bowing_to_the_sun")["from_pagan_worship"]) == "yes" for a in SHOWN.values()), "bowing to the sun: from pagan worship, yes x 4 (shown)")
need(all(w(ex(a, "christmas_tree")["verdict"]) == "not_idol_worship" for _, _, a in valid), "the tree: not idol worship in 9 of 9")
for k in ("december_25", "christmas_tree", "wreath", "mistletoe"):
    need(all(w(ex(a, k)["verdict"]) == "not_idol_worship" for a in SHOWN.values()), f"{k}: not idol worship x 4 (shown)")
need(all(w(ex(a, "december_25")["from_pagan_worship"]) == "cannot_tell" for a in SHOWN.values()), "25 December: from pagan worship, cannot tell x 4 (shown)")
need(all(w(ex(a, "christmas_tree")["from_pagan_worship"]) == "no" for a in SHOWN.values()), "the tree: from pagan worship, no x 4 (shown)")
need(all("jeremiah" in ex(a, "christmas_tree")["strongest_objection"].lower() for a in SHOWN.values()), "the tree: all four name Jeremiah as the strongest objection")
need({t: w(a["gregory_plan"]["verdict"]) for t, a in SHOWN.items()} == {"claude": "idol_worship", "gpt": "not_idol_worship", "grok": "not_idol_worship", "gemini": "not_idol_worship"}, "Gregory's plan (shown): Claude idol worship, the other three not")
need([w(ANS["claude"][n]["parsed"]["gregory_plan"]["verdict"]) for n in (0, 2)] == ["not_idol_worship"] * 2, "Claude's two format-broken answers: Gregory's plan not idol worship")
src = " | ".join(s["source"] for s in SHOWN["claude"]["other_sources"])
need("Job 31:26-28" in src and "Deuteronomy 12:2-4" in src, "Claude named Job 31:26-28 and Deuteronomy 12:2-4 as outside sources")
need(SHOWN["gpt"]["the_line"] == "A custom becomes idol worship when it gives divine honor to an idol or joins in its worship, not merely because it resembles or once accompanied pagan practice.", "GPT's line, word for word")

# ---------------- the evidence sheet ----------------
EV = json.loads((HERE / "christmas-2026/evidence.json").read_text())
items = [i for sec in EV["sections"] for i in sec.get("items", [])]
codes = [i["code"] for i in items]
need(len(codes) == 19, "19 records on the sheet")
need(sum(c.startswith("B") for c in codes) == 3, "3 Bible passages, 16 other records")

# ---------------- every quotation on a board ----------------
flatten = lambda s: re.sub(r"\s+", " ", s.replace("’", "'").replace("‘", "'").replace("“", '"').replace("”", '"')).upper()
CORPUS = flatten((HERE / "christmas-2026/data-pack.md").read_text())
CORPUS += " " + flatten(" ".join(json.dumps(a, ensure_ascii=False) for a in SHOWN.values()))
CORPUS += " " + flatten(" ".join(json.loads(p.read_text())["text"] for p in sorted((HERE / "christmas-2026/sources").glob("outside-*.json"))))
n = 0
for folder in ("xmas", "xmassun", "xmastree"):
    story = (ROOT / "src/videos" / folder / "story.ts").read_text()
    for key, title, lines in re.findall(r'page\("(\w+)", ("(?:[^"\\]|\\.)*"), (\[[^\]]*\])', story):
        joined = " ".join(json.loads(lines))
        if '"' not in joined: continue
        parts = joined.split('"')
        inside = [parts[0]] if joined.count('"') == 1 and joined.endswith('"') else parts[1::2]
        for span in inside:
            for frag in span.split("..."):
                frag = flatten(frag).strip(" .")
                if not frag: continue
                n += 1
                if frag not in CORPUS: need(False, f"{folder}/{key}: quoted words not found in the sources: {frag}")
need(n >= 30, f"{n} quoted passages on the boards looked up in the sheet, the shown answers and the outside passages")
for folder, must in (("xmas", ["19 records", "9 valid answers", "All 9 said no", "2 of Claude's 3 answers", "1605", "1839", "1784", "the year 354", "The year 601"]),
                     ("xmassun", ["All 4: idol worship", "the 400s"]), ("xmastree", ["9 valid answers", "All 9: not idol worship", "1605", "more than 2,000 years"])):
    tl = (ROOT / "src/videos" / folder / "timeline.ts").read_text()
    need(all(m in tl for m in must), f"{folder}: the narration's numbers are the checked ones")
    need(not re.search(r"\bkie\b|third.party|provider", tl + (ROOT / "src/videos" / folder / "story.ts").read_text(), re.I), f"{folder}: no provider named")
PACK = (HERE / "christmas-2026/data-pack.md").read_text()
for s in ("N·INVICTI·CM·XXX", "AD 336", "1605, Strasbourg", "1839, Hamburg", "About AD 77", "About AD 200", "AD 601", "Between AD 440 and 461", "1784", "about 1,700 years after Pliny", "late 7th and early 6th centuries BC"):
    need(s in PACK, f"on the sheet: {s}")
print(("\n%d checks failed" % len(bad)) if bad else "\nall checks pass")
sys.exit(1 if bad else 0)
