// The ghost blimp world: five sets (bsets.ts), only the one in shot is switched on, and the blimp L-8 (bmodel.ts).
// Look: character look B (bridge/toon.ts) and the background rules: sets carry no ink line, every light has a source,
// characters cast real shadows (a shadow twin turned to the light). The blimp keeps its ink outline.
import * as THREE from "three";
import { V, Kit } from "../bridge/build";
import { Pen, bodyFront, bodySide, fxContact, Outfit } from "../bridge/toon";
import { LIGHTS, LOOK, LightPreset, WorldLook } from "../bridge/lights";
import { TONE, CHAR, untone } from "../bridge/shade";
import { NOINK } from "../bridge/ink";
import { Pool, Actor, Fx } from "../bridge/cast";
import { RopeLine } from "../bridge/rope";
import { screenChecks, labelEchoes, QaPerson, Rect } from "../bridge/checks";
import { V3, FPS, SET, SetKey, SUN_DAY, coastY, islandY, streetY, HOUSE_Z, HALL, MU_MODEL } from "./place";
import { buildSets, Sets } from "./bsets";
import { Blimp } from "./bmodel";
import type { St3, Person3 } from "./story";
import { ITEMS, CAPTION_MUTE } from "./story";
import { words } from "./timeline";
type Light = St3["light"];
/** is this person seen from behind? Their `heading` (the way they face, a yaw: 0 = +z) points away from the camera */
export const backTo = (q: Person3, cam: THREE.Camera) => { if (q.heading === undefined || q.side) return false;
  const dx = q.p[0] - cam.position.x, dz = q.p[2] - cam.position.z, d = Math.hypot(dx, dz) || 1; return (dx * Math.sin(q.heading) + dz * Math.cos(q.heading)) / d > 0.2; };

const D = LIGHTS.day;
const LP: Record<Light, LightPreset> = {
  // Treasure Island at dawn: low warm light from the east, pink haze over the bay
  dawn: { ...D, fogNear: 300, fogFar: 3400, lit: [1.3, 1.06, 0.9], shade: [0.46, 0.42, 0.5], lift: [0.07, 0.06, 0.08], charTint: [1.05, 0.96, 0.9], sideTint: [0.9, 0.88, 0.94], hemiI: 0.66, sunI: 1.9, sunCol: "#ffd2a8", sky: "#a8a0c0", ground: "#7a6a60", fog: "#e8cdb8" },
  // the sea and the coast by day: clear sun, a pale marine haze on the horizon
  day: { ...D, fogNear: 400, fogFar: 4200, lit: [1.38, 1.32, 1.2], shade: [0.46, 0.46, 0.52], lift: [0.06, 0.065, 0.08], charTint: [1.02, 0.98, 0.94], sideTint: [0.9, 0.9, 0.95], hemiI: 0.72, sunI: 2.2, sunCol: "#fff2dc", sky: "#a8c8e8", ground: "#9a8a6a", fog: "#dfe6ea" },
  // the same coast in the late afternoon (the search, the end card)
  late: { ...D, fogNear: 380, fogFar: 4000, lit: [1.3, 1.08, 0.88], shade: [0.46, 0.41, 0.46], lift: [0.065, 0.055, 0.065], charTint: [1.05, 0.95, 0.88], sideTint: [0.9, 0.87, 0.92], hemiI: 0.64, sunI: 1.9, sunCol: "#ffcc94", sky: "#9a96b4", ground: "#7a6450", fog: "#e6cbb0" },
  // Daly City late in the morning: soft, a little hazy
  street: { ...D, fogNear: 260, fogFar: 2600, lit: [1.34, 1.3, 1.22], shade: [0.5, 0.5, 0.55], lift: [0.07, 0.07, 0.085], charTint: [1.02, 0.99, 0.96], sideTint: [0.92, 0.92, 0.96], hemiI: 0.8, sunI: 1.9, sunCol: "#fff4e4", sky: "#b4c8de", ground: "#8a8270", fog: "#e2e6e8" },
  // inside: the room's ceiling lamp and the window's daylight
  room: { ...D, fogNear: 60, fogFar: 400, lit: [1.3, 1.24, 1.12], shade: [0.55, 0.52, 0.52], lift: [0.09, 0.085, 0.085], charTint: [1.04, 0.98, 0.92], sideTint: [0.94, 0.92, 0.94], hemiI: 0.9, sunI: 0.9, sunCol: "#fff0dc", sky: "#d8d4cc", ground: "#7a6a5a", fog: "#cfc8bc" },
  museum: { ...D, fogNear: 80, fogFar: 400, lit: [1.3, 1.28, 1.24], shade: [0.56, 0.56, 0.58], lift: [0.09, 0.09, 0.1], charTint: [1.02, 1.0, 0.97], sideTint: [0.94, 0.94, 0.96], hemiI: 1.0, sunI: 0.8, sunCol: "#fff8ee", sky: "#e4e4e2", ground: "#8a8a88", fog: "#d8d8d6" },
};
const LK: WorldLook = LOOK.day;
const BG: Record<Light, string> = { dawn: "#e8cdb8", day: "#dfe6ea", late: "#e6cbb0", street: "#e2e6e8", room: "#cfc8bc", museum: "#d8d8d6" };
const SUN: Record<Light, V3> = { dawn: [0.9, 0.32, 0.3], day: SUN_DAY, late: [-0.6, 0.32, 0.72], street: [0.45, 0.75, 0.5], room: [0.3, 0.8, 0.6], museum: [0.2, 0.9, 0.4] };
const LAMPLIT = new Set<Light>(["room", "museum"]);

