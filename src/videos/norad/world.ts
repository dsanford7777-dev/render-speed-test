// The NORAD world (from the Santa Claus world): three sets (ssets.ts), only the one in shot is switched on: the 1850s woods (day or night), the
// village street with the little post office (old or today), and one room dressed four ways (the post office, the Washington
// office, the log church, today's elves' room).
// Look: character look B (bridge/toon.ts) and the background rules: sets carry no ink line, every light has a source.
// People are flat cards with contact shadows only (no card shadows: seen edge-on they read as ruled lines or ghost figures).
import * as THREE from "three";
import { V, Kit } from "../bridge/build";
import { Pen, bodyFront, bodySide, fxContact, Outfit, sideSitUp } from "../bridge/toon";
import { LIGHTS, LOOK, LightPreset, WorldLook } from "../bridge/lights";
import { TONE, CHAR, untone } from "../bridge/shade";
import { NOINK } from "../bridge/ink";
import { Pool, Actor, Fx } from "../bridge/cast";
import { screenChecks, labelEchoes, QaPerson, Rect } from "../bridge/checks";
import { V3, FPS, SUN, groundY, SetKey } from "./place";
import { buildWoods, buildVillage, buildRoom, WoodsSet, VillageSet, RoomSet, RoomKind } from "./ssets";
import { letterTex, kidLetterTex, envTex } from "./spaint";
import { adTex } from "./npaint";
import type { St3, CardKind, Person3, Light } from "./story";
import { ITEMS, CAPTION_MUTE } from "./story";
import { words } from "./timeline";
import { buildProp, FgKind } from "./props";
/** is this person seen from behind? Their `heading` (the way they face, a yaw: 0 = +z) points away from the camera */
export const backTo = (q: Person3, cam: THREE.Camera) => { if (q.heading === undefined || q.side) return false;
  const dx = q.p[0] - cam.position.x, dz = q.p[2] - cam.position.z, d = Math.hypot(dx, dz) || 1; return (dx * Math.sin(q.heading) + dz * Math.cos(q.heading)) / d > 0.2; };

const D = LIGHTS.day;
const ROOMP = (sky: string, lit: [number, number, number] = [1.1, 1.06, 0.98]): LightPreset => ({ ...D, fogNear: 30, fogFar: 200, lit, shade: [0.4, 0.39, 0.4], lift: [0.06, 0.06, 0.065], charTint: [1.02, 0.98, 0.94], sideTint: [0.92, 0.9, 0.9], hemiI: 0.8, sunI: 0, sunCol: "#ffffff", sky, ground: "#6a5a48", fog: "#2a2420" });
/** a bright winter day on snow: a cool sky, a low warm sun (the snow's own shading carries the blue) */
const SNOW: LightPreset = { ...D, fogNear: 220, fogFar: 1400, lit: [1.24, 1.2, 1.14], shade: [0.56, 0.58, 0.66], lift: [0.07, 0.075, 0.09], charTint: [1.02, 0.99, 0.95], sideTint: [0.9, 0.9, 0.95], hemiI: 0.78, sunI: 2.0, sunCol: "#fff0dc", sky: "#b0c6da", ground: "#c8ccd4", fog: "#dfe4ea" };
const LP: Record<Light, LightPreset> = {
  woods: SNOW, village: SNOW, today: { ...SNOW, lit: [1.3, 1.26, 1.18], fog: "#e2e6ec" },
  night: { ...D, fogNear: 60, fogFar: 600, lit: [0.66, 0.74, 1.0], shade: [0.3, 0.34, 0.54], lift: [0.045, 0.05, 0.1], charTint: [0.9, 0.92, 1.04], sideTint: [0.84, 0.86, 1.0], hemiI: 0.6, sunI: 0.9, sunCol: "#b8c8ff", sky: "#4a5a8e", ground: "#5a6488", fog: "#1e2a4e", charShade: 0.82 },
  home: ROOMP("#e8dcc4", [1.14, 1.08, 1.0]), office: ROOMP("#e0d8c4", [1.12, 1.08, 1.0]), ops: ROOMP("#d8e0dc", [1.1, 1.12, 1.1]), calls: ROOMP("#e8e0d0", [1.16, 1.12, 1.04]),
};
const LK: WorldLook = LOOK.day;
const BG: Record<Light, string> = { woods: "#dfe4ea", village: "#dfe4ea", today: "#e2e6ec", night: "#1e2a4e", home: "#2a2420", office: "#2a2420", ops: "#2a2420", calls: "#2a2420" };
const SETOF: Record<Light, SetKey> = { woods: "woods", night: "woods", village: "village", today: "village", home: "room", office: "room", ops: "room", calls: "room" };
const LAMPLIT = (l: Light) => SETOF[l] === "room";

