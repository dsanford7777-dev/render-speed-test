#!/usr/bin/env python3
"""Free checks of the second-chance picks runner (no model call, no network): python3 experiments/cfp/test_repicks.py

The first-round results used here are MADE UP for the test and exist only in memory: nothing is written to
picks-2026.json, and no real result is claimed. Two made-up sets are used so both a "forced" change (a team an AI had
winning a later game goes out) and plain favourites-win are covered.
"""
import argparse, copy, hashlib, json, os, random, shutil, sys, tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import bracket as B     # noqa: E402
import picks as P       # noqa: E402
import repicks as R     # noqa: E402

MODELS = ["anthropic:claude-haiku-5-5", "kie:gpt-6-1-terra", "kie:grok-4-7", "kie:gemini-4-hydrogen"]
NAMES = [m.split(":")[1] for m in MODELS]
FAVOURITES = {"R1-8v9": {"winner": "BYU", "loser": "Indiana", "score": "1-0"}, "R1-6v11": {"winner": "Tennessee", "loser": "Iowa", "score": "1-0"},
              "R1-5v12": {"winner": "Texas", "loser": "Boise State", "score": "1-0"}, "R1-7v10": {"winner": "Miami", "loser": "Texas Tech", "score": "1-0"}}
UPSETS = {"R1-8v9": {"winner": "Indiana", "loser": "BYU", "score": "2-0"}, "R1-6v11": {"winner": "Iowa", "loser": "Tennessee", "score": "2-0"},
          "R1-5v12": {"winner": "Boise State", "loser": "Texas", "score": "2-0"}, "R1-7v10": {"winner": "Texas Tech", "loser": "Miami", "score": "2-0"}}
FOLDER = os.path.join(HERE, "season-2026")


def exits(fn):
    try:
        fn()
    except SystemExit as e:
        return e.code
    return None


