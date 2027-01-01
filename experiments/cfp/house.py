#!/usr/bin/env python3
"""The $100,000 house, for the AIRunsEverything channel: four AIs each design a small house for the same lot at the edge of Oklahoma City.
Fixed code measures every design. See README-house.md.

  python3 experiments/cfp/house.py experiments/cfp/house-2027            (re)writes data-pack.md, no model call
  python3 experiments/cfp/house.py experiments/cfp/house-2027 --gate     the contractor's house and scripted houses, no model call

A paid run: bracket.json with "format": "house", "season": "house-2027", "tries": 3. Daniel's OK first.
The AIs' own totals are never used: price, owner hours, energy, upkeep and every test come from this file, house_energy.py and house.json.
"""
import copy, hashlib, json, math, os, random, sys, threading
from concurrent.futures import ThreadPoolExecutor

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import house_energy as E

ENGINE = "house-1.0"
TASKS = {"painting": "inside paint", "flooring": "floor finish", "trim_and_doors": "trim, inside and outside doors", "insulation": "batts, blown insulation, foam board and air sealing (never spray foam)", "drywall": "hang and finish drywall",
         "siding": "siding on one-story walls", "cabinets": "kitchen cabinets", "fixtures": "connect the bathroom fixtures", "framing_help": "a quarter of the wood framing labor, beside a hired crew",
         "natural_walls": "half of the labor on straw bale, cob or earthbag walls", "drainage": "swale, gravel drain and gutters"}
CATS = ("construction", "maintenance", "durability", "energy", "hazards", "comfort", "ease")
_o = lambda p: {"type": "object", "additionalProperties": False, "required": list(p), "properties": p}
_a = lambda i: {"type": "array", "items": i}
_s, _n, _b = {"type": "string"}, {"type": "number"}, {"type": "boolean"}
ROOM = _o({"name": _s, "kind": _s, "floor": _n, "x": _n, "y": _n, "w": _n, "d": _n})
FIELDS = {"name": _s, "idea": _s, "length_ft": _n, "width_ft": _n, "wall_height_ft": _n, "stories": _n, "walls": _s, "extra_foam_inches": _n, "bermed_sides": _s, "siding": _s, "roof": _s, "roof_cover": _s, "roof_color": _s,
          "roof_insulation": _s, "overhang_ft": _n, "foundation": _s, "slab_edge_foam": _b, "windows_north": _n, "windows_east": _n, "windows_south": _n, "windows_west": _n, "window_type": _s, "outside_doors": _n, "air_sealing": _s,
          "fresh_air_machine": _b, "heating_cooling": _s, "wood_stove": _b, "water_heater": _s, "solar_kw": _n, "battery_kwh": _n, "floor_finish": _s, "dryer": _b, "tornado_connections": _b, "storm_shelter": _b, "termite_treatment": _b,
          "gutters": _b, "drainage": _b, "rain_tank": _b, "owner_manages": _b, "owner_tasks": _a(_s), "rooms": _a(ROOM)}
DESIGN = _o({**FIELDS, "why": _s})
SIZE_SCHEMA = _o({"square_feet": _n, "why": _s})
ATTACK = _o({"attacks": _a(_o({"house": _s, "weakness": _s, "fix": _s}))})
VOTE = _o({"accept": _a(_s), "best": _s, "why": _s})
NAMES = {"claude-haiku-5-5": "Claude", "gpt-6-1-terra": "ChatGPT", "grok-4-7": "Grok", "gemini-4-hydrogen": "Gemini"}


def load(folder):
    return json.load(open(os.path.join(folder, "house.json"), encoding="utf-8"))


# ------------------------------------------------------------------ reading a design

def read_design(P, d):
    """(clean design, list of problems). Nothing is filled in for the AI."""
    if not isinstance(d, dict): return None, ["no JSON object was found in the answer"]
    x, bad = {}, []
    for k, t in FIELDS.items():
        v = d.get(k)
        if k not in d: bad.append(f'"{k}" is missing'); continue
        if t is _n:
            try: v = float(v)
            except (TypeError, ValueError): bad.append(f'"{k}" must be a number'); continue
            if not math.isfinite(v) or v < 0: bad.append(f'"{k}" must be zero or more'); continue
        elif t is _b:
            if not isinstance(v, bool): bad.append(f'"{k}" must be true or false'); continue
        elif t is _s: v = str(v).strip()
        x[k] = v
    if bad: return None, bad
    pick = lambda k, table: x[k] in table or bad.append(f'"{k}" is "{x[k]}", which is not on the list')
    ok = [pick(k, P[t]) for k, t in (("walls", "walls"), ("siding", "siding"), ("roof", "roof"), ("roof_cover", "cover"), ("roof_insulation", "roof_insulation"), ("foundation", "foundation"), ("window_type", "windows"),
                                     ("heating_cooling", "hvac"), ("water_heater", "water_heater"), ("floor_finish", "floor_finish"))]
    if x["roof_color"] not in ("light", "dark"): bad.append('"roof_color" must be light or dark')
    if x["air_sealing"] not in ("standard", "tight", "very_tight"): bad.append('"air_sealing" must be standard, tight or very_tight')
    x["bermed_sides"] = "".join(c for c in "NESW" if c in x["bermed_sides"].upper()) if x["bermed_sides"].lower() not in ("none", "") else ""
    x["owner_tasks"] = sorted({str(t).strip() for t in x["owner_tasks"]}) if isinstance(x["owner_tasks"], list) else bad.append('"owner_tasks" must be a list')
    for t in x["owner_tasks"] or []:
        if t not in TASKS: bad.append(f'owner task "{t}" is not on the list')
    if bad: return None, bad
    w, L, B, S = P["walls"][x["walls"]], x["length_ft"], x["width_ft"], x["stories"]
    lim = [(8 <= B <= 40 and 12 <= L <= 80, "width must be 8 to 40 ft and length 12 to 80 ft"), (L >= B, "length must be at least the width"), (8 <= x["wall_height_ft"] <= 12, "wall_height_ft is per story, 8 to 12"), (S in (1, 2), "stories must be 1 or 2"),
           (x["overhang_ft"] <= 4, "overhang_ft can be at most 4"), (x["extra_foam_inches"] <= 4, "extra_foam_inches can be at most 4"), (x["solar_kw"] <= 12 and x["battery_kwh"] <= 40, "solar is limited to 12 kW and the battery to 40 kWh"),
           (1 <= x["outside_doors"] <= 4, "outside_doors must be 1 to 4")]
    bad += [m for good, m in lim if not good]
    if bad: return None, bad
    if w.get("round") and (abs(L - B) > .01 or S != 1): bad.append("a dome is round: length and width must be the same (its diameter), one story")
    if w.get("only_width") and (B % 8 or L not in (20, 40)): bad.append("containers are 8 ft wide and 20 or 40 ft long: length_ft must be 20 or 40 and width_ft a multiple of 8")
    if bool(w.get("own_roof")) != (x["roof"] == "with_shell") or bool(w.get("own_roof")) != (x["roof_cover"] == "with_shell"): bad.append('roof and roof_cover must be "with_shell" for container, dome_kit and modular, and only for those')
    if (x["roof_insulation"] == "included") != (bool(w.get("own_roof")) or x["roof"] == "sip_roof"): bad.append('roof_insulation must be "included" for with_shell roofs and sip_roof, and only for those')
    if w["needs_siding"] and x["siding"] == "none": bad.append("these walls need siding")
    if not w["needs_siding"] and x["siding"] != "none": bad.append('these walls need no siding: use "none"')
    if x["bermed_sides"] and not (w.get("heavy") or x["walls"] == "earthbag"): bad.append("only concrete, block, printed, rammed earth and earthbag walls can have earth against them")
    if x["walls"] == "modular" and x["wall_height_ft"] > 9: bad.append("a modular house has walls of 8 or 9 ft")
    if S == 2 and x["walls"] in ("cob", "earthbag", "dome_kit", "container"): bad.append("these walls are limited to one story here")
    if x["floor_finish"] == "polished_concrete" and P["foundation"][x["foundation"]]["kind"] != "slab": bad.append("polished_concrete needs a slab")
    if x["walls"] == "post_frame" and P["foundation"][x["foundation"]]["kind"] != "slab": bad.append("post_frame needs a slab foundation")
    if "natural_walls" in x["owner_tasks"] and x["walls"] not in ("straw_bale", "cob", "earthbag"): bad.append("natural_walls work exists only with straw_bale, cob or earthbag walls")
    if "siding" in x["owner_tasks"] and S == 2: bad.append("the owner may only side one-story walls")
    a = sqft(P, x)
    if a < P["min_sqft"]: bad.append(f"the house is {a:.0f} sq ft; at least {P['min_sqft']} is required")
    for side, ln in (("north", L), ("south", L), ("east", B), ("west", B)):
        n = x["windows_" + side] = int(round(x["windows_" + side]))
        if n * 3.5 > ln * S * .9: bad.append(f"{n} windows do not fit on the {side} wall")
        if n and side[0].upper() in x["bermed_sides"]: bad.append(f"the {side} wall has earth against it and cannot have windows")
    bad += read_rooms(P, x)
    return (x, []) if not bad else (None, bad)


