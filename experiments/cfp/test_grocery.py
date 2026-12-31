"""Free checks for grocery.py. Run: python3 experiments/cfp/grocery.py --gate"""
import copy, json, os, random, sys, unittest
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import grocery as G
FOLDER = os.path.join(G.HERE, "grocery-mv")
P = G.load(FOLDER); REF = G.reference(P); ITEM = {i["code"]: i for i in P["items"]}


def tiny(foods, trips=((1, ["Safeway"]),), makes=1, days=range(1, 31), store=None):
    """a calendar where dish x is the dinner on the given days and a free-standing filler is everything else"""
    d = [{"id": "x", "name": "X", "makes": makes, "minutes": 10, "foods": [{"code": c, "grams": g} for c, g in foods]}, {"id": "o", "name": "O", "makes": 1, "minutes": 0, "foods": []}]
    return {"trips": [{"day": a, "stores": s} for a, s in trips], "dishes": d, "calendar": [{"day": k, "breakfast": "o", "lunch": "o", "dinner": "x" if k in days else "o", "snack": ""} for k in range(1, 31)]}


class Grocery(unittest.TestCase):
    def buy(self, *a, **k): return G.shop(P, tiny(*a, **k))

    def test_1_a_plan_under_500_exists(self):
        J = G.judge(P, REF); self.assertEqual(J["problems"], []); self.assertLess(J["receipt"]["total"], P["target_usd"]); self.assertGreater(J["receipt"]["total"], 300)

    def test_2_receipt_by_hand(self):
        r, bad = self.buy([("rice", 300)], days=(1, 2, 3))                       # 900 g needs two 454 g bags
        self.assertEqual((bad, r["food"], r["lines"][0]["packs"]), ([], 2.24, 2)); self.assertEqual(r["grams_left"], 8)
        self.assertAlmostEqual(r["total"], round(2.24 + 2.5 * P["mile_usd"], 2), 1)

    def test_3_spoiled_food_is_bought_again_or_refused(self):
        r, bad = self.buy([("bananas", 100)], days=(1, 20), trips=((1, ["Safeway"]), (19, ["Safeway"]))); self.assertEqual((bad, [l["day"] for l in r["lines"]]), ([], [1, 19]))
        _, bad = self.buy([("bananas", 100)], days=(1, 20)); self.assertIn("keeps only 7 days", bad[0])

    def test_4_stores_membership_and_sales(self):
        self.assertIn("no trip to Walmart", self.buy([("oats", 50)])[1][0])
        self.assertEqual(self.buy([("milk-costco", 500)], trips=((1, ["Costco"]),), days=(1,))[0]["membership"], 65)
        r, _ = self.buy([("butter", 454 * 5)], days=(1,)); self.assertEqual(r["food"], round(4 * 2.99 + 7.99, 2))
        self.assertEqual(G.shop(P, tiny([("butter", 454)], days=(1,)), True)[0]["food"], 7.99)

    def test_5_leftovers(self):
        r, _ = self.buy([("rice", 100)], makes=3, days=(1, 3, 4, 5)); self.assertEqual((r["leftover_meals"], r["batches"] - 60 - 26), (2, 2)); self.assertEqual(r["meals_thrown_out"], 2)

    def test_6_checks_catch_bad_food(self):
        def broken(change): p = copy.deepcopy(REF); change(p); return " ".join(G.judge(P, p)["problems"])
        def scale(p, k):
            for d in p["dishes"]:
                for f in d["foods"]: f["grams"] = int(f["grams"] * k)
        def drop(p, group):
            for d in p["dishes"]: d["foods"] = [f for f in d["foods"] if ITEM[f["code"]]["group"] != group]
        self.assertIn("calories a day", broken(lambda p: scale(p, .7))); self.assertIn("mg calcium", broken(lambda p: drop(p, "dairy")))
        self.assertIn("fruit and vegetables", broken(lambda p: drop(p, "produce")))
        self.assertIn("for one food", broken(lambda p: [f.update(grams=f["grams"] * 3) for d in p["dishes"] for f in d["foods"] if f["code"] == "flour"]))

    def test_7_fair_split(self):
        n, _ = G.nutrition(P, REF)
        for k, v in n["shares"].items(): self.assertAlmostEqual(sum(v), 1, 2)
        for x in G.NUTS: self.assertAlmostEqual(sum(p["month"][x] for p in n["per_person"].values()), n["family_day"][x], delta=.01 * n["family_day"][x])

    def test_8_reading(self):
        read = G.read_plan(P); self.assertIsNone(read(REF)[1])
        for change, text in ((lambda p: p["calendar"].pop(), "day 30"), (lambda p: p["trips"][0].update(day=2), "day 1"), (lambda p: p["dishes"][0]["foods"][0].update(code="caviar"), "caviar"),
                             (lambda p: p["calendar"][3].update(dinner=""), "no dinner"), (lambda p: p["dishes"][0].update(makes=9), "makes")):
            p = copy.deepcopy(REF); change(p); self.assertIn(text, read(p)[1])
        self.assertIsNone(read(None)[0])

    def test_9_sheet(self):
        for i in P["items"]:
            made = 4 * i["protein"]; self.assertLess(made, i["kcal"] * 1.06 + 3, i["code"]); self.assertGreater(i["grams"], 0); self.assertTrue(i["source"] in ("shelf", "ad", "avg") and i["date"])
            self.assertTrue(i["regular"] is None or i["regular"] >= i["price"], i["code"])
        text = G.plan_prompt(P); self.assertNotIn("Reference plan", text)
        with open(os.path.join(FOLDER, "data-pack.md"), encoding="utf-8") as f: self.assertIn(text, f.read())

    def test_makeup_keeps_the_other_three(self):
        import tempfile, types, bracket as B
        base = json.load(open(os.path.join(G.HERE, "..", "runs", "grocery-1", "summary.json"), encoding="utf-8"))
        with tempfile.TemporaryDirectory() as d:
            out = os.path.join(d, "grocery-2"); models = ["anthropic:claude-haiku-5-5", "kie:gpt-6-1-terra", "kie:grok-4-7", "kie:gemini-4-hydrogen"]
            with self.assertRaises(SystemExit) as e: G.run(types.SimpleNamespace(season="grocery-mv", models=models, dry_run=True, tries=3, out=out, kie_wait_minutes=1), B)
            self.assertFalse(e.exception.code)
            s = json.load(open(os.path.join(out, "summary.json"), encoding="utf-8"))
            self.assertEqual(sorted(f for f in os.listdir(out) if "votes" not in f), ["prompt.txt", "summary.json"] + [f"try{t}-claude-haiku-5-5.json" for t in (1, 2, 3)])
        for x, y in zip(base["tries"], s["tries"]):
            self.assertEqual([r for r in x["ai"] if "claude" not in r["who"]], [r for r in y["ai"] if "claude" not in r["who"]]); self.assertEqual(len(y["votes"]), 4)
            self.assertTrue([r for r in y["ai"] if "claude" in r["who"]][0]["best_round"])
        self.assertEqual(s["prompt_sha256"], base["prompt_sha256"]); self.assertEqual(s["max_usd"], 2.0)

    def test_middle_total(self):
        t = [{"ai": [{"who": "m", "best_round": 1, "check": {"receipt": {"total": v}}} if v else {"who": "m", "best_round": None}], "votes": [{"serve": "m"}]} for v in (400, None, 450)]
        self.assertEqual(G.result(P, t, ["m"])["m"], {"totals": [400, None, 450], "middle": 450, "passed": 2, "votes": 3})


if __name__ == "__main__": unittest.main()