def main():
    on_disk = open(os.path.join(HERE, "picks-2026.json"), "rb").read()
    real = copy.deepcopy(P.BRACKET["results"])
    first = R.firsts(NAMES)

    # 1. no results, or only some: the run refuses to start
    P.BRACKET["results"] = {}
    assert "no result yet" in str(exits(R.first_round)), "an empty results list must stop the run"
    P.BRACKET["results"] = {k: FAVOURITES[k] for k in list(FAVOURITES)[:3]}
    assert "R1-7v10" in str(exits(R.first_round)), "three of four results must stop the run"
    P.BRACKET["results"] = dict(FAVOURITES, **{"R1-8v9": {"winner": "Georgia", "loser": "Indiana", "score": "1-0"}})
    assert "not a result of that game" in str(exits(R.first_round)), "a result with the wrong teams must stop the run"
    print("1. the run refuses to start without the four first-round results: ok")

    for label, made_up in (("favourites", FAVOURITES), ("upsets", UPSETS)):
        P.BRACKET["results"] = made_up
        r1 = R.first_round()
        # 2. the prompts
        common = R.prompt_text(FOLDER, r1, R.OWN_MARK)
        pack = open(os.path.join(FOLDER, "data-pack.md"), encoding="utf-8").read()
        assert common.endswith(pack), "the season record must be the pack, byte for byte, at the end"
        assert "{{" not in common
        for g, r in r1.items():
            assert f"- {g}, " in common and f"{P.SEEDS[r['winner']]} {r['winner']} " in common
        for g, a, b in R.sides(r1)[:4]:
            line = next(l for l in common.splitlines() if l.strip().startswith(f"- {g}, "))
            assert f"{P.SEEDS[a]} {a} v {P.SEEDS[b]} {b}" in line, line
            assert not any(f"{P.SEEDS[r['loser']]} {r['loser']} v" in line or f"{P.SEEDS[r['loser']]} {r['loser']} (" in line for r in r1.values()), f"a knocked-out team is in {line}"
        for m in NAMES:
            own = R.own_text(first[m][1])
            p = R.prompt_text(FOLDER, r1, own)
            assert p == common.replace(R.OWN_MARK, own), "a model's prompt must differ from the shared part only by its own picks"
            assert own.count("\n") == 11, "11 games and the champion"
            head = p[: len(p) - len(pack)].lower()
            for word in ("claude", "haiku", "gpt", "grok", "gemini", "anthropic", "openai", "kie", "xai", "google"):
                assert word not in head, f'the prompt for {m} names "{word}"'
        # 3. the checker
        good = json.loads(R.fake(random.Random(label), r1))
        assert R.check(good, r1) == []
        bad = copy.deepcopy(good); out = r1["R1-7v10"]["loser"]
        bad["games"][0].update({"winner": "Utah", "loser": out})
        assert any("QF-FIESTA" in b for b in R.check(bad, r1)), "a knocked-out team in a quarterfinal must fail"
        bad = copy.deepcopy(good); bad["games"][3]["score"] = "24-24"
        assert any("score" in b for b in R.check(bad, r1))
        bad = copy.deepcopy(good); bad["champion"] = "Nobody"
        assert "the champion is not the winner of the FINAL" in R.check(bad, r1)
        bad = copy.deepcopy(good); bad["games"][2]["confidence"] = 40
        assert any("confidence" in b for b in R.check(bad, r1))
        assert R.check(first[NAMES[0]][1], r1) == ["the games are not the seven games left, in order"], "an 11-game answer is not valid here"
        assert R.check(None, r1) == ["the reply holds no JSON object"]
        # 4. the comparison: every model keeping its own later winners where they are still alive
        for m in NAMES:
            f = first[m][1]
            out_r1 = {r["loser"] for r in r1.values()}
            won, games = {}, []
            for gid, a, b in R.sides(r1):
                t = [won.get(s, s) for s in (a, b)]
                old = next(x for x in f["games"] if x["game"] == gid)["winner"]
                w = old if old in t else t[0]
                won[gid] = w
                games.append({"game": gid, "winner": w, "loser": next(x for x in t if x != w), "score": "20-10", "confidence": 60, "why": "test"})
            keep = {"games": games, "champion": won["FINAL"], "champion_why": "", "first_round_lesson": "", "biggest_change": "",
                    "toughest_call": {"game": "FINAL", "why": ""}, "summary": ""}
            assert R.check(keep, r1) == []
            c = R.compare(f, keep, r1)
            assert c["chose"] == [], (m, c["chose"])
            assert all(next(x for x in f["games"] if x["game"] == g)["winner"] in out_r1 for g in c["forced"])
            assert c["kept"] + len(c["forced"]) == 7
            flip = copy.deepcopy(keep); x = flip["games"][-1]
            x["winner"], x["loser"] = x["loser"], x["winner"]; flip["champion"] = x["winner"]
            c2 = R.compare(f, flip, r1)
            assert c2["champion_now"] != c["champion_now"] and (c2["champion"] == "kept") == (c2["champion_now"] == f["champion"])
        if label == "upsets":   # GPT's first picks have Texas winning the Rose Bowl: with Texas out that change is forced
            c = R.compare(first["gpt-6-1-terra"][1], json.loads(R.fake(random.Random(1), r1)), r1)
            rose = next(r for r in c["games"] if r["game"] == "QF-ROSE")
            assert rose["before"] == "Texas" and rose["kind"] == "forced", rose
        # 5. a whole dry run through the runner
        tmp = tempfile.mkdtemp()
        try:
            a = argparse.Namespace(season="season-2026", models=MODELS, tries=3, kie_wait_minutes=0, out=os.path.join(tmp, "run"), dry_run=True)
            import contextlib, io
            with contextlib.redirect_stdout(io.StringIO()):
                code = exits(lambda: R.run(a, B))
            assert code == 0, "the dry run must end with 12 valid answers"
            s = json.load(open(os.path.join(tmp, "run", "summary.json"), encoding="utf-8"))
            assert s["dry_run"] and len(s["tries"]) == 12 and all(t["valid"] and t["compare"] for t in s["tries"]) and s["usd_total"] == 0
            assert s["first_round"] == r1 and s["game_ids"] == R.IDS and len(R.IDS) == 7
            for m in NAMES:
                sent = open(os.path.join(tmp, "run", m, "prompt.txt"), encoding="utf-8").read()
                assert hashlib.sha256(sent.encode()).hexdigest() == s["prompt_sha256"][m]
            import contextlib, io
            buf = io.StringIO()
            with contextlib.redirect_stdout(buf):
                R.main_compare(os.path.join(tmp, "run")); R.main_score(os.path.join(tmp, "run"))
            assert all(m in buf.getvalue() for m in NAMES) and "champion before" in buf.getvalue()
        finally:
            shutil.rmtree(tmp)
        print(f"2-5. made-up first round ({label}): prompts, checker, comparison and a full dry run: ok")

    P.BRACKET["results"] = real
    assert open(os.path.join(HERE, "picks-2026.json"), "rb").read() == on_disk, "the test must not touch picks-2026.json"
    print("picks-2026.json untouched. All checks passed.")


if __name__ == "__main__":
    main()
