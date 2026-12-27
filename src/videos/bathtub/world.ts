// The Bathtub world: four sets (tsets.ts), only the one in shot is switched on: the coast (Bathtub's beach on Wassaw Sound, by day or
// night, with the cockpit high above it), Hunter AFB (runway and hangar), the cut-away of the sound's floor, and one office
// dressed three ways. Look: character look B (bridge/toon.ts); sets carry no ink line, aircraft and boats keep theirs.
// People are flat cards with contact shadows only.
import * as THREE from "three";
import { V, Kit } from "../bridge/build";
import { Pen, bodyFront, bodySide, fxContact, Outfit, sideSitUp, LOOK as TLOOK } from "../bridge/toon";
import { LIGHTS, LOOK, LightPreset, WorldLook } from "../bridge/lights";
import { TONE, CHAR, untone } from "../bridge/shade";
import { NOINK } from "../bridge/ink";
import { Pool, Actor, Fx } from "../bridge/cast";
import { screenChecks, labelEchoes, QaPerson, Rect } from "../bridge/checks";
import { V3, FPS, SUN, groundY, SetKey } from "./place";
import { buildCoast, buildBase, buildCut, buildBed, buildRoom, CoastSet, BaseSet, CutSet, BedSet, RoomSet, RoomKind } from "./tsets";
import { receiptTex, letter66Tex, lostTex } from "./tpaint";
import { letterTex } from "./spaint";
import { newsTubTex, confessTex, journalTex, noticeTex, billTex, refbookTex } from "./bpaint";
import type { St3, CardKind, Person3, Light } from "./story";
import { ITEMS, CAPTION_MUTE } from "./story";
import { words } from "./timeline";
import { buildProp, FgKind } from "./tprops";
/** is this person seen from behind? Their `heading` (the way they face, a yaw: 0 = +z) points away from the camera */
export const backTo = (q: Person3, cam: THREE.Camera) => { if (q.heading === undefined || q.side) return false;
  const dx = q.p[0] - cam.position.x, dz = q.p[2] - cam.position.z, d = Math.hypot(dx, dz) || 1; return (dx * Math.sin(q.heading) + dz * Math.cos(q.heading)) / d > 0.2; };

const D = LIGHTS.day;
const ROOMP = (sky: string, lit: [number, number, number] = [1.1, 1.06, 0.98]): LightPreset => ({ ...D, fogNear: 30, fogFar: 200, lit, shade: [0.4, 0.39, 0.4], lift: [0.06, 0.06, 0.065], charTint: [1.02, 0.98, 0.94], sideTint: [0.92, 0.9, 0.9], hemiI: 0.8, sunI: 0, sunCol: "#ffffff", sky, ground: "#6a5a48", fog: "#2a2420" });
const SNOW: LightPreset = { ...D, fogNear: 220, fogFar: 1400, lit: [1.24, 1.2, 1.14], shade: [0.56, 0.58, 0.66], lift: [0.07, 0.075, 0.09], charTint: [1.02, 0.99, 0.95], sideTint: [0.9, 0.9, 0.95], hemiI: 0.78, sunI: 2.0, sunCol: "#fff0dc", sky: "#b0c6da", ground: "#c8ccd4", fog: "#dfe4ea" };
const NIGHT: LightPreset = { ...D, fogNear: 60, fogFar: 600, lit: [0.7, 0.78, 1.04], shade: [0.32, 0.36, 0.56], lift: [0.05, 0.055, 0.1], charTint: [0.92, 0.94, 1.04], sideTint: [0.86, 0.88, 1.0], hemiI: 0.62, sunI: 0.9, sunCol: "#b8c8ff", sky: "#4a5a8e", ground: "#4a5468", fog: "#1e2a4e", charShade: 0.84 };
const AUTUMN: LightPreset = { ...SNOW, lit: [1.22, 1.16, 1.06], shade: [0.5, 0.5, 0.56], sky: "#a8bcd0", ground: "#7a7a5a", fog: "#d4dae0", hemiI: 0.72 };
const NIGHTSEA: LightPreset = { ...NIGHT, fogNear: 300, fogFar: 2400, fog: "#18244a", sky: "#4a5a8e", ground: "#2a3450" };
const LP: Record<Light, LightPreset> = {
  coastN: NIGHTSEA, coastD: { ...SNOW, fogNear: 300, fogFar: 2600, sky: "#b0c6da", ground: "#c8bea0", fog: "#cfdbe4" }, today: { ...SNOW, fogNear: 300, fogFar: 2600, lit: [1.28, 1.22, 1.12], sky: "#b0c6da", ground: "#c8bea0", fog: "#cfdbe4" },
  baseN: { ...NIGHTSEA, fogFar: 1600 }, baseD: { ...AUTUMN, fogNear: 300, fogFar: 2000 }, cut: { ...SNOW, fogNear: 200, fogFar: 1600, sunI: 1.2, hemiI: 0.9 }, bed: { ...SNOW, fogNear: 3, fogFar: 30, sunI: 0.9, hemiI: 0.95, lit: [1.08, 1.16, 1.1], sunCol: "#d8fff0", sky: "#7ab8b0", ground: "#6a5a40", fog: "#1a443c" }, cockpit: { ...NIGHTSEA, lit: [0.86, 0.9, 1.08], hemiI: 0.8 },
  af58: ROOMP("#e8e0cc", [1.12, 1.08, 1.0]), pent: ROOMP("#d8dce4", [1.1, 1.08, 1.06]), brief: ROOMP("#e8e0d0", [1.12, 1.08, 1.02]),
  tub42: ROOMP("#f0d8b0", [1.14, 1.06, 0.96]), wh50: ROOMP("#e8e8e4", [1.14, 1.1, 1.04]), news17: ROOMP("#e8e4d4", [1.12, 1.1, 1.02]), hall52: ROOMP("#ece0cc", [1.14, 1.08, 1.0]), parlor: ROOMP("#ece0c8", [1.12, 1.08, 1.0]),
};
const LK: WorldLook = LOOK.day;
const BG: Record<Light, string> = { coastN: "#18244a", coastD: "#cfdbe4", today: "#cfdbe4", baseN: "#18244a", baseD: "#d4dae0", cut: "#cfdbe4", bed: "#2f5650", cockpit: "#18244a", af58: "#2a2420", pent: "#2a2420", brief: "#2a2420", tub42: "#2a2420", wh50: "#2a2420", news17: "#2a2420", hall52: "#2a2420", parlor: "#2a2420" };
const SETOF: Record<Light, SetKey> = { coastN: "coast", coastD: "coast", today: "coast", cockpit: "coast", baseN: "base", baseD: "base", cut: "cut", bed: "bed", af58: "room", pent: "room", brief: "room", tub42: "room", wh50: "room", news17: "room", hall52: "room", parlor: "room" };
const LAMPLIT = (l: Light) => SETOF[l] === "room";

