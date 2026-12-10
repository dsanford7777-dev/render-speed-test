#!/usr/bin/env python3
"""Free checks of the football draft runner (no model call, no network): python3 experiments/cfp/test_draft.py

The two model callers are replaced by a stand-in that reads each prompt and answers the way a model would, with faults
put in on purpose. Three runs:
1. Faults a real run may meet: a pick that is not JSON, a pick of a taken unit, three unusable picks in a row (the
   pick is then assigned), a coaching answer that is unusable once (asked again) and twice (the chart coach calls it).
   The run must complete, count every call it paid for, and replay exactly from its files.
2. A provider that goes down in a semifinal: the run stops, is marked not completed, and asks nothing more.
3. The cost limit in draft.json: the run stops when it is reached.
Nothing here uses the real seed: the stand-in runs play seed "test-...".
"""
import argparse, json, os, re, shutil, sys, tempfile, threading

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import bracket as B     # noqa: E402
import draft            # noqa: E402

MODELS = ["anthropic:claude-haiku-5-5", "kie:gpt-6-1-terra", "kie:grok-4-7", "kie:gemini-4-hydrogen"]
POOL = [t["key"] for t in json.load(open(os.path.join(draft.FOOTBALL, "data", "pool.json"), encoding="utf-8"))["teams"]]
WORDS = {v: k for k, v in draft.UNIT_WORDS.items()}


class StandIn:
    def __init__(self, usd=0.001, down_after=None):
        self.lock, self.n, self.game_n, self.usd, self.down_after = threading.Lock(), 0, 0, usd, down_after
        self.pick_asks, self.after_down = {}, 0

    def answer(self, prompt):
        with self.lock:
            self.n += 1
            if '"unit"' in prompt.rsplit("Reply with one JSON object", 1)[1]:
                return self.pick(prompt)
            self.game_n += 1
            n = self.game_n
        if self.down_after and n > self.down_after:
            with self.lock:
                self.after_down += 1
            raise B.ProviderError("stand-in provider is down")
        tail = prompt.rsplit("Reply with one JSON object", 1)[1]
        retry = "Your last answer could not be used" in prompt
        if n % 23 == 0 and not retry:
            return "I would run the ball here."                       # unusable once: asked again
        if "fourth down and 1 " in prompt.rsplit("NOW", 1)[1]:
            return '{"call": "kneel", "why": "x"}'                    # unusable both times: the chart coach calls it
        if '"approach"' in tail:
            return json.dumps({"approach": ("run", "balanced", "pass")[n % 3], "tempo": ("normal", "normal", "hurry", "slow")[n % 4], "why": "stand-in"})
        if '"go"' in tail:
            return 'Here is my call:\n```json\n' + json.dumps({"call": ("punt", "go", "field_goal")[n % 3], "why": "stand-in"}) + "\n```"
        if '"kick"' in tail:
            return json.dumps({"call": "two" if n % 6 == 0 else "kick", "why": "stand-in"})
        if '"deep"' in tail:
            return json.dumps({"call": "onside", "why": "stand-in"})
        return json.dumps({"call": ("run", "balanced", "pass")[n % 3], "why": "stand-in"})

    def pick(self, prompt):
        n = int(re.search(r"It is pick (\d+) of 16", prompt).group(1))
        ask = self.pick_asks[n] = self.pick_asks.get(n, 0) + 1
        taken = {(WORDS[m.group(2)], m.group(1)) for m in re.finditer(r"Pick \d+ \(round \d\), Team \d: (\d{4} .+?) (offense|defense|special teams|coaching staff)\n", prompt)}
        need = [w.split(" ")[0] for w in re.search(r"You still need: (.+)\.", prompt).group(1).split(", ")]
        free = [k for k in POOL if (need[0], k) not in taken]
        if n == 3 and ask == 1:
            return "Let me think about this one."
        if n == 5 and ask == 1 and taken:
            u, k = sorted(taken)[0]
            return json.dumps({"unit": u, "team": k, "why": "a taken unit"}) if u in need else json.dumps({"unit": need[0], "team": "1995 Nebraska", "why": "not in the pool"})
        if n == 7:
            return json.dumps({"unit": "quarterback", "team": free[0], "why": "not a unit"})
        if n == 9 and ask == 1:
            y, school = free[0].split(" ", 1)
            return json.dumps({"unit": need[0], "team": f"{school} {y} {draft.UNIT_WORDS[need[0]]}", "why": "school first, with the unit word"})
        return json.dumps({"unit": need[0], "team": free[(n * 5) % len(free)], "why": "stand-in"})


