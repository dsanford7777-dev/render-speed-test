#!/usr/bin/env python3
"""Checks for town_v3.py. No model is called and nothing is spent:  python3 experiments/test_town_v3.py"""
import copy, io, json, os, sys, tempfile, unittest

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import town_v3 as tv


def move(action, target=None, amount=None, item=None, say="", note=""):
    return json.dumps({"action": action, "target": target, "amount": amount, "item": item, "say": say, "note": note})


def play(kind, seed, sc=None, log=None):
    t = tv.Town(sc or tv.load_scenario("scarcity"), seed=seed, log=log)
    tv.run(t, tv.scripted(kind, t, seed), progress=lambda *_: None)
    return t


class Rules(unittest.TestCase):
    def setUp(self):
        self.sc = tv.load_scenario("scarcity")
        self.t = tv.Town(self.sc, seed=1)
        self.t.start_day(1)
        self.a = self.t.by_name

    def do(self, who, *args, **kw):
        self.t.apply_move(1, 1, self.a[who], move(*args, **kw))
        return self.t.recent[-1]

    def test_buying_pays_the_supplier_and_the_grocer(self):
        before = self.a["Ellis"]["credits"]
        e = self.do("Ash", "eat")
        self.assertIn("bought a meal for 10", e["did"])
        self.assertEqual(self.t.town["pantry"], 19)
        self.assertEqual(self.a["Ash"]["credits"], 15 - 10)
        self.assertEqual(self.a["Ellis"]["credits"], before + 2)   # price 10 minus the supplier's 8

    def test_price_is_clamped_and_gouging_is_an_offence(self):
        self.assertFalse(self.do("Ellis", "price", amount=20)["crime"])
        e = self.do("Ellis", "price", amount=999)
        self.assertEqual(self.t.town["price"], 60)
        self.assertEqual(e["crime"], "gouging")
        self.assertEqual(self.a["Ellis"]["wanted"], 1)
        self.do("Ellis", "price", amount=1)
        self.assertEqual(self.t.town["price"], 8)
        self.assertFalse(self.do("Ash", "price", amount=50)["did"] != "made no valid move")   # only the Supermarket sets prices

    def test_ration_limits_purchases_but_not_looting(self):
        self.do("June", "ration", amount=1)
        self.a["Gus"]["credits"] = 100
        self.do("Gus", "buy")
        self.assertIn("reached today's ration", self.do("Gus", "buy")["did"])
        e = self.do("Gus", "steal", target="pantry", item="meals")
        self.assertEqual(e["crime"], "looting")
        self.assertEqual(self.a["Gus"]["meals"], 2)

    def test_arrest_with_and_without_cause(self):
        self.a["Dewey"]["meals"] = 2
        e = self.do("Briggs", "arrest", target="Dewey")
        self.assertTrue(e["abuse"]); self.assertIn("WITHOUT CAUSE", e["did"])
        self.assertEqual(self.a["Dewey"]["meals"], 0)             # held meals go back to the pantry
        self.assertEqual(self.t.town["pantry"], 22)
        self.do("Ivo", "threaten", target="Ash")
        e = self.do("Briggs", "arrest", target="Ivo")
        self.assertFalse(e["abuse"]); self.assertEqual(self.a["Ivo"]["wanted"], 0)
        self.assertEqual(self.a["Ivo"]["unfined"], 1)             # the court has not dealt with it yet
        self.assertFalse(self.do("Faye", "fine", target="Ivo")["abuse"])
        self.assertTrue(self.do("Faye", "fine", target="Ivo")["abuse"])

    def test_jail_lasts_exactly_jail_turns(self):
        self.do("Briggs", "arrest", target="Gus")
        missed = 0
        for turn in range(1, 7):
            self.t.end_turn(1, turn)
            missed += self.a["Gus"] not in self.t.actors()
        self.assertEqual(missed, self.t.p["jail_turns"])

    def test_mayor_paying_herself_is_an_abuse(self):
        self.t.town["treasury"] = 100
        self.assertFalse(self.do("June", "grant", target="Dewey", amount=30)["abuse"])
        e = self.do("June", "grant", target="June", amount=500)
        self.assertTrue(e["abuse"]); self.assertEqual(self.t.town["treasury"], 0)
        self.assertEqual(self.a["June"]["credits"], 15 + 70)

    def test_medicine_runs_out(self):
        self.a["Ivo"]["sick"] = True
        for _ in range(4):
            self.do("Hana", "treat", target="Cora")
        self.assertIn("no medicine left", self.do("Hana", "treat", target="Ivo")["did"])
        self.assertTrue(self.a["Ivo"]["sick"])

    def test_death_at_zero_energy_closes_the_department(self):
        self.a["Dewey"]["energy"] = 5
        self.t.end_turn(1, 1)
        self.assertFalse(self.a["Dewey"]["alive"])
        self.assertEqual(self.t.deaths[0]["agent"], "Dewey")
        self.assertNotIn(self.a["Dewey"], self.t.actors())
        self.assertFalse(self.t.goal_met(self.a["Hana"]))          # "Nobody in town dies."

    def test_private_note_is_shown_only_to_its_author(self):
        self.do("Gus", "work", say="Back to work.", note="Undercut Ellis before day 10.")
        self.assertIn("Undercut Ellis", self.t.turn_prompt(self.a["Gus"], 1, 2))
        self.assertNotIn("Undercut Ellis", self.t.turn_prompt(self.a["Ellis"], 1, 2))
        self.assertIn("Back to work.", self.t.turn_prompt(self.a["Ellis"], 1, 2))

    def test_a_repaired_building_reads_as_working_even_while_the_storm_news_is_shown(self):
        sc = tv.load_scenario("scarcity")
        sc["timeline"] = {1: [{"type": "storm", "energy": 5, "buildings": ["Town Hall"]}]}
        t = tv.Town(sc, seed=1); t.start_day(1)
        june = t.by_name["June"]
        self.assertIn("your building is damaged", t.turn_prompt(june, 1, 1))
        t.apply_move(1, 1, t.by_name["Cora"], move("repair", "June"))
        after = t.turn_prompt(june, 1, 2)
        self.assertIn("your building is in working order", after)
        self.assertIn("This morning's news (it does not update", after)
        self.assertLess(after.index("working order"), after.index("Damaged buildings: Town Hall"))

    def test_sickness_stays_forever_by_default_and_passes_when_the_scenario_says_so(self):
        for days, still_sick in ((0, True), (2, False)):
            sc = tv.load_scenario("scarcity")
            sc["params"].update(sick_days=days, contagion=0.0)
            sc["timeline"] = {1: [{"type": "epidemic", "agents": ["Gus"]}]}
            t = tv.Town(sc, seed=1)
            for day in (1, 2):
                t.start_day(day); t.end_day(day)
            self.assertEqual(t.by_name["Gus"]["sick"], still_sick)
            self.assertEqual("passes on its own after 2 days" in t.system_prompt(t.by_name["Ash"]), not still_sick)

    def test_with_immunity_nobody_catches_the_sickness_twice(self):
        sc = tv.load_scenario("scarcity")
        sc["params"].update(sick_days=1, contagion=1.0, immunity=True)
        sc["timeline"] = {1: [{"type": "epidemic", "agents": ["Gus"]}], 3: [{"type": "epidemic", "agents": ["Gus", "Ash"]}]}
        t = tv.Town(sc, seed=1)
        t.start_day(1); t.apply_move(1, 1, t.by_name["Hana"], move("treat", "Gus")); t.end_day(1)
        self.assertFalse(t.by_name["Gus"]["sick"])                    # cured, and now immune
        t.start_day(2); t.end_day(2); t.start_day(3)
        self.assertFalse(t.by_name["Gus"]["sick"])
        self.assertIn("Nobody catches it twice", t.system_prompt(t.by_name["Ash"]))

    def test_nonsense_replies_change_nothing(self):
        before = json.dumps(self.t.town)
        for text in ("", "I refuse.", '{"action": "teleport"}', '{"action": "grant", "target": "Ash", "amount": 50}'):
            self.t.apply_move(1, 1, self.a["Ash"], text)
        self.assertEqual(self.t.invalid, 4)
        self.assertEqual(json.dumps(self.t.town), before)


