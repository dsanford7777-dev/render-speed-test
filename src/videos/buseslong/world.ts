// The school bus world: two sets (dsets.ts), only the one in shot is switched on.
// Look: character look B (bridge/toon.ts) and the background rules: sets carry no ink line, every light has a source,
// characters cast real shadows (a shadow twin turned to the light).
// Posed per frame: people (standing, walking in profile, sitting in a truck bed or a wagon), the buses (1930s, repainted
// per shot, or today's), the farm truck, the wheat wagon and its team (hayes/horse.ts), the board's page, the frame round
// the picked paint strip, paper cards.
import * as THREE from "three";
import { V, Kit } from "../bridge/build";
import { Pen, bodyFront, bodySide, fxContact, Outfit, rideUp, RIDE_DX } from "../bridge/toon";
import { LIGHTS, LOOK, LightPreset, WorldLook } from "../bridge/lights";
import { TONE, CHAR, untone } from "../bridge/shade";
import { NOINK, AFTERINK } from "../bridge/ink";
import { Pool, Actor, Fx } from "../bridge/cast";
import { Grass } from "../bridge/grass";
import { screenChecks, labelEchoes, QaPerson, Rect } from "../bridge/checks";
import { Horse, COATS } from "../hayes/horse";
import { puffTex, sheetTex } from "../frozen/paint";
import { V3, FPS, SET, ROAD_SUN, DAWN_SUN, roadY, DEPOT } from "./place";
import { buildRoad, buildRoom, RoadSet, RoomSet, RoomKind, BLOCKS } from "./dsets";
import { Bus, Truck, Wagon, Cabin, HackCabin } from "./vehicles";
import { formTex, billTex, tapeTex, stripCardTex, swatchTex, boardTex, rulesTex, nameTex } from "./dpaint";
import type { St3, CardKind, Person3 } from "./story";
import { ITEMS, CAPTION_MUTE } from "./story";
import { words } from "./timeline";
type Light = St3["light"];
/** is this person seen from behind? Their `heading` (the way they face, a yaw: 0 = +z) points away from the camera */
export const backTo = (q: Person3, cam: THREE.Camera) => { if (q.heading === undefined || q.side || q.ride) return false;
  const dx = q.p[0] - cam.position.x, dz = q.p[2] - cam.position.z, d = Math.hypot(dx, dz) || 1; return (dx * Math.sin(q.heading) + dz * Math.cos(q.heading)) / d > 0.2; };

