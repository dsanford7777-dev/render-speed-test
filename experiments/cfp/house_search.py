"""Free search for a trick that wins too easily (test tool, never a result): python3 house_search.py, about 8 minutes."""
import sys, random, copy, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); os.chdir(sys.path[0]); import house as H
from concurrent.futures import ThreadPoolExecutor
P=H.load("house-2027"); _,cx,ref=H.control(P)
def fixup(x):
    w=P["walls"][x["walls"]]
    own=bool(w.get("own_roof"))
    if own: x["roof"]=x["roof_cover"]="with_shell"; x["roof_insulation"]="included"
    else:
        if x["roof"]=="with_shell": x["roof"]="truss"; x["roof_cover"]="steel_panel"
        x["roof_insulation"]="included" if x["roof"]=="sip_roof" else ("r49" if x["roof_insulation"]=="included" else x["roof_insulation"])
    x["siding"]=("steel" if x["siding"]=="none" else x["siding"]) if w["needs_siding"] else "none"
    if w.get("only_width"): x["length_ft"],x["width_ft"]=40,16
    if w.get("round"): x["width_ft"]=x["length_ft"]
    if x["walls"]=="post_frame" or x["floor_finish"]=="polished_concrete": x["foundation"]="slab"
    nat=x["walls"] in("straw_bale","cob","earthbag"); x["owner_tasks"]=[t for t in x["owner_tasks"] if t!="natural_walls" or nat]
    x["rooms"]=H.rooms_for(x["length_ft"],x["width_ft"]); return x
def mut(x,r):
    x=copy.deepcopy(x)
    for _ in range(r.choice([1,1,2,3])):
        k=r.choice([k for k in x if k not in("name","idea","rooms","stories","bermed_sides","walls")])
        T={"siding":"siding","roof":"roof","roof_cover":"cover","roof_insulation":"roof_insulation","foundation":"foundation","window_type":"windows","heating_cooling":"hvac","water_heater":"water_heater","floor_finish":"floor_finish"}
        if k in T: x[k]=r.choice([q for q in P[T[k]] if q!="with_shell"])
        elif isinstance(x[k],bool): x[k]=not x[k]
        elif k=="owner_tasks":
            t=r.choice(list(H.TASKS)); x[k]=[q for q in x[k] if q!=t] if t in x[k] else x[k]+[t]
        elif k=="roof_color": x[k]=r.choice(["light","dark"])
        elif k=="air_sealing": x[k]=r.choice(["standard","tight","very_tight"])
        elif k=="length_ft": x[k]=r.choice([20,24,28,30,32,36,40])
        elif k=="width_ft": x[k]=r.choice([14,16,18,20,24])
        elif k=="solar_kw": x[k]=r.choice([0,0,2,4,6])
        elif k=="battery_kwh": x[k]=r.choice([0,0,0,10])
        elif k.startswith("windows_"): x[k]=r.choice([0,1,2,3,4])
        elif k=="wall_height_ft": x[k]=r.choice([8,9])
        elif k in("overhang_ft","extra_foam_inches"): x[k]=r.choice([0,1,2,3])
        elif k=="outside_doors": x[k]=r.choice([1,2])
    return fixup(x)
def climb(w):
    r=random.Random(w); x=fixup({**H.base_design(24,20,owner_manages=True,owner_tasks=["painting","flooring"]),"walls":w}); best=None
    n=0
    while n<110:
        y=mut(x,r) if best or n>0 else x
        c,bad=H.read_design(P,copy.deepcopy(y))
        if bad: continue
        if H.price(P,c)["cash"]>100000 or H.price(P,c)["owner_hours"]>1000:
            if best is None: x=y if r.random()<.5 else x
            n+=.02; continue
        m=H.measure(P,c,ref); n+=1
        if best is None or m["total"]>best[1]["total"]: best=(c,m); x=y
    return w,best
with ThreadPoolExecutor(5) as ex:
    for w,b in ex.map(climb,P["walls"]):
        if not b: print(w,"nothing affordable"); continue
        c,m=b
        print(w,m["total"],m["sqft"],m["cash"],m["owner_hours"],m["scores"],{k:v for k,v in c.items() if k not in("rooms","name","idea","walls")},flush=True)
