// The Mobile Bay long-form's 3D shots: the Short's two sets and cast (../mobile), re-shot for 16:9.
// Short specs are reused through R(): the shot is played on the Short's own clock (so a kick timed to a word lands at the
// same moment after the cut), and the camera's vertical field of view is narrowed so the framing keeps roughly the
// portrait shot's width. The long-form's own shots are written for 16:9 directly.
// On the bay north is +z, the fort is east (-x). Non-graphic throughout.
import { SPECS as FS, SHOTS as SSH, St3, Cam, ShotDef as FShot, V3, Puff, smooth, L3, move, secs, P, add, head, hash, fr, S, HT, inLine, jam, hl, perch, farragut, lashOf, funnel, shot1, fortFire, shells, pall, bowWave, steam,
  SPEED, BROOK_Z, DK, zAt, FUNNEL, MFUNNEL, FORT_FACE, BOARD } from "../mobile/story";
import { By, Rm, MON_X, WOOD_X, BUOY, FORT, FORT_H, FORT_Y, SINK, SLOOP, MONITOR, PERCH, Ship, onShip, MAP, ROOM, bayY } from "../mobile/place";
import { ShotDef } from "./timeline";
import { SHAKE } from "../shared/shake";

const vfov = (v: number) => (2 * Math.atan(0.74 * Math.tan((v * Math.PI) / 360)) * 180) / Math.PI;
const wide = (c: Cam): Cam => ({ ...c, fov: vfov(c.fov) });
/** a Short spec, re-shot for 16:9 on the Short's clock */
const R = (k: string, mod?: (st: St3, s: ShotDef, f: number) => St3) => (s: ShotDef, f: number): St3 => {
  const Sx = SSH.find((x) => x.g === k)!, off = Sx.a - s.a;
  const s2: FShot = { id: s.id, g: k, a: s.a + off, b: s.b + off, k: "3d" }, st = FS[k](s2, f + off), w = { ...st, cam: wide(st.cam) };
  return mod ? mod(w, s, f) : w;
};
const tt = (s: ShotDef, f: number) => secs(f - s.a);
/** pull the camera back (k > 1) along its line of sight */
const far = (st: St3, k: number): St3 => ({ ...st, cam: { ...st.cam, pos: L3(st.cam.look, st.cam.pos, k) } });
/** tip the camera down so a face sits above the 16:9 captions */
// the Short's desk shots look down from high to fit 9:16: bring the camera back down for 16:9
const low = (st: St3, dy: number): St3 => ({ ...st, cam: { ...st.cam, pos: add(st.cam.pos, 0, -dy, 0) } });
const up = (st: St3, dy: number): St3 => ({ ...st, cam: { ...st.cam, look: add(st.cam.look, 0, -dy, 0) } });
const mv = (s: ShotDef, f: number, a: Partial<Cam> & { pos: V3; look: V3 }, b: Partial<Cam> & { pos: V3; look: V3 }) => move(a, b, f, s.a, s.b, smooth, 0);
const fnum = (s: ShotDef, f: number) => f - s.a;

