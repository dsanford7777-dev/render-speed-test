// The Bomber Mountain world: four sets (bsets.ts), only the one in shot is switched on.
// Look: character look B (bridge/toon.ts) and the background rules: sets carry no ink line, every light has a source,
// characters cast real shadows (a shadow twin turned to the light), grass near the camera on every lawn.
// Posed per frame: the B-17 (and two parked ones), the search plane, the wreck on the ridge (paint state, the glint),
// horses with riders (hayes/horse.ts, upright stock seat), cattle, people, paper cards and puffs.
import * as THREE from "three";
import { V, Kit } from "../bridge/build";
import { Pen, bodyFront, bodySide, fxContact, Outfit, rideUp, RIDE_DX } from "../bridge/toon";
import { Horse, COATS } from "../hayes/horse";
import { LIGHTS, LOOK, LightPreset, WorldLook } from "../bridge/lights";
import { TONE, CHAR, untone } from "../bridge/shade";
import { NOINK, AFTERINK } from "../bridge/ink";
import { Pool, Actor, Fx } from "../bridge/cast";
import { Grass } from "../bridge/grass";
import { M } from "../frozen/fsets";
import { puffTex, sheetTex } from "../frozen/paint";
import { V3, FPS, SET, PEAK_SUN, FIELD_SUN, SKY_SUN, WRECK_X, WRECK_Z, fineY, peakY, fieldY, BRIDGE } from "./place";
import { buildPeak, buildField, buildRoom, buildSky, PeakSet, FieldSet, RoomSet, SkySet, RoomKind, PEAK_ROCKS } from "./bsets";
import { boardTex, cartoonTex } from "./bpaint";
import { B17, Cub, Wreck } from "./b17";
import { Cow } from "./cow";
import type { St3, CardKind, Person3 } from "./story";
type Light = St3["light"];