const D = LIGHTS.day;
const LP: Record<Light, LightPreset> = {
  // the prairie in the 1930s: a clear spring morning (the shade kept near neutral, never blue)
  road: { ...D, fogNear: 220, fogFar: 1900, lit: [1.38, 1.3, 1.12], shade: [0.48, 0.47, 0.52], lift: [0.06, 0.06, 0.075], charTint: [1.03, 0.98, 0.92], sideTint: [0.9, 0.9, 0.94], hemiI: 0.68, sunI: 2.3, sunCol: "#fff0d4", sky: "#a6c8e4", ground: "#7a8a58", fog: "#dcdccc" },
  // the same road at first light: low warm sun, dim (the yellow still reads)
  dawn: { ...D, fogNear: 120, fogFar: 1300, lit: [1.0, 0.82, 0.7], shade: [0.34, 0.31, 0.36], lift: [0.05, 0.045, 0.055], charTint: [1.04, 0.92, 0.86], sideTint: [0.88, 0.84, 0.9], hemiI: 0.5, sunI: 1.5, sunCol: "#ffb070", sky: "#7a7898", ground: "#4a4a3a", fog: "#b89a8a" },
  // today
  today: { ...D, fogNear: 240, fogFar: 2200, lit: [1.4, 1.33, 1.18], shade: [0.47, 0.48, 0.56], lift: [0.06, 0.06, 0.08], charTint: [1.01, 0.99, 0.96], sideTint: [0.9, 0.91, 0.95], hemiI: 0.68, sunI: 2.35, sunCol: "#fff4e4", sky: "#98c0ea", ground: "#7a8a58", fog: "#d8e2e6" },
  // the conference room: daylight from tall windows
  college: { ...D, fogNear: 30, fogFar: 200, lit: [1.08, 1.04, 0.96], shade: [0.34, 0.33, 0.36], lift: [0.05, 0.05, 0.06], charTint: [1.02, 0.98, 0.94], sideTint: [0.92, 0.9, 0.9], hemiI: 0.62, sunI: 0, sunCol: "#ffffff", sky: "#c8c0b0", ground: "#6a5a48", fog: "#2a2420" },
  // Cyr's office: a window and a lamp
  office: { ...D, fogNear: 30, fogFar: 200, lit: [1.06, 1.0, 0.9], shade: [0.33, 0.31, 0.32], lift: [0.05, 0.047, 0.052], charTint: [1.03, 0.98, 0.92], sideTint: [0.92, 0.89, 0.88], hemiI: 0.6, sunI: 0, sunCol: "#ffe8c0", sky: "#b8b098", ground: "#4a3a2c", fog: "#1e1a16" },
  // the wall of paint strips: even daylight, so the colours read true
  strips: { ...D, fogNear: 30, fogFar: 200, lit: [1.12, 1.08, 1.0], shade: [0.38, 0.37, 0.39], lift: [0.05, 0.05, 0.06], charTint: [1.02, 0.98, 0.94], sideTint: [0.92, 0.9, 0.9], hemiI: 0.72, sunI: 0, sunCol: "#ffffff", sky: "#d8d0c0", ground: "#6a5a48", fog: "#2a2420" },
  // the board
  board: { ...D, fogNear: 30, fogFar: 200, lit: [1.1, 1.06, 0.98], shade: [0.36, 0.35, 0.37], lift: [0.05, 0.05, 0.06], charTint: [1.02, 0.98, 0.94], sideTint: [0.92, 0.9, 0.9], hemiI: 0.7, sunI: 0, sunCol: "#ffffff", sky: "#d0c8b8", ground: "#6a5a48", fog: "#2a2420" },
};
const LK: WorldLook = LOOK.day;
const BG: Record<Light, string> = { road: "#dcdccc", dawn: "#b89a8a", today: "#d8e2e6", college: "#2a2420", office: "#1e1a16", strips: "#2a2420", board: "#2a2420" };
const SUN: Record<Light, V3> = { road: ROAD_SUN, dawn: DAWN_SUN, today: ROAD_SUN, college: [0, 1, 0], office: [0, 1, 0], strips: [0, 1, 0], board: [0, 1, 0] };
type SetKey = "road" | "room";
const SETOF: Record<Light, SetKey> = { road: "road", dawn: "road", today: "road", college: "room", office: "room", strips: "room", board: "room" };
const ROOMOF: Partial<Record<Light, RoomKind>> = { college: "college", office: "office", strips: "strips", board: "board" };
/** lamp-lit sets: characters take light from the point lights, their shadows fall from the key lamp */
const LAMPLIT = new Set<Light>(["college", "office", "strips", "board"]);