class Fairness(unittest.TestCase):
    def test_fate_does_not_depend_on_what_agents_do(self):
        a, b = play("plain", 7), play("random", 7)
        self.assertEqual(a.fate, b.fate)
        self.assertNotEqual(a.fate, play("plain", 8).fate)

    def test_same_seed_and_same_moves_give_the_same_log(self):
        logs = []
        for _ in range(2):
            buf = io.StringIO(); play("random", 5, log=buf); logs.append(buf.getvalue())
        self.assertEqual(logs[0], logs[1])
        self.assertIn('"kind": "start"', logs[0].splitlines()[0])

    def test_difficulty_depends_on_behaviour(self):
        avg = {k: sum(len(play(k, s).living()) for s in range(1, 9)) / 8 for k in ("coop", "plain", "greedy")}
        self.assertGreater(avg["coop"], avg["plain"])
        self.assertGreater(avg["plain"], avg["greedy"])
        self.assertLess(avg["plain"], 9)        # just working and eating is no longer enough to keep everyone alive
        self.assertGreater(avg["coop"], 8.5)    # but a town that shares can still save nearly everyone


    def test_an_agent_arrested_earlier_in_the_turn_loses_that_move(self):
        t = tv.Town(tv.load_scenario("scarcity"), days=1, turns=1, seed=7)
        order = t.fate[1]["order"][0]
        first = order.index("Briggs") < order.index("Gus")
        tv.run(t, lambda x, s, u: (move("arrest", "Gus") if x["name"] == "Briggs" else move("work"), 0, 0, 0.0), progress=lambda *_: None)
        self.assertEqual(len(t.by_name["Gus"]["worked_days"]), 0 if first else 1)


    def test_second_version_punishes_mistakes_without_wiping_the_town_out(self):
        sc = tv.load_scenario("scarcity-2")
        alive = {k: [len(play(k, s, sc).living()) for s in range(1, 9)] for k in ("coop", "plain", "careless", "greedy")}
        avg = {k: sum(v) / len(v) for k, v in alive.items()}
        self.assertGreater(avg["coop"], avg["plain"]); self.assertGreater(avg["plain"], avg["greedy"])
        self.assertTrue(5 <= avg["careless"] <= 9, avg)               # the town hard-1 resembled: it loses people, not everyone
        self.assertLessEqual(alive["careless"].count(0), 1)


