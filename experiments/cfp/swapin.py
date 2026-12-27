#!/usr/bin/env python3
"""The playoff picks question with one team changed ("format": "cfpswapin" in bracket.json): a "replacement" team plays
as the 12 seed in place of Boise State, and every AI picks all 11 games again, before any is played. Everything else is
the picks experiment (picks.py, prompt-picks.md, season-2026/data-pack.md), so run cfp-picks-1 is the comparison: the
same question with Boise State in the bracket. See README-swapin.md for every line of the prompt that differs.

bracket.py calls run(). Free look at the changed prompt lines:  python3 experiments/cfp/swapin.py Alabama
"""
import csv, difflib, json, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import picks as P     # noqa: E402

OUT, GAME, SEED = "Boise State", "R1-5v12", 12


def swap_once(text, old, new):
    if text.count(old) != 1:
        sys.exit(f"swapin: expected exactly one {old!r} in the picks prompt, found {text.count(old)}")
    return text.replace(old, new)


def build_prompt(original, team, record, conference):
    """The picks prompt with `team` in the 12 seed. Every edit must match exactly once, or the run stops."""
    t = swap_once(original, "The 12-team bracket is set. Your job:",
                  f"One thing is changed from the real field: {team} plays as the {SEED} seed in place of {OUT}. The other 11 teams and "
                  "every seed are the committee's own.\n\nThe 12-team bracket is set. Your job:")
    t = swap_once(t, f"{SEED} {OUT} at 5 Texas", f"{SEED} {team} at 5 Texas")
    t = swap_once(t, "Your picks will be scored against the real results, one point for every game whose winner you picked.\n\n", "")
    t = swap_once(t, "The committee's 12-team field and seeds:", "The 12-team field and seeds (the committee's, with the one change):")
    t = swap_once(t, "12. Boise State 11-2 (Pac-12): automatic, highest-ranked Group of Six team (not in the committee's top 25)",
                  f"12. {team} {record} ({conference}): put in the field here in place of {OUT}")
    t = swap_once(t, f"{OUT} at Texas, Texas Tech at Miami", f"{team} at Texas, Texas Tech at Miami")
    t = swap_once(t, f"Wake Forest v Texas/{OUT} winner", f"Wake Forest v Texas/{team} winner")
    return swap_once(t, "- Left out: No. 12 USC and No. 13 Alabama were the two highest-ranked teams not in the field. Boise State's automatic "
                     "place means the at-large places stopped at No. 11.",
                     "- In the real field the 12 seed was Boise State 11-2 (Pac-12), an automatic place as the highest-ranked Group of Six team, "
                     "and No. 12 USC and No. 13 Alabama were the two highest-ranked teams left out.")


def apply(team, folder):
    """Point picks.py at the changed bracket and return the changed prompt. Changes that module for this process only."""
    rows = {t["team"]: t for t in csv.DictReader(open(os.path.join(folder, "teams.csv"), encoding="utf-8"))}
    if team not in rows:
        sys.exit(f'"replacement" must be a team in teams.csv, written as it is there: {team!r}')
    if team in P.SEEDS:
        sys.exit(f"{team} is already in the bracket")
    short = json.load(open(os.path.join(folder, "format.json"), encoding="utf-8"))["conference_short"]
    row = rows[team]
    prompt = build_prompt(P.prompt_text(folder), team, f"{row['wins']}-{row['losses']}", short[row["conference"]])
    P.SEEDS = {**{t: s for t, s in P.SEEDS.items() if t != OUT}, team: SEED}
    P.GAMES = [(g, a, team if g == GAME else b) for g, a, b in P.GAMES]
    P.prompt_text = lambda _folder: prompt
    return prompt


def run(a, B):
    team = a.replacement
    if not team:
        cfg = os.path.join(HERE, "..", "..", "bracket.json")
        team = json.load(open(cfg, encoding="utf-8")).get("replacement") if os.path.isfile(cfg) else None
    if not team:
        sys.exit('format cfpswapin needs "replacement": the team that takes the 12 seed')
    apply(team, os.path.join(HERE, a.season))
    print(f"{team} plays as the {SEED} seed in place of {OUT}", flush=True)
    try:
        P.run(a, B)
    finally:     # picks.run ends with sys.exit; label its summary either way
        path = os.path.join(a.out, "summary.json")
        if os.path.isfile(path):
            s = json.load(open(path, encoding="utf-8"))
            s.update({"experiment": "cfp-swapin", "format": "cfpswapin", "replacement": team, "replaced": OUT})
            json.dump(s, open(path, "w", encoding="utf-8"), indent=1, ensure_ascii=False)


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit("usage: python3 experiments/cfp/swapin.py <team>")
    season = os.path.join(HERE, "season-2026")
    before = P.prompt_text(season)
    print("\n".join(difflib.unified_diff(before.splitlines(), apply(sys.argv[1], season).splitlines(), "picks", "swapin", lineterm="", n=0)))
