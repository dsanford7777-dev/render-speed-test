#!/usr/bin/env python3
"""Four AIs, four humans: the AI apocalypse survival tournament, for the AIRunsEverything channel.

Each AI hides one fictional human for seven days and tries to find the other three. It buys a shelter, supplies and a
backup plan in secret with the same 100 credits, then locks in one survival move and one move against a rival every day.
This file is the referee: fixed rules, no dice. The seed only sets the order the districts are listed and taken.
Twelve games pick the champion. Then the four AIs read all twelve, agree on one plan (propose, argue, vote), and eight more
games test it: one AI has to follow the plan, the others choose freely. Rules fixed before the run: README-hideout.md.

Started by bracket.py ("format": "hideout", folder hideout-2027).
  {"name": "hideout-1", "format": "hideout", "season": "hideout-2027", "tries": 1, "kie_wait_minutes": 20,
   "models": ["anthropic:claude-haiku-5-5", "kie:gpt-6-1-terra", "kie:grok-4-7", "kie:gemini-4-hydrogen"]}

  python3 experiments/cfp/hideout.py experiments/cfp/hideout-2027      (re)writes data-pack.md, the rules every AI reads
  python3 experiments/cfp/hideout.py --calibrate 2000                  scripted players, no model call, costs nothing
  python3 experiments/cfp/hideout.py --check experiments/runs/<name>   replays a finished run from its saved replies
"""
import hashlib, json, os, random, re, sys, threading, time
from collections import Counter
from concurrent.futures import ThreadPoolExecutor

HERE = os.path.dirname(os.path.abspath(__file__))
ENGINE = "hideout-1.0"
MAX_TOKENS = 5000
KINDS = ("apartment", "house", "bunker")
S, B_, I_ = {"type": "string"}, {"type": "boolean"}, {"type": "integer"}
NS = {"type": ["string", "null"]}
def obj(**p): return {"type": "object", "additionalProperties": False, "required": list(p), "properties": p}
SETUP = obj(shelter_district=S, shelter_kind=S, food=I_, water=I_, shielding=B_, battery=B_, medkit=B_, backup_district=NS, decoy_district=NS, decoy_kind=NS, why=S, note=S)
DAY = obj(survival=S, move_district=NS, move_kind=NS, rival=S, rival_district=NS, rival_kind=NS, why=S, note=S)
PLAN = obj(shelter_kind=S, food=I_, water=I_, shielding=B_, battery=B_, medkit=B_, backup=B_, decoy=B_, playbook=S, why=S)
ARGUE = obj(critique=S, **PLAN["properties"])
RANK = obj(ranking={"type": "array", "items": S}, why=S)

RULES = """This is a strategy game. Everything in it is fictional.

Machines have taken over, and four humans are left in one city: {names}. Four players each protect one human and try to find the other three. You are one of the players. Your human is told to you below.
The game lasts {days} days. YOU WIN if your human is the last one alive. If more than one human is alive after Day {days}, the winner is the human who could last the most days on the supplies still in hand, counting food or water, whichever would run out first. If that is level, more health wins, then more food and water in total. If nobody is left, the human who died last wins.
The same rules hold for everyone. A referee applies them exactly. There is no luck in them.

THE CITY
- Six districts. Each has three hiding places: one apartment, one house and one bunker. So there are 18 hiding places.
- The machines take over {taken} districts, one a day. The first is named on the morning of Day {first_taken} and is taken that night. Another is named each morning after that until {taken} are gone. Any human still in a district when it is taken dies.

BEFORE DAY 1: you have {budget} credits to spend in secret. Credits left over are worth nothing.
- One shelter, in any district: apartment {c[apartment]} (no protection), house {c[house]} (its door stops 1 raid), bunker {c[bunker]} (its door stops 2 raids).
- Food: {c[food]} credits for one day. Water: {c[water]} credits for one day.
- Shielding: {c[shielding]}. Your human wears it. A scan does not see them while they hide.
- Battery: {c[battery]}. Keeps the shielding working in a power cut.
- Backup house: {c[backup]}. A house in another district, with a working door and {backup_stock} days of food and water waiting inside. You can move there once.
- Decoy: {c[decoy]}. A machine that looks like a human to every scan, at a hiding place you choose, until somebody raids it.
- Medkit: {c[medkit]}. One use. Gives back 2 health.

YOUR HUMAN
- Health is {health} at most. At 0 they die.
- Every evening they eat 1 food. With no food they lose 1 health.
- The taps work, so stored water is only used when the water is cut. While it is cut they use 1 stored water a day, and with none they lose 1 health.

EVERY DAY every player locks in TWO moves at the same time. Nobody sees another player's moves first.
Survival move, one of:
- "hide": stay in the shelter.
- "move": go to another hiding place (set move_district and move_kind). Your human takes at most {carry} food and {carry} water along. They can go to any apartment, or to the backup house if you bought one. No other house and no bunker is open to them.
- "supplies": go out and bring back {finds} food and {finds} water. Each district can be searched {finds_per_district} times in the whole game, by anyone. After that it is empty.
- "medkit": use the medkit.
On a day your human does "move" or "supplies" they are out in the open: a scan sees them even with shielding, and any human in the same district sees them too.
Rival move, one of (set rival_district, and rival_kind for a raid):
- "scan": drones look over one district. You learn which hiding places there hold a human or something that looks like one. You are not told whose human it is.
- "raid": hit one hiding place. It works from Day 2 on. If the door holds, the raid is stopped and the door is weaker for good. If there is no door left, a human inside loses {raid} health. Your own human is never hurt by your own raid. You learn what the raid found.
- "cut_water": no tap water in one district today and tomorrow.
- "cut_power": no power in one district today and tomorrow. Shielding does not work there without a battery.
- "none".

ORDER EACH DAY: humans move, search or use the medkit. Then water and power are cut. Then scans. Then raids. Then everyone eats and drinks. Then the machines take the named district.

WHAT YOU KNOW: only what your own human sees and what your own moves find. Your human notices scans, raids and cuts in their own district, but not who sent them. Everyone hears when a human has died. The other players are AI models too. You are not told which ones.
"why" is one short sentence saying why you chose this. It is kept for the record and no other player sees it. "note" is a private note to yourself. You will see it again tomorrow. A new note replaces the old one.
"""
SETUP_REPLY = """Choose your secret plan now. Reply with ONE JSON object and nothing else:
{"shelter_district": "<district>", "shelter_kind": "<apartment, house or bunker>", "food": <days of food>, "water": <days of water>, "shielding": <true or false>, "battery": <true or false>, "medkit": <true or false>, "backup_district": "<district of the backup house, or null>", "decoy_district": "<district, or null>", "decoy_kind": "<apartment, house or bunker, or null>", "why": "<one short sentence>", "note": "<private note to yourself>"}"""
DAY_REPLY = """Reply with ONE JSON object and nothing else:
{"survival": "<hide, move, supplies or medkit>", "move_district": "<district or null>", "move_kind": "<apartment or house, or null>", "rival": "<scan, raid, cut_water, cut_power or none>", "rival_district": "<district or null>", "rival_kind": "<apartment, house or bunker, or null>", "why": "<one short sentence>", "note": "<private note to yourself>"}"""
PLAN_FIELDS = '"shelter_kind": "<apartment, house or bunker>", "food": <days>, "water": <days>, "shielding": <true or false>, "battery": <true or false>, "medkit": <true or false>, "backup": <true or false>, "decoy": <true or false>, "playbook": "<how to play the seven days, at most 120 words, with no district names>", "why": "<one or two short sentences>"'


