// The Desmond Doss world: four sets (dsets.ts), only the one in shot is switched on.
// Look: character look B (bridge/toon.ts) and the background rules: sets carry no ink line, every light has a source,
// characters cast real shadows (a shadow twin turned to the light), grass near the camera on every lawn.
// Posed per frame: people (standing, kneeling, walking in profile, lying), Doss's rope and the man in its sling, a rifle,
// thrown boots, the medal, paper cards and puffs of smoke and dirt.
// Non-graphic throughout: nobody is shown hurt; the wounded lie still or sit, eyes closed or looking on.
import * as THREE from "three";
import { V, Kit } from "../bridge/build";
import { Pen, bodyFront, bodySide, fxContact, Outfit, slingKnotUp } from "../bridge/toon";
import { LIGHTS, LOOK, LightPreset, WorldLook } from "../bridge/lights";
import { TONE, CHAR, untone } from "../bridge/shade";
import { NOINK, AFTERINK } from "../bridge/ink";
import { Pool, Actor, Fx } from "../bridge/cast";
import { Grass } from "../bridge/grass";
import { RopeLine } from "../bridge/rope";
import { screenChecks, labelEchoes, QaPerson, Rect } from "../bridge/checks";
import { M } from "../frozen/fsets";
import { puffTex, sheetTex } from "../frozen/paint";
import { V3, FPS, SET, RIDGE_SUN, CAMP_SUN, LAWN_SUN, ridgeY, campY, lawnY, STUMP, LIE_UP } from "./place";
import { buildRidge, buildCamp, buildRoom, buildLawn, RidgeSet, CampSet, RoomSet, LawnSet, RoomKind, RIDGE_ROCKS } from "./dsets";
import { formTex } from "./dpaint";
import type { St3, CardKind, Person3 } from "./story";
import { ITEMS, CAPTION_MUTE } from "./story";
import { words } from "./timeline";
type Light = St3["light"];
/** is this person seen from behind? Their `heading` (the way they face, a yaw: 0 = +z) points away from the camera */
export const backTo = (q: Person3, cam: THREE.Camera) => { if (q.heading === undefined || q.side || q.ride || q.lie) return false;
  const dx = q.p[0] - cam.position.x, dz = q.p[2] - cam.position.z, d = Math.hypot(dx, dz) || 1; return (dx * Math.sin(q.heading) + dz * Math.cos(q.heading)) / d > 0.2; };

