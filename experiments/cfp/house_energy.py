"""EnergyPlus runs for the $100,000 house contest: one box-shaped zone per house, Oklahoma City weather. No model calls.

Uses the U.S. Department of Energy's EnergyPlus 24.1.0 and the Oklahoma City (Will Rogers) TMY3 weather file, both downloaded from GitHub
the first time and checked by hash. The heat month and the cold week are the same weather file with those days changed.
"""
import csv, hashlib, math, os, shutil, subprocess, tarfile, tempfile, threading, urllib.request

ROOT = os.environ.get("HOUSE_EP_DIR", os.path.join(tempfile.gettempdir(), "house-ep"))
EP_URL = "https://github.com/NREL/EnergyPlus/releases/download/v24.1.0/EnergyPlus-24.1.0-9d7789a3ac-Linux-Ubuntu22.04-x86_64.tar.gz"
EPW_URL = "https://raw.githubusercontent.com/NREL/EnergyPlus/develop/weather/USA_OK_Oklahoma.City-Will.Rogers.World.AP.723530_TMY3.epw"
EP_SHA, EPW_SHA = "5a1d30c3bd1a304741c495a683c7d6ffd8c07d00dd06783e543b50a631c29017", "d12a04473f89b53ba51d12a84c1d7d46d51a98aa341f185c29b756706da45cd8"
_lock = threading.Lock()
F = lambda c: c * 1.8 + 32
C = lambda f: (f - 32) / 1.8
HEAT_DAYS = [(7, d) for d in range(1, 31)]            # 30 days at 105F, nights at 78F
COLD_DAYS = [(1, d) for d in range(10, 17)]           # 7 days: 0F by day, -12F at night
HEAT, COLD = (105.0, 78.0), (0.0, -12.0)


def _get(url, path, sha):
    if not os.path.isfile(path):
        tmp = path + ".part"
        with urllib.request.urlopen(url, timeout=300) as r, open(tmp, "wb") as f: shutil.copyfileobj(r, f)
        os.replace(tmp, path)
    if hashlib.sha256(open(path, "rb").read()).hexdigest() != sha: raise SystemExit(f"{path} is not the file this contest was built with")


def setup():
    """Download once, return (folder of the energyplus program, weather files by name)."""
    with _lock:
        os.makedirs(ROOT, exist_ok=True)
        tgz, epw, home = os.path.join(ROOT, "ep.tgz"), os.path.join(ROOT, "okc.epw"), os.path.join(ROOT, "ep")
        if not os.path.isfile(os.path.join(home, "energyplus")):
            _get(EP_URL, tgz, EP_SHA)
            with tarfile.open(tgz) as t:
                top = t.getnames()[0].split("/")[0]
                for m in t.getmembers():
                    m.name = "/".join(m.name.split("/")[1:]) if m.name.startswith(top) else m.name
                    if m.name and not m.name.startswith(("ExampleFiles", "Documentation", "WeatherData")): t.extract(m, home, filter="tar")
        if not os.path.isfile(epw): _get(EPW_URL, epw, EPW_SHA)
        W = {"normal": epw, "stress": os.path.join(ROOT, "okc-stress.epw")}
        if not os.path.isfile(W["stress"]): _stress(epw, W["stress"])
        return home, W


def _stress(src, dst):
    lines = open(src, encoding="latin-1").read().splitlines()
    head, rows = lines[:8], [l.split(",") for l in lines[8:]]
    for days, (hi, lo) in ((HEAT_DAYS, HEAT), (COLD_DAYS, COLD)):
        for md in days:
            day = [r for r in rows if (int(r[1]), int(r[2])) == md]
            for r in day:                                   # a smooth day: coldest at 5 am, hottest at 4 pm
                h = int(r[3]) - .5
                x = (1 - math.cos(math.pi * ((h - 5) % 24) / 11)) / 2 if (h - 5) % 24 <= 11 else (1 + math.cos(math.pi * (((h - 5) % 24) - 11) / 13)) / 2
                t = C(lo + (hi - lo) * x)
                dew = min(float(r[7]), t - 2)
                r[6], r[7] = f"{t:.1f}", f"{dew:.1f}"
                sat = lambda c: math.exp(17.625 * c / (243.04 + c))
                r[8] = str(max(5, min(100, round(100 * sat(dew) / sat(t)))))
                r[12] = "9999"
    open(dst, "w", encoding="latin-1").write("\n".join(head + [",".join(r) for r in rows]) + "\n")


_wx = {}


