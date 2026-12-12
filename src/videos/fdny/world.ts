// The FDNY world: two sets (fsets.ts), only the one in shot is switched on (and on the street, only the block in shot).
// Look: character look B (bridge/toon.ts) and the background rules: sets carry no ink line, every light has a source.
// People are flat cards with contact shadows only (no card shadows: seen edge-on they read as ruled lines or ghost figures).
// Posed per frame: people (standing, seated, walking in profile), held papers with ink-dot hands, the room's sign, today's
// engine, two hand-pumpers with their drag ropes, the steam engine with its two horses and reins, leather buckets, the
// foreman's speaking trumpet, the painter's brush or scraper, the town's name boards.
import * as THREE from "three";
import { V, Kit, lam } from "../bridge/build";
import { Pen, bodyFront, bodySide, fxContact, Outfit, sideSitUp } from "../bridge/toon";
import { LIGHTS, LOOK, LightPreset, WorldLook } from "../bridge/lights";
import { TONE, CHAR, untone } from "../bridge/shade";
import { NOINK } from "../bridge/ink";
import { Pool, Actor, Fx } from "../bridge/cast";
import { screenChecks, labelEchoes, QaPerson, Rect } from "../bridge/checks";
import { Horse, COATS } from "../hayes/horse";
import { V3, FPS, BLK, SUN, groundY, AM, TRUCK, DESK, TABLE, SET } from "./place";
import { buildStreet, buildRoom, buildTruck, buildPumper, Steamer, STEAM, PUMPER, StreetSet, RoomSet, RoomKind, BlockKey } from "./fsets";
import { actTex, act1Tex, act2Tex, petitionTex, orderTex, charterTex, signTex } from "./cpaint";
import type { St3, CardKind, Person3 } from "./story";
import { ITEMS, CAPTION_MUTE } from "./story";
import { words } from "./timeline";
import { buildProp, FgKind } from "./props";
type Light = St3["light"];
/** is this person seen from behind? Their `heading` (the way they face, a yaw: 0 = +z) points away from the camera */
export const backTo = (q: Person3, cam: THREE.Camera) => { if (q.heading === undefined || q.side) return false;
  const dx = q.p[0] - cam.position.x, dz = q.p[2] - cam.position.z, d = Math.hypot(dx, dz) || 1; return (dx * Math.sin(q.heading) + dz * Math.cos(q.heading)) / d > 0.2; };
const rod = (m: THREE.Mesh, a: THREE.Vector3, b: THREE.Vector3) => { const d = b.clone().sub(a); m.position.copy(a).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.clone().normalize()); m.scale.set(1, d.length(), 1); m.visible = true; };

const D = LIGHTS.day;
const ROOMP = (sky: string, lit: [number, number, number] = [1.1, 1.06, 0.98]): LightPreset => ({ ...D, fogNear: 30, fogFar: 200, lit, shade: [0.38, 0.37, 0.38], lift: [0.05, 0.05, 0.06], charTint: [1.02, 0.98, 0.94], sideTint: [0.92, 0.9, 0.9], hemiI: 0.74, sunI: 0, sunCol: "#ffffff", sky, ground: "#6a5a48", fog: "#2a2420" });
const LP: Record<Light, LightPreset> = {
  // New York today: a clear bright day
  today: { ...D, fogNear: 220, fogFar: 1500, lit: [1.34, 1.28, 1.16], shade: [0.54, 0.52, 0.56], lift: [0.065, 0.065, 0.075], charTint: [1.02, 0.99, 0.95], sideTint: [0.9, 0.9, 0.94], hemiI: 0.72, sunI: 2.3, sunCol: "#fff2dc", sky: "#a2c4e2", ground: "#8a8478", fog: "#dedcd4" },
  // New Amsterdam: a soft summer day over the fields
  dutch: { ...D, fogNear: 200, fogFar: 1400, lit: [1.3, 1.26, 1.12], shade: [0.56, 0.54, 0.56], lift: [0.07, 0.07, 0.075], charTint: [1.02, 0.99, 0.95], sideTint: [0.9, 0.9, 0.94], hemiI: 0.78, sunI: 2.1, sunCol: "#fff0d8", sky: "#a8c8e2", ground: "#7a8a52", fog: "#e2e0d4" },
  // the 1850s-1870 street: a hazy bright day
  old: { ...D, fogNear: 200, fogFar: 1400, lit: [1.28, 1.22, 1.1], shade: [0.56, 0.54, 0.58], lift: [0.07, 0.07, 0.08], charTint: [1.02, 0.99, 0.95], sideTint: [0.9, 0.9, 0.94], hemiI: 0.78, sunI: 2.0, sunCol: "#fff0d8", sky: "#b0c6da", ground: "#8e8478", fog: "#e2e0d6" },
  leg: ROOMP("#e0d8c4", [1.12, 1.08, 1.0]), club: ROOMP("#d8c8a8", [1.1, 1.02, 0.92]),
};
const LK: WorldLook = LOOK.day;
const BG: Record<Light, string> = { today: "#dedcd4", dutch: "#e2e0d4", old: "#e2e0d6", leg: "#2a2420", club: "#2a2420" };
type SetKey = "street" | "room";
const SETOF = (l: Light): SetKey => (["today", "dutch", "old"].includes(l) ? "street" : "room");
const LAMPLIT = (l: Light) => SETOF(l) !== "street";
const BLOCKOF: Record<string, BlockKey> = { today: "today", dutch: "amst", old: "old" };

