// The Uncle Sam world: two sets (dsets.ts), only the one in shot is switched on.
// Look: character look B (bridge/toon.ts) and the background rules: sets carry no ink line, every light has a source,
// characters cast real shadows (a shadow twin turned to the light).
// Posed per frame: people (standing, walking in profile), the meat barrels (standing, stacked, rolling, plain or stamped
// "E.A.-U.S."), the army wagon and its team (hayes/horse.ts), the poster on the easel, the board's page, paper cards.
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
import { V3, FPS, SET, YARD_SUN, yardY } from "./place";
import { buildYard, buildRoom, YardSet, RoomSet, RoomKind, BLOCKS } from "./dsets";
import { Wagon, Barrel } from "./vehicles";
import { formTex, mirrorTex, brushTex, hamTex, boardTex, diaryTex } from "./dpaint";
import type { St3, CardKind, Person3 } from "./story";
import { ITEMS, CAPTION_MUTE } from "./story";
import { words } from "./timeline";
type Light = St3["light"];
/** is this person seen from behind? Their `heading` (the way they face, a yaw: 0 = +z) points away from the camera */
export const backTo = (q: Person3, cam: THREE.Camera) => { if (q.heading === undefined || q.side || q.ride) return false;
  const dx = q.p[0] - cam.position.x, dz = q.p[2] - cam.position.z, d = Math.hypot(dx, dz) || 1; return (dx * Math.sin(q.heading) + dz * Math.cos(q.heading)) / d > 0.2; };

const D = LIGHTS.day;
const LP: Record<Light, LightPreset> = {
  // Troy in 1812: a clear morning (the shade kept near neutral, never blue)
  yard: { ...D, fogNear: 220, fogFar: 1900, lit: [1.38, 1.3, 1.12], shade: [0.48, 0.47, 0.52], lift: [0.06, 0.06, 0.075], charTint: [1.03, 0.98, 0.92], sideTint: [0.9, 0.9, 0.94], hemiI: 0.68, sunI: 2.3, sunCol: "#fff0d4", sky: "#a6c8e4", ground: "#7a8a58", fog: "#dcdccc" },
  // the studio: north light from the tall window
  studio: { ...D, fogNear: 30, fogFar: 200, lit: [1.08, 1.05, 1.0], shade: [0.34, 0.34, 0.37], lift: [0.05, 0.05, 0.06], charTint: [1.02, 0.98, 0.95], sideTint: [0.92, 0.91, 0.92], hemiI: 0.64, sunI: 0, sunCol: "#ffffff", sky: "#c8c8c0", ground: "#5a4a3a", fog: "#2a2420" },
  // the Capitol chamber: warm, even light
  congress: { ...D, fogNear: 30, fogFar: 200, lit: [1.1, 1.04, 0.94], shade: [0.35, 0.33, 0.34], lift: [0.05, 0.048, 0.05], charTint: [1.03, 0.98, 0.93], sideTint: [0.92, 0.9, 0.89], hemiI: 0.66, sunI: 0, sunCol: "#ffe8c0", sky: "#d0c4a8", ground: "#5a2a2a", fog: "#2a2420" },
  // the board
  board: { ...D, fogNear: 30, fogFar: 200, lit: [1.1, 1.06, 0.98], shade: [0.36, 0.35, 0.37], lift: [0.05, 0.05, 0.06], charTint: [1.02, 0.98, 0.94], sideTint: [0.92, 0.9, 0.9], hemiI: 0.7, sunI: 0, sunCol: "#ffffff", sky: "#d0c8b8", ground: "#6a5a48", fog: "#2a2420" },
};
const LK: WorldLook = LOOK.day;
const BG: Record<Light, string> = { yard: "#dcdccc", studio: "#2a2420", congress: "#2a2420", board: "#2a2420" };
const SUN: Record<Light, V3> = { yard: YARD_SUN, studio: [0, 1, 0], congress: [0, 1, 0], board: [0, 1, 0] };
type SetKey = "yard" | "room";
const SETOF: Record<Light, SetKey> = { yard: "yard", studio: "room", congress: "room", board: "room" };
const ROOMOF: Partial<Record<Light, RoomKind>> = { studio: "studio", congress: "congress", board: "board" };
/** lamp-lit sets: characters take light from the point lights, their shadows fall from the key lamp */
const LAMPLIT = new Set<Light>(["studio", "congress", "board"]);