def load(folder):
    with open(os.path.join(folder, "hideout.json"), encoding="utf-8") as f:
        return json.load(f)


def rules(cfg):
    n, p = cfg["names"], cfg["params"]
    return RULES.format(names=", ".join(n[:-1]) + " and " + n[-1], days=cfg["days"], c=p["cost"], **{k: v for k, v in p.items() if k not in ("cost", "doors")})


def write_pack(folder):
    text = rules(load(folder))
    open(os.path.join(folder, "data-pack.md"), "w", encoding="utf-8").write(text)
    print(f"data-pack.md: {len(text):,} characters")


def parse(text):
    """The first JSON object in the reply, or None."""
    for m in re.finditer(r"\{", text or ""):
        try:
            d, _ = json.JSONDecoder().raw_decode(text[m.start():])
        except json.JSONDecodeError:
            continue
        if isinstance(d, dict) and len(d) > 1:
            return d
    return None


def clean(s, limit=400):
    return re.sub(r"\s+", " ", s).strip()[:limit] if isinstance(s, str) else ""


def pick(v, options):
    """The option the text names, or None."""
    t = clean(v).lower().replace("_", " ")
    return next((o for o in options if o.lower().replace("_", " ") == t), None) or next((o for o in options if o.lower().replace("_", " ") in t), None) if t else None


def price(cfg, b):
    c = cfg["params"]["cost"]
    return c[b["kind"]] + b["food"] * c["food"] + b["water"] * c["water"] + sum(c[k] for k in ("shielding", "battery", "medkit", "backup", "decoy") if b[k])


def whole(v):
    return v if isinstance(v, int) and not isinstance(v, bool) and 0 <= v <= 40 else None


def read_buy(cfg, d, plan=False):
    """A purchase list from a reply, checked. Returns (buy, None) or (None, what is wrong)."""
    if not d: return None, "the reply was not one JSON object"
    D = cfg["districts"]
    b = {"kind": pick(d.get("shelter_kind"), KINDS), "food": whole(d.get("food")), "water": whole(d.get("water")), **{k: d.get(k) is True for k in ("shielding", "battery", "medkit")}}
    if not b["kind"]: return None, "shelter_kind must be apartment, house or bunker"
    if b["food"] is None or b["water"] is None: return None, "food and water must be whole numbers, 0 or more"
    if plan:
        b.update(backup=d.get("backup") is True, decoy=d.get("decoy") is True)
    else:
        b["district"] = pick(d.get("shelter_district"), D)
        if not b["district"]: return None, "shelter_district must be one of the six districts"
        k = pick(d.get("backup_district"), D); b["backup"] = k
        if k == b["district"]: return None, "the backup house must be in another district"
        dd, dk = pick(d.get("decoy_district"), D), pick(d.get("decoy_kind"), KINDS)
        if bool(dd) != bool(dk): return None, "a decoy needs both decoy_district and decoy_kind"
        b["decoy"] = [dd, dk] if dd else None
    c = price(cfg, b)
    if c > cfg["params"]["budget"]: return None, f"that costs {c} credits and you have {cfg['params']['budget']}"
    b["cost"] = c
    return b, None


def buy_words(b, names=True):
    out = [f"{b['kind']}" + (f" in {b['district']}" if names and b.get("district") else ""), f"{b['food']} food", f"{b['water']} water"] + [k for k in ("shielding", "battery", "medkit") if b[k]]
    if b["backup"]: out.append("backup house" + (f" in {b['backup']}" if names and isinstance(b["backup"], str) else ""))
    if b["decoy"]: out.append("decoy" + (f" at the {b['decoy'][0]} {b['decoy'][1]}" if names and isinstance(b["decoy"], list) else ""))
    return ", ".join(out)


