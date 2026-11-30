// The Lost Dutchman world: four sets (lsets.ts), only the one in shot is switched on.
// Look: character look B (bridge/toon.ts) and the background rules: sets carry no ink line, every light has a source,
// characters cast real shadows (a shadow twin turned to the light).
// Posed per frame: the ore cart, the cars on the road (today), gold glints, the flood's height, horses with riders
// (hayes/horse.ts, upright stock seat), people, paper and map cards, puffs.
import * as THREE from "three";
import { V, Kit } from "../bridge/build";
import { Pen, bodyFront, bodySide, fxContact, Outfit, rideUp, RIDE_DX } from "../bridge/toon";
import { Horse, COATS } from "../hayes/horse";
import { LIGHTS, LOOK, LightPreset, WorldLook } from "../bridge/lights";
import { TONE, CHAR, untone } from "../bridge/shade";
import { NOINK, AFTERINK } from "../bridge/ink";
import { Pool, Actor, Fx } from "../bridge/cast";
import { puffTex, sheetTex } from "../frozen/paint";
import { V3, FPS, SET, BED, DESERT_SUN, DUSK_SUN, TOWN_SUN, CANYON_SUN, groundY, townY, canyonY } from "./place";
import { buildDesert, buildTown, buildRoom, buildCanyon, DesertSet, TownSet, RoomSet, CanyonSet, RoomKind, ROCKS } from "./lsets";
import { boardTex } from "./lpaint";
import type { St3, CardKind, Person3 } from "./story";
type Light = St3["light"];