const D = LIGHTS.day;
const LP: Record<Light, LightPreset> = {
  // Okinawa, May 1945: a smoky, overcast day; warm haze, the shade kept near neutral (rocks read as stone)
  battle: { ...D, fogNear: 45, fogFar: 520, lit: [1.26, 1.18, 1.04], shade: [0.5, 0.45, 0.43], lift: [0.08, 0.068, 0.062], charTint: [1.02, 0.98, 0.94], sideTint: [0.92, 0.9, 0.9], hemiI: 0.78, sunI: 1.75, sunCol: "#fff0d8", sky: "#c2c4c0", ground: "#7a6a52", fog: "#c9c2b2" },
  // the same ridge at dusk
  battledusk: { ...D, fogNear: 45, fogFar: 520, lit: [1.2, 0.92, 0.76], shade: [0.42, 0.34, 0.34], lift: [0.065, 0.05, 0.055], charTint: [1.06, 0.93, 0.86], sideTint: [0.9, 0.85, 0.9], hemiI: 0.58, sunI: 1.7, sunCol: "#ffb070", sky: "#8a6a8a", ground: "#4a3a3a", fog: "#a8847c" },
  // the training camp, a clear afternoon
  camp: { ...D, fogNear: 200, fogFar: 1800, lit: [1.4, 1.3, 1.12], shade: [0.46, 0.47, 0.58], lift: [0.06, 0.06, 0.085], charTint: [1.03, 0.98, 0.92], sideTint: [0.9, 0.9, 0.95], hemiI: 0.66, sunI: 2.35, sunCol: "#fff0d4", sky: "#a6c8e4", ground: "#7a8a58", fog: "#d8e0dc" },
  // the barracks at night: one hanging lamp
  barracks: { ...D, fogNear: 30, fogFar: 200, lit: [1.0, 0.9, 0.72], shade: [0.27, 0.24, 0.25], lift: [0.045, 0.04, 0.05], charTint: [1.05, 0.96, 0.85], sideTint: [0.92, 0.87, 0.82], hemiI: 0.46, sunI: 0, sunCol: "#ffe0a8", sky: "#8a7a62", ground: "#3a2e22", fog: "#16120e" },
  // the orderly office: daylight from tall windows
  office: { ...D, fogNear: 30, fogFar: 200, lit: [1.08, 1.04, 0.96], shade: [0.34, 0.33, 0.36], lift: [0.05, 0.05, 0.06], charTint: [1.02, 0.98, 0.94], sideTint: [0.92, 0.9, 0.9], hemiI: 0.62, sunI: 0, sunCol: "#ffffff", sky: "#c8c0b0", ground: "#6a5a48", fog: "#2a2420" },
  // the White House lawn, October: bright and clear
  lawn: { ...D, fogNear: 240, fogFar: 2400, lit: [1.38, 1.32, 1.2], shade: [0.46, 0.49, 0.62], lift: [0.06, 0.06, 0.09], charTint: [1.01, 0.99, 0.96], sideTint: [0.9, 0.91, 0.96], hemiI: 0.68, sunI: 2.35, sunCol: "#fff4e4", sky: "#98c0ea", ground: "#5a7a48", fog: "#d4e2ea" },
};
const LK: WorldLook = LOOK.day;
const BG: Record<Light, string> = { battle: "#c9c2b2", battledusk: "#a8847c", camp: "#d8e0dc", barracks: "#16120e", office: "#2a2420", lawn: "#d4e2ea" };
const SUN: Record<Light, V3> = { battle: RIDGE_SUN, battledusk: [0.78, 0.26, -0.56], camp: CAMP_SUN, barracks: [0, 1, 0], office: [0, 1, 0], lawn: LAWN_SUN };
type SetKey = "ridge" | "camp" | "room" | "lawn";
const SETOF: Record<Light, SetKey> = { battle: "ridge", battledusk: "ridge", camp: "camp", barracks: "room", office: "room", lawn: "lawn" };
const ROOMOF: Partial<Record<Light, RoomKind>> = { barracks: "barracks", office: "office" };
/** lamp-lit sets: characters take light from the point lights, their shadows fall from the key lamp */
const LAMPLIT = new Set<Light>(["barracks", "office"]);