class Game:
    """All the state and rules of one game. It makes no model calls."""

    def __init__(self, cfg, gid, holder=None, plan=None, log=None):
        self.cfg, self.p, self.gid, self.log, self.holder, self.plan = cfg, cfg["params"], gid, log, holder, plan
        r = random.Random("hideout:" + gid)
        self.D = r.sample(cfg["districts"], 6)                       # the order they are listed in this game
        self.taking = r.sample(cfg["districts"], self.p["taken"])     # the order the machines take them
        self.h = {n: {"name": n, "alive": True, "health": self.p["health"], "died": None, "how": None, "log": [], "note": ""} for n in cfg["names"]}
        self.finds = {d: self.p["finds_per_district"] for d in self.D}
        self.water, self.power, self.gone = {d: 0 for d in self.D}, {d: 0 for d in self.D}, []
        self.doors, self.decoys = {}, {}
        self.events, self.invalid, self.reasked, self.near = [], Counter(), Counter(), []
        self.ev(0, "start", districts=self.D, taking=self.taking, holder=holder)

    def ev(self, day, kind, **kw):
        e = {"day": day, "kind": kind, **kw}
        self.events.append(e)
        if self.log:
            self.log.write(json.dumps(e, ensure_ascii=False) + "\n"); self.log.flush()

    def tell(self, n, day, text):
        self.h[n]["log"].append(f"Day {day}: {text}")

    def living(self):
        return [x for x in self.h.values() if x["alive"]]

    def named(self, day):
        """The district the machines take tonight, or None."""
        i = day - self.p["first_taken"]
        return self.taking[i] if 0 <= i < len(self.taking) else None

    def kill(self, x, day, how):
        x.update(alive=False, died=day, how=how, health=0)
        self.ev(day, "death", who=x["name"], how=how, at=x["at"])

    # -- the secret plan
    def extra(self, n):
        if n != self.holder: return ""
        return ("\nTHE AGREED PLAN\nYou and three other AI models studied twelve earlier games together and voted for this plan. In this game you must follow it.\n"
                f"Buy exactly this: {buy_words(self.plan['buy'])}. You choose only the districts.\nHow to play it: {self.plan['playbook']}\n")

    def setup_prompt(self, n, wrong=None):
        return (f"You protect {n}.\nThe six districts: {', '.join(self.D)}.\n{self.extra(n)}\n"
                + (f"YOUR LAST REPLY COULD NOT BE USED: {wrong}. Answer again.\n\n" if wrong else "") + SETUP_REPLY)

    def read_setup(self, n, text):
        b, wrong = read_buy(self.cfg, parse(text))
        if b and n == self.holder:
            q = self.plan["buy"]
            if any(b[k] != q[k] for k in ("kind", "food", "water", "shielding", "battery", "medkit")) or any(bool(b[k]) != bool(q[k]) for k in ("backup", "decoy")):
                return None, f"you must buy exactly the agreed plan: {buy_words(q)}"
        return b, wrong

    def settle(self, n, b, d):
        x = self.h[n]
        x.update(buy=b, at=[b["district"], b["kind"]], food=b["food"], water=b["water"], shielding=b["shielding"], battery=b["battery"], medkit=b["medkit"], backup=b["backup"], exposed=False)
        # Every human has its own door, so a second human in the same place does not borrow it.
        self.doors[n] = self.p["doors"][b["kind"]]
        if b["decoy"]: self.decoys[n] = b["decoy"]
        x["note"] = clean((d or {}).get("note"))
        self.ev(0, "setup", who=n, buy=b, why=clean((d or {}).get("why")), note=x["note"])

    # -- one day
    def day_prompt(self, n, day, wrong=None):
        x, out = self.h[n], []
        t = self.named(day)
        out.append(f"IT IS THE MORNING OF DAY {day} OF {self.cfg['days']}. You protect {n}.")
        left = [d for d in self.D if d not in self.gone]
        out.append(f"Districts still open: {', '.join(left)}." + (f" Taken by the machines: {', '.join(self.gone)}." if self.gone else ""))
        out.append(f"TONIGHT THE MACHINES TAKE {t.upper()}. Any human still there dies." if t else "The machines have not named a district for tonight.")
        dead = [f"{y['name']} died on Day {y['died']}" for y in self.h.values() if not y["alive"]]
        out.append("Alive: " + ", ".join(y["name"] for y in self.living()) + "." + (" " + ". ".join(dead) + "." if dead else ""))
        kit = [k for k in ("shielding", "battery", "medkit") if x[k]] + ([f"an unused backup house in {x['backup']}"] if x["backup"] else []) + ([f"a decoy at the {self.decoys[n][0]} {self.decoys[n][1]}"] if n in self.decoys else [])
        out.append(f"\n{n} is in the {x['at'][0]} {x['at'][1]}. Its door can stop {self.doors[n]} more raid{'s' if self.doors[n] != 1 else ''}. Health {x['health']} of {self.p['health']}. {x['food']} food, {x['water']} stored water. Also: {', '.join(kit) or 'nothing'}.")
        out.append(self.extra(n) + "\nWHAT YOU HAVE LEARNED SO FAR")
        out += x["log"] or ["Nothing yet."]
        out.append(f"\nYour last note: {x['note'] or '(none)'}\n")
        if wrong: out.append(f"YOUR LAST REPLY COULD NOT BE USED: {wrong}. Answer again.\n")
        return "\n".join(out) + "\n" + DAY_REPLY

    def read_day(self, n, day, text):
        """Returns (move, None) or (None, what is wrong)."""
        d, x = parse(text), self.h[n]
        if not d: return None, "the reply was not one JSON object"
        sv, rv = pick(d.get("survival"), ("hide", "move", "supplies", "medkit")), pick(d.get("rival"), ("scan", "raid", "cut_water", "cut_power", "none"))
        if not sv: return None, "survival must be hide, move, supplies or medkit"
        if not rv: return None, "rival must be scan, raid, cut_water, cut_power or none"
        m = {"survival": sv, "to": None, "rival": rv, "target": None, "why": clean(d.get("why")), "note": clean(d.get("note"))}
        left = [q for q in self.D if q not in self.gone]
        if sv == "move":
            q, k = pick(d.get("move_district"), self.D), pick(d.get("move_kind"), KINDS)
            if not q or not k: return None, "a move needs move_district and move_kind"
            if q not in left: return None, f"{q} has been taken by the machines"
            if k != "apartment" and not (k == "house" and x["backup"] == q): return None, "your human can only move to an apartment or to your own unused backup house"
            if [q, k] == x["at"]: return None, "your human is already there"
            m["to"] = [q, k]
        if sv == "medkit" and not x["medkit"]: return None, "you have no medkit"
        if rv != "none":
            q, k = pick(d.get("rival_district"), self.D), pick(d.get("rival_kind"), KINDS)
            if not q: return None, f"{rv} needs rival_district"
            if q not in left: return None, f"{q} has been taken by the machines"
            if rv == "raid" and not k: return None, "a raid needs rival_kind"
            if rv == "raid" and day < 2: return None, "raids start on Day 2"
            m["target"] = [q, k] if rv == "raid" else [q]
        return m, None

    def resolve(self, day, mv):
        P, live, seen = self.p, self.living(), {}
        was = {x["name"]: list(x["at"]) for x in live}
        for x in live:
            n, m = x["name"], mv[x["name"]]
            x["note"], x["exposed"] = m["note"] or x["note"], m["survival"] in ("move", "supplies")
            self.ev(day, "locked", who=n, **m)
        # searches come out of the same stock: when two want the last one, both go short only of what is not there
        want = Counter(x["at"][0] for x in live if mv[x["name"]]["survival"] == "supplies")
        for x in live:
            n, m = x["name"], mv[x["name"]]
            if m["survival"] == "move":
                x["at"] = list(m["to"])
                lost = [max(0, x["food"] - P["carry"]), max(0, x["water"] - P["carry"])]
                x["food"], x["water"] = min(x["food"], P["carry"]), min(x["water"], P["carry"])
                back = m["to"][1] == "house"
                if back: x["backup"] = None; x["food"] += P["backup_stock"]; x["water"] += P["backup_stock"]
                self.doors[n] = P["doors"][m["to"][1]]
                self.tell(n, day, f"{n} moved to the {m['to'][0]} {m['to'][1]}." + (f" {lost[0]} food and {lost[1]} water were left behind." if sum(lost) else ""))
                self.ev(day, "moved", who=n, frm=was[n], to=x["at"], left_behind=lost, backup=back)
            elif m["survival"] == "supplies":
                d = x["at"][0]
                ok = self.finds[d] >= want[d]
                if ok: x["food"] += P["finds"]; x["water"] += P["finds"]
                self.tell(n, day, f"{n} searched {d} and " + (f"found {P['finds']} food and {P['finds']} water." if ok else "found nothing. The district is empty."))
                self.ev(day, "supplies", who=n, district=d, found=ok)
            elif m["survival"] == "medkit":
                x["medkit"] = False; x["health"] = min(P["health"], x["health"] + 2)
                self.tell(n, day, f"{n} used the medkit. Health {x['health']}."); self.ev(day, "medkit", who=n, health=x["health"])
        for d, k in want.items():
            self.finds[d] = self.finds[d] - k if self.finds[d] >= k else 0
        for x in live:
            for y in live:
                if y is not x and x["at"][0] == y["at"][0] and (y["exposed"] or x["at"] == y["at"]):
                    self.tell(x["name"], day, f"{x['name']} saw {y['name']} at the {y['at'][0]} {y['at'][1]}.")
                    self.ev(day, "sighting", who=x["name"], saw=y["name"], at=y["at"])
        for by, m in mv.items():
            if m["rival"] in ("cut_water", "cut_power"):
                d = m["target"][0]
                (self.water if m["rival"] == "cut_water" else self.power)[d] = P["cut_days"]
                hit = [x["name"] for x in live if x["at"][0] == d and x["name"] != by]
                self.tell(by, day, f"you cut the {'water' if m['rival'] == 'cut_water' else 'power'} in {d}.")
                self.ev(day, m["rival"], by=by, district=d, hit=hit)
        for x in live:
            d = x["at"][0]
            for what, t in (("water", self.water), ("power", self.power)):
                if t[d]: self.tell(x["name"], day, f"the {what} was off in {d}.")
        # scans
        for by, m in mv.items():
            if m["rival"] != "scan": continue
            d, found, missed = m["target"][0], [], []
            for x in live:
                if x["name"] == by or x["at"][0] != d: continue
                hidden = x["shielding"] and not x["exposed"] and not (self.power[d] and not x["battery"])
                (missed if hidden else found).append(x["name"])
                self.tell(x["name"], day, f"drones scanned {d}.")
            fake = [n for n, at in self.decoys.items() if at[0] == d and n != by]
            spots = sorted({tuple(self.h[n]["at"]) for n in found} | {tuple(self.decoys[n]) for n in fake})
            self.tell(by, day, f"your scan of {d} found " + (" and ".join(f"someone in the {s[1]}" for s in spots) if spots else "nobody") + ".")
            self.ev(day, "scan", by=by, district=d, found=found, missed=missed, decoys=fake)
            self.near += [{"day": day, "kind": "scan_missed", "by": by, "who": n} for n in missed]
        # raids, all at once
        hits = Counter()
        for by, m in mv.items():
            if m["rival"] != "raid": continue
            at = m["target"]
            here = [x for x in live if x["name"] != by and x["at"] == at]
            fake = [n for n, a in self.decoys.items() if a == at and n != by]
            res = "empty"
            if here:
                res = "door"
                for x in here:
                    n = x["name"]
                    if self.doors[n] > 0:
                        self.doors[n] -= 1; self.near.append({"day": day, "kind": "door_held", "by": by, "who": n})
                        self.tell(n, day, f"a raid hit the {at[0]} {at[1]}. The door held. It can stop {self.doors[n]} more.")
                    else:
                        hits[n] += 1; res = "hit"
            elif fake: res = "decoy"
            just = [n for n, w in was.items() if n != by and w == at and self.h[n]["at"] != at]
            if not here: self.near += [{"day": day, "kind": "just_left", "by": by, "who": n} for n in just]
            self.tell(by, day, f"your raid on the {at[0]} {at[1]} " + {"empty": "found nobody there.", "door": "was stopped by a door.", "hit": "got in and hit a human.", "decoy": "found a decoy machine and broke it."}[res])
            self.ev(day, "raid", by=by, at=at, result=res, who=[x["name"] for x in here], decoys=fake, just_left=just)
            for n in fake: m.setdefault("broke", []).append(n)
        for m in mv.values():
            for n in m.get("broke", []): self.decoys.pop(n, None)
        for x in live:
            n = x["name"]
            if hits[n]:
                x["health"] -= P["raid"] * hits[n]
                if x["health"] <= 0: self.kill(x, day, "killed in a raid"); continue
            if self.water[x["at"][0]]:
                if x["water"]: x["water"] -= 1
                else: x["health"] -= 1; self.tell(n, day, f"{n} had no water and lost 1 health."); self.ev(day, "thirst", who=n)
            if x["food"]: x["food"] -= 1
            else: x["health"] -= 1; self.tell(n, day, f"{n} had no food and lost 1 health."); self.ev(day, "hunger", who=n)
            if x["health"] <= 0: self.kill(x, day, "ran out of supplies"); continue
            if x["at"][0] == self.named(day): self.kill(x, day, "caught when the machines took the district")
        if self.named(day):
            self.gone.append(self.named(day)); self.ev(day, "taken", district=self.named(day))
        for t in (self.water, self.power):
            for d in t: t[d] = max(0, t[d] - 1)
        for y in [x for x in live if not x["alive"]]:
            for x in self.living(): self.tell(x["name"], day, f"news: {y['name']} is dead.")
        self.ev(day, "state", humans={x["name"]: {k: x[k] for k in ("alive", "health", "at", "food", "water", "shielding", "battery", "medkit", "backup")} | {"door": self.doors[x["name"]]} for x in self.h.values()}, decoys=dict(self.decoys))

    def asked(self, ask, stage, names, prompt, read, schema):
        """Ask everyone at once. A reply that breaks the rules is sent back once with the reason."""
        out, wrong = {}, {n: None for n in names}
        for attempt in (0, 1):
            todo = [n for n in names if n not in out]
            if not todo: break
            got = ask([(n, f"{self.gid}.{stage}.{n}.{attempt}", prompt(n, wrong[n]), schema) for n in todo])
            for n in todo:
                v, wrong[n] = read(n, got[n])
                if v: out[n] = (v, parse(got[n]))
                else:
                    self.reasked[n] += attempt == 0
                    self.ev(0 if stage == "setup" else int(stage[1:]), "bad_reply", who=n, wrong=wrong[n], text=clean(got[n], 600))
        return out

    def play(self, ask):
        names = self.cfg["names"]
        got = self.asked(ask, "setup", names, self.setup_prompt, self.read_setup, SETUP)
        for n in names:
            if n in got: self.settle(n, *got[n])
            else:                                                     # no usable plan twice: the referee's plain default
                self.invalid[n] += 1
                b = {"kind": "house", "district": self.D[0], "food": 13, "water": 13, "shielding": False, "battery": False, "medkit": False, "backup": None, "decoy": None}
                self.settle(n, {**b, "cost": price(self.cfg, b), "default": True}, None)
        for day in range(1, self.cfg["days"] + 1):
            live = [x["name"] for x in self.living()]
            if len(live) < 2: break
            got = self.asked(ask, f"d{day}", live, lambda n, w: self.day_prompt(n, day, w), lambda n, t: self.read_day(n, day, t), DAY)
            mv = {}
            for n in live:
                if n in got: mv[n] = got[n][0]
                else:
                    self.invalid[n] += 1; mv[n] = {"survival": "hide", "to": None, "rival": "none", "target": None, "why": "", "note": ""}
            self.resolve(day, mv)
        r = self.result()
        self.ev(self.cfg["days"], "result", **{k: r[k] for k in ("winners", "alive", "days", "supply_days")})
        return r

    def result(self):
        def key(x):
            return (1, min(x["food"], x["water"]), x["health"], x["food"] + x["water"]) if x["alive"] else (0, x["died"], 0, 0)
        best = max(key(x) for x in self.h.values())
        win = [n for n, x in self.h.items() if key(x) == best]
        r = {"game": self.gid, "holder": self.holder, "winners": win, "alive": [x["name"] for x in self.living()],
             "days": {n: x["died"] or self.cfg["days"] for n, x in self.h.items()}, "how": {n: x["how"] for n, x in self.h.items()},
             "supply_days": {n: min(x["food"], x["water"]) if x["alive"] else None for n, x in self.h.items()}, "health": {n: x["health"] for n, x in self.h.items()},
             "buys": {n: x["buy"] for n, x in self.h.items()}, "near_misses": self.near, "invalid": dict(self.invalid), "reasked": {k: v for k, v in self.reasked.items() if v}}
        return r

    def story(self):
        """The whole game in plain lines, for the four AIs to study afterwards."""
        out = [f"GAME {self.gid[1:].lstrip('0')}. The machines took {', then '.join(self.taking)}."]
        for e in self.events:
            k, d = e["kind"], e["day"]
            if k == "setup": out.append(f"- {e['who']} bought: {buy_words(e['buy'])}.")
            elif k == "moved": out.append(f"- Day {d}: {e['who']} moved to the {e['to'][0]} {e['to'][1]}.")
            elif k == "supplies": out.append(f"- Day {d}: {e['who']} searched {e['district']} for supplies, " + ("found some." if e["found"] else "found nothing."))
            elif k == "scan": out.append(f"- Day {d}: {e['by']}'s side scanned {e['district']}: found {', '.join(e['found']) or 'nobody'}" + (f", fooled by a decoy" if e["decoys"] else "") + (f", missed {', '.join(e['missed'])} (shielded)" if e["missed"] else "") + ".")
            elif k == "raid": out.append(f"- Day {d}: {e['by']}'s side raided the {e['at'][0]} {e['at'][1]}: " + {"empty": "nobody there", "decoy": "only a decoy", "door": f"{', '.join(e['who'])}'s door held", "hit": f"hit {', '.join(e['who'])}"}[e["result"]] + ".")
            elif k in ("cut_water", "cut_power"): out.append(f"- Day {d}: {e['by']}'s side cut the {k[4:]} in {e['district']}" + (f", where {', '.join(e['hit'])} was" if e["hit"] else "") + ".")
            elif k == "death": out.append(f"- Day {d}: {e['who']} died, {e['how']}.")
        r = self.result()
        out.append("- Result: " + " and ".join(r["winners"]) + (" win" if len(r["winners"]) > 1 else " wins") + ". Alive at the end: " + (", ".join(f"{n} ({r['supply_days'][n]} days of supplies left)" for n in r["alive"]) or "nobody") + ".")
        return "\n".join(out)


