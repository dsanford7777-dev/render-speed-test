// The Claudette Colvin world: two sets (dsets.ts), only the one in shot is switched on.
// Look: character look B (bridge/toon.ts) and the background rules: sets carry no ink line, every light has a source,
// characters cast real shadows (a shadow twin turned to the light).
// Posed per frame: people (standing, walking in profile, sitting on a bus seat, a bunk or a court chair), the city bus
// (its inside is shot in place on the street), the patrol car, the board's page, her school books in the air.
import * as THREE from "three";
import { V, Kit } from "../bridge/build";
import { Pen, bodyFront, bodySide, fxContact, Outfit } from "../bridge/toon";
import { LIGHTS, LOOK, LightPreset, WorldLook } from "../bridge/lights";
import { TONE, CHAR, untone } from "../bridge/shade";
import { NOINK } from "../bridge/ink";
import { Pool, Actor, Fx } from "../bridge/cast";
import { screenChecks, labelEchoes, QaPerson, Rect } from "../bridge/checks";
import { ctex } from "../bridge/paint";
import { V3, FPS, SET, STREET_SUN, BUS } from "./place";
import { buildStreet, buildRoom, StreetSet, RoomSet, RoomKind } from "./dsets";
import { CityBus, Patrol } from "./vehicles";
import type { St3, Person3 } from "./story";
import { ITEMS, CAPTION_MUTE } from "./story";
import { words } from "./timeline";
type Light = St3["light"];
/** is this person seen from behind? Their `heading` (the way they face, a yaw: 0 = +z) points away from the camera */
export const backTo = (q: Person3, cam: THREE.Camera) => { if (q.heading === undefined || q.side) return false;
  const dx = q.p[0] - cam.position.x, dz = q.p[2] - cam.position.z, d = Math.hypot(dx, dz) || 1; return (dx * Math.sin(q.heading) + dz * Math.cos(q.heading)) / d > 0.2; };

const D = LIGHTS.day;
const room = (lit: [number, number, number], shade: [number, number, number], sky: string, extra: Partial<LightPreset> = {}): LightPreset =>
  ({ ...D, fogNear: 30, fogFar: 200, lit, shade, lift: [0.05, 0.05, 0.06], charTint: [1.02, 0.98, 0.94], sideTint: [0.92, 0.9, 0.9], hemiI: 0.66, sunI: 0, sunCol: "#ffffff", sky, ground: "#6a5a48", fog: "#2a2420", ...extra });
const LP: Record<Light, LightPreset> = {
  // Montgomery on a March afternoon: clear, warm sun from the west (the shade kept near neutral, never blue)
  street: { ...D, fogNear: 160, fogFar: 900, lit: [1.36, 1.28, 1.12], shade: [0.5, 0.48, 0.52], lift: [0.06, 0.06, 0.075], charTint: [1.03, 0.98, 0.93], sideTint: [0.9, 0.9, 0.94], hemiI: 0.7, sunI: 2.3, sunCol: "#fff0d4", sky: "#a6c8e4", ground: "#8a8478", fog: "#dcdccc" },
  // inside the bus: the same sun through the windows, the ceiling lamps on, a stronger sky fill
  bus: { ...D, fogNear: 160, fogFar: 900, lit: [1.3, 1.24, 1.1], shade: [0.52, 0.5, 0.52], lift: [0.07, 0.07, 0.08], charTint: [1.03, 0.98, 0.93], sideTint: [0.92, 0.91, 0.94], hemiI: 0.9, sunI: 2.0, sunCol: "#fff0d4", sky: "#c8d8e8", ground: "#8a7a62", fog: "#dcdccc" },
  class: room([1.1, 1.06, 0.98], [0.36, 0.35, 0.37], "#d0c8b8"),
  // the cell: grey daylight from the high window, dim
  cell: room([0.96, 0.96, 0.94], [0.3, 0.31, 0.33], "#a8b0b0", { hemiI: 0.56, charTint: [1.0, 0.98, 0.96] }),
  court55: room([1.06, 1.0, 0.92], [0.33, 0.31, 0.32], "#c8b8a0"),
  court56: room([1.06, 1.02, 0.95], [0.34, 0.33, 0.34], "#c8c0b0"),
  scotus: room([1.06, 1.04, 1.0], [0.34, 0.34, 0.35], "#d0ccc4"),
  court21: room([1.12, 1.1, 1.04], [0.38, 0.38, 0.4], "#d8d4cc", { hemiI: 0.74 }),
  meeting: room([1.06, 1.0, 0.9], [0.33, 0.31, 0.32], "#c8b8a0"),
  office: room([1.06, 1.02, 0.94], [0.34, 0.33, 0.34], "#c0c8b8"),
  board: room([1.1, 1.06, 0.98], [0.36, 0.35, 0.37], "#d0c8b8", { hemiI: 0.7 }),
};
const LK: WorldLook = LOOK.day;
const BG: Record<Light, string> = { street: "#dcdccc", bus: "#dcdccc", class: "#2a2420", cell: "#2a2420", court55: "#2a2420", court56: "#2a2420", scotus: "#2a2420", court21: "#2a2420", meeting: "#2a2420", office: "#2a2420", board: "#2a2420" };
type SetKey = "street" | "room";
const SETOF = (l: Light): SetKey => (l === "street" || l === "bus" ? "street" : "room");
/** lamp-lit sets: characters take light from the point lights, their shadows fall from the key lamp */
const LAMPLIT = new Set<Light>(["class", "cell", "court55", "court56", "scotus", "court21", "meeting", "office", "board"]);

