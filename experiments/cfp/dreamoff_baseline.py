#!/usr/bin/env python3
"""Free: the real 2005 USC and 2020 Alabama teams in the football engine against 2021 Georgia, 2,000 games each (seeds 0-1999).

  python3 experiments/cfp/dreamoff_baseline.py
"""
import json, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "football"))
from sim import ChartCoach, play_game

GAMES = 2000
pool = {t["key"]: dict(name=t["key"], **t["units"]) for t in json.load(open(os.path.join(HERE, "..", "football", "data", "pool.json")))["teams"]}
for name in ("2005 USC", "2020 Alabama"):
    points = [play_game(pool[name], pool["2021 Georgia"], seed, ChartCoach(), ChartCoach())["score"][0] for seed in range(GAMES)]
    print(f"{name}: {sum(points) / GAMES:.1f} points a game, 50 or more in {sum(p >= 50 for p in points)} of {GAMES}")
