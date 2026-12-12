// The John J. Clark world: two sets (csets.ts), only the one in shot is switched on.
// Look: character look B (bridge/toon.ts) and the background rules: sets carry no ink line, every light has a source.
// People are flat cards with contact shadows only (no card shadows: seen edge-on they read as ruled lines or ghost figures).
// Posed per frame: people (standing, seated, walking in profile, a sling), the buckboard and its horse (hitched and walking,
// or tied to the tailboard), the reins and the tie rope, held papers with ink-dot hands, the room's sign, the road's look.
import * as THREE from "three";
import { V, Kit, lam } from "../bridge/build";
import { Pen, bodyFront, bodySide, fxContact, Outfit, sideSitUp, rideUp, RIDE_DX } from "../bridge/toon";
import { Horse, COATS } from "../hayes/horse";
import { LIGHTS, LOOK, LightPreset, WorldLook } from "../bridge/lights";
import { TONE, CHAR, untone } from "../bridge/shade";
import { NOINK } from "../bridge/ink";
import { Pool, Actor, Fx } from "../bridge/cast";
import { screenChecks, labelEchoes, QaPerson, Rect } from "../bridge/checks";
import { V3, FPS, SET, SUN, SUN_LATE, groundY, ROOM, COTS, COT, CHART, SAMPLER, CRADLE, FLAGS, WINDOWS, WINSZ, MEM, MARK, PSIGN } from "./place";
import { buildDesert, buildRoom, DesertSet, RoomSet, RoomKind, ROADU } from "./csets";
import { enlistTex, dischargeTex, chartTex, mapTex, signTex } from "./cpaint";
import { Buckboard } from "./buckboard";
import { bushGeo, rockGeo, mergeFacets } from "../bridge/scenery";
import { floorY } from "./place";
import type { St3, CardKind, Person3 } from "./story";
import { ITEMS, CAPTION_MUTE } from "./story";
import { words } from "./timeline";
type Light = St3["light"];
/** is this person seen from behind? Their `heading` (the way they face, a yaw: 0 = +z) points away from the camera */
export const backTo = (q: Person3, cam: THREE.Camera) => { if (q.heading === undefined || q.side) return false;
  const dx = q.p[0] - cam.position.x, dz = q.p[2] - cam.position.z, d = Math.hypot(dx, dz) || 1; return (dx * Math.sin(q.heading) + dz * Math.cos(q.heading)) / d > 0.2; };

const D = LIGHTS.day;
const LP: Record<Light, LightPreset> = {
  // the desert at midday: hot, bright, the shade kept warm (never blue)
  day: { ...D, fogNear: 400, fogFar: 3200, lit: [1.4, 1.3, 1.12], shade: [0.56, 0.5, 0.5], lift: [0.07, 0.065, 0.07], charTint: [1.03, 0.98, 0.92], sideTint: [0.9, 0.9, 0.94], hemiI: 0.7, sunI: 2.4, sunCol: "#fff0d4", sky: "#a8c8e4", ground: "#b88a68", fog: "#e8dccc" },
  // late afternoon: the low sun warm and gold, long soft light
  late: { ...D, fogNear: 360, fogFar: 3000, lit: [1.42, 1.2, 0.96], shade: [0.5, 0.44, 0.48], lift: [0.07, 0.06, 0.07], charTint: [1.05, 0.96, 0.86], sideTint: [0.9, 0.88, 0.92], hemiI: 0.66, sunI: 2.2, sunCol: "#ffd8a0", sky: "#b0b4cc", ground: "#b07a5a", fog: "#e8c8a8" },
  // today: the same valley, a touch cooler and clearer
  today: { ...D, fogNear: 420, fogFar: 3400, lit: [1.38, 1.32, 1.18], shade: [0.54, 0.5, 0.52], lift: [0.065, 0.065, 0.075], charTint: [1.02, 0.99, 0.95], sideTint: [0.9, 0.9, 0.94], hemiI: 0.72, sunI: 2.4, sunCol: "#fff4e0", sky: "#aaccea", ground: "#b88a68", fog: "#e2dcd2" },
  // dusk over the death (Clark review 2): late light's warm colours, the sun still high enough that the wagon's shade lies
  // under its bed where the hat is
  dusk: { ...D, fogNear: 360, fogFar: 3000, lit: [1.36, 1.12, 0.9], shade: [0.46, 0.4, 0.46], lift: [0.06, 0.05, 0.065], charTint: [1.05, 0.96, 0.86], sideTint: [0.9, 0.88, 0.92], hemiI: 0.62, sunI: 2.1, sunCol: "#ffcf98", sky: "#b0a8c4", ground: "#a87252", fog: "#e2bea0" },
  office: { ...D, fogNear: 30, fogFar: 200, lit: [1.1, 1.06, 0.98], shade: [0.38, 0.37, 0.38], lift: [0.05, 0.05, 0.06], charTint: [1.02, 0.98, 0.94], sideTint: [0.92, 0.9, 0.9], hemiI: 0.72, sunI: 0, sunCol: "#ffffff", sky: "#d0c8b8", ground: "#6a5a48", fog: "#2a2420" },
  discharge: { ...D, fogNear: 30, fogFar: 200, lit: [1.1, 1.06, 0.98], shade: [0.38, 0.37, 0.38], lift: [0.05, 0.05, 0.06], charTint: [1.02, 0.98, 0.94], sideTint: [0.92, 0.9, 0.9], hemiI: 0.74, sunI: 0, sunCol: "#ffffff", sky: "#d0d2c0", ground: "#6a5a48", fog: "#2a2420" },
  farm: { ...D, fogNear: 30, fogFar: 200, lit: [1.14, 1.04, 0.92], shade: [0.4, 0.36, 0.34], lift: [0.06, 0.05, 0.05], charTint: [1.03, 0.98, 0.92], sideTint: [0.92, 0.9, 0.9], hemiI: 0.78, sunI: 0, sunCol: "#ffffff", sky: "#e0d0b8", ground: "#6a5040", fog: "#2a2420" },
  ward: { ...D, fogNear: 30, fogFar: 200, lit: [1.12, 1.08, 1.02], shade: [0.4, 0.39, 0.4], lift: [0.06, 0.06, 0.065], charTint: [1.02, 0.98, 0.95], sideTint: [0.92, 0.9, 0.9], hemiI: 0.76, sunI: 0, sunCol: "#ffffff", sky: "#dcd6c8", ground: "#6a5a48", fog: "#2a2420" },
};
const LK: WorldLook = LOOK.day;
const BG: Record<Light, string> = { day: "#e8dccc", late: "#e8c8a8", dusk: "#e2bea0", today: "#e2dcd2", office: "#2a2420", ward: "#2a2420", discharge: "#2a2420", farm: "#2a2420" };
const SUNOF: Record<Light, V3> = { day: SUN, late: SUN_LATE, dusk: SUN, today: SUN, office: [0, 1, 0], ward: [0, 1, 0], discharge: [0, 1, 0], farm: [0, 1, 0] };
type SetKey = "desert" | "room";
const SETOF: Record<Light, SetKey> = { day: "desert", late: "desert", dusk: "desert", today: "desert", office: "room", ward: "room", discharge: "room", farm: "room" };
const ROOMOF: Partial<Record<Light, RoomKind>> = { office: "office", ward: "ward", discharge: "discharge", farm: "farm" };
const LAMPLIT = new Set<Light>(["office", "ward", "discharge", "farm"]);