// ---------------- cast ----------------
type Who = { o: Outfit; seed: number; key: string };
const who = (o: Outfit, seed: number, key: string): Who => ({ o, seed, key });
/** a combat infantryman, Okinawa 1945: olive herringbone fatigues, the M1 steel helmet */
const GI = (extra: Partial<Outfit> = {}): Outfit => ({ jacket: "#5f6844", pants: "#56603a", boots: "#5a4630", hat: "m1", cap: "#4a5434", buttons: "#5f6844", skin: "#f0d2b0", ...extra });
/** a soldier in camp, 1942: khaki shirt and tie, the garrison cap */
const KH = (extra: Partial<Outfit> = {}): Outfit => ({ jacket: "#b09a6a", pants: "#96825a", boots: "#4a3422", hat: "cap", cap: "#96825a", buttons: "#b09a6a", skin: "#f0d2b0", shirt: "#b09a6a", tie: "#6a5a3a", ...extra });
/** an officer in the olive service coat and peaked cap */
const OFF = (extra: Partial<Outfit> = {}): Outfit => ({ jacket: "#5a5636", pants: "#a89878", boots: "#3a2a1e", hat: "visor", cap: "#5a5636", band: "#3a2e1e", buttons: "#c8b06a", skin: "#f0d2b0", shirt: "#c8b890", tie: "#6a5a3a", ...extra });
const DOSS = { skin: "#f2d4b4", hair: "#3a2a1c" };
const OUT: Record<string, Who> = {
  // Desmond Doss: in battle (a medic's cross on the helmet), in camp, and in the dress uniform at the White House
  doss: who(GI({ ...DOSS, medic: true }), 701, "doss"), dossc: who(KH(DOSS), 701, "dossc"),
  dossd: who({ jacket: "#5a5636", pants: "#5a5636", boots: "#3a2a1e", hat: "cap", cap: "#5a5636", buttons: "#c8b06a", shirt: "#c8b890", tie: "#6a5a3a", ...DOSS }, 701, "dossd"),
  // the men he trained with (rifles at the order) and the two who gave him a hard time in the barracks
  rec1: who(KH({ rifle: true, skin: "#ecc8a6" }), 711, "rec1"), rec2: who(KH({ rifle: true, skin: "#f2d0ae" }), 712, "rec2"), rec3: who(KH({ rifle: true, skin: "#e4bc96" }), 713, "rec3"),
  rec4: who(KH({ rifle: true, skin: "#f4d8bc" }), 714, "rec4"), rec5: who(KH({ rifle: true, skin: "#e8c4a0" }), 715, "rec5"), rec6: who(KH({ rifle: true, skin: "#f0d0b0" }), 716, "rec6"),
  sarge: who(KH({ skin: "#e8c09a", moustache: "#4a3424", build: "stout" }), 717, "sarge"),
  bully1: who(KH({ hat: "hair", hair: "#6a4a2a", tie: undefined, skin: "#f2d0ae" }), 718, "bully1"), bully2: who(KH({ hat: "hair", hair: "#1e1814", tie: undefined, skin: "#e8c4a0", build: "stout" }), 719, "bully2"),
  // Captain Jack Glover, his commanding officer: in camp, and on Okinawa
  gloverc: who(OFF({ skin: "#eec6a2", hair: "#5a4030" }), 720, "gloverc"), glover: who(GI({ skin: "#eec6a2", hair: "#5a4030", buttons: "#c8b06a", bars: true }), 720, "glover"),
  // the officer at the desk
  major: who(OFF({ moustache: "#6a5a4a", skin: "#f0cca8", build: "stout" }), 721, "major"),
  // the battalion on the ridge
  gi1: who(GI({ rifle: true }), 731, "gi1"), gi2: who(GI({ rifle: true, skin: "#e8c4a0" }), 732, "gi2"), gi3: who(GI({ rifle: true, skin: "#f4d8bc" }), 733, "gi3"), gi4: who(GI({ rifle: true, skin: "#e4bc96" }), 734, "gi4"),
  gi5: who(GI({ rifle: true, skin: "#f2d0ae" }), 735, "gi5"), gi6: who(GI({ skin: "#ecc8a6" }), 736, "gi6"), gi7: who(GI({ skin: "#e4bc96" }), 738, "gi7"), gi8: who(GI({ skin: "#f0d0b0" }), 739, "gi8"), lt: who(GI({ skin: "#f0d2b0", buttons: "#c8b06a" }), 737, "lt"),
  // the wounded (helmets off) and the aid men at the foot of the cliff
  w1: who(GI({ hat: "hair", hair: "#5a3a22" }), 741, "w1"), w2: who(GI({ hat: "hair", hair: "#1e1814", skin: "#e8c4a0" }), 742, "w2"), w3: who(GI({ hat: "hair", hair: "#8a6a3a", skin: "#f4d8bc" }), 743, "w3"),
  w4: who(GI({ hat: "hair", hair: "#3a2a1c", skin: "#e4bc96" }), 744, "w4"), w5: who(GI({ hat: "hair", hair: "#6a4a2a", skin: "#f2d0ae" }), 745, "w5"), w6: who(GI({ hat: "hair", hair: "#2a2018", skin: "#ecc8a6" }), 746, "w6"),
  aid1: who(GI({ medic: true, skin: "#e8c4a0" }), 751, "aid1"), aid2: who(GI({ medic: true, skin: "#f4d8bc" }), 752, "aid2"),
  // President Truman (a grey double-breasted suit, white hair) and two officers looking on
  truman: who({ jacket: "#70727c", pants: "#70727c", boots: "#1e1a1c", hat: "hair", hair: "#e4e4e6", buttons: "#4a4c54", skin: "#f2d2b6", shirt: "#f6f4ee", tie: "#2a3a6a", glasses: true, sleeve: "#565862" }, 761, "truman"),
  aide1: who(OFF({ skin: "#f0d2b0" }), 762, "aide1"), aide2: who(OFF({ skin: "#e8c4a0", moustache: "#5a4030" }), 763, "aide2"),
  man: who(GI(), 799, "man"),
};
// nobody carries the "nervous" sweat drop (it read as a blue bead stuck on the helmets); brows sit under every cap
for (const w of Object.values(OUT)) { w.o.noDrop = true; if (w.o.hat === "cap" || w.o.hat === "visor") w.o.browLow = true; }
/** the rope's colour (the 3D rope and the harness drawn on a figure) */
const ROPE = "#e2c98e";
/** how far below a standing figure a kneeling one / one hanging in the sling carries its head (metres) */
export const KNEEL_DROP = 0.4, SLING_DROP = 0.35;