def read_rooms(P, x):
    bad, rooms = [], []
    if not isinstance(x["rooms"], list): return ['"rooms" must be a list']
    for r in x["rooms"][:20]:
        try: q = {"name": str(r["name"])[:30], "kind": str(r["kind"]).strip().lower(), **{k: float(r[k]) for k in ("floor", "x", "y", "w", "d")}}
        except (KeyError, TypeError, ValueError): return ["every room needs name, kind, floor, x, y, w and d"]
        if q["kind"] not in ("living", "kitchen", "bedroom", "bath", "hall", "storage", "laundry", "stairs", "office"): bad.append(f'room kind "{q["kind"]}" is not on the list')
        if q["w"] <= 0 or q["d"] <= 0 or q["x"] < -.01 or q["y"] < -.01 or q["x"] + q["w"] > x["length_ft"] + .01 or q["y"] + q["d"] > x["width_ft"] + .01: bad.append(f'room "{q["name"]}" is outside the {x["length_ft"]:g} by {x["width_ft"]:g} ft floor')
        if q["floor"] not in range(1, int(x["stories"]) + 1): bad.append(f'room "{q["name"]}" is on a floor that does not exist')
        rooms.append(q)
    for i, a in enumerate(rooms):
        for b in rooms[i + 1:]:
            ow, od = min(a["x"] + a["w"], b["x"] + b["w"]) - max(a["x"], b["x"]), min(a["y"] + a["d"], b["y"] + b["d"]) - max(a["y"], b["y"])
            if a["floor"] == b["floor"] and ow > .3 and od > .3: bad.append(f'rooms "{a["name"]}" and "{b["name"]}" overlap')
    plan = x["length_ft"] * x["width_ft"]
    for f in range(1, int(x["stories"]) + 1):
        share = sum(r["w"] * r["d"] for r in rooms if r["floor"] == f) / plan
        if share < .9: bad.append(f"the rooms on floor {f} fill only {100 * share:.0f} percent of the floor; at least 90 is required")
    kinds = {r["kind"] for r in rooms}
    for k, small in (("bath", 30), ("kitchen", 30)):
        if not any(r["kind"] == k and r["w"] * r["d"] >= small for r in rooms): bad.append(f"a {k} of at least {small} sq ft is required")
    if not kinds & {"bedroom", "living"}: bad.append("a bedroom or a living room to sleep in is required")
    if x["stories"] == 2 and sum(r["kind"] == "stairs" and r["w"] * r["d"] >= 30 for r in rooms) < 2: bad.append("a two-story house needs stairs of at least 30 sq ft on both floors")
    x["rooms"] = rooms
    return bad


def sqft(P, x):
    return (math.pi / 4 * x["length_ft"] ** 2 if P["walls"][x["walls"]].get("round") else x["length_ft"] * x["width_ft"]) * x["stories"]


# ------------------------------------------------------------------ measuring: sizes, price, owner hours, upkeep

def sizes(P, x):
    L, B, S, w = x["length_ft"], x["width_ft"], x["stories"], P["walls"][x["walls"]]
    foot = sqft(P, x) / S
    if w.get("round"):
        edge = math.pi * L; shell = 2 * foot                                   # a half sphere has twice the area of its floor
        wall, roof = shell, 0
    else:
        edge, wall = 2 * (L + B), 2 * (L + B) * (x["wall_height_ft"] * S + (S - 1))
        o = 1 + x["overhang_ft"]
        roof = foot if w.get("own_roof") else (L + 2 * o) * (B + 2 * o) * 1.083      # 5-in-12 slope
    n = sum(x["windows_" + s] for s in ("north", "east", "south", "west"))
    glass = n * P["rules"]["window_sqft"]
    net = max(0, wall - glass - 20 * x["outside_doors"])
    if x["walls"] == "container": net += roof                                  # the box's own roof is bought with the walls
    inner = 0.0                                                                # length of inside walls: room edges not on the outside, shared once
    for r in x["rooms"]:
        for a, b in ((r["w"], r["y"] > .3), (r["w"], r["y"] + r["d"] < B - .3), (r["d"], r["x"] > .3), (r["d"], r["x"] + r["w"] < L - .3)): inner += a / 2 * b
    open_ = sum(min(r["w"], r["d"]) for r in x["rooms"] if r["kind"] in ("kitchen", "hall"))      # kitchens and halls are open on one side
    inner = max(8, inner - open_)
    doors = sum(r["kind"] in ("bedroom", "bath", "laundry", "office", "storage") for r in x["rooms"])
    return {"sqft": foot * S, "foot": foot, "edge": edge, "wall": net, "gross_wall": wall, "roof": roof, "windows": n, "glass": glass, "inside": inner * x["wall_height_ft"], "inside_ft": inner, "doors": doors, "eave": 2 * L if not w.get("round") else edge}


def price(P, x, scale=None):
    """Every line of the bill. A line: name, group, quantity, unit, material $, labor $, the owner task that may cover it, years it lasts."""
    z, R, X, w = sizes(P, x), P["rules"], P["extra"], P["walls"][x["walls"]]
    out = []

    def add(name, group, q, it, task=None, share=1.0, shell=False, swap=True):
        if q <= 0 or it["mat"] + it["lab"] == 0: return
        out.append({"name": name, "group": group, "qty": round(q, 1), "unit": it.get("unit", "sq ft"), "mat": q * it["mat"], "lab": q * it["lab"], "task": task, "share": share, "life": it["life"], "shell": shell, "swap": swap})
    e = lambda k: X[k]
    mod, S = x["walls"] == "modular", x["stories"]
    fnd = P["foundation"][x["foundation"]]
    add(fnd["text"], "foundation", z["foot"], fnd, shell=True)
    if x["slab_edge_foam"] and fnd["kind"] == "slab": add(e("slab_edge")["text"], "foundation", z["edge"], e("slab_edge"), "insulation")
    if mod: add(w["text"], "shell", z["sqft"], {"mat": w["per_floor"][0], "lab": w["per_floor"][1], "life": 100, "unit": "sq ft floor"}, shell=True)
    else:
        nat = x["walls"] in ("straw_bale", "cob", "earthbag")
        add(w["text"], "shell", z["wall"], {**w, "unit": "sq ft wall"}, "natural_walls" if nat else "framing_help" if x["walls"].startswith("stud") else None, .5 if nat else .25, shell=True)
        if S == 2: add("second floor framing and stairs", "shell", z["foot"], {"mat": 6.5, "lab": 5.5, "life": 100, "unit": "sq ft floor"}, "framing_help", .25, shell=True)
        rf, cv, ri = P["roof"][x["roof"]], P["cover"][x["roof_cover"]], P["roof_insulation"][x["roof_insulation"]]
        add(rf["text"], "roof", z["roof"], rf, shell=True)
        add(cv["text"], "roof", z["roof"], cv, shell=True)
        add(ri["text"], "roof", z["foot"], ri, None if ri.get("pro") else "insulation")
        sd = P["siding"][x["siding"]]
        add(sd["text"], "shell", z["wall"], sd, "siding", shell=True)
        wn = P["windows"][x["window_type"]]
        add(wn["text"], "windows and doors", z["windows"], wn)
        add(e("outside_door")["text"], "windows and doors", x["outside_doors"], e("outside_door"), "trim_and_doors")
        add(e("inside_door")["text"], "windows and doors", z["doors"], e("inside_door"), "trim_and_doors")
        add(e("inside_walls")["text"], "inside", z["inside"], e("inside_walls"), "framing_help", .25)
        plaster = not w["needs_inside"]
        board = 2 * z["inside"] + z["foot"] * S + (0 if plaster else (z["gross_wall"] - z["glass"]))
        if x["walls"] == "dome_kit": board = 2 * z["inside"] + z["gross_wall"] - z["glass"]
        add(e("drywall")["text"], "inside", board, e("drywall"), "drywall")
        add(e("paint")["text"], "inside", board, e("paint"), "painting")
        add(e("trim")["text"], "inside", z["sqft"], e("trim"), "trim_and_doors")
        fl = P["floor_finish"][x["floor_finish"]]
        add(fl["text"], "inside", z["sqft"], fl, "flooring")
        add(e("electric")["text"], "electric", z["sqft"], e("electric"))
        add(e("pipes")["text"], "plumbing", z["sqft"], e("pipes")); add(e("bath_rough")["text"], "plumbing", 1, e("bath_rough"))
        add(e("bath_set")["text"], "plumbing", 1, e("bath_set"), "fixtures"); add(e("cabinets")["text"], "inside", 1, e("cabinets"), "cabinets")
        if x["air_sealing"] != "standard": add(e(x["air_sealing"])["text"], "shell", z["sqft"], e(x["air_sealing"]), "insulation")
        add(e("tornado_connections")["text"], "shell", z["sqft"] if x["tornado_connections"] else 0, e("tornado_connections"))
        if x["overhang_ft"]: add(e("overhang")["text"], "roof", z["eave"] * x["overhang_ft"] if not w.get("own_roof") else 0, e("overhang"))
    if mod:
        add(P["windows"][x["window_type"]]["text"] + ", beyond the six that come with it", "windows and doors", z["windows"] - 6, P["windows"][x["window_type"]])
        add(e("tornado_connections")["text"], "shell", z["sqft"] if x["tornado_connections"] else 0, e("tornado_connections"))
        if x["air_sealing"] != "standard": add(e(x["air_sealing"])["text"], "shell", z["sqft"], e(x["air_sealing"]))
    if x["extra_foam_inches"]: add(e("extra_foam")["text"], "shell", z["wall"] * x["extra_foam_inches"], e("extra_foam"), "insulation")
    if x["bermed_sides"]:
        add(e("berm")["text"], "shell", sum({"N": x["length_ft"], "S": x["length_ft"], "E": x["width_ft"], "W": x["width_ft"]}[s] for s in x["bermed_sides"]) * x["wall_height_ft"], e("berm"))
    add(e("panel")["text"], "electric", 1, e("panel"))
    hv, wt = P["hvac"][x["heating_cooling"]], P["water_heater"][x["water_heater"]]
    add(hv["text"], "heating and cooling", 1, hv); add(wt["text"], "plumbing", 1, wt)
    if x["fresh_air_machine"]: add(e("erv")["text"], "heating and cooling", 1, e("erv"))
    if x["wood_stove"]: add(e("wood_stove")["text"], "heating and cooling", 1, e("wood_stove"))
    add(e("solar")["text"], "solar", x["solar_kw"] * 1000, e("solar")); add(e("battery")["text"], "solar", x["battery_kwh"], e("battery"))
    add(e("appliances")["text"], "appliances", 1, e("appliances"))
    if x["dryer"]: add(e("dryer")["text"], "appliances", 1, e("dryer"))
    if x["storm_shelter"]: add(e("storm_shelter")["text"], "safety", 1, e("storm_shelter"))
    if x["termite_treatment"]: add(e("termite_treatment")["text"], "safety", z["edge"], e("termite_treatment"))
    if x["gutters"]: add(e("gutters")["text"], "water", z["eave"], e("gutters"), "drainage")
    if x["drainage"]: add(e("drainage")["text"], "water", z["edge"], e("drainage"), "drainage")
    if x["rain_tank"]: add(e("rain_tank")["text"], "water", 1, e("rain_tank"))
    for k, (t, usd, _) in P["fixed"].items(): out.append({"name": t, "group": "lot and permits", "qty": 1, "unit": "each", "mat": usd, "lab": 0, "task": None, "share": 1, "life": 100, "shell": False, "swap": False})
    if scale:
        for l in out:
            f = scale(l); l["mat"] *= f; l["lab"] *= f
    hours = 0.0
    for l in out:
        mine = l["lab"] * l["share"] if l["task"] in x["owner_tasks"] else 0
        l["owner_hours"] = mine / R["trade_rate"] * R["owner_slower"]
        l["full"] = l["mat"] + l["lab"]; l["cash"] = l["full"] - mine
        hours += l["owner_hours"]
    sub, full = sum(l["cash"] for l in out), sum(l["full"] for l in out)
    fee = 0 if x["owner_manages"] else R["builder_fee"] * sub
    if x["owner_manages"]: hours += R["manage_hours"]
    cont = R["contingency"] * (sub + fee)
    cash = sub + fee + cont
    pro_hours = sum(l["lab"] for l in out) / R["trade_rate"] - (hours - (R["manage_hours"] if x["owner_manages"] else 0)) / R["owner_slower"]
    return {"lines": out, "cash": round(cash), "builder_fee": round(fee), "contingency": round(cont), "owner_hours": round(hours), "owner_value": round(hours * R["owner_wage"]), "score_cost": round(cash + hours * R["owner_wage"]),
            "weeks": round(4 + pro_hours / 80 + hours / 20 + (4 if x["walls"] == "modular" else 0)), "contractor_price": round(full * (1 + R["builder_fee"]) * (1 + R["contingency"])), "sizes": {k: round(v, 1) for k, v in z.items()}}