const D = LIGHTS.day;
const LP: Record<Light, LightPreset> = {
  // the Bighorns on a clear August day: high sun, crisp blue shade, thin air
  alpine: { ...D, fogNear: 220, fogFar: 2200, lit: [1.4, 1.32, 1.16], shade: [0.42, 0.47, 0.64], lift: [0.06, 0.06, 0.1], charTint: [1.02, 0.98, 0.94], sideTint: [0.9, 0.9, 0.96], hemiI: 0.66, sunI: 2.4, sunCol: "#fff2dc", sky: "#9cc2ea", ground: "#6a6a58", fog: "#c8d8e6" },
  // the 1944 summer search: the same, a little hazier
  search: { ...D, fogNear: 180, fogFar: 1800, lit: [1.36, 1.3, 1.16], shade: [0.44, 0.48, 0.64], lift: [0.06, 0.07, 0.1], charTint: [1.02, 0.98, 0.94], sideTint: [0.9, 0.9, 0.96], hemiI: 0.68, sunI: 2.2, sunCol: "#fff0d8", sky: "#a4c4e6", ground: "#6a6a58", fog: "#ccd8e4" },
  // winter on the ridge: overcast, flat light, snow
  winter: { ...D, fogNear: 60, fogFar: 700, lit: [1.1, 1.12, 1.18], shade: [0.56, 0.6, 0.7], lift: [0.08, 0.09, 0.12], charTint: [0.98, 0.98, 1.02], sideTint: [0.92, 0.93, 0.98], hemiI: 0.95, sunI: 0.8, sunCol: "#e8eef6", sky: "#b8c2d0", ground: "#8a8e96", fog: "#a8b2c0" },
  // the ridge at night: no moon, starlight and the cloud glow (readable blue, the plane's own lights)
  night: { ...D, fogNear: 120, fogFar: 1400, lit: [0.5, 0.58, 0.92], shade: [0.14, 0.18, 0.36], lift: [0.03, 0.04, 0.09], charTint: [0.8, 0.86, 1.04], sideTint: [0.76, 0.8, 0.98], hemiI: 0.42, sunI: 0.9, sunCol: "#9ab0e8", sky: "#4a5a8e", ground: "#22283e", fog: "#10162e", charShade: 0.8 },
  // today: bright and clear
  today: { ...D, fogNear: 240, fogFar: 2400, lit: [1.38, 1.32, 1.2], shade: [0.44, 0.48, 0.66], lift: [0.06, 0.06, 0.1], charTint: [1.01, 0.99, 0.96], sideTint: [0.9, 0.91, 0.96], hemiI: 0.68, sunI: 2.35, sunCol: "#fff4e4", sky: "#98c0ea", ground: "#6a6a58", fog: "#cadcea" },
  // Pendleton at four in the afternoon, and at dusk (nine at night in June: the last of the sunset)
  afternoon: { ...D, fogNear: 260, fogFar: 2200, lit: [1.42, 1.3, 1.12], shade: [0.44, 0.46, 0.6], lift: [0.06, 0.06, 0.09], charTint: [1.03, 0.98, 0.92], sideTint: [0.9, 0.9, 0.95], hemiI: 0.64, sunI: 2.4, sunCol: "#fff0d4", sky: "#a6c8e4", ground: "#8a7a58", fog: "#dcdcd4" },
  dusk: { ...D, fogNear: 200, fogFar: 1800, lit: [1.18, 0.86, 0.72], shade: [0.3, 0.27, 0.42], lift: [0.05, 0.04, 0.08], charTint: [1.06, 0.92, 0.86], sideTint: [0.9, 0.84, 0.9], hemiI: 0.55, sunI: 1.7, sunCol: "#ffb070", sky: "#8a6a8a", ground: "#4a3a3a", fog: "#9a7a7a" },
  // in the air over the clouds: dusk, and the moonless night
  skydusk: { ...D, fogNear: 300, fogFar: 2200, lit: [1.3, 1.02, 0.86], shade: [0.36, 0.34, 0.5], lift: [0.06, 0.05, 0.09], charTint: [1.04, 0.94, 0.88], sideTint: [0.9, 0.86, 0.92], hemiI: 0.7, sunI: 2.0, sunCol: "#ffc088", sky: "#9a8aaa", ground: "#e0b0a0", fog: "#e8b4a0" },
  skynight: { ...D, fogNear: 200, fogFar: 2000, lit: [0.52, 0.6, 0.95], shade: [0.15, 0.19, 0.38], lift: [0.03, 0.04, 0.1], charTint: [0.82, 0.88, 1.04], sideTint: [0.78, 0.82, 0.98], hemiI: 0.6, sunI: 0.5, sunCol: "#9ab0e8", sky: "#3a4a7e", ground: "#4a5680", fog: "#0e1530", charShade: 0.8 },
  // inside: the cockpit (panel glow), the radio room (desk lamp), the operations office, the parlour, the museum
  cockpit: { ...D, fogNear: 30, fogFar: 200, lit: [0.62, 0.86, 0.7], shade: [0.12, 0.16, 0.2], lift: [0.03, 0.05, 0.05], charTint: [0.86, 1.02, 0.92], sideTint: [0.8, 0.9, 0.86], hemiI: 0.3, sunI: 0, sunCol: "#8affb0", sky: "#2a3a4a", ground: "#101410", fog: "#06080c" },
  radio: { ...D, fogNear: 30, fogFar: 200, lit: [0.92, 0.82, 0.64], shade: [0.24, 0.21, 0.22], lift: [0.04, 0.04, 0.05], charTint: [1.05, 0.96, 0.84], sideTint: [0.92, 0.86, 0.8], hemiI: 0.4, sunI: 0, sunCol: "#ffe0a8", sky: "#6a5a48", ground: "#2a2018", fog: "#120e0c" },
  ops: { ...D, fogNear: 30, fogFar: 200, lit: [1.08, 1.04, 0.96], shade: [0.34, 0.33, 0.36], lift: [0.05, 0.05, 0.06], charTint: [1.02, 0.98, 0.94], sideTint: [0.92, 0.9, 0.9], hemiI: 0.62, sunI: 0, sunCol: "#ffffff", sky: "#c8c0b0", ground: "#6a5a48", fog: "#2a2420" },
  parlour: { ...D, fogNear: 30, fogFar: 200, lit: [1.02, 0.96, 0.86], shade: [0.3, 0.28, 0.3], lift: [0.05, 0.05, 0.05], charTint: [1.03, 0.97, 0.9], sideTint: [0.92, 0.88, 0.86], hemiI: 0.56, sunI: 0, sunCol: "#ffffff", sky: "#c8b8a0", ground: "#5a4a38", fog: "#2a2220" },
  museum: { ...D, fogNear: 30, fogFar: 200, lit: [1.12, 1.1, 1.06], shade: [0.4, 0.4, 0.44], lift: [0.06, 0.06, 0.07], charTint: [1.0, 0.99, 0.97], sideTint: [0.93, 0.93, 0.94], hemiI: 0.7, sunI: 0, sunCol: "#ffffff", sky: "#e0e0dc", ground: "#8a7a68", fog: "#3a3a38" },
};
const LK: WorldLook = LOOK.day;
const BG: Record<Light, string> = { alpine: "#c8d8e6", search: "#ccd8e4", winter: "#a8b2c0", night: "#0a0e22", today: "#cadcea", afternoon: "#dcdcd4", dusk: "#6a5060", skydusk: "#e8b4a0", skynight: "#080c20",
  cockpit: "#06080c", radio: "#120e0c", ops: "#2a2420", parlour: "#2a2220", museum: "#3a3a38" };