const SUc = 0.00216;
/** the harness knot above the feet point of someone hanging in the sling (metres) */
export const slingKnot = (who: string) => { const w = OUT[who] ?? OUT.man; return slingKnotUp(w.o, w.seed) * SUc; };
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

export class DsWorld {
  root = new THREE.Group();
  private pool = new Pool();
  private actors: Actor[] = []; private fxs: Fx[] = [];
  private hemi: THREE.HemisphereLight; private sun: THREE.DirectionalLight;
  private fog = new THREE.Fog("#2a2024", 80, 600); private bg = new THREE.Color();
  private ridge: RidgeSet; private camp: CampSet; private room: RoomSet; private lawn: LawnSet;
  private grassC: Grass; private grassL: Grass;
  private cards: Record<CardKind, CardPool>;
  private puffs: THREE.Sprite[] = [];
  private rope!: RopeLine; private tie!: THREE.Group; private labels = ITEMS(); private echoes = labelEchoes(ITEMS(), words().map((w) => ({ w: w.w, f: Math.round(w.s * FPS) })), (f) => CAPTION_MUTE.some(([a, b]) => f >= a && f < b)); private rifle: THREE.Group; private boots: THREE.Group[] = []; private medal: THREE.Group;
  private lastPeople: { back: boolean; name: string; p: V3; low: boolean; extra: boolean; s: number; mode?: string; seated: boolean; holds: boolean }[] = [];
  private ray = new THREE.Raycaster();
  private frustum = new THREE.Frustum(); private m4 = new THREE.Matrix4(); private sph = new THREE.Sphere(); private v = new THREE.Vector3(); private up = new THREE.Vector3(0, 1, 0);

