// The Bomber Mountain long-form's 3D shots: the Short's four sets and cast (../bomber), re-shot for 16:9.
// Short specs are reused through R(): the shot is played on the Short's own clock (so a kick timed to a word lands at the
// same moment after the cut), and the camera's vertical field of view is narrowed so the framing keeps roughly the
// portrait shot's width. The long-form's own shots are written for 16:9 directly.
// Cameras sit on the -z side looking toward +z (world +x is screen LEFT). Non-graphic throughout.
import { SPECS as FS, SHOTS as SSH, St3, Cam, ShotDef as FShot, V3, smooth, L3, move, secs, P, add, head, hookSt, gP, flying, cruise, PARKED, OTHERS, RWY, FIN, TAILMID, TIP, WMID, MEAD_CAM, RIDGE_LOOK, LAMP_K, PILOT, OPER, horse, walker, herd } from "../bomber/story";
import { Pk, Fd, Rm, Sk, CAMP, PLAQUE, LAKE, WRECK_X, WRECK_Z, crestY, CREST_Z, RADIO, peakY } from "../bomber/place";
import { B17 } from "../bomber/b17";
import { ShotDef } from "./timeline";
import { SHAKE } from "../shared/shake";

const vfov = (v: number) => (2 * Math.atan(0.74 * Math.tan((v * Math.PI) / 360)) * 180) / Math.PI;
const wide = (c: Cam): Cam => ({ ...c, fov: vfov(c.fov) });
/** a Short spec, re-shot for 16:9 on the Short's clock */
const R = (k: string, mod?: (st: St3, s: ShotDef, f: number) => St3) => (s: ShotDef, f: number): St3 => {
  const S = SSH.find((x) => x.g === k)!, off = S.a - s.a;
  const s2: FShot = { id: s.id, g: k, a: s.a + off, b: s.b + off, k: "3d" }, st = FS[k](s2, f + off), w = { ...st, cam: wide(st.cam) };
  return mod ? mod(w, s, f) : w;
};
const tt = (s: ShotDef, f: number) => secs(f - s.a);
/** pull the camera back (k > 1) along its line of sight */
const far = (st: St3, k: number): St3 => ({ ...st, cam: { ...st.cam, pos: L3(st.cam.look, st.cam.pos, k) } });
const mv = (s: ShotDef, f: number, a: Partial<Cam> & { pos: V3; look: V3 }, b: Partial<Cam> & { pos: V3; look: V3 }) => move(a, b, f, s.a, s.b, smooth, 0);
const TODAY: Partial<St3> = { wreck: "bare", snow: "light", plaque: true };

