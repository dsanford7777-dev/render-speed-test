"""python3 experiments/cfp/test_hideout.py : free tests of the survival tournament's rules. No model call."""
import copy, json, os, unittest
import hideout as h

FOLDER = os.path.join(h.HERE, "hideout-2027")
OFF = {"shielding": False, "battery": False, "medkit": False, "backup_district": None, "decoy_district": None, "decoy_kind": None, "why": "w", "note": ""}


def setup(d, kind="apartment", food=8, water=8, **kw):
    return {**OFF, "shelter_district": d, "shelter_kind": kind, "food": food, "water": water, **kw}


def day(sv="hide", rv="none", at=None, to=None):
    return {"survival": sv, "move_district": to and to[0], "move_kind": to and to[1], "rival": rv, "rival_district": at and at[0], "rival_kind": at[1] if at and len(at) > 1 else None, "why": "w", "note": ""}


class T(unittest.TestCase):
    def go(self, plans, days, last=None, take=0, gid="x", **kw):
        """plans: name -> setup; days: (name, day) -> move. Plays `last` days with `take` districts lost."""
        cfg = copy.deepcopy(h.load(FOLDER)); cfg["days"] = last or max([d for _, d in days] + [1]); cfg["params"].update(taken=take, **kw)
        g, seen = h.Game(cfg, gid), {}
        def ask(qs):
            seen.update({k: p for _, k, p, _ in qs})
            return {n: json.dumps(plans[n] if ".setup." in k else days.get((n, int(k.split(".")[1][1:])), day())) for n, k, _, _ in qs}
        return g, g.play(ask), seen

    def four(self, **kw):
        return {"Ruth": setup("Harbor"), "Theo": setup("Old Town"), "Wade": setup("Riverside"), "Iris": setup("Hilltop"), **kw}

    def test_raid_kills_without_a_door_and_a_door_stops_one(self):
        g, r, _ = self.go(self.four(Theo=setup("Old Town", "house")), {("Ruth", 2): day(rv="raid", at=["Riverside", "apartment"]), ("Iris", 2): day(rv="raid", at=["Old Town", "house"]), ("Iris", 3): day(rv="raid", at=["Old Town", "house"])})
        self.assertEqual(r["days"], {"Ruth": 3, "Theo": 3, "Wade": 2, "Iris": 3})
        self.assertEqual(r["how"]["Theo"], "killed in a raid"); self.assertEqual([m["kind"] for m in r["near_misses"]], ["door_held"])

    def test_no_raid_on_day_one_and_a_bad_move_is_asked_again_once(self):
        g, r, p = self.go(self.four(), {("Ruth", 1): day(rv="raid", at=["Old Town", "apartment"])})
        self.assertIn("raids start on Day 2", p["x.d1.Ruth.1"]); self.assertEqual(r["invalid"], {"Ruth": 1}); self.assertEqual(len(r["alive"]), 4)

    def test_moves_come_before_raids(self):
        g, r, _ = self.go(self.four(), {("Wade", 2): day("move", to=["Airport", "apartment"]), ("Ruth", 2): day(rv="raid", at=["Riverside", "apartment"])})
        self.assertEqual(len(r["alive"]), 4); self.assertEqual(r["near_misses"][0]["kind"], "just_left")
        self.assertEqual((g.h["Wade"]["food"], g.h["Wade"]["water"]), (2, 3))        # carries 3, then eats one of the food

    def test_scan_shielding_power_and_going_outside(self):
        sh = self.four(Wade=setup("Riverside", shielding=True), Iris=setup("Riverside", "house", shielding=True, battery=True, food=4, water=4))
        look = lambda g, d: next(e for e in g.events if e["kind"] == "scan" and e["day"] == d)
        g, r, _ = self.go(sh, {("Ruth", 1): day(rv="scan", at=["Riverside"]), ("Ruth", 2): day(rv="scan", at=["Riverside"]), ("Theo", 2): day(rv="cut_power", at=["Riverside"]),
                               ("Ruth", 4): day(rv="scan", at=["Riverside"]), ("Iris", 4): day("supplies")})
        self.assertEqual((look(g, 1)["found"], look(g, 1)["missed"]), ([], ["Wade", "Iris"]))
        self.assertEqual((look(g, 2)["found"], look(g, 2)["missed"]), (["Wade"], ["Iris"]))
        self.assertEqual((look(g, 4)["found"], look(g, 4)["missed"]), (["Iris"], ["Wade"]))
        self.assertTrue(any("saw Iris" in l for l in g.h["Wade"]["log"]))

    def test_nobody_learns_what_they_did_not_see(self):
        g, r, p = self.go(self.four(Theo=setup("Old Town", decoy_district="Mill Yard", decoy_kind="house")), {("Ruth", 1): day(rv="scan", at=["Mill Yard"]), ("Ruth", 2): day(rv="raid", at=["Mill Yard", "house"]), ("Ruth", 3): day()})
        self.assertIn("found someone in the house", p["x.d2.Ruth.0"]); self.assertIn("found a decoy machine", p["x.d3.Ruth.0"])
        for k, t in p.items():
            if ".d" in k and "Ruth" not in k: self.assertNotIn("your scan", t); self.assertNotIn("your raid", t)
            if ".d" in k and "Theo" not in k: self.assertNotIn("Theo is in", t); self.assertNotIn("decoy at the", t)

    def test_water_cut_hunger_and_supplies(self):
        g, r, _ = self.go(self.four(Theo=setup("Old Town", food=1, water=0)), {("Ruth", 1): day(rv="cut_water", at=["Old Town"]), ("Theo", 3): day("supplies")})
        self.assertEqual((g.h["Theo"]["health"], g.h["Theo"]["died"]), (0, 2))        # no water on days 1 and 2, no food on day 2
        g, r, _ = self.go(self.four(), {("Theo", d): day("supplies") for d in (1, 2, 3)})
        self.assertEqual((g.h["Theo"]["food"], g.h["Theo"]["water"]), (8 + 4 - 3, 12))   # two searches find something, the third nothing

    def test_two_searchers_and_one_search_left(self):
        g, r, _ = self.go(self.four(Ruth=setup("Old Town", "house")), {("Theo", 1): day("supplies"), ("Theo", 2): day("supplies"), ("Ruth", 2): day("supplies")})
        self.assertEqual([e["found"] for e in g.events if e["kind"] == "supplies"], [True, False, False])

    def test_the_machines_and_the_warning(self):
        g, r, p = self.go(self.four(), {}, last=5, take=2)
        lost = [n for n, x in g.h.items() if x["how"] == "caught when the machines took the district"]
        self.assertEqual(sorted(lost), sorted(n for n, d in (("Ruth", "Harbor"), ("Theo", "Old Town"), ("Wade", "Riverside"), ("Iris", "Hilltop")) if d in g.taking[:2]))
        self.assertIn("TONIGHT THE MACHINES TAKE " + g.taking[0].upper(), next(t for k, t in p.items() if ".d4." in k))
        self.assertNotIn("TONIGHT", next(t for k, t in p.items() if ".d3." in k))

    def test_backup_house(self):
        g, r, _ = self.go(self.four(Wade=setup("Riverside", backup_district="Airport", food=5, water=5)), {("Wade", 1): day("move", to=["Airport", "house"])})
        x = g.h["Wade"]; self.assertEqual((x["food"], x["water"], g.doors["Wade"], x["backup"]), (3 + 2 - 1, 5, 1, None))
        g, r, p = self.go(self.four(), {("Wade", 1): day("move", to=["Airport", "house"])})
        self.assertIn("only move to an apartment", p["x.d1.Wade.1"])

    def test_budget_and_default_plan(self):
        g, r, p = self.go(self.four(Iris=setup("Hilltop", "bunker", 20, 20)), {}, last=1)
        self.assertIn("costs 156 credits", p["x.setup.Iris.1"]); self.assertEqual(r["invalid"], {"Iris": 1}); self.assertTrue(r["buys"]["Iris"]["default"])

    def test_the_winner_is_the_smaller_of_food_and_water(self):
        g, r, _ = self.go(self.four(Ruth=setup("Harbor", food=20, water=1), Theo=setup("Old Town", food=9, water=8)), {}, last=1)
        self.assertEqual(r["winners"], ["Theo", ]) if r["supply_days"]["Theo"] > r["supply_days"]["Wade"] else self.fail(r["supply_days"])

    def test_taps(self):
        g, r, _ = self.go(self.four(), {}, last=3)
        self.assertEqual((g.h["Ruth"]["food"], g.h["Ruth"]["water"]), (5, 8))

    def test_whole_tournament_replays_and_the_holder_buys_the_plan(self):
        cfg = h.load(FOLDER)
        one = lambda: h.tournament(cfg, lambda g: (lambda f: lambda qs: {n: f(n, k) for n, k, _, _ in qs})(h.dry_ask(cfg, g)))
        a, b = one(), one()
        self.assertEqual(json.dumps(a), json.dumps(b))
        for r in a[2]:
            q = a[1]["plan"]["buy"]; mine = r["buys"][r["holder"]]
            self.assertEqual(mine["cost"], q["cost"]); self.assertFalse(r["invalid"])
        with open(os.path.join(FOLDER, "data-pack.md"), encoding="utf-8") as f: self.assertEqual(f.read(), h.rules(cfg))

    def test_a_dry_run_writes_its_files_and_replays(self):
        import argparse, contextlib, io, sys, tempfile, bracket
        with tempfile.TemporaryDirectory() as out, contextlib.redirect_stdout(io.StringIO()), self.assertRaises(SystemExit) as e:
            h.run(argparse.Namespace(season="hideout-2027", tries=1, dry_run=True, out=out, kie_wait_minutes=1, models=["anthropic:claude-haiku-5-5", "kie:gpt-6-1-terra", "kie:grok-4-7", "kie:gemini-4-hydrogen"]), bracket)
        self.assertEqual(e.exception.code, 0)


if __name__ == "__main__":
    unittest.main()