const SUN: Record<Light, V3> = { alpine: PEAK_SUN, search: PEAK_SUN, winter: [0.2, 0.9, -0.3], night: [-0.3, 0.6, -0.74], today: [0.38, 0.6, -0.7], afternoon: [-0.5, 0.55, -0.67], dusk: FIELD_SUN, skydusk: SKY_SUN, skynight: [-0.3, 0.7, -0.6],
  cockpit: [0, 1, 0], radio: [0, 1, 0], ops: [0, 1, 0], parlour: [0, 1, 0], museum: [0, 1, 0] };
type SetKey = "peak" | "field" | "room" | "sky";
const SETOF: Record<Light, SetKey> = { alpine: "peak", search: "peak", winter: "peak", night: "peak", today: "peak", afternoon: "field", dusk: "field", skydusk: "sky", skynight: "sky",
  cockpit: "room", radio: "room", ops: "room", parlour: "room", museum: "room" };
const ROOMOF: Partial<Record<Light, RoomKind>> = { cockpit: "cockpit", radio: "radio", ops: "ops", parlour: "parlour", museum: "museum" };
/** lamp-lit sets: characters take light from the point lights, their shadows fall from the key lamp */
const LAMPLIT = new Set<Light>(["cockpit", "radio", "ops", "parlour", "museum"]);