export const SPECS: Record<string, (s: ShotDef, f: number) => St3> = {
  // ---------------- straight from the Short ----------------
  today: R("today"), shines: R("shines", (st) => far(st, 1.3)), week: R("week"), ranges: R("ranges"), climbers: R("climbers"), cowboys: R("cowboys"), flash: R("flash"),
  new: R("new"), ten: R("ten", (st) => far(st, 1.1)), route: R("route"), takeoff: R("takeoff"), cockpit: (s, f) => ({ ...SPECS.cockpit2(s, f), people: [P("ronaghan", PILOT, "neutral", 0, { mode: "sit", hw: [Rm(-0.35, 1.0, -0.2)] })] }), powder: R("powder"), radio: R("radio"),
  nothing: R("nothing"), mountain: R("mountain"), ring: R("ring"), ringc: R("ringc", (st) => { const g = far(st, 1.75); return { ...g, cam: { ...g.cam, pos: add(g.cam.pos, 0, -0.3, 0), look: add(g.cam.look, 0, -0.3, 0) } }; }), still: R("still", (st, s, f) => { const cp = add(TAILMID, 9 - 5 * tt(s, f), 13, 19); return { ...st, cub: { p: cp, yaw: Math.PI, bank: 0.1 }, subjects: [["the search plane", cp, 3], ["the tail fin", FIN, 4.5]], cam: { ...st.cam, fov: st.cam.fov + 14, look: add(st.cam.look, 0, -2.0, 0) } }; }), trees: R("trees"), snow: R("snow"), painted: R("painted", (st) => far(st, 1.3)),
  rocks: R("rocks"), names: R("names"), cattle: R("cattle"), look: R("look", (st) => far(st, 1.3)), worn: R("worn"), bare: R("bare", (st) => far(st, 1.3)), found: R("found"), twist: R("twist"),
  ride: R("ride"), down: R("down"), over: R("over", (st) => far(st, 1.4)), ended: R("ended"), course: R("course", (st) => ({ ...st, subjects: st.subjects?.filter((x) => x[0] !== "the ridge") })), because: R("because"), hiker: R("hiker", (st) => far(st, 1.2)),
  europe: R("europe"),
  // the recovery party on foot in the boulders, from the other side, the hikers behind
  ride3: R("ride", (st) => ({ ...st, cam: { ...st.cam, pos: add(st.cam.pos, 9, 1.0, 2), roll: -st.cam.roll } })),
  // the bomber at night closing on the dark ridge (the best guess, never the crash itself)
  course2: R("course", (st) => ({ ...st, cam: { ...st.cam, roll: -st.cam.roll } })),
  // ...on the shore of Florence Lake, below the ridge: the lake today, the boulder with the plaque in front
  lakeT: (s, f) => { const pl: V3 = [PLAQUE[0], peakY(PLAQUE[0], PLAQUE[2]) + 1.0, PLAQUE[2]];
    return { light: "today", dof: 0, focus: pl, ...TODAY, shadowR: 160,
      cam: mv(s, f, { pos: add(pl, 4, 2.0, -8), look: add(pl, -1, -1.0, 22), fov: 42, roll: 0.02 }, { pos: add(pl, 3.6, 2.2, -8.0), look: add(pl, -1, -1.6, 22), fov: 42, roll: -0.02 }),
      subjects: [["the plaque boulder", pl, 0.8]] }; },
  // Over the years, people hauled off pieces: the debris field today, picked over, a slow slide
  rocksT: R("rocks", (st) => ({ ...st, light: "today", wreck: "bare", plaque: true })),
  // ---------------- the long-form's own ----------------
  // It's the tail of a bomber: the fin today, bare metal on the grey rocks, a slow push
  tailT: (s, f) => ({ light: "today", dof: 0.5, focus: TAILMID, ...TODAY, glint: 0.5, glintSize: 1.4,
    cam: mv(s, f, { pos: add(TAILMID, -6.5, 3.2, -11), look: add(TAILMID, 0.5, 1.2, 0), fov: 36, roll: 0.02 }, { pos: add(TAILMID, -5.0, 2.8, -9.4), look: add(TAILMID, 0.5, 1.2, 0), fov: 36, roll: -0.02 }),
    subjects: [["the tail", TAILMID, 6]] }) as St3,
  // the subscribe ask (card on the right): the bomber at dusk over the clouds, kept to the left of frame
  hookL: (s, f) => { const st = hookSt(f - s.a + 30), p = st.planes![0]!.p;
    return { ...st, closeup: false, cam: mv(s, f, { pos: add(p, 30, -3.5, -30), look: add(p, -9, -2.5, 0), fov: 34, roll: 0.03 }, { pos: add(p, 28, -3.2, -28), look: add(p, -9, -2.5, 0), fov: 34, roll: -0.02 }) }; },
  // ...the end ask: the bomber in the night over the clouds, kept left
  hookR: (s, f) => { const p = cruise(f, s.a, 0, 0, 0, 0, { lights: 1, exhaust: 1 }), q = { ...p, p: add(p.p, 0, 0, 0) };
    return { light: "skynight", dof: 0, focus: q.p, planes: [q],
      cam: mv(s, f, { pos: add(q.p, 30, 3, -32), look: add(q.p, -9, 0, 0), fov: 34, roll: 0.03 }, { pos: add(q.p, 28, 3.4, -30), look: add(q.p, -9, 0, 0), fov: 34, roll: -0.02 }),
      subjects: [["the bomber", q.p, 7]] }; },
  // Its crew got there at four in the afternoon on June 28, 1943: Pendleton in the afternoon, the new bomber on the apron
  fieldday: (s, f) => ({ light: "afternoon", dof: 0, focus: Fd(0, 3, 24), planes: [{ ...PARKED }, ...OTHERS()],
    cam: mv(s, f, { pos: Fd(-30, 6, -26), look: Fd(2, 3, 24), fov: 38, roll: 0.02 }, { pos: Fd(-22, 4, -24), look: Fd(2, 3, 24), fov: 38, roll: -0.02 }),
    subjects: [["the B-17", Fd(0, 3, 24), 2]] }),
  // ...and they had barely met: the crew walk out across the apron toward the plane, in twos
  crewwalk: (s, f) => { const u = tt(s, f), z = -4 + 1.2 * u;
    const ppl = ["ronaghan", "tilotta", "phillips", "suppes", "hinds", "shepard"].map((w, i) => { const x = 4 - (i % 3) * 1.6, zz = z - Math.floor(i / 3) * 1.8; return P(w, Fd(x, 0.04, zz), i % 2 ? "grin" : "neutral", 0, { march: (u * 1.3 + i * 0.25) % 1 }); });
    return { light: "afternoon", dof: 0.5, focus: Fd(2.4, 1.6, z), planes: [{ ...PARKED }, ...OTHERS()], people: ppl,
      cam: mv(s, f, { pos: Fd(2.8, 1.7, z - 9), look: Fd(2.4, 1.9, z + 6), fov: 40, roll: 0.02 }, { pos: Fd(2.6, 1.7, z - 8.4 + 1.2 * secs(s.b - s.a)), look: Fd(2.4, 1.9, z + 6 + 1.2 * secs(s.b - s.a)), fov: 40, roll: -0.02 }),
      subjects: [["the crew", Fd(2.4, 1.6, z), 1]] }; },
  // The pilot was Billy Ronaghan. 24.: Ronaghan beside the nose, in his crush cap
  pilotT: (s, f) => { const p = Fd(9.5, 0.04, 17);
    return { light: "afternoon", dof: 0.8, focus: head(p), planes: [{ ...PARKED }], people: [P("ronaghan", p, "grin", 0, { headTilt: 0.05 })],
      cam: mv(s, f, { pos: add(p, -1.6, 1.4, -3.6), look: add(p, -0.9, 1.5, 0), fov: 36, roll: -0.02 }, { pos: add(p, -1.4, 1.4, -3.3), look: add(p, -0.85, 1.5, 0), fov: 36, roll: 0.02 }),
      subjects: [["Ronaghan", head(p), 0.2]] }; },
  // His co-pilot, Tony Tilotta, had a little boy at home: Tilotta under the wing, a photo in his hand
  tilotta: (s, f) => { const p = Fd(-2.5, 0.04, 11), hand = add(p, -0.25, 1.15, -0.3);
    return { light: "afternoon", dof: 0.8, focus: head(p), planes: [{ ...PARKED }], people: [P("tilotta", p, "grin", -1, { hw: [hand] })], cards: [{ kind: "paper", p: add(hand, -0.04, 0.1, -0.04), spin: 0.1, s: 0.8 }],
      cam: mv(s, f, { pos: add(p, -1.3, 1.4, -3.6), look: add(p, -0.6, 1.4, 0), fov: 36, roll: 0.02 }, { pos: add(p, -1.1, 1.4, -3.2), look: add(p, -0.55, 1.4, 0), fov: 36, roll: -0.02 }),
      subjects: [["Tilotta", head(p), 0.2]] }; },
  // One of the gunners, Lewis Shepard, had written to his mother: Shepard by the waist window with a letter
  shepard: (s, f) => { const p = Fd(-6.5, 0.04, 19.6), hand = add(p, -0.25, 1.1, -0.3);
    return { light: "afternoon", dof: 0.8, focus: head(p), planes: [{ ...PARKED }], people: [P("shepard", p, "neutral", 1, { hw: [hand], headTilt: 0.12 })], cards: [{ kind: "paper", p: add(hand, -0.04, 0.1, -0.04), spin: -0.1, s: 1.0 }],
      cam: mv(s, f, { pos: add(p, -1.2, 1.4, -3.4), look: add(p, -0.6, 1.4, 0), fov: 36, roll: -0.02 }, { pos: add(p, -1.0, 1.4, -3.0), look: add(p, -0.55, 1.4, 0), fov: 36, roll: 0.02 }),
      subjects: [["Shepard", head(p), 0.2], ["the letter", add(hand, -0.04, 0.1, -0.04), 0.06]] }; },
  // A second bomber was meant to fly with them: two B-17s at dusk, one ahead of the other, over the clouds
  two: (s, f) => { const a = cruise(f, s.a, 0, 0, 0, 40, { lights: 1, exhaust: 0.5 }), b = cruise(f, s.a, -34, 22, 6, 40, { lights: 1, exhaust: 0.5 });
    return { light: "skydusk", dof: 0, focus: L3(a.p, b.p, 0.5), planes: [a, b],
      cam: { pos: add(a.p, -10, 8, -58), look: add(L3(a.p, b.p, 0.5), 2, 0, 0), fov: 34, roll: -0.03 + 0.04 * smooth(tt(s, f) / 3) },
      subjects: [["the two bombers", L3(a.p, b.p, 0.5), 8]] }; },
  // There was no moon that night, and the weather was bad: the bomber alone in the dark over the cloud deck
  nightfly: (s, f) => { const p = cruise(f, s.a, 0, 0, 0, 40, { lights: 1, exhaust: 1 });
    return { light: "skynight", dof: 0, focus: p.p, planes: [p],
      cam: { pos: add(p.p, 22, -4, -40), look: add(p.p, 2, 0, 0), fov: 34, roll: 0.04 }, subjects: [["the bomber", p.p, 4]] }; },
  // In Nebraska, midnight came and went: the radio room, the operator waiting, the clock past midnight
  radio2: (s, f) => ({ light: "radio", dof: 0.6, focus: head(OPER, 0.85), key: LAMP_K, people: [P("radioman", OPER, "nervous", 1, { mode: "sit", hw: [Rm(0.85, 1.0, 2.7)], headTilt: 0.1 })],
    cam: mv(s, f, { pos: Rm(-1.6, 1.6, -1.4), look: Rm(0.3, 1.3, 2.8), fov: 36, roll: -0.02 }, { pos: Rm(-1.4, 1.6, -1.0), look: Rm(0.3, 1.3, 2.8), fov: 36, roll: 0.02 }),
    subjects: [["the operator", head(OPER, 0.85), 0.2], ["the radio", Rm(RADIO[0] - 0.4, 1.12, RADIO[2] - 0.12), 0.3]] }),
  // ...ten families got the same telegram. Missing.: a mother at the window, the telegram in her hand
  parlour: (s, f) => { const p = Rm(0.6, 0, 1.7), hand = add(p, -0.3, 1.2, -0.3);
    return { light: "parlour", dof: 0.7, focus: head(p), key: Rm(1.6, 2.2, 3.2), people: [P("mother", p, "nervous", 0, { hw: [hand], headTilt: 0.12 })], cards: [{ kind: "telegram", p: add(hand, -0.04, 0.1, -0.05), spin: 0.06, s: 1.1 }],
      cam: mv(s, f, { pos: add(p, 0.2, 1.4, -3.4), look: add(p, -0.2, 1.35, 0), fov: 36, roll: 0.02 }, { pos: add(p, 0.1, 1.4, -3.0), look: add(p, -0.2, 1.35, 0), fov: 36, roll: -0.02 }),
      subjects: [["the mother", head(p), 0.2], ["the telegram", add(hand, -0.04, 0.1, -0.05), 0.08]] }; },
  // ...rode for the nearest Forest Service camp: the two cowboys ride hard across the meadow
  campride: (s, f) => { const u = tt(s, f), x = -20 + 5.5 * u, z = -50;
    return { light: "alpine", dof: 0, focus: Pk(x, 2, z), wreck: "bare", snow: "light", camp: true,
      horses: [horse(0, x, z, 5.5, "canter", "bader", "stern"), horse(1, x - 4, z + 1.8, 5.5, "canter", "kirk", "stern")],
      cam: { pos: Pk(x + 1, 2.2, z - 15), look: Pk(x + 3, 2.6, z + 4), fov: 36, roll: 0.02 }, subjects: [["the cowboys", Pk(x, 2.4, z), 0.6]] }; },
  // It was slow, hard work: the party on the ridge among the pieces, seen from above, small
  ride2: (s, f) => { const u = tt(s, f), ppl = ["capt", "sol1", "sol2", "sol3", "hiker1", "hiker2"].map((w, i) => { const q = gP(WRECK_X - 9 + i * 3.4, WRECK_Z - 5 + (i % 2) * 2.2); return P(w, q, i % 2 ? "stern" : "nervous", i % 3 - 1); });
    return { light: "alpine", dof: 0, focus: WMID, wreck: "bare", snow: "light", people: ppl,
      cam: mv(s, f, { pos: add(WMID, 4, 14, -26), look: add(WMID, 0, 0, 2), fov: 36, roll: 0.02 }, { pos: add(WMID, 2, 15 + 0.2 * u, -24), look: add(WMID, 0, 0, 2), fov: 36, roll: -0.02 }),
      subjects: [["the recovery party", add(WMID, 0, 1.5, 0), 4]] }; },
  // Within days, the families finally had their answer: the mother at her window, the light on her face
  parlour2: (s, f) => { const p = Rm(1.2, 0, 2.4);
    return { light: "parlour", dof: 0.7, focus: head(p), key: Rm(1.6, 2.2, 3.2), people: [P("mother", p, "relief", 0, { headTilt: -0.08 })],
      cam: mv(s, f, { pos: add(p, -0.6, 1.4, -3.2), look: add(p, 0.2, 1.4, 0), fov: 36, roll: -0.02 }, { pos: add(p, -0.5, 1.4, -2.9), look: add(p, 0.2, 1.4, 0), fov: 36, roll: 0.02 }),
      subjects: [["the mother", head(p), 0.2]] }; },
  // the plaque with the ten names on the boulder by the lake, the ridge behind
  plaque: (s, f) => { const pl: V3 = [PLAQUE[0], peakY(PLAQUE[0], PLAQUE[2]) + 1.15, PLAQUE[2] - 0.32];
    return { light: "today", dof: 0.4, focus: pl, ...TODAY,
      cam: mv(s, f, { pos: add(pl, 0.8, 0.5, -3.2), look: add(pl, 0, 0.15, 0), fov: 34, roll: 0.02 }, { pos: add(pl, 0.6, 0.5, -2.7), look: add(pl, 0, 0.15, 0), fov: 34, roll: -0.02 }),
      subjects: [["the plaque", pl, 0.1]] }; },
  // He pushed the throttles forward and pulled the nose up: Ronaghan in the dark cockpit, tense, hands on the yoke
  cockpit2: (s, f) => ({ light: "cockpit", dof: 0.8, closeup: true, focus: head(PILOT, 0.85), key: Rm(0, 1.1, -0.4), people: [P("ronaghan", PILOT, "nervous", 0, { mode: "sit", hw: [Rm(-0.35, 1.0, -0.2), Rm(-0.75, 1.0, -0.2)], headTilt: 0.06 })],
    cam: mv(s, f, { pos: Rm(-0.3, 1.4, -1.5), look: Rm(-0.5, 1.2, 0.85), fov: 54, roll: -0.04 }, { pos: Rm(-0.35, 1.4, -1.4), look: Rm(-0.52, 1.2, 0.85), fov: 54, roll: 0.03 }),
    subjects: [["Ronaghan", head(PILOT, 0.85), 0.2]] }),
  // ...the Forest Service gave that unnamed ridge a name: the lake and the ridge, wide, today
  today2: (s, f) => ({ light: "today", dof: 0, focus: RIDGE_LOOK, ...TODAY, shadowR: 200,
    cam: mv(s, f, { pos: Pk(30, 12, -240), look: Pk(-10, 70, 200), fov: 36, roll: 0.02 }, { pos: Pk(26, 16, -232), look: Pk(-12, 74, 200), fov: 36, roll: -0.02 }),
    subjects: [["the ridge", RIDGE_LOOK, 60]] }),
  // ...turned up at a museum in Buffalo, Wyoming: the blades and the gun on their stands, a visitor looking
  museum: (s, f) => { const v = Rm(-1.5, 0, 1.6);
    return { light: "museum", dof: 0.3, focus: Rm(0, 1.4, 2.8), key: Rm(0, 2.8, 0), people: [P("visitor", v, "neutral", -1, { headTilt: -0.05 })],
      cam: mv(s, f, { pos: Rm(0.8, 1.6, -2.8), look: Rm(0.2, 1.4, 2.8), fov: 38, roll: 0.02 }, { pos: Rm(0.5, 1.6, -2.3), look: Rm(0.1, 1.4, 2.8), fov: 38, roll: -0.02 }),
      subjects: [["the propeller blades", Rm(0, 1.4, 2.8), 0.4], ["the machine gun", Rm(2.9, 1.0, 3.0), 0.2]] }; },
  // the thumbnail: the bomber, low and head-on, flying at the snowy ridge (text goes on the left)
  thumb: () => { const p: V3 = Pk(WRECK_X - 6, crestY(WRECK_X) - 4, 150);
    return { light: "alpine", dof: 0, focus: p, snow: "light", planes: [flying(p, 0.9, { roll: -0.15, pitch: 0.06, prop: 1 })],
      cam: { pos: add(p, 14, -4.5, -30), look: add(p, 2.6, 2.3, 20), fov: 50, roll: 0.02 } }; },
};
void TIP; void MEAD_CAM; void CAMP; void LAKE; void crestY; void CREST_Z; void Sk; void flying; void RWY; void B17; void walker; void herd;
/** every shot is hand-held: a slow sway on top of its move */
export const specAt = (s: ShotDef, f: number): St3 => {
  const st = SPECS[s.g](s, f), c = st.cam;
  const d = Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]), id = s.id, sw = SHAKE.sway * 0.0026 * Math.min(d, 60);
  return { ...st, focus: st.focus ?? c.look, cam: { ...c, look: [c.look[0] + sw * Math.sin(f * 0.21 + id), c.look[1] + sw * 0.8 * Math.sin(f * 0.17 + 1.3 * id), c.look[2] + sw * Math.sin(f * 0.13 + 2.1 * id)] } };
};
const WHIP = new Set(["today", "week", "new", "fieldday", "takeoff", "two", "cockpit", "radio", "mountain", "trees", "painted", "cowboys", "worn", "found", "twist", "down", "course", "plaque", "museum"]);
export const whipAt = (s: ShotDef, f: number) => (WHIP.has(s.g) ? Math.max(0, 1 - Math.abs(f - (s.a + 2)) / 4) : 0);
