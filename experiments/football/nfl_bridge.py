#!/usr/bin/env python3
"""The one assumption of the college vs NFL game: how much better an average NFL team is than an average FBS team.

No box score gives that number. It is taken from the one published line that can be sourced: in November 2016
handicapper Danny Sheridan, asked by Paul Finebaum, made the Cleveland Browns 27-point favourites over Alabama on a
neutral field (CBS Sports, Nov 15 2016; Fox Sports, Nov 16 2016). Both were 2016 teams.

    python3 experiments/football/nfl_bridge.py            finds the constant and writes data/nfl-bridge.json
    python3 experiments/football/nfl_bridge.py 2017 cleveland-browns 2017 333
                                                          also prints that NFL team (bridged) against that college team

Method: the 2016 Browns are rated against the NFL average (nfl_build.py), 2016 Alabama against the FBS average
(pool.py). A constant is added to the Browns, half to the offense and half to the defense, and the pair is played
GAMES times with the built-in chart coaches on both sides. The constant kept is the one at which the Browns' average
winning margin is 27.0 (found by bisection, then rounded to a whole point, like the line itself). Special teams and the staff's third-down
rating get nothing added. The same constant is then used for any NFL team: it is a statement about the two levels, not
about one team. It depends on sim.py's numbers: run this again if the engine changes.

Cross-check only (not fitted): NFL.com reported in December 2016 that WhatIfSports simulated the same pair 1,001 times;
the Browns won 93.9% with an average score of 33-14.
"""
import copy, json, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import pool, sim

GAMES, LINE = 2000, 27.0


def nfl_card(slug):
    return json.load(open(os.path.join(HERE, "nfl_teams", slug + ".json"), encoding="utf-8"))["card_vs_avg_nfl_team"]


def bridged(card, constant):
    c = copy.deepcopy(card)
    c["offense"]["rating"] = round(c["offense"]["rating"] + constant / 2, 1)
    c["defense"]["rating"] = round(c["defense"]["rating"] + constant / 2, 1)
    return c


def series(nfl, college, games=GAMES):
    """Chart coaches on both sides, seeds 1..games. Returns the NFL team's view."""
    margin = wins = pf = pa = 0
    for seed in range(1, games + 1):
        a, b = sim.play_game(nfl, college, seed)["score"]
        margin += a - b; pf += a; pa += b; wins += a > b
    return {"games": games, "nfl_win_pct": round(100 * wins / games, 1), "average_margin": round(margin / games, 2),
            "average_score": [round(pf / games, 1), round(pa / games, 1)]}


def find(nfl, college):
    lo, hi = 0.0, 120.0
    for _ in range(12):
        mid = (lo + hi) / 2
        if series(bridged(nfl, mid), college, 600)["average_margin"] < LINE:
            lo = mid
        else:
            hi = mid
    return float(round((lo + hi) / 2))      # a whole point, like the line itself: so half of it keeps the ratings at one decimal


if __name__ == "__main__":
    rows = pool.standings()
    browns16, bama16 = nfl_card("2016-cleveland-browns"), pool.sim_team(pool.team(rows, 2016, 333))
    constant = find(browns16, bama16)
    out = {"what": "Average NFL team minus average FBS team, in the simulator's points per game. Built by nfl_bridge.py.",
           "constant": constant, "added_to": "half to the NFL offense, half to the NFL defense",
           "fitted_to": {"line": "Browns -27 over Alabama, neutral field", "by": "Danny Sheridan, asked by Paul Finebaum",
                         "sources": ["CBS Sports, Nov 15 2016", "Fox Sports, Nov 16 2016"], "teams": ["2016 Cleveland Browns", "2016 Alabama"]},
           "check_2016": series(bridged(browns16, constant), bama16),
           "cross_check_not_fitted": "WhatIfSports, 1,001 games (NFL.com, Dec 2016): Browns won 93.9%, average score 33-14",
           "sensitivity": {str(c): series(bridged(browns16, c), bama16, 1000) for c in (constant - 10, constant + 10)},
           "engine_params": sim.P}
    json.dump(out, open(os.path.join(HERE, "data", "nfl-bridge.json"), "w", encoding="utf-8"), indent=1)
    print(f"constant {constant}: 2016 Browns vs 2016 Alabama over {GAMES} games: {out['check_2016']}")
    print("ten points either way:", out["sensitivity"])
    if len(sys.argv) == 5:
        nfl = bridged(nfl_card(f"{sys.argv[1]}-{sys.argv[2]}"), constant)
        college = pool.sim_team(pool.team(rows, int(sys.argv[3]), int(sys.argv[4])))
        print(nfl["name"], "vs", college["name"], series(nfl, college))
        print(json.dumps(nfl))