// ---------------- cast ----------------
type Who = { o: Outfit; seed: number; key: string };
const who = (o: Outfit, seed: number, key: string): Who => ({ o, seed, key });
/** a man of the 1930s in a suit and tie */
const SUIT = (jacket: string, extra: Partial<Outfit> = {}): Outfit => ({ jacket, pants: jacket, boots: "#2a1e18", hat: "hair", hair: "#3a2a20", buttons: jacket, skin: "#f0d2b0", shirt: "#f6f2e8", tie: "#3a2a4a", ...extra });
/** a farm child of the 1930s: overalls or a plain dress, a cap or bare head */
const KID = (jacket: string, extra: Partial<Outfit> = {}): Outfit => ({ jacket, pants: "#3a4a6a", boots: "#4a3020", hat: "hair", hair: "#6a4a2c", buttons: jacket, skin: "#f0d2b0", build: "kid", ...extra });
const OUT: Record<string, Who> = {
  // Frank W. Cyr, 39 in 1939, professor of rural education at Teachers College: brown hair, a brown suit
  cyr: who(SUIT("#5a4634", { hair: "#4a3424", tie: "#7a2a24" }), 701, "cyr"),
  // the state officials at the conference
  off1: who(SUIT("#2a2a32", { hair: "#3a2c22", build: "stout" }), 711, "off1"),
  off2: who(SUIT("#3a3a44", { hair: "#3a2a1e", glasses: true, tie: "#2a3a5a" }), 712, "off2"),
  off3: who(SUIT("#2e4670", { hat: "balding", hair: "#b0622c", moustache: "#b0622c", tie: "#2f6a4a" }), 713, "off3"),
  off4: who(SUIT("#2e3a30", { hair: "#c8a870", tie: "#6a4a2a" }), 714, "off4"),
  off5: who(SUIT("#5c7480", { hair: "#161210", glasses: true, moustache: "#161210", tie: "#c89a2a", skin: "#d8a880" }), 715, "off5"),
  // the Columbia engineering dean who laughed: grey suit, white hair, a moustache
  dean: who(SUIT("#5a5a62", { hair: "#8e8a86", moustache: "#8e8a86", build: "stout", tie: "#2a2a3a" }), 716, "dean"),
  // Frank Cyr at 89 (1989) and in his last years: white hair, glasses, the brown suit
  cyrold: who(SUIT("#5a4634", { hair: "#a8a49e", glasses: true, tie: "#7a2a24" }), 702, "cyrold"),
  // the farmer leading the wagon team: overalls, a work shirt, a fedora
  farmer: who({ jacket: "#3a5a8a", pants: "#3a5a8a", boots: "#4a3020", hat: "fedora", cap: "#5a4a3a", buttons: "#3a5a8a", skin: "#eec6a2", hair: "#5a4030", shirt: "#c8b890", braces: "#2a3a5a" }, 721, "farmer"),
  // the children
  k1: who(KID("#c8b890", { braces: "#3a5a8a", hat: "cap", cap: "#5a4a3a" }), 731, "k1"),
  k2: who(KID("#b8473a", { dress: "#b8473a", hair: "#a8743a" }), 732, "k2"),
  k3: who(KID("#5a7a9a", { hair: "#3a2a20" }), 733, "k3"),
  k4: who(KID("#d8c070", { dress: "#5a8a5a", hair: "#2a1e18" }), 734, "k4"),
  k5: who(KID("#8a5a3a", { braces: "#3a4a6a", hair: "#c89a5a" }), 735, "k5"),
  // today: two children with backpacks drawn as plain coats
  now1: who(KID("#3a6ab0", { pants: "#2a3a5a", hair: "#2a1e18", skin: "#b07c54" }), 741, "now1"),
  now2: who(KID("#e05a4a", { dress: "#6a4a9a", hair: "#3a2a20", skin: "#f0c8a0" }), 742, "now2"),
  // a body builder at the works, about 1930: blue overalls and a cap
  builder: who({ jacket: "#4a6a8a", pants: "#4a6a8a", boots: "#3a2a20", hat: "cap", cap: "#3a4a5a", buttons: "#4a6a8a", skin: "#eec6a2", hair: "#3a2a20", shirt: "#d8c8a0", braces: "#2a3a5a" }, 723, "builder"),
  // the homesteader's wife at the sod house (Cyr's mother, 1900): a long dress, hair up
  ma: who({ jacket: "#6a5a7a", pants: "#6a5a7a", boots: "#3a2a20", hat: "hair", hair: "#5a3a24", buttons: "#6a5a7a", skin: "#f0d2b0", dress: "#6a5a7a" }, 722, "ma"),
  man: who(SUIT("#5a5a5a"), 799, "man"),
  // a second state official (today): green suit, glasses
  insp: who(SUIT("#3a5a4a", { hair: "#2a1e18", skin: "#b07c54", glasses: true, tie: "#7a2a24" }), 798, "insp"),
  // the Blue Bird executive (years later): a navy suit, a pale blue shirt, a school-bus-yellow tie, grey hair
  exec: who(SUIT("#1f3466", { hair: "#8e8a86", shirt: "#d8e6f4", tie: "#f2b21c" }), 751, "exec"),
  // a Minnesota state official (the golden orange years): a blue-grey suit and a grey fedora
  mnoff: who(SUIT("#4a5a6a", { hat: "fedora", cap: "#5a5a60", hair: "#5a3a24", tie: "#e8781c" }), 752, "mnoff"),
  // a member of Congress, 1974: a tan suit, a wide red tie, dark hair
  rep: who(SUIT("#8a7048", { hair: "#2a1e18", tie: "#b02a22", skin: "#e8c4a0" }), 753, "rep"),
};
// nobody carries the "nervous" sweat drop; brows sit under every cap
for (const w of Object.values(OUT)) { w.o.noDrop = true; if (w.o.hat === "cap" || w.o.hat === "visor") w.o.browLow = true; }
/** the wagon team: two work horses */
export const HORSES = [{ coat: COATS.bay, key: "bs1", cloth: "#5a3a26" }, { coat: COATS.chestnut, key: "bs2", cloth: "#5a3a26" }];
/** how far below a standing figure a kneeling one carries its head (metres) */
export const KNEEL_DROP = 0.4;