// ---------------- cast ----------------
type Who = { o: Outfit; seed: number; key: string };
const who = (o: Outfit, seed: number, key: string): Who => ({ o, seed, key });
const UNION = "#2c3a62", SKYBLUE = "#7e96b8";
export const OUT: Record<string, Who> = {
  // John J. Clark in 1915 (about seventy): a brown work coat over a pale shirt, grey trousers, a wide-brimmed tan hat, mid-grey
  // hair and a short grey beard (white read as a cap; a mid grey reads as hair)
  clark: who({ jacket: "#7a5a3e", pants: "#5a5a5e", boots: "#3a2a1e", hat: "cowboy", cap: "#b89a6a", hatLevel: true, browUnderBrim: true, buttons: "#7a5a3e", skin: "#e8bc96", hair: "#8e8a86", beard: "#8e8a86", beardNoPatch: true, shirt: "#ece4d2" } as Outfit, 4301, "clark"),
  // Clark at 18 in 1862, before the uniform: a plain brown jacket, a pale shirt, bare dark-brown hair, clean-shaven
  // Clark at 18 in 1862, before the uniform: a plain brown jacket, a pale shirt, bare mid-brown hair, clean-shaven. The hair
  // comes well down the head and is a mid brown with no parting (Clark review 1: a thin dark band read as a skull cap)
  young: who({ jacket: "#6a4e36", pants: "#4a4040", boots: "#2a1e18", hat: "hair", noParting: true, hairTop: 0.15, browY: 15, hair: "#7a5434", browCol: "#5a3c24", browLevel: true, buttons: "#6a4e36", skin: "#f0caa4", shirt: "#f2ecdc" } as Outfit, 4302, "young"),
  // Clark the soldier, 1862-63: the Union's dark blue jacket with brass buttons, sky-blue trousers, a dark blue forage cap
  soldier: who({ jacket: UNION, pants: SKYBLUE, boots: "#1e1a18", hat: "visor", cap: "#26325a", band: "#26325a", buttons: "#d8b24a", skin: "#f0caa4", hair: "#7a5434", belt: "#2a2018" } as Outfit, 4302, "soldier"),
  // the same soldier discharged a sergeant (1863): three infantry-blue chevrons on each sleeve
  sergeant: who({ jacket: UNION, pants: SKYBLUE, boots: "#1e1a18", hat: "visor", cap: "#26325a", band: "#26325a", buttons: "#d8b24a", skin: "#f0caa4", hair: "#7a5434", belt: "#2a2018", chevrons: "#e8c048" } as Outfit, 4302, "sergeant"),
  // the same young man sick in the army hospital (Clark fix 5: he sat on the cot in full uniform and cap): the young man's own
  // face and hair (seed 4302, no cap, clean-shaven), a white hospital shirt, his skin a shade paler (unwell, never grey)
  patient: who({ jacket: "#ece8de", pants: "#dcd6c8", boots: "#2a1e18", hat: "hair", noParting: true, hairTop: 0.15, browY: 15, hair: "#7a5434", browCol: "#5a3c24", browLevel: true, buttons: "#c8c0b0", skin: "#ecd0b6", shirt: "#f2ecdc" } as Outfit, 4302, "patient"),
  // the recruiting officer (1862): dark blue frock coat, a captain's bars on his cap, a dark moustache
  recruiter: who({ jacket: "#26304e", pants: "#26304e", boots: "#1e1a18", hat: "visor", cap: "#1e2640", band: "#1e2640", bars: true, buttons: "#d8b24a", skin: "#eec6a2", hair: "#3a2a1e", moustache: "#3a2a1e", belt: "#2a2018" } as Outfit, 4311, "recruiter"),
  // Clark's mother at the cradle (1844): a red shawl over a blue dress, dark hair
  mother: who({ jacket: "#9a3a30", pants: "#3e4a6a", boots: "#2a1e18", hat: "hair", noParting: true, hairTop: 0.15, browY: 15, hair: "#4a2e1e", browCol: "#6a4630", browLevel: true, dress: "#3e4a6a", buttons: "#9a3a30", skin: "#f0caa4" } as Outfit, 4341, "mother"),
  // a park ranger today: a pale khaki shirt and green trousers, a dark flat-brimmed hat (Clark review 1: he read orange on orange)
  ranger: who({ jacket: "#d8d0a8", pants: "#3e5a44", boots: "#3a2a1e", hat: "cowboy", cap: "#4a3a2a", hatLevel: true, browUnderBrim: true, buttons: "#8a7a50", skin: "#f0c8a4", hair: "#2a1e18", belt: "#3a2a1e" } as Outfit, 4331, "ranger"),
  // a visitor at the memorial today: a maroon jacket (never the mascot's blue), grey trousers, his hat in both hands, bare
  // dark hair with the hairline above the brows (Clark review 2: brows on the hair band read as a cap)
  visitor: who({ jacket: "#7a3040", pants: "#4a4a52", boots: "#2a2a2e", hat: "hair", noParting: true, hairTop: 0.15, browY: 15, hair: "#3a2a20", buttons: "#7a3040", skin: "#e8bc96", shirt: "#e8eef4" } as Outfit, 4351, "visitor"),
  // the two men who found him (1915): a grey-tan coat and a dark hat; a green coat and a black hat (Clark review 2: neither in
  // Clark's brown coat and tan hat)
  finder1: who({ jacket: "#7a7466", pants: "#4a4440", boots: "#2a1e18", hat: "cowboy", cap: "#3a3028", hatLevel: true, browUnderBrim: true, buttons: "#7a7466", skin: "#e8bc96", hair: "#3a2a1e", moustache: "#3a2a1e" } as Outfit, 4361, "finder1"),
  finder2: who({ jacket: "#3e5a3a", pants: "#5a5048", boots: "#2a1e18", hat: "cowboy", cap: "#2a2624", hatLevel: true, browUnderBrim: true, buttons: "#8a4a30", skin: "#f0caa4", hair: "#6a4a2a" } as Outfit, 4362, "finder2"),
  man: who({ jacket: "#5a5a5a", pants: "#5a5a5a", boots: "#2a1e18", hat: "hair", hair: "#3a2a20" } as Outfit, 999, "man"),
};
for (const w of Object.values(OUT)) { w.o.noDrop = true; w.o.noseOut = true; if (w.o.hat === "cap" || w.o.hat === "visor") { w.o.browLow = true; w.o.browUnderBrim = true; } }

