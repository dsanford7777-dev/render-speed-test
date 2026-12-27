#!/usr/bin/env python3
"""Read a story-of-2026 run: what each AI picked, the tally, and what to check before anything goes on screen.
No model call, costs nothing.

  python3 experiments/cfp/story_read.py experiments/runs/story-2026-1 [experiments/cfp/story-2026] > results.md

The rules of README-story.md, applied here:
  - the ballot shown for a model is its try 1; if try 1 is not valid, its first valid try, and the report says so;
  - tries 2 and 3 are used only for lines of the kind "in 3 of 3 answers" (the "every valid try" tables);
  - the tally gives 5 points for a number one down to 1 for a number five, over the shown ballots only.
Every reason an AI wrote is listed with the numbers in it that are NOT on the sheet for that story (a number on the sheet
somewhere else is still flagged: the AI may have moved it). A flag is something to check, not proof of a slip; a reason
with no flag still has to be read against the sheet before it is quoted.
"""
import json, os, re, sys
from collections import Counter, defaultdict

HERE = os.path.dirname(os.path.abspath(__file__))
NAMES = {"claude-haiku-5-5": "Claude", "gpt-6-1-terra": "GPT", "grok-4-7": "Grok", "gemini-4-hydrogen": "Gemini"}
WORDS = {"one": "1", "two": "2", "three": "3", "four": "4", "five": "5", "six": "6", "seven": "7", "eight": "8", "nine": "9", "ten": "10"}


def nums(t):
    t = re.sub(r"\b(" + "|".join(WORDS) + r")\b", lambda m: WORDS[m.group(1).lower()], t or "", flags=re.I)
    return [n.replace(",", "") for n in re.findall(r"\d[\d,]*(?:\.\d+)?", t)]


def main(run, folder):
    sys.path.insert(0, HERE)
    import story
    sheet = story.load(folder)
    title = {s["code"]: s["title"] for s in sheet["stories"]}
    text = {s["code"]: " ".join([s["when"], s["where"], s["title"]] + [f["text"] for f in s["facts"]]) for s in sheet["stories"]}
    have = {c: set(nums(t)) for c, t in text.items()}
    summary = json.load(open(os.path.join(run, "summary.json"), encoding="utf-8"))
    tries = defaultdict(list)
    for t in summary["tries"]:
        tries[t["model"]].append(t)
    out = [f"# {os.path.basename(run.rstrip('/'))}: what each AI picked", "",
           f"Sheet: {folder} (as of {sheet['as_of_words']}), {len(title)} stories. Prompt sha256 {summary['prompt_sha256'][:16]}."
           f" Dry run: {summary['dry_run']}. Cost ${summary['usd_total']:.2f}.", ""]
    valid = sum(t["valid"] for t in summary["tries"])
    out += [f"{valid} of {len(summary['tries'])} tries are valid.", ""]
    for m, ts in tries.items():
        for t in ts:
            if not t["valid"]:
                out.append(f"- NOT VALID: {NAMES.get(m, m)} try {t['try']}: {'; '.join(t['problems'])}")
    out.append("")

    shown, flags = {}, []
    for m, ts in tries.items():
        ts = sorted(ts, key=lambda t: t["try"])
        first = next((t for t in ts if t["valid"]), None)
        if first is None:
            out += [f"## {NAMES.get(m, m)}: no valid try", ""]
            continue
        row = json.load(open(os.path.join(run, m, f"try-{first['try']}.json"), encoding="utf-8"))
        p, b = row["parsed"], first["ballot"]
        shown[m] = (first["try"], b)
        name = NAMES.get(m, m)
        note = "" if first["try"] == 1 else f" (try 1 was not valid: the video says so and shows try {first['try']})"
        out += [f"## {name}, try {first['try']}{note}", "", f"Yardstick: {p.get('yardstick', '').strip()}", ""]
        for x, code in zip(p["top_five"], b["top_five"]):
            out.append(f"{x['rank']}. [{code}] {title[code]}: {x['why'].strip()}")
            flags += [(name, code, "top five", n) for n in nums(x["why"]) if n not in have[code]]
        for key in ("hardest_to_leave_out", "matters_most_in_2036", "least_belongs"):
            code = b[key]
            out.append(f"- {key}: [{code}] {title[code]}: {p[key]['why'].strip()}")
            flags += [(name, code, key, n) for n in nums(p[key]["why"]) if n not in have[code]]
        n1 = b["top_five"][0]
        out.append(f"- case against its number one: {p.get('case_against_number_one', '').strip()}")
        flags += [(name, n1, "case against", n) for n in nums(p.get("case_against_number_one")) if n not in have[n1]]
        out += [f"- missing story: {b['missing_story']}", f"- headline: {p.get('headline', '').strip()}", ""]

    out += ["## Tally of the shown ballots (5 points for a number one, down to 1)", "",
            "| story | points | number ones | in a top five | 2036 picks | least belongs |", "| --- | --- | --- | --- | --- | --- |"]
    pts, ones, tops, y36, least = Counter(), Counter(), Counter(), Counter(), Counter()
    for _, b in shown.values():
        for i, c in enumerate(b["top_five"]):
            pts[c] += 5 - i
            tops[c] += 1
        ones[b["top_five"][0]] += 1
        y36[b["matters_most_in_2036"]] += 1
        least[b["least_belongs"]] += 1
    for c in sorted(set(pts) | set(y36) | set(least), key=lambda c: (-pts[c], -ones[c], -y36[c], c)):
        out.append(f"| [{c}] {title[c]} | {pts[c]} | {ones[c]} | {tops[c]} | {y36[c]} | {least[c]} |")
    out.append("")

    out += ["## Every valid try (only for lines like \"in 3 of 3 answers\")", "",
            "| model | valid tries | number ones | 2036 | least belongs |", "| --- | --- | --- | --- | --- |"]
    for m, ts in tries.items():
        good = [t["ballot"] for t in ts if t["valid"]]
        fmt = lambda key: ", ".join(f"{c} x{n}" for c, n in Counter(key(b) for b in good).most_common())
        out.append(f"| {NAMES.get(m, m)} | {len(good)} of {len(ts)} | {fmt(lambda b: b['top_five'][0])} | "
                   f"{fmt(lambda b: b['matters_most_in_2036'])} | {fmt(lambda b: b['least_belongs'])} |")
    out.append("")

    out += ["## To check before anything is quoted", ""]
    if flags:
        out.append("Numbers in a reason that are not on the sheet for that story:")
        out += [f"- {who}, {where}, [{code}]: {n}" for who, code, where, n in flags]
    else:
        out.append("No reason holds a number that is missing from its story on the sheet.")
    missing = [(NAMES.get(m, m), b["missing_story"]) for m, (_, b) in shown.items() if b["missing_story"].strip().lower() not in ("none", "")]
    out += [f"- {who} names a missing story: \"{s}\". Check it against a source before it is mentioned." for who, s in missing]
    if any("ai_year" in json.dumps(b) for _, b in shown.values()):
        out.append("- [ai_year] is picked somewhere: the episode has to say that AI is one of the stories, that Claude is one "
                   "of the judges and that Claude wrote the sheet (README-story.md).")
    out.append("- Every reason is still read against the sheet before it goes on screen; a slip is shown as a slip.")
    print("\n".join(out))


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else os.path.join(HERE, "story-2026"))