// ---------------- cast ----------------
type Who = { o: Outfit; seed: number; key: string };
const who = (o: Outfit, seed: number, key: string): Who => ({ o, seed, key });
const HAIR = { noParting: true, hairTop: 0.15, browY: 15, noseOut: true };
const OUT: Record<string, Who> = {
  // Lt. Ernest Cody, the pilot: Navy khakis, an officer's khaki cap with his bars (front and side), a small moustache
  cody: who({ jacket: "#e8b62a", sleeve: "#a8946a", pants: "#a8946a", boots: "#3a2a1a", hat: "visor", bars: true, sideBars: true, cap: "#9a8660", band: "#3a3226", buttons: "#7a6a4a", noseOut: true, skin: "#f0d2b0", shirt: "#a8946a", tie: "#2a2a24" }, 811, "cody"),
  // Ensign Charles Adams: khakis a shade greener, bareheaded, dark hair, a headset round his neck (the radio)
  // (Contact review 2: in profile the headset band drew as a rod through his head) bareheaded; "adamsR" wears it, front-on, at the radio
  adams: who({ jacket: "#e8b62a", sleeve: "#94906a", pants: "#94906a", boots: "#3a2a1a", hat: "hair", hair: "#2e2218", ...HAIR, buttons: "#94906a", skin: "#ecc8a4", shirt: "#94906a", tie: "#2a2a24" }, 812, "adams"),
  adamsR: who({ jacket: "#e8b62a", sleeve: "#94906a", headset: "#2a2a2a", pants: "#94906a", boots: "#3a2a1a", hat: "hair", hair: "#2e2218", ...HAIR, buttons: "#94906a", skin: "#ecc8a4", shirt: "#94906a", tie: "#2a2a24" }, 812, "adamsR"),
  // the ground crew at the mast: blue dungarees, white sailor caps (one bareheaded)
  crew1: who({ jacket: "#ecebe4", pants: "#e2e0d8", boots: "#2a2a2a", hat: "hair", hair: "#3a2a1a", ...HAIR, buttons: "#c8c6be", skin: "#e8c4a0", tie: "#1e2436", noseOut: true }, 813, "crew1"),
  crew2: who({ jacket: "#ecebe4", pants: "#e2e0d8", boots: "#2a2a2a", hat: "hair", hair: "#6a4a2a", ...HAIR, buttons: "#c8c6be", skin: "#d8a882", tie: "#1e2436" }, 814, "crew2"),
  // the two surf fishermen: a tan work jacket and a brown fedora; a grey sweater, bareheaded, fair hair
  fish1: who({ jacket: "#8a6a44", pants: "#4a4a52", boots: "#3a2a1a", hat: "fedora", cap: "#5a4430", buttons: "#8a6a44", skin: "#e8c09a", shirt: "#d8ccb0", hatLevel: true, browUnderBrim: true, noseOut: true }, 815, "fish1"),
  fish2: who({ jacket: "#7a7e84", pants: "#3a3e4a", boots: "#2a2a2a", hat: "hair", hair: "#b8945a", ...HAIR, browCol: "#8a6a3a", browLevel: true, buttons: "#7a7e84", skin: "#f2d2b4" }, 816, "fish2"),
  // Daly City firemen, 1942: black coats, black helmets with the shield
  fire1: who({ jacket: "#2a2a30", pants: "#2a2a30", boots: "#1a1a1a", hat: "fire", cap: "#222226", buttons: "#c8b060", skin: "#e8c4a0", noseOut: true, shieldMark: "DC", markCol: "#f2e8c8" }, 817, "fire1"),
  fire2: who({ jacket: "#30303a", pants: "#30303a", boots: "#1a1a1a", hat: "fire", cap: "#2a2a2e", buttons: "#c8b060", skin: "#d4a07a", noseOut: true, shieldMark: "DC", markCol: "#f2e8c8" }, 818, "fire2"),
  // Navy search: sailors in blue chambray shirts and white caps; an officer in dress blues
  sail1: who({ jacket: "#3a3f4a", pants: "#2a2e38", boots: "#1a1a1a", hat: "hair", hair: "#4a3020", ...HAIR, buttons: "#9aa0a8", skin: "#e8c4a0", noseOut: true }, 819, "sail1"),
  sail2: who({ jacket: "#4a4e58", pants: "#2a2e38", boots: "#1a1a1a", hat: "hair", hair: "#2a1a10", ...HAIR, buttons: "#9aa0a8", skin: "#c8946e", noseOut: true }, 820, "sail2"),
  // the radioman on Treasure Island: dark blue, a headset
  radioman: who({ jacket: "#2e3a5a", pants: "#2e3a5a", boots: "#1a1a1a", hat: "hair", hair: "#4a3020", ...HAIR, buttons: "#2e3a5a", skin: "#f0d0ae", headset: "#2a2a2a" }, 821, "radioman"),
  // the board's officer: dress blues, white-topped cap, grey at the temples (no beard)
  officer: who({ jacket: "#1e2840", pants: "#1e2840", boots: "#141414", hat: "visor", cap: "#f2f0ea", band: "#1a1a1a", buttons: "#d8b850", skin: "#eccaa6", shirt: "#ffffff", tie: "#141414", noseOut: true }, 822, "officer"),
  // a museum visitor today: a teal jacket, glasses
  visitor: who({ jacket: "#2a8a8a", pants: "#4a4a54", boots: "#2a2a2a", hat: "hair", hair: "#5a3a2a", ...HAIR, buttons: "#2a8a8a", skin: "#c48a64", glasses: true }, 823, "visitor"),
  man: who({ jacket: "#5a5a5a", pants: "#3a3640", boots: "#4a3020", hat: "hair", hair: "#3a2a20", buttons: "#5a5a5a", skin: "#f0d2b0" }, 999, "man"),
};

// nobody carries the "nervous" sweat drop; brows sit under every cap
for (const w of Object.values(OUT)) { w.o.noDrop = true; if (w.o.hat === "cap" || w.o.hat === "visor") w.o.browLow = true; }

/** how far below a standing figure a kneeling one carries its head (metres) */
export const KNEEL_DROP = 0.4;
const SUc = 0.00216;
const tier = (d: number): [number, number, number] => d < 3.2 ? [1800, 3000, 3.0] : d < 6.5 ? [1080, 1800, 1.8] : d < 16 ? [480, 800, 0.8] : [240, 400, 0.4];