// ---------------- cast (1943 airmen, 1945 cowboys and the recovery party, today) ----------------
type Who = { o: Outfit; seed: number; key: string };
const who = (o: Outfit, seed: number, key: string): Who => ({ o, seed, key });
/** an officer of the Army Air Forces, 1943: the brown A-2 leather jacket, khaki trousers, the crush cap */
const OFF = (extra: Partial<Outfit> = {}): Outfit => ({ jacket: "#6a4428", pants: "#9a8a62", boots: "#3a2a1e", hat: "visor", cap: "#5a5236", band: "#3a2e1e", buttons: "#6a4428", skin: "#f0d2b0", shirt: "#c8b890", tie: "#6a5a3a", ...extra });
/** an enlisted airman: olive flight jacket, khaki, the garrison cap */
const ENL = (extra: Partial<Outfit> = {}): Outfit => ({ jacket: "#5a5a3a", pants: "#9a8a62", boots: "#3a2a1e", hat: "cap", cap: "#6a6440", buttons: "#5a5a3a", skin: "#f0d2b0", shirt: "#c8b890", ...extra });
/** a cowboy of 1945: work shirt, denim, the wide hat */
const RANCH = (jacket: string, extra: Partial<Outfit> = {}): Outfit => ({ jacket, pants: "#3a4a6a", boots: "#3a2a1e", hat: "cowboy", cap: "#b08a5a", buttons: jacket, skin: "#e8c4a0", shirt: "#e8dcc4", ...extra });
/** a soldier of the recovery party, 1945: khaki shirt, the garrison cap */
const SOL = (extra: Partial<Outfit> = {}): Outfit => ({ jacket: "#a8946a", pants: "#8a7a56", boots: "#3a2a1e", hat: "cap", cap: "#8a7a56", buttons: "#a8946a", skin: "#f0d2b0", shirt: "#a8946a", tie: "#6a5a3a", ...extra });
const OUT: Record<string, Who> = {
  // the crew (the four officers, six sergeants); Billy Ronaghan the pilot, Tony Tilotta the co-pilot, Lewis Shepard
  ronaghan: who(OFF({ hair: "#3a2a1a", skin: "#f2d4b4" }), 601, "ronaghan"), tilotta: who(OFF({ skin: "#e8c09a", hair: "#1a1410" }), 602, "tilotta"),
  phillips: who(OFF({ skin: "#f0d2b0" }), 603, "phillips"), suppes: who(OFF({ skin: "#f4d8bc", cap: "#5a5236" }), 604, "suppes"),
  hinds: who(ENL({ skin: "#ecc8a6" }), 605, "hinds"), shepard: who(ENL({ skin: "#f2d0ae" }), 606, "shepard"), newburn: who(ENL({ skin: "#e8c4a0" }), 607, "newburn"),
  miller: who(ENL({ skin: "#f0d0b0" }), 608, "miller"), bell: who(ENL({ skin: "#f2d4b8" }), 609, "bell"), penick: who(ENL({ skin: "#e4bc96" }), 610, "penick"),
  // the radio operator at Casper, an officer in the operations office, the forest supervisor (Forest Service green)
  radioman: who(ENL({ jacket: "#8a7a56", buttons: "#8a7a56", shirt: "#a8946a", tie: "#6a5a3a" }), 620, "radioman"),
  officer: who(OFF({ jacket: "#7a6a4a", buttons: "#7a6a4a", moustache: "#5a4030" }), 621, "officer"),
  ranger: who({ jacket: "#4a5a3a", pants: "#4a5a3a", boots: "#3a2a1e", hat: "cowboy", cap: "#8a7454", buttons: "#4a5a3a", skin: "#eec6a2", shirt: "#c8b890", tie: "#3a3022", moustache: "#6a4a30" }, 622, "ranger"),
  // the two cowboys, Berl Bader and Albert Kirkpatrick
  bader: who(RANCH("#7a3a2a", { cap: "#a07a4a", moustache: "#5a4030" }), 630, "bader"), kirk: who(RANCH("#3a5a7a", { cap: "#c8a878", skin: "#f0d2b0" }), 631, "kirk"),
  // the recovery party: soldiers and local hikers
  sol1: who(SOL(), 640, "sol1"), sol2: who(SOL({ skin: "#e8c4a0" }), 641, "sol2"), sol3: who(SOL({ skin: "#f2d4b8", moustache: "#6a4a30" }), 642, "sol3"),
  capt: who(OFF({ jacket: "#a8946a", buttons: "#a8946a", shirt: "#a8946a" }), 643, "capt"),
  hiker1: who(RANCH("#5a6a3a", { hat: "fedora", cap: "#5a4a3a" }), 644, "hiker1"), hiker2: who(RANCH("#8a5a3a", { hat: "fedora", cap: "#3a3028", skin: "#f0d2b0" }), 645, "hiker2"),
  // a mother at home (long-form), a hiker and a museum visitor today
  mother: who({ jacket: "#5a6a8a", pants: "#3a3040", boots: "#2a221c", hat: "hair", hair: "#6a4a2e", dress: "#6a7a9a", buttons: "#5a6a8a", skin: "#f5d6b8" }, 650, "mother"),
  hiker: who({ jacket: "#d8502a", pants: "#4a4a52", boots: "#5a3a24", hat: "cap", cap: "#2a4a6a", buttons: "#d8502a", skin: "#f2d0ae", shirt: "#f2f2f2" }, 660, "hiker"),
  visitor: who({ jacket: "#2a8ad8", pants: "#c8b890", boots: "#f2f2f2", hat: "hair", hair: "#3a2a1a", buttons: "#2a8ad8", skin: "#e8c4a0", shirt: "#f2f2f2" }, 661, "visitor"),
  man: who(RANCH("#5a5a5a"), 699, "man"),
  // long-form: Ronaghan as a New York City policeman before the war, his two older brothers in uniform
  ronacop: who({ jacket: "#22304e", pants: "#22304e", boots: "#1a1614", hat: "visor", cap: "#1c2640", band: "#101420", buttons: "#c8a23a", skin: "#f2d4b4", hair: "#3a2a1a", shirt: "#dfe4ea", tie: "#141a2a" }, 670, "ronacop"),
  bro1: who(ENL({ skin: "#f0d0ae", hair: "#3a2a1a", moustache: "#3a2a1a" }), 671, "bro1"), bro2: who(OFF({ skin: "#ecccaa", hair: "#2a1e14", jacket: "#5a3a22", buttons: "#5a3a22" }), 672, "bro2"),
  // the pilots in their oxygen masks (night, high up)
  ronaghanM: who(OFF({ hair: "#3a2a1a", skin: "#f2d4b4", bandana: "#5a6656" }), 601, "ronaghanM"), tilottaM: who(OFF({ skin: "#e8c09a", hair: "#1a1410", bandana: "#5a6656" }), 602, "tilottaM"),
  // Tilotta's wife Elsie and their little boy; Vaughn Miller's sweetheart Ruth; the historian (today)
  elsie: who({ jacket: "#8a4a5a", pants: "#3a3040", boots: "#2a221c", hat: "hair", hair: "#1e1610", dress: "#9a5a6a", buttons: "#8a4a5a", skin: "#ecc8a4" }, 673, "elsie"),
  boy: who({ jacket: "#4a6a9a", pants: "#5a4a3a", boots: "#3a2a1e", hat: "hair", hair: "#1e1610", buttons: "#4a6a9a", skin: "#ecc8a4", build: "kid" }, 674, "boy"),
  ruth: who({ jacket: "#3a7a6a", pants: "#3a3040", boots: "#2a221c", hat: "hair", hair: "#b07a3a", dress: "#4a8a7a", buttons: "#3a7a6a", skin: "#f5d8bc" }, 675, "ruth"),
  historian: who({ jacket: "#6a3a7a", pants: "#2a2a34", boots: "#2a221c", hat: "hair", hair: "#7a5a3a", dress: "#6a3a7a", buttons: "#6a3a7a", skin: "#f0cfae", glasses: true }, 676, "historian"),
};
export const CREW = ["ronaghan", "tilotta", "phillips", "suppes", "hinds", "shepard", "newburn", "miller", "bell", "penick"];
/** the horses: the two cowboys', four of the recovery party's */
export const HORSES = [{ coat: COATS.bay, key: "hb" }, { coat: COATS.chestnut, key: "hk" }, { coat: COATS.grey, key: "h3" }, { coat: COATS.darkbay, key: "h4" }, { coat: COATS.bay, key: "h5" }, { coat: COATS.black, key: "h6" }];