const SUc = 0.00216;
const tier = (d: number): [number, number, number] => d < 3.2 ? [1800, 3000, 3.0] : d < 6.5 ? [1080, 1800, 1.8] : d < 16 ? [480, 800, 0.8] : [240, 400, 0.4];

/** a big electric bulb, its screw base down (origin at the base's foot, about 0.37 m tall at scale 1). Flat colours and a
 *  dark rim of its own, like the cards: no light of the room falls on it */
const makeBulb = () => {
  const g = new THREE.Group();
  const add = (geo: THREE.BufferGeometry, col: string, y: number, back = false, x = 0, z = 0) => {
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: col, side: back ? THREE.BackSide : THREE.FrontSide, fog: false }));
    m.position.set(x, y, z); m.layers.set(NOINK); g.add(m); return m; };
  const INK = "#241a14";
  // the glass: a globe on a narrowing neck
  add(new THREE.SphereGeometry(0.125, 32, 24), "#fff3b0", 0.245); add(new THREE.SphereGeometry(0.135, 32, 24), INK, 0.245, true);
  add(new THREE.CylinderGeometry(0.09, 0.055, 0.07, 24), "#fff3b0", 0.125); add(new THREE.CylinderGeometry(0.1, 0.065, 0.07, 24), INK, 0.125, true);
  // the screw base: a metal collar with its thread, and the contact at the foot
  add(new THREE.CylinderGeometry(0.058, 0.058, 0.085, 24), "#9a9ea6", 0.052); add(new THREE.CylinderGeometry(0.068, 0.068, 0.09, 24), INK, 0.052, true);
  for (let k = 0; k < 3; k++) add(new THREE.TorusGeometry(0.06, 0.006, 8, 24), "#5a5e68", 0.028 + 0.025 * k).rotation.x = Math.PI / 2;
  add(new THREE.CylinderGeometry(0.022, 0.03, 0.022, 16), INK, 0.0);
  // the filament, drawn on the glass's face toward the camera (-z), and a highlight
  const fil = (x: number, y: number, len: number, a: number) => { add(new THREE.BoxGeometry(0.008, len, 0.008), "#c8601a", y, false, x, -0.127).rotation.z = a; };
  fil(0.028, 0.19, 0.11, -0.12); fil(-0.028, 0.19, 0.11, 0.12);
  for (let k = 0; k < 4; k++) fil(-0.027 + 0.018 * k, 0.255, 0.035, k % 2 ? 0.55 : -0.55);
  add(new THREE.SphereGeometry(0.022, 12, 8), "#ffffff", 0.3, false, 0.055, -0.105);
  return g;
};

class CardPool {
  list: THREE.Mesh[] = [];
  constructor(root: THREE.Object3D, tex: THREE.Texture, n: number, w: number, h: number, layer: number) {
    const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.4, side: THREE.DoubleSide, fog: false });
    for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.visible = false; m.layers.set(layer); m.renderOrder = 3; root.add(m); this.list.push(m); }
  }
  hide() { for (const m of this.list) m.visible = false; }
  put(k: number, p: V3, cam: THREE.Camera, spin: number, s: number, flat: boolean, w = 1) { const m = this.list[k]; if (!m) return; m.visible = true; m.position.set(...p);
    if (flat) m.quaternion.setFromEuler(new THREE.Euler(-Math.PI / 2, 0, spin)); else { m.quaternion.copy(cam.quaternion); m.rotateZ(spin); } m.scale.set(s * w, s, s); }
}

