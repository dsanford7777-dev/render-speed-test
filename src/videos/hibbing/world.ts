// The Hibbing world: five sets (hsets.ts), only the one in shot is switched on.
// Look: character look B (bridge/toon.ts) and the background rules: sets carry no ink line, every light has a source.
// People are flat cards with contact shadows only (no card shadows: seen edge-on they read as ruled lines or ghost figures).
// Posed per frame: people (standing, seated, walking in profile), held papers and books with ink-dot hands, the room's sign
// and map, the houses that move (whole on their timbers and logs, or a big one sawn in pieces), the horse team with its
// chains, the farm tractor, the steam crawler, the tow chains (each from a ring on the puller to the ring on the timbers).
import * as THREE from "three";
import { V, Kit, lam } from "../bridge/build";
import { Pen, bodyFront, bodySide, fxContact, Outfit, sideSitUp } from "../bridge/toon";
import { LIGHTS, LOOK, LightPreset, WorldLook } from "../bridge/lights";
import { TONE, CHAR, untone } from "../bridge/shade";
import { NOINK } from "../bridge/ink";
import { Grass } from "../bridge/grass";
import { Pool, Actor, Fx } from "../bridge/cast";
import { screenChecks, labelEchoes, QaPerson, Rect } from "../bridge/checks";
import { Horse, COATS } from "../hayes/horse";
import { V3, FPS, SUN, groundY, SetKey } from "./place";
import { buildTown, buildRoad, buildSouth, buildToday, buildRoom, houseGroup, cutPiece, cribbing, crawler, tractor, shovel, ruinGroup, winBox, HOUSES, TownSet, RoadSet, SouthSet, TodaySet, RoomSet, RoomKind } from "./hsets";
import { signTex } from "./cpaint";
import { bookTex } from "./hpaint";
import { ctex } from "../bridge/paint";
import type { St3, CardKind, Person3, Light } from "./story";
import { ITEMS, CAPTION_MUTE } from "./story";
import { words } from "./timeline";
import { buildProp, FgKind } from "./props";
/** is this person seen from behind? Their `heading` (the way they face, a yaw: 0 = +z) points away from the camera */
export const backTo = (q: Person3, cam: THREE.Camera) => { if (q.heading === undefined || q.side) return false;
  const dx = q.p[0] - cam.position.x, dz = q.p[2] - cam.position.z, d = Math.hypot(dx, dz) || 1; return (dx * Math.sin(q.heading) + dz * Math.cos(q.heading)) / d > 0.2; };
const rod = (m: THREE.Mesh, a: THREE.Vector3, b: THREE.Vector3) => { const d = b.clone().sub(a); m.position.copy(a).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.clone().normalize()); m.scale.set(1, d.length(), 1); m.visible = true; };

const D = LIGHTS.day;
const ROOMP = (sky: string, lit: [number, number, number] = [1.1, 1.06, 0.98]): LightPreset => ({ ...D, fogNear: 30, fogFar: 200, lit, shade: [0.4, 0.39, 0.4], lift: [0.06, 0.06, 0.065], charTint: [1.02, 0.98, 0.94], sideTint: [0.92, 0.9, 0.9], hemiI: 0.8, sunI: 0, sunCol: "#ffffff", sky, ground: "#6a5a48", fog: "#2a2420" });
const OLD: LightPreset = { ...D, fogNear: 260, fogFar: 1600, lit: [1.28, 1.22, 1.1], shade: [0.56, 0.54, 0.58], lift: [0.07, 0.07, 0.08], charTint: [1.02, 0.99, 0.95], sideTint: [0.9, 0.9, 0.94], hemiI: 0.78, sunI: 2.0, sunCol: "#fff0d8", sky: "#b0c6da", ground: "#8e8478", fog: "#dcdcd4" };
const LP: Record<Light, LightPreset> = {
  town: OLD, road: OLD, south: OLD,
  today: { ...D, fogNear: 300, fogFar: 1800, lit: [1.34, 1.28, 1.16], shade: [0.54, 0.52, 0.56], lift: [0.065, 0.065, 0.075], charTint: [1.02, 0.99, 0.95], sideTint: [0.9, 0.9, 0.94], hemiI: 0.72, sunI: 2.3, sunCol: "#fff2dc", sky: "#a2c4e2", ground: "#8a8478", fog: "#d8dce0" },
  canyon: { ...D, fogNear: 40, fogFar: 1100, lit: [1.34, 1.28, 1.16], shade: [0.54, 0.52, 0.56], lift: [0.065, 0.065, 0.075], charTint: [1.02, 0.99, 0.95], sideTint: [0.9, 0.9, 0.94], hemiI: 0.72, sunI: 2.3, sunCol: "#fff2dc", sky: "#a2c4e2", ground: "#8a8478", fog: "#c8d2dc" },
  office: ROOMP("#e0d8c4", [1.12, 1.08, 1.0]), hall: ROOMP("#e0d8c4", [1.12, 1.08, 1.0]), archive: ROOMP("#d8c8a8", [1.1, 1.04, 0.95]),
};
const LK: WorldLook = LOOK.day;
const BG: Record<Light, string> = { town: "#dcdcd4", road: "#dcdcd4", south: "#dcdcd4", today: "#d8dce0", canyon: "#c8d2dc", office: "#2a2420", hall: "#2a2420", archive: "#2a2420" };
const SETOF: Record<Light, SetKey> = { town: "town", road: "road", south: "south", today: "today", canyon: "today", office: "room", hall: "room", archive: "room" };
const LAMPLIT = (l: Light) => SETOF[l] === "room";

