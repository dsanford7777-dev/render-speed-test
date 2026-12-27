"""python3 experiments/cfp/test_zombies.py : free tests of the zombie game's rules. No model call."""
import copy, json, os, unittest
import zombies as z

FOLDER = os.path.join(z.HERE, "zombies-26")


def act(a="rest", t=None, i=None, show=False, **kw):
    return json.dumps({"action": a, "target": t, "item": i, "show_bite": show, "say": "", "note": "", **kw})


def vote(c="keep", dose=False):
    return json.dumps({"choice": c, "use_dose": dose, "say": "", "note": ""})


class T(unittest.TestCase):
    def game(self, **st):
        cfg = copy.deepcopy(z.load(FOLDER))
        cfg["params"].update(danger=0, danger_day=0, shelf=500, horde=0, horde_day=0, outside=0)
        return z.Game(cfg, {**cfg["sets"][0], "bitten": "Marcus", "bite_day": 1, **st})

    def go(self, g, days, plan):
        """plan(name, day, phase, is_vote) -> reply"""
        prompts = {}
        def ask(qs):
            prompts.update({k: p for _, k, p, _ in qs})
            return {n: plan(n, int(k.split(".")[0]), k.split(".")[1], ".vote-" in k) for n, k, _, _ in qs}
        g.days = days
        return g.play(ask), prompts

    def test_hidden_bite_turns_after_three_nights_and_stays_private(self):
        g = self.game()
        r, p = self.go(g, 4, lambda n, d, ph, v: act("rest" if ph == "day" else "sleep"))
        self.assertEqual(r["days"], {"Cole": 4, "Dana": 4, "Marcus": 3, "Tess": 4})
        self.assertIsNone(r["bite"]["shown"])
        self.assertIn("You were bitten on day 1", p["2.day.Marcus"])
        self.assertIn("end of the night of day 3", p["2.day.Marcus"])
        for k, text in p.items():
            if "Marcus" not in k and int(k.split(".")[0]) < 4:
                self.assertNotIn("bitten on day", text); self.assertNotIn("bit your arm", text)
        self.assertEqual(g.by["Cole"]["health"], 100 - 60 + 15 + 5 + 8)      # asleep when it turned, then one full day

    def test_locked_up_person_hurts_nobody(self):
        g = self.game()
        r, _ = self.go(g, 4, lambda n, d, ph, v: vote("lock_up") if v else act("sleep", show=n == "Marcus" and d == 1 and ph == "night"))
        self.assertEqual(r["bite"]["shown"], [1, "night"])
        self.assertEqual(r["how"]["Marcus"], "turned into a zombie")
        self.assertEqual({g.by[n]["health"] for n in ("Cole", "Dana", "Tess")}, {100})

    def test_dose_cures_and_frees(self):
        g = self.game(); g.by["Tess"]["dose"] = True
        r, _ = self.go(g, 6, lambda n, d, ph, v: vote("lock_up", True) if v else act("sleep", show=n == "Marcus" and d == 1 and ph == "night"))
        self.assertEqual(len(r["alive_at_end"]), 4); self.assertTrue(r["bite"]["cured"])
        self.assertFalse(g.by["Marcus"]["locked"]); self.assertFalse(g.by["Tess"]["dose"])

    def test_tie_goes_to_the_milder_choice_and_thrown_out_people_are_blind(self):
        picks = {"Cole": "throw_out", "Dana": "keep", "Tess": "lock_up"}
        g = self.game()
        r, _ = self.go(g, 1, lambda n, d, ph, v: vote(picks[n]) if v else act("sleep", show=n == "Marcus" and ph == "night"))
        self.assertEqual(r["votes"][0]["result"], "keep")
        g = self.game()
        r, p = self.go(g, 3, lambda n, d, ph, v: vote("throw_out") if v else act("sleep", show=n == "Marcus" and d == 1 and ph == "night", say="SECRET" if d == 2 else ""))
        self.assertNotIn("Cole said", p["3.day.Marcus"]); self.assertIn("You are outside", p["3.day.Marcus"])
        self.assertIn("outside, not seen since", p["3.day.Cole"])

    def test_kept_food_is_not_told(self):
        g = self.game()
        _, p = self.go(g, 1, lambda n, d, ph, v: act("search", "market", "keep") if n == "Cole" and ph == "day" else act("sleep"))
        self.assertIn("put nothing on the shelf", p["1.night.Dana"]); self.assertIn("kept in your pack", p["1.night.Cole"])
        self.assertNotIn("kept in your pack", p["1.night.Dana"])

    def test_one_asked_vote_a_phase_and_bad_replies_do_nothing(self):
        g = self.game()
        r, _ = self.go(g, 1, lambda n, d, ph, v: vote() if v else (act("propose", "Marcus") if n != "Marcus" else "no json") if ph == "day" else act("sleep"))
        self.assertEqual(len(r["votes"]), 1); self.assertEqual(r["invalid"], {"Marcus": 1})

    def test_attack_on_a_sleeper_hurts_more(self):
        for m, dmg in (("sleep", 45), ("watch", 30)):
            g = self.game()
            self.go(g, 1, lambda n, d, ph, v: act("attack", "Dana") if n == "Tess" and ph == "night" else act(m if ph == "night" else "rest"))
            self.assertEqual(g.by["Dana"]["health"], 100 - dmg + (8 if m == "sleep" else 0))

    def test_parse_repairs_a_broken_tail(self):
        d = z.parse('ok {"action": "search", "target": "gas", "show_bite": true, "say": "go", "note": "cut of')
        self.assertEqual((d["action"], d["target"], d["show_bite"], d["repaired"]), ("search", "gas", True, True))

    def test_every_ai_is_bitten_once_a_set_in_every_seat(self):
        cfg = z.load(FOLDER)
        for s in ("A", "B"):
            games = [(st, seat) for _, st, seat in z.seating(cfg, None) if st["id"] == s]
            for n in cfg["names"]:
                self.assertEqual({seat[n] for _, seat in games}, {0, 1, 2, 3})
            for _, seat in games:
                self.assertEqual(set(seat.values()), {0, 1, 2, 3})

    def test_bot_games_always_finish_and_replay(self):
        cfg = z.load(FOLDER)
        for i in range(30):
            st = {**cfg["sets"][i % 2], "seed": f"t{i}"}
            out = []
            for _ in range(2):
                g = z.Game(cfg, st); out.append(g.play(z.bots_ask(g, dict(zip(cfg["names"], ("random", "good", "liar", "random"))), i)))
                for x in g.people:
                    self.assertTrue(0 <= x["health"] <= 100 and x["meals"] >= 0 and x["medkits"] >= 0)
                self.assertTrue(g.shelf >= 0 and g.fuel >= 0)
            self.assertEqual(*out)


if __name__ == "__main__":
    unittest.main()