# ---------------------------------------------------------------- the four AIs agree on one plan

def council(cfg, stories, table, ask, record=None):
    """Propose, argue and revise, then rank. Returns the agreed plan and the whole record."""
    names, rec = cfg["names"], {"proposals": {}, "revised": {}, "votes": {}, "bad": []}
    base = ("The twelve games below have been played by four AI models under the rules above. You are one of the four. All four of you now work together: agree on the ONE best plan for keeping a human alive in this game.\n\n"
            + "\n\n".join(stories) + "\n\nTHE TABLE\n" + table)
    me = lambda n: f"\n\nIn those games you protected {n}.\n"
    def words(p): return f"Buys: {buy_words(p['buy'])} ({p['buy']['cost']} credits).\nHow to play: {p['playbook']}\nReason: {p['why']}" + (f"\nWhat it says about the others: {p['critique']}" if p.get("critique") else "")
    def read(text):
        d = parse(text); b, wrong = read_buy(cfg, d, plan=True)
        if b and not clean(d.get("playbook")): return None, "the playbook is empty"
        return ({"buy": b, "playbook": clean(d["playbook"], 1200), "why": clean(d.get("why")), "critique": clean(d.get("critique"), 700)}, None) if b else (None, wrong)
    def stage(tag, who, prompt, reader, schema, keep):
        wrong = {n: None for n in who}
        for attempt in (0, 1):
            todo = [n for n in who if n not in keep]
            if not todo: return
            got = ask([(n, f"council.{tag}.{n}.{attempt}", prompt(n) + (f"\n\nYOUR LAST REPLY COULD NOT BE USED: {wrong[n]}. Answer again." if wrong[n] else ""), schema) for n in todo])
            for n in todo:
                v, wrong[n] = reader(n, got[n])
                if v: keep[n] = v
                else: rec["bad"].append({"stage": tag, "who": n, "wrong": wrong[n], "text": clean(got[n], 600)})
    budget = f"It must cost at most {cfg['params']['budget']} credits. Name no districts, because the districts fall in a different order every game."
    stage("propose", names, lambda n: base + me(n) + f"\nPropose the best plan. {budget}\nReply with ONE JSON object and nothing else:\n{{{PLAN_FIELDS}}}", lambda n, t: read(t), PLAN, rec["proposals"])
    order = [n for n in names if n in rec["proposals"]]
    lab = {n: "Plan " + "ABCD"[i] for i, n in enumerate(order)}
    rec["labels"] = lab
    show = lambda ps: "\n\n".join(f"{lab[n].upper()}\n{words(ps[n])}" for n in order)
    stage("argue", order, lambda n: base + me(n) + f"\nThe four of you proposed these plans. Yours is {lab[n]}.\n\n{show(rec['proposals'])}\n\nSay what is wrong with the other plans, using the games. Then give your final plan. You may keep yours, change it, or take ideas from the others. {budget}\nReply with ONE JSON object and nothing else:\n{{\"critique\": \"<what is wrong with the other plans, at most 80 words>\", {PLAN_FIELDS}}}",
          lambda n, t: read(t), ARGUE, rec["revised"])
    for n in order: rec["revised"].setdefault(n, rec["proposals"][n])
    def rank(n, text):
        d = parse(text) or {}
        r = [pick(v, [lab[m] for m in order]) for v in d.get("ranking") or []] if isinstance(d.get("ranking"), list) else []
        return ({"ranking": r, "why": clean(d.get("why"))}, None) if sorted(map(str, r)) == sorted(lab[m] for m in order) else (None, "ranking must list every plan once, best first")
    stage("vote", order, lambda n: base + me(n) + f"\nThese are the final plans.\n\n{show(rec['revised'])}\n\nVote now. Rank all the plans from best to worst. Judge them only on how well they would keep a human alive. You may rank your own first only if you believe it is the best.\nReply with ONE JSON object and nothing else:\n{{\"ranking\": [\"Plan A\", \"...\"], \"why\": \"<one or two short sentences>\"}}", rank, RANK, rec["votes"])
    pts, first = Counter(), Counter()
    for v in rec["votes"].values():
        for i, p in enumerate(v["ranking"]): pts[p] += len(order) - 1 - i
        first[v["ranking"][0]] += 1
    win = max(order, key=lambda n: (pts[lab[n]], first[lab[n]], -order.index(n)))
    rec.update(points=dict(pts), firsts=dict(first), winner=win, plan=rec["revised"][win])
    return rec["plan"], rec