// ---------------- cast ----------------
type Who = { o: Outfit; seed: number; key: string };
const who = (o: Outfit, seed: number, key: string): Who => ({ o, seed, key });
/** a man in a suit and tie (1917, 1961) */
const SUIT = (jacket: string, extra: Partial<Outfit> = {}): Outfit => ({ jacket, pants: jacket, boots: "#2a1e18", hat: "hair", noParting: true, hairTop: 0.15, browY: 15, hair: "#3a2a20", buttons: jacket, skin: "#f0d2b0", shirt: "#f6f2e8", tie: "#3a2a4a", ...extra });
/** a Troy man of 1812: a tailcoat over a waistcoat, a stock at the neck (the shirt front), breeches and boots */
const COAT = (jacket: string, extra: Partial<Outfit> = {}): Outfit => ({ jacket, pants: "#c8b48a", boots: "#2a1e18", hat: "tophat", hair: "#5a4030", buttons: "#c8a050", skin: "#f0d2b0", shirt: "#f6f2e8", tie: "#f6f2e8", ...extra });
/** a worker at the packing house: shirt sleeves, braces, a cap */
const HAND = (shirt: string, extra: Partial<Outfit> = {}): Outfit => ({ jacket: shirt, pants: "#5a4a3a", boots: "#3a2a1e", hat: "cap", cap: "#5a4a3a", buttons: shirt, skin: "#eec6a2", hair: "#5a4030", braces: "#3a2a1e", ...extra });
/** a US infantryman of 1812: dark blue coat, white belts crossed, a shako, a musket */
const SOLDIER = (extra: Partial<Outfit> = {}): Outfit => ({ jacket: "#26365a", pants: "#e8e2d2", boots: "#1e1a1c", hat: "shako", belt: "#f1efe6", buttons: "#e8e2d2", rifle: true, grip: 0.3, skin: "#f0d2b0", ...extra });
const OUT: Record<string, Who> = {
  // Samuel Wilson, 46 in 1812: a dark green tailcoat, a buff waistcoat, a top hat, greying hair; known for a friendly face
  sam: who(COAT("#2f4a3a", { hair: "#8e8a86" }), 801, "sam"),
  // his workers
  w1: who(HAND("#d8c8a8", { braces: "#3a4a6a" }), 811, "w1"),
  w2: who(HAND("#a8b8c8", { cap: "#3a3a44", hair: "#2a1e18", skin: "#d8a880" }), 812, "w2"),
  // townspeople of Troy: a man in a top hat, a woman in a bonnet
  tm: who(COAT("#4a3a5a", { hair: "#3a2a20" }), 821, "tm"),
  tw: who({ jacket: "#8a4a3a", pants: "#8a4a3a", boots: "#3a2a20", hat: "bonnet", hair: "#5a3a24", buttons: "#e8dcc4", skin: "#f0d2b0", dress: "#3a4a6a" }, 822, "tw"),
  // soldiers
  s1: who(SOLDIER({ hair: "#3a2a20" }), 831, "s1"),
  s2: who(SOLDIER({ skin: "#e0b48c" }), 832, "s2"),
  s3: who(SOLDIER({ moustache: "#5a4030" }), 833, "s3"),
  // the teamster driving the army wagon
  driver: who(HAND("#8a7a5a", { hat: "fedora", cap: "#4a3a2a" }), 841, "driver"),
  // the artist, 1917: dark hair, shirt sleeves and a waistcoat (a painter at work)
  artist: who(SUIT("#9a7a52", { hair: "#2a1e18", tie: "#7a2a24", skin: "#f2d6b6" }), 851, "artist"),
  // members of Congress, 1961
  c1: who(SUIT("#2a2a32", { hair: "#8e8a86", glasses: true }), 861, "c1"),
  c2: who(SUIT("#3a3a44", { hair: "#3a2a1e", tie: "#2a3a5a" }), 862, "c2"),
  c3: who(SUIT("#4a4234", { hair: "#5a4030", tie: "#5a2a2a", build: "stout" }), 863, "c3"),
  man: who(SUIT("#5a5a5a"), 899, "man"),
  // a news crier of 1830 selling the New-York Gazette: shirt sleeves, a waistcoat, a cap
  news: who(HAND("#e8e0cc", { cap: "#5a4a3a", hair: "#7a4a2a", jacket: "#8a5a3a", braces: "#3a2a20" }), 871, "news"),
  // a historian today: tweed jacket, glasses, no hat
  hist: who(SUIT("#7a6a4a", { hair: "#4a3a2a", glasses: true, tie: "#2a4a3a", skin: "#e8c4a0" }), 881, "hist"),
  // Elbert Anderson, the army's contractor, 1812: a plum coat and a black top hat
  anderson: who(COAT("#4a3050", { hair: "#5a4434" }), 905, "anderson"),
};
// nobody carries the "nervous" sweat drop; brows sit under every cap
for (const w of Object.values(OUT)) { w.o.noDrop = true; if (w.o.hat === "cap" || w.o.hat === "visor") w.o.browLow = true; }
/** the wagon team: two work horses */
export const HORSES = [{ coat: COATS.bay, key: "us1", cloth: "#5a3a26" }, { coat: COATS.chestnut, key: "us2", cloth: "#5a3a26" }];
/** barrels in the pool: plain ones and stamped ones */
export const NB = 8, NBS = 64;
/** how far below a standing figure a kneeling one carries its head (metres) */
export const KNEEL_DROP = 0.4;

