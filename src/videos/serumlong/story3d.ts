// The Serum Run long-form's 3D shots: the Short's five sets and cast (../serum), re-shot for 16:9.
// Short specs are reused through R(): the shot is played on the Short's own clock (so a kick timed to a word lands at the
// same moment after the cut), and the camera's vertical field of view is narrowed so the framing keeps roughly the
// portrait shot's width. The long-form's own shots are written for 16:9 directly.
// Teams follow paths on the ground (pT river trail +z, pS sound +z, pN Front Street -z); pD is the depot yard at Nenana,
// east of the rails (+z). Non-graphic throughout: the sick children sit up in bed; nobody is shown hurt.
import { SPECS as FS, SHOTS as SSH, St3, Cam, ShotDef as FShot, V3, smooth, L3, move, orbit, snap, kick, secs, P, add, head, fr, on, mush, leadHead, T, SLED,
  V_TROT, V_LOPE, breath, pS2, chimney, drift, STAT, BOARD, RH, statue, kidIn, pT, pS, pN, Path, gT } from "../serum/story";
import { SET, Tr, Sd, Nm, Pk, Rm, trailX, soundX, DEPOT, RAIL_X, SEA_Z, SHORE_Z, RIDGE_Z, BEDS, BED_Z, STOVE, CASE, DESK, STREET_W } from "../serum/place";
import { ShotDef, wordAt } from "./timeline";
import { SHAKE } from "../shared/shake";

const vfov = (v: number) => (2 * Math.atan(0.74 * Math.tan((v * Math.PI) / 360)) * 180) / Math.PI;
const wide = (c: Cam): Cam => ({ ...c, fov: vfov(c.fov) });
/** a Short spec, re-shot for 16:9 on the Short's clock */
const R = (k: string, mod?: (st: St3, s: ShotDef, f: number) => St3) => (s: ShotDef, f: number): St3 => {
  const Sx = SSH.find((x) => x.g === k)!, off = Sx.a - s.a;
  const s2: FShot = { id: s.id, g: k, a: s.a + off, b: s.b + off, k: "3d" }, st = FS[k](s2, f + off), w = { ...st, cam: wide(st.cam) };
  return mod ? mod(w, s, f) : w;
};
const uo = (s: ShotDef, f: number) => Math.max(0, Math.min(1, (f - s.a) / Math.max(1, s.b - s.a)));
const tt = (s: ShotDef, f: number) => secs(f - s.a);
/** pull the camera back (k > 1) along its line of sight */
const far = (st: St3, k: number): St3 => ({ ...st, cam: { ...st.cam, pos: L3(st.cam.look, st.cam.pos, k) } });
/** aim lower (dy > 0) so a face sits above the 16:9 captions */
const up = (st: St3, dy: number): St3 => ({ ...st, cam: { ...st.cam, look: add(st.cam.look, 0, -dy, 0) } });
const flipRoll = (st: St3): St3 => ({ ...st, cam: { ...st.cam, roll: -st.cam.roll } });
const mv = (s: ShotDef, f: number, a: Partial<Cam> & { pos: V3; look: V3 }, b: Partial<Cam> & { pos: V3; look: V3 }) => move(a, b, f, s.a, s.b, smooth, 0);
const W = (seg: number, w: string) => wordAt(seg, w);

// the depot yard at Nenana: east of the rails, toward +z (the trail out of town)
const OXT = SET.trail[0];
const pD: Path = (s) => [OXT + DEPOT[0] + 13, DEPOT[2] + s];
const onD = (s: number, dl = 0, upY = 0): V3 => { const [x, z] = pD(s), px = x + dl; return [px, gT(px, z) + upY, z]; };
const mushD = (who: string, s0: number, expr: Parameters<typeof P>[2], extra = {}) => P(who, onD(s0 - SLED.c - 0.05, 0, 0.06), expr, 0, { hw: [onD(s0 - SLED.c + 0.22, 0.3, 0.93), onD(s0 - SLED.c + 0.22, -0.3, 0.93)], ...extra });
const headD = (s0: number): V3 => onD(s0 + 0.34, 0, 0.63);
const PLAT: V3 = Tr(DEPOT[0] + 2.5, DEPOT[1] + 0.5, DEPOT[2]);
const CAR_DOOR: V3 = Tr(RAIL_X - 1.42, DEPOT[1] + 1.4, DEPOT[2] - 15.4);

