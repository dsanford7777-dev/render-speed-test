"""Free checks for careers.py. Run: python3 experiments/cfp/careers.py --gate"""
import copy, json, os, subprocess, sys, tempfile, unittest
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import careers as C

P = C.load(os.path.join(C.HERE, "careers-okc")); M = P["money"]
F = {"openings": 920, "related_openings": 1500, "growth": 9, "ai_share": 20}
ELEC = {"training_years": 5, "scale": [40000, 45000, 50000, 55000, 60000], "costs": [500] * 5, "pay": {"p10": 37130, "p50": 61010, "p75": 76730, "p90": 91070}, "facts": F}
ENG = {"training_years": 4, "works": True, "costs": [18000] * 4, "pay": {"p10": 73920, "p50": 96930, "p75": 118730, "p90": 131110}, "facts": {**F, "openings": 140}}
WORK = {"training_years": 0, "pay": {"p10": 30000, "p50": 40000, "p75": 48000, "p90": 60000}, "facts": F}


class T(unittest.TestCase):
    def test_tax_by_hand(self):
        # $60,000: federal 12,800 x 10% + 30,600 x 12% = 4,952; payroll 4,590; state on 52,650: 28.75 + 80.50 + 2,045.25 = 2,154.50
        self.assertAlmostEqual(C.tax(M, 60000), 4952 + 4590 + 2154.5, places=2)
        self.assertEqual(C.tax(M, 0), 0)

    def test_first_year_by_hand(self):
        r = C.project(M, WORK)[0]
        self.assertEqual(r["net"], round(30000 - C.tax(M, 30000) - 12000))

    def test_every_dollar_accounted(self):
        z = copy.deepcopy(M); z.update(inflation=0, savings_real=0, loan_rate=0, parent_loan_rate=0)
        for p in (ELEC, ENG, WORK):
            for bad in (False, True):
                rows = C.project(z, p, bad); total = sum(r["pay"] - r["tax"] - r["living"] - r["training"] for r in rows) + rows[-1]["help_used"]
                self.assertAlmostEqual(rows[-1]["net"], total, delta=60)

    def test_help_adds_up(self):
        for p in (ELEC, ENG, WORK):
            r = C.project(M, p)[-1]; self.assertEqual(r["help_used"] + r["help_unused"], 20000)

    def test_student_loans_stay_in_limits(self):
        self.assertLessEqual(C.project(M, {**ENG, "costs": [40000] * 4, "works": False}, True)[-1]["borrowed"], M["loan_total"])

    def test_directions(self):
        n = lambda p, **k: C.project(M, p, **k)[-1]["net"]
        for p in (ELEC, ENG, WORK): self.assertLess(n(p, bad=True), n(p))
        self.assertLess(n({**ENG, "costs": [25000] * 4}), n(ENG))
        up = {**WORK, "pay": {k: v * 1.1 for k, v in WORK["pay"].items()}}; self.assertGreater(n(up), n(WORK))
        self.assertLess(C.project({**M, "living_own_place": 36000}, ENG)[-1]["net"], n(ENG))

    def test_union_rate_is_capped(self):
        self.assertEqual(C.project(M, {**ELEC, "rate_after": 90000})[-1]["pay"], 76730)

    def test_catch_up(self):
        y = C.catch_up(M, ENG, WORK); a, b = C.project(M, ENG, years=30), C.project(M, WORK, years=30)
        self.assertGreaterEqual(a[y - 1]["net"], b[y - 1]["net"]); self.assertLess(a[y - 2]["net"], b[y - 2]["net"])
        self.assertIsNone(C.catch_up(M, WORK, ELEC))

    def test_score(self):
        s = C.score(M, P["family"], {"a": {"Maya": ENG, "Luke": ELEC}, "b": {"Maya": WORK, "Luke": WORK}, "c": {"Maya": ELEC, "Luke": ELEC}})
        self.assertEqual(max(r["money"] for r in s.values()), 60)
        for r in s.values(): self.assertTrue(0 <= r["money"] <= 60 and 0 <= r["outlook"] <= 40)

    def test_reading(self):
        self.assertIsNotNone(C.read_pick(C.fake_pick())[0]); bad = C.fake_pick(); bad["Luke"]["first"]["kind"] = "circus"; self.assertIsNone(C.read_pick(bad)[0]); self.assertIsNone(C.read_pick({})[0])
        self.assertIsNone(C.read_vote({"take": "A", "never": "A"})[0]); self.assertIsNone(C.read_tasks(3)({"shares": [1, 2]})[0])

    def test_finals_dry_run(self):
        """the second part works from start to finish on a made-up lookup, without a model call"""
        names = ["claude-haiku-5-5", "gpt-6-1-terra", "grok-4-7", "gemini-4-hydrogen"]
        o = {"title": "Electrician", "path_text": "x", "place": "Oklahoma City", "path": ELEC, "tasks": ["Pull wire", "Read plans"]}
        Q = {**P, "stage": "final", "options": {"e": o, "w": {**o, "title": "Welder", "path": WORK}}, "choices": {n: {k: {"first": "e", "runner_up": "w"} for k in C.KIDS} for n in names}}
        with tempfile.TemporaryDirectory() as d:
            with open(os.path.join(d, "careers.json"), "w") as f: json.dump(Q, f)
            C.write_pack(d); out = os.path.join(d, "out")
            r = subprocess.run([sys.executable, os.path.join(C.HERE, "bracket.py"), "--format", "careers", "--season", d, "--tries", "3", "--dry-run", "--out", out, "--models"] + [("anthropic:" if n.startswith("claude") else "kie:") + n for n in names], capture_output=True, text=True)
            self.assertEqual(r.returncode, 0, r.stderr[-500:]); self.assertTrue(json.load(open(os.path.join(out, "summary.json")))["completed"])
            self.assertEqual(len(json.load(open(os.path.join(out, "votes.json")))), 24)


if __name__ == "__main__": unittest.main()