const SUc = 0.00216;
const tier = (d: number): [number, number, number] => d < 3.2 ? [1800, 3000, 3.0] : d < 6.5 ? [1080, 1800, 1.8] : d < 16 ? [480, 800, 0.8] : [240, 400, 0.4];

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

export class CrWorld {
  root = new THREE.Group();
  private pool = new Pool();
  private actors: Actor[] = []; private fxs: Fx[] = [];
  private hemi: THREE.HemisphereLight; private sun: THREE.DirectionalLight;
  private fog = new THREE.Fog("#2a2024", 80, 600); private bg = new THREE.Color();
  private yard: YardSet; private room: RoomSet;
  private wagon = new Wagon(); private barrels: Barrel[] = []; private stamped: Barrel[] = []; private opened: Barrel[] = [];
  private grass: Grass; private horses: Horse[] = []; private v2 = new THREE.Vector3();
  private cards: Record<CardKind, CardPool>;
  private puffs: THREE.Sprite[] = [];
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
    this.yard = buildYard(); this.room = buildRoom();
    R.add(this.yard.group, this.room.group);
    this.grass = new Grass(this.yard.group, this.yard.turf, 0.8);
    for (let k = 0; k < NB; k++) { const b = new Barrel(false); b.g.visible = false; R.add(b.g); this.barrels.push(b); }
    for (let k = 0; k < NBS; k++) { const b = new Barrel(true); b.g.visible = false; R.add(b.g); this.stamped.push(b); }
    for (let k = 0; k < 3; k++) { const b = new Barrel(true, true); b.g.visible = false; R.add(b.g); this.opened.push(b); }
    this.wagon.g.visible = false; R.add(this.wagon.g);
    this.cards = { paper: new CardPool(R, sheetTex(), 6, 0.24, 0.3, NOINK), form: new CardPool(R, formTex(), 3, 0.3, 0.38, NOINK), mirror: new CardPool(R, mirrorTex(), 2, 0.2, 0.3, NOINK), brush: new CardPool(R, brushTex(), 2, 0.05, 0.32, NOINK), ham: new CardPool(R, hamTex(), 8, 0.26, 0.39, NOINK),
      gazette: new CardPool(R, boardTex("gazette"), 1, 0.66, 0.447, NOINK), resdoc: new CardPool(R, boardTex("resolution"), 1, 0.66, 0.447, NOINK), diary: new CardPool(R, diaryTex(), 1, 0.66, 0.447, NOINK) };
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
    this.yard.group.visible = set === "yard"; this.room.group.visible = set === "room";
    if (set === "yard") this.grass.update(cam);
    if (set === "room") { const Rm = this.room, kind = ROOMOF[light]!;
      for (const [k, g] of Object.entries(Rm.dress)) g.visible = k === kind;
      Rm.lamp.intensity = kind === "congress" ? 10 : 0; Rm.win.intensity = kind === "board" ? 6 : kind === "studio" ? 6 : 11;
      if (kind === "studio") Rm.win.position.set(SET.room[0] + 2.2, 2.7, 0.2); else Rm.win.position.set(SET.room[0] - 1.0, 2.4, 2.0);
      const pg = Rm.pages[st.page ?? "gazette"]; if (Rm.map.map !== pg) { Rm.map.map = pg; Rm.map.needsUpdate = true; }
      const pt = Rm.posters[st.poster ?? "done"]; if (Rm.canvas.map !== pt) { Rm.canvas.map = pt; Rm.canvas.emissiveMap = pt; Rm.canvas.needsUpdate = true; } }
    // ---------------- vehicles ----------------
    this.wagon.g.visible = !!st.wagon; if (st.wagon) { this.wagon.g.position.set(...st.wagon.p); this.wagon.g.rotation.set(0, st.wagon.yaw, 0); for (const m of this.wagon.us) m.visible = !!st.wagon.us; }
    { let np = 0, ns = 0, no = 0; for (const q of st.barrels ?? []) { const b = q.open ? this.opened[no++] : q.stamp ? this.stamped[ns++] : this.barrels[np++]; if (!b) continue; b.g.visible = true; b.pose(q.p, q.yaw ?? 0, !!q.lying, q.roll ?? 0); }
      for (let i = np; i < this.barrels.length; i++) this.barrels[i].g.visible = false; for (let i = ns; i < this.stamped.length; i++) this.stamped[i].g.visible = false; for (let i = no; i < this.opened.length; i++) this.opened[i].g.visible = false; }
    this.yard.rack.visible = !!st.rack;
    // ---------------- props ----------------
    for (const p of Object.values(this.cards)) p.hide();
    const cn: Record<string, number> = {};
    for (const cd of st.cards ?? []) { const k = cn[cd.kind] ?? 0; cn[cd.kind] = k + 1; this.cards[cd.kind].put(k, cd.p, cam, cd.spin, cd.s, !!cd.flat); }
    this.puffs.forEach((s, i) => { const pf = st.puffs?.[i]; s.visible = !!pf; if (pf) { s.position.set(...pf.p); s.scale.setScalar(pf.s); const m2 = s.material as THREE.SpriteMaterial; m2.color.setRGB(...pf.c); m2.opacity = pf.a; m2.rotation = i * 1.7; m2.blending = pf.add ? THREE.AdditiveBlending : THREE.NormalBlending; } });