export const SPECS: Record<string, (s: ShotDef, f: number) => St3> = {
  // ---------------- straight from the Short ----------------
  hook: R("hook", (st) => up(far(st, 1.25), 0.25)), order: R("order"), age: R("age", (st) => up(st, 0.3)), into: R("into"), fleet: R("fleet"), admiral: R("admiral", (st) => up(far(st, 1.15), 0.25)),
  bay: R("bay"), fort: R("fort"), torps: R("torps"), mines: R("mines", (st) => far(st, 1.2)), ships: R("ships"), smoke: R("smoke"), tied: R("tied", (st) => up(far(st, 1.2), 0.3)),
  tec: R("tec"), hit: R("hit"), sank: R("sank"), stop: R("stop"), pile: R("pile"), never: R("never", (st) => up(far(st, 1.4), 0.3)), swing: R("swing"),
  hear: R("hear", (st) => up(st, 0.25)), knock: R("knock"), snap: R("snap", (st) => far(st, 1.2)), none: R("none", (st) => up(st, 0.25)), salt: R("salt", (st) => far(st, 1.2)),
  won: R("won"), bayhis: R("bayhis", (st) => up(far(st, 1.15), 0.3)), twist: R("twist", (st) => low(far(st, 1.2), 0.75)), paper: R("paper", (st) => up(far(st, 0.78), -0.2)),
  bell1: R("bell1", (st) => up(st, 0.3)), bell2: R("bell2", (st) => up(far(st, 1.25), 0.3)), bell8: R("bell8", (st) => up(far(st, 1.6), 0.3)),
  nodamn: R("nodamn", (st) => far(st, 0.8)), notorp: R("notorp", (st) => far(st, 0.8)), book: R("book", (st) => low(far(st, 1.2), 0.75)), page: R("page", (st) => up(far(st, 0.78), -0.2)),
  officer: R("officer", (st) => up(far(st, 1.15), 0.3)), loud: R("loud"), heard: R("heard", (st) => up(far(st, 1.15), 0.3)),
  // the same shots again, from further along
  ships2: R("ships", (st) => ({ ...st, cam: { ...st.cam, roll: -st.cam.roll } })), smoke2: R("smoke", (st) => ({ ...st, cam: { ...st.cam, roll: -st.cam.roll } })), fort2: R("fort", (st) => ({ ...st, cam: { ...st.cam, pos: add(st.cam.pos, 14, 1.5, -10), roll: -st.cam.roll } })),
  torps2: R("torps", (st) => ({ ...st, cam: { ...st.cam, pos: add(st.cam.pos, 2, 0.8, 0), roll: -st.cam.roll } })),
  fleet2: R("fleet", (st) => ({ ...st, light: "smoke", cam: { ...st.cam, pos: add(st.cam.pos, -60, -14, 30), roll: -st.cam.roll } })),
  age2: R("age", (st) => up({ ...st, cam: { ...st.cam, pos: add(st.cam.pos, 0, -1.6, 0), roll: -st.cam.roll } }, 0.2)),
  into2: R("into", (st) => ({ ...st, cam: { ...st.cam, roll: -st.cam.roll } })),
  beside: R("tied", (st) => up(far({ ...st, cam: { ...st.cam, roll: -st.cam.roll } }, 1.35), 0.3)),
  // ---------------- the long-form's own ----------------
  // the first subscribe ask (card on the right): the fleet standing in, kept left of centre
  hookL: (s, f) => { const u = tt(s, f), zh = 60 + SPEED * u, L = inLine(zh, u);
    return { light: "morn", dof: 0, focus: By(WOOD_X, 8, zh), shadowR: 260, ...L,
      puffs: [...steam(L.hart, f), ...steam(L.brook, f), ...L.pairs!.slice(0, 3).flatMap((p, i) => funnel(p, FUNNEL, f + i * 9, 4)), ...funnel(L.tec!, MFUNNEL, f, 3, 0.7)],
      cam: mv(s, f, { pos: By(-150, 16, zh + 250), look: By(60, 8, zh - 40), fov: 34, roll: 0.02 }, { pos: By(-140, 13, zh + 240), look: By(64, 8, zh - 40), fov: 34, roll: -0.02 }),
      subjects: [["the Hartford", hl(L.hart!, 0, 12, 0), 8]] }; },
  // Across the shallows... rows of wooden pilings: along the line of piles, low
  piles: (s, f) => ({ light: "morn", dof: 0, focus: By(520, 1, 300),
    cam: mv(s, f, { pos: By(452, 2.2, 284), look: By(560, 1.2, 302), fov: 36, roll: 0.02 }, { pos: By(458, 3.0, 280), look: By(580, 1.0, 303), fov: 36, roll: -0.02 }),
    subjects: [["the pilings", By(500, 1.5, 300), 8]] }),
  // They left one gap, right under the fort's guns: over the open water between the buoy and the point, the fort above it
  gap: (s, f) => ({ light: "morn", dof: 0, focus: By(-60, 0, 300), shadowR: 300,
    cam: mv(s, f, { pos: By(74, 8, 282), look: By(-150, 5, 316), fov: 40, roll: 0.02 }, { pos: By(64, 6.5, 286), look: By(-150, 5, 316), fov: 40, roll: -0.02 }),
    subjects: [["the buoy", By(BUOY[0], 1.2, BUOY[2]), 1.5], ["Fort Morgan", By(FORT[0] + 80, FORT_Y + FORT_H, FORT[2]), 28]] }),
  // A black buoy marked the edge of the field: the buoy close, the first kegs beyond it
  buoyT: (s, f) => { const b: V3 = By(BUOY[0], 1.4, BUOY[2]);
    return { light: "morn", dof: 0.3, focus: b, kegs: [{ p: By(46, 0, 296.5), yaw: 0.7, roll: 0.12 * Math.sin(f * 0.2) }],
      cam: mv(s, f, { pos: add(b, -11, 1.2, -9), look: add(b, 3, 0, 1), fov: 34, roll: 0.02 }, { pos: add(b, -9.5, 1.6, -8.5), look: add(b, 3, 0, 1), fov: 34, roll: -0.02 }),
      subjects: [["the buoy", b, 1.2]] }; },
  // Four were ironclad monitors...: down the monitors' column from ahead, the Tecumseh leading, the fort behind them
  monsT: (s, f) => { const u = tt(s, f), zh = 60 + SPEED * u, L = inLine(zh, u), T = L.tec!;
    return { light: "morn", dof: 0, focus: hl(T, 0, 2, 0), shadowR: 260, ...L,
      puffs: [...funnel(T, MFUNNEL, f, 5, 0.8), ...bowWave(T, MONITOR.L, f), ...L.mons!.flatMap((m, i) => [...funnel(m, MFUNNEL, f + 5 * i, 3, 0.8), ...bowWave(m, MONITOR.L, f)])],
      cam: mv(s, f, { pos: hl(T, 76, 7, 30), look: hl(T, -40, 2, -4), fov: 30, roll: 0.02 }, { pos: hl(T, 70, 6, 26), look: hl(T, -40, 2, -4), fov: 30, roll: -0.02 }),
      subjects: [["the Tecumseh", hl(T, MONITOR.tx, 2, 0), 4]] }; },
  // If one lost her engines, her partner could drag her through: a pair from off the bow: the big sloop and the gunboat lashed to her
  pairT: (s, f) => { const u = tt(s, f), zh = 110 + SPEED * u, L = inLine(zh, u), H = L.hart!;
    return { light: "morn", dof: 0, focus: hl(H, 6, 6, -6), shadowR: 200, ...L, puffs: [...steam(H, f), ...steam(L.pairs![0], f)],
      cam: mv(s, f, { pos: hl(H, 66, 12, -44), look: hl(H, 2, 6, -7), fov: 34, roll: 0.02 }, { pos: hl(H, 60, 10, -40), look: hl(H, 2, 6, -7), fov: 34, roll: -0.02 }),
      subjects: [["the Hartford", hl(H, 6, DK + 5, 0), 6], ["her consort", hl(H, 0, 6, -11.4), 4]] }; },
  // Past the fort, one enemy was left.: the ram again, from her other side
  ramT2: (s, f) => { const st = SPECS.ramT(s, f), c = st.cam; return { ...st, cam: { ...c, pos: add(c.pos, 120, 2, 20), roll: -c.roll } }; },
  // ...saw the Confederate ironclad Tennessee beyond the mines: the ram waiting, low and dark, past the field
  ramT: (s, f) => { const u = tt(s, f), Rr: Ship = S(150 - 2 * u, 640 - 3 * u, 3.6, 5, u), c = hl(Rr, 0, 3, 0);
    return { light: "morn", dof: 0, focus: c, ram: Rr, puffs: [...funnel(Rr, [-2, 9.5, 0], f, 6, 0.9), ...bowWave(Rr, 64, f)],
      cam: mv(s, f, { pos: add(c, -70, 5, -64), look: add(c, 0, 0.5, 0), fov: 30, roll: 0.02 }, { pos: add(c, -62, 6, -58), look: add(c, 0, 0.5, 0), fov: 30, roll: -0.02 }),
      subjects: [["the Tennessee", c, 12]] }; },
  // That took him to the wrong side of the black buoy: from above the buoy: the Tecumseh sheering west of it, into the field
  wrongside: (s, f) => { const u = tt(s, f), T: Ship = S(18 + 5.5 * u, 280 + 3.4 * u, 0.9, 8, u), b: V3 = By(BUOY[0], 1.4, BUOY[2]);
    return { light: "morn", dof: 0, focus: b, shadowR: 200, tec: T, mons: [S(MON_X, 200 + SPEED * u, 0, 9, u)], brook: S(WOOD_X, 190 + SPEED * u, 0, 2, u),
      puffs: [...funnel(T, MFUNNEL, f, 5, 0.8), ...bowWave(T, MONITOR.L, f)],
      cam: mv(s, f, { pos: By(-6, 34, 236), look: By(48, 0, 304), fov: 40, roll: 0.02 }, { pos: By(-2, 30, 240), look: By(52, 0, 306), fov: 40, roll: -0.02 }),
      subjects: [["the buoy", b, 1.2], ["the Tecumseh", hl(T, MONITOR.tx, 2, 0), 4]] }; },
  // The Tennessee... came on alone against the whole fleet: the ram steaming at the lens, the Union ships beyond her
  charge: (s, f) => { const u = tt(s, f), Rr: Ship = S(150 - 4 * u, 620 - 7 * u, 3.65, 5, u), H = S(60, 500 + 2 * u, 0.5, 1, u), c = hl(Rr, 0, 3, 0);
    return { light: "morn", dof: 0, focus: c, shadowR: 240, ram: Rr, hart: H, brook: S(10, 470, 0.3, 2, u), pairs: [S(110, 430, 0.2, 3, u)], mons: [S(-20, 520, 0.4, 9, u), S(-50, 440, 0.2, 10, u)],
      puffs: [...funnel(Rr, [-2, 9.5, 0], f, 7, 1), ...bowWave(Rr, 64, f, 1.3), ...steam(H, f)],
      cam: mv(s, f, { pos: hl(Rr, 78, 3.5, 16), look: hl(Rr, 6, 3, 0), fov: 34, roll: 0.02 }, { pos: hl(Rr, 70, 4.5, 14), look: hl(Rr, 6, 3, 0), fov: 34, roll: -0.02 }),
      subjects: [["the Tennessee", hl(Rr, 10, 3, 0), 5]] }; },
  // They rammed her three times.: the Hartford's bow driving into the ram's side, white water flying
  ramhit: (s, f) => { const u = tt(s, f), e = fnum(s, f), Rr: Ship = S(120, 600, 2.5, 5, u), d = 46 - 9 * Math.min(1, e / 16), H: Ship = S(120 - d * Math.sin(0.2), 600 - d * Math.cos(0.2), 0.2, 1, u), c = hl(Rr, 0, 3, 0);
    const spray: Puff[] = e > 14 ? Array.from({ length: 8 }, (_, i) => ({ p: hl(H, 34, 1 + 5 * Math.min(1, (e - 14) / 20) * hash(i), (hash(i + 3) - 0.5) * 8), s: 2 + 3 * hash(i + 1), c: [0.95, 0.98, 1] as [number, number, number], a: 0.8 * Math.max(0, 1 - (e - 14) / 50) })) : [];
    const c0 = mv(s, f, { pos: add(c, -58, 8, -40), look: add(c, 4, 3, -6), fov: 38, roll: 0.03 }, { pos: add(c, -52, 7, -36), look: add(c, 4, 3, -6), fov: 38, roll: -0.02 });
    return { light: "smoke", dof: 0, focus: c, shadowR: 200, ram: Rr, hart: H,
      puffs: [...funnel(Rr, [-2, 9.5, 0], f, 5, 0.8), ...funnel(H, FUNNEL, f, 6), ...spray],
      cam: e >= 16 && e < 23 ? { ...c0, pos: add(c0.pos, 0, 0.5 * ((e % 2) ? -1 : 1) * (1 - (e - 16) / 7), 0) } : c0,
      subjects: [["the Tennessee", c, 5]] }; },
  // The monitors pounded her at close range.: a monitor's turret firing into the ram's casemate
  pound: (s, f) => { const u = tt(s, f), Rr: Ship = S(120, 600, 2.5, 5, u), Mn: Ship = S(162, 560, -0.9, 9, u), mz = hl(Mn, MONITOR.tx + MONITOR.tr + 1.2, MONITOR.deck + 1.3, 0), dir: V3 = [Math.sin(Mn.a), 0, Math.cos(Mn.a)];
    return { light: "smoke", dof: 0, focus: hl(Mn, MONITOR.tx, 2, 0), shadowR: 160, ram: Rr, mons: [Mn, S(150, 650, 3.6, 10, u)],
      puffs: [...shot1(add(mz, 0, 0, 0), dir, f, s.a + 8, 1.4), ...shot1(add(mz, 0, 0, 0), dir, f, s.a + 44, 1.4), ...funnel(Mn, MFUNNEL, f, 4, 0.8), ...funnel(Rr, [-2, 9.5, 0], f, 4, 0.8)],
      cam: mv(s, f, { pos: hl(Mn, -26, 5, -30), look: hl(Mn, 24, 2, 4), fov: 36, roll: 0.03 }, { pos: hl(Mn, -22, 4.5, -27), look: hl(Mn, 24, 2, 4), fov: 36, roll: -0.02 }),
      subjects: [["the monitor", hl(Mn, MONITOR.tx, 2, 0), 4], ["the Tennessee", hl(Rr, 0, 3, 0), 5]] }; },
  // ...came on alone against the whole fleet: from behind the Union ships: one low hull coming at all of them
  charge2: (s, f) => { const u = tt(s, f), Rr: Ship = S(140 - 3 * u, 600 - 5 * u, 3.65, 5, u), H = S(60, 500 + 2 * u, 0.5, 1, u);
    return { light: "morn", dof: 0, focus: hl(Rr, 0, 3, 0), shadowR: 260, ram: Rr, hart: H, brook: S(10, 470, 0.3, 2, u), pairs: [S(110, 430, 0.2, 3, u)], mons: [S(-20, 520, 0.4, 9, u), S(-50, 440, 0.2, 10, u)],
      puffs: [...funnel(Rr, [-2, 9.5, 0], f, 6, 1), ...steam(H, f), ...funnel(S(10, 470, 0.3, 2, u), FUNNEL, f, 4)],
      cam: mv(s, f, { pos: By(40, 40, 380), look: hl(Rr, 0, 0, 0), fov: 40, roll: 0.02 }, { pos: By(46, 34, 392), look: hl(Rr, 0, 0, 0), fov: 40, roll: -0.02 }),
      subjects: [["the Tennessee", hl(Rr, 0, 3, 0), 9]] }; },
  // Her pilot lived to tell one story.: the water where she went down, white and quiet; the other monitors going on past
  spot: (s, f) => { const u = tt(s, f), c: V3 = By(SINK[0], 0.5, SINK[2]);
    return { light: "morn", dof: 0, focus: c, shadowR: 200, mons: [S(MON_X, 300 + SPEED * u, 0, 9, u), S(MON_X, 214 + SPEED * u, 0, 10, u)],
      puffs: Array.from({ length: 12 }, (_, i) => ({ p: add(c, (hash(i) - 0.5) * 34, -0.2, (hash(i + 4) - 0.5) * 22) as V3, s: 3 + 3 * hash(i + 2) + 0.6 * Math.sin(f * 0.1 + i), c: [0.95, 0.98, 1] as [number, number, number], a: 0.5 })),
      cam: mv(s, f, { pos: By(120, 12, 250), look: add(c, 0, 0, 0), fov: 36, roll: 0.02 }, { pos: By(112, 9, 256), look: add(c, 0, 0, 0), fov: 36, roll: -0.02 }),
      subjects: [["the spot", c, 4]] }; },
  // The forts held out for a few more weeks.: Fort Morgan from the water, quiet, a little smoke
  fortT: (s, f) => ({ light: "morn", dof: 0, focus: FORT_FACE, shadowR: 240,
    puffs: fortFire(f, 40, 0.9),
    cam: mv(s, f, { pos: By(-60, 6, 240), look: add(FORT_FACE, -20, 0, 0), fov: 36, roll: 0.02 }, { pos: By(-70, 7, 250), look: add(FORT_FACE, -20, 0, 0), fov: 36, roll: -0.02 }),
    subjects: [["Fort Morgan", FORT_FACE, 10]] }),
  // The chief engineer remembered asking if he should ring four bells.: on the Hartford's deck, the engineer looking up into the rigging
  engineerT: (s, f) => { const u = tt(s, f), J = jam(u, 236 + SPEED * u, 1), H = J.hart!, ep = hl(H, 2.6, DK, -1.6);
    return { light: "smoke", dof: 0.4, focus: head(ep), ...J, lash: lashOf(H),
      people: [P("engineer", ep, "nervous", -1, { headTilt: -0.14, hw: [add(ep, -0.3, 1.5, 0)] })], puffs: [...funnel(H, FUNNEL, f, 5), ...pall(hl(H, 0, 0, 120), f, 6, 60)],
      cam: mv(s, f, { pos: hl(H, 6.3, DK + 1.7, -3.6), look: add(ep, 0, 1.15, 0), fov: 30, roll: 0.03 }, { pos: hl(H, 5.9, DK + 1.75, -3.3), look: add(ep, 0, 1.15, 0), fov: 30, roll: -0.02 }),
      subjects: [["the engineer", head(ep), 0.25]] }; },
  // By the First World War... on a Navy recruiting poster: a museum wall, the poster in its frame
  poster: (s, f) => ({ light: "museum", dof: 0.3, focus: BOARD, page: "poster", key: Rm(0, 2.2, 0.6),
    cam: mv(s, f, { pos: add(BOARD, 0.5, 0.0, -4.4), look: add(BOARD, 0, -0.25, 0), fov: 38, roll: 0.02 }, { pos: add(BOARD, 0.3, 0.0, -3.9), look: add(BOARD, 0, -0.25, 0), fov: 38, roll: -0.02 }),
    subjects: [["the poster", BOARD, 0.4]] }),
  // Today, Fort Morgan still stands at the mouth of the bay.: the fort today, the flag over it, two visitors on the beach
  fortToday: (s, f) => { const a = By(-158, 0, 262), b = By(-159.3, 0, 263.2); const ya = bayY(-158, 262);
    return { light: "today", dof: 0, focus: FORT_FACE, shadowR: 240,
      people: [P("visitor", add(a, 0, ya, 0), "grin", 1), P("kid", add(b, 0, ya, 0), "grin", -1)],
      cam: mv(s, f, { pos: By(-154.6, ya + 1.75, 256.0), look: By(FORT[0] + 70, FORT_Y + FORT_H - 1, FORT[2] - 10), fov: 44, roll: 0.02 }, { pos: By(-155.0, ya + 1.8, 256.6), look: By(FORT[0] + 70, FORT_Y + FORT_H - 1, FORT[2] - 10), fov: 44, roll: -0.02 }),
      subjects: [["Fort Morgan", FORT_FACE, 10]] }; },
  // Just offshore, a buoy marks the spot where the Tecumseh still lies.: the buoy alone on the water, the fort behind
  buoyToday: (s, f) => { const b: V3 = By(SINK[0], 1.4, SINK[2]);
    return { light: "today", dof: 0.2, focus: b,
      cam: mv(s, f, { pos: add(b, 22, 2.0, -14), look: add(b, -6, 0.6, 2), fov: 30, roll: 0.02 }, { pos: add(b, 19, 2.4, -13), look: add(b, -6, 0.6, 2), fov: 30, roll: -0.02 }),
      subjects: [["the buoy", b, 1.2]] }; },
  // the end ask (card on the right): the Hartford at anchor on a quiet morning, kept left
  hookR: (s, f) => { const u = tt(s, f), H = S(0, 100, 0.5, 1, u);
    return { light: "morn", dof: 0, focus: hl(H, 0, 12, 0), shadowR: 200, hart: H,
      cam: mv(s, f, { pos: hl(H, 80, 6, -64), look: hl(H, -34, 14, 30), fov: 36, roll: 0.02 }, { pos: hl(H, 74, 7, -60), look: hl(H, -34, 14, 30), fov: 36, roll: -0.02 }),
      subjects: [["the Hartford", hl(H, 0, DK + 6, 0), 6]] }; },
};
// the thumbnail: Farragut shouting in the rigging, the fort's guns going off behind him (the headline is added by the script)
SPECS.thumb = (s, f) => { const st = FS.hook({ id: 1, g: "hook", a: 0, b: 40, k: "3d" }, 24), c = st.cam; void s; void f;
  return { ...st, cam: { ...c, fov: 34, pos: add(c.pos, -0.5, 0.1, -0.5), look: add(c.look, 0.85, -0.1, 0) } }; };
void fr; void HT; void perch; void shells; void BROOK_Z; void zAt; void onShip; void PERCH; void SLOOP; void MAP; void ROOM;

/** every shot is hand-held: a slow sway on top of its move */
export const specAt = (s: ShotDef, f: number): St3 => {
  const st = SPECS[s.g](s, f), c = st.cam;
  const d = Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]), id = s.id, sw = SHAKE.sway * 0.0026 * Math.min(d, 60);
  return { ...st, focus: st.focus ?? c.look, cam: { ...c, look: [c.look[0] + sw * Math.sin(f * 0.21 + id), c.look[1] + sw * 0.8 * Math.sin(f * 0.17 + 1.3 * id), c.look[2] + sw * Math.sin(f * 0.13 + 2.1 * id)] } };
};
const WHIP = new Set(["order", "fleet", "fort", "torps", "tec", "stop", "swing", "hear", "won", "twist", "book", "officer", "charge", "fortToday", "piles", "monsT"]);
export const whipAt = (s: ShotDef, f: number) => (WHIP.has(s.g) ? Math.max(0, 1 - Math.abs(f - (s.a + 2)) / 4) : 0);