// ---------------- cast ----------------
type Who = { o: Outfit; seed: number; key: string };
const who = (o: Outfit, seed: number, key: string): Who => ({ o, seed, key });
const H = (o: Partial<Outfit>) => ({ noParting: true, hairTop: 0.15, browY: 15, browLevel: true, ...o });
/** a fireman's helmet: black leather, the front shield in `sh` (with `mark` on it) */
const FIRE = (sh: string, mark?: string, markCol = "#120c16") => ({ hat: "fire", cap: "#1e1c1e", band: sh, shieldMark: mark, markCol, hatLevel: true, browLow: true, browUnderBrim: true });
export const OUT: Record<string, Who> = {
  // today: a firefighter in his tan turnout coat and black helmet (an orange-red shield); a grey-moustached senior man telling the
  // legend; a visiting boy in a green jacket
  ff: who({ jacket: "#b89a62", pants: "#a88c58", boots: "#1e1e22", ...FIRE("#d8602a"), skin: "#eec4a0", hair: "#4a3424", buttons: "#2a2a2a", sleeve: "#b89a62", shirt: "#2a2a30" } as Outfit, 6001, "ff"),
  senior: who({ jacket: "#22304a", pants: "#22304a", boots: "#141418", ...FIRE("#e8e2d2"), skin: "#e8bc98", hair: "#8e8a86", moustache: "#8e8a86", buttons: "#d8b24a", shirt: "#e8ecf2" } as Outfit, 6002, "senior"),
  boy: who(H({ jacket: "#3e8a4a", pants: "#3a4a6a", boots: "#2a2a2a", hat: "hair", hair: "#5a3a24", browCol: "#4a2e1e", buttons: "#3e8a4a", skin: "#f2cca8", build: "kid", shirt: "#f2eee4" }) as Outfit, 6003, "boy"),
  // New Amsterdam (1648): Stuyvesant in black with a broad white collar and a tall black hat, a grey-brown moustache and short
  // beard; two fire wardens in a brown and a grey coat, flat caps, each with a leather bucket; a townswoman
  // (fdny contact review 4: a broad-brimmed felt hat, not a top hat; a white falling collar, an orange sash, his wooden peg leg)
  stuyvesant: who({ jacket: "#1e1e24", pants: "#2a2a30", boots: "#141418", hat: "broad", cap: "#1a181e", band: "#6a5030", hatLevel: true, browUnderBrim: true, buttons: "#c8a050", skin: "#eec4a0", hair: "#6a5a4a", moustache: "#6a5a4a", beard: "#6a5a4a", beardShort: true, beardNoPatch: true, fallingCollar: "#f4f0e6", sash: "#e07a2a", pegLeg: true, sleeve: "#6a5a4c" } as Outfit, 6011, "stuyvesant"),
  warden1: who({ jacket: "#6a4a2e", pants: "#4a3e30", boots: "#2a1e18", hat: "broad", cap: "#3a3028", hatLevel: true, browUnderBrim: true, buttons: "#6a4a2e", skin: "#f0c8a4", hair: "#a88a5a", moustache: "#a88a5a", fallingCollar: "#e8dcc4" } as Outfit, 6012, "warden1"),
  warden2: who({ jacket: "#5a5e52", pants: "#3e3a34", boots: "#2a1e18", hat: "broad", cap: "#4a3a2a", hatLevel: true, browUnderBrim: true, buttons: "#5a5e52", skin: "#e8bc96", hair: "#3a2a1e", moustache: "#3a2a1e", fallingCollar: "#e2d8c4" } as Outfit, 6013, "warden2"),
  // 1664: an English sergeant hangs the new board: a red coat, a dark felt hat
  english: who({ jacket: "#a8282a", pants: "#3a3a44", boots: "#1e1e22", hat: "broad", cap: "#1e1e22", hatLevel: true, browUnderBrim: true, buttons: "#e8d8a0", skin: "#f0caa4", hair: "#7a5a3a", fallingCollar: "#f2eee4" } as Outfit, 6021, "english"),
  // 1798: volunteer firemen in red shirts and leather helmets (white shields); lawmakers in dark coats with white cravats, grey hair
  vol1: who({ jacket: "#b8282a", pants: "#2a2a30", boots: "#1e1e22", ...FIRE("#ece6d2"), skin: "#f0caa4", hair: "#5a3a24", moustache: "#5a3a24", buttons: "#ece6d2", sleeve: "#b8282a", shirt: "#b8282a" } as Outfit, 6031, "vol1"),
  vol2: who({ jacket: "#a82428", pants: "#3a3030", boots: "#1e1e22", ...FIRE("#e8d8a8"), skin: "#e8bc96", hair: "#3a2a1e", buttons: "#ece6d2", sleeve: "#a82428", shirt: "#a82428" } as Outfit, 6032, "vol2"),
  law1: who(H({ jacket: "#2a2e3e", pants: "#2a2e3e", boots: "#141418", hat: "hair", hair: "#8e8a86", browCol: "#6a6662", buttons: "#c8b080", skin: "#eec4a0", shirt: "#f4f4f0", tie: "#f4f4f0" }) as Outfit, 6041, "law1"),
  law2: who(H({ jacket: "#4a3a2e", pants: "#3a3028", boots: "#141418", hat: "hair", hair: "#6a5a4a", browCol: "#5a4a3a", buttons: "#c8b080", skin: "#f0caa4", shirt: "#f4f4f0", tie: "#f4f4f0", glasses: true }) as Outfit, 6042, "law2"),
  // a third 1798 member, seated at the desk: sandy hair, side whiskers, a bottle-green coat
  law4: who(H({ jacket: "#2e4a3a", pants: "#2e3a30", boots: "#141418", hat: "hair", hair: "#a88a5a", browCol: "#7a5a3a", moustache: "#a88a5a", buttons: "#c8b080", skin: "#f0caa4", shirt: "#f4f4f0", tie: "#f4f4f0" }) as Outfit, 6044, "law4"),
  // the 1850s volunteers: Engine Company 6's men (white shields with a black 6), a rival company's (yellow shields, green shirts:
  // blue is only ever the paid men's, fdny review 1)
  // (fdny review 4: every Engine 6 helmet but Tweed's read as Tweed changing face; the other red-shirt volunteers run with
  // Engine 8, clean-shaven or moustached, slim, never bearded)
  six1: who({ jacket: "#c02a2a", pants: "#2a2a30", boots: "#1e1e22", ...FIRE("#f2eee2", "8"), skin: "#f0caa4", hair: "#5a3a24", moustache: "#5a3a24", buttons: "#f2eee2", sleeve: "#c02a2a", shirt: "#c02a2a" } as Outfit, 6051, "six1"),
  six2: who({ jacket: "#b8262a", pants: "#3a3030", boots: "#1e1e22", ...FIRE("#f2eee2", "8"), skin: "#e8bc96", hair: "#2a2018", buttons: "#f2eee2", sleeve: "#b8262a", shirt: "#b8262a" } as Outfit, 6052, "six2"),
  six3: who({ jacket: "#c8302c", pants: "#2e2a2a", boots: "#1e1e22", ...FIRE("#f2eee2", "8"), skin: "#f2cca8", hair: "#8a6a44", moustache: "#8a6a44", buttons: "#f2eee2", sleeve: "#c8302c", shirt: "#c8302c" } as Outfit, 6053, "six3"),
  // the brawl's Engine 6 man seen from the front: the same man, his brows drawn (down, angry) under the helmet's brim
  six3b: who({ jacket: "#c8302c", pants: "#2e2a2a", boots: "#1e1e22", ...FIRE("#f2eee2", "8"), browUnderBrim: false, browY: 11, skin: "#f2cca8", hair: "#8a6a44", moustache: "#8a6a44", buttons: "#f2eee2", sleeve: "#c8302c", shirt: "#c8302c" } as Outfit, 6053, "six3b"),
  riv1: who({ jacket: "#2e6a3a", pants: "#2a2a30", boots: "#1e1e22", ...FIRE("#e8c040"), skin: "#eec4a0", hair: "#3a2a1e", moustache: "#3a2a1e", buttons: "#e8c040", sleeve: "#2e6a3a", shirt: "#2e6a3a" } as Outfit, 6061, "riv1"),
  riv2: who({ jacket: "#347040", pants: "#3a3030", boots: "#1e1e22", ...FIRE("#e8c040"), skin: "#f0caa4", hair: "#7a5434", buttons: "#e8c040", sleeve: "#347040", shirt: "#347040" } as Outfit, 6062, "riv2"),
  riv3: who({ jacket: "#2a6236", pants: "#2e2a2a", boots: "#1e1e22", ...FIRE("#e8c040"), skin: "#e8bc96", hair: "#2a2018", buttons: "#e8c040", sleeve: "#2a6236", shirt: "#2a6236" } as Outfit, 6063, "riv3"),
  // 1870: the lawmaker Tweed pushes the charter on is a different man from 1798's (fdny review 4): brown hair, side whiskers,
  // a green-grey coat
  law3: who(H({ jacket: "#3e4a3e", pants: "#34382e", boots: "#141418", hat: "hair", hair: "#5a3e28", browCol: "#4a2e1e", moustache: "#5a3e28", buttons: "#c8b080", skin: "#f2cca8", shirt: "#f4f4f0", tie: "#6a2a22" }) as Outfit, 6043, "law3"),
  // Tammany men at the club (1850s): a frock coat and a waistcoat, a brown suit
  tam1: who(H({ jacket: "#2a2a34", pants: "#2a2a34", boots: "#141418", hat: "hair", hair: "#4a3424", browCol: "#3a2a1e", moustache: "#4a3424", buttons: "#2a2a34", skin: "#eec4a0", shirt: "#f2eee4", tie: "#7a1e22" }) as Outfit, 6071, "tam1"),
  tam2: who(H({ jacket: "#6a4a32", pants: "#4a4038", boots: "#2a1e18", hat: "hair", hair: "#8a6a44", browCol: "#6a4a2a", buttons: "#6a4a32", skin: "#f0caa4", shirt: "#ece4d2", tie: "#2a3a5a" }) as Outfit, 6072, "tam2"),
  // William Tweed: as foreman (1849-50s) a big man in the company's red shirt, a white helmet with the black 6, dark hair and a
  // short brown beard; in 1870 the same face and beard, heavier, a black frock coat, a diamond pin, bare-headed
  tweed: who({ jacket: "#c02a2a", pants: "#2a2a30", boots: "#1e1e22", ...FIRE("#f2eee2", "6"), skin: "#eec4a0", hair: "#4a3020", moustache: "#6a4228", beard: "#6a4228", beardNoPatch: true, buttons: "#f2eee2", sleeve: "#c02a2a", shirt: "#c02a2a", build: "stout" } as Outfit, 6081, "tweed"),
  // 1870, at his old firehouse: the same, wearing his old Engine 6 helmet (fdny review 1: a helmet held flat read as a tray)
  bossH: who({ jacket: "#1e1e26", pants: "#2a2a30", boots: "#141418", ...FIRE("#f2eee2", "6"), skin: "#eec4a0", hair: "#4a3020", moustache: "#6a4228", beard: "#6a4228", beardNoPatch: true, buttons: "#e8c860", shirt: "#f4f0e6", tie: "#1e1e26", build: "stout" } as Outfit, 6081, "bossH"),
  boss: who(H({ jacket: "#1e1e26", pants: "#2a2a30", boots: "#141418", hat: "hair", hair: "#4a3020", browCol: "#3a2618", moustache: "#6a4228", beard: "#6a4228", beardNoPatch: true, buttons: "#e8c860", skin: "#eec4a0", shirt: "#f4f0e6", tie: "#1e1e26", build: "stout" }) as Outfit, 6081, "boss"),
  // 1865-1870: the paid men of the Metropolitan Fire Department in dark blue with brass buttons and black helmets (black shields
  // with brass rims); a state commissioner in grey with a top hat; the painter in a white smock and a cap
  paid1: who({ jacket: "#1e2a44", pants: "#1e2a44", boots: "#141418", ...FIRE("#2a2a2e"), skin: "#f0caa4", hair: "#4a3424", moustache: "#4a3424", buttons: "#d8b24a", shirt: "#1e2a44" } as Outfit, 6091, "paid1"),
  paid2: who({ jacket: "#22304e", pants: "#22304e", boots: "#141418", ...FIRE("#2a2a2e"), skin: "#e8bc96", hair: "#2a2018", buttons: "#d8b24a", shirt: "#22304e" } as Outfit, 6092, "paid2"),
  driver: who({ jacket: "#1e2a44", pants: "#1e2a44", boots: "#141418", ...FIRE("#2a2a2e"), skin: "#f0caa4", hair: "#7a5434", moustache: "#7a5434", buttons: "#d8b24a", shirt: "#1e2a44" } as Outfit, 6093, "driver"),
  commish: who({ jacket: "#5a5e66", pants: "#4a4e56", boots: "#1e1e22", hat: "tophat", cap: "#2a2a2e", hatLevel: true, browUnderBrim: true, buttons: "#5a5e66", skin: "#eec6a2", hair: "#8e8a86", moustache: "#8e8a86", shirt: "#ece8de", tie: "#2a2a30" } as Outfit, 6094, "commish"),
  painter: who({ jacket: "#ece6d6", pants: "#5a5048", boots: "#2a1e18", hat: "cap", cap: "#6a6a70", buttons: "#ece6d6", skin: "#f0c8a4", hair: "#3a2a1e", moustache: "#3a2a1e", sleeve: "#ece6d6" } as Outfit, 6095, "painter"),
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
  put(k: number, p: V3, cam: THREE.Camera, spin: number, s: number, flat: boolean, wall = false) { const m = this.list[k]; if (!m) return; m.visible = true; m.position.set(...p);
    if (flat) m.quaternion.setFromEuler(new THREE.Euler(-Math.PI / 2, 0, spin)); else if (wall) m.quaternion.setFromEuler(new THREE.Euler(0, Math.PI, spin)); else { m.quaternion.copy(cam.quaternion); m.rotateZ(spin); } m.scale.setScalar(s); }
}
/** papers at their real size (a letter, 21.6 x 27.9 cm; the 1798 act a printed broadside, 44 x 56 cm) */
export const CARD_SIZE: Record<CardKind, [number, number]> = { act: [0.44, 0.564], act1: [0.44, 0.564], act2: [0.44, 0.564], petition: [0.216, 0.277], order: [0.216, 0.277], charter: [0.31, 0.4] };