// ---------------- cast ----------------
type Who = { o: Outfit; seed: number; key: string };
const who = (o: Outfit, seed: number, key: string): Who => ({ o, seed, key });
const H = (o: Partial<Outfit>) => ({ noParting: true, hairTop: 0.15, browY: 15, browLevel: true, ...o });
const FED = (cap: string) => ({ hat: "fedora", cap, hatLevel: true, browUnderBrim: true });
const AFB = "#3a4a6e"; // Air Force blue
const VIS = (cap: string, band: string) => ({ hat: "visor", cap, band, hatLevel: true, browUnderBrim: true });
export const OUT: Record<string, Who> = {
  // Howard Richardson: a sage flight suit; in the cockpit a white flight helmet, elsewhere bare brown hair (same face)
  rich: who(H({ jacket: "#7a7e5a", pants: "#7a7e5a", boots: "#2a2420", hat: "hair", hair: "#5a3e24", moustache: "#4a3018", browCol: "#4a3018", skin: "#eec4a0", buttons: "#5e6246", sleeve: "#7a7e5a", shirt: "#7a7e5a" }) as Outfit, 9101, "rich"),
  richH: who({ jacket: "#7a7e5a", pants: "#7a7e5a", boots: "#2a2420", hat: "m1", cap: "#eeeee6", skin: "#eec4a0", hair: "#5a3e24", moustache: "#4a3018", buttons: "#5e6246", sleeve: "#7a7e5a", shirt: "#7a7e5a" } as Outfit, 9101, "richH"),
  // the fighter pilot under his parachute: an orange-brown flight jacket, a grey helmet
  stewart: who({ jacket: "#8a5a32", pants: "#6a6a52", boots: "#2a2420", hat: "m1", cap: "#a8acb2", skin: "#f0caa4", hair: "#3a2a1e", buttons: "#8a5a32", sleeve: "#8a5a32", shirt: "#8a5a32" } as Outfit, 9102, "stewart"),
  // the Air Force officer (the service's voice): blue uniform, a blue peaked cap with a dark band, grey at the temples
  afoff: who({ jacket: AFB, pants: AFB, boots: "#141418", ...VIS("#3a4a6e", "#1e2638"), skin: "#f0caa4", hair: "#7a726a", buttons: "#c8a040", sleeve: AFB, shirt: "#a8b8d0", tie: "#1e2638" } as Outfit, 9103, "afoff"),
  // the general who pins the medal: blue, a peaked cap with a gold band, a grey moustache
  general: who({ jacket: "#33415e", pants: "#33415e", boots: "#141418", ...VIS("#33415e", "#c8a040"), skin: "#eec4a0", hair: "#8e8a86", moustache: "#8e8a86", buttons: "#e0c060", sleeve: "#33415e", shirt: "#a8b8d0", tie: "#1e2638" } as Outfit, 9104, "general"),
  // the Pentagon official (1966): a charcoal suit, balding, glasses
  howard: who(H({ jacket: "#3e3e44", pants: "#34343a", boots: "#141418", hat: "balding", hair: "#5a4a3a", browCol: "#4a3a2a", skin: "#f0caa4", buttons: "#3e3e44", shirt: "#f4f0e6", tie: "#6a2a22", sleeve: "#3e3e44", glasses: true }) as Outfit, 9105, "howard"),
  // Navy sailors (1958): blue dungaree shirts, white caps, each his own hair and face
  sail1: who({ jacket: "#5a7aa8", pants: "#2e3a5a", boots: "#1e1e22", hat: "cap", cap: "#f4f4ee", skin: "#eec4a0", hair: "#3a2a1e", buttons: "#5a7aa8", sleeve: "#5a7aa8", shirt: "#5a7aa8" } as Outfit, 9106, "sail1"),
  sail2: who({ jacket: "#6a88b4", pants: "#2e3a5a", boots: "#1e1e22", hat: "cap", cap: "#f4f4ee", skin: "#d8a882", hair: "#1e1612", buttons: "#6a88b4", sleeve: "#6a88b4", shirt: "#6a88b4" } as Outfit, 9107, "sail2"),
  sail3: who({ jacket: "#56769e", pants: "#2e3a5a", boots: "#1e1e22", hat: "cap", cap: "#f4f4ee", skin: "#f2cca8", hair: "#8a5a2e", buttons: "#56769e", sleeve: "#56769e", shirt: "#56769e" } as Outfit, 9108, "sail3"),
  // Derek Duke (2004): a retired pilot in a khaki fishing shirt and an olive cap, a grey moustache
  duke: who({ jacket: "#b8a47a", pants: "#4a5060", boots: "#2a2420", hat: "cap", cap: "#5a6a4a", skin: "#eec4a0", hair: "#8e8a86", moustache: "#8e8a86", buttons: "#b8a47a", sleeve: "#b8a47a", shirt: "#b8a47a" } as Outfit, 9109, "duke"),
  // the Air Force survey scientist (2004-05): a white lab coat over a blue shirt, dark hair, glasses
  sci: who(H({ jacket: "#eeeee8", pants: "#3a4050", boots: "#2a2a2e", hat: "hair", hair: "#2a1e16", browCol: "#2a1e16", skin: "#d8a882", buttons: "#d8d8d0", shirt: "#7a9ac8", tie: "#2a3a6a", sleeve: "#eeeee8", glasses: true }) as Outfit, 9110, "sci"),
  // today: a beach walker in a coral shirt and a straw hat
  walker: who({ jacket: "#e07a5a", pants: "#c8b48a", boots: "#6a4a2e", hat: "fedora", cap: "#e0c88a", hatLevel: true, browUnderBrim: true, skin: "#eec4a0", hair: "#6a4a2a", buttons: "#e07a5a", sleeve: "#e07a5a", shirt: "#e07a5a" } as Outfit, 9111, "walker"),
  // the Bathtub local at the end: a sun-tanned man in a brown work shirt and khakis, bare brown hair (no hat for a label to touch), a shovel in hand
  local: who(H({ jacket: "#8a5e38", pants: "#a89868", boots: "#4a3a2a", hat: "hair", hair: "#4a3020", browCol: "#4a3020", skin: "#d8a47a", buttons: "#6a4428", sleeve: "#8a5e38", shirt: "#8a5e38" }) as Outfit, 9113, "local"),
  walker2: who(H({ jacket: "#5aa88a", pants: "#3a4a5a", boots: "#6a4a2e", hat: "hair", hair: "#2a1e16", browCol: "#2a1e16", skin: "#c8946e", buttons: "#5aa88a", sleeve: "#5aa88a", shirt: "#5aa88a" }) as Outfit, 9112, "walker2"),
  // ---- Bathtub cast ----
  // the cabinetmaker of the made-up story (1842): shirt sleeves, a brown waistcoat, a leather apron colour, a flat cap
  cabinet: who({ jacket: "#7a5a3a", pants: "#4a4038", boots: "#2a1e18", hat: "cap", cap: "#5a4a3a", skin: "#eec4a0", hair: "#6a4a2a", buttons: "#c8a040", sleeve: "#e8e0cc", shirt: "#e8e0cc" } as Outfit, 9201, "cabinet"),
  // a worker reinforcing the floor: a blue work shirt, braces, bare sandy hair
  worker: who(H({ jacket: "#5a7a9a", pants: "#4a4038", boots: "#2a1e18", hat: "hair", hair: "#a87a4a", browCol: "#7a5432", skin: "#f0caa4", buttons: "#5a7a9a", sleeve: "#5a7a9a", shirt: "#5a7a9a", braces: "#4a3020" }) as Outfit, 9202, "worker"),
  // the doctor of the story: a black frock coat, a tall black hat, grey side whiskers and moustache
  doctor: who({ jacket: "#26262c", pants: "#3a3a40", boots: "#141418", hat: "tophat", cap: "#1e1e22", hatLevel: true, browUnderBrim: true, skin: "#eec4a0", hair: "#8e8a86", moustache: "#8e8a86", buttons: "#c8c8c0", sleeve: "#26262c", shirt: "#f4f0e6", tie: "#141418" } as Outfit, 9203, "doctor"),
  // the town officer nailing up the ban: a dark green coat, a broad brown hat
  crier: who({ jacket: "#3a5a3a", pants: "#c8b890", boots: "#2a1e18", hat: "broad", cap: "#5a3e24", hatLevel: true, browUnderBrim: true, skin: "#e8bc96", hair: "#4a3020", buttons: "#d8b04a", sleeve: "#3a5a3a", shirt: "#f0ead8" } as Outfit, 9204, "crier"),
  // H. L. Mencken (1917): a brown three-piece suit, dark hair, clean shaven, a dark tie
  mencken: who(H({ jacket: "#6a5038", pants: "#5a4430", boots: "#2a1e18", hat: "hair", hair: "#3a2a1e", browCol: "#3a2a1e", skin: "#f0c8a2", buttons: "#4a3424", sleeve: "#6a5038", shirt: "#f4f0e6", tie: "#7a2a22" }) as Outfit, 9205, "mencken"),
  // Mencken in 1926: the same man, a grey suit, greying hair
  mencken26: who(H({ jacket: "#6a6a6e", pants: "#5a5a5e", boots: "#2a1e18", hat: "hair", hair: "#6a5e54", browCol: "#4a3e34", skin: "#f0c8a2", buttons: "#4a4a4e", sleeve: "#6a6a6e", shirt: "#f4f0e6", tie: "#7a2a22" }) as Outfit, 9205, "mencken26"),
  // the Virginia tax collector (1843): a grey coat, a low round brown hat, spectacles
  taxman: who({ jacket: "#7a7a72", pants: "#5a564e", boots: "#2a1e18", hat: "roundhat", cap: "#5a3e24", hatLevel: true, browUnderBrim: true, skin: "#eec4a0", hair: "#5a4030", buttons: "#3a3a3e", sleeve: "#7a7a72", shirt: "#f0ead8", glasses: true } as Outfit, 9206, "taxman"),
  // Millard Fillmore: a black frock coat, a white shirt and black stock, swept grey-brown hair, clean shaven
  fillmore: who(H({ jacket: "#22222a", pants: "#2e2e36", boots: "#141418", hat: "hair", hair: "#9a8e80", browCol: "#6a5e50", skin: "#f0caa4", buttons: "#22222a", sleeve: "#22222a", shirt: "#f6f2e8", tie: "#141418" }) as Outfit, 9207, "fillmore"),
  // a 1920 newspaper reader: a tan suit, a grey fedora
  reader: who({ jacket: "#b89a6a", pants: "#8a7450", boots: "#3a2a1e", hat: "fedora", cap: "#6a6a70", hatLevel: true, browUnderBrim: true, skin: "#e8b890", hair: "#4a3020", buttons: "#8a7450", sleeve: "#b89a6a", shirt: "#f0ead8", tie: "#2a4a6a" } as Outfit, 9208, "reader"),
  // a congressman: a navy suit, white hair, a white moustache
  senator: who(H({ jacket: "#2a3450", pants: "#2a3450", boots: "#141418", hat: "hair", hair: "#d8d4cc", browCol: "#a8a49c", skin: "#eec4a0", moustache: "#c8c4bc", buttons: "#2a3450", sleeve: "#2a3450", shirt: "#f4f0e6", tie: "#8a2a2a" }) as Outfit, 9209, "senator"),
  // Harry S. Truman (1952): a light grey double-breasted suit, round glasses, grey hair, a blue tie
  truman: who(H({ jacket: "#8e9298", pants: "#80848a", boots: "#1e1e22", hat: "hair", hair: "#a8a49c", browCol: "#6a665e", skin: "#f0c8a0", buttons: "#5a5e64", sleeve: "#8e9298", shirt: "#f4f4f0", tie: "#2a4a8a", glasses: true }) as Outfit, 9210, "truman"),
  // today, at the end: a beachgoer in a teal shirt, bare dark hair
  today: who(H({ jacket: "#2a9a8a", pants: "#c8b48a", boots: "#6a4a2e", hat: "hair", hair: "#2a1e16", browCol: "#2a1e16", skin: "#c8946e", buttons: "#2a9a8a", sleeve: "#2a9a8a", shirt: "#2a9a8a" }) as Outfit, 9211, "today"),
  man: who({ jacket: "#5a5a5a", pants: "#5a5a5a", boots: "#2a1e18", hat: "hair", hair: "#3a2a20" } as Outfit, 999, "man"),
};
for (const w of Object.values(OUT)) { w.o.noDrop = true; w.o.noseOut = true; if (w.o.hat === "cap" || w.o.hat === "visor" || w.o.hat === "sunvisor") { w.o.browLow = true; w.o.browUnderBrim = true; } }