export class BlWorld {
  root = new THREE.Group();
  private pool = new Pool();
  private actors: Actor[] = []; private fxs: Fx[] = [];
  private hemi: THREE.HemisphereLight; private sun: THREE.DirectionalLight;
  private fog = new THREE.Fog("#2a2024", 80, 600); private bg = new THREE.Color();
  private S: Sets; private blimp = new Blimp(); private ropes: RopeLine[] = [];
  private labels = ITEMS(); private echoes = labelEchoes(ITEMS(), words().map((w) => ({ w: w.w, f: Math.round(w.s * FPS) })), (f) => CAPTION_MUTE.some(([a, b]) => f >= a && f < b));
  private lastPeople: { back: boolean; name: string; p: V3; low: boolean; extra: boolean; s: number; mode?: string; seated: boolean; holds: boolean }[] = [];
  private ray = new THREE.Raycaster();
  private frustum = new THREE.Frustum(); private m4 = new THREE.Matrix4(); private sph = new THREE.Sphere(); private v = new THREE.Vector3(); private up = new THREE.Vector3(0, 1, 0);

  constructor(kit: Kit) {
    void kit; const R = this.root;
    this.hemi = new THREE.HemisphereLight("#ffe9d0", "#5c4a44", 0.6);
    this.sun = new THREE.DirectionalLight("#fff0d6", 2.4);
    this.sun.castShadow = true; this.sun.shadow.mapSize.set(4096, 4096);
    R.add(this.hemi, this.sun, this.sun.target);
    this.S = buildSets();
    R.add(this.S.coast, this.S.island, this.S.street, this.S.room, this.S.museum);
    R.add(this.blimp.g); this.blimp.g.visible = false;
    // the museum's model of an L-class blimp hanging from the hall's roof on two wires (Contact review 1: the car alone on its
    // stand read as a shipping container; the model says what it hung from)
    { const mdl = new Blimp(); mdl.pose({ p: [0, 0, 0], yaw: 0, prop: 0, sag: 0, door: 0 }, 0); const [mx, my, mz, myaw, ms] = MU_MODEL; mdl.g.scale.setScalar(ms); mdl.g.position.set(SET.museum[0] + mx, my, mz); mdl.g.rotation.y = myaw;
      // its two wires run from the envelope's top up to the roof trusses (model units: the envelope's top is at y 14)
      const wm = new THREE.MeshLambertMaterial({ color: "#2a2a2e" }), wTop = (HALL.h - my) / ms, wLen = wTop - 13.5;
      for (const dx of [-12, 9]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.08 * 0.16 / ms, 0.08 * 0.16 / ms, wLen, 4), wm); w.position.set(dx, 13.5 + wLen / 2, 0); mdl.g.add(w); }
      this.S.museum.add(mdl.g); }
    const rm = new THREE.MeshLambertMaterial({ color: "#c8b48a" });
    for (let i = 0; i < 2; i++) this.ropes.push(new RopeLine(R, rm, 48, 0.035));
    this.cord = new RopeLine(R, new THREE.MeshLambertMaterial({ color: "#1e1e22" }), 24, 0.012);
    // hand props: a radio microphone, binoculars, a surf rod (posed per shot from St3.props)
    { const blk = new THREE.MeshLambertMaterial({ color: "#1e1e22" }), chr = new THREE.MeshLambertMaterial({ color: "#d8dade" });
      const mic = new THREE.Group(); const mb = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.035, 0.16, 12), new THREE.MeshLambertMaterial({ color: "#6a7078", emissive: "#6a7078", emissiveIntensity: 0.4 })); mic.add(mb);
      const mh = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 10), new THREE.MeshLambertMaterial({ color: "#d8dade", emissive: "#d8dade", emissiveIntensity: 0.4 })); mh.position.y = 0.1; mic.add(mh);
      const ms = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.05, 0.02), chr); ms.position.set(0, 0.02, 0.045); mic.add(ms);
      // olive-drab binoculars with pale metal rims, long enough to read as two barrels (Contact review 3 prep: a black pair end-on read as a black disc)
      const od = new THREE.MeshLambertMaterial({ color: "#5e6b4a", emissive: "#5e6b4a", emissiveIntensity: 0.35 }), bino = new THREE.Group(); for (const x of [-0.05, 0.05]) { const t2 = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.046, 0.2, 12), od); t2.rotation.x = Math.PI / 2; t2.position.x = x; bino.add(t2);
        for (const z of [-0.1, 0.1]) { const rim = new THREE.Mesh(new THREE.TorusGeometry(z > 0 ? 0.044 : 0.034, 0.008, 6, 16), chr); rim.position.set(x, 0, z); bino.add(rim); } }
      const br = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.03, 0.08), od); bino.add(br);
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.022, 1, 6), new THREE.MeshLambertMaterial({ color: "#6a4a2a" })); rod.geometry.translate(0, 0.5, 0);
      const reel = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.05, 12), chr);
      this.propM = { mic: [mic], bino: [bino, bino.clone()], rod: [rod, rod.clone()], reel: [reel, reel.clone()] };
      for (const L2 of Object.values(this.propM)) for (const o of L2) { o.visible = false; o.traverse((c) => { (c as THREE.Mesh).castShadow = true; }); R.add(o); } }
    this.buildFore();
    // the report in the officer's hands: a buff folder open on two typed sheets
    { const pg = new THREE.Group(), fold = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.012, 0.25), new THREE.MeshLambertMaterial({ color: "#c9a96a" }));
      const sheet = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.014, 0.22), new THREE.MeshLambertMaterial({ color: "#f2ede0" })); sheet.position.y = 0.006;
      for (let i = 0; i < 7; i++) { const ln = new THREE.Mesh(new THREE.BoxGeometry(0.22 - (i % 3) * 0.04, 0.016, 0.008), new THREE.MeshBasicMaterial({ color: "#6b6676" })); ln.position.set(-0.02, 0.007, -0.08 + i * 0.026); pg.add(ln); }
      pg.add(fold, sheet); pg.rotation.order = "YXZ"; this.paper = pg; R.add(pg); pg.visible = false; }
  }
  /** foreground dressing near the lens (Clark fix 5: a bush, a tuft of grass or a stone reaching the bottom fifth) */
  private fore: Record<string, THREE.Object3D[]> = {};
  private buildFore() { const mk = (k: string, n: number, f: () => THREE.Object3D) => { this.fore[k] = []; for (let i = 0; i < n; i++) { const o = f(); o.visible = false; o.traverse((c) => { (c as THREE.Mesh).castShadow = true; (c as THREE.Mesh).receiveShadow = true; }); this.root.add(o); this.fore[k].push(o); } };
    const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
    const bushM = [new THREE.MeshLambertMaterial({ color: "#6f9a48", emissive: "#6f9a48", emissiveIntensity: 0.35 }), new THREE.MeshLambertMaterial({ color: "#7eaa52", emissive: "#7eaa52", emissiveIntensity: 0.35 }), new THREE.MeshLambertMaterial({ color: "#5f8a3e", emissive: "#5f8a3e", emissiveIntensity: 0.35 })];
    // a rounded garden shrub: many small leafy balls in a dome (sets carry no ink line)
    mk("bush", 8, () => { const g = new THREE.Group(); for (let k = 0; k < 16; k++) { const a = k * 2.39, r = 0.55 * Math.sqrt((k + 0.5) / 16), hgt = 0.3 + 0.55 * (1 - r / 0.6) + 0.15 * rnd(k + 9);
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.26 + 0.1 * rnd(k), 12, 9), bushM[k % 3]); b.position.set(Math.cos(a) * r, hgt, Math.sin(a) * r); g.add(b); } g.traverse((c) => c.layers.set(NOINK)); return g; });
    const gm = [new THREE.MeshLambertMaterial({ color: "#a89a52", emissive: "#a89a52", emissiveIntensity: 0.35 }), new THREE.MeshLambertMaterial({ color: "#8a8a44", emissive: "#8a8a44", emissiveIntensity: 0.35 }), new THREE.MeshLambertMaterial({ color: "#c2b468", emissive: "#c2b468", emissiveIntensity: 0.35 })];
    mk("grass", 10, () => { const g = new THREE.Group(); for (let k = 0; k < 16; k++) { const bl = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.7 + 0.5 * rnd(k), 4), gm[k % 3]); bl.geometry.translate(0, (0.7 + 0.5 * rnd(k)) / 2, 0); const a = k * 2.39, r = 0.25 * rnd(k + 4);
      bl.position.set(Math.cos(a) * r, 0, Math.sin(a) * r); bl.rotation.set(0.35 * Math.sin(a), 0, 0.35 * Math.cos(a)); g.add(bl); } g.traverse((c) => c.layers.set(NOINK)); return g; });
    const rm = new THREE.MeshLambertMaterial({ color: "#8a8478", flatShading: true });
    mk("rock", 6, () => { const m = new THREE.Mesh(new THREE.DodecahedronGeometry(0.6, 0), rm); m.scale.set(1.3, 0.6, 1); m.position.y = 0.15; const g = new THREE.Group(); g.add(m); return g; });
    const wd = new THREE.MeshLambertMaterial({ color: "#b39c7a", emissive: "#b39c7a", emissiveIntensity: 0.35 });
    // a white picket fence along a front lawn, 10 m long (its local x), pointed pickets on two rails between square posts
    const fw = new THREE.MeshLambertMaterial({ color: "#f2eee4", emissive: "#f2eee4", emissiveIntensity: 0.2 });
    mk("fence", 2, () => { const g = new THREE.Group(); const pk = new THREE.BoxGeometry(0.09, 1.1, 0.03); pk.translate(0, 0.35, 0); const tip = new THREE.ConeGeometry(0.064, 0.14, 4); tip.rotateY(Math.PI / 4); tip.scale(1, 1, 0.33); tip.translate(0, 0.97, 0);
      for (let x = -5; x <= 5.001; x += 0.17) { const a = new THREE.Mesh(pk, fw); a.position.set(x, 0, 0.03); g.add(a); const b = new THREE.Mesh(tip, fw); b.position.set(x, 0, 0.03); g.add(b); }
      for (const y of [0.25, 0.7]) { const r = new THREE.Mesh(new THREE.BoxGeometry(10.1, 0.08, 0.04), fw); r.position.set(0, y, -0.01); g.add(r); }
      for (let x = -5; x <= 5.001; x += 2.5) { const po = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.3, 0.12), fw); po.position.set(x, 0.45, -0.05); g.add(po); }
      g.traverse((c) => c.layers.set(NOINK)); return g; });
    mk("log", 3, () => { const g = new THREE.Group(); const m = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 2.6, 8), wd); m.rotation.z = Math.PI / 2; m.position.y = 0.15; g.add(m); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 0.8, 6), wd); b.rotation.set(0, 0, 0.9); b.position.set(0.6, 0.35, 0.1); g.add(b); return g; });
  }
  private paper!: THREE.Group; private cord!: RopeLine; private propM!: Record<string, THREE.Object3D[]>;

  private actor(i: number) { while (this.actors.length <= i) this.actors.push(new Actor(this.root)); return this.actors[i]; }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }
  /** ground height at a world point in the shot's set */
  ground(set: SetKey, x: number, z: number) { const lx = x - SET[set][0];
    if (set === "coast") return coastY(lx, z); if (set === "island") return islandY(lx, z);
    if (set === "street") { const az = Math.abs(z); return streetY(lx, z) + (az < 6 ? 0 : az < 9 ? 0.15 : az < HOUSE_Z ? 0.18 : 0.18); }
    return 0; }

  /** pose the world for shot `id` (spec st) at frame f */
  update(_id: number, st: St3, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const t = f / FPS, light: Light = st.light, L = LP[light], set = st.set;
    const c = st.cam;
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll);
    cam.fov = c.fov; cam.near = st.near ?? 0.1; cam.far = 6500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const focus = V(...(st.focus ?? c.look)), dist = cam.position.distanceTo(focus);
    cam.layers.enable(NOINK);
    // ---- lights ----
    const sunDir = this.v.set(...SUN[light]).normalize().clone();
    this.hemi.color.set(L.sky); this.hemi.groundColor.set(L.ground); this.hemi.intensity = L.hemiI;
    this.sun.color.set(L.sunCol); this.sun.intensity = L.sunI;
    const Rr = THREE.MathUtils.clamp(dist * 1.15 + 6, 10, st.shadowR ?? 70);
    this.sun.position.copy(focus).addScaledVector(sunDir, 200); this.sun.target.position.copy(focus);
    const sc = this.sun.shadow.camera;
    sc.left = -Rr; sc.right = Rr; sc.top = Rr; sc.bottom = -Rr; sc.near = 1; sc.far = 420; sc.updateProjectionMatrix();
    this.sun.shadow.bias = L.bias; this.sun.shadow.normalBias = L.normalBias * (Rr / 12);
    TONE.uLitCol.value.set(...L.lit); TONE.uShadeCol.value.set(...L.shade); TONE.uShadeLift.value.set(...L.lift);
    TONE.uLambert.value = L.lambert; TONE.uSideK.value = L.sideK; TONE.uTerm.value = L.term; TONE.uBounce.value.set(...LK.bounce); TONE.uSat.value = LK.sat;
    CHAR.uCharTint.value.set(...L.charTint); CHAR.uCharShade.value = L.charShade; CHAR.uGrad.value = L.charGrad;
    CHAR.uBodyGrad.value = L.bodyGrad; CHAR.uSideTint.value.set(...L.sideTint); CHAR.uLamp.value.x = LAMPLIT.has(light) ? 1 : 0;
    untone(L.fog, this.fog.color); this.fog.near = L.fogNear; this.fog.far = L.fogFar; scene.fog = this.fog; scene.background = this.bg.set(BG[light]);

    // ---------------- the sets ----------------
    const S = this.S;
    S.coast.visible = set === "coast"; S.island.visible = set === "island"; S.street.visible = set === "street"; S.room.visible = set === "room"; S.museum.visible = set === "museum";
    S.skies.coastDay.visible = light !== "late"; S.skies.coastLate.visible = light === "late";
    for (const k of ["coast", "island"] as const) { const U = S.waters[k].w.U; U.uTime.value = t; U.uSun.value.copy(sunDir); U.uGlare.value = st.glare ?? 1;
      U.uSlick.value.set(st.slick ? st.slick[0] : 0, st.slick ? st.slick[1] : 0, st.slick ? st.slick[2] : 1, st.slick ? st.slick[3] : 0);
      const b = st.boat; U.uWake.value.set(b ? b.p[0] : 0, b ? b.p[2] : 0, b ? 26 : 0, b && b.wake ? b.wake : 0); if (b) U.uWakeD.value.set(Math.cos(b.yaw), -Math.sin(b.yaw)); }
    S.boat.visible = !!st.boat; if (st.boat) { S.boat.position.set(...st.boat.p); S.boat.rotation.set(0, st.boat.yaw, 0.02 * Math.sin(t * 1.3)); const nc = !!st.boat.noCoils, nm = !!st.boat.noMast, nf = !!st.boat.noFoam; S.boat.traverse((c) => { if (c.name === "coil") c.visible = !nc; else if (c.name === "mast") c.visible = !nm; else if (c.name === "foam") c.visible = !nf; }); }
    this.paper.visible = !!st.paper; if (st.paper) { this.paper.position.set(...st.paper.p); this.paper.rotation.set(-0.9, st.paper.yaw, 0); }
    S.charge.visible = !!st.charge; if (st.charge) { S.charge.position.set(...st.charge.p); S.charge.rotation.set(st.charge.r[0], st.charge.r[1], st.charge.r[2]);
      const pf = S.charge.getObjectByName("puff")!, k = st.charge.puff ?? 0; pf.visible = k > 0 && k < 1; pf.traverse((c) => { const mm = (c as THREE.Mesh).material as THREE.MeshLambertMaterial | undefined; if (mm && "opacity" in mm) mm.opacity = 0.55 * (1 - k); }); pf.rotation.set(-st.charge.r[0], 0, -st.charge.r[2]); pf.scale.setScalar(0.6 + 1.6 * k); pf.position.y = -0.25;
      pf.children.forEach((c) => { ((c as THREE.Mesh).material as THREE.MeshLambertMaterial).opacity = 0.85 * (1 - k); }); }
    S.engine.visible = !!st.engine; if (st.engine) { S.engine.position.set(...st.engine); S.engine.rotation.y = st.engineYaw ?? 0; }
    S.roomDress.radio.visible = st.roomMode !== "report"; S.roomDress.report.visible = st.roomMode === "report";
    // ---------------- the blimp ----------------
    this.blimp.g.visible = !!st.blimp; if (st.blimp) this.blimp.pose(st.blimp, t);
    this.ropes.forEach((r, i) => r.set(st.lines?.[i], cam));
    for (const L2 of Object.values(this.fore)) for (const o of L2) o.visible = false;
    { const used: Record<string, number> = {}; for (const fp of st.fore ?? []) { const i = used[fp.k] ?? 0; used[fp.k] = i + 1; const o = this.fore[fp.k]?.[i]; if (!o) continue;
      o.visible = true; o.position.set(...fp.p); o.scale.setScalar(fp.s ?? 1); o.rotation.set(0, fp.yaw ?? i * 1.7, 0); } }
    for (const L2 of Object.values(this.propM)) for (const o of L2) o.visible = false;
    { const used: Record<string, number> = {}; let cord: V3[] | null = null;
      for (const pr of st.props ?? []) { const k = pr.k, i = used[k] ?? 0; used[k] = i + 1; const o = this.propM[k]?.[i]; if (!o) continue; o.visible = true; o.position.set(...pr.p); if (k !== "rod") o.scale.setScalar(pr.s ?? 1);
        if (pr.q) { const d = V(pr.q[0] - pr.p[0], pr.q[1] - pr.p[1], pr.q[2] - pr.p[2]); if (k === "rod") { o.scale.set(1, d.length(), 1); o.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); } else o.lookAt(V(...pr.q)); }
        if (k === "rod") { const r2 = this.propM.reel[i]; r2.visible = true; r2.position.set(pr.p[0] + (pr.q![0] - pr.p[0]) * 0.12, pr.p[1] + (pr.q![1] - pr.p[1]) * 0.12 - 0.05, pr.p[2] + (pr.q![2] - pr.p[2]) * 0.12); }
        if (k === "mic" && pr.cord) cord = [pr.p, ...pr.cord]; }
      this.cord.set(cord, cam, false); }
    // ---- cast ----
    this.frustum.setFromProjectionMatrix(this.m4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    const right = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0);
    const lightA = Math.round(Math.atan2(-sunDir.y, sunDir.dot(right)) / (Math.PI / 4)) * (Math.PI / 4);
    // no blinks: a review still that lands on a blink reads as shut, bored eyes (Sinks review 3, shot 12)
    const blink = (seed: number) => { void seed; return 0; };
    const riders: Person3[] = [];
    const people = [...(st.people ?? []), ...riders].map((q0) => { const w = OUT[q0.who] ?? OUT.man; return { q: (w.o.moustache || w.o.beard) && (q0.expr === "shock" || q0.expr === "nervous") ? { ...q0, expr: "firm" as const } : q0, w }; }); // (Lake Mead fix 8: the nervous wavy mouth under a moustache read as a second moustache)
    // someone lying down is left out of the framing measurements (their card is turned on its side); they are checked by eye
    this.lastPeople = people.map(({ q }) => ({ back: backTo(q, cam), name: q.who, p: (q.side?.sit ? [q.p[0], q.p[1] - 0.42, q.p[2]] : q.mode === "sit" ? [q.p[0], q.p[1] - 0.8, q.p[2]] : q.mode === "kneel" || q.mode === "kneel2" ? [q.p[0], q.p[1] - (q.mode === "kneel2" ? KNEEL_DROP + 0.08 : KNEEL_DROP), q.p[2]] : q.p) as V3, low: !!q.low || !!q.ride, extra: !!q.extra || !!q.side || !!q.ride, s: q.s ?? (OUT[q.who]?.o.build === "kid" ? 0.72 : 1), mode: q.mode, seated: !!q.seated, holds: !!q.hw?.length || !!q.side?.carry }));
    const key = st.key ?? [focus.x, focus.y + 2.2, focus.z - 1.5] as V3;
    let ai = 0;
    for (const { q, w } of people) {
      if (!this.frustum.intersectsSphere(this.sph.set(this.v.set(q.p[0], q.p[1] + 1.1, q.p[2]), 3.5))) continue;
      const d = cam.position.distanceTo(this.v.set(q.p[0], q.p[1] + 1.2, q.p[2]));
      const [cw, ch, kk] = tier(d), act = this.actor(ai++), bl = blink(w.seed), ks = q.s ?? (w.o.build === "kid" ? 0.72 : 1);
      const o3 = V(...q.p), nx = cam.position.x - q.p[0], nz2 = cam.position.z - q.p[2], nl2 = Math.hypot(nx, nz2) || 1, n3 = V(nx / nl2, 0, nz2 / nl2), crs = V(n3.z, 0, -n3.x);
      const onCard = (wp: THREE.Vector3): [number, number] => { const dir = wp.clone().sub(cam.position), tt = o3.clone().sub(cam.position).dot(n3) / dir.dot(n3), pc = cam.position.clone().addScaledVector(dir, tt); return [pc.clone().sub(o3).dot(crs) / ks, (pc.y - q.p[1]) / ks]; };
      const back = backTo(q, cam);
      const mirror = q.ride ? q.ride.mirror : !!q.side && (q.side.mirror !== (right.x < 0));
      const lt = mirror ? Math.PI - lightA : lightA;
      if (q.ride) {
        const pose = Math.round((q.ride.pose ?? 0) * 8) / 8, kkey = `RU|${w.key}|${q.expr}|${pose}|${bl}|${lt.toFixed(2)}`;
        act.r = this.pool.req(kkey, cw, ch, kk, (p: Pen) => bodySide(p, w.o, { mode: "ride", seat: "upright", pose, expr: q.expr, blink: bl, light: lt, seed: w.seed }));
      } else if (q.side) {
        const ph = Math.round(q.side.phase * 16) / 16, cw3 = q.side.carry, cy = cw3 ? onCard(V(...cw3)) : null, carry = cy ? [300 + (mirror ? -cy[0] : cy[0]) / SUc, 975 - cy[1] / SUc] as [number, number] : undefined;
        const pw = q.side.point, py = pw ? onCard(V(...pw)) : null, point = py ? [300 + (mirror ? -py[0] : py[0]) / SUc, 975 - py[1] / SUc] as [number, number] : undefined;
        const c23 = q.side.carry2, cy2 = c23 ? onCard(V(...c23)) : null, carry2 = cy2 ? [300 + (mirror ? -cy2[0] : cy2[0]) / SUc, 975 - cy2[1] / SUc] as [number, number] : undefined;
        const kkey = `S|${w.key}|${q.expr}|${ph}|${bl}|${lt.toFixed(2)}|${carry ? carry.map((x) => Math.round(x / 12)).join(",") : ""}|${point ? point.map((x) => Math.round(x / 12)).join(",") : ""}|${carry2 ? carry2.map((x) => Math.round(x / 12)).join(",") : ""}|${q.side.sit ? "si" : q.side.stand ? "st" : ""}|${q.side.stride ?? 0.8}|${q.side.stomp ?? 0.4}`;
        act.r = this.pool.req(kkey, cw, ch, kk, (p: Pen) => bodySide(p, w.o, { mode: q.side!.sit ? "sit" : q.side!.stand ? "stand" : "march", phase: ph, expr: q.expr, blink: bl, stride: q.side!.stride ?? 0.8, stomp: q.side!.stomp ?? 0.4, light: lt, seed: w.seed, carry, carry2, point }));
      } else {
        let hr: [number, number] | undefined, hl: [number, number] | undefined;
        const give = (hc: [number, number]) => { if ((hc[0] >= 0 && !hr) || hl) hr = hc; else hl = hc; };
        for (const hwp of q.hw ?? []) give(onCard(V(...hwp)));
        const hk = hr || hl ? [hr, hl].flat().map((x) => (x ?? 9).toFixed(2)).join(",") : "";
        const eb = q.eyes ?? bl, kkey = `F|${q.sling ? "SL|" : ""}${q.bandage ? "BD" + q.bandage + "|" : ""}${w.key}|${q.expr}|${q.look ?? 0}|${(q.headTilt ?? 0).toFixed(2)}|${q.facing ?? 0}|${eb}|${q.wave ?? "-"}|${hk}|${q.march === undefined ? "" : Math.round(q.march * 12)}|${lt.toFixed(2)}|${q.mode ?? ""}|${back ? "B" : ""}|${(q.lean ?? 0).toFixed(1)}`;
        const hands = hr || hl ? { r: hr ? [300 + hr[0] / SUc, 975 - hr[1] / SUc] as [number, number] : undefined, l: hl ? [300 + hl[0] / SUc, 975 - hl[1] / SUc] as [number, number] : undefined } : undefined;
        act.r = this.pool.req(kkey, cw, ch, kk, (p: Pen) => bodyFront(p, w.o, { mode: q.mode ?? (q.march === undefined ? "stand" : "march"), phase: q.march === undefined ? undefined : Math.round(q.march * 12) / 12, expr: q.expr, look: q.look ?? 0, headTilt: q.headTilt ?? 0, facing: q.facing ?? 0, blink: eb, wave: hands ? undefined : q.wave, hands, light: lt, seed: w.seed, back, tilt: q.lean ?? 0, armSling: q.sling, bandage: q.bandage }));
      }
      act.mesh.visible = true;
      act.mesh.position.set(...q.p);
      act.mesh.rotation.set(0, Math.atan2(cam.position.x - q.p[0], cam.position.z - q.p[2]), q.ride ? q.ride.tilt ?? 0 : q.tilt ?? 0);
      act.mesh.scale.set((mirror ? -1 : 1) * ks, ks, 1);
      act.mesh.castShadow = false; act.mesh.receiveShadow = false;
      act.caster.visible = !q.air && !q.ride && !q.noCast; act.caster.position.set(...q.p); act.caster.scale.copy(act.mesh.scale);
      act.caster.rotation.set(0, L.sunI <= 0 || LAMPLIT.has(light) ? Math.atan2(key[0] - q.p[0], key[2] - q.p[2]) : Math.atan2(sunDir.x, sunDir.z), 0);
    }
    for (let i = ai; i < this.actors.length; i++) this.actors[i].mesh.visible = this.actors[i].caster.visible = false;
    // ---- contact shadows ----
    const cc = "#4a4436";
    let fi = 0;
    for (const { q } of people) {
      if (q.low || q.air || q.ride || q.side?.sit) continue; // no dark blob on a raft's floor under a seated man
      const pos: V3 = [q.p[0], q.p[1] + 0.03, q.p[2]];
      if (!this.frustum.intersectsSphere(this.sph.set(this.v.set(...pos), 0.6))) continue;
      const e2 = this.fx(fi++);
      e2.r = this.pool.req(`blob|contact|${cc}`, 128, 128, 1, (p) => fxContact(p, cc));
      e2.use(false); e2.mesh.visible = true; e2.mesh.position.set(...pos); e2.mesh.rotation.set(-Math.PI / 2, 0, 0); e2.mesh.scale.set(q.mode === "sit" || q.mode === "kneel" || q.mode === "kneel2" ? 0.7 : 0.55, 0.42, 1);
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
      if (q.back && !q.extra && head.frac > 0.02) out.push(`${q.name}: seen from behind (the camera is behind someone the shot is about; shoot from ahead or the side, or mark them extra)`);
    }
    // ---- the shared screen checks (bridge/checks.ts): labels on heads, the rope across a head or a body, heads under
    // YouTube's buttons, nobody big enough to read, the sit pose, labels that only repeat the caption ----
    { const rect = (c: V3, x0: number, x1: number, y0: number, y1: number): Rect | null => { let a = 9, b = -9, cc = 9, d = -9;
        for (const [dx, dy] of [[x0, y0], [x1, y0], [x0, y1], [x1, y1]]) { p.set(c[0], c[1] + dy, c[2]).addScaledVector(right, dx); if (p.clone().sub(cam.position).dot(cam.getWorldDirection(this.v)) < 0.15) return null; p.project(cam); a = Math.min(a, p.x); b = Math.max(b, p.x); cc = Math.min(cc, p.y); d = Math.max(d, p.y); }
        return [a, cc, b, d]; };
      const ppl: QaPerson[] = this.lastPeople.map((q) => ({ name: q.name, head: rect(q.p, -0.25 * q.s, 0.25 * q.s, 1.2 * q.s, 1.68 * q.s), body: rect(q.p, -0.17 * q.s, 0.17 * q.s, 0.72 * q.s, 1.12 * q.s), extra: q.extra, holds: q.holds, mode: q.mode, seated: q.seated }));
      out.push(...screenChecks({ f, people: ppl, labels: f >= 0 ? this.labels : [], echoes: this.echoes, strictRight: true })); }
    const set = st.set, ground = (x: number, z: number) => this.ground(set, x, z);
    // anyone standing on the ground stands on it (people in a boat, a car or on the museum's stand are placed on those: onBoard)
    for (const q of st.people ?? []) { if (q.air || q.onBoard) continue; const g = ground(q.p[0], q.p[2]); if (Math.abs(q.p[1] - g) > 0.12) out.push(`${q.who}: ${(q.p[1] - g).toFixed(2)} m off the ground`); if ((set === "coast" || set === "island") && g < -0.05) out.push(`${q.who}: standing in the water`); }
    // the whole blimp in frame (every key point inside the frame with a margin and out of the Like column), unless the shot is a
    // deliberate close-up on part of it (blimpCrop) or shot from inside it
    if (st.blimp && !st.blimpCrop && !st.blimp.carOnly) { this.blimp.g.updateMatrixWorld(true);
      const fwd = cam.getWorldDirection(new THREE.Vector3());
      for (const [nm, lp] of Blimp.keyPoints()) { const w = this.blimp.body.localToWorld(V(...lp));
        if (w.clone().sub(cam.position).dot(fwd) < 0.2) { out.push(`the blimp's ${nm}: behind the camera`); continue; }
        const s2 = w.clone().project(cam); if (Math.abs(s2.x) > 0.93 || Math.abs(s2.y) > 0.95) out.push(`the blimp's ${nm}: cut by the frame edge (${s2.x.toFixed(2)}, ${s2.y.toFixed(2)})`);
        else if (s2.x > 0.66 && s2.y < 0.1 && s2.y > -0.7) out.push(`the blimp's ${nm}: in the Like/Share column (${s2.x.toFixed(2)}, ${s2.y.toFixed(2)})`); } }
    // the blimp never passes through the ground
    if (st.blimp && !st.blimp.carOnly && (st.blimp.sag ?? 0) < 0.5) { this.blimp.g.updateMatrixWorld(true); for (const [nm, lp] of Blimp.keyPoints()) { const w = this.blimp.body.localToWorld(V(...lp)); if (w.y < ground(w.x, w.z) - 0.2) out.push(`the blimp's ${nm}: inside the ground`); } }
    // the camera under the ground or the water
    { const cp = cam.position, g = set === "room" || set === "museum" ? 0 : ground(cp.x, cp.z); if (cp.y < g + 0.25) out.push(`camera: under the ground (${(g - cp.y).toFixed(1)} m)`); if ((set === "coast" || set === "island") && cp.y < 0.3) out.push("camera: under the water"); }
    // the ropes never cross a head, nor a body that does not hold them
    { const ln = this.ropes.flatMap((r) => r.ndc(cam)); if (ln.length) { const rect = (c: V3, x0: number, x1: number, y0: number, y1: number): Rect | null => { let a = 9, b = -9, cc = 9, d = -9;
        for (const [dx, dy] of [[x0, y0], [x1, y0], [x0, y1], [x1, y1]]) { p.set(c[0], c[1] + dy, c[2]).addScaledVector(right, dx); if (p.clone().sub(cam.position).dot(cam.getWorldDirection(this.v)) < 0.15) return null; p.project(cam); a = Math.min(a, p.x); b = Math.max(b, p.x); cc = Math.min(cc, p.y); d = Math.max(d, p.y); }
        return [a, cc, b, d]; };
      out.push(...screenChecks({ f: -1, people: this.lastPeople.map((q) => ({ name: q.name, head: rect(q.p, -0.25 * q.s, 0.25 * q.s, 1.2 * q.s, 1.68 * q.s), body: rect(q.p, -0.17 * q.s, 0.17 * q.s, 0.72 * q.s, 1.12 * q.s), extra: true, holds: q.holds, mode: q.mode, seated: q.seated })), line: ln, lineName: "the handling line" }).filter((s) => s.includes("handling line"))); } }
    // world matrices must be current before any ray is cast (a mesh not drawn yet still sits at the origin)
    this.root.updateMatrixWorld(true);
    for (const [name, at, r] of st.subjects ?? []) {
      const v3 = V(...at);
      p.copy(v3).project(cam);
      if (p.z > 1 || Math.abs(p.x) > 0.92 || Math.abs(p.y) > 0.9) { out.push(`${name}: not in shot`); continue; }
      if (p.y < -0.48 && Math.abs(p.x) < 0.6) out.push(`${name}: under the subtitles`);
      const dir = v3.clone().sub(cam.position), dist = dir.length();
      this.ray.set(cam.position, dir.normalize()); this.ray.far = dist; this.ray.camera = cam; this.ray.layers.set(0); this.ray.layers.enable(NOINK);
      const hit = this.ray.intersectObject(this.root, true).find((h) => {
        const m = h.object as THREE.Mesh, mat = m.material as THREE.Material;
        if (!m.isMesh) return false;
        let o: THREE.Object3D | null = m; while (o) { if (!o.visible) return false; o = o.parent; }
        return !(Array.isArray(mat) ? false : mat.transparent || (mat as THREE.Material & { alphaTest?: number }).alphaTest > 0 || mat.colorWrite === false);
      });
      if (hit && hit.distance < dist - r) out.push(`${name}: hidden behind something ${(dist - hit.distance).toFixed(2)} m in front of it (${((hit.object as THREE.Mesh).material as THREE.Material).name || (hit.object as THREE.Mesh).geometry.type + "/" + ((hit.object as THREE.Mesh).material as THREE.Material).type + "/" + (hit.object.parent?.type ?? "") + "/" + hit.object.scale.toArray().map((x) => x.toFixed(2)).join(",")} at ${hit.point.x.toFixed(1)}, ${hit.point.y.toFixed(1)}, ${hit.point.z.toFixed(1)})`);
    }
    return out;
  }
}