const SUc = 0.00216;
const tier = (d: number): [number, number, number] => d < 3.2 ? [1800, 3000, 3.0] : d < 6.5 ? [1080, 1800, 1.8] : d < 16 ? [480, 800, 0.8] : [240, 400, 0.4];
const newsTex = () => boardTex("news"), teleTex = () => boardTex("telegram");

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

export class BmWorld {
  root = new THREE.Group();
  private pool = new Pool();
  private actors: Actor[] = []; private fxs: Fx[] = [];
  private hemi: THREE.HemisphereLight; private sun: THREE.DirectionalLight;
  private fog = new THREE.Fog("#2a2024", 80, 600); private bg = new THREE.Color();
  private peak: PeakSet; private field: FieldSet; private room: RoomSet; private sky: SkySet;
  private grassP: Grass; private grassF: Grass;
  private planes: B17[] = []; private cub: Cub; wreck: Wreck; private dishes = new THREE.Group(); private bridge = new THREE.Group(); private sapling = new THREE.Group();
  private horses: Horse[] = []; private cows: Cow[] = []; private v2 = new THREE.Vector3();
  private cards: Record<CardKind, CardPool>;
  private puffs: THREE.Sprite[] = [];
  private lastPeople: { name: string; p: V3; low: boolean; extra: boolean; s: number }[] = [];
  private ray = new THREE.Raycaster();
  private frustum = new THREE.Frustum(); private m4 = new THREE.Matrix4(); private sph = new THREE.Sphere(); private v = new THREE.Vector3();