const D = LIGHTS.day;
const LP: Record<Light, LightPreset> = {
  // the Sonoran desert at midday: hard sun, warm ground bounce, blue shade
  day: { ...D, fogNear: 300, fogFar: 2600, lit: [1.5, 1.38, 1.18], shade: [0.5, 0.43, 0.42], lift: [0.08, 0.065, 0.06], charTint: [1.03, 0.97, 0.92], sideTint: [0.92, 0.9, 0.94], hemiI: 0.62, sunI: 2.6, sunCol: "#fff0d4", sky: "#a8c8ea", ground: "#b89a72", fog: "#e2dccc" },
  // today: the same, a touch cleaner
  today: { ...D, fogNear: 320, fogFar: 2800, lit: [1.46, 1.38, 1.22], shade: [0.5, 0.44, 0.44], lift: [0.08, 0.065, 0.06], charTint: [1.02, 0.98, 0.94], sideTint: [0.92, 0.91, 0.95], hemiI: 0.64, sunI: 2.5, sunCol: "#fff4e2", sky: "#a8cbee", ground: "#b89a72", fog: "#e4e0d2" },
  // the desert at sunset: the face glows orange, long blue shadows
  dusk: { ...D, fogNear: 260, fogFar: 2400, lit: [1.5, 1.0, 0.7], shade: [0.38, 0.28, 0.34], lift: [0.06, 0.04, 0.05], charTint: [1.08, 0.92, 0.82], sideTint: [0.92, 0.84, 0.88], hemiI: 0.5, sunI: 2.2, sunCol: "#ffb070", sky: "#9a7a9a", ground: "#8a5a3a", fog: "#d8a888" },
  // Phoenix by day, and in the 1891 storm (flat grey light, rain)
  town: { ...D, fogNear: 260, fogFar: 2200, lit: [1.48, 1.36, 1.18], shade: [0.5, 0.43, 0.42], lift: [0.08, 0.065, 0.06], charTint: [1.03, 0.97, 0.92], sideTint: [0.92, 0.9, 0.94], hemiI: 0.62, sunI: 2.5, sunCol: "#fff0d4", sky: "#a8c8ea", ground: "#b09070", fog: "#e2dccc" },
  storm: { ...D, fogNear: 60, fogFar: 700, lit: [0.96, 0.98, 1.04], shade: [0.46, 0.48, 0.56], lift: [0.06, 0.07, 0.09], charTint: [0.96, 0.96, 1.0], sideTint: [0.9, 0.9, 0.95], hemiI: 0.95, sunI: 0.7, sunCol: "#d8dce4", sky: "#8a8e9a", ground: "#5a5048", fog: "#8a8c94" },
  // inside: the sickroom at night (the lamp), the store (the doorway), the newspaper office, the geologist's office
  sick: { ...D, fogNear: 30, fogFar: 200, lit: [0.98, 0.84, 0.62], shade: [0.24, 0.2, 0.22], lift: [0.04, 0.035, 0.05], charTint: [1.06, 0.95, 0.82], sideTint: [0.92, 0.85, 0.8], hemiI: 0.36, sunI: 0, sunCol: "#ffd8a0", sky: "#6a5040", ground: "#2a1e16", fog: "#120c0a" },
  store: { ...D, fogNear: 30, fogFar: 200, lit: [1.08, 1.0, 0.88], shade: [0.34, 0.31, 0.32], lift: [0.05, 0.05, 0.05], charTint: [1.03, 0.97, 0.9], sideTint: [0.92, 0.88, 0.86], hemiI: 0.6, sunI: 0, sunCol: "#ffffff", sky: "#c8b090", ground: "#5a4232", fog: "#2a2018" },
  news: { ...D, fogNear: 30, fogFar: 200, lit: [1.04, 1.0, 0.92], shade: [0.32, 0.31, 0.34], lift: [0.05, 0.05, 0.06], charTint: [1.02, 0.98, 0.93], sideTint: [0.92, 0.9, 0.9], hemiI: 0.6, sunI: 0, sunCol: "#ffffff", sky: "#c8c0b0", ground: "#6a5a48", fog: "#2a2420" },
  geo: { ...D, fogNear: 30, fogFar: 200, lit: [1.12, 1.1, 1.06], shade: [0.4, 0.4, 0.44], lift: [0.06, 0.06, 0.07], charTint: [1.0, 0.99, 0.97], sideTint: [0.93, 0.93, 0.94], hemiI: 0.7, sunI: 0, sunCol: "#ffffff", sky: "#e0e0dc", ground: "#8a7a68", fog: "#3a3a38" },
  // inside the range: the canyon by day (1931) and today
  canyon: { ...D, fogNear: 260, fogFar: 2200, lit: [1.48, 1.36, 1.18], shade: [0.5, 0.43, 0.42], lift: [0.08, 0.065, 0.06], charTint: [1.03, 0.97, 0.92], sideTint: [0.92, 0.9, 0.94], hemiI: 0.6, sunI: 2.5, sunCol: "#fff0d4", sky: "#a8c8ea", ground: "#a88a6a", fog: "#e0d6c6" },
  ctoday: { ...D, fogNear: 280, fogFar: 2400, lit: [1.46, 1.38, 1.22], shade: [0.5, 0.44, 0.44], lift: [0.08, 0.065, 0.06], charTint: [1.02, 0.98, 0.94], sideTint: [0.92, 0.91, 0.95], hemiI: 0.64, sunI: 2.5, sunCol: "#fff4e2", sky: "#a8cbee", ground: "#a88a6a", fog: "#e4e0d2" },
};
const LK: WorldLook = LOOK.day;
const BG: Record<Light, string> = { day: "#e2dccc", today: "#e4e0d2", dusk: "#d8a888", town: "#e2dccc", storm: "#8a8c94", sick: "#120c0a", store: "#2a2018", news: "#2a2420", geo: "#3a3a38", canyon: "#e0d6c6", ctoday: "#e4e0d2" };
const SUN: Record<Light, V3> = { day: DESERT_SUN, today: DESERT_SUN, dusk: DUSK_SUN, town: TOWN_SUN, storm: [0.2, 0.9, -0.3], sick: [0, 1, 0], store: [0, 1, 0], news: [0, 1, 0], geo: [0, 1, 0], canyon: CANYON_SUN, ctoday: CANYON_SUN };
type SetKey = "desert" | "town" | "room" | "canyon";
const SETOF: Record<Light, SetKey> = { day: "desert", today: "desert", dusk: "desert", town: "town", storm: "town", sick: "room", store: "room", news: "room", geo: "room", canyon: "canyon", ctoday: "canyon" };
const ROOMOF: Partial<Record<Light, RoomKind>> = { sick: "sick", store: "store", news: "news", geo: "geo" };
/** lamp-lit sets: characters take light from the point lights, their shadows fall from the key lamp */
const LAMPLIT = new Set<Light>(["sick", "store", "news", "geo"]);