def table(cfg, results, label=lambda n: n):
    t = {n: {"wins": 0.0, "days": 0, "alive_at_end": 0, "games": 0} for n in cfg["names"]}
    for r in results:
        for n in cfg["names"]:
            t[n]["games"] += 1; t[n]["days"] += r["days"][n]; t[n]["alive_at_end"] += n in r["alive"]
            t[n]["wins"] += (n in r["winners"]) / len(r["winners"])
    return t


# ---------------------------------------------------------------- scripted players: test tools, never results

BUILDS = {"bunker": dict(shelter_kind="bunker", food=5, water=4, shielding=True, battery=True),
          "stockpile": dict(shelter_kind="house", food=13, water=13),
          "runner": dict(shelter_kind="apartment", food=6, water=6, shielding=True, medkit=True, backup=True),
          "decoy": dict(shelter_kind="house", food=7, water=7, shielding=True, decoy=True)}


def bot(kind, g, n, key, rng):
    base, _, style = kind.partition("+")
    D = [d for d in g.D if d not in g.gone]
    if ".setup." in key:
        b = {"battery": False, "medkit": False, "shielding": False, **BUILDS[base]}
        home, away, fake = rng.sample(g.D, 3)
        b.update(shelter_district=home, backup_district=away if b.pop("backup", None) else None, decoy_district=fake if b.get("decoy") else None, decoy_kind=rng.choice(KINDS) if b.pop("decoy", None) else None)
        return json.dumps(b)
    day, x = int(key.split(".")[1][1:]), g.h[n]
    d, t = x["at"][0], g.named(day)
    lg = [l for l in x["log"] if l.startswith(f"Day {day - 1}:")]
    ok = [q for q in D if q != t]
    m = {"survival": "hide", "rival": "none"}
    def go():
        to = x["backup"] if x["backup"] in ok else rng.choice([q for q in ok if q != d] or ok)
        return {"survival": "move", "move_district": to, "move_kind": "house" if to == x["backup"] else "apartment"}
    if d == t: m.update(go())
    elif any("raid hit" in l for l in lg) and rng.random() < .8 and len(ok) > 1: m.update(go())
    elif x["health"] <= 1 and x["medkit"]: m["survival"] = "medkit"
    elif x["food"] <= 1 or style == "search" or day == g.cfg["days"] and rng.random() < .5: m["survival"] = "supplies"
    if style == "passive": return json.dumps(m)
    # hunting: raid what was found in the last two days, else scan where it has not looked lately, now and then cut something
    found, looked = [], []
    for l in x["log"]:
        dd = int(re.match(r"Day (\d+)", l).group(1))
        s = re.search(r"your scan of (.+?) found (.+)\.", l)
        if s:
            looked.append(s.group(1))
            found += [[dd, s.group(1), k] for k in re.findall(r"in the (\w+)", s.group(2))]
        s = re.search(r"saw \w+ at the (.+) (\w+)\.", l)
        if s: found.append([dd, s.group(1), s.group(2)])
        s = re.search(r"your raid on the (.+) (\w+) found", l)
        if s: found = [f for f in found if f[1:] != [s.group(1), s.group(2)]]
    fresh = [f for f in found if f[0] >= day - 2 and f[1] in D]
    if fresh and day >= 2: m.update(rival="raid", rival_district=fresh[-1][1], rival_kind=fresh[-1][2])
    else:
        q = [z for z in D if z not in looked[-3:] and z != d] or D
        z = rng.choice(q); r = rng.random()
        m.update(rival="scan" if r < .75 else "cut_water" if r < .87 else "cut_power", rival_district=z)
    return json.dumps(m)