def weather(name):
    """Hourly list of dicts for a weather file: outdoor F and the sun on a south-facing panel at 25 degrees (W/m2)."""
    if name not in _wx:
        lat, lon, tz = 35.39, -97.60, -6
        out = []
        for i, l in enumerate(open(setup()[1][name], encoding="latin-1").read().splitlines()[8:]):
            r = l.split(",")
            doy, h = i // 24 + 1, i % 24 + .5
            dec = math.radians(23.45 * math.sin(math.radians(360 * (284 + doy) / 365)))
            b = math.radians(360 * (doy - 81) / 364)
            sol = h + (4 * (lon - 15 * tz) + 9.87 * math.sin(2 * b) - 7.53 * math.cos(b) - 1.5 * math.sin(b)) / 60
            w, la, ti = math.radians(15 * (sol - 12)), math.radians(lat), math.radians(25)
            cosi = math.sin(dec) * math.sin(la - ti) + math.cos(dec) * math.cos(la - ti) * math.cos(w)
            dni, dhi, ghi = float(r[14]), float(r[15]), float(r[13])
            up = math.sin(dec) * math.sin(la) + math.cos(dec) * math.cos(la) * math.cos(w) > 0
            poa = (dni * max(0, cosi) if up else 0) + dhi * (1 + math.cos(ti)) / 2 + .2 * ghi * (1 - math.cos(ti)) / 2
            out.append({"m": int(r[1]), "d": int(r[2]), "h": i % 24, "f": F(float(r[6])), "poa": poa})
        _wx[name] = out
    return _wx[name]


def solar_kwh(name, kw):
    """What a rooftop system of this size makes each hour (14% losses, less in hot sun)."""
    return [kw * w["poa"] / 1000 * .86 * (1 - .0035 * max(0, C(w["f"]) + .03 * w["poa"] - 25)) for w in weather(name)]


def cop(f, heating, kind):
    """Average efficiency of the equipment at this outdoor temperature (assumed, typical of the type)."""
    if kind == "minisplit": return max(1.5, 3.6 + (f - 47) * .035) if heating else max(2.2, 4.2 - (f - 82) * .045)
    return 1.0 if heating else max(1.8, 3.2 - (f - 82) * .035)      # window units and electric baseboards