const SUc = 0.00216;
const tier = (d: number): [number, number, number] => d < 3.2 ? [1800, 3000, 3.0] : d < 6.5 ? [1080, 1800, 1.8] : d < 16 ? [480, 800, 0.8] : [240, 400, 0.4];

/** papers people hold: letters, a child's letter, the newspaper, an envelope */
export const CARD_SIZE: Record<CardKind, [number, number]> = { receipt: [0.216, 0.279], receiptC: [0.216, 0.279], letter66: [0.216, 0.279], lost: [0.216, 0.279], letter: [0.216, 0.279], news: [0.42, 0.58], confess: [0.42, 0.58], journal: [0.5, 0.344], notice: [0.43, 0.56], bill: [0.22, 0.153], refbook: [0.56, 0.385] };
class CardPool {
  list: THREE.Mesh[] = [];
  constructor(root: THREE.Object3D, tex: THREE.Texture, n: number, w: number, h: number, layer: number) {
    // a little self-light so a held paper reads as paper (pale, printed) even with the sun behind it, never a dark slate
    const mat = new THREE.MeshLambertMaterial({ map: tex, emissiveMap: tex, emissive: new THREE.Color(0.42, 0.42, 0.42), transparent: false, alphaTest: 0.4, side: THREE.DoubleSide });
    for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.visible = false; m.layers.set(layer); m.renderOrder = 2; root.add(m); this.list.push(m); }
  }
  hide() { for (const m of this.list) m.visible = false; }
  put(k: number, p: V3, cam: THREE.Camera, spin: number, s: number, flat: boolean, wall = false) { const m = this.list[k]; if (!m) return; m.visible = true; m.position.set(...p);
    if (flat) m.quaternion.setFromEuler(new THREE.Euler(-Math.PI / 2, 0, spin)); else if (wall) m.quaternion.setFromEuler(new THREE.Euler(0, Math.PI, spin)); else { m.quaternion.copy(cam.quaternion); m.rotateZ(spin); } m.scale.setScalar(s); }
}