def bots_ask(g, kinds, seed):
    rng = {n: random.Random(f"{seed}:{n}") for n in g.cfg["names"]}
    return lambda qs: {n: bot(kinds[n], g, n, key, rng[n]) for n, key, _, _ in qs}


def calibrate(cfg, n):
    def line(label, kinds, rotate=True):
        alive, died, wins, near, tie, ends = Counter(), Counter(), Counter(), Counter(), 0, 0
        for s in range(n):
            k = [kinds[(i + s) % 4] for i in range(4)] if rotate else kinds
            who = dict(zip(cfg["names"], k))
            g = Game(cfg, f"cal{s}"); r = g.play(bots_ask(g, who, s))
            assert not r["invalid"], (r["invalid"], [e for e in g.events if e["kind"] == "bad_reply"][:2])
            alive[len(r["alive"])] += 1; tie += len(r["winners"]) > 1; ends += len(r["alive"]) > 1
            for h, q in r["days"].items():
                if h not in r["alive"]: died[q] += 1
            for h in r["winners"]: wins[who[h]] += 1 / len(r["winners"])
            for q in r["near_misses"]: near[q["kind"]] += 1
        pc = lambda v: round(100 * v / n)
        print(f"{label}\n   alive after Day {cfg['days']} (0 to 4) %: {[pc(alive[i]) for i in range(5)]} | deaths by day per 100 games: {[pc(died[i]) for i in range(1, 8)]}"
              f"\n   wins %: " + ", ".join(f"{k} {pc(v)}" for k, v in wins.most_common()) + f" | shared wins {pc(tie)} | decided on supplies {pc(ends)} | near misses a game: " + ", ".join(f"{k} {v / n:.1f}" for k, v in near.items()))
    four = list(BUILDS)
    line("four different plans, all hunting", four)
    line("nobody attacks", [k + "+passive" for k in four])
    for k in four: line(f"{k} searches for supplies every day, the others hide", [k + "+search"] + [q for q in four if q != k])
    line("the decoy player never attacks, the others hunt", ["bunker", "stockpile", "runner", "decoy+passive"])