// ---------------- cast ----------------
type Who = { o: Outfit; seed: number; key: string };
const who = (o: Outfit, seed: number, key: string): Who => ({ o, seed, key });
/** a smooth hairline above the brows (Sinks review 6: the default line read as a cap with brows painted on it) */
const HAIR: Partial<Outfit> = { hat: "hair", noParting: true, hairTop: 0.15, browY: 15 };
/** a man of the 1950s in a suit and tie */
const SUIT = (jacket: string, skin: string, extra: Partial<Outfit> = {}): Outfit => ({ jacket, pants: jacket, boots: "#2a1e18", ...HAIR, hair: "#2a1e18", buttons: jacket, skin, shirt: "#f6f2e8", tie: "#3a2a4a", ...extra });
/** a woman of the 1950s: a dress, a cardigan or a coat over it */
const LADY = (jacket: string, dress: string, skin: string, extra: Partial<Outfit> = {}): Outfit => ({ jacket, pants: dress, boots: "#2a1e18", ...HAIR, hair: "#2a1e18", buttons: jacket, skin, dress, ...extra });
/** a judge's black robe over a white collar */
const ROBE = (skin: string, hair: string, extra: Partial<Outfit> = {}): Outfit => ({ jacket: "#1c1a22", pants: "#1c1a22", boots: "#1a1410", ...HAIR, hair, buttons: "#1c1a22", skin, dress: "#1c1a22", shirt: "#f2eee6", ...extra });
const DK = "#6e4630", MD = "#8a5a3a", LT = "#f0d2b0";
const OUT: Record<string, Who> = {
  // Claudette Colvin at 15: one navy school dress everywhere (a white jacket on the bus and a dress in the rooms read as two girls), short curled hair
  cv: who(LADY("#2c3a5e", "#2c3a5e", "#5e3a26", { hair: "#16100e", hairTop: 0.28, browY: 17, curls: true }), 801, "cv"),
  // Claudette Colvin at 82 (2021): grey hair, glasses, a plum jacket over a dark dress
  cv82: who(LADY("#6a3a5e", "#2a2030", "#5e3a26", { hair: "#b8b4ae", glasses: true, curls: true }), 802, "cv82"),
  // the driver: a grey transit uniform and a visor cap
  driver: who({ jacket: "#5a626e", pants: "#5a626e", boots: "#1e1a18", hat: "visor", cap: "#3a4250", band: "#1e2228", browLow: true, buttons: "#c8c0a0", skin: LT, hair: "#5a4030", shirt: "#e8e4da", tie: "#1e2228" }, 811, "driver"),
  // the white woman passenger: a green coat, a small hat drawn as her hair
  wpass: who(LADY("#e8e0cc", "#5a7a5a", "#f0d0b0", { hair: "#7a5434" }), 812, "wpass"),
  // the two officers: dark blue, visor caps with a gold band
  off1: who({ jacket: "#26304a", pants: "#26304a", boots: "#14141a", hat: "visor", cap: "#1e2436", band: "#b8902e", browLow: true, buttons: "#d8b84a", skin: LT, hair: "#4a3424", shirt: "#d8dce4", tie: "#14141a", build: "stout" }, 821, "off1"),
  off2: who({ jacket: "#26304a", pants: "#26304a", boots: "#14141a", hat: "visor", cap: "#1e2436", band: "#b8902e", browLow: true, buttons: "#d8b84a", skin: "#eec6a2", hair: "#8a6a44", shirt: "#d8dce4", tie: "#14141a", moustache: "#8a6a44" }, 822, "off2"),
  // white riders up front and Black riders behind (extras)
  wr1: who(SUIT("#6a5a44", LT, { hair: "#6a4a30" }), 831, "wr1"),
  wr2: who(LADY("#6a7a9a", "#6a7a9a", "#f2d6b8", { hair: "#c89a5a" }), 832, "wr2"),
  wr3: who(SUIT("#4a4a52", "#eec6a2", { hair: "#8e8a86" }), 833, "wr3"),
  wr4: who(LADY("#3a5a8a", "#3a5a8a", LT, { hair: "#4a3020" }), 834, "wr4"),
  wr5: who(SUIT("#7a6a54", "#f2d6b8", { hair: "#a87a44", tie: "#2a4a3a" }), 835, "wr5"),
  br1: who(SUIT("#3a4a3a", DK, { tie: "#7a2a24" }), 841, "br1"),
  br2: who(LADY("#c8a050", "#7a4a3a", MD, {}), 842, "br2"),
  br3: who({ jacket: "#3a5a7a", pants: "#3a4a5a", boots: "#2a1e18", hat: "cap", cap: "#8a7a5a", browLow: true, buttons: "#3a5a7a", skin: "#5a3a28", hair: "#16100e", shirt: "#d8d0c0" }, 843, "br3"),
  br4: who(LADY("#7a5a8a", "#4a3a5a", DK, {}), 844, "br4"),
  // Rosa Parks (Dec 1, 1955): glasses, a tan coat, her hair up
  parks: who(LADY("#a8865a", "#5a4a3a", "#9a6a48", { hair: "#2a1e18", glasses: true }), 851, "parks"),
  // the leaders: three men in suits
  l1: who(SUIT("#2a2a34", MD, { moustache: "#1e1614", tie: "#5a2a2a" }), 861, "l1"),
  l2: who(SUIT("#3a3a44", DK, { glasses: true, tie: "#2a3a5a" }), 862, "l2"),
  l3: who(SUIT("#4a4234", "#5a3a28", { tie: "#3a5a3a", build: "stout" }), 863, "l3"),
  // Fred Gray, 25, the lawyer who filed Browder v. Gayle
  gray: who(SUIT("#2a2e3a", "#6a4430", { tie: "#7a2a24" }), 871, "gray"),
  // the other plaintiffs: Aurelia Browder, Susie McDonald (77), Mary Louise Smith (18)
  browder: who(LADY("#4a6a8a", "#4a6a8a", MD, {}), 872, "browder"),
  mcdonald: who(LADY("#8a6a3a", "#5a4428", DK, { hair: "#3a3a3a" }), 873, "mcdonald"),
  smith: who(LADY("#c86a4a", "#c86a4a", "#7a4a30", {}), 874, "smith"),
  // the judges: 1955 (circuit court), the three-judge panel in 1956, Judge Calvin L. Williams in 2021
  j55: who(ROBE(LT, "#8e8a86"), 881, "j55"),
  j1: who(ROBE(LT, "#8e8a86", { glasses: true }), 882, "j1"),
  j2: who(ROBE("#eec6a2", "#5a4030"), 883, "j2"),
  j3: who(ROBE(LT, "#3a2a20"), 884, "j3"),
  j21: who(ROBE("#5a3a28", "#16100e", { glasses: true }), 885, "j21"),
  s1: who(ROBE("#eec6a2", "#d8d4cc", { glasses: true }), 886, "s1"),
  s2: who(ROBE(LT, "#6a4a30"), 887, "s2"),
  s3: who(ROBE("#f2d6b8", "#a8a4a0", { moustache: "#a8a4a0" }), 888, "s3"),
  // the clerk who reads the charges; the history teacher
  clerk: who(SUIT("#5a5048", LT, { hair: "#6a4a30", tie: "#2a3a5a" }), 891, "clerk"),
  teacher: who(LADY("#3a6a5a", "#2a4a40", MD, { hair: "#2a1e18" }), 892, "teacher"),
  man: who(SUIT("#5a5a5a", LT), 899, "man"),
};
// nobody carries the "nervous" sweat drop
for (const w of Object.values(OUT)) w.o.noDrop = true;