// ---------------- cast ----------------
type Who = { o: Outfit; seed: number; key: string };
const who = (o: Outfit, seed: number, key: string): Who => ({ o, seed, key });
const H = (o: Partial<Outfit>) => ({ noParting: true, hairTop: 0.15, browY: 15, browLevel: true, ...o });
const FED = (cap: string) => ({ hat: "fedora", cap, hatLevel: true, browUnderBrim: true });
export const OUT: Record<string, Who> = {
  // the company's man: a grey three-piece suit, a dark fedora, a grey moustache, a watch chain (never the mascot's blue/red)
  agent: who({ jacket: "#5e5e62", pants: "#4e4e52", boots: "#1e1e22", ...FED("#2a2a2e"), skin: "#eec4a0", hair: "#8e8a86", moustache: "#8e8a86", buttons: "#c8a040", shirt: "#f0ece2", tie: "#6a2a22" } as Outfit, 7001, "agent"),
  // Mayor Victor Power: a black frock coat, bare-headed, dark hair combed back, a white shirt and a dark bow-like tie
  mayor: who(H({ jacket: "#1e1e26", pants: "#26262e", boots: "#141418", hat: "hair", hair: "#3a2a1e", browCol: "#2a1e16", buttons: "#c8a040", skin: "#f0caa4", shirt: "#f4f0e6", tie: "#1e1e26" }) as Outfit, 7002, "mayor"),
  // two council members: a brown suit with glasses and grey hair; a green-grey suit, sandy hair
  coun1: who(H({ jacket: "#6a4a32", pants: "#4a4038", boots: "#2a1e18", hat: "hair", hair: "#8e8a86", browCol: "#6a6662", buttons: "#6a4a32", skin: "#eec4a0", shirt: "#ece4d2", tie: "#2a3a5a", glasses: true }) as Outfit, 7003, "coun1"),
  coun2: who(H({ jacket: "#3e4a3e", pants: "#34382e", boots: "#141418", hat: "hair", hair: "#a88a5a", browCol: "#7a5a3a", buttons: "#c8b080", skin: "#f2cca8", shirt: "#f4f4f0", tie: "#7a1e22" }) as Outfit, 7004, "coun2"),
  // a family of the north end: the father in shirtsleeves and braces with a flat cap; the mother in a long plum dress, hair up;
  // a girl in yellow (round 7: the mother's sleeves a light rose, so her arms read against the plum dress)
  dad: who({ jacket: "#e8e2d4", pants: "#4a4a52", boots: "#2a1e18", hat: "cap", cap: "#6a5a4a", skin: "#f0caa4", hair: "#5a3a24", moustache: "#5a3a24", braces: "#3a2a1e", sleeve: "#e8e2d4", buttons: "#e8e2d4", shirt: "#e8e2d4" } as Outfit, 7011, "dad"),
  mom: who(H({ jacket: "#7a3a5a", pants: "#7a3a5a", boots: "#2a1e18", hat: "hair", hair: "#6a3a22", browCol: "#4a2a18", dress: "#7a3a5a", skin: "#f2cca8", buttons: "#f2eee4", shirt: "#f2eee4", sleeve: "#d8a6bc" }) as Outfit, 7012, "mom"),
  girl: who(H({ jacket: "#e0b032", pants: "#e0b032", boots: "#3a2a1e", hat: "hair", hair: "#a86a34", browCol: "#7a4a22", dress: "#e0b032", skin: "#f2cca8", build: "kid", buttons: "#f2eee4", shirt: "#f2eee4" }) as Outfit, 7013, "girl"),
  // the movers: a crew boss in a tan coat and a brown slouch hat; two workmen in overalls (blue-grey and brown) and caps; the
  // teamster with the horses in a red-brown plaid shirt; the crawler's engineer in a striped cap and black jacket
  boss: who({ jacket: "#b89a62", pants: "#5a4a3a", boots: "#2a1e18", ...FED("#5a3a22"), skin: "#e8bc96", hair: "#3a2a1e", moustache: "#3a2a1e", buttons: "#b89a62", sleeve: "#b89a62", shirt: "#e8e2d4" } as Outfit, 7021, "boss"),
  crew1: who({ jacket: "#6a7a86", pants: "#5a6a76", boots: "#2a1e18", hat: "cap", cap: "#3a3a3e", skin: "#f0caa4", hair: "#5a3a24", braces: "#5a6a76", sleeve: "#d8d0c0", buttons: "#6a7a86", shirt: "#d8d0c0" } as Outfit, 7022, "crew1"),
  crew2: who({ jacket: "#8a6a44", pants: "#6a5034", boots: "#2a1e18", hat: "cap", cap: "#4a4a3a", skin: "#e8bc96", hair: "#2a2018", moustache: "#2a2018", braces: "#6a5034", sleeve: "#c8b898", buttons: "#8a6a44", shirt: "#c8b898" } as Outfit, 7023, "crew2"),
  teamster: who({ jacket: "#9a3e2a", pants: "#4a4038", boots: "#2a1e18", hat: "broad", cap: "#4a3a2a", hatLevel: true, browUnderBrim: true, skin: "#f0caa4", hair: "#7a5434", moustache: "#7a5434", plaid: "#5a2418", sleeve: "#9a3e2a", buttons: "#9a3e2a", shirt: "#9a3e2a" } as Outfit, 7024, "teamster"),
  engineer: who({ jacket: "#2a2a2e", pants: "#3a3a40", boots: "#141418", hat: "cap", cap: "#5a6a8a", skin: "#e8bc96", hair: "#4a3424", buttons: "#2a2a2e", sleeve: "#2a2a2e", shirt: "#d8d0c0" } as Outfit, 7025, "engineer"),
  farmer: who({ jacket: "#4a5a3a", pants: "#5a5046", boots: "#2a1e18", hat: "broad", cap: "#8a7a5a", hatLevel: true, browUnderBrim: true, skin: "#eec4a0", hair: "#8e8a86", moustache: "#8e8a86", sleeve: "#4a5a3a", buttons: "#4a5a3a", shirt: "#d8d0c0" } as Outfit, 7026, "farmer"),
  // the historical society's historian today: a young woman with red hair up, a teal dress, no glasses (never the grey,
  // bespectacled council member's look)
  historian: who(H({ jacket: "#2e7a7a", pants: "#2e7a7a", dress: "#2e7a7a", boots: "#2a2a2e", hat: "hair", hair: "#a8482a", browCol: "#7a3018", skin: "#f2cca8", buttons: "#f2eee4", shirt: "#f2eee4" }) as Outfit, 7031, "historian"),
  // a visitor at the Mine View today: a straw hat and an orange shirt (the tourist look: never the mascot's)
  tourist: who({ jacket: "#e07a2a", pants: "#6a6a5a", boots: "#4a3a2e", hat: "cowboy", cap: "#e8d49a", hatLevel: true, levelBrim: true, browUnderBrim: true, skin: "#eec4a0", hair: "#5a3a24", buttons: "#e07a2a", sleeve: "#e07a2a", shirt: "#e07a2a" } as Outfit, 7032, "tourist"),
  man: who({ jacket: "#5a5a5a", pants: "#5a5a5a", boots: "#2a1e18", hat: "hair", hair: "#3a2a20" } as Outfit, 999, "man"),
};
for (const w of Object.values(OUT)) { w.o.noDrop = true; w.o.noseOut = true; if (w.o.hat === "cap" || w.o.hat === "visor") { w.o.browLow = true; w.o.browUnderBrim = true; } }