// ---------------- cast ----------------
type Who = { o: Outfit; seed: number; key: string };
const who = (o: Outfit, seed: number, key: string): Who => ({ o, seed, key });
/** a prospector or miner of the 1880s-90s: work shirt, braces, the slouch hat (the wide "cowboy" hat in a dusty colour) */
const MINER = (jacket: string, extra: Partial<Outfit> = {}): Outfit => ({ jacket, pants: "#5a4a3a", boots: "#3a2a1e", hat: "cowboy", cap: "#7a6a52", buttons: jacket, skin: "#e8c4a0", shirt: "#d8ccb0", braces: "#3a2a1e", ...extra });
const OUT: Record<string, Who> = {
  // Jacob Waltz, the Dutchman: an old German prospector, white beard, battered dark hat, faded blue shirt
  waltz: who(MINER("#5a6a8a", { beard: "#ecebe6", moustache: "#f4f4f0", hair: "#e8e8e4", cap: "#4a3a2e", skin: "#e8c09a", pants: "#4a3e34" }), 701, "waltz"),
  // Julia Thomas: a Black woman in her late twenties who ran a business in Phoenix; dark dress, white apron collar
  julia: who({ jacket: "#5a3a4a", pants: "#3a2a34", boots: "#2a1e1a", hat: "hair", hair: "#1e1612", dress: "#6a3a4e", buttons: "#5a3a4a", skin: "#8a5a3e", shirt: "#f2ead8" }, 702, "julia"),
  // the Petrasch brothers who searched with her
  rhine: who(MINER("#8a5a3a", { moustache: "#6a4a30" }), 703, "rhine"), herman: who(MINER("#6a6a4a", { moustache: "#3a2a1a", skin: "#f0d2b0" }), 704, "herman"),
  // townsfolk of Phoenix, a customer at Julia's
  townA: who(MINER("#7a4a3a", { hat: "fedora", cap: "#5a4a3a" }), 710, "townA"), townB: who({ jacket: "#6a7a5a", pants: "#4a3a30", boots: "#2a1e1a", hat: "bonnet", cap: "#e8dcc4", dress: "#8a9a7a", buttons: "#6a7a5a", skin: "#f2d0ae" }, 711, "townB"),
  customer: who(MINER("#4a5a6a", { hat: "fedora", cap: "#3a3028", moustache: "#5a3a24" }), 712, "customer"),
  // Pierpont Bicknell, the writer: a town suit, a moustache, a straw boater would do; here a light fedora
  bicknell: who({ jacket: "#5a5048", pants: "#4a4038", boots: "#2a1e1a", hat: "fedora", cap: "#c8b48a", buttons: "#5a5048", skin: "#f0d2b0", shirt: "#f2ead8", tie: "#6a2a2a", moustache: "#5a3a24" }, 720, "bicknell"),
  // Adolph Ruth, 1931: an old man in a grey suit and fedora, white moustache, a cane; the two cowboys who packed him in
  ruth: who({ jacket: "#7a7a72", pants: "#6a6a62", boots: "#2a221c", hat: "fedora", cap: "#5a5248", buttons: "#7a7a72", skin: "#ecc8a6", shirt: "#e8e4d8", tie: "#3a3a4a", moustache: "#e8e8e4", hair: "#e0e0dc" }, 730, "ruth"),
  purnell: who(MINER("#8a3a2a", { pants: "#3a4a6a", cap: "#b08a5a" }), 731, "purnell"), keenan: who(MINER("#3a5a7a", { pants: "#3a4a6a", cap: "#c8a878", moustache: "#5a4030" }), 732, "keenan"),
  // miners at Goldfield, 1892-93
  miner1: who(MINER("#8a6a4a", { moustache: "#4a3020" }), 740, "miner1"), miner2: who(MINER("#5a5a6a", { skin: "#f0d2b0" }), 741, "miner2"), miner3: who(MINER("#7a3a2a", { moustache: "#2a1e14", skin: "#d8a880" }), 742, "miner3"),
  // searchers through the years: a prospector of 1900, a 1950s treasure hunter, hikers today
  pros: who(MINER("#6a5a3a", { beard: "#5a4a3a" }), 750, "pros"), hunter: who({ jacket: "#8a7a52", pants: "#6a5a42", boots: "#3a2a1e", hat: "fedora", cap: "#6a5a42", buttons: "#8a7a52", skin: "#f0d2b0", shirt: "#d8ccb0" }, 751, "hunter"),
  hiker: who({ jacket: "#d8502a", pants: "#4a4a52", boots: "#5a3a24", hat: "cap", cap: "#2a4a6a", buttons: "#d8502a", skin: "#f2d0ae", shirt: "#f2f2f2" }, 760, "hiker"),
  hiker2: who({ jacket: "#2a8ad8", pants: "#c8b890", boots: "#5a3a24", hat: "cowboy", cap: "#c8b48a", buttons: "#2a8ad8", skin: "#c89a72", shirt: "#f2f2f2" }, 761, "hiker2"),
  hiker3: who({ jacket: "#5a8a3a", pants: "#4a4a52", boots: "#5a3a24", hat: "hair", hair: "#3a2a1a", buttons: "#5a8a3a", skin: "#f2d4b8", shirt: "#f2f2f2" }, 762, "hiker3"),
  // the geologist (today): a field shirt, sun hat, a rock hammer
  geo: who({ jacket: "#c8b890", pants: "#6a6a5a", boots: "#5a3a24", hat: "cowboy", cap: "#e8dcc0", buttons: "#c8b890", skin: "#e8c4a0", shirt: "#f2f2f2", hair: "#5a3a24" }, 770, "geo"),
  // Dick Holmes, who walked out with the box
  holmes: who(MINER("#6a4a3a", { moustache: "#3a2a1a", hat: "fedora", cap: "#4a3a2e", skin: "#f0d2b0" }), 721, "holmes"),
  driver: who({ jacket: "#3a3a42", pants: "#3a3a42", boots: "#2a2a2a", hat: "hair", hair: "#2a1e14", buttons: "#3a3a42", skin: "#e8c4a0" }, 780, "driver"),
  man: who(MINER("#5a5a5a"), 799, "man"),
};
/** the horses: Ruth's packers, Julia's party, a miner's mule */
export const HORSES = [{ coat: COATS.bay, key: "h1" }, { coat: COATS.chestnut, key: "h2" }, { coat: COATS.grey, key: "h3" }, { coat: COATS.darkbay, key: "h4" }];