const SUc = 0.00216;
const tier = (d: number): [number, number, number] => d < 3.2 ? [1800, 3000, 3.0] : d < 6.5 ? [1080, 1800, 1.8] : d < 16 ? [480, 800, 0.8] : [240, 400, 0.4];

/** her school books: a closed book's cover (cloth, a paler spine band) */
const bookTex = () => ctex("cvBook", 256, 340, (g, r) => { g.fillStyle = "#6a2a24"; g.fillRect(0, 0, 256, 340); g.fillStyle = "#f2ead6"; g.fillRect(236, 8, 16, 324); g.fillStyle = "#4a1a16"; g.fillRect(0, 0, 30, 340);
  g.strokeStyle = "#d8b860"; g.lineWidth = 6; g.strokeRect(60, 60, 150, 90); for (let i = 0; i < 300; i++) { g.fillStyle = r() > 0.5 ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.08)"; g.fillRect(r() * 256, r() * 340, 3, 3); } });
/** handcuffs: two steel rings and the chain between them, on a clear card */
const cuffsTex = () => ctex("cvCuffs", 256, 128, (g) => { g.clearRect(0, 0, 256, 128); g.lineWidth = 14; g.strokeStyle = "#2a2a30"; for (const x of [62, 194]) { g.beginPath(); g.arc(x, 64, 42, 0, 6.3); g.stroke(); }
  g.lineWidth = 8; g.strokeStyle = "#c8ccd4"; for (const x of [62, 194]) { g.beginPath(); g.arc(x, 64, 42, 0, 6.3); g.stroke(); } g.fillStyle = "#2a2a30"; g.fillRect(104, 58, 48, 12); });
class CardPool {
  list: THREE.Mesh[] = [];
  constructor(root: THREE.Object3D, tex: THREE.Texture, n: number, w: number, h: number, layer: number, flat = false) {
    const mat = new THREE.MeshLambertMaterial({ map: tex, side: THREE.DoubleSide, ...(flat ? { transparent: true, alphaTest: 0.5 } : {}) });
    for (let i = 0; i < n; i++) { const m = new THREE.Mesh(flat ? new THREE.PlaneGeometry(w, h) : new THREE.BoxGeometry(w, h, 0.035), mat); m.visible = false; m.layers.set(layer); m.castShadow = true; root.add(m); this.list.push(m); }
  }
  hide() { for (const m of this.list) m.visible = false; }
  put(k: number, p: V3, rot: V3) { const m = this.list[k]; if (!m) return; m.visible = true; m.position.set(...p); m.rotation.set(...rot); }
}

export class CvWorld {
  root = new THREE.Group();
  private pool = new Pool();
  private actors: Actor[] = []; private fxs: Fx[] = [];
  private hemi: THREE.HemisphereLight; private sun: THREE.DirectionalLight; private bulb: THREE.PointLight;
  private fog = new THREE.Fog("#2a2024", 80, 600); private bg = new THREE.Color();
  private street: StreetSet; private room: RoomSet;
  private bus = new CityBus(); private car = new Patrol();
  private books: CardPool;
  private cuffs: CardPool;
  private labels = ITEMS(); private echoes = labelEchoes(ITEMS(), words().map((w) => ({ w: w.w, f: Math.round(w.s * FPS) })), (f) => CAPTION_MUTE.some(([a, b]) => f >= a && f < b));
  private lastPeople: { back: boolean; name: string; p: V3; low: boolean; extra: boolean; s: number; mode?: string; seated: boolean; holds: boolean }[] = [];
  private ray = new THREE.Raycaster();
  private frustum = new THREE.Frustum(); private m4 = new THREE.Matrix4(); private sph = new THREE.Sphere(); private v = new THREE.Vector3();

  constructor(kit: Kit) {
    void kit; const R = this.root;
    this.hemi = new THREE.HemisphereLight("#ffe9d0", "#5c4a44", 0.6);
    this.sun = new THREE.DirectionalLight("#fff0d6", 2.4);
    this.sun.castShadow = true; this.sun.shadow.mapSize.set(4096, 4096);
    this.bulb = new THREE.PointLight("#fff2d8", 0, 9, 1.2);
    R.add(this.hemi, this.sun, this.sun.target, this.bulb);
    this.street = buildStreet(); this.room = buildRoom();
    R.add(this.street.group, this.room.group);
    for (const v of [this.bus, this.car]) { v.g.visible = false; R.add(v.g); }
    this.books = new CardPool(R, bookTex(), 3, 0.2, 0.27, NOINK);
    this.cuffs = new CardPool(R, cuffsTex(), 1, 0.2, 0.1, NOINK, true);
  }

  private actor(i: number) { while (this.actors.length <= i) this.actors.push(new Actor(this.root)); return this.actors[i]; }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }

  /** pose the world for shot `id` (spec st) at frame f */
  update(_id: number, st: St3, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    void f; const light: Light = st.light, L = LP[light], set = SETOF(light);
    const c = st.cam;
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll);
    cam.fov = c.fov; cam.near = set === "room" || light === "bus" ? 0.04 : 0.1; cam.far = 1600; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const focus = V(...(st.focus ?? c.look)), dist = cam.position.distanceTo(focus);
    cam.layers.enable(NOINK);
    // ---- lights ----
    const sunDir = this.v.set(...STREET_SUN).normalize().clone();
    this.hemi.color.set(L.sky); this.hemi.groundColor.set(L.ground); this.hemi.intensity = L.hemiI;
    this.sun.color.set(L.sunCol); this.sun.intensity = L.sunI; this.sun.castShadow = L.sunI > 0;
    const Rr = THREE.MathUtils.clamp(dist * 1.15 + 6, 10, st.shadowR ?? 50);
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
    this.street.group.visible = set === "street"; this.room.group.visible = set === "room";
    if (set === "room") { const Rm = this.room, kind = light as RoomKind;
      for (const [k, g] of Object.entries(Rm.dress)) g.visible = k === kind;
      Rm.lamp.intensity = kind === "cell" ? 3 : 7; Rm.win.intensity = kind === "cell" ? 5 : kind === "board" ? 6 : 9;
      const pg = Rm.pages[st.page ?? "record"]; if (Rm.map.map !== pg) { Rm.map.map = pg; Rm.map.needsUpdate = true; } }
    // ---------------- vehicles ----------------
    this.bus.g.visible = set === "street" && !!st.bus; if (st.bus) { this.bus.g.position.set(...st.bus.p); this.bus.g.rotation.set(0, st.bus.yaw, 0); }
    this.car.g.visible = set === "street" && !!st.car; if (st.car) { this.car.g.position.set(...st.car.p); this.car.g.rotation.set(0, st.car.yaw, 0); }
    // the bus's ceiling lamps light its inside for the shots in it
    this.bulb.intensity = light === "bus" && st.bus ? 5 : 0;
    if (st.bus) { const b = st.bus, k = st.bulbX ?? 0; this.bulb.position.set(b.p[0] + k * Math.cos(b.yaw), BUS.roof - 0.45, b.p[2] - k * Math.sin(b.yaw)); }
    // ---------------- props ----------------
    this.books.hide();
    (st.books ?? []).forEach((bk, i) => this.books.put(i, bk.p, bk.rot));
    this.cuffs.hide(); if (st.cuffs) this.cuffs.put(0, st.cuffs.p, st.cuffs.rot);

    // ---- cast ----
    this.frustum.setFromProjectionMatrix(this.m4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    const right = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0);
    const lightA = Math.round(Math.atan2(-sunDir.y, sunDir.dot(right)) / (Math.PI / 4)) * (Math.PI / 4);
    const people = (st.people ?? []).map((q) => ({ q, w: OUT[q.who] ?? OUT.man }));
    this.lastPeople = people.map(({ q }) => ({ back: backTo(q, cam), name: q.who, p: (q.mode === "sit" ? [q.p[0], q.p[1] - 0.5 * (q.s ?? 1), q.p[2]] : q.p) as V3, low: !!q.low, extra: !!q.extra || !!q.side, s: q.s ?? 1, mode: q.mode, seated: !!q.seated, holds: !!q.hw?.length || !!q.side?.carry }));
    const key = st.key ?? [focus.x, focus.y + 2.2, focus.z - 1.5] as V3;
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
        const pw = q.side.point, py = pw ? onCard(V(...pw)) : null, point = py ? [300 + (mirror ? -py[0] : py[0]) / SUc, 975 - py[1] / SUc] as [number, number] : undefined;
        const kkey = `S|${w.key}|${q.expr}|${ph}|${bl}|${lt.toFixed(2)}|${carry ? carry.map((x) => Math.round(x / 12)).join(",") : ""}|${point ? point.map((x) => Math.round(x / 12)).join(",") : ""}|${q.side.stand ? "st" : ""}|${q.side.stride ?? 0.8}`;
        act.r = this.pool.req(kkey, cw, ch, kk, (p: Pen) => bodySide(p, w.o, { mode: q.side!.stand ? "stand" : "march", phase: ph, expr: q.expr, blink: bl, stride: q.side!.stride ?? 0.8, stomp: 0.4, light: lt, seed: w.seed, carry, point }));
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
      act.mesh.rotation.set(0, Math.atan2(cam.position.x - q.p[0], cam.position.z - q.p[2]), q.tilt ?? 0);
      act.mesh.scale.set((mirror ? -1 : 1) * ks, ks, 1);
      act.mesh.castShadow = false; act.mesh.receiveShadow = false;
      act.caster.visible = !q.noShadow; act.caster.position.set(...q.p); act.caster.scale.copy(act.mesh.scale);
      act.caster.rotation.set(0, L.sunI <= 0 || LAMPLIT.has(light) ? Math.atan2(key[0] - q.p[0], key[2] - q.p[2]) : Math.atan2(sunDir.x, sunDir.z), 0);
    }
    for (let i = ai; i < this.actors.length; i++) this.actors[i].mesh.visible = this.actors[i].caster.visible = false;
    // ---- contact shadows (not for people sitting: their feet are off the floor) ----
    const cc = set === "room" ? "#2a2420" : "#4a4436";
    let fi = 0;
    for (const { q } of people) {
      if (q.low || q.mode === "sit" || q.noShadow) continue;
      const pos: V3 = [q.p[0], q.p[1] + 0.03, q.p[2]];
      if (!this.frustum.intersectsSphere(this.sph.set(this.v.set(...pos), 0.6))) continue;
      const e2 = this.fx(fi++);
      e2.r = this.pool.req(`blob|contact|${cc}`, 128, 128, 1, (p) => fxContact(p, cc));
      e2.use(false); e2.mesh.visible = true; e2.mesh.position.set(...pos); e2.mesh.rotation.set(-Math.PI / 2, 0, 0); e2.mesh.scale.set(0.55 * (q.s ?? 1), 0.42 * (q.s ?? 1), 1);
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
    // ---- the shared screen checks (bridge/checks.ts): labels on heads, heads under YouTube's buttons (the digest's Like /
    // Share column: strictRight), nobody big enough to read, the sit pose, labels that only repeat the caption ----
    { const rect = (c: V3, x0: number, x1: number, y0: number, y1: number): Rect | null => { let a = 9, b = -9, cc = 9, d = -9;
        for (const [dx, dy] of [[x0, y0], [x1, y0], [x0, y1], [x1, y1]]) { p.set(c[0], c[1] + dy, c[2]).addScaledVector(right, dx); if (p.clone().sub(cam.position).dot(cam.getWorldDirection(this.v)) < 0.15) return null; p.project(cam); a = Math.min(a, p.x); b = Math.max(b, p.x); cc = Math.min(cc, p.y); d = Math.max(d, p.y); }
        return [a, cc, b, d]; };
      const ppl: QaPerson[] = this.lastPeople.map((q) => ({ name: q.name, head: rect(q.p, -0.25 * q.s, 0.25 * q.s, 1.2 * q.s, 1.68 * q.s), body: rect(q.p, -0.17 * q.s, 0.17 * q.s, 0.72 * q.s, 1.12 * q.s), extra: q.extra, holds: q.holds, mode: q.mode, seated: q.seated }));
      out.push(...screenChecks({ f, people: ppl, labels: f >= 0 ? this.labels : [], echoes: this.echoes, strictRight: true })); }
    const set = SETOF(st.light);
    // on the street everyone stands on the street or the sidewalk (people inside the bus are marked air)
    if (set === "street") { for (const q of st.people ?? []) { if (q.air) continue;
      const g = Math.abs(q.p[2] - 4.5) < 4.5 ? 0 : 0.15; if (Math.abs(q.p[1] - g) > 0.08) out.push(`${q.who}: ${(q.p[1] - g).toFixed(2)} m off the ground`);
      if (st.bus) { const b = st.bus, dx = q.p[0] - b.p[0], dz = q.p[2] - b.p[2], lx = dx * Math.cos(b.yaw) - dz * Math.sin(b.yaw), lz = dx * Math.sin(b.yaw) + dz * Math.cos(b.yaw); if (lx > BUS.xb && lx < BUS.xf && Math.abs(lz) < BUS.hw) out.push(`${q.who}: standing inside the bus's body (mark riders air)`); } } }
    // world matrices must be current before any ray is cast (a mesh not drawn yet still sits at the origin)
    this.root.updateMatrixWorld(true);
    for (const [name, at, r] of st.subjects ?? []) {
      const v3 = V(...at);
      p.copy(v3).project(cam);
      if (p.z > 1 || Math.abs(p.x) > 0.92 || Math.abs(p.y) > 0.9) { out.push(`${name}: not in shot`); continue; }
      if (p.y < -0.22 && Math.abs(p.x) < 0.6) out.push(`${name}: under the subtitles`);
      const dir = v3.clone().sub(cam.position), dist = dir.length();
      this.ray.set(cam.position, dir.normalize()); this.ray.far = dist; this.ray.camera = cam; this.ray.layers.set(0); this.ray.layers.enable(NOINK);
      const hit = this.ray.intersectObject(this.root, true).find((h) => {
        const m = h.object as THREE.Mesh, mat = m.material as THREE.Material;
        if (!m.isMesh) return false;
        let o: THREE.Object3D | null = m; while (o) { if (!o.visible) return false; o = o.parent; }
        return !(Array.isArray(mat) ? false : mat.transparent || (mat as THREE.Material & { alphaTest?: number }).alphaTest > 0 || mat.colorWrite === false);
      });
      if (hit && hit.distance < dist - r) out.push(`${name}: hidden behind something ${(dist - hit.distance).toFixed(2)} m in front of it (${((hit.object as THREE.Mesh).material as THREE.Material).name || (hit.object as THREE.Mesh).geometry.type} at ${hit.point.x.toFixed(1)}, ${hit.point.y.toFixed(1)}, ${hit.point.z.toFixed(1)})`);
    }
    return out;
  }
}
void SET;