const SUc = 0.00216;
const tier = (d: number): [number, number, number] => d < 3.2 ? [1800, 3000, 3.0] : d < 6.5 ? [1080, 1800, 1.8] : d < 16 ? [480, 800, 0.8] : [240, 400, 0.4];

/** papers people hold: a lined notice, the deed, a bundle of banknotes, the history book (open) */
const noticeTex = () => ctex("hbNotice2", 432, 558, (g) => { g.fillStyle = "#f2ead6"; g.fillRect(0, 0, 432, 558); g.fillStyle = "#2a1e16"; g.fillRect(60, 44, 312, 20); g.fillStyle = "#5a4a3a"; for (let y = 104; y < 500; y += 28) g.fillRect(48, y, 320 - ((y * 13) % 70), 5); });
const moneyTex = () => ctex("hbMoney", 400, 200, (g) => { g.fillStyle = "#5a7a4a"; g.fillRect(0, 0, 400, 200); g.fillStyle = "#cfe0b8"; g.fillRect(14, 14, 372, 172); g.fillStyle = "#3a5a2a"; g.font = "900 130px Montserrat, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("$", 200, 104); g.strokeStyle = "#3a5a2a"; g.lineWidth = 8; g.strokeRect(30, 30, 340, 140); });
/** a baby swaddled in a pale blue blanket: a white fold framing a round face (sleeping eyes, rosy cheeks), seen from the front
 *  held across the chest (no ribbing lines: those read as a grub) */
const babyTex = () => ctex("hbBaby2", 460, 300, (g) => { g.clearRect(0, 0, 460, 300); g.strokeStyle = "#120c16"; g.lineWidth = 10;
  g.fillStyle = "#8ab4dc"; g.beginPath(); g.ellipse(250, 160, 196, 110, 0, 0, Math.PI * 2); g.fill(); g.stroke();
  g.strokeStyle = "#6a94bc"; g.lineWidth = 7; g.beginPath(); g.moveTo(230, 62); g.quadraticCurveTo(300, 150, 420, 170); g.stroke();
  g.fillStyle = "#f4f0e8"; g.strokeStyle = "#120c16"; g.lineWidth = 8; g.beginPath(); g.arc(128, 152, 86, 0, Math.PI * 2); g.fill(); g.stroke();
  g.fillStyle = "#f2cca8"; g.beginPath(); g.arc(128, 156, 60, 0, Math.PI * 2); g.fill(); g.stroke();
  g.fillStyle = "rgba(230,120,110,0.45)"; g.beginPath(); g.arc(100, 172, 12, 0, 7); g.arc(156, 172, 12, 0, 7); g.fill();
  g.strokeStyle = "#120c16"; g.lineWidth = 6; g.beginPath(); g.arc(108, 150, 10, Math.PI * 0.15, Math.PI * 0.85); g.stroke(); g.beginPath(); g.arc(148, 150, 10, Math.PI * 0.15, Math.PI * 0.85); g.stroke();
  g.lineWidth = 5; g.beginPath(); g.arc(128, 180, 9, 0.25, Math.PI - 0.25); g.stroke(); });
/** a lump of iron ore: a rough rust-red rock with dark facets and an ink outline (held up in both hands) */
const oreTex = () => ctex("hbOreLump2", 400, 300, (g) => { g.clearRect(0, 0, 400, 300);
  // iron ore: a heavy dark red-grey rock, rough, with steel-grey patches and a few metallic glints (never a roast's brown)
  const pts = [[40, 175], [66, 96], [130, 52], [226, 40], [306, 66], [362, 128], [352, 214], [296, 262], [186, 272], [86, 252]];
  g.fillStyle = "#6a3e36"; g.strokeStyle = "#120c16"; g.lineWidth = 12; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill();
  g.save(); g.clip();
  g.fillStyle = "#8a5448"; g.beginPath(); g.moveTo(130, 52); g.lineTo(226, 40); g.lineTo(246, 128); g.lineTo(146, 140); g.lineTo(66, 96); g.closePath(); g.fill();
  g.fillStyle = "#4a3030"; g.beginPath(); g.moveTo(246, 128); g.lineTo(362, 128); g.lineTo(352, 214); g.lineTo(296, 262); g.lineTo(226, 196); g.closePath(); g.fill();
  g.fillStyle = "#7a7676"; for (const [x, y, r2] of [[120, 196, 26], [212, 222, 18], [290, 160, 20], [176, 96, 14], [320, 230, 14]]) { g.beginPath(); g.ellipse(x, y, r2, r2 * 0.7, 0.4, 0, 7); g.fill(); }
  g.fillStyle = "#3a2626"; for (let k = 0; k < 40; k++) { const x = 50 + ((k * 97) % 300), y = 60 + ((k * 53) % 200); g.fillRect(x, y, 5, 5); }
  g.fillStyle = "#e8eef4"; for (const [x, y] of [[170, 80], [300, 150], [110, 180], [236, 210]]) { g.beginPath(); g.moveTo(x - 12, y); g.lineTo(x, y - 4); g.lineTo(x + 12, y); g.lineTo(x, y + 4); g.closePath(); g.fill(); g.beginPath(); g.moveTo(x, y - 12); g.lineTo(x + 4, y); g.lineTo(x, y + 12); g.lineTo(x - 4, y); g.closePath(); g.fill(); }
  g.restore();
  g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.stroke(); });
export const CARD_SIZE: Record<CardKind, [number, number]> = { notice: [0.216, 0.279], deed: [0.216, 0.279], money: [0.2, 0.1], book: [0.36, 0.25], baby: [0.46, 0.3], ore: [0.3, 0.225] };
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

export class HbWorld {
  root = new THREE.Group();
  private pool = new Pool();
  private actors: Actor[] = []; private fxs: Fx[] = [];
  private hemi: THREE.HemisphereLight; private sun: THREE.DirectionalLight;
  private fog = new THREE.Fog("#2a2024", 80, 600); private bg = new THREE.Color();
  private town: TownSet; private road: RoadSet; private south: SouthSet; private today: TodaySet; private room: RoomSet;
  private cards: Record<CardKind, CardPool>;
  private grips: THREE.Mesh[] = []; private roomSign: THREE.Mesh;
  /** movable houses: a pool per house spec (each shot uses at most two of one kind) */
  private houses: THREE.Group[][] = []; private cribs: THREE.Group[] = []; private pieceCribs: THREE.Group[] = []; private pieces: THREE.Group[] = [];
  private crawlers = [crawler(), crawler()]; private tractors = [tractor(), tractor(), tractor()]; private get crawler() { return this.crawlers[0]; } private get tractor() { return this.tractors[0]; }
  private shovelM = shovel();
  private bars: THREE.Mesh[] = []; private wins: THREE.Group[] = []; private ruins: THREE.Group[] = []; private horses: Horse[] = []; private chains: THREE.Mesh[] = []; private reins: THREE.Mesh[] = [];
  private labels = ITEMS(); private echoes = labelEchoes(ITEMS(), words().map((w) => ({ w: w.w, f: Math.round(w.s * FPS) })), (f) => CAPTION_MUTE.some(([a, b]) => f >= a && f < b));
  private lastPeople: { back: boolean; name: string; p: V3; low: boolean; extra: boolean; s: number; mode?: string; seated: boolean; holds: boolean }[] = [];
  private fgPool = new Map<string, THREE.Group[]>();
  private shown: [string, THREE.Object3D][] = [];
  /** a mown lawn on the town's ground, grown only where a shot asks for it (St3.lawn) */
  private lawn!: Grass; private lawnZ: number | null = null; private lawnWas = false; private lawnFeet: V3[] = [];
  private ray = new THREE.Raycaster();
  private frustum = new THREE.Frustum(); private m4 = new THREE.Matrix4(); private sph = new THREE.Sphere(); private v = new THREE.Vector3();

  constructor(kit: Kit) {
    void kit; const R = this.root;
    this.hemi = new THREE.HemisphereLight("#ffe9d0", "#5c4a44", 0.6);
    this.sun = new THREE.DirectionalLight("#fff0d6", 2.4);
    this.sun.castShadow = true; this.sun.shadow.mapSize.set(4096, 4096);
    R.add(this.hemi, this.sun, this.sun.target);
    this.town = buildTown(); this.road = buildRoad(); this.south = buildSouth(); this.today = buildToday(); this.room = buildRoom();
    R.add(this.town.group, this.road.group, this.south.group, this.today.group, this.room.group);
    // (cut low round the cast's feet: the turf sinks within 0.8 m of each, so no blade stands up over a shoe)
    this.lawn = new Grass(this.town.group, (x, z) => { if (this.lawnZ === null || z >= this.lawnZ) return null; let k = 0;
      for (const p of this.lawnFeet) k = Math.max(k, 1 - Math.hypot(x - p[0], z - p[2]) / 0.8); return groundY("town", x, z) - 0.12 * k; }, 0.38);
    for (const s of HOUSES) { const list: THREE.Group[] = []; for (let k = 0; k < 3; k++) { const g = houseGroup(s, true); g.visible = false; R.add(g); list.push(g); } this.houses.push(list); }
    for (let k = 0; k < 16; k++) { const c = cribbing(10.4, 10.2); c.visible = false; R.add(c); this.cribs.push(c); }
    for (const side of [1, -1] as const) { const g = cutPiece(7, 8, 8.2, "#e8dcc0", "#4a5a6a", "#3a3434", side); g.visible = false; R.add(g); this.pieces.push(g); const c = cribbing(7.6, 8.4); c.visible = false; R.add(c); this.pieceCribs.push(c); }
    for (const o of [...this.crawlers, ...this.tractors]) { o.visible = false; R.add(o); }
    this.shovelM.visible = false; R.add(this.shovelM);
    { const im = lam("hbBar", () => ({ color: "#2e2e32" })); for (let i = 0; i < 6; i++) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1, 8), im); m.visible = false; m.layers.set(NOINK); R.add(m); this.bars.push(m); } }
    for (let i = 0; i < 12; i++) { const g = ruinGroup(i); g.visible = false; R.add(g); this.ruins.push(g); }
    const coats = [COATS.bay, COATS.darkbay, COATS.chestnut, COATS.grey];
    coats.forEach((c, i) => { const h = new Horse(c, 0, "hb" + i, "#5a3a26"); h.rider(false, false); h.g.visible = false; R.add(h.g); this.horses.push(h);
      const tack = lam("hbTack", () => ({ color: "#2a1c14" })), t = new THREE.TorusGeometry(0.27, 0.06, 8, 20);
      t.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), V(Math.sin(0.62), Math.cos(0.62), 0))); t.scale(1, 1, 0.85);
      const col = new THREE.Mesh(t, tack); col.position.set(0.74, 0.22, 0); h.body.add(col); });
    { const cm = lam("hbChain", () => ({ color: "#3a3a3e" })); for (let i = 0; i < 14; i++) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1, 6), cm); m.visible = false; m.layers.set(NOINK); R.add(m); this.chains.push(m); } }
    { const rm = lam("hbRein", () => ({ color: "#2a1c14" })); for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 1, 5), rm); m.visible = false; m.layers.set(NOINK); R.add(m); this.reins.push(m); } }
    { const gm2 = new THREE.MeshBasicMaterial({ color: "#120c16" }); for (let i = 0; i < 10; i++) { const m = new THREE.Mesh(new THREE.CircleGeometry(1, 20), gm2); m.visible = false; m.layers.set(NOINK); m.renderOrder = 3; R.add(m); this.grips.push(m); } }
    const tx: Record<CardKind, () => THREE.Texture> = { notice: noticeTex, deed: noticeTex, money: moneyTex, book: bookTex, baby: babyTex, ore: oreTex };
    this.cards = Object.fromEntries((Object.keys(tx) as CardKind[]).map((k) => [k, new CardPool(R, tx[k](), 2, CARD_SIZE[k][0], CARD_SIZE[k][1], NOINK)])) as Record<CardKind, CardPool>;
    this.roomSign = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshLambertMaterial({ color: "#ffffff" })); this.roomSign.rotation.y = Math.PI; this.roomSign.layers.set(NOINK); this.roomSign.visible = false; R.add(this.roomSign);
  }

  private actor(i: number) { while (this.actors.length <= i) this.actors.push(new Actor(this.root)); return this.actors[i]; }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }
  /** the moving things in shot, for the whole-or-out check */
  private movers() { return this.shown.filter(([n]) => !n.startsWith("~")); }

  /** pose the moving things: houses on their timbers, pieces, the tractor, the crawler, the horse team; chains from each
   *  puller's ring to the ring on the timbers in front of the house it pulls */
  private poseMovers(st: St3) {
    this.shown = [];
    for (const l of this.houses) for (const g of l) g.visible = false;
    this.cribs.forEach((c) => (c.visible = false)); this.pieces.forEach((c) => (c.visible = false));
    this.chains.forEach((m) => (m.visible = false)); this.reins.forEach((m) => (m.visible = false)); this.horses.forEach((h) => (h.g.visible = false));
    for (const o of [...this.crawlers, ...this.tractors]) o.visible = false;
    for (const o of this.crawlers) { const cb = o.getObjectByName("cabBack"); if (cb) cb.visible = !!st.cab; }
    const used: number[] = HOUSES.map(() => 0); let ci = 0, chi = 0, cwi = 0, tri = 0, hsi = 0;
    for (const q of st.houses ?? []) { const g = this.houses[q.kind][used[q.kind]++]; if (!g) continue; const yaw = q.yaw ?? 0;
      let top = 0, ring: THREE.Vector3 | null = null;
      if (q.logs !== false) { const c = this.cribs[ci++]; place(c, { p: q.p, yaw }); top = c.userData.top as number; ring = (c.userData.ring as THREE.Vector3).clone().applyMatrix4(c.matrixWorld); this.shown.push([q.crop ? "~crib" : `${q.name ?? "the house"}'s timbers`, c]); }
      place(g, { p: [q.p[0], q.p[1] + top, q.p[2]], yaw }); this.shown.push([q.crop ? "~house" : q.name ?? "the house", g]);
      if (q.pull && ring) { const from = q.pull === "crawler" ? this.crawlers[cwi++] : q.pull === "tractor" ? this.tractors[tri++] : null;
        if (from) { place(from, { p: q.pullAt!, yaw }); this.shown.push([q.pullCrop ? "~puller" : `the ${q.pull}`, from]); const a = (from.userData.ring as THREE.Vector3).clone().applyMatrix4(from.matrixWorld); rod(this.chains[chi++], a, ring); }
        if (q.pull === "horses" && hsi++ === 0) { const hp = q.pullAt!, fx = -Math.sin(yaw), fz = -Math.cos(yaw), rx = Math.cos(yaw), rz = -Math.sin(yaw), ph = q.phase ?? 0;
          // two pairs, one ahead of the other; each pair's traces run back to an evener bar tied at the ring
          this.horses.forEach((h, i) => { const pair = Math.floor(i / 2), side = i % 2 ? 1 : -1, x = hp[0] + fx * pair * 3.2 + rx * side * 0.62, z = hp[2] + fz * pair * 3.2 + rz * side * 0.62;
            h.g.visible = true; h.g.position.set(x, groundY(SETOF[st.light], x, z), z); h.g.rotation.set(0, yaw + Math.PI / 2, 0); h.pose({ gait: q.moving ? "walk" : "stand", phase: (ph + i * 0.23) % 1, head: q.moving ? 0 : 0.1 }); h.g.updateMatrixWorld(true);
            this.shown.push([q.pullCrop ? "~horse" : `horse ${i + 1}`, h.g]);
            if (pair === 0 && chi < this.chains.length) { const hip = V(x - fx * 0.85, 1.0, z - fz * 0.85); hip.y += groundY(SETOF[st.light], x, z); rod(this.chains[chi++], hip, ring!.clone().add(V(rx * side * 0.25, 0, rz * side * 0.25))); } });
          // the leaders' traces run back to the wheel pair's collars
          if (q.reins) for (let k = 0; k < 2; k++) { const h = this.horses[k], bit = h.bit.getWorldPosition(new THREE.Vector3()); rod(this.reins[k], bit, V(...q.reins)); } } }
      // extra pullers on their own chains to the same drawbar (a tractor's ring, or the horse team's wheel pair's hips)
      if (ring) for (const x of q.also ?? []) {
        if (x.pull === "tractor") { const t = this.tractors[tri++]; if (!t) continue; place(t, { p: x.at, yaw: 0 }); this.shown.push([q.pullCrop ? "~puller" : "the tractor", t]);
          const a = (t.userData.ring as THREE.Vector3).clone().applyMatrix4(t.matrixWorld); rod(this.chains[chi++], a, ring); }
        if (x.pull === "horses" && hsi++ === 0) { const hp = x.at, ph = q.phase ?? 0;
          this.horses.forEach((h, i) => { const pair = Math.floor(i / 2), side = i % 2 ? 1 : -1, hx = hp[0] + side * 0.62, hz = hp[2] - pair * 3.2;
            h.g.visible = true; h.g.position.set(hx, groundY(SETOF[st.light], hx, hz), hz); h.g.rotation.set(0, Math.PI / 2, 0); h.pose({ gait: q.moving ? "walk" : "stand", phase: (ph + i * 0.23) % 1, head: q.moving ? 0 : 0.1 }); h.g.updateMatrixWorld(true);
            this.shown.push([q.pullCrop ? "~horse" : `horse ${i + 1}`, h.g]);
            if (pair === 0 && chi < this.chains.length) { const hip = V(hx, 1.0 + groundY(SETOF[st.light], hx, hz), hz + 0.85); rod(this.chains[chi++], hip, ring.clone().add(V(side * 0.25, 0, 0))); } }); } } }
    this.pieceCribs.forEach((c) => (c.visible = false));
    { const q = st.pieces; if (q) q.forEach((pp, i) => { const g = this.pieces[i]; const c = this.pieceCribs[i]; if (!g || !c) return; place(c, { p: pp.p, yaw: pp.yaw ?? 0 }); place(g, { p: [pp.p[0], pp.p[1] + (c.userData.top as number), pp.p[2]], yaw: pp.yaw ?? 0 });
      this.shown.push([pp.crop ? "~piece" : `piece ${i + 1}`, g], [pp.crop ? "~crib" : `piece ${i + 1}'s timbers`, c]);
      if (pp.pull === "crawler" && pp.pullAt) { const cw = this.crawlers[cwi++]; place(cw, { p: pp.pullAt, yaw: pp.yaw ?? 0 }); this.shown.push(["the crawler", cw]);
        const a = (cw.userData.ring as THREE.Vector3).clone().applyMatrix4(cw.matrixWorld), ring = (c.userData.ring as THREE.Vector3).clone().applyMatrix4(c.matrixWorld); rod(this.chains[chi++], a, ring); } }); }
    // a thicker tow chain where the picture is about the tow (it must read as joining the puller to the house)
    if (st.chainW) for (const m of this.chains) if (m.visible) { m.scale.x = st.chainW; m.scale.z = st.chainW; }
    for (const [k, o] of [["tractor", this.tractors[tri]], ["crawler", this.crawlers[cwi]]] as const) { const q = st[k]; if (!q || !o) continue; place(o, q); this.shown.push([q.crop ? "~" + k : `the ${k}`, o]); }
  }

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
    untone(L.fog, this.fog.color); this.fog.near = L.fogNear; this.fog.far = L.fogFar; scene.fog = this.fog; scene.background = this.bg.set(BG[light]);

    // ---------------- the sets ----------------
    this.town.group.visible = set === "town"; this.road.group.visible = set === "road"; this.south.group.visible = set === "south"; this.today.group.visible = set === "today"; this.room.group.visible = set === "room";
    if (set === "town") { this.town.north.visible = !st.northGone; this.town.pitStuff.visible = !st.noPitStuff; this.town.south.visible = !st.southGone; }
    if (set === "today") { this.today.mineView.visible = !st.noMineView; for (const g of this.today.talus) g.visible = !st.noTalus; }
    { const on = set === "town" && st.lawn !== undefined; this.lawnZ = on ? st.lawn! : null; this.lawnFeet = (st.people ?? []).map((q) => q.p); if (on || this.lawnWas) this.lawn.update(cam); this.lawnWas = on; }
    if (set === "room") { const kind = light as RoomKind; for (const [k, g] of Object.entries(this.room.dress)) g.visible = k === kind;
      this.room.mapMarked.visible = !!st.mapMarked; this.room.officeDesk.visible = !st.noDesk; this.room.board.visible = !st.noMap; this.room.win.intensity = 6; this.room.lamp.intensity = 4; }
    { const rs = st.roomSign; this.roomSign.visible = !!rs; if (rs) { const m = this.roomSign.material as THREE.MeshLambertMaterial; const tx = signTex(rs.text, rs.sub ?? "", rs.bg ?? "#2a3a2e", rs.fg ?? "#f2e6c4", 1536, rs.sub ? 420 : 320);
        if (m.map !== tx) { m.map = tx; m.needsUpdate = true; } this.roomSign.position.set(...rs.p); this.roomSign.scale.set(rs.w, rs.w * (rs.sub ? 420 : 320) / 1536, 1); } }
    this.poseMovers(st);
    place(this.shovelM, st.shovel); this.shovelM.scale.setScalar(st.shovel?.sc ?? 1);
    this.bars.forEach((m, i) => { const q = st.bars?.[i]; m.visible = !!q; if (q) rod(m, V(...q[0]), V(...q[1])); });
    this.ruins.forEach((g, i) => { const q = st.ruins?.[i]; place(g, q ? { p: q, yaw: (i % 3) * 0.04 } : undefined); });
    while (this.wins.length < (st.wins?.length ?? 0)) { const g = new THREE.Group(); g.visible = false; this.root.add(g); this.wins.push(g); }
    this.wins.forEach((g, i) => { const q = st.wins?.[i]; g.visible = !!q; if (!q) return; const key = `${q.w}|${q.h}|${q.apron}|${q.wall}`;
      if (g.userData.key !== key) { g.clear(); g.add(winBox(q.w, q.h, q.apron, q.wall, q.trim)); g.userData.key = key; }
      g.position.set(...q.p); g.rotation.set(0, q.yaw ?? 0, 0); });
    // ---------------- props ----------------
    for (const list of this.fgPool.values()) for (const g of list) g.visible = false;
    { const used: Record<string, number> = {};
      for (const q of st.fg ?? []) { const key = `${q.kind}|${q.w ?? 0}`, n = used[key] ?? 0; used[key] = n + 1;
        let list = this.fgPool.get(key); if (!list) { list = []; this.fgPool.set(key, list); }
        while (list.length <= n) { const g = buildProp(q.kind as FgKind, q.w ?? 0); this.root.add(g); list.push(g); }
        const g = list[n]; g.visible = true; g.position.set(...q.p); g.rotation.set(0, q.yaw ?? 0, 0); g.scale.setScalar(q.s ?? 1); } }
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
        act.r = this.pool.req(kkey, cw, ch, kk, (p: Pen) => bodySide(p, w.o, { mode, phase: ph, expr: q.expr, blink: bl, stride: q.side!.stride ?? 0.8, stomp: 0.4, light: lt, seed: w.seed, carry, carry2, point }));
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
    const cc = set === "room" ? "#2a2420" : "#4a4440";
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
      const rs = st.roomSign; if (rs) { const h = rs.w * (rs.sub ? 420 : 320) / 1536; boxes.push(["the room sign", bx(rs.p[0] - rs.w / 2, rs.p[1] - h / 2, rs.p[2] - 0.02, rs.p[0] + rs.w / 2, rs.p[1] + h / 2, rs.p[2] + 0.02)]); }
      for (const cd of st.cards ?? []) { const [w, h] = CARD_SIZE[cd.kind]; boxes.push([`the ${cd.kind}`, bx(cd.p[0] - w * cd.s / 2, cd.p[1] - h * cd.s / 2, cd.p[2] - 0.01, cd.p[0] + w * cd.s / 2, cd.p[1] + h * cd.s / 2, cd.p[2] + 0.01)]); }
      for (const [name, b0, b1] of st.wholes ?? []) boxes.push([name, bx(b0[0], b0[1], b0[2], b1[0], b1[1], b1[2])]);
      for (const [name, o] of this.movers()) boxes.push([name, new THREE.Box3().setFromObject(o)]);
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