export class FdWorld {
  root = new THREE.Group();
  private pool = new Pool();
  private actors: Actor[] = []; private fxs: Fx[] = [];
  private hemi: THREE.HemisphereLight; private sun: THREE.DirectionalLight;
  private fog = new THREE.Fog("#2a2024", 80, 600); private bg = new THREE.Color();
  private street: StreetSet; private room: RoomSet;
  private cards: Record<CardKind, CardPool>;
  private grips: THREE.Mesh[] = []; private roomSign: THREE.Mesh;
  private truck: THREE.Group; private pumpers: THREE.Group[] = []; private steamer = new Steamer(); private horses: Horse[] = []; private collars: THREE.Mesh[] = [];
  private reins: THREE.Mesh[] = []; private ropes: THREE.Mesh[] = []; private knots: THREE.Mesh[] = [];
  private buckets: THREE.Group[] = []; private helmet = new THREE.Group(); private trumpet: THREE.Group; private brush: THREE.Group; private scraper: THREE.Group;
  private labels = ITEMS(); private echoes = labelEchoes(ITEMS(), words().map((w) => ({ w: w.w, f: Math.round(w.s * FPS) })), (f) => CAPTION_MUTE.some(([a, b]) => f >= a && f < b));
  private lastPeople: { back: boolean; name: string; p: V3; low: boolean; extra: boolean; s: number; mode?: string; seated: boolean; holds: boolean }[] = [];
  private fgPool = new Map<string, THREE.Group[]>();
  private frame: THREE.Mesh;
  private ray = new THREE.Raycaster();
  private frustum = new THREE.Frustum(); private m4 = new THREE.Matrix4(); private sph = new THREE.Sphere(); private v = new THREE.Vector3();

