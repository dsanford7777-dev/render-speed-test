// The Sacagawea long-form's 3D shots: the Short's sets and cast (../sacagawea), re-shot for 16:9.
// Short specs are reused through R(): the shot plays on the Short's own clock, and the camera's vertical field of view is
// narrowed so the framing keeps roughly the portrait shot's width. The long-form's own shots are written for 16:9.
// Cameras sit on the -z side looking toward +z (world +x is screen LEFT). The subscribe asks play over the mission, never
// over the grave. Non-graphic: nobody is shown sick or dying; nobody stands on a grave.
import { SPECS as FS, SHOTS as SSH, St3, Cam, ShotDef as FShot, V3, smooth, L3, move, orbit, P, add, head, stoneState, FACE, GATE, smoke, Ms } from "../sacagawea/story";
import { Nt, FORT, CHAPEL_Z } from "../sacagawea/place";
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
/** pull the camera back (k > 1) along its line of sight */
const far = (k: number) => (st: St3): St3 => ({ ...st, cam: { ...st.cam, pos: L3(st.cam.look, st.cam.pos, k) } });
const mv = (s: ShotDef, f: number, a: Partial<Cam> & { pos: V3; look: V3 }, b: Partial<Cam> & { pos: V3; look: V3 }) => move(a, b, f, s.a, s.b, smooth, 0);
const SAC: V3 = GATE(0.75);

export const SPECS: Record<string, (s: ShotDef, f: number) => St3> = {
  // ---------------- straight from the Short ----------------
  hook: R("hook", far(1.25)), stone84: R("stone84", far(1.15)), clerk: R("clerk"), clerk2: R("clerk"), elder: R("elder", far(1.4)), elder2: R("elder", far(1.5)), three: R("three"), three2: R("three"),
  wives: R("wives"), wives2: R("wives"), couple: R("couple"), fort: R("fort"), fort2: R("fort"), river: R("river"), fort3: R("river"), write: R("write", far(1.3)), journal: R("journal"), window: R("window"), best: R("best", far(1.4)),
  clark: R("clark"), clarkL: R("clark", (st) => ({ ...far(1.15)(st), page: "list0" })), dead: R("dead"), noname: R("noname"), windriver: R("windriver"), porivo: R("porivo"), porivo2: R("porivo", far(1.15)), tale: R("tale"), burial: R("burial"), book: R("book"),
  said: R("said"), raised: R("raised"), council: R("council"), map3: R("map3"),
  // ---------------- the long-form's own ----------------
  // the subscribe asks (card and mascot on the right): the mission in the sagebrush, the chapel kept to the left of frame
  windL: (s, f) => ({ light: "mission", dof: 0, focus: Ms(0, 3, CHAPEL_Z), cam: mv(s, f, { pos: Ms(-5.5, 3.0, CHAPEL_Z - 20), look: Ms(-6.0, 2.8, CHAPEL_Z), fov: 38, roll: 0.02 }, { pos: Ms(-5.0, 2.8, CHAPEL_Z - 18.5), look: Ms(-5.6, 2.8, CHAPEL_Z), fov: 38, roll: -0.02 }),
    subjects: [["the mission", Ms(0, 4, CHAPEL_Z - 0.4), 1]] }),
  windR: (s, f) => ({ light: "mission", dof: 0, focus: Ms(0, 3, CHAPEL_Z), cam: mv(s, f, { pos: Ms(-7.0, 2.0, CHAPEL_Z - 17), look: Ms(-6.2, 3.0, CHAPEL_Z), fov: 38, roll: -0.02 }, { pos: Ms(-6.4, 2.2, CHAPEL_Z - 16), look: Ms(-5.8, 3.0, CHAPEL_Z), fov: 38, roll: 0.02 }),
    subjects: [["the mission", Ms(0, 4, CHAPEL_Z - 0.4), 1]] }),
  // One of them, a teenager called Sacagawea: her alone before the gate
  sac: (s, f) => ({ light: "fort", dof: 0.8, focus: head(SAC), people: [P("sacagawea", SAC, "smile_closed", 0)], puffs: smoke(f),
    cam: mv(s, f, { pos: add(SAC, 0.9, 1.4, -3.4), look: head(SAC, 1.3), fov: 34, roll: 0.02 }, { pos: add(SAC, 0.6, 1.4, -3.0), look: head(SAC, 1.3), fov: 34, roll: -0.02 }),
    subjects: [["Sacagawea", head(SAC), 0.2]] }),
  sac2: (s, f) => ({ light: "fort", dof: 0.8, focus: head(SAC), people: [P("sacagawea", SAC, "smile", 1)], puffs: smoke(f),
    cam: mv(s, f, { pos: add(SAC, -1.0, 1.35, -3.6), look: head(SAC, 1.3), fov: 34, roll: -0.02 }, { pos: add(SAC, -0.7, 1.35, -3.2), look: head(SAC, 1.3), fov: 34, roll: 0.02 }),
    subjects: [["Sacagawea", head(SAC), 0.2]] }),
  // A few months later, the fort was abandoned: the stockade at dusk, snow falling, nobody about
  fortdusk: (s, f) => ({ light: "fortnight", dof: 0, focus: Nt(FORT.x, 2, FORT.z0),
    cam: orbit(s as unknown as FShot, f, Nt(FORT.x, 1.0, FORT.z0 + 5), [8, -6], [36, 32], [6.5, 5.5], 40, [0.02, -0.02]), subjects: [["the fort", Nt(FORT.x, 3.5, FORT.z0 - 0.4), 0.6]] }),
  // At Fort Washakie, the headstone says she is right here: the stone, in 16:9
  stoneR: (s, f) => ({ ...stoneState(), dof: 0.5, focus: FACE, cam: mv(s, f, { pos: add(FACE, 1.6, 0.2, -5.2), look: add(FACE, 0, -0.3, 0), fov: 34, roll: 0.02 }, { pos: add(FACE, 1.2, 0.1, -4.6), look: add(FACE, 0, -0.3, 0), fov: 34, roll: -0.02 }) }) as St3,
  // the thumbnail: the headstone at the right of frame, room for the headline at the left
  thumb: () => ({ ...stoneState(), dof: 0.4, focus: FACE, cam: { pos: add(FACE, 1.3, -0.25, -3.5), look: add(FACE, 1.45, -0.15, 0), fov: 42, roll: 0.02 } }) as St3,
};
/** every shot is hand-held: a slow sway on top of its move */
export const specAt = (s: ShotDef, f: number): St3 => {
  const st = SPECS[s.g](s, f), c = st.cam;
  const d = Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]), id = s.id, sw = SHAKE.sway * 0.0026 * Math.min(d, 60);
  return { ...st, focus: st.focus ?? c.look, cam: { ...c, look: [c.look[0] + sw * Math.sin(f * 0.21 + id), c.look[1] + sw * 0.8 * Math.sin(f * 0.17 + 1.3 * id), c.look[2] + sw * Math.sin(f * 0.13 + 2.1 * id)] } };
};
const WHIP = new Set(["clerk", "couple", "write", "clark", "noname", "windriver", "burial", "said", "fort2", "sac", "fortdusk", "council"]);
export const whipAt = (s: ShotDef, f: number) => (WHIP.has(s.g) ? Math.max(0, 1 - Math.abs(f - (s.a + 2)) / 4) : 0);