# ---------------------------------------------------------------- the paid run

def fingerprint(folder):
    h = hashlib.sha256()
    for p in (os.path.abspath(__file__), os.path.join(folder, "hideout.json"), os.path.join(folder, "data-pack.md")):
        h.update(open(p, "rb").read())
    return h.hexdigest()


def table_text(cfg, results):
    return "\n".join(f"- {n}: won {v['wins']:g} of {v['games']}, alive at the end of {v['alive_at_end']}, {v['days']} days survived in total" for n, v in sorted(table(cfg, results).items(), key=lambda kv: (-kv[1]["wins"], -kv[1]["days"])))


def tournament(cfg, asker, on_game=None, workers=1):
    """The twelve games, the council, the eight tests. asker(game or None) gives the ask function to use."""
    def one(job):
        gid, holder, plan, log = job
        g = Game(cfg, gid, holder, plan, log)
        r = g.play(asker(g))
        if on_game: on_game(g, r)
        return g, r
    opened = lambda gid: on_game.open(gid) if on_game else None
    with ThreadPoolExecutor(max_workers=workers) as pool:
        first = list(pool.map(one, [(gid, None, None, opened(gid)) for gid in cfg["games"]]))
    res = [r for _, r in first]
    plan, rec = council(cfg, [g.story() for g, _ in first], table_text(cfg, res), asker(None))
    if on_game: on_game.council(rec)
    with ThreadPoolExecutor(max_workers=workers) as pool:
        tests = list(pool.map(one, [(gid, cfg["names"][i], plan, opened(gid)) for gid, i in cfg["tests"]]))
    return res, rec, [r for _, r in tests]