const SUc = 0.00216;
const tier = (d: number): [number, number, number] => d < 3.2 ? [1800, 3000, 3.0] : d < 6.5 ? [1080, 1800, 1.8] : d < 16 ? [480, 800, 0.8] : [240, 400, 0.4];
const newsTex = () => boardTex("news"), mapTex = () => boardTex("map");

/** camera-facing cut-out cards of one kind */
class CardPool {
  list: THREE.Mesh[] = [];
  constructor(root: THREE.Object3D, tex: THREE.Texture, n: number, w: number, h: number, layer: number) {
    const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.4, side: THREE.DoubleSide, fog: false });
    for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.visible = false; m.layers.set(layer); m.renderOrder = 3; root.add(m); this.list.push(m); }
  }
  hide() { for (const m of this.list) m.visible = false; }
  put(k: number, p: V3, cam: THREE.Camera, spin: number, s: number, flat: boolean) { const m = this.list[k]; if (!m) return; m.visible = true; m.position.set(...p);
    if (flat) m.quaternion.setFromEuler(new THREE.Euler(-Math.PI / 2, 0, spin)); else { m.quaternion.copy(cam.quaternion); m.rotateZ(spin); } m.scale.setScalar(s); }
}

export class LdWorld {
  root = new THREE.Group();
  private pool = new Pool();
  private actors: Actor[] = []; private fxs: Fx[] = [];
  private hemi: THREE.HemisphereLight; private sun: THREE.DirectionalLight;
  private fog = new THREE.Fog("#2a2024", 80, 600); private bg = new THREE.Color();
  private desert: DesertSet; private town: TownSet; private room: RoomSet; private canyon: CanyonSet;
  private horses: Horse[] = []; private v2 = new THREE.Vector3();
  private cards: Record<CardKind, CardPool>;
  private puffs: THREE.Sprite[] = [];
  private lastPeople: { name: string; p: V3; low: boolean; extra: boolean; s: number; bg: boolean }[] = [];
  private ray = new THREE.Raycaster();
  private frustum = new THREE.Frustum(); private m4 = new THREE.Matrix4(); private sph = new THREE.Sphere(); private v = new THREE.Vector3();