  constructor(kit: Kit) {
    void kit; const R = this.root;
    this.hemi = new THREE.HemisphereLight("#ffe9d0", "#5c4a44", 0.6);
    this.sun = new THREE.DirectionalLight("#fff0d6", 2.4);
    this.sun.castShadow = true; this.sun.shadow.mapSize.set(4096, 4096);
    R.add(this.hemi, this.sun, this.sun.target);
    this.peak = buildPeak(); this.field = buildField(); this.room = buildRoom(); this.sky = buildSky();
    R.add(this.peak.group, this.field.group, this.room.group, this.sky.group);
    this.grassP = new Grass(this.peak.group, this.peak.turf); this.grassF = new Grass(this.field.group, this.field.turf);
    for (let i = 0; i < 3; i++) { const p = new B17(); p.g.visible = false; R.add(p.g); this.planes.push(p); }
    this.cub = new Cub(); this.cub.g.visible = false; R.add(this.cub.g);
    this.wreck = new Wreck((x, z) => fineY(WRECK_X + x, WRECK_Z + z)); this.wreck.g.position.set(SET.peak[0] + WRECK_X, 0, WRECK_Z); this.peak.group.add(this.wreck.g);
    for (const h of HORSES) { const hr = new Horse(h.coat, 0, h.key, "#5a4a32"); hr.western(); hr.g.visible = false; R.add(hr.g); this.horses.push(hr); }
    // cattle: Herefords and Angus (cow.ts)
    for (let i = 0; i < 12; i++) { const c = new Cow(i % 3 === 0 ? "angus" : "hereford"); c.g.visible = false; R.add(c.g); this.cows.push(c); }
    this.cards = { paper: new CardPool(R, sheetTex(), 12, 0.24, 0.3, NOINK), news: new CardPool(R, newsTex(), 2, 0.52, 0.35, NOINK), cartoon: new CardPool(R, cartoonTex(), 2, 0.24, 0.3, NOINK), telegram: new CardPool(R, teleTex(), 2, 0.3, 0.2, NOINK) };
    // long-form extras: a stack of new dishes on the parlour's side table; a plank bridge washed out by a flooded creek
    { const g = this.dishes, ox = SET.room[0], top = 0.70;
      const plate = new THREE.MeshLambertMaterial({ color: "#f4f1e8" }), rim = new THREE.MeshLambertMaterial({ color: "#2f5a9a" });
      for (let i = 0; i < 6; i++) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.11, 0.018, 24), i % 2 ? plate : rim); m.position.set(ox - 0.47, top + 0.012 + i * 0.02, 1.78); g.add(m); }
      for (const [dx, dz] of [[0.14, -0.12], [0.2, 0.06]]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.035, 0.08, 16), plate); c.position.set(ox - 0.4 + dx, top + 0.04, 1.8 + dz); g.add(c);
        const b = new THREE.Mesh(new THREE.TorusGeometry(0.025, 0.007, 6, 12), plate); b.position.set(ox - 0.4 + dx - 0.05, top + 0.045, 1.8 + dz); b.rotation.y = Math.PI / 2; g.add(b); }
      g.visible = false; R.add(g); }
    { const g = this.bridge, [bx, , bz] = BRIDGE, wood = new THREE.MeshLambertMaterial({ color: "#7a5a3a" }), dark = new THREE.MeshLambertMaterial({ color: "#4a3422" });
      const water = new THREE.Mesh(new THREE.PlaneGeometry(9, 60), new THREE.MeshLambertMaterial({ color: "#7a6448" })); water.rotation.x = -Math.PI / 2; water.position.set(bx, peakY(bx - SET.peak[0], bz) + 0.08, bz); g.add(water);
      const foam = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 60), new THREE.MeshLambertMaterial({ color: "#c8bca8" })); foam.rotation.x = -Math.PI / 2; foam.position.set(bx + 0.6, water.position.y + 0.01, bz); g.add(foam);
      const y0 = water.position.y + 1.2;
      // the two ends still standing on the banks, the middle gone; one plank section tipped into the water
      for (const sgn of [-1, 1]) { const deck = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.14, 2.0), wood); deck.position.set(bx + sgn * 4.8, y0, bz); deck.rotation.z = -sgn * 0.06; g.add(deck);
        for (const dz of [-0.9, 0.9]) { const post = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.2, 0.18), dark); post.position.set(bx + sgn * 3.6, y0 - 0.9, bz + dz); g.add(post);
          const rail = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.1, 0.1), dark); rail.position.set(bx + sgn * 4.8, y0 + 0.75, bz + dz); g.add(rail);
          const up = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.8, 0.12), dark); up.position.set(bx + sgn * 3.6, y0 + 0.4, bz + dz); g.add(up); } }
      const fallen = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.14, 1.9), wood); fallen.position.set(bx + 0.6, water.position.y + 0.25, bz + 2.6); fallen.rotation.set(0.25, 0.5, 0.35); g.add(fallen);
      const stub = new THREE.Mesh(new THREE.BoxGeometry(0.2, 1.4, 0.2), dark); stub.position.set(bx - 0.4, water.position.y + 0.3, bz - 0.6); stub.rotation.z = 0.5; g.add(stub);
      g.visible = false; this.peak.group.add(g); }
    { const g = this.sapling, bark = new THREE.MeshLambertMaterial({ color: "#5a3e26" }), nd = new THREE.MeshLambertMaterial({ color: "#3e7a3a" }), soil = new THREE.MeshLambertMaterial({ color: "#5a4632" });
      const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.035, 0.3, 8), bark); tr.position.y = 0.15; g.add(tr);
      for (const [y, r, h] of [[0.32, 0.2, 0.34], [0.5, 0.14, 0.28], [0.64, 0.08, 0.2]]) { const c = new THREE.Mesh(new THREE.ConeGeometry(r, h, 10), nd); c.position.y = y; g.add(c); }
      const mound = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.36, 0.08, 14), soil); mound.position.y = 0.02; g.add(mound);
      g.visible = false; R.add(g); }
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
    this.sun.color.set(L.sunCol); this.sun.intensity = L.sunI; this.sun.castShadow = L.sunI > 0 && light !== "skynight";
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
    this.sapling.visible = set === "peak" && !!st.sapling; if (st.sapling) this.sapling.position.set(...st.sapling);
    this.peak.group.visible = set === "peak"; this.field.group.visible = set === "field"; this.room.group.visible = set === "room"; this.sky.group.visible = set === "sky";
    if (set === "peak") { const P = this.peak, sk = light === "night" ? "night" : light === "winter" ? "winter" : light === "today" ? "today" : "day";
      for (const [k, m] of Object.entries(P.skies)) m.visible = k === sk;
      this.bridge.visible = !!st.bridge;
      P.snowHeavy.visible = st.snow === "heavy"; P.snowLight.visible = st.snow === "light"; P.camp.visible = !!st.camp; P.plaque.visible = !!st.plaque;
      P.water.U.uSun.value.set(...SUN[light]); P.drift(t); this.grassP.update(cam);
      const w = this.wreck; w.g.visible = !!st.wreck; if (st.wreck) { w.skin(st.wreck); w.glint(st.glint ?? 0, st.glintSize ?? 6, cam); } }
    if (set === "field") { const F = this.field; F.skies.day.visible = light === "afternoon"; F.skies.dusk.visible = light === "dusk"; F.lamps.visible = light === "dusk"; this.grassF.update(cam); }
    if (set === "sky") { const S = this.sky; S.skies.dusk.visible = light === "skydusk"; S.skies.night.visible = light === "skynight"; S.drift(t); }
    if (set === "room") { const Rm = this.room, kind = ROOMOF[light]!;
      for (const [k, g] of Object.entries(Rm.dress)) g.visible = k === kind;
      this.dishes.visible = kind === "parlour" && !!st.dishes;
      if (kind === "ops") { Rm.board.map = Rm.boardTex[st.page ?? "route"]; Rm.board.needsUpdate = true; }
      Rm.lamp.intensity = light === "radio" ? 9 * flick(1) * 0.95 : 0; Rm.panelGlow.intensity = light === "cockpit" ? 6 : 0;
      Rm.win.intensity = light === "ops" ? 10 : light === "parlour" ? 9 : light === "museum" ? 12 : 0; Rm.drift(t); }
    // ---------------- planes ----------------
    this.planes.forEach((p, i) => { const q = st.planes?.[i]; p.g.visible = !!q; if (q) p.pose(q, t); });
    this.cub.g.visible = !!st.cub; if (st.cub) this.cub.pose(st.cub.p, st.cub.yaw, st.cub.bank ?? 0, t);
    for (const p of Object.values(this.cards)) p.hide();
    const cn: Record<string, number> = {};
    for (const cd of st.cards ?? []) { const k = cn[cd.kind] ?? 0; cn[cd.kind] = k + 1; this.cards[cd.kind].put(k, cd.p, cam, cd.spin, cd.s, !!cd.flat); }
    this.puffs.forEach((s, i) => { const pf = st.puffs?.[i]; s.visible = !!pf; if (pf) { s.position.set(...pf.p); s.scale.setScalar(pf.s); const m2 = s.material as THREE.SpriteMaterial; m2.color.setRGB(...pf.c); m2.opacity = pf.a; m2.rotation = i * 1.7; m2.blending = pf.add ? THREE.AdditiveBlending : THREE.NormalBlending; } });
    // cattle
    this.cows.forEach((cw, i) => { const q = st.cows?.[i]; cw.g.visible = !!q; if (!q) return; cw.g.position.set(...q.p); cw.g.rotation.set(0, q.yaw, 0); cw.pose(q.gait === "walk" || q.gait === "trot", q.phase ?? i * 0.37, (q.head ?? -0.6) < -0.3 ? 1 : 0.15); });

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
    this.lastPeople = people.map(({ q }) => ({ name: q.who, p: q.p, low: !!q.low || !!q.ride, extra: !!q.extra || !!q.side || !!q.ride, s: q.s ?? (OUT[q.who]?.o.build === "kid" ? 0.72 : 1) }));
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
    const cc = set === "room" ? "#2a2420" : "#5a5440";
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
    // ---- Daniel, Nov 29 (posted Bomber long-form): a man walking through the rocks, the plane flying into and through the mountain ----
    const set = SETOF[st.light], ground = (x: number, z: number) => set === "peak" ? peakY(x - SET.peak[0], z) : set === "field" ? fieldY(x - SET.field[0], z) : -1e9;
    if (set === "peak") {
      const inRock = (x: number, y: number, z: number, pad: number) => PEAK_ROCKS.find(([rx, ry, rz, r]) => Math.hypot(x - rx, z - rz) < r * 0.8 + pad && ry + r * 0.6 > y + 0.15);
      for (const q of this.lastPeople) { if (q.low) continue; const hit = inRock(q.p[0], q.p[1], q.p[2], 0.2); if (hit) out.push(`${q.name}: walking through a rock (${hit[3].toFixed(1)} m boulder)`); }
      for (const h of st.horses ?? []) { const f = V(Math.cos(h.yaw), 0, -Math.sin(h.yaw)); for (const d of [-1.1, 0, 1.1]) { const hit = inRock(h.p[0] + f.x * d, h.p[1], h.p[2] + f.z * d, 0.35); if (hit) { out.push(`horse ${h.k}: through a rock`); break; } } }
      (st.cows ?? []).forEach((c, i) => { if (inRock(c.p[0], c.p[1], c.p[2], 0.5)) out.push(`cow ${i}: through a rock`); });
    }
    // planes: any part (nose, tail, wing tips, belly, fin) under the ground means it is flying through the mountain
    if (set === "peak" || set === "field") {
      const pts: [string, THREE.Object3D, [number, number, number][]][] = [];
      this.planes.forEach((pl, i) => { if (pl.g.visible) pts.push([i ? `parked B-17 ${i}` : "the B-17", pl.body, [[11, 0, 0], [-12.5, 0, 0], [-12, 3.6, 0], [0, -1, 0], [-1, 0.6, 15.8], [-1, 0.6, -15.8], [6, 0, 7], [6, 0, -7]]]); });
      if (this.cub.g.visible) pts.push(["the search plane", this.cub.g, [[1.6, 0, 0], [-4, 0, 0], [0, 0.6, 5.3], [0, 0.6, -5.3], [0, -0.9, 0]]]);
      for (const [name, o, list] of pts) { o.updateMatrixWorld(true); let worst = 0;
        for (const q of list) { const w = V(...q).applyMatrix4(o.matrixWorld), g = ground(w.x, w.z); worst = Math.max(worst, g - w.y); }
        if (worst > 0.2) out.push(`${name}: inside the mountain (${worst.toFixed(1)} m under the ground)`); }
    }
    // the camera under the ground: terrain is single-sided, so from below it vanishes and rocks float in the sky
    { const c = cam.position, g = ground(c.x, c.z); if (c.y < g + 0.3) out.push(`camera: under the ground (${(g - c.y).toFixed(1)} m)`); }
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