def one_run(stand, max_usd=5):
    tmp = tempfile.mkdtemp()
    season = "draft-test-" + os.path.basename(tmp).lower().replace("_", "x")
    folder = os.path.join(HERE, season)
    os.makedirs(folder)
    try:
        json.dump({"seed": "test-" + season, "max_usd": max_usd, "max_minutes": 100, "rules_version": draft.sim.RULES_VERSION, "engine_sha256": draft.engine_sha()},
                  open(os.path.join(folder, "draft.json"), "w"))
        draft.write_pack(folder)
        B.call_anthropic = lambda model, prompt, key, max_tokens: (stand.answer(prompt), len(prompt) // 4, 30, stand.usd, {})
        B.call_kie = lambda model, prompt, key, wait, max_tokens, schema: (stand.answer(prompt), len(prompt) // 4, 30, stand.usd, {})
        os.environ.setdefault("ANTHROPIC_API_KEY", "not-a-key"); os.environ.setdefault("KIE_API_KEY", "not-a-key")
        a = argparse.Namespace(season=season, models=MODELS, tries=1, kie_wait_minutes=0, out=os.path.join(tmp, "run"), dry_run=False)
        try:
            draft.run(a, B); code = None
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

    s = StandIn()
    code, out, summ = one_run(s)
    picks = summ.get("picks", [])
    expect(code == 0 and summ["completed"], f"run 1 completed: champion {summ.get('champion')} ({summ.get('champion_model')})")
    expect(summ["model_calls"] == s.n and abs(summ["usd_total"] - 0.001 * s.n) < 1e-6, f"every call is counted and billed: {s.n} calls, ${summ['usd_total']}")
    expect(summ.get("auto_picks") == 1 and picks[6]["auto"] and not any(p["auto"] for i, p in enumerate(picks) if i != 6), "three unusable answers on pick 7: that pick, and only that pick, was assigned")
    dcalls = json.load(open(os.path.join(out, "draft-calls.json")))
    expect([c["valid"] for c in dcalls if c["pick"] == 3] == [False, True] and [c["valid"] for c in dcalls if c["pick"] == 5] == [False, True], "a pick that was not JSON and a pick of a taken or unknown unit were asked again with the reason")
    expect([c["valid"] for c in dcalls if c["pick"] == 9] == [True], 'a pick written "school season unit" is understood')
    expect(len({(p["unit"], p["team"]) for p in picks}) == 16, "16 different units were drafted")
    games = summ.get("games", {})
    expect(sum(g["chart_coach_calls"] for g in games.values()) >= 1, f"coaching answers unusable twice went to the chart coach: {[g['chart_coach_calls'] for g in games.values()]} per game")
    calls = [c for g in ("semifinal-1", "semifinal-2", "final") for c in json.load(open(os.path.join(out, f"{g}-calls.json")))]
    expect(any(c["attempt"] == 2 and c["valid"] for c in calls), "a coaching answer unusable once was asked again and then used")
    expect(all(c["prompt_tail"] and c["prompt_sha256"] for c in calls + dcalls), "every call is saved with its prompt")
    fin = [c for c in calls if c["game"] == "final"]
    expect(fin and all("BOTH SEMIFINALS" in c["prompt_tail"] for c in fin) and not any("BOTH SEMIFINALS" in c["prompt_tail"] for c in calls if c["game"] != "final"), "only the final's coaches see the semifinals")
    blind = [c for c in calls if c["kind"] in ("drive", "defense")]
    expect(not any("THIS DRIVE" in c["prompt_tail"] for c in blind), "no drive or defense question shows the other coach's call for that drive")
    names = [m.split(":")[1] for m in MODELS]
    expect(not any(n in c["prompt_tail"] or "kie" in c["prompt_tail"].lower() for c in calls + dcalls for n in names), "no prompt names a model or a provider")
    expect(sum(summ["unusable_answers"].values()) == sum(not c["valid"] for c in calls + dcalls) > 0, f"summary.json counts the unusable answers by model: {summ['unusable_answers']}")
    expect(draft.MAX_TOKENS >= 4000, f"the answer-length limit leaves room for a model that thinks before it answers ({draft.MAX_TOKENS} tokens; 700 cut Claude Haiku off in run draft-1)")
    problems = draft.check(out)
    expect(not problems, "run 1 replays exactly from its saved files and its draft is legal" + (": " + "; ".join(problems) if problems else ""))
    shutil.rmtree(os.path.dirname(out))

    s = StandIn(down_after=40)
    code, out, summ = one_run(s)
    expect(code == 1 and not summ["completed"] and "stopped" in summ, f"run 2 (provider down in a semifinal) stopped and is marked not completed: {summ.get('stopped', '')[:80]}")
    expect(s.after_down <= 2 and not os.path.isfile(os.path.join(out, "final.json")), f"after the failure nothing more was asked ({s.after_down} call(s) were already on their way) and no final was played")
    shutil.rmtree(os.path.dirname(out))

    s = StandIn(usd=0.4)
    code, out, summ = one_run(s, max_usd=2)
    expect(code == 1 and not summ["completed"] and summ["usd_total"] <= 2.4 + 1e-9 and "cost limit" in summ.get("stopped", ""), f"run 3 stopped at its cost limit: ${summ['usd_total']} spent of $2 allowed")
    shutil.rmtree(os.path.dirname(out))
    print("all checks passed" if not bad else f"{len(bad)} FAILED")
    sys.exit(1 if bad else 0)


if __name__ == "__main__":
    main()