  constructor(kit: Kit) {
    void kit; const R = this.root;
    this.hemi = new THREE.HemisphereLight("#ffe9d0", "#5c4a44", 0.6);
    this.sun = new THREE.DirectionalLight("#fff0d6", 2.4);
    this.sun.castShadow = true; this.sun.shadow.mapSize.set(4096, 4096);
    R.add(this.hemi, this.sun, this.sun.target);
    this.street = buildStreet(); this.room = buildRoom();
    R.add(this.street.group, this.room.group);
    this.truck = buildTruck(); this.truck.visible = false; R.add(this.truck);
    for (const [b, t] of [["#c02a2a", "#e8c040"], ["#2e6a4a", "#e8c040"]]) { const p = buildPumper(b, t); p.visible = false; R.add(p); this.pumpers.push(p); }
    this.steamer.g.visible = false; R.add(this.steamer.g);
    for (const [k, c] of [["fd0", COATS.bay], ["fd1", COATS.darkbay]] as const) { const h = new Horse(c, 0, k, "#5a3a26"); h.rider(false, false); h.g.visible = false; R.add(h.g); this.horses.push(h);
      const tack = lam("fdTack", () => ({ color: "#2a1c14" })), t = new THREE.TorusGeometry(0.27, 0.06, 8, 20);
      t.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), V(Math.sin(0.62), Math.cos(0.62), 0))); t.scale(1, 1, 0.85);
      const col = new THREE.Mesh(t, tack); col.position.set(0.74, 0.22, 0); h.body.add(col); this.collars.push(col); }
    { const rm = lam("fdRein", () => ({ color: "#2a1c14" })); for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 1, 5), rm); m.visible = false; m.layers.set(NOINK); R.add(m); this.reins.push(m); } }
    { const rp = lam("fdRope", () => ({ color: "#c8b080" })); for (let i = 0; i < 2; i++) { const m = new THREE.Mesh(new THREE.BufferGeometry(), rp); m.visible = false; m.layers.set(NOINK); R.add(m); this.ropes.push(m);
      const k = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), rp); k.visible = false; k.layers.set(NOINK); R.add(k); this.knots.push(k); } }
    { const gm2 = new THREE.MeshBasicMaterial({ color: "#120c16" }); for (let i = 0; i < 10; i++) { const m = new THREE.Mesh(new THREE.CircleGeometry(1, 20), gm2); m.visible = false; m.layers.set(NOINK); m.renderOrder = 3; R.add(m); this.grips.push(m); } }
    const tx: Record<CardKind, () => THREE.Texture> = { act: actTex, act1: act1Tex, act2: act2Tex, petition: petitionTex, order: orderTex, charter: charterTex };
    this.cards = Object.fromEntries((Object.keys(tx) as CardKind[]).map((k) => [k, new CardPool(R, tx[k](), 2, CARD_SIZE[k][0], CARD_SIZE[k][1], NOINK)])) as Record<CardKind, CardPool>;
    this.frame = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 0.025), lam("fdFrame", () => ({ color: "#3a2416" }))); this.frame.visible = false; this.frame.layers.set(NOINK); R.add(this.frame);
    this.roomSign = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshLambertMaterial({ color: "#ffffff" })); this.roomSign.rotation.y = Math.PI; this.roomSign.layers.set(NOINK); this.roomSign.visible = false; R.add(this.roomSign);
    // a leather fire bucket: a tapered dark-brown pail, a painted band, a rope bail (its origin at the bail's top, where the hand is)
    for (let i = 0; i < 4; i++) { const g = new THREE.Group(), lea = lam("fdLeather", () => ({ color: "#4a2a18" })), band = lam("fdBucketB", () => ({ color: "#d8b04a" }));
      const b = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.105, 0.32, 16, 1, true), new THREE.MeshLambertMaterial({ color: "#4a2a18", side: THREE.DoubleSide })); b.position.y = -0.36; g.add(b);
      const bt = new THREE.Mesh(new THREE.CircleGeometry(0.105, 16), lea); bt.rotation.x = Math.PI / 2; bt.position.y = -0.52; g.add(bt);
      const bd = new THREE.Mesh(new THREE.CylinderGeometry(0.124, 0.12, 0.05, 16, 1, true), band); bd.position.y = -0.3; g.add(bd);
      const bail = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.012, 6, 16, Math.PI), lea); bail.position.y = -0.2; bail.scale.y = 1.4; g.add(bail);
      g.visible = false; g.traverse((o) => o.layers.set(NOINK)); R.add(g); this.buckets.push(g); }
    // a fireman's old leather helmet held in the hand (Tweed's, Engine Company 6): a black dome with a comb, a brim running long
    // at the back, a white front shield with a black 6 (its origin at the dome's middle, the shield toward local -z)
    { const H = this.helmet, blk = lam("fdHelmB", () => ({ color: "#1e1c1e" }));
      const dome = new THREE.Mesh(new THREE.SphereGeometry(0.12, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), blk); dome.scale.set(1, 1.0, 1.25); H.add(dome);
      const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.015, 24), blk); brim.scale.set(1, 1, 1.45); brim.position.z = 0.05; H.add(brim);
      const comb = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.03, 0.26), blk); comb.position.y = 0.115; H.add(comb);
      const sh = new THREE.Mesh(new THREE.PlaneGeometry(0.11, 0.13), new THREE.MeshLambertMaterial({ map: signTex("6", "", "#f2eee2", "#120c16", 220, 260) })); sh.rotation.y = Math.PI; sh.rotation.x = 0.25; sh.position.set(0, 0.08, -0.16); H.add(sh);
      H.visible = false; H.traverse((o) => o.layers.set(NOINK)); R.add(H); }
    // the foreman's speaking trumpet: a long brass cone (its origin at the mouthpiece, pointing up along +y)
    this.trumpet = new THREE.Group(); { const br = lam("fdBrassT", () => ({ color: "#e0b448" })); const c = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.02, 0.62, 16, 1, true), new THREE.MeshLambertMaterial({ color: "#e0b448", side: THREE.DoubleSide })); c.position.y = 0.31; this.trumpet.add(c);
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.012, 6, 20), br); rim.rotation.x = Math.PI / 2; rim.position.y = 0.62; this.trumpet.add(rim); }
    this.trumpet.visible = false; this.trumpet.traverse((o) => o.layers.set(NOINK)); R.add(this.trumpet);
    // the painter's brush (a handle and a dark-tipped bristle head) and the scraper (a handle and a flat steel blade); origin at the
    // grip, the tool along +y
    const tool = (head: THREE.Mesh) => { const g = new THREE.Group(), h = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.016, 0.24, 8), lam("fdHandle", () => ({ color: "#8a5a32" }))); h.position.y = 0.06; g.add(h, head); g.visible = false; g.traverse((o) => o.layers.set(NOINK)); R.add(g); return g; };
    { const hd = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.07, 0.02), lam("fdBristle", () => ({ color: "#e0b448" }))); hd.position.y = 0.21; this.brush = tool(hd); }
    { const hd = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.06, 0.008), lam("fdSteel", () => ({ color: "#b8bcc4" }))); hd.position.y = 0.2; this.scraper = tool(hd); }
  }

  private actor(i: number) { while (this.actors.length <= i) this.actors.push(new Actor(this.root)); return this.actors[i]; }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }

  /** the steam engine and its team: hitched (walking or standing, reins to the driver's hands) or unhitched (no horses) */
  private poseSteam(st: St3) {
    const s = st.steam; this.steamer.g.visible = !!s; this.horses.forEach((h) => (h.g.visible = false)); this.reins.forEach((m) => (m.visible = false));
    if (!s) return;
    this.steamer.g.position.set(...s.p); this.steamer.g.rotation.set(0, s.yaw, 0); this.steamer.hitch(!!s.hitched); this.steamer.setPanel(s.panel ?? "mfd", s.k ?? 1); this.steamer.g.updateMatrixWorld(true);
    if (!s.hitched) return;
    const fx = Math.cos(s.yaw), fz = -Math.sin(s.yaw);
    this.horses.forEach((h, i) => { const side = i ? 1 : -1, lx = 3.45, lz = side * 0.52, x = s.p[0] + fx * lx - fz * lz * -1, z = s.p[2] + fz * lx + fx * lz;
      // (local z to world: the engine's local +z maps to (sin yaw, cos yaw) in world xz)
      const wx = s.p[0] + fx * lx + Math.sin(s.yaw) * lz, wz = s.p[2] + fz * lx + Math.cos(s.yaw) * lz; void x; void z;
      h.g.visible = true; h.g.position.set(wx, 0, wz); h.g.rotation.set(0, s.yaw, 0); h.pose({ gait: s.moving ? "trot" : "stand", phase: (s.phase ?? 0) + i * 0.13, head: s.moving ? 0 : 0.1 }); h.g.updateMatrixWorld(true);
      const bit = h.bit.getWorldPosition(new THREE.Vector3());
      if (s.reins) { const hand = s.reins[i] ?? s.reins[0]; for (const k of [0, 1]) { const off = (k ? 1 : -1) * 0.06; rod(this.reins[i * 2 + k], bit.clone().add(V(Math.sin(s.yaw) * off, 0, Math.cos(s.yaw) * off)), V(...hand)); } } });
  }

  /** pose the world for shot `id` (spec st) at frame f */
  update(_id: number, st: St3, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const light: Light = st.light, L = LP[light], set = SETOF(light);
    const c = st.cam;
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll);
    cam.fov = c.fov; cam.near = set !== "street" || st.closeup ? 0.02 : 0.08; cam.far = 4000; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const focus = V(...(st.focus ?? c.look)), dist = cam.position.distanceTo(focus);
    cam.layers.enable(NOINK);
    // ---- lights ----
    const sunDir = this.v.set(...(st.sun ?? SUN)).normalize().clone();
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
    CHAR.uBodyGrad.value = L.bodyGrad; CHAR.uSideTint.value.set(...L.sideTint); CHAR.uLamp.value.x = LAMPLIT(light) ? 1 : 0;
    untone(L.fog, this.fog.color); this.fog.near = L.fogNear; this.fog.far = L.fogFar; scene.fog = this.fog; scene.background = this.bg.set(BG[light]);

    // ---------------- the sets ----------------
    this.street.group.visible = set === "street"; this.room.group.visible = set === "room";
    if (set === "street") { const bk = BLOCKOF[light]; for (const [k, g] of Object.entries(this.street.blocks)) g.visible = k === bk;
      const S = this.street; S.amOld.visible = S.amNew.visible = false;
      if (bk === "amst") { const b = st.board ?? "old";
        if (b === "old") { S.amOld.visible = true; S.amOld.position.set(BLK.AMST + AM.postX, AM.boardY, AM.postZ - 0.1); S.amOld.rotation.set(0, 0, 0); }
        else { S.amOld.visible = true; const dn = st.boardDown ?? [BLK.AMST + AM.postX + 0.9, 0.03, AM.postZ - 0.5]; S.amOld.position.set(...dn); S.amOld.rotation.set(Math.PI / 2, 0, -0.08);
          S.amNew.visible = true; const np = st.boardAt ?? [BLK.AMST + AM.postX, AM.boardY, AM.postZ - 0.1]; S.amNew.position.set(...np); S.amNew.rotation.set(0, 0, 0); } }
      S.oldSign.visible = !!st.oldSign; S.fire.visible = !!st.fire; if (st.fire) (S.fire.userData.tick as (f: number) => void)?.(f); }
    if (set === "room") { const Rm = this.room, kind = light as RoomKind;
      for (const [k, g] of Object.entries(Rm.dress)) g.visible = k === kind;
      Rm.table.visible = !st.noTable;
      Rm.win.intensity = 7; Rm.lamp.intensity = 4; }
    { const rs = st.roomSign; this.roomSign.visible = !!rs; if (rs) { const m = this.roomSign.material as THREE.MeshLambertMaterial; const tx = signTex(rs.text, rs.sub ?? "", rs.bg ?? "#2a3a2e", rs.fg ?? "#f2e6c4", 1536, rs.sub ? 420 : 320);
        if (m.map !== tx) { m.map = tx; m.needsUpdate = true; } this.roomSign.position.set(...rs.p); this.roomSign.scale.set(rs.w, rs.w * (rs.sub ? 420 : 320) / 1536, 1); } }
    // ---------------- vehicles ----------------
    this.truck.visible = !!st.truck; if (st.truck) { this.truck.position.set(...st.truck.p); this.truck.rotation.set(0, st.truck.yaw, 0); }
    this.ropes.forEach((m) => (m.visible = false)); this.knots.forEach((m) => (m.visible = false));
    this.pumpers.forEach((g, i) => { const q = st.pumpers?.[i]; g.visible = !!q; if (!q) return; g.position.set(...q.p); g.rotation.set(0, q.yaw, 0); g.updateMatrixWorld(true);
      // the drag rope: from the tongue's ring through the pullers' hands (a smooth curve), ending in a knot past the last hand
      if (q.rope?.length) { const ring = PUMPER.drag.clone().applyMatrix4(g.matrixWorld), pts = [ring, ...q.rope.map((h) => V(...h))];
        const last = pts[pts.length - 1], prev = pts[pts.length - 2], end = last.clone().add(last.clone().sub(prev).normalize().multiplyScalar(0.35)); end.y -= 0.05; pts.push(end);
        const curve = new THREE.CatmullRomCurve3(pts); const m = this.ropes[i]; m.geometry.dispose(); m.geometry = new THREE.TubeGeometry(curve, 60, 0.018, 6, false); m.visible = true;
        this.knots[i].position.copy(end); this.knots[i].visible = true; } });
    this.poseSteam(st);
    // ---------------- props ----------------
    // foreground things (fdny review 5: the bottom fifth never bare): built on first use, pooled by kind and length
    for (const list of this.fgPool.values()) for (const g of list) g.visible = false;
    { const used: Record<string, number> = {};
      for (const q of st.fg ?? []) { const key = `${q.kind}|${q.w ?? 0}`, n = used[key] ?? 0; used[key] = n + 1;
        let list = this.fgPool.get(key); if (!list) { list = []; this.fgPool.set(key, list); }
        while (list.length <= n) { const g = buildProp(q.kind as FgKind, q.w ?? 0); this.root.add(g); list.push(g); }
        const g = list[n]; g.visible = true; g.position.set(...q.p); g.rotation.set(0, q.yaw ?? 0, 0); g.scale.setScalar(q.s ?? 1); } }
    for (const p of Object.values(this.cards)) p.hide();
    const cn: Record<string, number> = {};
    for (const cd of st.cards ?? []) { const k = cn[cd.kind] ?? 0; cn[cd.kind] = k + 1; this.cards[cd.kind].put(k, cd.p, cam, cd.spin, cd.s, !!cd.flat, !!cd.wall); }
    // a framed paper hung on a wall (facing -z): a dark wooden frame round it, a little behind it
    { const fr = (st.cards ?? []).find((c) => c.frame); this.frame.visible = !!fr; if (fr) { const [w, h] = CARD_SIZE[fr.kind]; this.frame.position.set(fr.p[0], fr.p[1], fr.p[2] + 0.015); this.frame.scale.set(w * fr.s + 0.1, h * fr.s + 0.1, 1); } }
    this.grips.forEach((m, i) => { const q = st.grips?.[i]; m.visible = !!q; if (!q) return; m.position.set(...q); m.quaternion.copy(cam.quaternion); m.translateZ(0.012); m.scale.setScalar(0.026); });
    this.buckets.forEach((g, i) => { const q = st.buckets?.[i]; g.visible = !!q; if (q) { g.position.set(...q); g.rotation.set(0, 0, 0); } });
    this.helmet.visible = !!st.helmet; if (st.helmet) { this.helmet.position.set(...st.helmet.p); this.helmet.rotation.set(0, st.helmet.yaw, 0); }
    this.trumpet.visible = !!st.trumpet; if (st.trumpet) { this.trumpet.position.set(...st.trumpet.p); this.trumpet.rotation.set(0, 0, 0); this.trumpet.quaternion.setFromUnitVectors(V(0, 1, 0), V(...st.trumpet.dir).normalize()); }
    for (const [k, g] of [["brush", this.brush], ["scraper", this.scraper]] as const) { const t = st.tool?.kind === k ? st.tool : undefined; g.visible = !!t; if (t) { g.position.set(...t.p); g.quaternion.setFromUnitVectors(V(0, 1, 0), V(...t.dir).normalize()); } }
    // ---- cast ----
    this.frustum.setFromProjectionMatrix(this.m4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    const right = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0);
    const lightA = Math.round(Math.atan2(-sunDir.y, sunDir.dot(right)) / (Math.PI / 4)) * (Math.PI / 4);
    const people = (st.people ?? []).map((q0) => { const w = OUT[q0.who] ?? OUT.man; return { q: q0, w }; });
    this.lastPeople = people.map(({ q }) => ({ back: backTo(q, cam), name: q.who, p: (q.side?.sit ? [q.p[0], q.p[1] - sideSitUp((OUT[q.who] ?? OUT.man).o) * SUc, q.p[2]] : q.mode === "sit" ? [q.p[0], q.p[1] - 0.52, q.p[2]] : q.mode === "kneel" || q.mode === "kneel2" ? [q.p[0], q.p[1] - (q.mode === "kneel2" ? 0.48 : 0.4), q.p[2]] : q.p) as V3, low: !!q.low, extra: !!q.extra || !!q.side, s: q.s ?? 1, mode: q.mode, seated: !!q.seated, holds: !!q.hw?.length || !!q.side?.carry }));
    let ai = 0;
    for (const { q, w } of people) {
      if (!this.frustum.intersectsSphere(this.sph.set(this.v.set(q.p[0], q.p[1] + 1.1, q.p[2]), 3.5))) continue;
      const d = cam.position.distanceTo(this.v.set(q.p[0], q.p[1] + 1.2, q.p[2]));
      const [cw, ch, kk] = tier(d), act = this.actor(ai++), bl = 0, ks = q.s ?? 1;
      const o3 = V(...q.p), nx = cam.position.x - q.p[0], nz2 = cam.position.z - q.p[2], nl2 = Math.hypot(nx, nz2) || 1, n3 = V(nx / nl2, 0, nz2 / nl2), crs = V(n3.z, 0, -n3.x);
      const onCard = (wp: THREE.Vector3): [number, number] => { const dir = wp.clone().sub(cam.position), tt = o3.clone().sub(cam.position).dot(n3) / dir.dot(n3), pc = cam.position.clone().addScaledVector(dir, tt); return [pc.clone().sub(o3).dot(crs) / ks, (pc.y - q.p[1]) / ks]; };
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
    const cc = set !== "street" ? "#2a2420" : "#4a4440";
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
    const set = SETOF(st.light), ground = (x: number, z: number) => set === "street" ? groundY(x, z) : -1e9;
    if (set === "street") for (const q of st.people ?? []) { if (q.air || q.onBoard || q.side?.sit) continue; const g = ground(q.p[0], q.p[2]) + (q.y0 ?? 0); if (Math.abs(q.p[1] - g) > 0.16) out.push(`${q.who}: ${(q.p[1] - g).toFixed(2)} m off the ground`); }
    { const c = cam.position, g = ground(c.x, c.z); if (set === "street" && c.y < g + 0.08) out.push(`camera: under the ground (${(g - c.y).toFixed(1)} m)`); }
    // whole or fully out, and nothing in the Like / Share column (right of 84 %, 46-84 % down)
    this.root.updateMatrixWorld(true);
    { const boxes: [string, THREE.Box3][] = [], bx = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number) => new THREE.Box3(V(x0, y0, z0), V(x1, y1, z1));
      const rs = st.roomSign; if (rs) { const h = rs.w * (rs.sub ? 420 : 320) / 1536; boxes.push(["the room sign", bx(rs.p[0] - rs.w / 2, rs.p[1] - h / 2, rs.p[2] - 0.02, rs.p[0] + rs.w / 2, rs.p[1] + h / 2, rs.p[2] + 0.02)]); }
      for (const cd of st.cards ?? []) { const [w, h] = CARD_SIZE[cd.kind]; boxes.push([`the ${cd.kind}`, bx(cd.p[0] - w * cd.s / 2, cd.p[1] - h * cd.s / 2, cd.p[2] - 0.01, cd.p[0] + w * cd.s / 2, cd.p[1] + h * cd.s / 2, cd.p[2] + 0.01)]); }
      for (const [name, b0, b1] of st.wholes ?? []) boxes.push([name, bx(b0[0], b0[1], b0[2], b1[0], b1[1], b1[2])]);
      if (st.truck && !st.truckCrop) boxes.push(["the engine", new THREE.Box3().setFromObject(this.truck)]);
      if (st.steam && !st.steamCrop) { boxes.push(["the steam engine", new THREE.Box3().setFromObject(this.steamer.g)]); this.horses.forEach((h, i) => { if (h.g.visible) boxes.push([`horse ${i + 1}`, new THREE.Box3().setFromObject(h.g)]); }); }
      if (!st.pumpCrop) this.pumpers.forEach((g, i) => { if (g.visible) boxes.push([`pumper ${i + 1}`, new THREE.Box3().setFromObject(g)]); });
      if (set === "room" && st.light === "leg") { const ox = SET.room[0]; boxes.push(["the clerk's desk", bx(ox + DESK.x - DESK.w / 2, 0, DESK.z - DESK.d / 2, ox + DESK.x + DESK.w / 2, DESK.y + 0.1, DESK.z + DESK.d / 2)]); }
      if (set === "room" && st.light === "club" && !st.noTable) { const ox = SET.room[0]; boxes.push(["the table", bx(ox + TABLE.x - TABLE.w / 2, 0, TABLE.z - TABLE.d / 2, ox + TABLE.x + TABLE.w / 2, TABLE.y, TABLE.z + TABLE.d / 2)]); }
      void TRUCK;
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
void STEAM;