// ---------------- cast ----------------
type Who = { o: Outfit; seed: number; key: string };
const who = (o: Outfit, seed: number, key: string): Who => ({ o, seed, key });
const H = (o: Partial<Outfit>) => ({ noParting: true, hairTop: 0.15, browY: 15, browLevel: true, ...o });
const FED = (cap: string) => ({ hat: "fedora", cap, hatLevel: true, browUnderBrim: true });
export const OUT: Record<string, Who> = {
  // Col. Harry Shoup, 1955: Air Force blue service coat, silver eagles and ribbons, peaked cap (round 2: the grey suit read as civilian)
  shoup: who(H({ jacket: "#4a6a9a", pants: "#3e5882", boots: "#141418", hat: "visor", cap: "#3e5882", band: "#1e2230", hair: "#3a2a1e", browCol: "#3a2a1e", skin: "#eec4a0", buttons: "#e8c45a", shirt: "#d4e0ee", tie: "#1e2230", eagles: "#e8eaf0", sleeve: "#4a6a9a" }) as Outfit, 9001, "shoup"),
  // an airman on the phones: blue Air Force service coat, peaked cap, yellow sleeve stripes
  airman1: who(H({ jacket: "#5a7aa6", pants: "#3e5882", boots: "#141418", hat: "visor", cap: "#3e5882", band: "#1e2230", hair: "#9a7240", browCol: "#7a5430", skin: "#f2cca8", buttons: "#e8c45a", shirt: "#d4e0ee", sleeve: "#5a7aa6", tie: "#1e2230", chevrons: "#e8d070" }) as Outfit, 9002, "airman1"),
  // a second airman: the tan summer uniform, peaked cap, dark sleeve stripes
  airman2: who(H({ jacket: "#a8946a", pants: "#6a5e44", boots: "#141418", hat: "visor", cap: "#8a7a54", band: "#3a3020", hair: "#1e1a18", browCol: "#3a3030", skin: "#d8a882", buttons: "#e8c45a", shirt: "#e8dcc0", sleeve: "#a8946a", tie: "#3a3020", chevrons: "#4a3a20" }) as Outfit, 9003, "airman2"),
  // the child on the phone, 1955: a green sweater, brown trousers, brown hair (no red cap, no blue: never the mascot)
  boy: who(H({ jacket: "#3e7a4a", pants: "#6a4a32", boots: "#3a2a1e", hat: "hair", hair: "#7a4a26", browCol: "#5a3418", skin: "#f2cca8", build: "kid", buttons: "#3e7a4a", shirt: "#f2eee4", sleeve: "#3e7a4a" }) as Outfit, 9004, "boy"),
  // his mother with the newspaper: a rose dress under a cream cardigan (one colour top to toe read as a robe), auburn hair
  mom: who(H({ jacket: "#d0a040", pants: "#a8524a", dress: "#a8524a", boots: "#5a3a22", hat: "hair", hair: "#8a4a2a", browCol: "#6a3418", skin: "#f2cca8", buttons: "#f2eee4", shirt: "#f2eee4", sleeve: "#d0a040" }) as Outfit, 9005, "mom"),
  // the mother seen in profile (quick-fix): the front view's rose dress with the mustard cardigan sleeves, so she is the same woman in every cut (a profile figure draws only the jacket for the body)
  momS: who(H({ jacket: "#a8524a", pants: "#a8524a", boots: "#5a3a22", hat: "hair", hair: "#8a4a2a", browCol: "#6a3418", skin: "#f2cca8", buttons: "#f2eee4", shirt: "#d0a040", sleeve: "#d0a040" }) as Outfit, 9005, "momS"),
  // the command's press officer: an older officer, balding grey, glasses, a lighter grey-blue coat
  press: who(H({ jacket: "#6a7488", pants: "#5a6478", boots: "#141418", hat: "balding", hair: "#9a968e", browCol: "#7a7670", skin: "#f0caa4", buttons: "#c8c0a0", shirt: "#e8ecf2", tie: "#5a1e22", glasses: true }) as Outfit, 9006, "press"),
  // two reporters: a camel trench coat and brown fedora; a charcoal suit and grey fedora
  rep1: who({ jacket: "#b89a62", pants: "#5a4a3a", boots: "#2a1e18", ...FED("#5a3a22"), skin: "#e8bc96", hair: "#3a2a1e", buttons: "#8a6a40", sleeve: "#b89a62", shirt: "#e8e2d4", tie: "#6a2a22" } as Outfit, 9007, "rep1"),
  rep2: who({ jacket: "#4a4a50", pants: "#3a3a40", boots: "#1e1e22", ...FED("#8a8a8e"), skin: "#c89470", hair: "#1e1a18", buttons: "#4a4a50", sleeve: "#4a4a50", shirt: "#f0ece2", tie: "#2a4a6a" } as Outfit, 9008, "rep2"),
  // 1958: an American general (grey hair, slate coat, peaked cap) and a Canadian air officer (darker blue-grey, moustache)
  usgen: who({ jacket: "#3c4a6c", pants: "#363f5c", boots: "#141418", hat: "visor", cap: "#363f5c", band: "#1e1e22", skin: "#f0caa4", hair: "#9a968e", buttons: "#d8b84a", sleeve: "#3c4a6c", shirt: "#c8d4e4", tie: "#1e2230", eagles: "#e8eaf0" } as Outfit, 9009, "usgen"),
  rcaf: who({ jacket: "#7e92a8", pants: "#6c8096", boots: "#141418", hat: "visor", cap: "#6c8096", band: "#2a3a52", skin: "#eec4a0", hair: "#5a3a24", moustache: "#5a3a24", buttons: "#d8b84a", sleeve: "#7e92a8", shirt: "#e8ecf2", tie: "#1e1e26" } as Outfit, 9010, "rcaf"),
  // today's volunteers: a green sweater; a red Christmas sweater with glasses and white hair
  vol1: who(H({ jacket: "#2e7a4a", pants: "#3a3a40", boots: "#2a2a2e", hat: "hair", hair: "#6a3a22", browCol: "#4a2a18", dress: "#2e7a4a", skin: "#f2cca8", buttons: "#2e7a4a", shirt: "#f2eee4", sleeve: "#2e7a4a" }) as Outfit, 9011, "vol1"),
  vol2: who(H({ jacket: "#b8322a", pants: "#4a4038", boots: "#2a1e18", hat: "hair", hair: "#d8d4cc", browCol: "#a8a49c", skin: "#eec4a0", buttons: "#b8322a", shirt: "#f2eee4", sleeve: "#b8322a", glasses: true }) as Outfit, 9012, "vol2"),
  vol3: who(H({ jacket: "#6a4a8a", pants: "#2a2a30", boots: "#1e1e22", hat: "hair", hair: "#1e1a18", browCol: "#2a2020", skin: "#a8724e", buttons: "#6a4a8a", shirt: "#f2eee4", sleeve: "#6a4a8a" }) as Outfit, 9013, "vol3"),
  man: who({ jacket: "#5a5a5a", pants: "#5a5a5a", boots: "#2a1e18", hat: "hair", hair: "#3a2a20" } as Outfit, 999, "man"),
};
for (const w of Object.values(OUT)) { w.o.noDrop = true; w.o.noseOut = true; if (w.o.hat === "cap" || w.o.hat === "visor" || w.o.hat === "sunvisor") { w.o.browLow = true; w.o.browUnderBrim = true; } }