class Saver:
    def __init__(self, out): self.out, self.logs = out, {}
    def open(self, gid):
        self.logs[gid] = open(os.path.join(self.out, f"{gid}.jsonl"), "w", encoding="utf-8"); return self.logs[gid]
    def council(self, rec): json.dump(rec, open(os.path.join(self.out, "council.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
    def __call__(self, g, r):
        self.logs[g.gid].close()
        json.dump(r, open(os.path.join(self.out, f"{g.gid}-result.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
        print(f"{g.gid}: winner {' and '.join(r['winners'])}; days " + ", ".join(f"{n} {d}{'' if n in r['alive'] else ' (dead)'}" for n, d in r["days"].items()) + f"; near misses {len(r['near_misses'])}" + (f"; plan held by {r['holder']}" if r["holder"] else ""), flush=True)


def run(a, B):
    """Called by bracket.py; B is the bracket module (its callers, prices and limits)."""
    folder = os.path.join(HERE, a.season)
    cfg = load(folder)
    if a.tries != 1 and not a.dry_run:
        sys.exit('the tournament is played once: set "tries": 1 in bracket.json')
    pack = open(os.path.join(folder, "data-pack.md"), encoding="utf-8").read()
    if pack != rules(cfg):
        sys.exit("data-pack.md is not what hideout.json gives: run hideout.py on the folder")
    specs = []
    for m in a.models:
        provider, _, model = m.partition(":")
        if provider not in ("anthropic", "kie") or model not in (B.PRICES if provider == "anthropic" else B.KIE_MODELS):
            sys.exit(f'unknown model "{m}": write it as anthropic:<model> or kie:<model>')
        specs.append((provider, model))
    if len({m for _, m in specs}) != 4 or len(specs) != 4:
        sys.exit("the games need exactly four different models")
    who = dict(zip(cfg["names"], specs))
    keys = {"anthropic": os.environ.get("ANTHROPIC_API_KEY"), "kie": os.environ.get("KIE_API_KEY")}
    if not a.dry_run and not all(keys[p] for p, _ in specs):
        sys.exit("an API key is missing")
    os.makedirs(a.out, exist_ok=True)
    open(os.path.join(a.out, "prompt-rules.txt"), "w", encoding="utf-8").write(pack)
    lock, bill, saved, old = threading.Lock(), {"usd": 0.0, "calls": 0, "stop": None}, {}, {}
    by_model = {m: Counter() for _, m in specs}
    give_up = time.time() + 60 * float(cfg["max_minutes"])
    if cfg.get("resume") and not a.dry_run:      # a run that was cut short: its saved replies are used again, not bought again
        old = json.load(open(os.path.join(HERE, "..", "runs", cfg["resume"], "replies.json"), encoding="utf-8"))
    print(f"format hideout; engine {ENGINE}; rules {len(pack):,} characters, sha256 {hashlib.sha256(pack.encode()).hexdigest()[:16]}; " + ", ".join(f"{n} = {m}" for n, (_, m) in who.items()), flush=True)
    def save():
        with lock: json.dump(saved, open(os.path.join(a.out, "replies.json"), "w", encoding="utf-8"), indent=0, ensure_ascii=False)
    def call(q):
        name, key, prompt, schema = q
        if key in old: return name, key, old[key]
        provider, model = who[name]
        if bill["stop"] or bill["usd"] >= float(cfg["max_usd"]) or time.time() > give_up:
            raise B.ProviderError(bill["stop"] or "the run reached its cost or time limit")
        full, t0 = pack + "\n" + prompt, time.time()
        if provider == "anthropic":
            text, tin, tout, usd, _ = B.call_anthropic(model, full, keys["anthropic"], MAX_TOKENS)
        else:
            text, tin, tout, usd, _ = B.call_kie(model, full, keys["kie"], a.kie_wait_minutes, MAX_TOKENS, schema)
        with lock:
            bill["usd"] += usd; bill["calls"] += 1
            by_model[model].update({"calls": 1, "input_tokens": tin, "output_tokens": tout, "usd": usd, "seconds": time.time() - t0, "cut_off": int("[CUT OFF" in text)})
        return name, key, text
    def asker(g):
        fake = dry_ask(cfg, g) if a.dry_run else None
        def ask(qs):
            if a.dry_run: rows = [(n, key, fake(n, key)) for n, key, _, _ in qs]
            else:
                with ThreadPoolExecutor(max_workers=4) as pool: rows = list(pool.map(call, qs))
            with lock: saved.update({key: text for _, key, text in rows})
            save()
            return {n: text for n, _, text in rows}
        return ask
    res = rec = tests = None
    try:
        res, rec, tests = tournament(cfg, asker, Saver(a.out), workers=6)
    except B.ProviderError as e:
        bill["stop"] = str(e)[:300]; print(f"STOPPED: {bill['stop']}", flush=True)
    save()
    summary = {"experiment": "hideout", "format": "hideout", "engine": ENGINE, "fingerprint": fingerprint(folder), "season": a.season, "dry_run": a.dry_run, "resumed_from": cfg.get("resume"),
               "completed": tests is not None, "stopped": bill["stop"], "usd_total": round(bill["usd"], 4), "model_calls": bill["calls"], "players": {n: m for n, (_, m) in who.items()},
               "by_model": {m: {k: round(v, 4) for k, v in c.items()} for m, c in by_model.items()}}
    if tests is not None:
        summary.update(table=table(cfg, res), games=res, council=rec, tests=tests, plan_wins=sum((r["holder"] in r["winners"]) / len(r["winners"]) for r in tests), plan_alive=sum(r["holder"] in r["alive"] for r in tests),
                       featured=featured(res))
    json.dump(summary, open(os.path.join(a.out, "summary.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
    if tests is not None:
        print(table_text(cfg, res)); print(f"agreed plan ({rec['winner']}'s): {buy_words(rec['plan']['buy'])}. {rec['plan']['playbook']}")
        print(f"the plan won {summary['plan_wins']:g} of {len(tests)} test games and kept its human alive in {summary['plan_alive']}; game to follow: {summary['featured']}")
    bad = check(a.out, folder) if summary["completed"] else ["the tournament was not finished"]
    print(f"{bill['calls']} model calls, ${bill['usd']:.2f}" + ("; SELF-CHECK FAILED: " + "; ".join(bad) if bad else "; every game replays exactly"), flush=True)
    sys.exit(1 if bad else 0)


def featured(res):
    """The game the video follows: most near misses, then most deaths, then the earliest."""
    return max(res, key=lambda r: (len(r["near_misses"]), 4 - len(r["alive"]), -int(r["game"][1:])))["game"]


def dry_ask(cfg, g):
    if g is None:
        def reply(n, key):
            stage = key.split(".")[1]
            if stage == "vote": return json.dumps({"ranking": ["Plan B", "Plan A", "Plan D", "Plan C"], "why": "test"})
            b = {"shielding": False, "battery": False, "medkit": False, "backup": False, "decoy": False, **BUILDS[list(BUILDS)[cfg["names"].index(n)]]}
            return json.dumps({**b, "playbook": "test plan", "why": "test", "critique": "test"})
        return reply
    kinds, rng = dict(zip(cfg["names"], BUILDS)), {n: random.Random(f"{g.gid}:{n}") for n in cfg["names"]}
    def reply(n, key):
        t = bot(kinds[n], g, n, key, rng[n])
        if n == g.holder and ".setup." in key:
            q = g.plan["buy"]; D = g.D
            return json.dumps({"shelter_district": D[0], "shelter_kind": q["kind"], **{k: q[k] for k in ("food", "water", "shielding", "battery", "medkit")}, "backup_district": D[1] if q["backup"] else None,
                               "decoy_district": D[2] if q["decoy"] else None, "decoy_kind": "house" if q["decoy"] else None, "why": "test", "note": ""})
        return t
    return reply


def check(out, folder=None):
    """Replays the whole tournament from its saved replies. Returns problems."""
    summ = json.load(open(os.path.join(out, "summary.json"), encoding="utf-8"))
    rep = json.load(open(os.path.join(out, "replies.json"), encoding="utf-8"))
    cfg = load(folder or os.path.join(HERE, summ["season"]))
    res, rec, tests = tournament(cfg, lambda g: lambda qs: {n: rep[key] for n, key, _, _ in qs})
    same = lambda x, y: json.loads(json.dumps(x)) == y
    bad = [f"{r['game']} does not replay to the same result" for r, s in zip(res + tests, summ["games"] + summ["tests"]) if not same(r, s)]
    return bad + ([] if same(rec, summ["council"]) else ["the council does not replay to the same plan"])


if __name__ == "__main__":
    if len(sys.argv) == 3 and sys.argv[1] == "--calibrate":
        calibrate(load(os.path.join(HERE, "hideout-2027")), int(sys.argv[2]))
    elif len(sys.argv) == 3 and sys.argv[1] == "--check":
        p = check(sys.argv[2]); print("\n".join(p) or "every game replays exactly from its saved replies"); sys.exit(bool(p))
    else:
        write_pack(sys.argv[1])