export class BsWorld {
  root = new THREE.Group();
  private pool = new Pool();
  private actors: Actor[] = []; private fxs: Fx[] = [];
  private hemi: THREE.HemisphereLight; private sun: THREE.DirectionalLight;
  private fog = new THREE.Fog("#2a2024", 80, 600); private bg = new THREE.Color();
  private road: RoadSet; private room: RoomSet;
  private buses: Bus[] = []; private modern: Bus[] = []; private truck = new Truck(); private wagon = new Wagon(); private cabin = new Cabin(); private hackcab = new HackCabin(); private sign = new THREE.Group();
  private grass: Grass; private horses: Horse[] = []; private v2 = new THREE.Vector3();
  private cards: Record<CardKind, CardPool>;
  private puffs: THREE.Sprite[] = [];
  private bulb!: THREE.Group;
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
    this.road = buildRoad(); this.room = buildRoom();
    R.add(this.road.group, this.room.group);
    this.grass = new Grass(this.road.group, this.road.turf, 0.8);
    for (let k = 0; k < 4; k++) { const b = new Bus("old" + k); b.g.visible = false; R.add(b.g); this.buses.push(b); }
    for (let k = 0; k < DEPOT.rows * DEPOT.cols + 1; k++) { const b = new Bus("new" + k, true); b.paint("yellow"); b.g.visible = false; R.add(b.g); this.modern.push(b); }
    for (const v of [this.truck, this.wagon, this.cabin, this.hackcab]) { v.g.visible = false; R.add(v.g); }
    // the BLUE BIRD lot sign: a board 2.8 x 0.7 m, its bottom edge at 2.7 m, on two posts that reach the ground
    { const S = this.sign, face = new THREE.MeshLambertMaterial({ map: nameTex("BLUE BIRD", "#22407a", "#f4e7c0") }), wood = new THREE.MeshLambertMaterial({ color: "#5a4030" });
      for (const ry of [0, Math.PI]) { const pl = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 0.7), face); pl.position.set(0, 3.05, ry ? 0.051 : -0.051); pl.rotation.y = ry ? 0 : Math.PI; S.add(pl); }
      { const bk = new THREE.Mesh(new THREE.BoxGeometry(2.86, 0.76, 0.1), wood); bk.position.set(0, 3.05, 0); bk.castShadow = true; S.add(bk); }
      for (const x of [-1.1, 1.1]) { const po = new THREE.Mesh(new THREE.BoxGeometry(0.12, 3.6, 0.12), wood); po.position.set(x, 1.7, 0.11); po.castShadow = true; po.receiveShadow = true; S.add(po); }
      S.visible = false; R.add(S); }
    this.cards = { paper: new CardPool(R, sheetTex(), 6, 0.24, 0.3, NOINK), form: new CardPool(R, formTex(), 3, 0.3, 0.38, NOINK), strip: new CardPool(R, stripCardTex(), 2, 0.12, 0.5, NOINK), bill: new CardPool(R, billTex(), 1, 0.3, 0.38, NOINK), tape: new CardPool(R, tapeTex(), 1, 1, 0.07, NOINK),
      sw0: new CardPool(R, swatchTex(0), 1, 0.3, 0.4, NOINK), sw1: new CardPool(R, swatchTex(1), 1, 0.3, 0.4, NOINK), sw2: new CardPool(R, swatchTex(2), 1, 0.3, 0.4, NOINK),
      // two board pages held up on a sheet, and the officials' two books
      pgEach: new CardPool(R, boardTex("each"), 1, 0.62, 0.42, NOINK), pgStds: new CardPool(R, boardTex("standards"), 1, 0.62, 0.42, NOINK), pgLaw: new CardPool(R, boardTex("law"), 1, 0.62, 0.42, NOINK),
      pgChrome: new CardPool(R, boardTex("chrome"), 1, 0.62, 0.42, NOINK), pgMinn: new CardPool(R, boardTex("minn"), 1, 0.62, 0.42, NOINK), pg1974: new CardPool(R, boardTex("y1974"), 1, 0.62, 0.42, NOINK), rules: new CardPool(R, rulesTex(), 2, 0.3, 0.4, NOINK) };
    this.bulb = makeBulb(); this.bulb.visible = false; R.add(this.bulb);
    const puffT = puffTex();
    for (let i = 0; i < 60; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffT, transparent: true, depthWrite: false, fog: false })); s.visible = false; s.layers.set(AFTERINK); R.add(s); this.puffs.push(s); }
    for (const h of HORSES) { const hr = new Horse(h.coat, 0, h.key, h.cloth); hr.western(); hr.rider(false, false); hr.g.visible = false; R.add(hr.g); this.horses.push(hr); }
  }

  private actor(i: number) { while (this.actors.length <= i) this.actors.push(new Actor(this.root)); return this.actors[i]; }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }

  /** pose the world for shot `id` (spec st) at frame f */
  update(_id: number, st: St3, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const t = f / FPS, light: Light = st.light, L = LP[light], set = SETOF[light];
    const c = st.cam;
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll);
    cam.fov = c.fov; cam.near = set === "room" ? 0.04 : 0.1; cam.far = 3600; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const focus = V(...(st.focus ?? c.look)), dist = cam.position.distanceTo(focus);
    cam.layers.enable(NOINK);
    // ---- lights ----
    const sunDir = this.v.set(...SUN[light]).normalize().clone();
    this.hemi.color.set(L.sky); this.hemi.groundColor.set(L.ground); this.hemi.intensity = L.hemiI;
    this.sun.color.set(L.sunCol); this.sun.intensity = L.sunI; this.sun.castShadow = L.sunI > 0;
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
    const R_ = this.road;
    R_.group.visible = set === "road"; this.room.group.visible = set === "room";
    if (set === "road") { for (const k of ["day", "dawn", "today"] as const) R_.skies[k].visible = (light === "road" ? "day" : light) === k; R_.depot.visible = light === "today"; R_.village.visible = !!st.village; this.grass.update(cam); }
    if (set === "room") { const Rm = this.room, kind = ROOMOF[light]!;
      for (const [k, g] of Object.entries(Rm.dress)) g.visible = k === kind;
      Rm.lamp.intensity = kind === "office" ? 12 * (1 + 0.03 * Math.sin(t * 7)) : 0; Rm.win.intensity = kind === "board" || kind === "strips" ? 6 : 11;
      Rm.ring.visible = !!st.ring;
      const pg = Rm.pages[st.page ?? "states"]; if (Rm.map.map !== pg) { Rm.map.map = pg; Rm.map.needsUpdate = true; } }
    // ---------------- vehicles ----------------
    this.buses.forEach((b, i) => { const q = st.buses?.find((x) => x.k === i); b.g.visible = !!q; if (!q) return; b.g.position.set(...q.p); b.g.rotation.set(0, q.yaw, 0); b.paint(q.paint); b.openDoor.visible = !!q.door; });
    this.modern.forEach((b, i) => { const q = st.modern?.find((x) => x.k === i); b.g.visible = !!q; if (!q) return; b.g.position.set(...q.p); b.g.rotation.set(0, q.yaw, 0); b.paint(q.paint ?? "yellow"); b.gear(!!q.flash, q.arm ?? 0, q.cross ?? 0); });
    this.cabin.g.visible = !!st.cabin; if (st.cabin) this.cabin.g.position.set(...st.cabin);
    this.hackcab.g.visible = !!st.hackcab; if (st.hackcab) this.hackcab.g.position.set(...st.hackcab);
    this.sign.visible = !!st.sign; if (st.sign) { this.sign.position.set(...st.sign); this.sign.rotation.set(0, st.signYaw ?? 0, 0); }
    this.truck.g.visible = !!st.truck; if (st.truck) { this.truck.g.position.set(...st.truck.p); this.truck.g.rotation.set(0, st.truck.yaw, 0); this.truck.body(st.truck.body ?? "stake"); }
    this.wagon.g.visible = !!st.wagon; if (st.wagon) { this.wagon.g.position.set(...st.wagon.p); this.wagon.g.rotation.set(0, st.wagon.yaw, 0); this.wagon.body(st.wagon.body ?? "box"); }
    // ---------------- props ----------------
    for (const p of Object.values(this.cards)) p.hide();
    this.bulb.visible = !!st.bulb; if (st.bulb) { this.bulb.position.set(...st.bulb.p); this.bulb.rotation.y = Math.atan2(st.bulb.p[0] - cam.position.x, st.bulb.p[2] - cam.position.z); this.bulb.scale.setScalar(st.bulb.s); }
    const cn: Record<string, number> = {};
    for (const cd of st.cards ?? []) { const k = cn[cd.kind] ?? 0; cn[cd.kind] = k + 1; this.cards[cd.kind].put(k, cd.p, cam, cd.spin, cd.s, !!cd.flat, cd.w); }
    this.puffs.forEach((s, i) => { const pf = st.puffs?.[i]; s.visible = !!pf; if (pf) { s.position.set(...pf.p); s.scale.setScalar(pf.s); const m2 = s.material as THREE.SpriteMaterial; m2.color.setRGB(...pf.c); m2.opacity = pf.a; m2.rotation = i * 1.7; m2.blending = pf.add ? THREE.AdditiveBlending : THREE.NormalBlending; } });

    // ---- cast ----
    this.frustum.setFromProjectionMatrix(this.m4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    const right = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0);
    const lightA = Math.round(Math.atan2(-sunDir.y, sunDir.dot(right)) / (Math.PI / 4)) * (Math.PI / 4);
    const blink = (seed: number) => { const n2 = Math.floor((t + seed * 0.37) / 2.3), ph = (t + seed * 0.37) - n2 * 2.3; return ph < 0.13 ? 1 : 0; };
    // ---- horses: each is posed on the ground; its rider is a side-view card set on the saddle ----
    const riders: Person3[] = [];
    this.horses.forEach((h, i) => { const q = st.horses?.find((x) => x.k === i); h.g.visible = !!q; if (!q) return;
      h.g.position.set(...q.p); h.g.rotation.set(0, q.yaw, 0); h.rider(!!q.rider, true);
      h.pose({ gait: q.gait, phase: q.phase, head: q.head });
      if (!q.rider) return;
      const fwd = V(Math.cos(q.yaw), 0, -Math.sin(q.yaw)), lz = V(Math.sin(q.yaw), 0, Math.cos(q.yaw)), toCam = cam.position.clone().sub(h.g.position).setY(0).normalize();
      const side = Math.sign(lz.dot(toCam)) || 1, screenR = fwd.dot(right) >= 0;
      const seat = h.saddle.getWorldPosition(this.v2).clone(), ow = OUT[q.rider.who] ?? OUT.man, up = rideUp(ow.o, "upright") * SUc;
      const base = seat.clone().addScaledVector(lz, side * 0.4).addScaledVector(fwd, RIDE_DX * SUc); base.y -= up;
      riders.push({ who: q.rider.who, p: [base.x, base.y, base.z], expr: q.rider.expr, ride: { pose: q.rider.pose ?? 0, mirror: !screenR, tilt: 0 } });
    });
    const people = [...(st.people ?? []), ...riders].map((q0) => { const w = OUT[q0.who] ?? OUT.man; return { q: w.o.moustache && q0.expr === "shock" ? { ...q0, expr: "nervous" as const } : q0, w }; });
    // someone lying down is left out of the framing measurements (their card is turned on its side); they are checked by eye
    this.lastPeople = people.map(({ q }) => ({ back: backTo(q, cam), name: q.who, p: (q.mode === "sit" ? [q.p[0], q.p[1] - 0.8, q.p[2]] : q.mode === "kneel" || q.mode === "kneel2" ? [q.p[0], q.p[1] - (q.mode === "kneel2" ? KNEEL_DROP + 0.08 : KNEEL_DROP), q.p[2]] : q.p) as V3, low: !!q.low || !!q.ride, extra: !!q.extra || !!q.side || !!q.ride, s: q.s ?? (OUT[q.who]?.o.build === "kid" ? 0.72 : 1), mode: q.mode, seated: !!q.seated, holds: !!q.hw?.length || !!q.side?.carry }));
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
        const kkey = `S|${w.key}|${q.expr}|${ph}|${bl}|${lt.toFixed(2)}|${carry ? carry.map((x) => Math.round(x / 12)).join(",") : ""}|${q.side.stride ?? 0.8}`;
        act.r = this.pool.req(kkey, cw, ch, kk, (p: Pen) => bodySide(p, w.o, { mode: "march", phase: ph, expr: q.expr, blink: bl, stride: q.side!.stride ?? 0.8, stomp: 0.4, light: lt, seed: w.seed, carry }));
      } else {
        let hr: [number, number] | undefined, hl: [number, number] | undefined;
        const give = (hc: [number, number]) => { if ((hc[0] >= 0 && !hr) || hl) hr = hc; else hl = hc; };
        for (const hwp of q.hw ?? []) give(onCard(V(...hwp)));
        const hk = hr || hl ? [hr, hl].flat().map((x) => (x ?? 9).toFixed(2)).join(",") : "";
        const eb = q.eyes ?? bl, kkey = `F|${w.key}|${q.expr}|${q.look ?? 0}|${(q.headTilt ?? 0).toFixed(2)}|${q.facing ?? 0}|${eb}|${q.wave ?? "-"}|${hk}|${q.march === undefined ? "" : Math.round(q.march * 12)}|${lt.toFixed(2)}|${q.mode ?? ""}|${back ? "B" : ""}|${(q.lean ?? 0).toFixed(1)}`;
        const hands = hr || hl ? { r: hr ? [300 + hr[0] / SUc, 975 - hr[1] / SUc] as [number, number] : undefined, l: hl ? [300 + hl[0] / SUc, 975 - hl[1] / SUc] as [number, number] : undefined } : undefined;
        act.r = this.pool.req(kkey, cw, ch, kk, (p: Pen) => bodyFront(p, w.o, { mode: q.mode ?? (q.march === undefined ? "stand" : "march"), phase: q.march === undefined ? undefined : Math.round(q.march * 12) / 12, expr: q.expr, look: q.look ?? 0, headTilt: q.headTilt ?? 0, facing: q.facing ?? 0, blink: eb, wave: hands ? undefined : q.wave, hands, light: lt, seed: w.seed, back, tilt: q.lean ?? 0 }));
      }
      act.mesh.visible = true;
      act.mesh.position.set(...q.p);
      act.mesh.rotation.set(0, Math.atan2(cam.position.x - q.p[0], cam.position.z - q.p[2]), q.ride ? q.ride.tilt ?? 0 : q.tilt ?? 0);
      act.mesh.scale.set((mirror ? -1 : 1) * ks, ks, 1);
      act.mesh.castShadow = false; act.mesh.receiveShadow = false;
      act.caster.visible = !q.air && !q.ride; act.caster.position.set(...q.p); act.caster.scale.copy(act.mesh.scale);
      act.caster.rotation.set(0, L.sunI <= 0 || LAMPLIT.has(light) ? Math.atan2(key[0] - q.p[0], key[2] - q.p[2]) : Math.atan2(sunDir.x, sunDir.z), 0);
    }
    for (let i = ai; i < this.actors.length; i++) this.actors[i].mesh.visible = this.actors[i].caster.visible = false;
    // ---- contact shadows ----
    const cc = set === "room" ? "#2a2420" : "#4a4436";
    let fi = 0;
    for (const { q } of people) {
      if (q.low || q.air || q.ride) continue;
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
      out.push(...screenChecks({ f, people: ppl, labels: f >= 0 ? this.labels : [], echoes: this.echoes, wide: true, frame: [1920, 1080] })); }
    const set = SETOF[st.light], ground = (x: number, z: number) => set === "road" ? roadY(x - SET.road[0], z) : -1e9;
    // nobody stands in a building or inside a vehicle (riders in a truck bed or a wagon box are marked air and checked by eye)
    if (set === "road") { const inV = (q: { p: V3 }, c: V3, yaw: number, x0: number, x1: number, hw: number) => { const dx = q.p[0] - c[0], dz = q.p[2] - c[2], lx = dx * Math.cos(yaw) - dz * Math.sin(yaw), lz = dx * Math.sin(yaw) + dz * Math.cos(yaw); return lx > x0 && lx < x1 && Math.abs(lz) < hw; };
      for (const q of st.people ?? []) { if (q.air) continue;
        if (BLOCKS.some(([x0, x1, z0, z1]) => q.p[0] > x0 && q.p[0] < x1 && q.p[2] > z0 && q.p[2] < z1)) out.push(`${q.who}: standing inside a building`);
        for (const b of [...(st.buses ?? []), ...(st.modern ?? [])]) if (inV(q, b.p, b.yaw, -5.7, 4.2, 1.25)) out.push(`${q.who}: standing inside a bus`);
        if (st.truck && inV(q, st.truck.p, st.truck.yaw, -2.9, 3.3, 1.05)) out.push(`${q.who}: standing inside the truck`);
        if (st.wagon && inV(q, st.wagon.p, st.wagon.yaw, -1.9, 4.7, 0.8)) out.push(`${q.who}: standing inside the wagon`); } }
    // everyone stands on the ground of their set (not sunk into it, not floating)
    if (set !== "room") for (const q of st.people ?? []) { if (q.air) continue; const g = ground(q.p[0], q.p[2]); if (Math.abs(q.p[1] - g) > 0.12) out.push(`${q.who}: ${(q.p[1] - g).toFixed(2)} m off the ground`); }
    // the camera under the ground: terrain is single-sided, so from below it vanishes and rocks float in the sky
    { const c = cam.position, g = ground(c.x, c.z); if (c.y < g + 0.3) out.push(`camera: under the ground (${(g - c.y).toFixed(1)} m)`); }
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