const SUc = 0.00216;
const tier = (d: number): [number, number, number] => d < 3.2 ? [1800, 3000, 3.0] : d < 6.5 ? [1080, 1800, 1.8] : d < 16 ? [480, 800, 0.8] : [240, 400, 0.4];

/** papers people hold: letters, a child's letter, the newspaper, an envelope */
export const CARD_SIZE: Record<CardKind, [number, number]> = { letter: [0.216, 0.279], kid: [0.216, 0.279], news: [0.38, 0.49], env: [0.24, 0.15], adn: [0.38, 0.49], adw: [0.38, 0.49] };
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

/** the Santa Claus world */
export class HbWorld {
  root = new THREE.Group();
  private pool = new Pool();
  private actors: Actor[] = []; private fxs: Fx[] = [];
  private hemi: THREE.HemisphereLight; private sun: THREE.DirectionalLight;
  private fog = new THREE.Fog("#2a2024", 80, 600); private bg = new THREE.Color();
  private woods: WoodsSet; private village: VillageSet; private room: RoomSet;
  private cards: Record<CardKind, CardPool>;
  private grips: THREE.Mesh[] = []; private cords: THREE.Mesh[] = [];
  private labels = ITEMS(); private echoes = labelEchoes(ITEMS(), words().map((w) => ({ w: w.w, f: Math.round(w.s * FPS) })), (f) => CAPTION_MUTE.some(([a, b]) => f >= a && f < b));
  private lastPeople: { back: boolean; name: string; p: V3; low: boolean; extra: boolean; s: number; mode?: string; seated: boolean; holds: boolean; kid: boolean }[] = [];
  private fgPool = new Map<string, THREE.Group[]>();
  private ray = new THREE.Raycaster();
  private frustum = new THREE.Frustum(); private m4 = new THREE.Matrix4(); private sph = new THREE.Sphere(); private v = new THREE.Vector3();