const SUc = 0.00216;
const tier = (d: number): [number, number, number] => d < 3.2 ? [1800, 3000, 3.0] : d < 6.5 ? [1080, 1800, 1.8] : d < 16 ? [480, 800, 0.8] : [240, 400, 0.4];

class CardPool {
  list: THREE.Mesh[] = [];
  constructor(root: THREE.Object3D, tex: THREE.Texture, n: number, w: number, h: number, layer: number) {
    const mat = new THREE.MeshLambertMaterial({ map: tex, transparent: false, alphaTest: 0.4, side: THREE.DoubleSide });
    for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.visible = false; m.layers.set(layer); m.renderOrder = 2; root.add(m); this.list.push(m); }
  }
  hide() { for (const m of this.list) m.visible = false; }
  put(k: number, p: V3, cam: THREE.Camera, spin: number, s: number, flat: boolean) { const m = this.list[k]; if (!m) return; m.visible = true; m.position.set(...p);
    if (flat) m.quaternion.setFromEuler(new THREE.Euler(-Math.PI / 2, 0, spin)); else { m.quaternion.copy(cam.quaternion); m.rotateZ(spin); } m.scale.setScalar(s); }
}
/** a straight rod (a rein) from a to b */
const rod = (m: THREE.Mesh, a: THREE.Vector3, b: THREE.Vector3) => { const d = b.clone().sub(a); m.position.copy(a).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.clone().normalize()); m.scale.set(1, d.length(), 1); m.visible = true; };

export class ClWorld {
  root = new THREE.Group();
  private pool = new Pool();
  private actors: Actor[] = []; private fxs: Fx[] = [];
  private hemi: THREE.HemisphereLight; private sun: THREE.DirectionalLight;
  private fog = new THREE.Fog("#2a2024", 80, 600); private bg = new THREE.Color();
  private desert: DesertSet; private room: RoomSet;
  private cards: Record<CardKind, CardPool>;
  private grips: THREE.Mesh[] = []; private roomSign: THREE.Mesh;
  private mounts: Horse[] = []; private hats: THREE.Group[] = [];
  private rig = new Buckboard(); private horse: Horse; private collar: THREE.Mesh; private reins: THREE.Mesh[] = []; private tieRope: THREE.Mesh; private knot: THREE.Mesh;
  private labels = ITEMS(); private echoes = labelEchoes(ITEMS(), words().map((w) => ({ w: w.w, f: Math.round(w.s * FPS) })), (f) => CAPTION_MUTE.some(([a, b]) => f >= a && f < b));
  private lastPeople: { back: boolean; name: string; p: V3; low: boolean; extra: boolean; s: number; mode?: string; seated: boolean; holds: boolean }[] = [];
  private fore: { bush: THREE.Mesh; rock: THREE.Mesh }[] = [];
  private ray = new THREE.Raycaster();
  private frustum = new THREE.Frustum(); private m4 = new THREE.Matrix4(); private sph = new THREE.Sphere(); private v = new THREE.Vector3();