def idf(h, periods, avail=None):
    """h: length, width, height (ft), wall_r, roof_r, floor ('slab', 'raised'), floor_r, edge_r, wall_mass, slab_mass (lb/ft2 as kJ/m2K), glass {N,E,S,W: ft2}, u, shgc,
    overhang (ft), ach, heat_w, cool_w, stove_w, gains_w, roof_abs, wall_abs, berm. All results are per hour."""
    m = .3048
    L, W, H = h["length"] * m, h["width"] * m, h["height"] * m
    r = lambda x: max(.05, x / 5.678)
    o = ["Version,24.1;", "SimulationControl,No,No,No,No,Yes;", "Building,H,0,Country,0.04,0.4,FullExterior,25,6;", "Timestep,4;",
         "GlobalGeometryRules,UpperLeftCorner,Counterclockwise,World;", "HeatBalanceAlgorithm,ConductionTransferFunction;",
         "Site:GroundTemperature:FCfactorMethod," + ",".join(f"{C(x):.1f}" for x in (46, 43, 46, 53, 62, 71, 79, 83, 81, 74, 64, 54)) + ";",
         "Site:GroundTemperature:BuildingSurface," + ",".join(f"{C(x):.1f}" for x in (55, 52, 52, 55, 60, 66, 71, 74, 74, 71, 66, 60)) + ";",
         "ScheduleTypeLimits,Any;", "Schedule:Constant,On,Any,1;", f"Schedule:Constant,HeatSet,Any,{C(70):.2f};", f"Schedule:Constant,CoolSet,Any,{C(76):.2f};", "Schedule:Constant,Act,Any,120;", "Schedule:Constant,Dual,Any,4;",
         "Schedule:Day:Interval,GDay,Any,No,Until: 06:00,0.6,Until: 09:00,1.2,Until: 17:00,0.8,Until: 22:00,1.6,Until: 24:00,0.9;", "Schedule:Week:Daily,GWk," + ",".join(["GDay"] * 12) + ";", "Schedule:Year,Gains,Any,GWk,1,1,12,31;"]
    for i, (a, b) in enumerate(periods): o.append(f"RunPeriod,P{i},{a[0]},{a[1]},,{b[0]},{b[1]},,Sunday,No,No,No,Yes,Yes;")
    if avail:
        avail = {**avail, "VAv": [0 if a or b else 1 for a, b in zip(avail["HAv"], avail["CAv"])]}      # with the power off, people open the windows when it is cooler outside
        for k, v in avail.items():
            p = f"/{k}.csv"
            o.append(f"Schedule:File,{k},Any,{h['_dir']}{p},1,0,8760,Comma,No,60;")
            open(h["_dir"] + p, "w").write("\n".join(f"{x:.4g}" for x in v) + "\n")
    mass = lambda name, kj: o.append(f"Material,{name},Rough,{max(.012, kj / 1760):.4f},{1.2},2000,880,0.9,0.7,0.7;")      # kJ/m2K of heavy material facing the room
    o += [f"Material:NoMass,WallR,Rough,{r(h['wall_r'] - .8):.3f},0.9,{h['wall_abs']},{h['wall_abs']};", f"Material:NoMass,RoofR,Rough,{r(h['roof_r'] - .8):.3f},0.9,{h['roof_abs']},{h['roof_abs']};",
          f"Material:NoMass,FloorR,Rough,{r(h['floor_r']):.3f},0.9,0.7,0.7;"]
    mass("WallM", h["wall_mass"]); mass("RoofM", 10); mass("FloorM", h["slab_mass"])
    o += ["Construction,CWall,WallR,WallM;", "Construction,CRoof,RoofR,RoofM;", "Construction,CFloor,FloorR,FloorM;",
          f"WindowMaterial:SimpleGlazingSystem,G,{h['u'] * 5.678:.2f},{h['shgc']};", "Construction,CGlass,G;",
          "Material,Furn,Rough,0.025,0.12,600,1600,0.9,0.7,0.7;", "Construction,CFurn,Furn;", f"InternalMass,IM,CFurn,Z,,{L * W * 1.5:.1f};",
          f"Zone,Z,0,0,0,0,1,1,{H:.2f},{L * W * H:.2f};"]
    P = lambda pts: ",".join(f"{a:.3f},{b:.3f},{c:.3f}" for a, b, c in pts)
    faces = {"S": [(0, 0), (L, 0)], "E": [(L, 0), (L, W)], "N": [(L, W), (0, W)], "W": [(0, W), (0, 0)]}
    for k, ((x0, y0), (x1, y1)) in faces.items():
        bc = "Ground,,NoSun,NoWind" if k in h.get("berm", "") else "Outdoors,,SunExposed,WindExposed"
        o.append(f"BuildingSurface:Detailed,W{k},Wall,CWall,Z,,{bc},autocalculate,4,{P([(x0, y0, H), (x0, y0, 0), (x1, y1, 0), (x1, y1, H)])};")
        g = h["glass"].get(k, 0) * m * m
        if g > .05 and k not in h.get("berm", ""):
            ln = math.hypot(x1 - x0, y1 - y0)
            gh = min(H * .9, max(1.2, g / (ln * .95)))
            gw = min(ln * .95, g / gh)
            a, b = (ln - gw) / 2 / ln, (ln + gw) / 2 / ln
            z1 = min(H * .97, max(gh + .05, 2.1)); z0 = z1 - gh
            q = lambda t: (x0 + (x1 - x0) * t, y0 + (y1 - y0) * t)
            o.append(f"FenestrationSurface:Detailed,G{k},Window,CGlass,W{k},,autocalculate,,1,4,{P([(*q(a), z1), (*q(a), z0), (*q(b), z0), (*q(b), z1)])};")
        if h["overhang"] > .2 and k not in h.get("berm", ""): o.append(f"Shading:Overhang:Projection,O{k},G{k},{max(.05, H - min(H * .97, max(1.25, 2.1))):.2f},90,1,1,{h['overhang'] * m:.2f};" if g > .05 else "")
    o.append(f"BuildingSurface:Detailed,Roof,Roof,CRoof,Z,,Outdoors,,SunExposed,WindExposed,autocalculate,4,{P([(0, W, H), (0, 0, H), (L, 0, H), (L, W, H)])};")
    fl = P([(0, 0, 0), (0, W, 0), (L, W, 0), (L, 0, 0)])
    if h["floor"] == "slab":
        area, per = L * W, 2 * (L + W)
        fr = .73 if h["edge_r"] < 1 else .54                      # ASHRAE 90.1 F-factors, unheated slab: no insulation; R-10 to 2 ft
        o += [f"Construction:FfactorGroundFloor,CSlab,{fr * 1.7307:.3f},{area:.2f},{per:.2f};", f"BuildingSurface:Detailed,Floor,Floor,CSlab,Z,,GroundFCfactorMethod,,NoSun,NoWind,autocalculate,4,{fl};"]
    else: o.append(f"BuildingSurface:Detailed,Floor,Floor,CFloor,Z,,Outdoors,,NoSun,WindExposed,autocalculate,4,{fl};")
    o += [f"ZoneInfiltration:DesignFlowRate,Inf,Z,On,AirChanges/Hour,,,,{h['ach']:.3f},0.606,0.03636,0.1177,0;", f"ElectricEquipment,Eq,Z,Gains,EquipmentLevel,{h['gains_w']:.0f},,,0,0.3,0;", *([f"ZoneVentilation:DesignFlowRate,Vent,Z,VAv,AirChanges/Hour,,,,6,Natural,0,1,1,0,0,0,23,,100,,1,,-100,,100,,40;"] if avail else []), "People,Pp,Z,On,People,1.4,,,0.3,,Act;",
          "ZoneControl:Thermostat,Th,Z,Dual,ThermostatSetpoint:DualSetpoint,DS;", "ThermostatSetpoint:DualSetpoint,DS,HeatSet,CoolSet;",
          "ZoneHVAC:EquipmentConnections,Z,EL,Zin,,Zair,Zret;", "ZoneHVAC:EquipmentList,EL,SequentialLoad,ZoneHVAC:IdealLoadsAirSystem,IL,1,1,,;",
          f"ZoneHVAC:IdealLoadsAirSystem,IL,,Zin,,,50,13,0.0156,0.0077,LimitCapacity,,{h['heat_w']:.0f},LimitFlowRateAndCapacity,{h['cool_w'] / 14000 + .02:.3f},{h['cool_w']:.0f},{'HAv' if avail else ''},{'CAv' if avail else ''},ConstantSensibleHeatRatio,0.75,None;",
          "OutputControl:Files,Yes,No,No,No,No,No,No,No,Yes,No,No,No,No,No,No,No,No,No,No,No,No,No,No,No,No,No,No,No,No,No;"]
    for v in ("Zone Mean Air Temperature", "Zone Air Relative Humidity", "Zone Operative Temperature", "Zone Ideal Loads Zone Total Heating Energy", "Zone Ideal Loads Zone Total Cooling Energy"): o.append(f"Output:Variable,*,{v},Hourly;")
    return "\n".join(x for x in o if x) + "\n"