  constructor(kit: Kit) {
    void kit; const R = this.root;
    this.hemi = new THREE.HemisphereLight("#ffe9d0", "#5c4a44", 0.6);
    this.sun = new THREE.DirectionalLight("#fff0d6", 2.4);
    this.sun.castShadow = true; this.sun.shadow.mapSize.set(4096, 4096);
    R.add(this.hemi, this.sun, this.sun.target);
    this.woods = buildWoods(); this.village = buildVillage(); this.room = buildRoom();
    R.add(this.woods.group, this.village.group, this.room.group);
    { const gm2 = new THREE.MeshBasicMaterial({ color: "#120c16" }); for (let i = 0; i < 10; i++) { const m = new THREE.Mesh(new THREE.CircleGeometry(1, 20), gm2); m.visible = false; m.layers.set(NOINK); m.renderOrder = 3; R.add(m); this.grips.push(m); } }
    const tx: Record<CardKind, () => THREE.Texture> = { letter: letterTex, kid: kidLetterTex, news: adTex, adn: () => adTex("num"), adw: () => adTex("warn"), env: () => envTex(0) };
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
    untone(L.fog, this.fog.color); this.fog.near = L.fogNear; this.fog.far = L.fogFar; scene.fog = this.fog; scene.background = this.bg.set(BG[light]);

    // ---------------- the sets ----------------
    this.woods.group.visible = set === "woods"; this.village.group.visible = set === "village"; this.room.group.visible = set === "room";
    if (set === "woods") { const n = light === "night"; this.woods.skyDay.visible = !n; this.woods.skyNight.visible = n; this.woods.churchDay.visible = !n; this.woods.churchLit.visible = n;
      this.woods.cabinsDay.forEach((g) => (g.visible = !n)); this.woods.cabinsLit.forEach((g) => (g.visible = n)); }
    if (set === "village") this.village.box.visible = light === "today";
    if (set === "room") { const kind = light as RoomKind; for (const [k, g] of Object.entries(this.room.dress)) g.visible = k === kind;
      this.room.plain.visible = true; this.room.homePic.visible = !st.noPic; this.room.homeSofa.visible = !st.noSofa; this.room.officePic.visible = !st.noPic; this.room.tray.visible = !st.noTray; this.room.flag.visible = kind === "office" && !st.noFlag;
      this.room.board.visible = kind === "ops" && !st.sleigh && !st.planes && !st.bare; this.room.boardS.visible = kind === "ops" && !!st.sleigh; this.room.boardP.visible = kind === "ops" && !!st.planes; this.room.boardB.visible = kind === "ops" && !!st.bare;
      this.room.desks.visible = !st.noDesk; if (st.noDesk) this.room.tray.visible = false;
      this.room.win.intensity = 6; this.room.lamp.intensity = 4; }

    // ---------------- props ----------------
    for (const list of this.fgPool.values()) for (const g of list) g.visible = false;
    { const used: Record<string, number> = {};
      for (const q of st.fg ?? []) { const key = `${q.kind}|${q.w ?? 0}`, n = used[key] ?? 0; used[key] = n + 1;
        let list = this.fgPool.get(key); if (!list) { list = []; this.fgPool.set(key, list); }
        while (list.length <= n) { const g = buildProp(q.kind as FgKind, q.w ?? 0); this.root.add(g); list.push(g); }
        const g = list[n]; g.visible = true; g.position.set(...q.p); g.rotation.set(q.pitch ?? 0, q.yaw ?? 0, q.roll ?? 0, "YXZ"); g.scale.setScalar(q.s ?? 1); } }
    // telephone cords: a dark coiled-looking tube sagging between the handset's foot and the phone
    for (const m of this.cords) m.visible = false;
    (st.cords ?? []).forEach(([a, b2, sag], i) => { while (this.cords.length <= i) { const m = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshLambertMaterial({ color: "#1c1c20" })); m.layers.set(NOINK); this.root.add(m); this.cords.push(m); }
      const m = this.cords[i], A = V(...a), Bv = V(...b2), mid = A.clone().lerp(Bv, 0.5); mid.y -= sag ?? 0.12;
      const bez = new THREE.QuadraticBezierCurve3(A, mid, Bv), dir = Bv.clone().sub(A).normalize(), nx = new THREE.Vector3().crossVectors(dir, new THREE.Vector3(0, 1, 0)), ny = new THREE.Vector3().crossVectors(dir, nx);
      if (nx.lengthSq() < 1e-4) nx.set(1, 0, 0); nx.normalize(); ny.normalize(); const pts: THREE.Vector3[] = [], N = 120, TURNS = 16; // a coiled cord: a helix round the sagging line
      for (let i = 0; i <= N; i++) { const t = i / N, a2 = t * TURNS * Math.PI * 2, e = Math.min(1, t * 12, (1 - t) * 12) * 0.016; pts.push(bez.getPoint(t).add(nx.clone().multiplyScalar(Math.cos(a2) * e)).add(ny.clone().multiplyScalar(Math.sin(a2) * e))); }
      m.geometry.dispose(); m.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 240, 0.006, 5, false); m.visible = true; });
    for (const p of Object.values(this.cards)) p.hide();
    const cn: Record<string, number> = {};
    for (const cd of st.cards ?? []) { const k = cn[cd.kind] ?? 0; cn[cd.kind] = k + 1; this.cards[cd.kind].put(k, cd.p, cam, cd.spin, cd.s, !!cd.flat, !!cd.wall); }
    this.grips.forEach((m, i) => { const q = st.grips?.[i]; m.visible = !!q; if (!q) return; m.position.set(...q); m.quaternion.copy(cam.quaternion); m.translateZ(0.012); m.scale.setScalar(0.026); });
    const right = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0);
    // ---- cast ----
    this.frustum.setFromProjectionMatrix(this.m4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    const lightA = Math.round(Math.atan2(-sunDir.y, sunDir.dot(right)) / (Math.PI / 4)) * (Math.PI / 4);
    const people = (st.people ?? []).map((q0) => { const w = OUT[q0.who] ?? OUT.man; return { q: q0, w }; });
    this.lastPeople = people.map(({ q }) => ({ back: backTo(q, cam), name: q.who, p: (q.side?.sit ? [q.p[0], q.p[1] - sideSitUp((OUT[q.who] ?? OUT.man).o) * SUc, q.p[2]] : q.mode === "sit" ? [q.p[0], q.p[1] - 0.52, q.p[2]] : q.mode === "kneel" || q.mode === "kneel2" ? [q.p[0], q.p[1] - (q.mode === "kneel2" ? 0.48 : 0.4), q.p[2]] : q.p) as V3, low: !!q.low, extra: !!q.extra || !!q.side, s: q.s ?? 1, mode: q.mode, seated: !!q.seated, holds: !!q.hw?.length || !!q.side?.carry, kid: (OUT[q.who] ?? OUT.man).o.build === "kid" }));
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
      // the boy is a child (kid build): his head is about 0.75-1.25 m up, not an adult's 1.16-1.84 m
      const k = q.s, head = q.kid ? box(q.p, -0.27 * k, 0.27 * k, 0.82 * k, 1.3 * k) : box(q.p, -0.27 * k, 0.27 * k, 1.16 * k, 1.84 * k), body = box(q.p, -0.3 * k, 0.3 * k, (q.low ? 1.0 : 0.05) * k, (q.kid ? 0.82 : 1.16) * k);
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
      const ppl: QaPerson[] = this.lastPeople.map((q) => ({ name: q.name, head: q.kid ? rect(q.p, -0.25 * q.s, 0.25 * q.s, 0.9 * q.s, 1.26 * q.s) : rect(q.p, -0.25 * q.s, 0.25 * q.s, 1.2 * q.s, 1.68 * q.s), body: q.kid ? rect(q.p, -0.17 * q.s, 0.17 * q.s, 0.4 * q.s, 0.82 * q.s) : rect(q.p, -0.17 * q.s, 0.17 * q.s, 0.72 * q.s, 1.12 * q.s), extra: q.extra, holds: q.holds, mode: q.mode, seated: q.seated }));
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
      for (const q of this.lastPeople) { const k = q.s; const w = q.kid ? 0.18 : 0.22; boxes.push([`${q.name}'s body`, bx(q.p[0] - w * k, q.p[1] + 0.05 * k, q.p[2] - w * k, q.p[0] + w * k, q.p[1] + (q.kid ? 1.3 : 1.8) * k, q.p[2] + w * k)]); }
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