  constructor(kit: Kit) {
    void kit; const R = this.root;
    this.hemi = new THREE.HemisphereLight("#ffe9d0", "#5c4a44", 0.6);
    this.sun = new THREE.DirectionalLight("#fff0d6", 2.4);
    this.sun.castShadow = true; this.sun.shadow.mapSize.set(4096, 4096);
    R.add(this.hemi, this.sun, this.sun.target);
    this.desert = buildDesert(); this.room = buildRoom();
    R.add(this.desert.group, this.room.group);
    R.add(this.rig.g);
    this.horse = new Horse(COATS.bay, 0, "cl0", "#5a3a26"); this.horse.rider(false, false); this.horse.g.visible = false; R.add(this.horse.g);
    // the search party's horses (stock saddles), and hats as props (one lying in the wagon's shade, one held by a visitor)
    for (const [k, c] of [["cl1", COATS.grey], ["cl2", COATS.chestnut]] as const) { const h = new Horse(c, 0, k, "#6a4a30"); h.western(); h.g.visible = false; R.add(h.g); this.mounts.push(h); }
    // a felt hat as a lathe: a brim curling up at its edge, a tall crown with a dent in its top and a dark band (Clark review 2:
    // a flat disc with a straight cylinder read as a jar or a bucket)
    for (let i = 0; i < 2; i++) { const g = new THREE.Group(), col = i ? "#6a4a30" : "#a88a5c", m = lam("clHat" + i, () => ({ color: col, side: THREE.DoubleSide })), band = lam("clHatBand", () => ({ color: "#3a2618" }));
      const prof = [[0.0, 0.004], [0.11, 0.004], [0.17, 0.008], [0.205, 0.02], [0.225, 0.045], [0.23, 0.05], [0.222, 0.05], [0.2, 0.028], [0.165, 0.018], [0.112, 0.016], [0.108, 0.13], [0.095, 0.15], [0.06, 0.15], [0.03, 0.132], [0.0, 0.136]].map(([r, y]) => new THREE.Vector2(r, y));
      const hm = new THREE.Mesh(new THREE.LatheGeometry(prof, 28), m); g.add(hm);
      const bd = new THREE.Mesh(new THREE.CylinderGeometry(0.114, 0.114, 0.03, 24, 1, true), band); bd.position.y = 0.035; g.add(bd);
      g.traverse((o) => { o.castShadow = true; o.receiveShadow = true; }); g.visible = false; R.add(g); this.hats.push(g); }
    // the harness collar round the horse's neck (shown when hitched), a halter-rope knot at the tailboard ring
    { const tack = lam("clTack", () => ({ color: "#3a2618" })), t = new THREE.TorusGeometry(0.27, 0.06, 8, 20);
      t.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), V(Math.sin(0.62), Math.cos(0.62), 0))); t.scale(1, 1, 0.85);
      this.collar = new THREE.Mesh(t, tack); this.collar.position.set(0.74, 0.22, 0); this.collar.castShadow = true; this.horse.body.add(this.collar); }
    { const rm = lam("clRein", () => ({ color: "#3a2618" })); for (let i = 0; i < 2; i++) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 1, 5), rm); m.visible = false; R.add(m); this.reins.push(m); } }
    this.tieRope = new THREE.Mesh(new THREE.BufferGeometry(), lam("clRope", () => ({ color: "#b89a6a" }))); this.tieRope.visible = false; this.tieRope.castShadow = true; R.add(this.tieRope);
    this.knot = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 8), lam("clRope", () => ({ color: "#b89a6a" }))); this.knot.visible = false; R.add(this.knot);
    { const gm2 = new THREE.MeshBasicMaterial({ color: "#120c16" }); for (let i = 0; i < 8; i++) { const m = new THREE.Mesh(new THREE.CircleGeometry(1, 20), gm2); m.visible = false; m.layers.set(NOINK); m.renderOrder = 3; R.add(m); this.grips.push(m); } }
    this.cards = { enlist: new CardPool(R, enlistTex(), 1, 0.3, 0.385, NOINK), discharge: new CardPool(R, dischargeTex(), 1, 0.3, 0.385, NOINK), chart: new CardPool(R, chartTex(), 1, 0.3, 0.385, NOINK), map: new CardPool(R, mapTex(), 1, 0.62, 0.484, NOINK) };
    // foreground dressing per shot (Clark fix 5: bare sand in the lower half): a creosote clump and a cluster of red rocks per slot,
    // the same shapes and materials as the set's own
    { const M4 = (x: number, y: number, z: number, ry: number, s: number, sy = s) => new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)), V(s, sy, s));
      const bm = lam("clBush", () => ({ color: "#7a8a58", vertexColors: true, flatShading: true })), sm = lam("clStone", () => ({ color: "#a86e50", vertexColors: true, flatShading: true }));
      for (let i = 0; i < 8; i++) { const b = new THREE.Mesh(mergeFacets([{ g: bushGeo(0.55, 7100 + i, 5), m: M4(0, -0.1, 0, i, 1, 1.5), tint: 0.9 + 0.05 * (i % 3) }]), bm);
        const r = new THREE.Mesh(mergeFacets([{ g: rockGeo(0.5, 7200 + i, 1, 0.6), m: M4(0, -0.12, 0, i, 1), tint: 0.85 }, { g: rockGeo(0.3, 7300 + i, 1, 0.65), m: M4(0.55, -0.08, 0.25, i * 2, 1), tint: 0.95 }, { g: rockGeo(0.22, 7400 + i, 1, 0.7), m: M4(-0.45, -0.06, 0.3, i * 3, 1), tint: 0.78 }]), sm);
        for (const m of [b, r]) { m.visible = false; m.layers.set(NOINK); m.castShadow = true; m.receiveShadow = true; R.add(m); }
        this.fore.push({ bush: b, rock: r }); } }
    this.roomSign = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshLambertMaterial({ color: "#ffffff" })); this.roomSign.rotation.y = Math.PI; this.roomSign.layers.set(NOINK); this.roomSign.visible = false; R.add(this.roomSign);
  }

  private actor(i: number) { while (this.actors.length <= i) this.actors.push(new Actor(this.root)); return this.actors[i]; }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }

  /** the rig's horse: hitched in the shafts (walking or standing), or untied from them and tied by a rope to the tailboard */
  private poseRig(st: St3) {
    const r = st.rig; this.rig.g.visible = !!r; this.horse.g.visible = !!r; this.reins.forEach((m) => (m.visible = false)); this.tieRope.visible = this.knot.visible = false;
    if (!r) return;
    this.rig.g.position.set(...r.p); this.rig.g.rotation.set(0, r.yaw, 0); this.rig.g.updateMatrixWorld(true);
    const fx = Math.cos(r.yaw), fz = -Math.sin(r.yaw), H = this.horse;
    this.collar.visible = !r.tied; this.rig.hitch(!r.tied);
    if (!r.tied) { const x = r.p[0] + fx * this.rig.horseX, z = r.p[2] + fz * this.rig.horseX;
      H.g.position.set(x, groundY(x - SET.desert[0], z - SET.desert[2]) + SET.desert[1], z); H.g.rotation.set(0, r.yaw, 0); H.pose({ gait: r.moving ? "walk" : "stand", phase: r.phase, head: r.moving ? 0 : 0.1 }); }
    // tied: the horse stands broadside just behind the tailboard, its head at the ring where the rope is tied, its body running
    // away from the road (Clark review 2: tied out behind, the rig was too long for any frame to hold whole with its horse)
    else { const lx = -1.73, lz = -1.3, x = r.p[0] + fx * lx - fz * lz, z = r.p[2] + fz * lx + fx * lz;
      H.g.position.set(x, groundY(x - SET.desert[0], z - SET.desert[2]) + SET.desert[1], z); H.g.rotation.set(0, r.yaw - Math.PI / 2, 0); H.pose({ gait: "stand", phase: 0, head: -0.15 }); }
    H.g.updateMatrixWorld(true);
    const bit = H.bit.getWorldPosition(new THREE.Vector3());
    // the reins: from the bit back to the driver's two hands
    if (r.reins) r.reins.forEach((h, i) => { const side = i ? 1 : -1, b = bit.clone().add(V(-fz * side * 0.08, 0, fx * side * 0.08)); rod(this.reins[i], b, V(...h)); });
    // the tie rope: from the halter (the bit) to the tailboard's ring, sagging, a knot at the ring
    if (r.tied) { const ring = this.rig.tie.clone().applyMatrix4(this.rig.g.matrixWorld), mid = bit.clone().lerp(ring, 0.5); mid.y -= 0.16;
      const curve = new THREE.QuadraticBezierCurve3(bit, mid, ring); this.tieRope.geometry.dispose(); this.tieRope.geometry = new THREE.TubeGeometry(curve, 20, 0.024, 6, false); this.tieRope.visible = true;
      this.knot.position.copy(ring); this.knot.visible = true; }
  }

  /** pose the world for shot `id` (spec st) at frame f */
  update(_id: number, st: St3, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const light: Light = st.light, L = LP[light], set = SETOF[light];
    const c = st.cam;
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll);
    cam.fov = c.fov; cam.near = set === "room" || st.closeup ? 0.02 : 0.08; cam.far = 4000; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const focus = V(...(st.focus ?? c.look)), dist = cam.position.distanceTo(focus);
    cam.layers.enable(NOINK);
    // ---- lights ----
    const sunDir = this.v.set(...SUNOF[light]).normalize().clone();
    this.hemi.color.set(L.sky); this.hemi.groundColor.set(L.ground); this.hemi.intensity = L.hemiI;
    this.sun.color.set(L.sunCol); this.sun.intensity = L.sunI; this.sun.castShadow = L.sunI > 0;
    const Rr = THREE.MathUtils.clamp(dist * 1.15 + 6, 10, st.shadowR ?? 70);
    this.sun.position.copy(focus).addScaledVector(sunDir, 300); this.sun.target.position.copy(focus);
    const sc = this.sun.shadow.camera;
    sc.left = -Rr; sc.right = Rr; sc.top = Rr; sc.bottom = -Rr; sc.near = 1; sc.far = 700; sc.updateProjectionMatrix();
    this.sun.shadow.bias = L.bias; this.sun.shadow.normalBias = L.normalBias * (Rr / 12);
    TONE.uLitCol.value.set(...L.lit); TONE.uShadeCol.value.set(...L.shade); TONE.uShadeLift.value.set(...L.lift);
    TONE.uLambert.value = L.lambert; TONE.uSideK.value = L.sideK; TONE.uTerm.value = L.term; TONE.uBounce.value.set(...LK.bounce); TONE.uSat.value = LK.sat;
    CHAR.uCharTint.value.set(...L.charTint); CHAR.uCharShade.value = L.charShade; CHAR.uGrad.value = L.charGrad;
    CHAR.uBodyGrad.value = L.bodyGrad; CHAR.uSideTint.value.set(...L.sideTint); CHAR.uLamp.value.x = LAMPLIT.has(light) ? 1 : 0;
    untone(L.fog, this.fog.color); this.fog.near = L.fogNear; this.fog.far = L.fogFar; scene.fog = this.fog; scene.background = this.bg.set(BG[light]);

    // ---------------- the sets ----------------
    this.desert.group.visible = set === "desert"; this.room.group.visible = set === "room";
    if (set === "desert") { const Dd = this.desert;
      for (const k of ["day", "late", "today"] as const) Dd.skies[k].visible = (light === "dusk" ? "late" : light) === k;
      Dd.today.visible = light === "today"; ROADU.uPaved.value = light === "today" ? 1 : 0; }
    if (set === "room") { const Rm = this.room, kind = ROOMOF[light]!;
      for (const [k, g] of Object.entries(Rm.dress)) g.visible = k === kind;
      Rm.bedBlanket.visible = kind === "ward" && !!st.inBed;
      Rm.win.intensity = 7; Rm.lamp.intensity = 4; }
    { const rs = st.roomSign; this.roomSign.visible = !!rs && set === "room"; if (rs) { const m = this.roomSign.material as THREE.MeshLambertMaterial; const tx = signTex(rs.text, rs.sub ?? "", rs.bg ?? "#2a3a2e", rs.fg ?? "#f2e6c4", 1536, rs.sub ? 420 : 320);
        if (m.map !== tx) { m.map = tx; m.needsUpdate = true; } this.roomSign.position.set(...rs.p); this.roomSign.scale.set(rs.w, rs.w * (rs.sub ? 420 : 320) / 1536, 1); } }
    // ---------------- props ----------------
    for (const p of Object.values(this.cards)) p.hide();
    const cn: Record<string, number> = {};
    for (const cd of st.cards ?? []) { const k = cn[cd.kind] ?? 0; cn[cd.kind] = k + 1; this.cards[cd.kind].put(k, cd.p, cam, cd.spin, cd.s, !!cd.flat); }
    this.grips.forEach((m, i) => { const q = st.grips?.[i]; m.visible = !!q; if (!q) return; m.position.set(...q); m.quaternion.copy(cam.quaternion); m.translateZ(0.012); m.scale.setScalar(0.026); });
    this.poseRig(st);
    this.fore.forEach((sl, i) => { const q = st.fore?.[i]; sl.bush.visible = !!q && q.kind === "bush"; sl.rock.visible = !!q && q.kind === "rock"; if (!q) return;
      const m = q.kind === "bush" ? sl.bush : sl.rock; m.position.set(q.x, floorY(q.x - SET.desert[0], q.z - SET.desert[2]) + SET.desert[1], q.z); m.scale.setScalar(q.s); });
    // ---- hats (props) ----
    this.hats.forEach((g, i) => { const h = st.hats?.[i]; g.visible = !!h; if (!h) return; g.position.set(...h.p); g.rotation.set(h.tilt ?? 0, h.yaw ?? 0, h.roll ?? 0, "YXZ"); });
    // ---- the search party: horses standing or walking, each with its rider as a side-view card on the stock saddle ----
    const riders: Person3[] = [];
    { const rightV = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0);
      this.mounts.forEach((h, i) => { const q = st.mounts?.[i]; h.g.visible = !!q; if (!q) return;
        h.g.position.set(...q.p); h.g.rotation.set(0, q.yaw, 0); h.rider(!!q.who, true); h.pose({ gait: q.walk ? "walk" : "stand", phase: q.phase ?? 0, head: q.head ?? 0 }); h.g.updateMatrixWorld(true);
        if (!q.who) return;
        const fwd = V(Math.cos(q.yaw), 0, -Math.sin(q.yaw)), lz = V(Math.sin(q.yaw), 0, Math.cos(q.yaw)), toCam = cam.position.clone().sub(h.g.position).setY(0).normalize();
        const side = Math.sign(lz.dot(toCam)) || 1, screenR = fwd.dot(rightV) >= 0;
        const seat = h.saddle.getWorldPosition(new THREE.Vector3()), ow = OUT[q.who] ?? OUT.man, up = rideUp(ow.o, "upright") * SUc;
        const base = seat.clone().addScaledVector(lz, side * 0.4).addScaledVector(fwd, RIDE_DX * SUc); base.y -= up;
        riders.push({ who: q.who, p: [base.x, base.y, base.z], expr: q.expr ?? "firm", ride: { mirror: !screenR } }); }); }
    // ---- cast ----
    this.frustum.setFromProjectionMatrix(this.m4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    const right = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0);
    const lightA = Math.round(Math.atan2(-sunDir.y, sunDir.dot(right)) / (Math.PI / 4)) * (Math.PI / 4);
    const people = [...(st.people ?? []), ...riders].map((q0) => { const w = OUT[q0.who] ?? OUT.man; return { q: q0, w }; });
    this.lastPeople = people.filter(({ q }) => !q.lie && !q.flat).map(({ q }) => ({ back: backTo(q, cam), name: q.who, p: (q.side?.sit ? [q.p[0], q.p[1] - sideSitUp((OUT[q.who] ?? OUT.man).o) * SUc, q.p[2]] : q.mode === "sit" ? [q.p[0], q.p[1] - 0.52, q.p[2]] : q.mode === "kneel" || q.mode === "kneel2" || q.side?.kneel ? [q.p[0], q.p[1] - (q.mode === "kneel2" ? 0.48 : 0.4), q.p[2]] : q.p) as V3, low: !!q.low || !!q.ride, extra: !!q.extra || !!q.side || !!q.ride, s: q.s ?? 1, mode: q.mode, seated: !!q.seated, holds: !!q.hw?.length || !!q.side?.carry }));
    let ai = 0;
    for (const { q, w } of people) {
      if (!this.frustum.intersectsSphere(this.sph.set(this.v.set(q.p[0], q.p[1] + 1.1, q.p[2]), 3.5))) continue;
      const d = cam.position.distanceTo(this.v.set(q.p[0], q.p[1] + 1.2, q.p[2]));
      const [cw, ch, kk] = tier(d), act = this.actor(ai++), bl = 0, ks = q.s ?? 1;
      const o3 = V(...q.p), nx = cam.position.x - q.p[0], nz2 = cam.position.z - q.p[2], nl2 = Math.hypot(nx, nz2) || 1, n3 = V(nx / nl2, 0, nz2 / nl2), crs = V(n3.z, 0, -n3.x);
      const onCard = (wp: THREE.Vector3): [number, number] => { const dir = wp.clone().sub(cam.position), tt = o3.clone().sub(cam.position).dot(n3) / dir.dot(n3), pc = cam.position.clone().addScaledVector(dir, tt); return [pc.clone().sub(o3).dot(crs) / ks, (pc.y - q.p[1]) / ks]; };
      const back = backTo(q, cam);
      const mirror = q.flat ? false : q.lie ? q.lie === 1 : q.ride ? q.ride.mirror : !!q.side && (q.side.mirror !== (right.x < 0));
      const lt = mirror ? Math.PI - lightA : lightA;
      if (q.flat) {
        // lying flat on his back in bed, face up (Clark fix 5: the ward): the front card laid on the mattress, his bandaged left
        // hand at a fixed place on his chest
        const fh = q.flat, hands = { l: [300 + fh[0] / SUc, 975 - fh[1] / SUc] as [number, number] };
        const kkey = `FL|${w.key}|${q.expr}|${q.eyes ?? 0}|${lt.toFixed(2)}|${fh.join(",")}`;
        act.r = this.pool.req(kkey, cw, ch, kk, (p: Pen) => bodyFront(p, w.o, { mode: "stand", expr: q.expr, look: 0, headTilt: 0, facing: 0, blink: q.eyes ?? 0, hands, light: lt, seed: w.seed, back: false, tilt: 0, bandage: "l" }));
      } else if (q.lie) {
        // lying on his back, seen from the side: the profile card laid down (face to the sky), eyes open (Clark fix 5: resting
        // in the shade, alive; never shown dead)
        // a hand (hw[0]) reaches to a world point: its offset on the card's plane is turned back by the card's own roll
        const hw0 = q.hw?.[0], c0 = hw0 ? onCard(V(...hw0)) : null, cr = c0 ? (q.lie === -1 ? [c0[1], -c0[0]] : [-c0[1], c0[0]]) : null;
        const carry = cr ? [300 + (mirror ? -cr[0] : cr[0]) / SUc, 975 - cr[1] / SUc] as [number, number] : undefined;
        const kkey = `L|${w.key}|${q.expr}|${q.eyes ?? 0}|${lt.toFixed(2)}|${carry ? carry.map((x) => Math.round(x / 12)).join(",") : ""}`;
        act.r = this.pool.req(kkey, cw, ch, kk, (p: Pen) => bodySide(p, w.o, { mode: "stand", expr: q.expr, blink: q.eyes ?? 0, light: lt, seed: w.seed, carry }));
      } else if (q.ride) {
        const kkey = `RU|${w.key}|${q.expr}|${lt.toFixed(2)}`;
        act.r = this.pool.req(kkey, cw, ch, kk, (p: Pen) => bodySide(p, w.o, { mode: "ride", seat: "upright", pose: 0, expr: q.expr, blink: 0, light: lt, seed: w.seed }));
      } else if (q.side) {
        const ph = Math.round(q.side.phase * 16) / 16, cw3 = q.side.carry, cy = cw3 ? onCard(V(...cw3)) : null, carry = cy ? [300 + (mirror ? -cy[0] : cy[0]) / SUc, 975 - cy[1] / SUc] as [number, number] : undefined;
        const c23 = q.side.carry2, cy2 = c23 ? onCard(V(...c23)) : null, carry2 = cy2 ? [300 + (mirror ? -cy2[0] : cy2[0]) / SUc, 975 - cy2[1] / SUc] as [number, number] : undefined;
        const pt3 = q.side.point, py = pt3 ? onCard(V(...pt3)) : null, point = py ? [300 + (mirror ? -py[0] : py[0]) / SUc, 975 - py[1] / SUc] as [number, number] : undefined;
        const mode = q.side.sit ? "sit" : q.side.kneel ? "kneel" : q.side.stand ? "stand" : "march";
        const kkey = `S|${w.key}|${q.expr}|${ph}|${bl}|${lt.toFixed(2)}|${carry ? carry.map((x) => Math.round(x / 12)).join(",") : ""}|${point ? point.map((x) => Math.round(x / 12)).join(",") : ""}|${carry2 ? carry2.map((x) => Math.round(x / 12)).join(",") : ""}|${q.side.stride ?? 0.8}|${mode}`;
        act.r = this.pool.req(kkey, cw, ch, kk, (p: Pen) => bodySide(p, w.o, { mode, phase: ph, expr: q.expr, blink: bl, stride: q.side!.stride ?? 0.8, stomp: 0.4, light: lt, seed: w.seed, carry, carry2, point }));
      } else {
        let hr: [number, number] | undefined, hl: [number, number] | undefined;
        const give = (hc: [number, number]) => { if ((hc[0] >= 0 && !hr) || hl) hr = hc; else hl = hc; };
        for (const hwp of q.hw ?? []) give(onCard(V(...hwp)));
        const hk = hr || hl ? [hr, hl].flat().map((x) => (x ?? 9).toFixed(2)).join(",") : "";
        const eb = q.eyes ?? bl, kkey = `F|${w.key}|${q.expr}|${q.look ?? 0}|${(q.headTilt ?? 0).toFixed(2)}|${q.facing ?? 0}|${eb}|${q.wave ?? "-"}|${hk}|${q.march === undefined ? "" : Math.round(q.march * 12)}|${lt.toFixed(2)}|${q.mode ?? ""}|${back ? "B" : ""}|${(q.lean ?? 0).toFixed(1)}|${q.sling ?? ""}|${q.bandage ?? ""}`;
        const hands = hr || hl ? { r: hr ? [300 + hr[0] / SUc, 975 - hr[1] / SUc] as [number, number] : undefined, l: hl ? [300 + hl[0] / SUc, 975 - hl[1] / SUc] as [number, number] : undefined } : undefined;
        act.r = this.pool.req(kkey, cw, ch, kk, (p: Pen) => bodyFront(p, w.o, { mode: q.mode ?? (q.march === undefined ? "stand" : "march"), phase: q.march === undefined ? undefined : Math.round(q.march * 12) / 12, expr: q.expr, look: q.look ?? 0, headTilt: q.headTilt ?? 0, facing: q.facing ?? 0, blink: eb, wave: hands ? undefined : q.wave, hands, light: lt, seed: w.seed, back, tilt: q.lean ?? 0, armSling: q.sling, bandage: q.bandage }));
      }
      act.mesh.visible = true;
      act.mesh.position.set(...q.p);
      if (q.side?.sit) act.mesh.position.y -= sideSitUp(w.o) * SUc * ks;
      act.mesh.rotation.order = "YXZ";
      if (q.flat) act.mesh.rotation.set(-Math.PI / 2, -Math.PI / 2, 0);
      else act.mesh.rotation.set(0, Math.atan2(cam.position.x - q.p[0], cam.position.z - q.p[2]), q.lie ? -q.lie * Math.PI / 2 : q.tilt ?? 0);
      act.mesh.scale.set((mirror ? -1 : 1) * ks, ks, 1);
      act.mesh.castShadow = false; act.mesh.receiveShadow = false;
      // no card shadows (Crater review 1-3, Lake Mead review 2: seen edge-on they draw ruled lines or ghost figures)
      act.caster.visible = false;
    }
    for (let i = ai; i < this.actors.length; i++) this.actors[i].mesh.visible = this.actors[i].caster.visible = false;
    // ---- contact shadows ----
    const cc = set === "room" ? "#2a2420" : "#6a4430";
    let fi = 0;
    for (const { q } of people) {
      if (q.low || q.air || q.seated || q.side?.sit || q.ride || q.lie || q.flat) continue;
      const pos: V3 = [q.p[0], q.p[1] + 0.03, q.p[2]];
      if (!this.frustum.intersectsSphere(this.sph.set(this.v.set(...pos), 0.6))) continue;
      const e2 = this.fx(fi++);
      e2.r = this.pool.req(`blob|contact|${cc}`, 128, 128, 1, (p) => fxContact(p, cc));
      e2.use(false); e2.mesh.visible = true; e2.mesh.position.set(...pos); e2.mesh.rotation.set(-Math.PI / 2, 0, 0); e2.mesh.scale.set(0.55, 0.42, 1);
    }
    for (let i = fi; i < this.fxs.length; i++) this.fxs[i].mesh.visible = false;
    this.pool.flush();
    for (const a2 of this.actors) if (a2.mesh.visible) a2.bind();
    for (const e3 of this.fxs) if (e3.mesh.visible) e3.bind();
    return focus;
  }
  /** framing checks for this frame (call right after update). Pure measurement, no drawing. */
  qa(st: St3, cam: THREE.PerspectiveCamera, f = -1): string[] {
    const out: string[] = [], right = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0), p = new THREE.Vector3();
    const box = (c: V3, x0: number, x1: number, y0: number, y1: number) => {
      let a = 9, b = -9, cc = 9, d = -9;
      for (const [dx, dy] of [[x0, y0], [x1, y0], [x0, y1], [x1, y1]]) {
        p.set(c[0], c[1] + dy, c[2]).addScaledVector(right, dx);
        if (p.clone().sub(cam.position).dot(cam.getWorldDirection(this.v)) < 0.15) return { frac: -1, h: 9, vcut: true, inX: true };
        p.project(cam); a = Math.min(a, p.x); b = Math.max(b, p.x); cc = Math.min(cc, p.y); d = Math.max(d, p.y);
      }
      const ix = Math.max(0, Math.min(b, 1) - Math.max(a, -1)), iy = Math.max(0, Math.min(d, 1) - Math.max(cc, -1));
      return { frac: (ix * iy) / Math.max(1e-6, (b - a) * (d - cc)), h: d - cc, vcut: cc < -1 || d > 1, inX: b > -1 && a < 1 };
    };
    for (const q of this.lastPeople) {
      const k = q.s, head = box(q.p, -0.27 * k, 0.27 * k, 1.16 * k, 1.84 * k), body = box(q.p, -0.3 * k, 0.3 * k, (q.low ? 1.0 : 0.05) * k, 1.16 * k);
      if (head.frac < 0 && body.frac !== 0) out.push(`${q.name}: too close to the camera`);
      else if (head.frac > 0.02 && head.frac < 0.97) out.push(`${q.name}: head cut off by the frame edge (${Math.round(head.frac * 100)}% in shot)`);
      else if (head.frac <= 0.02 && body.frac > 0.12) out.push(`${q.name}: body in shot without the head`);
      if (head.frac > 0.02 && head.h > 1.6 && !st.closeup) out.push(`${q.name}: face fills the screen`);
      if (!q.extra && head.frac >= 0 && head.frac <= 0.02 && body.frac <= 0.12) out.push(`${q.name}: not in shot at all`);
      if (!st.closeup && !q.low && body.frac > 0.02 && body.frac < 0.9) out.push(`${q.name}: body cut by the frame edge (${Math.round(body.frac * 100)}% in shot)`);
      if (q.back && !q.extra && head.frac > 0.02) out.push(`${q.name}: seen from behind`);
    }
    { const rect = (c: V3, x0: number, x1: number, y0: number, y1: number): Rect | null => { let a = 9, b = -9, cc = 9, d = -9;
        for (const [dx, dy] of [[x0, y0], [x1, y0], [x0, y1], [x1, y1]]) { p.set(c[0], c[1] + dy, c[2]).addScaledVector(right, dx); if (p.clone().sub(cam.position).dot(cam.getWorldDirection(this.v)) < 0.15) return null; p.project(cam); a = Math.min(a, p.x); b = Math.max(b, p.x); cc = Math.min(cc, p.y); d = Math.max(d, p.y); }
        return [a, cc, b, d]; };
      const ppl: QaPerson[] = this.lastPeople.map((q) => ({ name: q.name, head: rect(q.p, -0.25 * q.s, 0.25 * q.s, 1.2 * q.s, 1.68 * q.s), body: rect(q.p, -0.17 * q.s, 0.17 * q.s, 0.72 * q.s, 1.12 * q.s), extra: q.extra, holds: q.holds, mode: q.mode, seated: q.seated }));
      out.push(...screenChecks({ f, people: ppl, labels: f >= 0 ? this.labels : [], echoes: this.echoes, strictRight: true }));
      for (const q of ppl) if (!q.extra && q.head && q.head[2] > -1 && q.head[0] < 1 && q.head[1] < 1 - 2 * 0.61 && q.head[3] > -1) out.push(`${q.name}: head in the caption band (below 61 %)`);
    }
    const set = SETOF[st.light], ground = (x: number, z: number) => set === "desert" ? groundY(x - SET.desert[0], z - SET.desert[2]) : -1e9;
    if (set !== "room") for (const q of st.people ?? []) { if (q.air || q.onBoard || q.lie || q.flat) continue; const g = ground(q.p[0], q.p[2]); if (Math.abs(q.p[1] - g) > 0.12) out.push(`${q.who}: ${(q.p[1] - g).toFixed(2)} m off the ground`); }
    { const c = cam.position, g = ground(c.x, c.z); if (c.y < g + 0.08) out.push(`camera: under the ground (${(g - c.y).toFixed(1)} m)`); }
    // whole or fully out (Crater review 3's buildings check, ported; Clark review 2: flags, charts, the horse, the wagon, the
    // marker and the memorial were cut by the frame edge), and nothing in the Like / Share column (right of 84 %, 46-84 % down)
    this.root.updateMatrixWorld(true);
    { const boxes: [string, THREE.Box3 | THREE.Vector3[]][] = [], bx = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number) => new THREE.Box3(V(x0, y0, z0), V(x1, y1, z1));
      // (Clark fix 5) boxes of the visible meshes only: setFromObject also counted hidden parts and flagged whole rigs as cut
      // measured in the object's own frame (a horse standing at an angle has a world box far wider than itself); its 8
      // corners are checked
      const vbox = (g: THREE.Object3D): THREE.Vector3[] => { const b = new THREE.Box3(), t = new THREE.Box3(), inv = g.matrixWorld.clone().invert();
        g.traverseVisible((o) => { const m = o as THREE.Mesh; if (m.isMesh && m.geometry) { if (!m.geometry.boundingBox) m.geometry.computeBoundingBox(); t.copy(m.geometry.boundingBox!).applyMatrix4(inv.clone().multiply(m.matrixWorld)); b.union(t); } });
        const out: THREE.Vector3[] = []; for (const x of [b.min.x, b.max.x]) for (const y of [b.min.y, b.max.y]) for (const z of [b.min.z, b.max.z]) out.push(V(x, y, z).applyMatrix4(g.matrixWorld)); return out; };
      if (st.rig && this.rig.g.visible && !st.rigCrop) { boxes.push(["the wagon", vbox(this.rig.g)]); boxes.push(["the horse", vbox(this.horse.g)]); }
      this.mounts.forEach((h, i) => { if (h.g.visible) boxes.push([`rider's horse ${i + 1}`, vbox(h.g)]); });
      if (set === "room") { const ox = SET.room[0], z1 = ROOM.z1, kind = ROOMOF[st.light]!;
        if (kind === "ward") { boxes.push(["the fever chart", bx(ox + CHART.x - CHART.w / 2, CHART.y - CHART.h / 2, z1 - 0.05, ox + CHART.x + CHART.w / 2, CHART.y + CHART.h / 2, z1)]);
          const [cx, cz] = COTS[0]; if (!st.cotCrop) boxes.push(["the cot", bx(ox + cx - COT.l / 2, 0, cz - COT.w / 2, ox + cx + COT.l / 2, COT.y + 0.5, cz + COT.w / 2)]); }
        if (kind === "farm") { void SAMPLER;
          boxes.push(["the cradle", bx(ox + CRADLE.x - 0.5, 0, CRADLE.z - 0.3, ox + CRADLE.x + 0.5, 0.65, CRADLE.z + 0.3)]); }
        const fl = FLAGS[kind]; if (fl) boxes.push(["the flag", bx(ox + fl.x - 0.87, fl.top - 0.84, z1 - 0.1, ox + fl.x + 0.87, fl.top + 0.02, z1)]);
        const wx = WINDOWS[kind]; if (wx !== undefined) { const [ww, wh, wy] = WINSZ[kind]; boxes.push(["the window", bx(ox + wx - ww / 2 - 0.08, wy - wh / 2 - 0.08, z1 - 0.1, ox + wx + ww / 2 + 0.08, wy + wh / 2, z1)]); }
        const rs = st.roomSign; if (rs) { const h = rs.w * (rs.sub ? 420 : 320) / 1536; boxes.push(["the room sign", bx(rs.p[0] - rs.w / 2, rs.p[1] - h / 2, rs.p[2] - 0.02, rs.p[0] + rs.w / 2, rs.p[1] + h / 2, rs.p[2] + 0.02)]); } }
      if (st.light === "today") { const g = (x: number, z: number) => groundY(x, z);
        boxes.push(["the memorial", bx(MEM.x - 0.45, g(MEM.x, MEM.z) - 0.2, MEM.z - 0.45, MEM.x + 0.45, g(MEM.x, MEM.z) + 1.85, MEM.z + 0.45)]);
        boxes.push(["the marker", bx(MARK.x - MARK.w / 2 - 0.05, g(MARK.x, MARK.z) - 0.1, MARK.z - 0.2, MARK.x + MARK.w / 2 + 0.05, g(MARK.x, MARK.z) + MARK.y + MARK.h / 2 + 0.06, MARK.z + 0.12)]);
        boxes.push(["the park sign", bx(PSIGN.x - PSIGN.w / 2 - 0.4, g(PSIGN.x, PSIGN.z) - 0.3, PSIGN.z - 0.25, PSIGN.x + PSIGN.w / 2 + 0.4, g(PSIGN.x, PSIGN.z) + PSIGN.y + PSIGN.h / 2 + 0.15, PSIGN.z + 0.45)]); }
      for (const q of this.lastPeople) { const k = q.s; boxes.push([`${q.name}'s body`, bx(q.p[0] - 0.22 * k, q.p[1] + 0.05 * k, q.p[2] - 0.22 * k, q.p[0] + 0.22 * k, q.p[1] + 1.8 * k, q.p[2] + 0.22 * k)]); }
      const fwd = cam.getWorldDirection(new THREE.Vector3());
      for (const [name, b] of boxes) { let x0 = 9, x1 = -9, y0 = 9, y1 = -9, behind = 0, front = 0;
        const cs = Array.isArray(b) ? b : [b.min.x, b.max.x].flatMap((x) => [b.min.y, b.max.y].flatMap((y) => [b.min.z, b.max.z].map((z) => V(x, y, z))));
        for (const c of cs) { p.copy(c);
          if (p.clone().sub(cam.position).dot(fwd) < 0.1) { behind++; continue; } front++; p.project(cam); x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); y0 = Math.min(y0, p.y); y1 = Math.max(y1, p.y); }
        if (!front || x1 < -1 || x0 > 1 || y1 < -1 || y0 > 1) continue;
        const person = name.endsWith("'s body");
        if (!person && x0 < -1 && x1 > 1) continue; // a backdrop running past both side edges
        if (!person && (behind || x0 < -0.995 || x1 > 0.995 || y0 < -0.995 || y1 > 0.995)) out.push(`${name}: cut by the frame edge (whole in frame or fully out)`);
        if (x1 > 0.68 && y1 > -0.68 && y0 < 0.08) out.push(`${name}: in the Like / Share column (right of 84 %, 46-84 % down)`); } }
    for (const [name, at, r] of st.subjects ?? []) {
      const v3 = V(...at);
      p.copy(v3).project(cam);
      if (p.z > 1 || Math.abs(p.x) > 0.92 || Math.abs(p.y) > 0.9) { out.push(`${name}: not in shot`); continue; }
      if (p.y < -0.22 && Math.abs(p.x) < 0.75) out.push(`${name}: under the captions (below 61 %)`);
      if (p.y > 1 - 2 * 0.2) out.push(`${name}: under the top label band (above 20 %)`);
      const dir = v3.clone().sub(cam.position), dist = dir.length();
      this.ray.set(cam.position, dir.normalize()); this.ray.far = dist; this.ray.camera = cam; this.ray.layers.set(0); this.ray.layers.enable(NOINK);
      const hit = this.ray.intersectObject(this.root, true).find((h) => {
        const m = h.object as THREE.Mesh, mat = m.material as THREE.Material;
        if (!m.isMesh) return false;
        let o: THREE.Object3D | null = m; while (o) { if (!o.visible) return false; o = o.parent; }
        return !(Array.isArray(mat) ? false : mat.transparent || (mat as THREE.Material & { alphaTest?: number }).alphaTest > 0 || mat.colorWrite === false);
      });
      if (hit && hit.distance < dist - r) out.push(`${name}: hidden behind something ${(dist - hit.distance).toFixed(2)} m in front of it at ${hit.point.x.toFixed(1)}, ${hit.point.y.toFixed(1)}, ${hit.point.z.toFixed(1)}`);
    }
    return out;
  }
}