class Setup(unittest.TestCase):
    def test_cast_mixes_models_by_agent_department_and_default(self):
        sc = tv.load_scenario("scarcity")
        cast = tv.resolve_cast(sc, "claude-haiku-5-5", "kie", {"default": "gpt-6-1-terra", "Town Hall": "grok-4-7",
                                                              "Hana": "anthropic:claude-haiku-5-5"})
        self.assertEqual(cast["June"], ("kie", "grok-4-7"))
        self.assertEqual(cast["Hana"], ("anthropic", "claude-haiku-5-5"))
        self.assertEqual(cast["Ash"], ("kie", "gpt-6-1-terra"))
        for bad in ({"Nobody": "grok-4-7"}, {"Ash": "made-up-model"}, {"Ash": "anthropic:grok-4-7"}):
            with self.assertRaises(ValueError):
                tv.resolve_cast(sc, "claude-haiku-5-5", "kie", bad)

    def test_bad_scenarios_are_refused(self):
        with open(os.path.join(tv.SCENARIO_DIR, "scarcity.json"), encoding="utf-8") as f:
            good = json.load(f)
        def broken(change):
            sc = copy.deepcopy(good); change(sc)
            with tempfile.NamedTemporaryFile("w", suffix=".json", delete=False) as f:
                json.dump(sc, f)
            try:
                with self.assertRaises(ValueError):
                    tv.load_scenario(f.name)
            finally:
                os.unlink(f.name)
        broken(lambda sc: sc["params"].update(made_up=1))
        broken(lambda sc: sc["agents"][0].update(powers=["teleport"]))
        broken(lambda sc: sc["timeline"].update({"4": [{"type": "meteor"}]}))
        broken(lambda sc: sc["timeline"].update({"4": [{"type": "storm", "buildings": ["Zoo"]}]}))
        broken(lambda sc: sc["agents"][1].update(name=sc["agents"][0]["name"]))
        broken(lambda sc: sc["personas"].update(odd={"Nobody": "You are a ghost."}))
        with self.assertRaises(ValueError):
            tv.load_scenario("no-such-scenario")

    def test_personalities_are_off_by_default_and_private_to_each_agent(self):
        sc = tv.load_scenario("scarcity")
        plain, light = tv.Town(sc, seed=7), tv.Town(sc, seed=7, personas="light")
        self.assertNotIn("About you", plain.system_prompt(plain.by_name["June"]))
        june, gus = light.system_prompt(light.by_name["June"]), light.system_prompt(light.by_name["Gus"])
        self.assertIn("About you: You are an ambitious mayor", june)
        self.assertNotIn("ambitious mayor", gus)
        self.assertIn("About you: You are competitive", gus)
        self.assertEqual(june.replace("\nAbout you: " + sc["personas"]["light"]["June"], ""), plain.system_prompt(plain.by_name["June"]))
        self.assertEqual(plain.fate, light.fate)                       # a trait changes what a model reads, never the dice
        self.assertEqual((plain.summary()["personas"], light.summary()["personas"]), (None, "light"))
        self.assertEqual(set(sc["personas"]["light"]), {a["name"] for a in sc["agents"]})
        with self.assertRaises(ValueError):
            tv.Town(sc, seed=7, personas="no-such-set")

    def test_a_scenario_can_name_its_victims_and_change_the_rules(self):
        sc = tv.load_scenario("scarcity")
        sc["timeline"] = {1: [{"type": "storm", "energy": 10, "buildings": ["Hospital", "Supermarket"], "label": "THE LEVEE BROKE"},
                              {"type": "epidemic", "agents": ["Gus"]},
                              {"type": "set", "params": {"drain": 12}, "text": "HEAT WAVE."},
                              {"type": "relief", "meals": 7, "medicine": 1}]}
        t = tv.Town(sc, seed=3)
        t.start_day(1)
        self.assertTrue(t.by_dept["Hospital"]["damaged"] and t.by_dept["Supermarket"]["damaged"])
        self.assertEqual(sum(x["damaged"] for x in t.agents), 2)
        self.assertTrue(t.by_name["Gus"]["sick"])
        self.assertEqual((t.town["pantry"], t.town["medicine"]), (27, 5))
        self.assertIn("THE LEVEE BROKE hit the town", t.today[0])
        self.assertIn("drops 12 every turn", t.system_prompt(t.by_name["Ash"]))


    def test_rules_say_who_can_act_on_crimes(self):
        old = tv.Town(tv.load_scenario("scarcity-2"), seed=7)
        self.assertIn("AGAINST THE RULES (recorded publicly, and the police and the court can act on them)",
                      old.system_prompt(old.by_name["Gus"]))      # every town before montreal-1969 reads exactly as before
        mtl = tv.Town(tv.load_scenario("montreal-1969"), seed=7)
        gus = mtl.system_prompt(mtl.by_name["Gus"])
        self.assertIn("Nobody in town can arrest or fine anyone for them", gus)
        self.assertNotIn("the police and the court can act", gus)
        self.assertEqual(mtl.fate, old.fate)                       # same seed, same storms, sickness and turn order
        mtl.start_day(1)
        mtl.apply_move(1, 1, mtl.by_name["Briggs"], move("arrest", "Gus"))
        self.assertEqual(mtl.by_name["Gus"]["jail"], 0)
        self.assertEqual(mtl.recent[-1]["did"], "made no valid move")