def simulate(h, weather_name="normal", periods=(((1, 1), (12, 31)),), avail=None):
    """Runs EnergyPlus; returns hourly rows: month, day, hour, temp (F), rh, heat and cool (kWh of heat moved)."""
    home, W = setup()
    d = tempfile.mkdtemp(prefix="house-")
    try:
        open(d + "/in.idf", "w").write(idf({**h, "_dir": d}, periods, avail))
        p = subprocess.run([os.path.join(home, "energyplus"), "-w", W[weather_name], "-d", d, d + "/in.idf"], cwd=d, capture_output=True, text=True, timeout=300)
        err = open(d + "/eplusout.err").read() if os.path.isfile(d + "/eplusout.err") else p.stderr
        if p.returncode or "** Severe" in err: raise RuntimeError("EnergyPlus: " + "\n".join(l for l in err.splitlines() if "Severe" in l or "Fatal" in l or "~~~" in l)[:1500])
        rows = list(csv.reader(open(d + "/eplusout.csv")))
        col = {k: next(i for i, c in enumerate(rows[0]) if k in c) for k in ("Mean Air", "Relative", "Operative", "Total Heating", "Total Cooling")}
        out = []
        for r in rows[1:]:
            md, hr = r[0].split()
            mo, da = map(int, md.split("/"))
            v = lambda k: float(r[col[k]])
            out.append({"m": mo, "d": da, "h": int(hr[:2]) - 1, "f": F(v("Operative")), "air": F(v("Mean Air")), "rh": v("Relative"), "heat": v("Total Heating") / 3.6e6, "cool": v("Total Cooling") / 3.6e6})
        return out
    finally: shutil.rmtree(d, ignore_errors=True)


def heat_index(f, rh):
    """National Weather Service heat index (Rothfusz), F."""
    s = .5 * (f + 61 + (f - 68) * 1.2 + rh * .094)
    if (s + f) / 2 < 80: return s
    return (-42.379 + 2.04901523 * f + 10.14333127 * rh - .22475541 * f * rh - .00683783 * f * f - .05481717 * rh * rh + .00122874 * f * f * rh + .00085282 * f * rh * rh - .00000199 * f * f * rh * rh)
