#!/usr/bin/env python3
"""Free checks of the football engine (no model call, no network): python3 experiments/football/test_sim.py

1. A game replays to the same drives and score from its seed and its saved decisions, whatever the coaches called.
2. Two average teams score like real major-college teams (about 28 points each, about 12 drives each).
3. Better units win more: ten points of offense is worth about nine points a game.
4. A coach that answers nonsense or crashes does not stop the game: the chart coach makes that call and it is logged.
5. A coach can stop the game (sim.StopGame), and a team with a missing number is refused.
"""
import os, random, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import sim


def team(name, off=0.0, de=0.0, st=0.0, staff=0.0, run=0.56, staff_run=0.56, pace=70):
    return {"name": name, "offense": {"label": name + " offense", "rating": off, "run_share": run}, "defense": {"label": name + " defense", "rating": de},
            "special": {"label": name + " special teams", "rating": st}, "staff": {"label": name + " staff", "rating": staff, "run_share": staff_run, "plays_per_game": pace}}


class DiceCoach:
    """Calls anything the rules allow, at random: reaches corners the chart coach never does."""

    def __init__(self, seed):
        self.rng = random.Random(seed)

    def decide(self, kind, s):
        if kind == "drive":
            return {"approach": self.rng.choice(sim.APPROACHES), "tempo": self.rng.choice(sim.TEMPOS)}
        if kind == "after_td" and s["must_go_for_two"]:
            return {"call": "two"}
        return {"call": self.rng.choice(sim.CALLS[kind])}


class BadCoach(sim.ChartCoach):
    def __init__(self):
        self.n = 0

    def decide(self, kind, s):
        self.n += 1
        if self.n % 5 == 0:
            return {"call": "blitz"}
        if self.n % 7 == 0:
            raise ValueError("no answer")
        if self.n % 11 == 0:
            return "run"
        return super().decide(kind, s)


class Quitter(sim.ChartCoach):
    def decide(self, kind, s):
        if len(s["drives"]) >= 6:
            raise sim.StopGame("provider down")
        return super().decide(kind, s)


def main():
    bad = []

    def expect(ok, text):
        print(("ok   " if ok else "FAIL ") + text)
        if not ok:
            bad.append(text)

    # 1. exact replay, including overtime games
    a, b = team("A", 12, 9, 1.5, 6, 0.48, 0.60, 76), team("B", 10, 11, -1, -3, 0.62, 0.55, 66)
    same = ots = kinds = 0
    seen = set()
    for seed in range(300):
        r = sim.play_game(a, b, seed, DiceCoach(f"a{seed}"), DiceCoach(f"b{seed}"))
        again = sim.replay(a, b, r)
        same += again["drives"] == r["drives"] and again["score"] == r["score"] and again["decisions"] == r["decisions"]
        ots += r["overtimes"] > 0
        seen |= {d["kind"] for d in r["decisions"]}
        assert r["score"][0] != r["score"][1] and sum(d["points"] for d in r["drives"] if d["offense"] == 0) == r["score"][0]
    expect(same == 300, f"300 of 300 games with random calls replay exactly ({same}); {ots} went to overtime")
    expect(seen == set(sim.CALLS), f"every kind of call was asked: {sorted(seen)}")
    r1, r2 = sim.play_game(a, b, "x"), sim.play_game(a, b, "x")
    expect(r1["drives"] == r2["drives"], "the same seed and the same calls give the same game")

    # 2. two average teams
    n, pts, drives, ot = 3000, 0, 0, 0
    for seed in range(n):
        r = sim.play_game(team("A"), team("B"), f"avg{seed}")
        pts += sum(r["score"]); drives += len([d for d in r["drives"] if d["calls"]]); ot += r["overtimes"] > 0
    ppg, dpg = pts / (2 * n), drives / (2 * n)
    expect(26.5 <= ppg <= 29.5, f"average teams score {ppg:.1f} points each (real FBS seasons 2004 to 2025: 24.4 to 30.0)")
    expect(10.8 <= dpg <= 12.8, f"average teams get {dpg:.1f} drives each")
    expect(0.02 <= ot / n <= 0.09, f"{100 * ot / n:.1f}% of even games go to overtime")

    # 3. better units win more
    def series(x, y, n=1500):
        w = px = py = 0
        for seed in range(n):
            r = sim.play_game(x, y, f"s{seed}")
            w += r["winner"] == 0; px += r["score"][0]; py += r["score"][1]
        return w / n, px / n, py / n
    w, px, py = series(team("A", off=10), team("B"))
    expect(0.72 <= w <= 0.86 and 35.5 <= px <= 39.5, f"offense +10: wins {100 * w:.0f}%, scores {px:.1f} (average team: about 28)")
    w, px, py = series(team("A", de=10), team("B"))
    expect(0.72 <= w <= 0.86 and 17 <= py <= 21, f"defense +10: wins {100 * w:.0f}%, allows {py:.1f}")
    w, px, py = series(team("A", st=3), team("B"))
    expect(2.0 <= px - py <= 4.5, f"special teams +3: margin {px - py:+.1f} points")
    w3, _, _ = series(team("A", off=10, run=0.48, staff_run=0.48), team("B"))
    w4, _, _ = series(team("A", off=10, run=0.48, staff_run=0.70), team("B"))
    expect(w3 > w4, f"an offense under a staff with its own playbook wins more ({100 * w3:.0f}%) than under a mismatched one ({100 * w4:.0f}%)")

    # 4. a coach whose answers cannot be used
    r = sim.play_game(a, b, 5, BadCoach(), sim.ChartCoach())
    fb = [d for d in r["decisions"] if d["fallback"]]
    expect(len(fb) >= 5 and all(d["team"] == 0 and d.get("fallback_reason") for d in fb), f"{len(fb)} unusable answers were replaced by the chart coach and logged")
    again = sim.replay(a, b, r)
    expect(again["drives"] == r["drives"], "a game with replaced answers replays exactly")

    # 5. stopping, and bad teams
    try:
        sim.play_game(a, b, 5, Quitter(), sim.ChartCoach()); stopped = False
    except sim.StopGame:
        stopped = True
    expect(stopped, "a coach can stop the game")
    broken = team("C"); del broken["staff"]["run_share"]
    try:
        sim.play_game(broken, b, 1); refused = False
    except Exception:
        refused = True
    expect(refused, "a team with a missing number is refused")
    print("all checks passed" if not bad else f"{len(bad)} FAILED")
    sys.exit(1 if bad else 0)


if __name__ == "__main__":
    main()