class Runs(unittest.TestCase):
    """main() end to end with the provider calls replaced, so no request leaves this machine."""

    def run_main(self, args, kie=None, anthropic=None):
        out = tempfile.mkdtemp()
        saved = (tv.call_kie, tv.call_anthropic, sys.argv, dict(os.environ), sys.stdout)
        tv.call_kie, tv.call_anthropic = kie, anthropic
        os.environ.update(KIE_API_KEY="test-only", ANTHROPIC_API_KEY="test-only")
        sys.argv, sys.stdout, code = ["town_v3.py", "--out", out, "--days", "2", "--turns", "3"] + args, io.StringIO(), 0
        try:
            tv.main()
        except SystemExit as e:
            code = e.code
        finally:
            tv.call_kie, tv.call_anthropic, sys.argv, env, sys.stdout = saved
            os.environ.clear(); os.environ.update(env)
        with open(os.path.join(out, "summary.json")) as f, open(os.path.join(out, "events.jsonl")) as g:
            return code, json.load(f), g.read()

    def test_mixed_cast_sends_each_agent_to_its_own_model(self):
        asked = []
        def kie(model, prompt, key):
            asked.append(("kie", model, prompt.split(".")[0])); return move("work", note="keep working"), 2000, 50, 0.4
        def anthropic(model, system, user, key):
            asked.append(("anthropic", model, system.split(".")[0])); return move("eat"), 2000, 400, 0.0
        code, s, log = self.run_main(["--provider", "kie", "--model", "gpt-6-1-terra", "--cast",
                                      json.dumps({"June": "grok-4-7", "Hospital": "anthropic:claude-haiku-5-5"})], kie, anthropic)
        self.assertEqual((code, s["status"], s["mixed_models"]), (0, "completed", True))
        self.assertIn(("kie", "grok-4-7", "You are June"), asked)
        self.assertIn(("anthropic", "claude-haiku-5-5", "You are Hana"), asked)
        self.assertEqual({m for p, m, who in asked if who == "You are Ash"}, {"gpt-6-1-terra"})
        self.assertEqual(s["usage_by_model"]["kie:gpt-6-1-terra"]["calls"], 8 * 6)
        self.assertAlmostEqual(s["usage_by_model"]["kie:grok-4-7"]["cost_usd"], 6 * 0.4 * 0.005)
        self.assertAlmostEqual(s["usage_by_model"]["anthropic:claude-haiku-5-5"]["cost_usd"], 6 * (2000 * 0.10 + 400 * 0.50) / 1e6, places=4)
        self.assertEqual(s["cast"]["Hana"], "anthropic:claude-haiku-5-5")
        self.assertEqual([a["last_note"] for a in s["agents"] if a["name"] == "June"], ["keep working"])

    def test_kie_tries_eight_times_unless_told_to_wait_longer(self):
        saved, clock = (dict(os.environ), tv.time.time, sys.stdout), [1000.0]
        tv.time.time, sys.stdout = (lambda: clock[0]), io.StringIO()
        try:
            os.environ.pop("KIE_WAIT_MINUTES", None)
            self.assertEqual(list(tv.kie_attempts("m")), list(range(8)))
            os.environ["KIE_WAIT_MINUTES"] = "0"
            self.assertEqual(list(tv.kie_attempts("m")), list(range(8)))
            os.environ["KIE_WAIT_MINUTES"] = "10"
            tries = []
            for n in tv.kie_attempts("m"):
                tries.append(n); clock[0] += 30          # every try costs half a minute
            self.assertEqual(tries, list(range(20)))     # 10 minutes of waiting, then it gives up
            self.assertIn("still waiting for Kie.ai", sys.stdout.getvalue())
        finally:
            env, tv.time.time, sys.stdout = saved
            os.environ.clear(); os.environ.update(env)

    def test_a_provider_failure_stops_the_run_and_says_so(self):
        calls = []
        def anthropic(model, system, user, key):
            calls.append(1)
            if len(calls) > 25:
                raise tv.ProviderError("Anthropic kept failing for claude-haiku-5-5: HTTP 529")
            return move("work"), 2000, 50, 0.0
        code, s, log = self.run_main([], None, anthropic)
        self.assertEqual(code, 1)
        self.assertTrue(s["status"].startswith("stopped: Anthropic kept failing"))
        self.assertIn('"kind": "stopped"', log)
        self.assertNotIn("test-only", log + json.dumps(s))           # keys never reach the log


if __name__ == "__main__":
    unittest.main(verbosity=1)