export const SPECS: Record<string, (s: ShotDef, f: number) => St3> = {
  // ---------------- straight from the Short ----------------
  hook: R("hook", (st) => far(st, 1.2)), park: R("park"), last: R("last", (st) => far(st, 1.2)), arrive: R("arrive", (st) => far(st, 1.25)),
  togo: R("togo", (st) => far(st, 1.2)), cross: R("cross"), nothing: R("nothing", (st) => up(st, 0.35)),
  nome: R("nome"), sea: R("sea"), ward: R("ward", (st) => far(st, 1.2)), welch: R("welch", (st) => up(far(st, 1.2), 0.2)),
  planes: R("planes"), relay: R("relay", (st) => far(st, 1.2)), cold: R("cold", (st) => up(far(st, 1.25), 0.2)), native: R("native", (st) => far(st, 1.2)),
  togoc: R("togoc", (st) => far(st, 1.2)), age12: R("age12", (st) => far(st, 1.15)), out: (s, f) => { const e = tt(s, f), sa = -469 + V_TROT * e, sc = 445 + V_TROT * e, zc = -462, xc = soundX(zc) + 2.2;
    // the long version of the passing: from high off to the side, so both teams stay in frame as they draw apart
    return { ...R("out")(s, f), teams: [T("a", pS, sa, "trot"), T("c", pS2, sc, "trot")], people: [mush("a", "seppala", "sound", pS, sa, "stern", { extra: true }), mush("c", "ivanoff", "sound", pS2, sc, "shock", { extra: true })],
      cam: mv(s, f, { pos: Sd(xc - 41, 20, zc + 4), look: Sd(xc, -1, zc + 5), fov: 40, roll: 0.02 }, { pos: Sd(xc - 38, 18, zc + 4.5), look: Sd(xc, -1, zc + 5), fov: 40, roll: -0.02 }),
      subjects: [["Seppala's team", leadHead("a", "sound", pS, sa), 1], ["Ivanoff's team", leadHead("c", "sound", pS2, sc), 1]] }; }, turn: R("turn"),
  gale: R("gale", (st) => up(far(st, 1.25), 0.15)), later: R("later"), blew: R("blew"),
  kaasen: R("kaasen", (st) => up(far(st, 1.2), 0.2)), balto: R("balto", (st) => far(st, 1.2)), spare: R("spare"), blizzard: R("blizzard"),
  asleep: R("asleep"), kept: R("kept"), frontst: R("frontst"), reporters: R("reporters", (st) => far(st, 1.1)), statue: R("statue", (st) => up(far(st, 1.15), 0.3)),
  newsdog: R("newsdog", (st) => up(far(st, 1.2), 0.2)), twist: R("twist", (st) => far({ ...st, people: [] }, 1.2)), crate: R("crate"), home: R("home", (st) => far(st, 1.1)),
  // the same shot again, from the other side of the street
  arrive2: R("arrive", (st) => flipRoll({ ...st, cam: { ...st.cam, pos: add(st.cam.pos, -2.6, 0.8, -1.5) } })),

  // ---------------- the long-form's own ----------------
  // If you like weird history, subscribe. (card on the right): Togo's team going away over the ice at dusk, kept left
  subL: (s, f) => { const s0 = -420 + V_LOPE * tt(s, f), hd = leadHead("a", "sound", pS, s0), mp = on("sound", pS, s0 - SLED.a, 0, 0);
    return { set: "sound", light: "dusk", dof: 0, focus: add(hd, 0, 0, -6), shadowR: 60, snow: 0.1, teams: [T("a", pS, s0)], people: [mush("a", "seppala", "sound", pS, s0, "stern", { extra: true })],
      cam: mv(s, f, { pos: on("sound", pS, s0 - 4, 9, 2.6), look: on("sound", pS, s0 - 7, -5, 0.8), fov: 42, roll: 0.03 }, { pos: on("sound", pS, s0 - 5, 8.5, 2.4), look: on("sound", pS, s0 - 7, -5, 0.8), fov: 42, roll: -0.02 }),
      subjects: [["the team", on("sound", pS, s0 - 6, 0, 0.5), 1]] }; void mp; },
  // About 1,400 people...: down at street level, people going about Front Street on a grey day
  street: (s, f) => ({ set: "nome", light: "day", dof: 0.2, focus: Nm(0, 1.5, 0), shadowR: 60, snow: 0.1,
    people: [P("nome1", Nm(1.4, 0, 0 - 1.1 * tt(s, f)), "neutral", 0, { side: { phase: fr(secs(f) * 0.9), mirror: false } }), P("nome3", Nm(-1.6, 0, -8 + 1.0 * tt(s, f)), "smile", 0, { side: { phase: fr(secs(f) * 0.9 + 0.5), mirror: true } }),
      P("nome2", Nm(-STREET_W - 0.8, 0.38, -4), "neutral", 1, { extra: true }), P("nome4", Nm(STREET_W + 0.7, 0.38, -7), "smile_closed", -1, { extra: true })],
    puffs: [-30, 10].flatMap((z, i) => chimney(Nm(i % 2 ? 14 : -14, 7.5, z), f + i * 40, 4)),
    cam: mv(s, f, { pos: Nm(0.5, 1.7, -14), look: Nm(-0.3, 1.6, 10), fov: 40, roll: 0.03 }, { pos: Nm(0.3, 1.75, -11), look: Nm(-0.3, 1.6, 10), fov: 40, roll: -0.02 }),
    subjects: [["Front Street", Nm(0, 1.6, 0), 3]] }),
  // The last steamer of the year had already gone.: high over the beach, the frozen sea empty to the horizon
  sea2: (s, f) => ({ set: "nome", light: "day", dof: 0, focus: Nm(0, 0, SEA_Z + 150), shadowR: 160,
    cam: mv(s, f, { pos: Nm(-12, 14, SEA_Z - 30), look: Nm(10, 0, SEA_Z + 220), fov: 40, roll: 0.03 }, { pos: Nm(-10, 12, SEA_Z - 24), look: Nm(12, 0, SEA_Z + 220), fov: 40, roll: -0.02 }),
    subjects: [["the frozen sea", Nm(0, 0, SEA_Z + 120), 20]] }),
  // It never came before the ice closed the port.: the end of the street at dusk, the sea ice beyond
  sea3: (s, f) => ({ ...SPECS.sea(s, f), light: "dusk",
    cam: mv(s, f, { pos: Nm(-2.2, 2.0, SEA_Z - 18), look: Nm(4, 1.2, SEA_Z + 200), fov: 38, roll: 0.03 }, { pos: Nm(-2.0, 2.4, SEA_Z - 14), look: Nm(4, 1.0, SEA_Z + 200), fov: 38, roll: -0.02 }) }),
  // Nome had one doctor... and four nurses.: the ward: Welch and a nurse between the beds
  staff: (s, f) => { const wp = Rm(-0.2, 0, 2.0), np = Rm(0.9, 0, 2.4);
    return { set: "room", light: "ward", room: "ward", dof: 0.4, focus: head(wp), key: Rm(0.2, 2.4, 1.2),
      people: [P("welch", wp, "neutral", 1, { headTilt: 0.04 }), P("nurse", np, "smile_closed", -1)],
      cam: mv(s, f, { pos: Rm(0.6, 1.5, -2.6), look: Rm(0.2, 1.25, 2.2), fov: 40, roll: 0.03 }, { pos: Rm(0.5, 1.5, -2.2), look: Rm(0.2, 1.25, 2.2), fov: 40, roll: -0.02 }),
      subjects: [["Dr. Welch", head(wp), 0.25], ["the nurse", head(np), 0.25]] }; },
  // Then he recognized what it really was.: Welch close, turning from the child, his face falling
  welchLook: (s, f) => { const wp = Rm(-1.0, 0, 1.5);
    return { set: "room", light: "ward", room: "ward", dof: 0.6, closeup: true, focus: head(wp), key: Rm(0.2, 2.4, 1.2),
      people: [P("welch", wp, "shock", 1, { headTilt: 0.05 }), kidIn(0, "kid1", "pained", 1)],
      cam: kick(mv(s, f, { pos: add(wp, 1.4, 1.45, -1.9), look: head(wp, 1.4), fov: 36, roll: -0.03 }, { pos: add(wp, 1.25, 1.45, -1.7), look: head(wp, 1.4), fov: 36, roll: 0.02 }), f, W(6, "diphtheria."), 0.6),
      subjects: [["Dr. Welch", head(wp), 0.25]] }; },
  // So he sent a telegram...: the telegraph office: the operator at the key, Welch beside him
  wire: (s, f) => { const [dx, , dz] = DESK, op = Rm(dx - 0.1, 0, dz - 0.75), wp = Rm(dx - 1.3, 0, dz - 0.6);
    return { set: "room", light: "wire", room: "wire", page: "telegram", dof: 0.4, focus: head(op), key: Rm(0.2, 2.4, 1.2),
      people: [P("op", op, "stern", 0, { hw: [Rm(dx - 0.1, 0.9, dz - 0.05), Rm(dx + 0.25, 0.88, dz)] }), P("welch", wp, "nervous", 1)],
      cam: mv(s, f, { pos: Rm(dx - 0.6, 1.55, dz - 3.6), look: Rm(dx - 0.6, 1.2, dz), fov: 40, roll: 0.03 }, { pos: Rm(dx - 0.6, 1.55, dz - 3.2), look: Rm(dx - 0.6, 1.2, dz), fov: 40, roll: -0.02 }),
      subjects: [["the operator", head(op), 0.25], ["Dr. Welch", head(wp), 0.25]] }; },
  // The railroad could carry it as far as Nenana.: night at the depot: the train's headlight coming down the rails
  train: (s, f) => { const u = uo(s, f);
    return { set: "trail", light: "night", dof: 0, focus: Tr(RAIL_X, DEPOT[1] + 2.5, DEPOT[2] - 20), shadowR: 80, snow: 0.2, train: -90 + 70 * smooth(u),
      puffs: chimney(Tr(RAIL_X, DEPOT[1] + 4.6, DEPOT[2] - 86 + 70 * smooth(u)), f, 6),
      cam: mv(s, f, { pos: add(PLAT, 1.2, 1.5, 26), look: Tr(RAIL_X, DEPOT[1] + 2.2, DEPOT[2] - 30), fov: 40, roll: 0.03 }, { pos: add(PLAT, 1.0, 1.6, 24), look: Tr(RAIL_X, DEPOT[1] + 2.2, DEPOT[2] - 30), fov: 40, roll: -0.02 }),
      subjects: [["the train", Tr(RAIL_X, DEPOT[1] + 2.5, DEPOT[2] - 30), 3]] }; },
  // On the night of January 27, a train pulled into Nenana with a 20-pound package...: the baggage car open on the
  // platform, the package handed down to Shannon
  depot: (s, f) => { const rp = add(CAR_DOOR, -0.8, -0.9, 0), sp = add(CAR_DOOR, -2.0, -0.9, 0.3), pk = add(CAR_DOOR, -1.4, 0.35, 0.1);
    return { set: "trail", light: "night", dof: 0.4, focus: head(sp), snow: 0.15, train: 0, lantern: add(rp, 0.3, 1.2, -0.6),
      people: [P("musher2", rp, "neutral", -1, { hw: [add(pk, 0.2, 0, 0), add(pk, 0.2, 0.1, 0.25)] }), P("shannon", sp, "stern", 1, { hw: [add(pk, -0.2, 0, 0), add(pk, -0.2, 0.1, 0.25)] })],
      puffs: [...breath(add(sp, 0.05, 1.5, 0.1), f), ...breath(add(rp, -0.05, 1.5, 0.1), f + 11), ...chimney(Tr(RAIL_X, DEPOT[1] + 4.6, DEPOT[2] + 4), f, 5)],
      cam: mv(s, f, { pos: add(sp, -3.0, 1.6, -4.2), look: add(pk, 0.2, -0.2, 0), fov: 40, roll: 0.03 }, { pos: add(sp, -2.7, 1.6, -3.8), look: add(pk, 0.2, -0.2, 0), fov: 40, roll: -0.02 }),
      subjects: [["Shannon", head(sp), 0.25], ["the package", pk, 0.2]] }; },
  // Wild Bill Shannon tied it to his sled...: in the yard, Shannon bent over the load, his team waiting
  shannonTie: (s, f) => { const s0 = 14, sl = onD(s0 - SLED.c + 1.0, 0, 0), sp = onD(s0 - SLED.c + 1.0, -1.0, 0);
    return { set: "trail", light: "night", dof: 0.4, focus: head(sp, 1.2), snow: 0.15, train: 0, teams: [T("c", pD, s0, "stand")], lantern: onD(s0 - SLED.c - 0.6, -1.5, 0.12),
      people: [P("shannon", sp, "stern", 1, { headTilt: 0.15, hw: [add(sl, 0, 0.55, -0.2), add(sl, 0, 0.55, 0.25)] })],
      puffs: breath(add(sp, 0.1, 1.45, 0.1), f),
      cam: mv(s, f, { pos: onD(s0 - SLED.c - 2.6, -3.2, 1.6), look: add(sl, 0, 0.6, 1.2), fov: 40, roll: 0.03 }, { pos: onD(s0 - SLED.c - 2.3, -2.9, 1.6), look: add(sl, 0, 0.6, 1.2), fov: 40, roll: -0.02 }),
      subjects: [["Shannon", head(sp), 0.3]] }; },
  // ...and set off into fifty below.: the team pulling out of the yard into the dark, the depot lamps behind
  shannonGo: (s, f) => { const s0 = 14 + V_TROT * Math.max(0, tt(s, f) - 0.3), hd = headD(s0);
    return { set: "trail", light: "night", dof: 0, focus: add(hd, 0, 0, -6), snow: 0.25, train: 0, teams: [T("c", pD, s0, "trot")], people: [mushD("shannon", s0, "stern", { extra: true })],
      cam: kick(mv(s, f, { pos: onD(-6, 2.4, 1.8), look: onD(s0 - 4, 0, 0.8), fov: 42, roll: 0.03 }, { pos: onD(-5, 2.2, 1.7), look: onD(s0 - 4, 0, 0.8), fov: 42, roll: -0.02 }), f, W(14, "set"), 0.6),
      subjects: [["the team", onD(s0 - 5, 0, 0.5), 1]] }; },
  // ...waiting at roadhouses along the trail...: a roadhouse at night, a team staked out, its musher at the door
  roadhouse: (s, f) => { const s0 = 296, mp = add(RH, -4.6, 0, -3.4);
    return { set: "trail", light: "night", dof: 0.2, focus: add(RH, 0, 1.5, 0), snow: 0.15, teams: [T("c", pT, s0, "lie")],
      people: [P("musher", mp, "neutral", -1, { extra: true })], puffs: [...chimney(add(RH, 0, 3.6, 0), f, 6), ...breath(add(mp, -0.05, 1.5, 0.1), f)],
      cam: mv(s, f, { pos: add(RH, -13, 2.4, -13), look: add(RH, -1.5, 1.6, -1), fov: 40, roll: 0.03 }, { pos: add(RH, -12, 2.3, -12), look: add(RH, -1.5, 1.6, -1), fov: 40, roll: -0.02 }),
      subjects: [["the roadhouse", add(RH, 0, 1.6, -3.2), 1.2]] }; },
  // A 21-year-old named Edgar Kallands took the serum next.: Kallands on the runners, close, setting off
  kallands: (s, f) => { const s0 = 312 + V_TROT * tt(s, f), mp = on("trail", pT, s0 - SLED.c - 0.05, 0, 0.06);
    return { set: "trail", light: "night", dof: 0.6, closeup: true, focus: head(mp), snow: 0.2, teams: [T("c", pT, s0, "trot")], people: [mush("c", "kallands", "trail", pT, s0, "stern")],
      puffs: breath(add(mp, 0.1, 1.5, 0.15), f),
      cam: kick(mv(s, f, { pos: on("trail", pT, s0 - SLED.c + 2.2, 1.1, 1.6), look: head(mp, 1.3), fov: 38, roll: 0.03 }, { pos: on("trail", pT, s0 - SLED.c + 2.0, 1.0, 1.6), look: head(mp, 1.3), fov: 38, roll: -0.02 }), f, W(16, "kallands"), 0.6),
      subjects: [["Kallands", head(mp), 0.25]] }; },
  // Team after team, it moved west along the frozen Yukon River.: high over the river at dawn, one team small on it
  yukon: (s, f) => { const s0 = 120 + V_LOPE * tt(s, f), hd = leadHead("c", "trail", pT, s0);
    return { set: "trail", light: "dawn", dof: 0, focus: hd, shadowR: 200, teams: [T("c", pT, s0)], people: [mush("c", "rohn", "trail", pT, s0, "stern", { extra: true })],
      cam: mv(s, f, { pos: on("trail", pT, s0 - 24, -20, 15), look: on("trail", pT, s0 + 4, 0, 0), fov: 38, roll: 0.03 }, { pos: on("trail", pT, s0 - 21, -18, 13), look: on("trail", pT, s0 + 4, 0, 0), fov: 38, roll: -0.02 }),
      subjects: [["the team", hd, 1]] }; },
  // At the roadhouses, the mushers warmed the package by the stove...: inside, a musher holding the bundle to the stove
  warm: (s, f) => { const [sx, , sz] = STOVE, mp = Rm(sx + 1.2, 0, sz - 0.5), pk = Rm(sx + 0.62, 0.95, sz - 0.45);
    return { set: "room", light: "road", room: "road", dof: 0.5, focus: pk, key: Rm(sx, 1.2, sz - 0.5),
      people: [P("kallands", mp, "relief", 1, { headTilt: 0.1, hw: [add(pk, 0.12, 0, -0.15), add(pk, 0.12, 0, 0.15)] })],
      cam: mv(s, f, { pos: Rm(sx + 1.0, 1.4, sz - 3.0), look: Rm(sx + 0.7, 1.05, sz), fov: 40, roll: 0.03 }, { pos: Rm(sx + 0.95, 1.4, sz - 2.7), look: Rm(sx + 0.7, 1.05, sz), fov: 40, roll: -0.02 }),
      subjects: [["the musher", head(mp), 0.25]] }; },
  // In Nome, everyone agreed...: Seppala with his team staked out on Front Street, townspeople round him
  sepNome: (s, f) => { const s0 = 20, mp = on("nome", pN, s0 - SLED.a - 0.6, 1.1, 0);
    return { set: "nome", light: "day", dof: 0.4, focus: head(mp), snow: 0.05, teams: [T("a", pN, s0, "stand")],
      people: [P("seppala", mp, "stern", 1), P("nome1", Nm(-2.8, 0, 6), "smile", -1, { extra: true }), P("nome3", Nm(-3.6, 0, 8), "grin", -1, { extra: true })],
      cam: mv(s, f, { pos: add(mp, 2.6, 1.5, -4.2), look: add(mp, -0.6, 1.2, 1.4), fov: 40, roll: 0.03 }, { pos: add(mp, 2.4, 1.5, -3.8), look: add(mp, -0.6, 1.2, 1.4), fov: 40, roll: -0.02 }),
      subjects: [["Seppala", head(mp), 0.25]] }; },
  // He was still the best leader Seppala had.: beside Togo at the head of the team, the line stretching back
  togoLead: (s, f) => { const s0 = -200 + V_LOPE * tt(s, f), hd = leadHead("a", "sound", pS, s0);
    return { set: "sound", light: "dusk", dof: 0.3, focus: hd, snow: 0.1, teams: [T("a", pS, s0)],
      cam: mv(s, f, { pos: on("sound", pS, s0 + 3.5, 2.4, 0.7), look: on("sound", pS, s0 - 4, 0, 0.45), fov: 40, roll: 0.03 }, { pos: on("sound", pS, s0 + 3.2, 2.2, 0.7), look: on("sound", pS, s0 - 4, 0, 0.45), fov: 40, roll: -0.02 }),
      subjects: [["Togo", hd, 0.2]] }; },
  // Seppala set out east to meet the serum.: from behind the sled, the team going away over the ice at dawn
  sepGo: (s, f) => { const s0 = -560 + V_LOPE * tt(s, f), mp = on("sound", pS, s0 - SLED.a - 0.05, 0, 0.06);
    return { set: "sound", light: "dusk", dof: 0, focus: add(mp, 0, 1, 8), snow: 0.05, teams: [T("a", pS, s0)], people: [mush("a", "seppala", "sound", pS, s0, "stern", { extra: true })],
      cam: mv(s, f, { pos: on("sound", pS, s0 - 5, 9, 1.6), look: on("sound", pS, s0 - 6, 0, 0.8), fov: 42, roll: 0.03 }, { pos: on("sound", pS, s0 - 7, 8.5, 1.7), look: on("sound", pS, s0 - 6.5, 0, 0.8), fov: 42, roll: -0.02 }),
      subjects: [["the team", on("sound", pS, s0 - 6, 0, 0.5), 1]] }; void mp; },
  // The sea ice was moving. A storm was coming in...: high over the sound at nightfall, cracks opening, the team small
  stormWide: (s, f) => { const u = uo(s, f), s0 = 60 + V_LOPE * tt(s, f), hd = leadHead("a", "sound", pS, s0);
    return { set: "sound", light: "storm", dof: 0, focus: hd, shadowR: 200, snow: 0.6, wind: [-6, 1], breakup: 0.02 + 0.04 * u, teams: [T("a", pS, s0)], people: [mush("a", "seppala", "sound", pS, s0, "stern", { extra: true })],
      cam: mv(s, f, { pos: on("sound", pS, s0 - 30, 28, 22), look: on("sound", pS, s0 + 6, 0, 0), fov: 40, roll: 0.03 }, { pos: on("sound", pS, s0 - 26, 25, 20), look: on("sound", pS, s0 + 6, 0, 0), fov: 40, roll: -0.02 }),
      subjects: [["the team", hd, 1]] }; },
  // He went across. In the dark, Seppala couldn't see the trail.: over his shoulder, the team vanishing into the storm
  cross2: (s, f) => { const s0 = 240 + V_LOPE * tt(s, f), mp = on("sound", pS, s0 - SLED.a - 0.05, 0, 0.06);
    return { set: "sound", light: "storm", dof: 0.3, focus: on("sound", pS, s0 - 6, 0, 0.6), snow: 1, wind: [-9, 1], fog: [6, 60], teams: [T("a", pS, s0)], people: [mush("a", "seppala", "sound", pS, s0, "pained")],
      puffs: drift(on("sound", pS, s0 - 6, 0, 0), f, 10, 12, [-1, 0]),
      cam: mv(s, f, { pos: on("sound", pS, s0 - SLED.a - 4.0, -1.4, 3.2), look: on("sound", pS, s0 - 5, 0, 0.0), fov: 42, roll: -0.04 }, { pos: on("sound", pS, s0 - SLED.a - 3.7, -1.3, 3.1), look: on("sound", pS, s0 - 5, 0, 0.0), fov: 42, roll: 0.03 }),
      subjects: [["Seppala", head(mp), 0.3]] }; },
  // Togo found it, mile after mile...: low on Togo's face in the storm, ears flat, nose down
  togoStorm: (s, f) => { const s0 = 260 + V_LOPE * tt(s, f), hd = leadHead("a", "sound", pS, s0);
    return { set: "sound", light: "storm", dof: 0.7, closeup: true, focus: hd, snow: 1, wind: [-9, 1], fog: [6, 50], teams: [T("a", pS, s0)],
      cam: kick(mv(s, f, { pos: on("sound", pS, s0 + 1.5, 0.8, 0.6), look: add(hd, 0, -0.05, 0), fov: 36, roll: 0.04 }, { pos: on("sound", pS, s0 + 1.3, 0.7, 0.6), look: add(hd, 0, -0.05, 0), fov: 36, roll: -0.03 }), f, W(26, "togo"), 0.7),
      subjects: [["Togo", hd, 0.2]] }; },
  // They made it to the far shore.: from the bank, the team coming up off the ice toward the shelter cabin
  shore: (s, f) => { const s0 = SHORE_Z - 30 + V_TROT * tt(s, f), hd = leadHead("a", "sound", pS, s0);
    return { set: "sound", light: "night", dof: 0.2, focus: hd, snow: 0.4, wind: [-5, 0], teams: [T("a", pS, s0, "trot")], people: [mush("a", "seppala", "sound", pS, s0, "relief", { extra: true })],
      cam: mv(s, f, { pos: on("sound", pS, s0 + 8, -3.5, 1.5), look: on("sound", pS, s0 - 4, 0, 0.6), fov: 40, roll: 0.03 }, { pos: on("sound", pS, s0 + 7, -3.2, 1.4), look: on("sound", pS, s0 - 4, 0, 0.6), fov: 40, roll: -0.02 }),
      subjects: [["the team", hd, 0.5]] }; },
  // The next day, Togo led them up over a mountain...: low on the slope, the team climbing against a clear sky
  ridge: (s, f) => { const s0 = RIDGE_Z - 120 + V_TROT * tt(s, f), hd = leadHead("a", "sound", pS, s0);
    return { set: "sound", light: "day", dof: 0, focus: hd, shadowR: 80, teams: [T("a", pS, s0, "trot")], people: [mush("a", "seppala", "sound", pS, s0, "stern", { extra: true })],
      cam: mv(s, f, { pos: on("sound", pS, s0 + 8, 4, 0.7), look: on("sound", pS, s0 - 5, 0, 1.0), fov: 40, roll: 0.03 }, { pos: on("sound", pS, s0 + 7.5, 3.6, 0.8), look: on("sound", pS, s0 - 5, 0, 1.0), fov: 40, roll: -0.02 }),
      subjects: [["the team", hd, 0.5]] }; },
  // The wind flipped his sled...: the sled going over in the blizzard, Kaasen thrown off beside it
  flip: (s, f) => { const u = uo(s, f), s0 = 760, tip = smooth(Math.min(1, u * 2.2)), kp = on("trail", pT, s0 - SLED.b - 0.2, 1.0 + 0.4 * tip, 0.06);
    return { set: "trail", light: "storm", dof: 0.4, focus: on("trail", pT, s0 - SLED.b + 1, 0, 0.5), snow: 1, wind: [8, -3], fog: [6, 60], teams: [T("b", pT, s0, "stand", { tip })],
      people: [P("kaasen", kp, "shock", -1, { headTilt: 0.2 * tip })], puffs: drift(on("trail", pT, s0 - SLED.b, 0, 0), f, 10, 8, [1, 0]),
      cam: kick(mv(s, f, { pos: on("trail", pT, s0 - SLED.b - 3.4, -3.0, 1.4), look: on("trail", pT, s0 - SLED.b + 1.4, 0.3, 0.6), fov: 40, roll: -0.05 }, { pos: on("trail", pT, s0 - SLED.b - 3.1, -2.8, 1.4), look: on("trail", pT, s0 - SLED.b + 1.4, 0.3, 0.6), fov: 40, roll: 0.04 }), f, W(31, "flipped"), 0.9),
      subjects: [["the sled", on("trail", pT, s0 - SLED.b + 1, 0, 0.5), 0.6]] }; },
  // He dug for it with his bare hands, and found it.: Kaasen down on his knees in the snow beside the sled
  dig: (s, f) => { const s0 = 760, kp = on("trail", pT, s0 - SLED.b + 0.4, 1.3, 0), dig = on("trail", pT, s0 - SLED.b + 0.6, 0.8, 0.1), u = uo(s, f);
    return { set: "trail", light: "storm", dof: 0.6, focus: head(kp, 1.0), snow: 1, wind: [8, -3], fog: [6, 50], teams: [T("b", pT, s0, "stand", { tip: 1 })],
      people: [P("kaasen", add(kp, 0, 0.35, 0), u > 0.6 ? "relief" : "pained", -1, { mode: "sit", headTilt: 0.2, hw: [add(dig, 0.1, 0.05 + 0.05 * Math.sin(f * 0.9), -0.1), add(dig, 0.1, 0.05 + 0.05 * Math.sin(f * 0.9 + 2), 0.15)] })],
      cam: mv(s, f, { pos: add(kp, 2.8, 1.6, -2.6), look: add(kp, -0.1, 1.15, 0), fov: 38, roll: 0.04 }, { pos: add(kp, 2.6, 1.55, -2.4), look: add(kp, -0.1, 1.15, 0), fov: 38, roll: -0.03 }),
      subjects: [["Kaasen", head(kp, 1.0), 0.25]] }; },
  // The serum was frozen solid... but not one vial was broken.: Welch holding a vial up to the lamp
  vials: (s, f) => { const wp = Rm(2.2, 0, 2.1), vp = Rm(1.86, 1.46, 1.86);
    return { set: "room", light: "ward", room: "ward", dof: 0.6, closeup: true, focus: vp, key: Rm(0.2, 2.4, 1.2), vial: vp,
      people: [P("welch", wp, "relief", -1, { headTilt: 0.06, hw: [add(vp, 0, -0.05, 0)] })],
      cam: mv(s, f, { pos: Rm(1.0, 1.55, 0.2), look: add(vp, 0.15, -0.05, 0), fov: 34, roll: -0.03 }, { pos: Rm(1.1, 1.55, 0.45), look: add(vp, 0.15, -0.05, 0), fov: 34, roll: 0.02 }),
      subjects: [["the vial", vp, 0.1], ["Dr. Welch", head(wp), 0.25]] }; },
  // ...there was one dog in the photographs. Balto.: the front page, pushing in
  paperB: (s, f) => ({ set: "room", light: "news", room: "news", page: "paper", dof: 0.3, focus: BOARD, key: Rm(0.2, 2.4, 1.2),
    cam: kick(snap(add(BOARD, 0, -0.05, -2.6), add(BOARD, 0, -0.05, 0), f, s.a, { fov: 40, roll: 0.02 }, 1.5, 8), f, W(35, "balto."), 0.6),
    subjects: [["the front page", BOARD, 0.4]] }),
  // And the Native mushers who carried the serum across the interior?: two mushers by their team at a roadhouse
  natives: (s, f) => { const s0 = 300, a = on("trail", pT, s0 - SLED.c - 0.8, 1.4, 0), b = on("trail", pT, s0 - SLED.c + 0.4, 1.9, 0);
    return { set: "trail", light: "dawn", dof: 0.4, focus: head(a), snow: 0.1, teams: [T("c", pT, s0, "stand")],
      people: [P("kallands", a, "neutral", -1), P("musher", b, "stern", -1)], puffs: [...breath(add(a, -0.05, 1.5, 0.1), f), ...breath(add(b, -0.05, 1.5, 0.1), f + 9), ...chimney(add(RH, 0, 3.6, 0), f, 4)],
      cam: mv(s, f, { pos: on("trail", pT, s0 - SLED.c + 1.8, -2.4, 1.55), look: add(a, 0.2, 1.3, 0.5), fov: 38, roll: 0.03 }, { pos: on("trail", pT, s0 - SLED.c + 1.6, -2.2, 1.55), look: add(a, 0.2, 1.3, 0.5), fov: 38, roll: -0.02 }),
      subjects: [["Kallands", head(a), 0.25], ["the musher", head(b), 0.25]] }; },
  // The serum worked.: the ward by day: the child sitting up, smiling, the mother beside the bed
  ward2: (s, f) => ({ set: "room", light: "ward", room: "ward", dof: 0.4, focus: Rm(BEDS[0], 1.2, BED_Z + 0.35), key: Rm(0.2, 2.4, 1.2),
    people: [kidIn(0, "kid1", "smile", 1), P("mother", Rm(-1.35, 0, 2.5), "relief", -1, { headTilt: 0.06 })],
    cam: mv(s, f, { pos: Rm(-0.2, 1.4, -0.9), look: Rm(-1.9, 1.05, 2.5), fov: 38, roll: 0.03 }, { pos: Rm(-0.25, 1.4, -0.6), look: Rm(-1.9, 1.05, 2.5), fov: 38, roll: -0.02 }),
    subjects: [["the child", Rm(BEDS[0], 1.2, BED_Z + 0.35), 0.3]] }),
  // ...with many of the same mushers.: a team on the river trail in daylight, coming at the lens
  relayDay: (s, f) => { const s0 = 380 + V_LOPE * tt(s, f), hd = leadHead("c", "trail", pT, s0);
    return { set: "trail", light: "day", dof: 0.3, focus: hd, shadowR: 60, teams: [T("c", pT, s0)], people: [mush("c", "olson", "trail", pT, s0, "smile", { extra: true })],
      cam: mv(s, f, { pos: on("trail", pT, s0 + 9, -1.8, 1.1), look: on("trail", pT, s0 - 4, 0, 0.8), fov: 40, roll: 0.03 }, { pos: on("trail", pT, s0 + 7.5, -1.6, 1.0), look: on("trail", pT, s0 - 4, 0, 0.8), fov: 40, roll: -0.02 }),
      subjects: [["the team", hd, 0.3]] }; },
  // ...chained in a cheap sideshow in Los Angeles.: the pen: the dogs lying in the straw, the barker by the card
  show: (s, f) => { const dz = [1.0, 1.6, 2.2], bp = Rm(2.1, 0, 0.1);
    return { set: "room", light: "show", room: "show", page: "show", dof: 0.4, focus: Rm(0, 0.4, 1.4), key: Rm(0.2, 2.4, 1.2),
      dogs: [{ coat: "balto", p: Rm(-0.4, 0, 1.2), a: Math.PI + 0.2, gait: "lie", phase: 0, head: -0.2, pant: false, harness: false },
        ...["grey", "black", "sable", "white"].map((c, i) => ({ coat: c, p: Rm(-1.6 + i * 0.9, 0, dz[i % 3] + 0.3), a: Math.PI + (i % 2 ? -0.5 : 0.4), gait: "lie", phase: i * 0.2, head: -0.2, pant: false, harness: false }))],
      people: [P("barker", bp, "grin", -1, { wave: fr(secs(f) * 0.6) })],
      cam: mv(s, f, { pos: Rm(0.4, 1.3, -3.4), look: Rm(0.6, 0.8, 1.4), fov: 40, roll: 0.03 }, { pos: Rm(0.4, 1.25, -3.0), look: Rm(0.6, 0.8, 1.4), fov: 40, roll: -0.02 }),
      subjects: [["Balto", Rm(-0.4, 0.45, 0.9), 0.25], ["the barker", head(bp), 0.25]] }; },
  // A businessman from Cleveland was so upset...: Kimble at the rail, looking at the dogs
  kimble: (s, f) => { const kp = Rm(-1.0, 0, -0.75), st = SPECS.show(s, f);
    return { ...st, focus: head(kp), people: [P("kimble", kp, "stern", 1, { headTilt: 0.12, hw: [Rm(-1.25, 0.93, -0.17), Rm(-0.75, 0.93, -0.17)] })],
      cam: mv(s, f, { pos: Rm(0.9, 1.5, -2.9), look: add(head(kp, 1.3), -0.2, 0, 1.0), fov: 38, roll: -0.03 }, { pos: Rm(0.8, 1.5, -2.6), look: add(head(kp, 1.3), -0.2, 0, 1.0), fov: 38, roll: 0.02 }),
      subjects: [["Kimble", head(kp), 0.25]] }; },
  // Today, Balto stands in the Cleveland Museum of Natural History.: Balto mounted in the glass case
  clevMus: (s, f) => { const tp = Rm(CASE[0], 0.71, CASE[2]);
    return { set: "room", light: "museum", room: "museum", page: "balto", dof: 0.3, focus: add(tp, 0, 0.5, 0), key: Rm(CASE[0], 2.4, CASE[2] - 0.4),
      dogs: [{ coat: "balto", p: tp, a: Math.PI * 1.15, gait: "stand", phase: 0, head: 0.2, pant: false, harness: false }],
      cam: orbit(s as never, f, add(tp, 0, 0.45, 0), [10, 28], [3.4, 3.0], [0.3, 0.4], 40),
      subjects: [["Balto", add(tp, 0, 0.55, -0.3), 0.3]] }; },
  // In 2001, he finally got his own statue in New York...: a bronze Togo on his rock in a small park, low
  seward: (s, f) => { const dog = { ...statue(), coat: "bronze", a: 0.4, head: 0.25, s: 0.86 };
    return { set: "park", light: "city", dof: 0.3, focus: add(STAT, 0, 0.5, 0), snow: 0.15, dogs: [dog],
      cam: kick(mv(s, f, { pos: Pk(1.8, 1.2, 11.5), look: add(STAT, 0, 0.4, 0), fov: 34, roll: 0.03 }, { pos: Pk(1.6, 1.25, 10.8), look: add(STAT, 0, 0.45, 0), fov: 34, roll: -0.02 }), f, W(44, "statue"), 0.6),
      subjects: [["the statue", add(STAT, 0, 0.55, 0.4), 0.5]] }; },
  // the end ask (card on the right): Togo in his glass case, kept left
  subR: (s, f) => { const tp = Rm(CASE[0], 0.71, CASE[2]);
    return { set: "room", light: "museum", room: "museum", page: "togo", dof: 0.3, focus: add(tp, 0, 0.5, 0), key: Rm(CASE[0], 2.4, CASE[2] - 0.4),
      dogs: [{ coat: "togo", p: tp, a: Math.PI * 0.82, gait: "stand", phase: 0, head: 0.2, pant: false, harness: false }],
      cam: mv(s, f, { pos: add(tp, 1.5, 1.2, -3.4), look: add(tp, 1.15, 0.6, 0), fov: 40, roll: 0.03 }, { pos: add(tp, 1.4, 1.2, -3.1), look: add(tp, 1.15, 0.6, 0), fov: 40, roll: -0.02 }),
      subjects: [["Togo", add(tp, 0, 0.55, -0.3), 0.3]] }; },
};
// the thumbnail: Togo's grizzled face low in the storm (the headline is added by the script)
SPECS.thumb = (s, f) => { void f; const st = SPECS.togoStorm({ ...s, a: 0, b: 60 }, 30), c0 = st.cam, c = { ...c0, pos: L3(c0.look, c0.pos, 1.25) }, hd = st.focus!;
  // aim past the dog so his face sits right of centre, under a clear left half for the headline
  const side: V3 = [c.pos[2] - hd[2], 0, -(c.pos[0] - hd[0])], n = Math.hypot(side[0], side[2]);
  return { ...st, snow: 0.6, cam: { ...c, fov: 40, roll: 0.02, pos: add(c.pos, 0, 0.05, 0), look: add(hd, -(side[0] / n) * 0.42, 0.05, -(side[2] / n) * 0.42) } }; };
void Sd; void soundX; void trailX; void SEA_Z; void Pk;

/** every shot is hand-held: a slow sway on top of its move */
export const specAt = (s: ShotDef, f: number): St3 => {
  const st = SPECS[s.g](s, f), c = st.cam;
  const d = Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]), id = s.id, sw = SHAKE.sway * 0.0026 * Math.min(d, 60);
  return { ...st, focus: st.focus ?? c.look, cam: { ...c, look: [c.look[0] + sw * Math.sin(f * 0.21 + id), c.look[1] + sw * 0.8 * Math.sin(f * 0.17 + 1.3 * id), c.look[2] + sw * Math.sin(f * 0.13 + 2.1 * id)] } };
};
const WHIP = new Set(["last", "togo", "nome", "relay", "train", "shannonGo", "yukon", "sepGo", "stormWide", "cross", "flip", "frontst", "reporters", "twist", "clevMus"]);
export const whipAt = (s: ShotDef, f: number) => (WHIP.has(s.g) ? Math.max(0, 1 - Math.abs(f - (s.a + 2)) / 4) : 0);