/** a moving thing's pose: where (its ground point), its yaw (0 = front toward -z), shown or not */
type Pose = { p: V3; yaw?: number };
const place = (o: THREE.Object3D, q: Pose | undefined) => { o.visible = !!q; if (!q) return; o.position.set(...q.p); o.rotation.set(0, q.yaw ?? 0, 0); o.updateMatrixWorld(true); };

/** the Bathtub world */
export class HbWorld {
  root = new THREE.Group();
  private pool = new Pool();
  private actors: Actor[] = []; private fxs: Fx[] = [];
  private hemi: THREE.HemisphereLight; private sun: THREE.DirectionalLight;
  private fog = new THREE.Fog("#2a2024", 80, 600); private bg = new THREE.Color();
  private coast: CoastSet; private base: BaseSet; private cut: CutSet; private bed: BedSet; private room: RoomSet;
  private cards: Record<CardKind, CardPool>;
  private grips: THREE.Mesh[] = [];
  private labels = ITEMS(); private echoes = labelEchoes(ITEMS(), words().map((w) => ({ w: w.w, f: Math.round(w.s * FPS) })), (f) => CAPTION_MUTE.some(([a, b]) => f >= a && f < b));
  private lastPeople: { back: boolean; name: string; p: V3; low: boolean; extra: boolean; s: number; mode?: string; seated: boolean; holds: boolean }[] = [];
  private fgPool = new Map<string, THREE.Group[]>();
  private ray = new THREE.Raycaster();
  private frustum = new THREE.Frustum(); private m4 = new THREE.Matrix4(); private sph = new THREE.Sphere(); private v = new THREE.Vector3();