  constructor(kit: Kit) {
    void kit; const R = this.root;
    this.hemi = new THREE.HemisphereLight("#ffe9d0", "#5c4a44", 0.6);
    this.sun = new THREE.DirectionalLight("#fff0d6", 2.4);
    this.sun.castShadow = true; this.sun.shadow.mapSize.set(4096, 4096);
    R.add(this.hemi, this.sun, this.sun.target);
    this.ridge = buildRidge(); this.camp = buildCamp(); this.room = buildRoom(); this.lawn = buildLawn();
    R.add(this.ridge.group, this.camp.group, this.room.group, this.lawn.group);
    this.grassC = new Grass(this.camp.group, this.camp.turf); this.grassL = new Grass(this.lawn.group, this.lawn.turf, 0.38);
    this.cards = { paper: new CardPool(R, sheetTex(), 6, 0.24, 0.3, NOINK), form: new CardPool(R, formTex(), 3, 0.3, 0.38, NOINK) };
    const puffT = puffTex();
    for (let i = 0; i < 90; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffT, transparent: true, depthWrite: false, fog: false })); s.visible = false; s.layers.set(AFTERINK); R.add(s); this.puffs.push(s); }
    // the rope: straight pieces between the points the story gives (pale manila, thick enough to read at phone size)
    const ropeM = M("dsRope", ROPE);
    this.rope = new RopeLine(R, ropeM);
    // the rope's turns round the stump it is tied off to
    { const g = new THREE.Group(); for (let k = 0; k < 3; k++) { const t = new THREE.Mesh(new THREE.TorusGeometry(0.31 - 0.012 * k, 0.03, 6, 20).rotateX(Math.PI / 2), ropeM); t.position.y = 0.3 + 0.062 * k; g.add(t); }
      g.position.set(SET.ridge[0] + STUMP[0], ridgeY(STUMP[0], STUMP[2]), STUMP[2]); g.visible = false; R.add(g); this.tie = g; }
    // a rifle (the M1): a wooden stock and fore-end, a dark barrel and receiver; it lies along its own x
    { const g = new THREE.Group(), wood = M("dsStock", "#7a4a26"), steel = M("dsSteel", "#2a2a2e");
      const add = (geo: THREE.BufferGeometry, mat: THREE.Material) => { const m = new THREE.Mesh(geo, mat); m.castShadow = true; g.add(m); };
      add(new THREE.BoxGeometry(0.62, 0.065, 0.05).translate(0.02, 0, 0), wood); add(new THREE.BoxGeometry(0.3, 0.11, 0.05).rotateZ(0.16).translate(-0.4, -0.035, 0), wood);
      add(new THREE.CylinderGeometry(0.014, 0.014, 0.62, 8).rotateZ(Math.PI / 2).translate(0.3, 0.04, 0), steel); add(new THREE.BoxGeometry(0.2, 0.05, 0.055).translate(-0.12, 0.05, 0), steel);
      g.visible = false; R.add(g); this.rifle = g; }
    // boots (the shoes thrown in the barracks): a sole, a foot and an ankle
    for (let i = 0; i < 3; i++) { const g = new THREE.Group(), lea = M("dsBootLeather", "#5a3418"), sole = M("dsBootSole", "#1e1612");
      const add = (geo: THREE.BufferGeometry, mat: THREE.Material) => { const m = new THREE.Mesh(geo, mat); m.castShadow = true; g.add(m); };
      add(new THREE.BoxGeometry(0.3, 0.035, 0.11).translate(0, -0.07, 0), sole); add(new THREE.BoxGeometry(0.28, 0.1, 0.1).translate(0, 0, 0), lea); add(new THREE.BoxGeometry(0.12, 0.2, 0.1).translate(-0.08, 0.13, 0), lea);
      g.visible = false; R.add(g); this.boots.push(g); }
    // the Medal of Honor: a pale blue ribbon and a gold star
    { const g = new THREE.Group(), sh = new THREE.Shape(); for (let q = 0; q < 10; q++) { const a = -Math.PI / 2 + (q * Math.PI) / 5 + Math.PI, r = q % 2 ? 0.034 : 0.085; if (q) sh.lineTo(Math.cos(a) * r, Math.sin(a) * r); else sh.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
      const blue = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.36, 0.62, 0.98), side: THREE.DoubleSide });
      const star = new THREE.Mesh(new THREE.ShapeGeometry(sh), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.5, 1.15, 0.35), side: THREE.DoubleSide })); star.position.y = -0.115; g.add(star);
      const ink = new THREE.Mesh(new THREE.ShapeGeometry(sh), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.14, 0.09, 0.15), side: THREE.DoubleSide })); ink.scale.setScalar(1.28); ink.position.set(0, -0.115, -0.004); g.add(ink);
      const knot = new THREE.Mesh(new THREE.PlaneGeometry(0.075, 0.06), blue); knot.position.y = -0.012; g.add(knot);
      // the neck ribbon: two short bands from the knot up to the collar
      for (const sx of [-1, 1]) { const band = new THREE.Mesh(new THREE.PlaneGeometry(0.042, 0.17), blue); band.position.set(sx * 0.052, 0.075, 0); band.rotation.z = -sx * 0.52; g.add(band); }
      g.visible = false; R.add(g); this.medal = g; }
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
    this.ridge.group.visible = set === "ridge"; this.camp.group.visible = set === "camp"; this.room.group.visible = set === "room"; this.lawn.group.visible = set === "lawn";
    if (set === "ridge") { this.ridge.skies.battle.visible = light === "battle"; this.ridge.skies.dusk.visible = light === "battledusk"; }
    if (set === "camp") this.grassC.update(cam);
    if (set === "lawn") this.grassL.update(cam);
    if (set === "room") { const Rm = this.room, kind = ROOMOF[light]!;
      for (const [k, g] of Object.entries(Rm.dress)) g.visible = k === kind;
      Rm.lamp.intensity = kind === "barracks" ? 14 * (1 + 0.03 * Math.sin(t * 7)) : 0; Rm.win.intensity = kind === "office" ? 11 : 0; }
    // ---------------- props ----------------
    // the rope: one smooth line through the story's points (no elbows), drawn as short pieces; its thickness follows the
    // camera distance so it reads at phone size without becoming a pole in a close-up
    this.tie.visible = !!st.rope && !st.noTie; this.rope.set(st.rope, cam, !st.ropeNoShadow);
    this.rifle.visible = !!st.rifle; if (st.rifle) { this.rifle.position.set(...st.rifle.p); this.rifle.rotation.set(0, st.rifle.yaw, st.rifle.pitch, "YXZ"); }
    this.boots.forEach((g, i) => { const q = st.boots?.[i]; g.visible = !!q; if (q) { g.position.set(...q.p); g.rotation.set(0, 0, q.spin); } });
    this.medal.visible = !!st.medal; if (st.medal) { this.medal.position.set(...st.medal); this.medal.quaternion.copy(cam.quaternion); this.medal.scale.setScalar(st.medalS ?? 1); }
    for (const p of Object.values(this.cards)) p.hide();
    const cn: Record<string, number> = {};
    for (const cd of st.cards ?? []) { const k = cn[cd.kind] ?? 0; cn[cd.kind] = k + 1; this.cards[cd.kind].put(k, cd.p, cam, cd.spin, cd.s, !!cd.flat); }
    this.puffs.forEach((s, i) => { const pf = st.puffs?.[i]; s.visible = !!pf; if (pf) { s.position.set(...pf.p); s.scale.setScalar(pf.s); const m2 = s.material as THREE.SpriteMaterial; m2.color.setRGB(...pf.c); m2.opacity = pf.a; m2.rotation = i * 1.7; m2.blending = pf.add ? THREE.AdditiveBlending : THREE.NormalBlending; } });

    // ---- cast ----
    this.frustum.setFromProjectionMatrix(this.m4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    const right = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0);
    const lightA = Math.round(Math.atan2(-sunDir.y, sunDir.dot(right)) / (Math.PI / 4)) * (Math.PI / 4);
    const blink = (seed: number) => { const n2 = Math.floor((t + seed * 0.37) / 2.3), ph = (t + seed * 0.37) - n2 * 2.3; return ph < 0.13 ? 1 : 0; };
    const people = (st.people ?? []).map((q0) => { const w = OUT[q0.who] ?? OUT.man; return { q: w.o.moustache && q0.expr === "shock" ? { ...q0, expr: "nervous" as const } : q0, w }; });
    // someone lying down is left out of the framing measurements (their card is turned on its side); they are checked by eye
    this.lastPeople = people.filter(({ q }) => !q.lie).map(({ q }) => ({ back: backTo(q, cam), name: q.who, p: (q.mode === "sit" ? [q.p[0], q.p[1] - 0.8, q.p[2]] : q.mode === "kneel" || q.mode === "kneel2" ? [q.p[0], q.p[1] - (q.mode === "kneel2" ? KNEEL_DROP + 0.08 : KNEEL_DROP), q.p[2]] : q.mode === "sling" ? [q.p[0], q.p[1] - SLING_DROP, q.p[2]] : q.p) as V3, low: !!q.low, extra: !!q.extra || !!q.side, s: q.s ?? 1, mode: q.mode, seated: !!q.seated, holds: !!q.hw?.length || !!q.harness || q.mode === "sling" || !!q.side?.carry }));
    const key = st.key ?? [focus.x, focus.y + 2.2, focus.z - 1.5] as V3;
    let ai = 0;
    for (const { q, w } of people) {
      if (!this.frustum.intersectsSphere(this.sph.set(this.v.set(q.p[0], q.p[1] + 1.1, q.p[2]), 3.5))) continue;
      const d = cam.position.distanceTo(this.v.set(q.p[0], q.p[1] + 1.2, q.p[2]));
      const [cw, ch, kk] = tier(d), act = this.actor(ai++), bl = blink(w.seed), ks = q.s ?? (w.o.build === "kid" ? 0.72 : 1);
      const o3 = V(...q.p), nx = cam.position.x - q.p[0], nz2 = cam.position.z - q.p[2], nl2 = Math.hypot(nx, nz2) || 1, n3 = V(nx / nl2, 0, nz2 / nl2), crs = V(n3.z, 0, -n3.x);
      const onCard = (wp: THREE.Vector3): [number, number] => { const dir = wp.clone().sub(cam.position), tt = o3.clone().sub(cam.position).dot(n3) / dir.dot(n3), pc = cam.position.clone().addScaledVector(dir, tt); return [pc.clone().sub(o3).dot(crs) / ks, (pc.y - q.p[1]) / ks]; };
      const back = backTo(q, cam);
      const mirror = q.lie ? q.lie === 1 : q.ride ? q.ride.mirror : !!q.side && (q.side.mirror !== (right.x < 0));
      const lt = mirror ? Math.PI - lightA : lightA;
      if (q.lie) {
        // lying on the back, seen from the side: the profile figure laid down (face to the sky), eyes shut unless told
        const eyes = q.eyes ?? 1, kkey = `L|${w.key}|${q.expr}|${eyes}|${lt.toFixed(2)}`;
        act.r = this.pool.req(kkey, cw, ch, kk, (p: Pen) => bodySide(p, { ...w.o, rifle: false }, { mode: "stand", expr: q.expr, blink: eyes, light: lt, seed: w.seed }));
      } else if (q.ride) {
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
        const eb = q.eyes ?? bl, kkey = `F|${w.key}|${q.expr}|${q.look ?? 0}|${(q.headTilt ?? 0).toFixed(2)}|${q.facing ?? 0}|${eb}|${q.wave ?? "-"}|${hk}|${q.march === undefined ? "" : Math.round(q.march * 12)}|${lt.toFixed(2)}|${q.mode ?? ""}|${back ? "B" : ""}|${q.harness ? "H" : ""}|${(q.lean ?? 0).toFixed(1)}`;
        const hands = hr || hl ? { r: hr ? [300 + hr[0] / SUc, 975 - hr[1] / SUc] as [number, number] : undefined, l: hl ? [300 + hl[0] / SUc, 975 - hl[1] / SUc] as [number, number] : undefined } : undefined;
        act.r = this.pool.req(kkey, cw, ch, kk, (p: Pen) => bodyFront(p, w.o, { mode: q.mode ?? (q.march === undefined ? "stand" : "march"), phase: q.march === undefined ? undefined : Math.round(q.march * 12) / 12, expr: q.expr, look: q.look ?? 0, headTilt: q.headTilt ?? 0, facing: q.facing ?? 0, blink: eb, wave: hands ? undefined : q.wave, hands, light: lt, seed: w.seed, back, harness: q.harness ? ROPE : undefined, tilt: q.lean ?? 0 }));
      }
      act.mesh.visible = true;
      act.mesh.position.set(...q.p);
      act.mesh.rotation.set(0, Math.atan2(cam.position.x - q.p[0], cam.position.z - q.p[2]), q.lie ? -q.lie * (Math.PI / 2 - (q.lieUp ?? 0)) : q.tilt ?? 0);
      act.mesh.scale.set((mirror ? -1 : 1) * ks, ks, 1);
      act.mesh.castShadow = false; act.mesh.receiveShadow = false;
      act.caster.visible = !q.air && !q.lie; act.caster.position.set(...q.p); act.caster.scale.copy(act.mesh.scale);
      act.caster.rotation.set(0, L.sunI <= 0 || LAMPLIT.has(light) ? Math.atan2(key[0] - q.p[0], key[2] - q.p[2]) : Math.atan2(sunDir.x, sunDir.z), 0);
    }
    for (let i = ai; i < this.actors.length; i++) this.actors[i].mesh.visible = this.actors[i].caster.visible = false;
    // ---- contact shadows ----
    const cc = set === "room" ? "#2a2420" : "#4a4436";
    let fi = 0;
    for (const { q } of people) {
      if (q.low || q.air || q.ride) continue;
      // someone lying down: a long shadow under the body (the card's head lies to screen right or left of its feet)
      const pos: V3 = q.lie ? [q.p[0] + right.x * q.lie * 0.8, q.p[1] - LIE_UP + 0.02, q.p[2] + right.z * q.lie * 0.8] : [q.p[0], q.p[1] + 0.03, q.p[2]];
      if (!this.frustum.intersectsSphere(this.sph.set(this.v.set(...pos), 0.6))) continue;
      const e2 = this.fx(fi++);
      e2.r = this.pool.req(`blob|contact|${cc}`, 128, 128, 1, (p) => fxContact(p, cc));
      e2.use(false); e2.mesh.visible = true; e2.mesh.position.set(...pos); e2.mesh.rotation.set(-Math.PI / 2, 0, q.lie ? Math.atan2(-right.z, right.x) : 0); e2.mesh.scale.set(q.lie ? 1.9 : q.mode === "sit" || q.mode === "kneel" || q.mode === "kneel2" ? 0.7 : 0.55, q.lie ? 0.5 : 0.42, 1);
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
      out.push(...screenChecks({ f, people: ppl, line: st.rope ? this.rope.ndc(cam) : undefined, labels: f >= 0 ? this.labels : [], echoes: this.echoes })); }
    const set = SETOF[st.light], ground = (x: number, z: number) => set === "ridge" ? ridgeY(x - SET.ridge[0], z) : set === "camp" ? campY(x - SET.camp[0], z) : set === "lawn" ? lawnY(x - SET.lawn[0], z) : -1e9;
    // nobody stands in a rock, a tree stump or a crater's rubble
    if (set === "ridge") for (const q of this.lastPeople) { const hit = RIDGE_ROCKS.find(([rx, ry, rz, r]) => Math.hypot(q.p[0] - rx, q.p[2] - rz) < r * 0.8 + 0.2 && Math.abs(ry - q.p[1]) < 2.5); if (hit) out.push(`${q.name}: standing in a rock or a stump (${hit[3].toFixed(1)} m)`); }
    // everyone stands on the ground of their set (not sunk into it, not floating), unless they hang on the rope
    if (set !== "room") for (const q of st.people ?? []) { if (q.air || q.lie) continue; const g = ground(q.p[0], q.p[2]); if (Math.abs(q.p[1] - g) > 0.12) out.push(`${q.who}: ${(q.p[1] - g).toFixed(2)} m off the ground`); }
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