  constructor(kit: Kit) {
    void kit; const R = this.root;
    this.hemi = new THREE.HemisphereLight("#ffe9d0", "#5c4a44", 0.6);
    this.sun = new THREE.DirectionalLight("#fff0d6", 2.4);
    this.sun.castShadow = true; this.sun.shadow.mapSize.set(4096, 4096);
    R.add(this.hemi, this.sun, this.sun.target);
    this.desert = buildDesert(); this.town = buildTown(); this.room = buildRoom(); this.canyon = buildCanyon();
    R.add(this.desert.group, this.town.group, this.room.group, this.canyon.group);
    for (const h of HORSES) { const hr = new Horse(h.coat, 0, h.key, "#5a4a32"); hr.western(); hr.g.visible = false; R.add(hr.g); this.horses.push(hr); }
    // the gold glints play in every set
    for (const g of this.desert.glints) { this.desert.group.remove(g); R.add(g); }
    this.cards = { paper: new CardPool(R, sheetTex(), 12, 0.24, 0.3, NOINK), news: new CardPool(R, newsTex(), 2, 0.52, 0.35, NOINK), map: new CardPool(R, mapTex(), 4, 0.5, 0.32, NOINK) };
    const puffT = puffTex();
    for (let i = 0; i < 80; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffT, transparent: true, depthWrite: false, fog: false })); s.visible = false; s.layers.set(AFTERINK); R.add(s); this.puffs.push(s); }
  }

  private actor(i: number) { while (this.actors.length <= i) this.actors.push(new Actor(this.root)); return this.actors[i]; }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }

  /** pose the world for shot `id` (spec st) at frame f */
  update(_id: number, st: St3, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const t = f / FPS, light: Light = st.light, L = LP[light], set = SETOF[light];
    const c = st.cam;
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll);
    cam.fov = c.fov; cam.near = set === "room" ? 0.04 : 0.1; cam.far = 3200; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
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
    const flick = (k: number) => 1 + 0.1 * Math.sin(t * 9 + k) + 0.05 * Math.sin(t * 23 + 2 * k);

    // ---------------- the sets ----------------
    this.desert.group.visible = set === "desert"; this.town.group.visible = set === "town"; this.room.group.visible = set === "room"; this.canyon.group.visible = set === "canyon";
    if (set === "desert") { const Dz = this.desert, sk = light === "dusk" ? "dusk" : light === "today" ? "today" : "day", now = light === "today";
      for (const [k, m] of Object.entries(Dz.skies)) m.visible = k === sk;
      Dz.old.visible = !now; Dz.today.visible = now; Dz.drift(t);
      Dz.cart.visible = st.cart !== null; if (st.cart) { Dz.cart.position.set(...st.cart); }
      Dz.cars.forEach((c, i) => { const q = st.cars?.[i]; c.visible = !!q; if (q) { c.position.set(...q.p); c.rotation.y = q.dir > 0 ? Math.PI / 2 * 0 : Math.PI; } });
    }
    this.desert.glints.forEach((g, i) => { const q = st.glints?.[i]; g.visible = !!q; if (q) { g.position.set(...q[0]); const tw = 0.6 + 0.4 * Math.sin(t * 9 + i * 2.3); g.scale.setScalar(q[1] * tw); } });
    if (set === "town") { const Tw = this.town, sk = light === "storm" ? "storm" : "day";
      for (const [k, m] of Object.entries(Tw.skies)) m.visible = k === sk; for (const [k, m] of Object.entries(Tw.ranges)) m.visible = k === sk;
      Tw.flood.visible = st.flood !== undefined; if (st.flood !== undefined) Tw.flood.position.y = st.flood; Tw.drift(t); }
    if (set === "canyon") { const C = this.canyon; C.skies.day.visible = light === "canyon"; C.skies.today.visible = light === "ctoday"; C.camp.visible = !!st.camp; }
    if (set !== "room") this.room.box.visible = false;
    if (set === "room") { const Rm = this.room, kind = ROOMOF[light]!;
      for (const [k, g] of Object.entries(Rm.dress)) g.visible = k === kind;
      if (kind === "news" || kind === "geo") { Rm.board.map = Rm.boardTex[st.page ?? "chronicle"]; Rm.board.needsUpdate = true; }
      Rm.box.visible = st.box !== false && (kind === "sick" || !!st.boxAt); if (st.boxAt) Rm.box.position.set(...st.boxAt); else Rm.box.position.set(SET.room[0] + BED[0] - 0.15, 0, BED[2] - 0.05);
      Rm.lamp.intensity = light === "sick" ? 7 * flick(1) : 0; Rm.flame.h.scale.setScalar(0.48 * flick(2));
      Rm.win.intensity = light === "store" ? 10 : light === "news" ? 9 : light === "geo" ? 12 : 0; Rm.drift(t); }
    for (const p of Object.values(this.cards)) p.hide();
    const cn: Record<string, number> = {};
    for (const cd of st.cards ?? []) { const k = cn[cd.kind] ?? 0; cn[cd.kind] = k + 1; this.cards[cd.kind].put(k, cd.p, cam, cd.spin, cd.s, !!cd.flat); }
    this.puffs.forEach((s, i) => { const pf = st.puffs?.[i]; s.visible = !!pf; if (pf) { s.position.set(...pf.p); s.scale.setScalar(pf.s); const m2 = s.material as THREE.SpriteMaterial; m2.color.setRGB(...pf.c); m2.opacity = pf.a; m2.rotation = i * 1.7; m2.blending = pf.add ? THREE.AdditiveBlending : THREE.NormalBlending; } });

    // ---- cast ----
    this.frustum.setFromProjectionMatrix(this.m4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    const right = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0);
    const lightA = Math.round(Math.atan2(-sunDir.y, sunDir.dot(right)) / (Math.PI / 4)) * (Math.PI / 4);
    const blink = (seed: number) => { const n2 = Math.floor((t + seed * 0.37) / 2.3), ph = (t + seed * 0.37) - n2 * 2.3; return ph < 0.13 ? 1 : 0; };
    // ---- horses: each is posed on the ground; its rider is a side-view card set on the saddle (upright stock seat) ----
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
    this.lastPeople = people.map(({ q }) => ({ name: q.who, p: q.p, low: !!q.low || !!q.ride, extra: !!q.extra || !!q.side || !!q.ride, s: q.s ?? (OUT[q.who]?.o.build === "kid" ? 0.72 : 1), bg: !!q.extra }));
    const key = st.key ?? [focus.x, focus.y + 2.2, focus.z - 1.5] as V3;
    let ai = 0;
    for (const { q, w } of people) {
      if (!this.frustum.intersectsSphere(this.sph.set(this.v.set(q.p[0], q.p[1] + 1.1, q.p[2]), 3.5))) continue;
      const d = cam.position.distanceTo(this.v.set(q.p[0], q.p[1] + 1.2, q.p[2]));
      const [cw, ch, kk] = tier(d), act = this.actor(ai++), bl = blink(w.seed), ks = q.s ?? (w.o.build === "kid" ? 0.72 : 1);
      const o3 = V(...q.p), nx = cam.position.x - q.p[0], nz2 = cam.position.z - q.p[2], nl2 = Math.hypot(nx, nz2) || 1, n3 = V(nx / nl2, 0, nz2 / nl2), crs = V(n3.z, 0, -n3.x);
      const onCard = (wp: THREE.Vector3): [number, number] => { const dir = wp.clone().sub(cam.position), tt = o3.clone().sub(cam.position).dot(n3) / dir.dot(n3), pc = cam.position.clone().addScaledVector(dir, tt); return [pc.clone().sub(o3).dot(crs) / ks, (pc.y - q.p[1]) / ks]; };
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
        const kkey = `F|${w.key}|${q.expr}|${q.look ?? 0}|${(q.headTilt ?? 0).toFixed(2)}|${q.facing ?? 0}|${bl}|${q.wave ?? "-"}|${hk}|${q.march === undefined ? "" : Math.round(q.march * 12)}|${lt.toFixed(2)}|${q.mode ?? ""}`;
        const hands = hr || hl ? { r: hr ? [300 + hr[0] / SUc, 975 - hr[1] / SUc] as [number, number] : undefined, l: hl ? [300 + hl[0] / SUc, 975 - hl[1] / SUc] as [number, number] : undefined } : undefined;
        act.r = this.pool.req(kkey, cw, ch, kk, (p: Pen) => bodyFront(p, w.o, { mode: q.mode ?? (q.march === undefined ? "stand" : "march"), phase: q.march === undefined ? undefined : Math.round(q.march * 12) / 12, expr: q.expr, look: q.look ?? 0, headTilt: q.headTilt ?? 0, facing: q.facing ?? 0, blink: bl, wave: hands ? undefined : q.wave, hands, light: lt, seed: w.seed }));
      }
      act.mesh.visible = true;
      act.mesh.position.set(...q.p);
      act.mesh.rotation.set(0, Math.atan2(cam.position.x - q.p[0], cam.position.z - q.p[2]), q.tilt ?? 0);
      act.mesh.scale.set((mirror ? -1 : 1) * ks, ks, 1);
      act.mesh.castShadow = false; act.mesh.receiveShadow = false;
      act.caster.visible = !q.air; act.caster.position.set(...q.p); act.caster.scale.copy(act.mesh.scale);
      act.caster.rotation.set(0, L.sunI <= 0 || LAMPLIT.has(light) ? Math.atan2(key[0] - q.p[0], key[2] - q.p[2]) : Math.atan2(sunDir.x, sunDir.z), 0);
    }
    for (let i = ai; i < this.actors.length; i++) this.actors[i].mesh.visible = this.actors[i].caster.visible = false;
    // ---- contact shadows ----
    const cc = set === "room" ? "#2a2420" : "#6a5440";
    let fi = 0;
    for (const { q } of people) {
      if (q.low || q.air || q.ride || q.mode === "sit") continue;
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
  qa(st: St3, cam: THREE.PerspectiveCamera): string[] {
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
    }
    // anyone whose head is behind scenery (a boulder, a wall) from the camera: half-hidden people read as buried
    for (const q of this.lastPeople) {
      if (q.bg) continue;
      const hc = V(q.p[0], q.p[1] + 1.45 * q.s, q.p[2]); p.copy(hc).project(cam); if (p.z > 1 || Math.abs(p.x) > 1 || Math.abs(p.y) > 1) continue;
      const dir = hc.clone().sub(cam.position), dist = dir.length();
      this.ray.set(cam.position, dir.normalize()); this.ray.far = dist; this.ray.camera = cam; this.ray.layers.set(0); this.ray.layers.enable(NOINK);
      const hit = this.ray.intersectObject(this.root, true).find((h) => { const m = h.object as THREE.Mesh, mat = m.material as THREE.Material; if (!m.isMesh) return false; let o: THREE.Object3D | null = m; while (o) { if (!o.visible) return false; o = o.parent; }
        return !(Array.isArray(mat) ? false : mat.transparent || (mat as THREE.Material & { alphaTest?: number }).alphaTest > 0 || mat.colorWrite === false); });
      if (hit && hit.distance < dist - 0.6) out.push(`${q.name}: behind scenery (${(dist - hit.distance).toFixed(1)} m in front of the face)`);
    }
    // nobody walks or rides through a rock: feet (or a horse's body) inside a boulder that stands above the ground there
    { const set = SETOF[st.light], rocks = set ? ROCKS[set] ?? [] : [];
      const inRock = (x: number, y: number, z: number, pad: number) => rocks.find(([rx, ry, rz, r]) => Math.hypot(x - rx, z - rz) < r * 0.8 + pad && ry + r * 0.6 > y + 0.15);
      for (const q of this.lastPeople) { if (q.low) continue; const hit = inRock(q.p[0], q.p[1], q.p[2], 0.2); if (hit) out.push(`${q.name}: walking through a rock (${hit[3].toFixed(1)} m boulder)`); }
      for (const h of st.horses ?? []) { const f = V(Math.cos(h.yaw), 0, -Math.sin(h.yaw));
        for (const d of [-1.1, 0, 1.1]) { const hit = inRock(h.p[0] + f.x * d, h.p[1], h.p[2] + f.z * d, 0.35); if (hit) { out.push(`horse ${h.k}: through a rock (${hit[3].toFixed(1)} m boulder)`); break; } } } }
    // the camera under the ground: terrain is single-sided, so from below it vanishes and rocks float in the sky
    { const c = cam.position, set = SETOF[st.light], g = set === "desert" ? groundY(c.x - SET.desert[0], c.z) : set === "town" ? townY(c.x - SET.town[0], c.z) : set === "canyon" ? canyonY(c.x - SET.canyon[0], c.z) : -1e9;
      if (c.y < g + 0.3) out.push(`camera: under the ground (${(g - c.y).toFixed(1)} m)`); }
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
      if (hit && hit.distance < dist - r) out.push(`${name}: hidden behind something ${(dist - hit.distance).toFixed(2)} m in front of it`);
    }
    return out;
  }
}