  constructor(kit: Kit) {
    void kit; const R = this.root;
    this.hemi = new THREE.HemisphereLight("#ffe9d0", "#5c4a44", 0.6);
    this.sun = new THREE.DirectionalLight("#fff0d6", 2.4);
    this.sun.castShadow = true; this.sun.shadow.mapSize.set(4096, 4096);
    R.add(this.hemi, this.sun, this.sun.target);
    this.coast = buildCoast(); this.base = buildBase(); this.cut = buildCut(); this.bed = buildBed(); this.room = buildRoom();
    R.add(this.coast.group, this.base.group, this.cut.group, this.bed.group, this.room.group);
    { const gm2 = new THREE.MeshBasicMaterial({ color: "#120c16" }); for (let i = 0; i < 10; i++) { const m = new THREE.Mesh(new THREE.CircleGeometry(1, 20), gm2); m.visible = false; m.layers.set(NOINK); m.renderOrder = 3; R.add(m); this.grips.push(m); } }
    const tx: Record<CardKind, () => THREE.Texture> = { receipt: receiptTex, receiptC: () => receiptTex(true), letter66: letter66Tex, lost: lostTex, letter: letterTex, news: () => newsTubTex(), confess: confessTex, journal: journalTex, notice: noticeTex, bill: billTex, refbook: refbookTex };
    this.cards = Object.fromEntries((Object.keys(tx) as CardKind[]).map((k) => [k, new CardPool(R, tx[k](), 2, CARD_SIZE[k][0], CARD_SIZE[k][1], NOINK)])) as Record<CardKind, CardPool>;
  }


