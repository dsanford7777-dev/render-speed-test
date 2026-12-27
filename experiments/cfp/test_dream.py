#!/usr/bin/env python3
"""Free checks of the dream matchup runner (no model call, no network): python3 experiments/cfp/test_dream.py

Uses the football draft test's stand-in model (test_draft.StandIn: answers like a model, with faults put in on purpose).
1. A full run with faults: completes, every model coaches each side once, every call is counted, it replays exactly,
   and no prompt names a model or a provider.
2. A provider that goes down: the run stops, is marked not completed, and asks almost nothing more.
3. The cost limit: the run stops when it is reached.
Nothing here uses the real seed.
"""
import argparse, json, os, shutil, sys, tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import bracket as B     # noqa: E402
import dream            # noqa: E402
import test_draft       # noqa: E402

MODELS = test_draft.MODELS


def one_run(stand, max_usd=5):
    tmp = tempfile.mkdtemp()
    season = "dream-test-" + os.path.basename(tmp).lower().replace("_", "x")
    folder = os.path.join(HERE, season)
    os.makedirs(folder)
    try:
        cfg = dream.load(os.path.join(HERE, "dream-2026"))
        cfg.update({"seed": "test-" + season, "max_usd": max_usd})
        json.dump(cfg, open(os.path.join(folder, "dream.json"), "w"))
        dream.write_pack(folder)
        cfg.update({"rules_version": dream.sim.RULES_VERSION, "teams_sha256": dream.teams_sha(folder)})
        json.dump(cfg, open(os.path.join(folder, "dream.json"), "w"))
        B.call_anthropic = lambda model, prompt, key, max_tokens: (stand.answer(prompt), len(prompt) // 4, 30, stand.usd, {})
        B.call_kie = lambda model, prompt, key, wait, max_tokens, schema: (stand.answer(prompt), len(prompt) // 4, 30, stand.usd, {})
        os.environ.setdefault("ANTHROPIC_API_KEY", "not-a-key"); os.environ.setdefault("KIE_API_KEY", "not-a-key")
        a = argparse.Namespace(season=season, models=MODELS, tries=1, kie_wait_minutes=0, out=os.path.join(tmp, "run"), dry_run=False)
        try:
            dream.run(a, B); code = None
        except SystemExit as e:
            code = e.code
        return code, a.out, json.load(open(os.path.join(a.out, "summary.json")))
    finally:
        shutil.rmtree(folder)


def main():
    bad = []

    def expect(ok, text):
        print(("ok   " if ok else "FAIL ") + text)
        if not ok:
            bad.append(text)

    s = test_draft.StandIn()
    code, out, summ = one_run(s)
    expect(code == 0 and summ["completed"], f"run 1 completed: college won {summ.get('college_wins')} of 4")
    expect(summ["model_calls"] == s.n and abs(summ["usd_total"] - 0.001 * s.n) < 1e-6, f"every call is counted and billed: {s.n} calls")
    expect(all(v["as_college"] and v["as_nfl"] for v in summ["by_model"].values()), "every model coached each side once")
    calls = [c for g in dream.LABELS for c in json.load(open(os.path.join(out, f"{g}-calls.json")))]
    expect(any(c["attempt"] == 2 and c["valid"] for c in calls), "an answer unusable once was asked again and then used")
    expect(sum(g["chart_coach_calls"] for g in summ["games"].values()) >= 1, "answers unusable twice went to the chart coach")
    names = [m.split(":")[1] for m in MODELS]
    expect(not any(n in c["prompt_tail"] or "kie" in c["prompt_tail"].lower() for c in calls for n in names), "no prompt names a model or a provider")
    static = open(os.path.join(out, "prompt-game.txt")).read()
    expect(not any(n in static for n in names) and "kie" not in static.lower(), "the fixed part of the prompt names no model or provider")
    expect(not any("BOTH SEMIFINALS" in c["prompt_tail"] for c in calls), "no coach sees another game")
    problems = dream.check(out)
    expect(not problems, "run 1 replays exactly from its saved files" + (": " + "; ".join(problems) if problems else ""))
    shutil.rmtree(os.path.dirname(out))

    s = test_draft.StandIn(down_after=40)
    code, out, summ = one_run(s)
    expect(code == 1 and not summ["completed"] and "stopped" in summ, f"run 2 (provider down) stopped, not completed: {summ.get('stopped', '')[:70]}")
    expect(s.after_down <= 2, f"after the failure almost nothing more was asked ({s.after_down} call(s) already on their way)")
    shutil.rmtree(os.path.dirname(out))

    s = test_draft.StandIn(usd=0.4)
    code, out, summ = one_run(s, max_usd=2)
    expect(code == 1 and not summ["completed"] and summ["usd_total"] <= 2.4 + 1e-9 and "cost limit" in summ.get("stopped", ""), f"run 3 stopped at its cost limit: ${summ['usd_total']}")
    shutil.rmtree(os.path.dirname(out))
    print("all checks passed" if not bad else f"{len(bad)} check(s) FAILED")
    sys.exit(1 if bad else 0)


if __name__ == "__main__":
    main()