    // ---- cast ----
    this.frustum.setFromProjectionMatrix(this.m4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    const right = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0);
    const lightA = Math.round(Math.atan2(-sunDir.y, sunDir.dot(right)) / (Math.PI / 4)) * (Math.PI / 4);
    // no blinks: a frame that lands on a blink reads as shut, bored eyes (review UncleSam-20261208-0318)
    const blink = (seed: number) => { void seed; return 0; };
    // ---- horses: each is posed on the ground; its rider is a side-view card set on the saddle ----
    const riders: Person3[] = [];
    this.horses.forEach((h, i) => { const q = st.horses?.find((x) => x.k === i); h.g.visible = !!q; if (!q) return;
      h.g.position.set(...q.p); h.g.rotation.set(0, q.yaw, 0); h.rider(!!q.rider, !!q.rider);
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
      out.push(...screenChecks({ f, people: ppl, labels: f >= 0 ? this.labels : [], echoes: this.echoes })); }
    const set = SETOF[st.light], ground = (x: number, z: number) => set === "yard" ? yardY(x - SET.yard[0], z) : -1e9;
    // nobody stands in a building or inside a vehicle (riders in a truck bed or a wagon box are marked air and checked by eye)
    if (set === "yard") { const inV = (q: { p: V3 }, c: V3, yaw: number, x0: number, x1: number, hw: number) => { const dx = q.p[0] - c[0], dz = q.p[2] - c[2], lx = dx * Math.cos(yaw) - dz * Math.sin(yaw), lz = dx * Math.sin(yaw) + dz * Math.cos(yaw); return lx > x0 && lx < x1 && Math.abs(lz) < hw; };
      for (const q of st.people ?? []) { if (q.air) continue;
        if (BLOCKS.some(([x0, x1, z0, z1]) => q.p[0] > x0 && q.p[0] < x1 && q.p[2] > z0 && q.p[2] < z1)) out.push(`${q.who}: standing inside a building`);
        for (const b of st.barrels ?? []) if (Math.hypot(q.p[0] - b.p[0], q.p[2] - b.p[2]) < 0.36) out.push(`${q.who}: standing inside a barrel`);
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