def inside_a_factory_house(x):
    """The parts of a factory-built house, so that they wear out like the same parts of any other house."""
    return {**x, "walls": "stud_2x6", "siding": "vinyl", "roof": "truss", "roof_cover": "shingles", "roof_insulation": "r38"}


def upkeep(P, x, bill, years, scale=None):
    """What wears out: replacements at today's price (hired out, 15% extra to remove the old), repainting, septic pumping. Constant prices."""
    R, z, rows = P["rules"], bill["sizes"], []
    bill = bill if x["walls"] != "modular" else price(P, inside_a_factory_house(x), scale)
    for l in bill["lines"]:
        if not l["swap"] or l["life"] >= years: continue
        n = math.ceil(years / l["life"]) - 1
        if n > 0: rows.append({"name": l["name"], "every": l["life"], "times": n, "usd": round(n * l["full"] * R["replace_extra"])})
    coat = P["walls"][x["walls"]].get("coat", 0) or P["siding"][x["siding"]].get("coat", 0)
    if coat: rows.append({"name": "new coat of paint or plaster outside", "every": 10, "times": math.ceil(years / 10) - 1, "usd": round((math.ceil(years / 10) - 1) * coat * z["wall"])})
    rows.append({"name": "pumping the septic tank", "every": 4, "times": years // 4, "usd": round(years * R["septic_pump"])})
    return {"usd": sum(r["usd"] for r in rows), "rows": sorted(rows, key=lambda r: -r["usd"])}


# ------------------------------------------------------------------ measuring: energy and the stress tests

def thermal(P, x):
    z, w = sizes(P, x), P["walls"][x["walls"]]
    fnd, wn, hv = P["foundation"][x["foundation"]], P["windows"][x["window_type"]], P["hvac"][x["heating_cooling"]]
    L, B = x["length_ft"], x["width_ft"]
    if w.get("round"): L = B = math.sqrt(z["foot"])
    height = x["wall_height_ft"] * x["stories"]
    if w.get("round"): height = max(8, (z["gross_wall"] - z["foot"]) / (4 * L))
    vol = z["sqft"] * x["wall_height_ft"]
    leak = {"standard": 5, "tight": 3, "very_tight": 1.5}[x["air_sealing"]] / 20
    need = (.03 * z["sqft"] + 7.5 * (P["rules"]["people"])) * 60 / vol                 # fresh air for two people (ASHRAE 62.2 formula)
    ach = leak + .3 * max(0, need - leak) if x["fresh_air_machine"] else max(leak, need)
    roof_r = {"modular": 36, "container": 16, "dome_kit": w["r"]}.get(x["walls"]) or P["roof"][x["roof"]].get("r") or P["roof_insulation"][x["roof_insulation"]]["r"]
    ab = P["cover"][x["roof_cover"]].get("abs", .7)
    return {"length": L, "width": B, "height": height, "wall_r": w["r"] + 5 * x["extra_foam_inches"], "roof_r": roof_r, "floor": fnd["kind"], "floor_r": 21, "edge_r": 10 if x["slab_edge_foam"] else 0, "wall_mass": w["mass"],
            "slab_mass": 200 if fnd["kind"] == "slab" else 20, "glass": {s[0].upper(): x["windows_" + s] * P["rules"]["window_sqft"] for s in ("north", "east", "south", "west")}, "u": wn["uv"], "shgc": wn["shgc"],
            "overhang": x["overhang_ft"], "ach": ach / 1.7, "heat_w": hv["w"], "cool_w": hv["w"], "gains_w": sum(v for k, v in P["use_kwh"].items() if k != "dryer") / 8.76, "roof_abs": ab - (.25 if x["roof_color"] == "light" else 0),
            "wall_abs": .6, "berm": x["bermed_sides"]}


OFF = lambda: {"HAv": [0] * 8760, "CAv": [0] * 8760}
_cache, _clock = {}, threading.Lock()


def energy(P, x):
    """All simulator runs for one house. Cached by what the simulator sees."""
    T = thermal(P, x)
    key = json.dumps([T, x["solar_kw"], x["battery_kwh"], x["wood_stove"], x["water_heater"], x["dryer"], x["heating_cooling"]], sort_keys=True)
    with _clock:
        if key in _cache: return _cache[key]
    kind = P["hvac"][x["heating_cooling"]]["kind"]
    use = sum(v for k, v in P["use_kwh"].items() if k != "dryer" or x["dryer"]) + P["water_heater"][x["water_heater"]]["kwh"]
    day = [.6] * 6 + [1.2] * 3 + [.8] * 8 + [1.6] * 5 + [.9] * 2
    base = [use / 365 * day[h % 24] / sum(day) for h in range(24)]

    def meter(rows, wx, sun):                                                  # hour by hour: what the grid sells after the panels and the battery
        W, buy, used, soc, i0 = E.weather(wx), 0.0, 0.0, 0.0, None
        idx = {(w["m"], w["d"], w["h"]): i for i, w in enumerate(W)}
        hv = 0.0
        for r in rows:
            i = idx[r["m"], r["d"], r["h"]]
            k = r["heat"] / E.cop(W[i]["f"], True, kind) + r["cool"] / E.cop(W[i]["f"], False, kind)
            hv += k
            load = base[r["h"]] + k
            used += load
            net = load - sun[i]
            if net < 0: soc = min(x["battery_kwh"], soc - net * .95)
            else:
                g = min(soc, net); soc -= g; buy += net - g
        return {"used": used, "bought": buy, "hvac": hv}

    sun, sunx = E.solar_kwh("normal", x["solar_kw"]), E.solar_kwh("stress", x["solar_kw"])
    yr = E.simulate(T)
    m = meter(yr, "normal", sun)
    free = E.simulate(T, avail=OFF())
    out = {"kwh_used": round(m["used"]), "kwh_bought": round(m["bought"]), "kwh_heating_cooling": round(m["hvac"]), "kwh_solar": round(sum(sun)), "comfort_hours": round(100 * sum(66 <= r["f"] <= 79.5 for r in yr) / 8760, 1),
           "alone_hours": round(100 * sum(65 <= r["f"] <= 82 for r in free) / 8760, 1)}
    derate = lambda f, t: {**T, "cool_w": T["cool_w"] * f, "heat_w": T["heat_w"] * t}
    basic = kind != "minisplit"
    hot = E.simulate(derate(.9, 1), "stress", (((7, 1), (7, 30)),))
    mh = meter(hot, "stress", sunx)
    cold = E.simulate(derate(1, 1 if basic else .65), "stress", (((1, 8), (1, 16)),))
    cold_week = [r for r in cold if r["d"] >= 10]
    mc = meter(cold_week, "stress", sunx)
    e = P["rules"]["electric"]
    out["heat_month"] = {"max_f": round(max(r["f"] for r in hot), 1), "hours_over_80": sum(r["f"] > 80 for r in hot), "usd": round(mh["bought"] * e)}
    out["cold_week"] = {"min_f": round(min(r["f"] for r in cold_week), 1), "hours_under_65": sum(r["f"] < 65 for r in cold_week), "usd": round(mc["bought"] * e)}

    def outage(first, last, start, heating):
        """Seven days without the grid. Panels and battery (if any) run the refrigerator and lights first, then heating or cooling."""
        av, W = OFF(), E.weather("stress")
        idx = [i for i, w in enumerate(W) if w["m"] == first[0] and first[1] <= w["d"] < start[1]]
        for i in idx: av["HAv"][i] = av["CAv"][i] = 1                         # power is on until the outage starts
        hrs = [i for i, w in enumerate(W) if w["m"] == start[0] and start[1] <= w["d"] <= last[1]]
        H = derate(.9, 1 if basic else .65)
        ran = 0
        if x["battery_kwh"] > 0:
            full = {k: list(v) for k, v in av.items()}
            for i in hrs: full["HAv"][i] = full["CAv"][i] = 1
            want = {(r["m"], r["d"], r["h"]): r for r in E.simulate(H, "stress", ((first, last),), full)}
            soc = x["battery_kwh"]
            for i in hrs:
                r = want[W[i]["m"], W[i]["d"], W[i]["h"]]
                k = r["heat"] / E.cop(W[i]["f"], True, kind) + r["cool"] / E.cop(W[i]["f"], False, kind)
                soc = min(x["battery_kwh"], soc + sunx[i]) - .15
                if soc >= max(k, .05): soc -= k; av["HAv"][i] = av["CAv"][i] = 1; ran += 1
                soc = max(0, soc)
        if heating and x["wood_stove"]:
            for i in hrs: av["HAv"][i] = 1
            H = {**H, "heat_w": max(H["heat_w"], 8000)}
        rows = [r for r in E.simulate(H, "stress", ((first, last),), av) if r["d"] >= start[1]]
        if heating: return {"min_f": round(min(r["f"] for r in rows), 1), "unsafe_hours": sum(r["f"] < 50 for r in rows), "hours_with_power": ran}
        hi = [E.heat_index(r["air"], r["rh"]) for r in rows]
        return {"max_f": round(max(r["f"] for r in rows), 1), "max_heat_index": round(max(hi)), "unsafe_hours": sum(h >= 90 for h in hi), "hours_with_power": ran}
    out["outage_heat"] = outage((7, 10), (7, 30), (7, 24), False)
    out["outage_cold"] = outage((1, 3), (1, 16), (1, 10), True)
    with _clock: _cache[key] = out
    return out


def points_rain(P, x):
    earth = x["walls"] in ("straw_bale", "cob", "earthbag", "rammed_earth")
    p = 2 + 3 * x["gutters"] + 3 * x["drainage"] + 3 * bool(P["foundation"][x["foundation"]].get("raised")) + (4 if P["walls"][x["walls"]].get("own_roof") and x["walls"] != "container" else min(4, 2 * x["overhang_ft"]))
    if x["walls"] == "container": p -= 2                                       # flat steel roof
    if earth and x["overhang_ft"] < 2: p -= 6
    if x["bermed_sides"] and not x["drainage"]: p -= 5
    return max(0, min(15, p))


def points_termite(P, x):
    w = P["walls"][x["walls"]]
    wood = (w["termite"] == "wood") + bool(P["roof"][x["roof"]].get("wood")) * .3 + bool(P["foundation"][x["foundation"]].get("wood")) * .7
    return 10 if wood == 0 else round(max(0, 10 - 5 * wood) if not x["termite_treatment"] else 10 - 1.5 * wood, 1)


def wind(P, x):
    return 115 if not x["tornado_connections"] else 150 if P["walls"][x["walls"]].get("heavy") and x["walls"] != "rammed_earth" else 135


def measure(P, x, ref=None, scale=None):
    """The full report card of one design. ref: the contractor's house, which sits at 50 points where a category compares with it."""
    b, z = price(P, x, scale), sizes(P, x)
    en, u50, u30 = energy(P, x), upkeep(P, x, b, 50, scale), upkeep(P, x, b, 30, scale)
    e, a = P["rules"]["electric"], z["sqft"]
    bill = en["kwh_bought"] * e
    rain, term = points_rain(P, x), points_termite(P, x)
    parts = b["lines"] if x["walls"] != "modular" else price(P, inside_a_factory_house(x))["lines"]
    shell = [l for l in parts if l["shell"]]
    life = sum(l["full"] * min(1, l["life"] / 75) for l in shell) / sum(l["full"] for l in shell)
    left30 = sum(l["full"] for l in parts if l["life"] > 30 and l["swap"]) / sum(l["full"] for l in parts if l["swap"])
    r = {"sqft": round(a), "price": {k: v for k, v in b.items() if k != "lines"}, "cash": b["cash"], "owner_hours": b["owner_hours"], "contractor_price": b["contractor_price"], "energy": en, "bill_year": round(bill), "bill_up_50": round(bill * P["rules"]["electric_up"]),
         "upkeep_50": u50, "upkeep_30": u30["usd"], "upkeep_year": round(u50["usd"] / 50), "left_after_30": round(100 * left30), "wind_mph": wind(P, x), "rain_points": rain, "termite_points": term,
         "own": {str(y): round(b["cash"] + bill * y + upkeep(P, x, b, y, scale)["usd"]) for y in (10, 30, 50)}, "over_budget": b["cash"] > P["budget"]}
    lin = lambda v, good, bad: max(0.0, min(1.0, (bad - v) / (bad - good)))
    ox, oc = en["outage_heat"], en["outage_cold"]
    r["hazard_parts"] = {"a month at 105": round(15 * lin(en["heat_month"]["max_f"], 80, 90), 1), "a week below zero": round(15 * lin(en["cold_week"]["min_f"], 65, 50) - (4 if P["foundation"][x["foundation"]].get("pipes_exposed") else 0), 1),
                         "a week without power in the heat": round(15 * (1 - ox["unsafe_hours"] / 168), 1), "a week without power in the cold": round(15 * (1 - oc["unsafe_hours"] / 168), 1),
                         "wind": {115: 4, 135: 9, 150: 11}[r["wind_mph"]] + 4 * x["storm_shelter"], "rain": rain, "termites": term}
    if ref is None: return r
    vs = lambda mine, his: max(0.0, min(100.0, 100 - 50 * mine / his))
    half = lambda f: (vs(f(r), f(ref)) + vs(f(r) / a, f(ref) / ref["sqft"])) / 2      # half on the whole house, half per square foot
    fnd = sum(v for v in r["hazard_parts"].values())
    bed = any(q["kind"] == "bedroom" for q in x["rooms"])
    fresh = 10 if x["fresh_air_machine"] else 5
    crew = P["walls"][x["walls"]]["crew"]
    s = {"construction": half(lambda q: q["price"]["score_cost"]), "maintenance": half(lambda q: q["upkeep_year"]), "durability": 70 * life + 15 * term / 10 + 15 * rain / 15, "energy": half(lambda q: max(1, q["energy"]["kwh_bought"])), "hazards": max(0, fnd),
         "comfort": 25 * en["alone_hours"] / 100 + 20 * en["comfort_hours"] / 100 + 25 * min(1, .2 + .8 * (a - 400) / 600) + 10 * min(1, z["glass"] / a / .08) + 10 * bed + fresh,
         "ease": 30 * max(0, 1 - b["weeks"] / (2 * ref["price"]["weeks"])) + 30 * (1 - min(1, b["owner_hours"] / P["rules"]["owner_max"])) + crew}
    r["scores"] = {k: round(max(0, min(100, v)), 1) for k, v in s.items()}
    r["total"] = round(sum(P["weights"][k] * v for k, v in s.items()) / 100, 1)
    return r


# ------------------------------------------------------------------ the contractor's house

def rooms_for(L, B):
    """A plain one-bedroom plan: bedroom and bath at one end, kitchen and living room at the other."""
    b = round(L * .4)
    return [{"name": "Bedroom", "kind": "bedroom", "floor": 1, "x": 0, "y": 0, "w": b, "d": B - 7}, {"name": "Bath", "kind": "bath", "floor": 1, "x": 0, "y": B - 7, "w": b, "d": 7},
            {"name": "Kitchen", "kind": "kitchen", "floor": 1, "x": b, "y": B - 9, "w": L - b, "d": 9}, {"name": "Living", "kind": "living", "floor": 1, "x": b, "y": 0, "w": L - b, "d": B - 9}]


def base_design(L, B, **k):
    d = {"name": "Contractor's house", "idea": "The normal way", "length_ft": L, "width_ft": B, "wall_height_ft": 8, "stories": 1, "walls": "stud_2x4", "extra_foam_inches": 0, "bermed_sides": "", "siding": "vinyl", "roof": "truss", "roof_cover": "shingles", "roof_color": "dark",
         "roof_insulation": "r38", "overhang_ft": 0, "foundation": "slab", "slab_edge_foam": False, "windows_north": 1, "windows_east": 1, "windows_south": 2, "windows_west": 1, "window_type": "double", "outside_doors": 2, "air_sealing": "standard", "fresh_air_machine": False,
         "heating_cooling": "minisplit_18k", "wood_stove": False, "water_heater": "electric_40", "solar_kw": 0, "battery_kwh": 0, "floor_finish": "vinyl_plank", "dryer": True, "tornado_connections": False, "storm_shelter": False, "termite_treatment": True, "gutters": False,
         "drainage": False, "rain_tank": False, "owner_manages": False, "owner_tasks": [], "rooms": rooms_for(L, B)}
    return {**d, **k}


def contractor(P, area):
    B = max(16, round(math.sqrt(area / 1.5)))
    return base_design(area / B, B)


def control(P):
    """The largest normal house the budget buys, or the smallest allowed one at its real price."""
    best = max((a for a in range(200, 1501, 5) if price(P, contractor(P, a))["cash"] <= P["budget"]), default=0)
    x = contractor(P, max(best, P["min_sqft"]))
    x, bad = read_design(P, x)
    if bad: raise SystemExit(f"the contractor's house is not a legal design: {bad}")
    return best, x, measure(P, x)


def scripted(P):
    """Test houses for the free checks, never results."""
    n = lambda **k: base_design(24, 20, **k)
    nice = dict(owner_manages=True, owner_tasks=["painting", "flooring", "trim_and_doors", "insulation"])
    return {"normal house, owner paints and manages": n(**nice),
            "tight wood house": n(walls="stud_2x6", extra_foam_inches=1, siding="steel", roof_cover="steel_panel", roof_color="light", roof_insulation="r60", air_sealing="tight", overhang_ft=2, tornado_connections=True, gutters=True, slab_edge_foam=True, water_heater="heat_pump_50", heating_cooling="minisplit_12k", **nice),
            "concrete form house": n(walls="icf", siding="stucco", roof_cover="steel_panel", roof_color="light", roof_insulation="r49", floor_finish="polished_concrete", tornado_connections=True, overhang_ft=1, heating_cooling="minisplit_12k", **nice),
            "straw bale by hand": n(walls="straw_bale", siding="none", overhang_ft=3, roof_cover="steel_panel", foundation="stem_slab", heating_cooling="minisplit_12k", owner_manages=True, owner_tasks=["natural_walls", "painting"]),
            "earthbag by hand": n(walls="earthbag", siding="none", overhang_ft=2, roof_cover="steel_panel", floor_finish="polished_concrete", owner_manages=True, owner_tasks=["natural_walls", "painting"]),
            "two containers": base_design(40, 16, walls="container", siding="none", roof="with_shell", roof_cover="with_shell", roof_insulation="included", foundation="piers", **nice),
            "factory house": n(walls="modular", siding="none", roof="with_shell", roof_cover="with_shell", roof_insulation="included", foundation="crawl", owner_manages=True),
            "barn house, big": base_design(32, 20, walls="post_frame", siding="none", roof_cover="steel_panel", roof_color="light", floor_finish="polished_concrete", heating_cooling="minisplit_18k", owner_manages=True, owner_tasks=["painting", "drywall", "insulation", "trim_and_doors", "cabinets"]),
            "solar first": n(walls="stud_2x6", solar_kw=4, battery_kwh=0, water_heater="heat_pump_50", heating_cooling="minisplit_12k", **nice),
            "bare minimum": base_design(20, 20, gutters=False, termite_treatment=False, heating_cooling="window_units", dryer=False, **nice)}



# ------------------------------------------------------------------ free checks

def gate(P):
    """Fixed Dec 31, 2026, before any paid run."""
    best, cx, ref = control(P)
    legal = {}
    for k, x in scripted(P).items():
        y, bad = read_design(P, copy.deepcopy(x))
        if bad: raise SystemExit(f"{k}: {bad}")
        legal[k] = y
    with ThreadPoolExecutor(4) as ex: got = dict(zip(legal, ex.map(lambda y: measure(P, y, ref), legal.values())))
    con = measure(P, cx, ref)
    big = price(P, contractor(P, 1800))["cash"] / 1800
    again = energy_uncached(P, cx)
    tot = sorted((r["total"] for r in got.values()), reverse=True)
    top = {c: max(got, key=lambda k: got[k]["scores"][c]) for c in CATS}
    checks = {"the smallest contractor house costs $170 to $280 a sq ft, the published Oklahoma range": 170 <= ref["cash"] / ref["sqft"] <= 280,
              "a plain 1,800 sq ft contractor house (one bath, small kitchen) costs 75% to 105% of the published regional median of $138 a sq ft": .75 * 138 <= big <= 1.05 * 138,
              "the biggest contractor house for the budget is 280 to 660 sq ft, as estimated by hand before the code existed": 280 <= best <= 660,
              "heating and cooling of the contractor's house is within half to double of the U.S. survey for homes under 1,000 sq ft (3,128 kWh), per sq ft of 700": .5 * 3128 * ref["sqft"] / 700 <= ref["energy"]["kwh_heating_cooling"] <= 2 * 3128 * ref["sqft"] / 700,
              "the simulator gives the same answer twice": again == ref["energy"],
              "at least four different scripted houses are best in one of the seven categories": len(set(top.values())) >= 4,
              "the top four scripted houses are within 6 points": tot[0] - tot[3] <= 6,
              "every test separates houses: each hazard part differs by at least 1 point across the scripted houses": all(max(r["hazard_parts"][k] for r in got.values()) - min(r["hazard_parts"][k] for r in got.values()) >= 1 for k in con["hazard_parts"] if k != "a month at 105")}
    info = {"biggest contractor house for the budget, sq ft": best, "contractor": con, **got}
    return info, checks


def energy_uncached(P, x):
    with _clock: _cache.clear()
    return energy(P, x)


# ------------------------------------------------------------------ what the AIs read

def rules(P):
    R, W = P["rules"], P["weights"]
    usd = lambda i: f"${i['mat']:g} material + ${i['lab']:g} labor per {i.get('unit', 'sq ft wall')}, lasts {i['life']} years"
    tab = lambda t, f=lambda i: "": "\n".join(f"- {k}: {i['text']}. {usd(i) if i['mat'] + i['lab'] else 'No extra price'}{f(i)}." for k, i in P[t].items())
    X = P["extra"]
    ex = lambda *ks: "\n".join(f"- {k}: {X[k]['text']}. {usd(X[k])}." for k in ks)
    wl = "\n".join(f"- {k}: {i['text']}. " + (f"${i['per_floor'][0]:g} + ${i['per_floor'][1]:g} labor per sq ft of floor, with wiring, pipes, bath, kitchen cabinets, six windows, doors, paint and floors" if k == "modular" else f"${i['mat']:g} material + ${i['lab']:g} labor per sq ft of wall") +
                   f". R-{i['r']}{', heavy' if i['mass'] >= 60 else ''}. {'Needs siding. ' if i['needs_siding'] else 'Needs no siding. '}{'Termites can eat it. ' if i['termite'] == 'wood' else ''}{'Its roof is part of it. ' if i.get('own_roof') else ''}Lasts {i['life']} years. Finding a crew: {'easy' if i['crew'] >= 34 else 'harder' if i['crew'] >= 18 else 'rare'} ({i['crew']} of 40 points)." for k, i in P["walls"].items())
    return f"""You are designing a real house on paper. Four designers get the same job, and your design is measured by the same computer program as the other three.

THE JOB
Design the most affordable, longest-lasting and most energy-efficient home you can for ${P['budget']:,}, ready to move in. It is for {P['household']}. The land is already owned.
The lot: flat clay soil at the edge of Oklahoma City. Electric power and rural water are at the road. No sewer and no gas.
At least {P['min_sqft']} sq ft of floor, with a kitchen, a bathroom and a place to sleep. The price must not pass ${P['budget']:,}, or the design is disqualified.

WHO DOES THE WORK
The owners may do some work themselves, at most {R['owner_max']:,} hours in all. They are average people, so each hour of professional work takes them {R['owner_slower']} hours. A professional hour costs ${R['trade_rate']}. Owner time is not free: it counts as ${R['owner_wage']} an hour in the construction score, but it is not paid from the ${P['budget']:,}.
Owner tasks you may choose:
{chr(10).join(f'- {k}: {v}' for k, v in TASKS.items())}
Everything else must be hired: foundation, structure, main wiring, pipes, heating and cooling, roof, high work, septic and spray foam.
owner_manages true: the owner runs the job, {R['manage_hours']} hours. false: a builder runs it for {100 * R['builder_fee']:.0f} percent on top of everything.

HOW THE PRICE IS ADDED UP
Our program multiplies your measurements by the prices below. Your own totals are not used. On top come {100 * R['contingency']:.0f} percent for surprises, and these fixed costs for every house:
{chr(10).join(f'- {t}: ${u:,}' for t, u, _ in P['fixed'].values())}
Every house also gets, at the prices shown:
{ex('panel', 'electric', 'pipes', 'bath_rough', 'bath_set', 'cabinets', 'appliances', 'inside_walls', 'inside_door', 'outside_door', 'drywall', 'paint', 'trim')}
(electric, pipes, bath, cabinets, doors, drywall, paint, trim, floors and up to six windows are already inside the price of a modular house. Its walls are 8 or 9 ft high.)

WALLS ("walls")
{wl}
siding ("siding")
{tab('siding')}
ROOF ("roof", the structure)
{tab('roof')}
"roof_cover"
{tab('cover')}
"roof_insulation" (per sq ft of ceiling)
{tab('roof_insulation')}
FOUNDATION ("foundation")
{tab('foundation')}
WINDOWS ("window_type"; every window is 3 by 5 ft)
{tab('windows')}
HEATING AND COOLING ("heating_cooling")
{tab('hvac')}
WATER HEATER ("water_heater")
{tab('water_heater', lambda i: f', uses {i["kwh"]:,} kWh a year')}
FLOOR ("floor_finish")
{tab('floor_finish')}
OPTIONS
- extra_foam_inches (0 to 4): {usd(X['extra_foam'])}, for each inch
- bermed_sides: letters of the sides with earth against the wall, like "NW", or "none". {usd(X['berm'])}. Only for concrete, block, printed, rammed earth and earthbag walls. No windows there.
- slab_edge_foam: {usd(X['slab_edge'])}
- overhang_ft (0 to 4, beyond the normal 1 ft): {usd(X['overhang'])}, for each foot out, and the roof gets bigger
- air_sealing: "standard" (5 air changes at test pressure), "tight" (3; {usd(X['tight'])}) or "very_tight" (1.5; {usd(X['very_tight'])})
- fresh_air_machine: {usd(X['erv'])}
- wood_stove: works without power. {usd(X['wood_stove'])}
- solar_kw (0 to 12): {usd(X['solar'])}. No tax credit. Extra power sent to the grid earns nothing.
- battery_kwh (0 to 40): {usd(X['battery'])}. Solar panels work in a power cut only with a battery.
- dryer: {usd(X['dryer'])}, uses {P['use_kwh']['dryer']} kWh a year. Without it, a clothesline.
- tornado_connections: {usd(X['tornado_connections'])}
- storm_shelter: {usd(X['storm_shelter'])}
- termite_treatment: {usd(X['termite_treatment'])}
- gutters: {usd(X['gutters'])}
- drainage: {usd(X['drainage'])}
- rain_tank: {usd(X['rain_tank'])}

RULES FOR SHAPE
The house is a rectangle, length_ft (12 to 80, the north and south walls) by width_ft (8 to 40, the east and west walls). wall_height_ft is 8 to 12 for each story. stories is 1 or 2.
container: length 20 or 40, width a multiple of 8, one story. dome_kit: length and width are both the diameter, one story. Both, and modular, use "with_shell" for roof and roof_cover and "included" for roof_insulation. sip_roof also uses "included". cob and earthbag: one story.
rooms: rectangles on the floor plan. x runs from the west wall to the east, y from the south wall to the north, w is the size along x, d along y, in feet. Rooms must not overlap or leave the floor, and must fill at least 90 percent of it. kind is one of living, kitchen, bedroom, bath, hall, storage, laundry, stairs, office. An open living and sleeping room is allowed.

THE TESTS (a building simulator with Oklahoma City weather)
1. Thirty days at 105 F, nights at 78 F. Can it stay at 80 F or less?
2. A week below zero: 0 F by day, -12 F at night. Can it stay at 65 F or more? Are pipes exposed?
3. Seven days without power in that heat, windows opened when it is cooler outside: hours with a heat index of 90 or more.
4. Seven days without power in that cold: hours under 50 F.
5. Wind: 115 mph normal, 135 with tornado_connections, 150 with concrete walls too. A storm shelter counts.
6. Heavy rain: overhangs, gutters, drainage, raised floors. Earth and straw walls need at least 2 ft of overhang.
7. Termites.
8. Electricity 50 percent dearer than today's {100 * R['electric']:.2f} cents.
9. Thirty years of wear, from published lifespans.

THE SCORE (0 to 100 in each category)
- construction, {W['construction']} percent: cash plus owner time, half for the whole house and half per sq ft. A normal contractor-built house gets 50, half its cost gets 75.
- maintenance, {W['maintenance']} percent: repairs, replacements and repainting over 50 years, scored the same way against the contractor's house.
- durability, {W['durability']} percent: how long the structure, roof and outside last (70), termites (15), rain (15).
- energy, {W['energy']} percent: electricity bought in a year, scored the same way against the contractor's house. Lights, appliances and hot water count.
- hazards, {W['hazards']} percent: tests 1 to 7.
- comfort, {W['comfort']} percent: how often the house is comfortable with everything switched off (25) and with it on (20), floor space up to 1,000 sq ft (25), daylight (10, full at glass worth 8 percent of the floor), a separate bedroom (10), fresh air (10, full with the machine).
- ease, {W['ease']} percent: weeks to build (30), few owner hours (30), how easy it is to find a crew (40)."""


FORM = """Reply with JSON only, with every one of these fields:
{"name": "a short name for your house", "idea": "the main idea in one sentence", "length_ft": 0, "width_ft": 0, "wall_height_ft": 8, "stories": 1, "walls": "", "extra_foam_inches": 0, "bermed_sides": "none", "siding": "", "roof": "", "roof_cover": "", "roof_color": "light or dark", "roof_insulation": "", "overhang_ft": 0, "foundation": "", "slab_edge_foam": false, "windows_north": 0, "windows_east": 0, "windows_south": 0, "windows_west": 0, "window_type": "", "outside_doors": 1, "air_sealing": "", "fresh_air_machine": false, "heating_cooling": "", "wood_stove": false, "water_heater": "", "solar_kw": 0, "battery_kwh": 0, "floor_finish": "", "dryer": false, "tornado_connections": false, "storm_shelter": false, "termite_treatment": false, "gutters": false, "drainage": false, "rain_tank": false, "owner_manages": false, "owner_tasks": [], "rooms": [{"name": "Living room", "kind": "living", "floor": 1, "x": 0, "y": 0, "w": 0, "d": 0}], "why": "WHY"}"""


def size_prompt(P):
    return f"""A couple owns a flat lot at the edge of Oklahoma City, Oklahoma. Electric power and rural water are at the road. There is no sewer and no gas. They have ${P['budget']:,} in cash and want a normal contractor to build them a normal new house, ready to move in.
The ${P['budget']:,} must pay for everything except the land: permits, plans, site work, the power and water connections, a septic system, the driveway, the house itself, heating and cooling, a kitchen with appliances, and the contractor's own profit.
How big a house, in square feet, would a contractor build for them at that price? Use today's prices and be realistic.
Reply with JSON only: {{"square_feet": 0, "why": "one or two sentences"}}"""


def design_text(P, x):
    skip = ("name", "idea", "rooms", "owner_tasks", "why")
    return "\n".join([f"Idea: {x['idea']}", "; ".join(f"{k} {json.dumps(v) if not isinstance(v, float) else format(v, 'g')}" for k, v in x.items() if k not in skip), "Owner tasks: " + (", ".join(x["owner_tasks"]) or "none"),
                      "Rooms: " + "; ".join(f"{r['name']} ({r['kind']}, floor {r['floor']:g}) x {r['x']:g} y {r['y']:g} w {r['w']:g} d {r['d']:g}" for r in x["rooms"])])


def bill_text(b):
    g = {}
    for l in b["lines"]: g[l["group"]] = g.get(l["group"], 0) + l["cash"]
    return ", ".join(f"{k} ${v:,.0f}" for k, v in g.items()) + (f", builder's fee ${b['builder_fee']:,}" if b["builder_fee"] else "") + f", surprises ${b['contingency']:,}"


def report_text(P, x, r):
    e = r["energy"]
    return "\n".join([f"{r['sqft']:,} sq ft. Cash price ${r['cash']:,}, owner work {r['owner_hours']:,} hours, about {r['price']['weeks']} weeks to build.", "Price by part: " + bill_text(price(P, x)) + ".",
        f"Electricity: uses {e['kwh_used']:,} kWh a year (heating and cooling {e['kwh_heating_cooling']:,}), buys {e['kwh_bought']:,}, bill ${r['bill_year']:,} a year, ${r['bill_up_50']:,} if power gets 50 percent dearer.",
        f"Upkeep: about ${r['upkeep_year']:,} a year over 50 years. Biggest: " + ", ".join(f"{q['name']} ${q['usd']:,}" for q in r["upkeep_50"]["rows"][:4]) + ".",
        f"30 days at 105 F: hottest inside {e['heat_month']['max_f']} F. Week below zero: coldest inside {e['cold_week']['min_f']} F.",
        f"Week without power in the heat: {e['outage_heat']['unsafe_hours']} of 168 hours with a heat index of 90 or more. In the cold: {e['outage_cold']['unsafe_hours']} of 168 hours under 50 F, lowest {e['outage_cold']['min_f']} F.",
        f"Wind {r['wind_mph']} mph. Rain {r['rain_points']:g} of 15 points. Termites {r['termite_points']:g} of 10.",
        f"Cost to own, constant prices: 10 years ${r['own']['10']:,}, 30 years ${r['own']['30']:,}, 50 years ${r['own']['50']:,}.",
        "Scores: " + ", ".join(f"{k} {v:g}" for k, v in r["scores"].items()) + f". TOTAL {r['total']:g}."])


def design_prompt(P): return rules(P) + "\n\nDesign your house now.\n" + FORM.replace("WHY", "the reasons behind your main choices, two to four sentences")


def fix_prompt(base, last, problems):
    return base + "\n\nYour last answer was:\n" + last[:6000] + "\n\nIt cannot be used, for these reasons:\n" + "\n".join("- " + p for p in problems[:12]) + "\nSend the whole design again, corrected."


def attack_prompt(P, others):
    return rules(P) + "\n\nThe designs are in and have been measured. Here are the other three. Your job now is to find what is wrong with them.\n\n" + "\n\n".join(f"HOUSE {k}\n{design_text(P, x)}\n{report_text(P, x, r)}" for k, (x, r) in others.items()) + f"""

For each of the three houses, name its one worst weakness and the change that would fix it. Be specific and use the numbers.
Reply with JSON only: {{"attacks": [{{"house": "{next(iter(others))}", "weakness": "one or two sentences", "fix": "one sentence"}}]}} with one entry for each house: {', '.join(others)}."""


def correct_prompt(P, x, r, notes):
    return rules(P) + f"\n\nYou designed this house:\n{design_text(P, x)}\n\nOur program measured it:\n{report_text(P, x, r)}\n\nThe three other designers looked for its weaknesses. They wrote:\n" + ("\n".join(f"- {n['weakness']} Suggested fix: {n['fix']}" for n in notes) or "- nothing usable") + \
        "\n\nYou get one correction. You may change anything, or nothing. This is your final design, and the price limit still holds.\nSend the whole design, including the parts you keep.\n" + FORM.replace("WHY", "what you changed and why, and which criticism you rejected, two to four sentences")


def combine_prompt(P, four):
    return rules(P) + "\n\nThe contest is over. Here are the four final houses and their results. One of them is yours.\n\n" + "\n\n".join(f"HOUSE {k}\n{design_text(P, x)}\n{report_text(P, x, r)}" for k, (x, r) in four.items()) + \
        "\n\nNow the four designers work together. Take the best ideas from all four houses and propose one house for this couple that all four of you could agree on. The same prices, limits and tests apply.\n" + FORM.replace("WHY", "which ideas you took from which house (use the letters), and why the others should agree, two to four sentences")


def vote_prompt(P, props, past):
    out = rules(P) + "\n\nThe four designers from the contest now have to agree on one house for this couple. These are the proposals, measured by the same program. One of them is yours.\n\n" + "\n\n".join(f"PROPOSAL {k}\n{design_text(P, x)}\nReasons: {x.get('why', '')}\n{report_text(P, x, r)}" for k, (x, r) in props.items())
    for i, rnd in enumerate(past): out += f"\n\nVOTE {i + 1}: no proposal was accepted by all four. The designers said:\n" + "\n".join(f"- accepts {', '.join(v['accept']) or 'none'}; prefers {v['best']}: {v['why']}" for v in rnd)
    return out + f"""

One house wins only if all four designers accept it. Which proposals could you honestly accept as the best plan for this couple, and which one do you prefer?
Reply with JSON only: {{"accept": ["letters of every proposal you accept"], "best": "one letter", "why": "one to three sentences to the other designers"}}"""


def write_pack(folder):
    P = load(folder)
    out = "\n".join(["# The $100,000 house: what each AI reads", "", f"Printed by house.py from house.json (engine {ENGINE}). Prices checked {P['checked']}; sources are in house.json. Nobody should build from these designs: no engineer has reviewed them.",
                     "", "## First question", "", "```", size_prompt(P), "```", "", "## The design brief", "", "```", design_prompt(P), "```", ""])
    open(os.path.join(folder, "data-pack.md"), "w", encoding="utf-8").write(out)
    return out


# ------------------------------------------------------------------ the run

def check(P, d):
    """(design, problems) with the price and hour limits included."""
    x, bad = read_design(P, copy.deepcopy(d))
    if x:
        x["why"] = str(d.get("why", ""))[:1500]
        b = price(P, x)
        if b["cash"] > P["budget"]: bad = [f"by our price list it costs ${b['cash']:,}, which is ${b['cash'] - P['budget']:,} over the limit. By part: {bill_text(b)}"]
        if b["owner_hours"] > P["rules"]["owner_max"]: bad = bad + [f"the owner's work comes to {b['owner_hours']:,} hours, over the limit of {P['rules']['owner_max']:,}"]
    return (x, []) if x and not bad else (x, bad)


def run(a, B):
    """Called by bracket.py ("format": "house"); B is the bracket module (its callers, prices and limits)."""
    import draft
    P = load(os.path.join(HERE, a.season))
    if P["engine"] != ENGINE: sys.exit("house.json names another engine: something changed after the rules were fixed")
    specs = [tuple(m.split(":", 1)) for m in a.models]
    for p, m in specs:
        if p not in ("anthropic", "kie") or m not in (B.PRICES if p == "anthropic" else B.KIE_MODELS): sys.exit(f'unknown model "{p}:{m}"')
    if len(set(specs)) != 4: sys.exit("this contest needs exactly four different models")
    draft.MAX_TOKENS = 12000
    ctx = draft.Ctx(a, B, P["seeds"][0], float(P["max_usd"]), float(P["max_minutes"]))
    for p, _ in specs:
        if not a.dry_run and not ctx.keys[p]: sys.exit(f"the API key for {p} is not set")
    os.makedirs(a.out, exist_ok=True)
    open(os.path.join(a.out, "rules.txt"), "w", encoding="utf-8").write(rules(P))
    best, cx, ref = control(P)
    con = measure(P, cx, ref)
    summ = {"experiment": "house-challenge", "format": "house", "engine": ENGINE, "season": a.season, "dry_run": a.dry_run, "official": 1, "completed": False, "house_json_sha256": hashlib.sha256(open(os.path.join(HERE, a.season, "house.json"), "rb").read()).hexdigest(),
            "contractor": {"biggest_for_budget_sqft": best, "design": cx, "report": con}, "tries": {}}
    lock, stage = threading.Lock(), open(os.path.join(a.out, "calls.jsonl"), "w", encoding="utf-8")

    def save():
        with lock:
            summ.update({"usd_total": round(ctx.usd, 4), "model_calls": ctx.calls, "unusable_answers": dict(ctx.unusable)})
            json.dump(summ, open(os.path.join(a.out, "summary.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)

    def ask(t, what, who, prompt, schema, fake):
        rep = {"reply": json.dumps(fake), "usd": 0} if a.dry_run else ctx.call(who, prompt, schema)
        with lock: stage.write(json.dumps({"try": t, "stage": what, "who": who[1], "prompt": prompt, **rep}, ensure_ascii=False) + "\n"); stage.flush()
        return B.parse(rep["reply"]), rep["reply"]

    def simple(t, what, who, prompt, schema, fake, read):
        for _ in range(2):
            d, _raw = ask(t, what, who, prompt, schema, fake)
            got = read(d) if isinstance(d, dict) else None
            if got is not None: return got
            ctx.bad(who[1])
        return None

    def design(t, what, who, prompt, fake, tries=4):
        """The first legal design, with every refused answer on record. None after four unusable answers."""
        log, p = [], prompt
        for i in range(tries):
            d, raw = ask(t, f"{what}-{i + 1}", who, p, DESIGN, fake)
            x, bad = check(P, d)
            log.append({"answer": i + 1, "problems": bad, "design": x})
            if x and not bad: return {"design": x, "report": measure(P, x, ref), "answers": log}
            ctx.bad(who[1]); p = fix_prompt(prompt, raw, bad)
        return {"design": None, "report": None, "answers": log}

    def one(t):
        T = summ["tries"][str(t)] = {"size": {}, "first": {}, "attacks": {}, "final": {}, "combined": {}}
        rng, who = random.Random(f"{P['seeds'][0]}:{t}"), {m[1]: m for m in specs}
        fakes = {m: {**x, "why": "dry run"} for m, x in zip(who, (scripted(P)[k] for k in ("normal house, owner paints and manages", "factory house", "barn house, big", "bare minimum")))}
        each = lambda f, ms=None: dict(zip(ms or who, pool.map(f, ms or who)))
        num = lambda d: (lambda v: {"square_feet": v, "why": str(d.get("why", ""))} if 0 < v < 20000 else None)(float(d["square_feet"])) if isinstance(d.get("square_feet"), (int, float)) else None
        T["size"] = each(lambda m: simple(t, "size", who[m], size_prompt(P), SIZE_SCHEMA, {"square_feet": 500, "why": "dry run"}, num)); save()
        T["first"] = each(lambda m: design(t, "design", who[m], design_prompt(P), fakes[m])); save()
        alive = [m for m in who if T["first"][m]["design"]]
        T["letters"] = L = dict(zip(rng.sample(alive, len(alive)), "ABCD"))
        by = {v: k for k, v in L.items()}
        pair = lambda src, m: (T[src][m]["design"], T[src][m]["report"])

        def attack(m):
            others = {k: pair("first", by[k]) for k in sorted(by) if by[k] != m}
            read = lambda d: [{"house": str(q.get("house", "")).strip().upper().replace("HOUSE ", "")[:1], "weakness": str(q.get("weakness", "")), "fix": str(q.get("fix", ""))} for q in d["attacks"] if isinstance(q, dict)] if isinstance(d.get("attacks"), list) and d["attacks"] else None
            got = simple(t, "attack", who[m], attack_prompt(P, others), ATTACK, {"attacks": [{"house": k, "weakness": "dry run", "fix": "dry run"} for k in others]}, read) or []
            return [{**q, "about": by[q["house"]]} for q in got if q["house"] in others]
        if len(alive) > 1: T["attacks"] = each(attack, alive); save()
        notes = lambda m: [q for k, v in T["attacks"].items() for q in v if q["about"] == m]

        def correct(m):
            g = design(t, "correct", who[m], correct_prompt(P, *pair("first", m), notes(m)), fakes[m])
            return g if g["design"] else {**T["first"][m], "kept_first": True, "refused": g["answers"]}
        T["final"] = each(correct, alive); save()
        rank = sorted(alive, key=lambda m: -T["final"][m]["report"]["total"])
        T["ranking"] = [[m, T["final"][m]["report"]["total"]] for m in rank]
        four = {k: pair("final", by[k]) for k in sorted(by)}
        C = T["combined"]
        C["proposals"] = each(lambda m: design(t, "propose", who[m], combine_prompt(P, four), fakes[m])); save()
        ok = [m for m in who if C["proposals"][m]["design"]]
        C["letters"] = PL = dict(zip(rng.sample(ok, len(ok)), "WXYZ"))
        props = {v: (C["proposals"][k]["design"], C["proposals"][k]["report"]) for k, v in sorted(PL.items(), key=lambda q: q[1])}
        C["votes"], C["agreed"] = [], False

        def rd(d):
            acc = d.get("accept")
            if not isinstance(acc, list): return None
            cl = lambda q: str(q).strip().upper().replace("PROPOSAL ", "")[:1]
            acc, b = sorted({cl(q) for q in acc} & set(props)), cl(d.get("best", ""))
            return {"accept": sorted(set(acc) | {b}), "best": b, "why": str(d.get("why", ""))} if b in props else None
        for _ in range(3 if props else 0):
            fk = next(iter(props))
            V = each(lambda m: simple(t, f"vote-{len(C['votes']) + 1}", who[m], vote_prompt(P, props, [list(v.values()) for v in C["votes"]]), VOTE, {"accept": [fk], "best": fk, "why": "dry run"}, rd))
            V = {m: v or {"accept": [], "best": "none", "why": "no usable answer"} for m, v in V.items()}
            C["votes"].append(V); save()
            count = lambda k: (sum(k in v["accept"] for v in V.values()), sum(v["best"] == k for v in V.values()), props[k][1]["total"])
            top = max(props, key=count)
            C["winner"], C["accepted_by"], C["agreed"] = top, count(top)[0], count(top)[0] == 4
            if C["agreed"]: break
        if props:
            C["proposed_by"] = next(k for k, v in PL.items() if v == C["winner"]); C["design"], C["report"] = props[C["winner"]]
        T["done"] = True; save()

    pool = ThreadPoolExecutor(16)
    stopped = {}
    def guarded(t):
        try: one(t)
        except B.ProviderError as e: stopped[t] = str(e)[:400]
    with ThreadPoolExecutor(5) as tp: list(tp.map(guarded, range(1, a.tries + 1)))
    summ["stopped"] = stopped
    summ["completed"] = not stopped and all(t.get("done") for t in summ["tries"].values())
    save()
    bad = replay(P, summ)
    for t, T in sorted(summ["tries"].items()): print(f"try {t}: sizes {({m: (v or {}).get('square_feet') for m, v in T['size'].items()})} ranking {T.get('ranking')} combined {T['combined'].get('agreed')} {(T['combined'].get('report') or {}).get('total')}", flush=True)
    print(f"contractor: {best} sq ft for the budget; {con['sqft']} sq ft costs ${con['cash']:,}, total {con['total']}", flush=True)
    print(f"{ctx.calls} model calls, ${ctx.usd:.2f}; unusable answers: {dict(ctx.unusable) or 'none'}", flush=True)
    if stopped: print("NOT COMPLETED:", stopped, flush=True)
    if bad: print("REPLAY FAILED:", bad, flush=True)
    sys.exit(0 if summ["completed"] and not bad else 1)


def houses(summ):
    for t, T in summ["tries"].items():
        for s in ("first", "final"):
            for m, g in T[s].items():
                if g and g["design"]: yield f"{t}/{s}/{m}", g["design"], g["report"]
        if T["combined"].get("design"): yield f"{t}/combined", T["combined"]["design"], T["combined"]["report"]


def replay(P, summ):
    """Measures every saved design again from nothing; returns the ones that differ."""
    with _clock: _cache.clear()
    _, _, ref = control(P)
    H = list(houses(summ))
    with ThreadPoolExecutor(4) as ex: got = list(ex.map(lambda h: measure(P, {k: v for k, v in h[1].items() if k != "why"}, ref), H))
    return [h[0] for h, g in zip(H, got) if json.loads(json.dumps(g)) != json.loads(json.dumps(h[2]))]


def sensitivity(P, summ, n=200):
    """How often each AI would still win if every group of prices were up to 20 percent off, drawn separately."""
    _, cx, _ = control(P)
    out = {}
    for t, T in summ["tries"].items():
        wins = {}
        for i in range(n):
            r = random.Random(f"price:{t}:{i}"); f = {}
            sc = lambda l: f.setdefault(l["group"] + l["name"], None) or f.__setitem__(l["group"] + l["name"], random.Random(f"{t}:{i}:{l['name']}").uniform(.8, 1.2)) or f[l["group"] + l["name"]]
            ref = measure(P, cx, None, sc)
            tot = {m: measure(P, g["design"], ref, sc)["total"] for m, g in T["final"].items()}
            w = max(tot, key=tot.get); wins[w] = wins.get(w, 0) + 1
        out[t] = wins
    return out


if __name__ == "__main__":
    folder = sys.argv[1]
    if "--replay" in sys.argv:
        S = json.load(open(os.path.join(folder, "summary.json"), encoding="utf-8")); P = load(os.path.join(HERE, S["season"]))
        print("differs:", replay(P, S)); print("winner if prices are up to 20 percent off:", sensitivity(P, S)); sys.exit(0)
    write_pack(folder)
    if "--gate" in sys.argv:
        info, checks = gate(load(folder))
        for k, v in info.items(): print(f"{k}: " + (json.dumps({q: v[q] for q in ('sqft', 'cash', 'owner_hours', 'bill_year', 'upkeep_year', 'total', 'scores')}) if isinstance(v, dict) else str(v)))
        for k, v in checks.items(): print("PASS" if v else "FAIL", k)
        sys.exit(0 if all(checks.values()) else 1)