  private actor(i: number) { while (this.actors.length <= i) this.actors.push(new Actor(this.root)); return this.actors[i]; }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }

  /** pose the world for shot `id` (spec st) at frame f */
  update(_id: number, st: St3, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const light: Light = st.light, L = LP[light], set = SETOF[light];
    const c = st.cam;
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll);
    cam.fov = c.fov; cam.near = set === "room" || st.closeup ? 0.02 : 0.1; cam.far = 4000; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const focus = V(...(st.focus ?? c.look)), dist = cam.position.distanceTo(focus);
    cam.layers.enable(NOINK);
    // ---- lights ----
    const sunDir = this.v.set(...(st.sun ?? SUN)).normalize().clone();
    this.hemi.color.set(L.sky); this.hemi.groundColor.set(L.ground); this.hemi.intensity = L.hemiI;
    this.sun.color.set(L.sunCol); this.sun.intensity = L.sunI;
    // rooms and flatSun pictures: no shadow map at all (its box's edge drew see-through wedges; log and rail shadows read as cracks)
    this.sun.castShadow = !(st.flatSun || set === "room");
    const Rr = THREE.MathUtils.clamp(dist * 1.15 + 6, 10, st.shadowR ?? 70);
    this.sun.position.copy(focus).addScaledVector(sunDir, 300); this.sun.target.position.copy(focus);
    const sc = this.sun.shadow.camera;
    sc.left = -Rr; sc.right = Rr; sc.top = Rr; sc.bottom = -Rr; sc.near = 1; sc.far = 700; sc.updateProjectionMatrix();
    this.sun.shadow.bias = L.bias; this.sun.shadow.normalBias = L.normalBias * (Rr / 12);
    TONE.uLitCol.value.set(...L.lit); TONE.uShadeCol.value.set(...L.shade); TONE.uShadeLift.value.set(...L.lift);
    TONE.uLambert.value = L.lambert; TONE.uSideK.value = L.sideK; TONE.uTerm.value = L.term; TONE.uBounce.value.set(...LK.bounce); TONE.uSat.value = LK.sat;
    CHAR.uCharTint.value.set(...L.charTint); CHAR.uCharShade.value = L.charShade; CHAR.uGrad.value = L.charGrad;
    CHAR.uBodyGrad.value = L.bodyGrad; CHAR.uSideTint.value.set(...L.sideTint); CHAR.uLamp.value.x = LAMPLIT(light) ? 1 : 0;
    untone(L.fog, this.fog.color); this.fog.near = L.fogNear; this.fog.far = L.fogFar; if (st.murk) { this.fog.near = st.murk[0]; this.fog.far = st.murk[1]; } scene.fog = this.fog; scene.background = this.bg.set(BG[light]);

    // ---------------- the sets ----------------
    this.coast.group.visible = set === "coast"; this.base.group.visible = set === "base"; this.cut.group.visible = set === "cut"; this.bed.group.visible = set === "bed"; this.room.group.visible = set === "room";
    const t = f / FPS;
    if (set === "coast") { const n = light === "coastN" || light === "cockpit", C = this.coast;
      for (const o of C.day) o.visible = !n; for (const o of C.night) o.visible = n; for (const o of C.waterD) o.visible = !n; for (const o of C.waterNm) o.visible = n;
      C.cockpit.visible = light === "cockpit"; { const wn = C.cockpit.getObjectByName("wallNear"); if (wn) wn.visible = !st.cutNear; } C.water.U.uTime.value = t; C.waterN.U.uTime.value = t; C.water.U.uAmp.value = st.calm ? 0.03 : 0.35;
      C.water.U.uSun.value.set(...(st.sun ?? SUN)); C.waterN.U.uSun.value.set(0.6, 0.35, 0.75); }
    if (set === "base") { const n = light === "baseN"; for (const o of this.base.day) o.visible = !n; for (const o of this.base.night) o.visible = n; }
    if (set === "cut") { this.cut.time.value = t; this.cut.water.U.uTime.value = t; }
    if (set === "bed") this.bed.time.value = t;
    if (set === "room") { const R = this.room, k = light as RoomKind;
      for (const [kk, g] of Object.entries(R.dress)) g.visible = kk === k;
      R.lamp.intensity = 4; R.win.intensity = 6;
      if (st.lampAt) R.lamp.position.set(...st.lampAt); else R.lamp.position.set(12000, 3.0, 0.4); }

    // ---------------- props ----------------
    for (const list of this.fgPool.values()) for (const g of list) g.visible = false;
    { const used: Record<string, number> = {};
      for (const q of st.fg ?? []) { const key = `${q.kind}|${q.w ?? 0}`, n = used[key] ?? 0; used[key] = n + 1;
        let list = this.fgPool.get(key); if (!list) { list = []; this.fgPool.set(key, list); }
        while (list.length <= n) { const g = buildProp(q.kind as FgKind, q.w ?? 0); this.root.add(g); list.push(g); }
        const g = list[n]; g.visible = true; g.position.set(...q.p); g.rotation.set(q.pitch ?? 0, q.yaw ?? 0, q.roll ?? 0, "YXZ"); g.scale.setScalar(q.s ?? 1);
        g.traverse((o) => { if ((o as unknown as { bill?: boolean }).bill) o.quaternion.copy(g.quaternion.clone().invert().multiply(cam.quaternion)); }); } }
    for (const p of Object.values(this.cards)) p.hide();
    const cn: Record<string, number> = {};
    for (const cd of st.cards ?? []) { const k = cn[cd.kind] ?? 0; cn[cd.kind] = k + 1; this.cards[cd.kind].put(k, cd.p, cam, cd.spin, cd.s, !!cd.flat, !!cd.wall); }
    this.grips.forEach((m, i) => { const q = st.grips?.[i]; m.visible = !!q; if (!q) return; m.position.set(...q); m.quaternion.copy(cam.quaternion); m.translateZ(0.012); m.scale.setScalar(0.026); });
    const right = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0);
    // ---- cast ----
    this.frustum.setFromProjectionMatrix(this.m4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    const lightA = Math.round(Math.atan2(-sunDir.y, sunDir.dot(right)) / (Math.PI / 4)) * (Math.PI / 4);
    const people = (st.people ?? []).map((q0) => { const w = OUT[q0.who] ?? OUT.man; return { q: q0, w }; });
    this.lastPeople = people.map(({ q }) => ({ back: backTo(q, cam), name: q.who, p: (q.side?.sit ? [q.p[0], q.p[1] - sideSitUp((OUT[q.who] ?? OUT.man).o) * SUc, q.p[2]] : q.mode === "sit" ? [q.p[0], q.p[1] - 0.52, q.p[2]] : q.mode === "kneel" || q.mode === "kneel2" ? [q.p[0], q.p[1] - (q.mode === "kneel2" ? 0.48 : 0.4), q.p[2]] : q.p) as V3, low: !!q.low, extra: !!q.extra || !!q.side, s: q.s ?? 1, mode: q.mode, seated: !!q.seated, holds: !!q.hw?.length || !!q.side?.carry }));
    let ai = 0;
    for (const { q, w } of people) {
      if (!this.frustum.intersectsSphere(this.sph.set(this.v.set(q.p[0], q.p[1] + 1.1, q.p[2]), 3.5))) continue;
      const d = cam.position.distanceTo(this.v.set(q.p[0], q.p[1] + 1.2, q.p[2]));
      const [cw, ch, kk] = tier(d), act = this.actor(ai++), bl = 0, ks = q.s ?? 1;
      const o3 = V(...q.p), nx = cam.position.x - q.p[0], nz2 = cam.position.z - q.p[2], nl2 = Math.hypot(nx, nz2) || 1, n3 = V(nx / nl2, 0, nz2 / nl2), crs = V(n3.z, 0, -n3.x);
      const onCard = (wp: THREE.Vector3): [number, number] => { const dir = wp.clone().sub(cam.position), tt = o3.clone().sub(cam.position).dot(n3) / dir.dot(n3), pc = cam.position.clone().addScaledVector(dir, tt); const cx = pc.clone().sub(o3).dot(crs) / ks, cy0 = (pc.y - q.p[1]) / ks, t = q.tilt ?? 0;
        // a tilted (leaning) card: undo its roll so the drawn hands still land on the point after the card turns
        return t ? [cx * Math.cos(t) + cy0 * Math.sin(t), -cx * Math.sin(t) + cy0 * Math.cos(t)] : [cx, cy0]; };
      const back = backTo(q, cam);
      const mirror = !!q.side && (q.side.mirror !== (right.x < 0));
      const lt = mirror ? Math.PI - lightA : lightA;
      if (q.side) {
        const ph = Math.round(q.side.phase * 16) / 16, cw3 = q.side.carry, cy = cw3 ? onCard(V(...cw3)) : null, carry = cy ? [300 + (mirror ? -cy[0] : cy[0]) / SUc, 975 - cy[1] / SUc] as [number, number] : undefined;
        const c23 = q.side.carry2, cy2 = c23 ? onCard(V(...c23)) : null, carry2 = cy2 ? [300 + (mirror ? -cy2[0] : cy2[0]) / SUc, 975 - cy2[1] / SUc] as [number, number] : undefined;
        const pt3 = q.side.point, py = pt3 ? onCard(V(...pt3)) : null, point = py ? [300 + (mirror ? -py[0] : py[0]) / SUc, 975 - py[1] / SUc] as [number, number] : undefined;
        const mode = q.side.sit ? "sit" : q.side.stand ? "stand" : "march";
        const kkey = `S|${w.key}|${q.expr}|${ph}|${bl}|${lt.toFixed(2)}|${carry ? carry.map((x) => Math.round(x / 12)).join(",") : ""}|${point ? point.map((x) => Math.round(x / 12)).join(",") : ""}|${carry2 ? carry2.map((x) => Math.round(x / 12)).join(",") : ""}|${q.side.stride ?? 0.8}|${mode}`;
        act.r = this.pool.req(kkey, cw, ch, kk, (p: Pen) => {
          // the profile card has no spectacles of its own: note where the head is drawn, then add the round wire glasses over the eye (same man as his front view)
          const heads: [number, number][][] = [], sf = p.shadedFill.bind(p), skinCol = TLOOK.skin ?? w.o.skin;
          if (w.o.glasses) p.shadedFill = (pts, base, ...rest) => { if (base === skinCol && pts.length > 20) heads.push(pts); return sf(pts, base, ...rest); };
          bodySide(p, w.o, { mode, phase: ph, expr: q.expr, blink: bl, stride: q.side!.stride ?? 0.8, stomp: 0.4, light: lt, seed: w.seed, carry, carry2, point });
          delete (p as unknown as { shadedFill?: unknown }).shadedFill;
          const hp = heads[heads.length - 1];
          if (w.o.glasses && hp) { const xs = hp.map((a) => a[0]), ys = hp.map((a) => a[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), hx = (x0 + x1) / 2, hy = (Math.min(...ys) + Math.max(...ys)) / 2, u0 = (x1 - x0) / 100, u = u0 * TLOOK.face, ex = hx + (27 - 5 * (TLOOK.face - 1)) * u0, rx = 10.5 * u, ry = 9.5 * u;
            p.stroke([[ex - rx, hy - 1.5 * u], [hx - 6 * u0, hy - 3 * u]], 2.2 * u); p.stroke([[ex + rx, hy - 1.5 * u], [ex + rx + 5 * u, hy + 0.5 * u]], 2.2 * u); p.ell(ex, hy, rx, ry, null, 2.2 * u); }
          return undefined; });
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
      if (q.side?.sit) act.mesh.position.y -= sideSitUp(w.o) * SUc * ks;
      act.mesh.rotation.set(0, Math.atan2(cam.position.x - q.p[0], cam.position.z - q.p[2]), q.tilt ?? 0);
      act.mesh.scale.set((mirror ? -1 : 1) * ks, ks, 1);
      act.mesh.castShadow = false; act.mesh.receiveShadow = false;
      // no card shadows (Crater review 1-3, Lake Mead review 2: seen edge-on they draw ruled lines or ghost figures)
      act.caster.visible = false;
    }
    for (let i = ai; i < this.actors.length; i++) this.actors[i].mesh.visible = this.actors[i].caster.visible = false;
    // ---- contact shadows ----
    const cc = set === "room" ? "#2a2420" : "#6a6050";
    let fi = 0;
    for (const { q } of people) {
      if (q.low || q.air || q.seated || q.side?.sit) continue;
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
    const set = SETOF[st.light], ground = (x: number, z: number) => set === "room" ? -1e9 : groundY(set, x, z);
    if (set !== "room") for (const q of st.people ?? []) { if (q.air || q.onBoard || q.side?.sit) continue; const g = ground(q.p[0], q.p[2]) + (q.y0 ?? 0); if (Math.abs(q.p[1] - g) > 0.16) out.push(`${q.who}: ${(q.p[1] - g).toFixed(2)} m off the ground`); }
    { const c = cam.position, g = ground(c.x, c.z); if (set !== "room" && c.y < g + 0.08) out.push(`camera: under the ground (${(g - c.y).toFixed(1)} m)`); }
    // whole or fully out, and nothing in the Like / Share column (right of 84 %, 46-84 % down)
    this.root.updateMatrixWorld(true);
    { const boxes: [string, THREE.Box3][] = [], bx = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number) => new THREE.Box3(V(x0, y0, z0), V(x1, y1, z1));
      for (const cd of st.cards ?? []) { const [w, h] = CARD_SIZE[cd.kind]; boxes.push([`the ${cd.kind}`, bx(cd.p[0] - w * cd.s / 2, cd.p[1] - h * cd.s / 2, cd.p[2] - 0.01, cd.p[0] + w * cd.s / 2, cd.p[1] + h * cd.s / 2, cd.p[2] + 0.01)]); }
      for (const [name, b0, b1] of st.wholes ?? []) boxes.push([name, bx(b0[0], b0[1], b0[2], b1[0], b1[1], b1[2])]);
      for (const q of this.lastPeople) { const k = q.s; boxes.push([`${q.name}'s body`, bx(q.p[0] - 0.22 * k, q.p[1] + 0.05 * k, q.p[2] - 0.22 * k, q.p[0] + 0.22 * k, q.p[1] + 1.8 * k, q.p[2] + 0.22 * k)]); }
      const fwd = cam.getWorldDirection(new THREE.Vector3());
      for (const [name, b] of boxes) { let x0 = 9, x1 = -9, y0 = 9, y1 = -9, behind = 0, front = 0;
        for (const x of [b.min.x, b.max.x]) for (const y of [b.min.y, b.max.y]) for (const z of [b.min.z, b.max.z]) { p.set(x, y, z);
          if (p.clone().sub(cam.position).dot(fwd) < 0.1) { behind++; continue; } front++; p.project(cam); x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); y0 = Math.min(y0, p.y); y1 = Math.max(y1, p.y); }
        if (!front || x1 < -1 || x0 > 1 || y1 < -1 || y0 > 1) continue;
        const person = name.endsWith("'s body");
        if (!person && x0 < -1 && x1 > 1) continue; // a backdrop running past both side edges
        if (!person && (st.crop ?? []).includes(name)) continue; // background furniture framed past the edge on purpose
        if (!person && (behind || x0 < -0.995 || x1 > 0.995 || y0 < -0.995 || y1 > 0.995)) out.push(`${name}: cut by the frame edge (whole in frame or fully out)`);
        if (x1 > 0.68 && y1 > -0.68 && y0 < 0.08 && !(st.likeOk ?? []).includes(name)) out.push(`${name}: in the Like / Share column (right of 84 %, 46-84 % down)`); } }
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
