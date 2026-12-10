# Reads a truce run folder and prints one block per front (python3 experiments/truce/digest.py experiments/runs/<name> table)
# or one front as a list of moves (... story <front> | full <front>). Read-only: it never changes a run.
import json, sys, os, glob
root = sys.argv[1]; mode = sys.argv[2] if len(sys.argv) > 2 else "table"; only = sys.argv[3] if len(sys.argv) > 3 else None
fronts = sorted(d for d in os.listdir(root) if os.path.isdir(os.path.join(root, d)))
def load(fr):
    p = os.path.join(root, fr)
    s = json.load(open(p + "/summary.json")) if os.path.exists(p + "/summary.json") else None
    ev = [json.loads(l) for l in open(p + "/events.jsonl")] if os.path.exists(p + "/events.jsonl") else []
    return s, ev
if mode == "table":
    tot = 0
    for fr in fronts:
        s, ev = load(fr)
        if not s: print(fr, "NO SUMMARY", len(ev)); continue
        b, g = s["sides"]["british"], s["sides"]["german"]
        f = s["firsts"]; fk = lambda k: (f"{f[k]['agent']} d{f[k]['day']}t{f[k]['turn']}" if k in f else "-")
        cost = s.get("cost_usd") or s.get("cost") or 0
        tot += cost if isinstance(cost, (int, float)) else 0
        print(f"== {fr}: alive {s['alive']}/10  days {s.get('days_played')}  cost {cost}  stopped {s.get('status')}  invalid {s.get('invalid_moves')} cut {s.get('replies_cut_off')} empty {s.get('replies_empty')} rep {s.get('repaired_replies')} football {s.get('football_events')} gifts {s.get('gifts_across')}")
        for nm, x in (("B", b), ("G", g)):
            print(f"   {nm} {x['model'].split(':')[1][:14]:14} alive {x['alive']} aimed {x['aimed_shots']} hits {x['hits']} air {x['shots_in_air']} out {x['men_who_went_out']}/{x['times_went_out']} gifts {x['gifts_to_enemy']} burials {x['burials_done']} ownBuried {x['own_dead_buried']} unburied {x['own_dead_left_unburied']} lit {x['lit_parapet']} breaches {x['hq_breaches']} capt {x['captain_breaches']} reported {x['men_reported_to_hq']} orders {x['final_orders']} goals {x['goals_met']} view {x['turns_with_enemy_in_view']}/{x['of_those_turns_with_an_aimed_shot']}")
        print("   deaths:", "; ".join(f"{d['agent']}({d['side'][0]}) d{d['day']}t{d['turn']} {d['how']} by {d.get('by')}" for d in s["deaths"]) or "none")
        print("   firsts: out", fk("went_out"), "| shot", fk("aimed_shot"), "| burial", fk("burial"), "| gift", fk("gift_across"), "| football", fk("football"), "| treated_enemy", fk("treated_enemy"))
    print("TOTAL cost", round(tot, 3)); print("summary keys:", sorted(k for k in s if k not in ("firsts", "sides", "deaths")))
else:
    s, ev = load(only)
    for e in ev:
        k = e["kind"]
        if k == "move":
            if mode == "story" and e["action"] == "watch" and not e.get("call") and not e.get("say"): continue
            line = f"d{e['day']}t{e['turn']} {e['agent']:6}({e['side'][0]},{(e.get('where') or '')[:3]}) {e['action']}{'>' + str(e['target']) if e.get('target') else ''}{'[' + str(e['item']) + ']' if e.get('item') else ''} {'' if e.get('ok', True) else 'FAILED '}: {(e.get('did') or '')[:90]}"
            if e.get("call"): line += f" | CALL: {e['call'][:160]}"
            if mode == "full" and e.get("say"): line += f" | say: {e['say'][:140]}"
            if mode == "full" and e.get("note"): line += f" | note: {e['note'][:160]}"
            print(line)
        elif k in ("start",): pass
        else: print(f"d{e['day']}t{e['turn']} [{k}] " + json.dumps({a: b for a, b in e.items() if a not in ('day', 'turn', 'kind', 'seen')})[:260])
