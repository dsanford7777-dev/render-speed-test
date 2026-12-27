// The Liberty Bell world: three sets (bsets.ts), only the one in shot is switched on: today's glass hall with the bell, the
// town (the 1846 square and State House, the 1753 foundry yard and test frame) and the rooms (the belfry; the 1944 tower hall).
// Look: character look B (bridge/toon.ts) and the background rules: sets carry no ink line, every light has a source.
// People are flat cards with contact shadows only (no card shadows: seen edge-on they read as ruled lines or ghost figures).
import * as THREE from "three";
import { V, Kit } from "../bridge/build";
import { ctex } from "../bridge/paint";
import { Pen, bodyFront, bodySide, fxContact, Outfit, sideSitUp } from "../bridge/toon";
import { LIGHTS, LOOK, LightPreset, WorldLook } from "../bridge/lights";
import { TONE, CHAR, untone } from "../bridge/shade";
import { NOINK } from "../bridge/ink";
import { Pool, Actor, Fx } from "../bridge/cast";
import { screenChecks, labelEchoes, QaPerson, Rect } from "../bridge/checks";
import { V3, FPS, SUN, groundY, SetKey } from "./place";
import { buildHall, buildTown, buildRoom, HallSet, TownSet, RoomSet } from "./bsets";
import { ledgerTex, phoneTex } from "./bpaint";
import { letterTex } from "./spaint";
import { buildBProp, isBKind } from "./bprops";
import { buildPProp, isPKind } from "./pprops";
import type { St3, CardKind, Person3, Light, Tube } from "./story";
import { ITEMS, CAPTION_MUTE } from "./story";
import { words } from "./timeline";
import { buildProp, FgKind } from "./props";
/** is this person seen from behind? Their `heading` (the way they face, a yaw: 0 = +z) points away from the camera */
export const backTo = (q: Person3, cam: THREE.Camera) => { if (q.heading === undefined || q.side) return false;
  const dx = q.p[0] - cam.position.x, dz = q.p[2] - cam.position.z, d = Math.hypot(dx, dz) || 1; return (dx * Math.sin(q.heading) + dz * Math.cos(q.heading)) / d > 0.2; };

const D = LIGHTS.day;
const ROOMP = (sky: string, lit: [number, number, number] = [1.1, 1.06, 0.98]): LightPreset => ({ ...D, fogNear: 30, fogFar: 200, lit, shade: [0.4, 0.39, 0.4], lift: [0.06, 0.06, 0.065], charTint: [1.02, 0.98, 0.94], sideTint: [0.92, 0.9, 0.9], hemiI: 0.8, sunI: 0, sunCol: "#ffffff", sky, ground: "#6a5a48", fog: "#2a2420" });
const SNOW: LightPreset = { ...D, fogNear: 220, fogFar: 1400, lit: [1.24, 1.2, 1.14], shade: [0.56, 0.58, 0.66], lift: [0.07, 0.075, 0.09], charTint: [1.02, 0.99, 0.95], sideTint: [0.9, 0.9, 0.95], hemiI: 0.78, sunI: 2.0, sunCol: "#fff0dc", sky: "#b0c6da", ground: "#c8ccd4", fog: "#dfe4ea" };
const GREY: LightPreset = { ...SNOW, lit: [1.18, 1.14, 1.08], shade: [0.52, 0.53, 0.58], sky: "#a8bccc", ground: "#9a8a6a", fog: "#d0d8de", hemiI: 0.76, sunI: 1.8 };
const LP: Record<Light, LightPreset> = {
  hall: ROOMP("#eef2f6", [1.16, 1.14, 1.1]), belfry: ROOMP("#e8dcc0", [1.12, 1.06, 0.96]), tower: ROOMP("#efe6d4", [1.14, 1.1, 1.02]), town: { ...SNOW, ground: "#8a8458" },
};
const LK: WorldLook = LOOK.day;
const BG: Record<Light, string> = { hall: "#d8e4ee", belfry: "#2a2420", tower: "#2a2420", town: "#dfe4ea" };
const SETOF: Record<Light, SetKey> = { hall: "hall", belfry: "room", tower: "room", town: "town" };
const LAMPLIT = (l: Light) => l === "belfry" || l === "tower";

// ---------------- cast ----------------
type Who = { o: Outfit; seed: number; key: string };
const who = (o: Outfit, seed: number, key: string): Who => ({ o, seed, key });
const H = (o: Partial<Outfit>) => ({ noParting: true, hairTop: 0.15, browY: 15, browLevel: true, ...o });
const FED = (cap: string) => ({ hat: "fedora", cap, hatLevel: true, browUnderBrim: true });
const TRI = (cap: string) => ({ hat: "roundhat", cap, hatLevel: true, browUnderBrim: true });
const TOP = (cap: string) => ({ hat: "tophat", cap, hatLevel: true, browUnderBrim: true });
export const OUT: Record<string, Who> = {
  // today's visitors: a man in a teal T-shirt and jeans; a woman in a mustard top and navy trousers; an older man in a red jacket
  // with glasses; the park ranger (grey shirt, green trousers, a flat brown ranger hat)
  v1: who(H({ jacket: "#2e8a8a", pants: "#3a4a6a", boots: "#e8e4dc", hat: "hair", hair: "#4a3020", browCol: "#4a3020", skin: "#eec4a0", buttons: "#2e8a8a", sleeve: "#2e8a8a", shirt: "#2e8a8a" }) as Outfit, 9201, "v1"),
  v2: who(H({ jacket: "#e0aa3a", pants: "#2e3a5a", boots: "#1e1e26", hat: "hair", hair: "#2a1e16", browCol: "#2a1e16", skin: "#c8946a", buttons: "#e0aa3a", sleeve: "#e0aa3a", shirt: "#e0aa3a" }) as Outfit, 9202, "v2"),
  v3: who(H({ jacket: "#b8322e", pants: "#5a5a60", boots: "#2a2420", hat: "hair", hair: "#8e8a86", browCol: "#6a6662", skin: "#eec4a0", glasses: true, buttons: "#b8322e", sleeve: "#b8322e", shirt: "#e8e4dc" }) as Outfit, 9203, "v3"),
  ranger: who({ jacket: "#b8b09a", pants: "#4a5a3a", boots: "#2a1e16", hat: "broad", cap: "#8a6a3a", hatLevel: true, browUnderBrim: true, skin: "#f0caa4", hair: "#4a3020", buttons: "#8a6a3a", sleeve: "#b8b09a", shirt: "#b8b09a" } as Outfit, 9204, "ranger"),
  // the 1840s: the bell ringer (shirtsleeves, a brown waistcoat, a dark cap)
  ringer: who({ jacket: "#7a5a3a", pants: "#4a4038", boots: "#1e1812", hat: "cap", cap: "#3a3448", skin: "#e8bc96", hair: "#5a3a24", braces: "#5a3a22", sleeve: "#e8e0cc", buttons: "#7a5a3a", shirt: "#e8e0cc" } as Outfit, 9205, "ringer"),
  // the metal workers of 1846: a leather jerkin and a grey cap with a moustache; shirtsleeves and braces, bare dark hair
  smith1: who({ jacket: "#8a6040", pants: "#3a3630", boots: "#1e1812", hat: "cap", cap: "#6a6a66", skin: "#e8bc96", hair: "#5a3a24", moustache: "#5a3a24", buttons: "#8a6040", sleeve: "#e8e0cc", shirt: "#e8e0cc" } as Outfit, 9206, "smith1"),
  smith2: who(H({ jacket: "#e8e2d4", pants: "#4a4a52", boots: "#1e1812", hat: "hair", hair: "#2a1e16", browCol: "#2a1e16", skin: "#f0caa4", braces: "#3a2a1e", buttons: "#e8e2d4", sleeve: "#e8e2d4", shirt: "#e8e2d4" }) as Outfit, 9207, "smith2"),
  // 1846 townsfolk: a city official in a black frock coat and top hat; a newspaper reader in a bottle-green coat and grey top hat;
  // a navy coat and black top hat; a woman in a plum dress and a cream bonnet
  official: who({ jacket: "#22222a", pants: "#3a3a40", boots: "#141418", ...TOP("#1e1a1e"), skin: "#eec4a0", hair: "#8e8a86", moustache: "#8e8a86", buttons: "#22222a", sleeve: "#22222a", shirt: "#f4f0e6", tie: "#1e1e26" } as Outfit, 9208, "official"),
  reader: who({ jacket: "#2e4a32", pants: "#5a5048", boots: "#141418", ...TOP("#7a7670"), skin: "#f0caa4", hair: "#8a6a3a", buttons: "#2e4a32", sleeve: "#2e4a32", shirt: "#f4f0e6", tie: "#5a1e22" } as Outfit, 9209, "reader"),
  c1: who({ jacket: "#2e3a5a", pants: "#c8bea8", boots: "#141418", ...TOP("#1e1a1e"), skin: "#eec4a0", hair: "#4a3020", buttons: "#d8b04a", sleeve: "#2e3a5a", shirt: "#f4f0e6", tie: "#1e1e26" } as Outfit, 9210, "c1"),
  c2: who(H({ jacket: "#e8dcc0", pants: "#5a2e44", dress: "#5a2e44", boots: "#1e1812", hat: "bonnet", cap: "#efe8d8", hair: "#4a2e1e", browCol: "#3a2414", skin: "#f2cca8", buttons: "#c8bca0", shirt: "#e8dcc0", sleeve: "#e8dcc0" }) as Outfit, 9211, "c2"),
  c3: who({ jacket: "#8a5a34", pants: "#4a4038", boots: "#1e1812", hat: "broad", cap: "#3a2a1e", hatLevel: true, browUnderBrim: true, skin: "#e8bc96", hair: "#3a2a1e", buttons: "#8a5a34", sleeve: "#8a5a34", shirt: "#e8e2d4" } as Outfit, 9212, "c3"),
  // 1944: the mayor in a dark grey suit and tie, grey hair, glasses
  mayor: who(H({ jacket: "#3e4046", pants: "#3e4046", boots: "#141418", hat: "hair", hair: "#8e8a86", browCol: "#6a6662", skin: "#eec4a0", glasses: true, buttons: "#3e4046", sleeve: "#3e4046", shirt: "#f4f0e6", tie: "#7a1e22" }) as Outfit, 9213, "mayor"),
  // 1753: the founders (a leather jerkin and a red cap; shirtsleeves, a blue waistcoat and a brown cap), a carter and a man at the test frame
  pass: who({ jacket: "#7a5434", pants: "#4a4038", boots: "#1e1812", hat: "cap", cap: "#9a3a2a", skin: "#e8bc96", hair: "#4a3020", buttons: "#7a5434", sleeve: "#e8e0cc", shirt: "#e8e0cc" } as Outfit, 9214, "pass"),
  stow: who({ jacket: "#3a4a6a", pants: "#5a5048", boots: "#1e1812", hat: "cap", cap: "#6a4a2e", skin: "#f0caa4", hair: "#2a1e16", moustache: "#2a1e16", buttons: "#c8c8c8", sleeve: "#e8e2d4", shirt: "#e8e2d4" } as Outfit, 9215, "stow"),
  carter: who({ jacket: "#6a4a2e", pants: "#4a3a2a", boots: "#1e1812", ...TRI("#1e1a1a"), skin: "#eec4a0", hair: "#8e8a86", buttons: "#c8a040", sleeve: "#6a4a2e", shirt: "#f0ece2" } as Outfit, 9216, "carter"),
  striker: who({ jacket: "#8a3a2a", pants: "#d8ccb0", boots: "#141418", ...TRI("#1e1a1a"), skin: "#f0caa4", hair: "#5a3a24", buttons: "#d8b04a", sleeve: "#8a3a2a", shirt: "#f0ece2" } as Outfit, 9217, "striker"),
  man: who({ jacket: "#5a5a5a", pants: "#5a5a5a", boots: "#2a1e18", hat: "hair", hair: "#3a2a20" } as Outfit, 999, "man"),
};
for (const w of Object.values(OUT)) { w.o.noDrop = true; w.o.noseOut = true; if (w.o.hat === "cap" || w.o.hat === "visor" || w.o.hat === "sunvisor") { w.o.browLow = true; w.o.browUnderBrim = true; } }

const SUc = 0.00216;
const tier = (d: number): [number, number, number] => d < 3.2 ? [1800, 3000, 3.0] : d < 6.5 ? [1080, 1800, 1.8] : d < 16 ? [480, 800, 0.8] : [240, 400, 0.4];

/** things people hold up: a letter (the city's order), the Public Ledger, a phone */
export const CARD_SIZE: Record<CardKind, [number, number]> = { letter: [0.216, 0.279], ledger: [0.58, 0.42], phone: [0.075, 0.15] };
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

/** the Liberty Bell world */
export class HbWorld {
  root = new THREE.Group();
  private pool = new Pool();
  private actors: Actor[] = []; private fxs: Fx[] = [];
  private hemi: THREE.HemisphereLight; private sun: THREE.DirectionalLight;
  private fog = new THREE.Fog("#2a2024", 80, 600); private bg = new THREE.Color();
  private hall: HallSet; private town: TownSet; private room: RoomSet;
  private cards: Record<CardKind, CardPool>;
  private grips: THREE.Mesh[] = [];
  /** this frame's tubes (ropes, buzz marks, a pointing hand), rebuilt every frame */
  private tubes = new THREE.Group();
  private tubeMats = new Map<string, THREE.Material>();
  private tubeMat(k: Tube["kind"] | "ink") {
    let m = this.tubeMats.get(k); if (m) return m;
    const stripes = (key: string, cols: string[], twist: number) => ctex(key, 128, 128, (g) => { for (let y = 0; y < 128; y++) for (let x = 0; x < 128; x++) { g.fillStyle = cols[Math.floor((((x * twist + y) / 128) * cols.length) % cols.length)]; g.fillRect(x, y, 1, 1); } });
    const lit = (o: THREE.MeshLambertMaterialParameters) => new THREE.MeshLambertMaterial({ emissive: new THREE.Color(0.18, 0.14, 0.1), ...o });
    if (k === "ink") m = new THREE.MeshBasicMaterial({ color: "#120c16", side: THREE.BackSide });
    else if (k === "mark") m = new THREE.MeshBasicMaterial({ color: "#fff6de" });
    else if (k === "rope") { const t = stripes("lbHemp", ["#e2c895", "#e2c895", "#e2c895", "#8a6c42"], 2); t.wrapS = t.wrapT = THREE.RepeatWrapping; m = lit({ map: t }); }
    else if (k === "sally") { const t = stripes("lbSally", ["#c23a30", "#f2e8d0", "#2e4a8a", "#f2e8d0"], 1); t.wrapS = t.wrapT = THREE.RepeatWrapping; m = lit({ map: t }); }
    else m = lit({ color: { skin: "#eec4a0", sleeve: "#b8322e", wood: "#7a5434", iron: "#3a3836" }[k] });
    this.tubeMats.set(k, m); return m;
  }
  private drawTubes(list: Tube[]) {
    for (const o of this.tubes.children) (o as THREE.Mesh).geometry.dispose();
    this.tubes.clear();
    const add = (g: THREE.BufferGeometry, k: Tube["kind"] | "ink") => { const m = new THREE.Mesh(g, this.tubeMat(k)); m.layers.set(NOINK); this.tubes.add(m); };
    for (const t of list) {
      const pts = t.pts.map((p) => V(...p)), curve = new THREE.CatmullRomCurve3(pts, false, "centripetal"), len = curve.getLength(), seg = Math.max(8, Math.min(400, Math.round(len * 90)));
      const ink = t.r + Math.min(0.008, t.r * 0.28);
      const body = new THREE.TubeGeometry(curve, seg, t.r, 10), uv = body.attributes.uv as THREE.BufferAttribute;
      for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * len * 8);
      add(body, t.kind); add(new THREE.TubeGeometry(curve, seg, ink, 10), "ink");
      // a post ends in a flat wooden top, not a ball and not an open black end
      if (t.kind === "wood") for (const e of [pts[0], pts[pts.length - 1]]) add(new THREE.CylinderGeometry(ink * 1.12, ink * 1.12, 0.04, 16).translate(e.x, e.y, e.z), t.kind);
      else for (const e of [pts[0], pts[pts.length - 1]]) { add(new THREE.SphereGeometry(t.r, 10, 8).translate(e.x, e.y, e.z), t.kind); add(new THREE.SphereGeometry(ink, 10, 8).translate(e.x, e.y, e.z), "ink"); }
    }
  }
  /** skin-coloured hands (ink ring + disc) drawn at the end of a seated figure's reaching arm: a dark dot on a dark sleeve reads as an arm that ends in the air */
  private skin: THREE.Mesh[] = [];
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
    R.add(this.hemi, this.sun, this.sun.target, this.tubes);
    this.hall = buildHall(); this.town = buildTown(); this.room = buildRoom();
    R.add(this.hall.group, this.town.group, this.room.group);
    { const gm2 = new THREE.MeshBasicMaterial({ color: "#120c16" }); for (let i = 0; i < 10; i++) { const m = new THREE.Mesh(new THREE.CircleGeometry(1, 20), gm2); m.visible = false; m.layers.set(NOINK); m.renderOrder = 3; R.add(m); this.grips.push(m); } }
    { const rm = new THREE.MeshBasicMaterial({ color: "#120c16", depthTest: false }), dm = new THREE.MeshBasicMaterial({ color: "#f0c8a2", depthTest: false });
      for (let i = 0; i < 3; i++) { const m = new THREE.Mesh(new THREE.CircleGeometry(1, 24), rm), d = new THREE.Mesh(new THREE.CircleGeometry(0.74, 24), dm); d.position.z = 0.01; d.renderOrder = 6; d.layers.set(NOINK); m.add(d); m.visible = false; m.layers.set(NOINK); m.renderOrder = 5; R.add(m); this.skin.push(m); } }
    const tx: Record<CardKind, () => THREE.Texture> = { letter: letterTex, ledger: ledgerTex, phone: phoneTex };
    this.cards = Object.fromEntries((Object.keys(tx) as CardKind[]).map((k) => [k, new CardPool(R, tx[k](), 2, CARD_SIZE[k][0], CARD_SIZE[k][1], NOINK)])) as Record<CardKind, CardPool>;
  }


  private actor(i: number) { while (this.actors.length <= i) this.actors.push(new Actor(this.root)); return this.actors[i]; }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }

  /** pose the world for shot `id` (spec st) at frame f */
  update(_id: number, st: St3, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const light: Light = st.light, L = LP[light], set = SETOF[light];
    const c = st.cam;
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll);
    cam.fov = c.fov; cam.near = set !== "town" || st.closeup ? 0.02 : 0.1; cam.far = 4000; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const focus = V(...(st.focus ?? c.look)), dist = cam.position.distanceTo(focus);
    cam.layers.enable(NOINK);
    // ---- lights ----
    const sunDir = this.v.set(...(st.sun ?? SUN)).normalize().clone();
    this.hemi.color.set(L.sky); this.hemi.groundColor.set(L.ground); this.hemi.intensity = L.hemiI;
    this.sun.color.set(L.sunCol); this.sun.intensity = L.sunI;
    // rooms and flatSun pictures: no shadow map at all (its box's edge drew see-through wedges; log and rail shadows read as cracks)
    this.sun.castShadow = !(st.flatSun || set !== "town");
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
    this.hall.group.visible = set === "hall"; this.town.group.visible = set === "town"; this.room.group.visible = set === "room";
    if (set === "room") { this.room.win.intensity = light === "belfry" ? 5 : 0; this.room.win2.intensity = light === "tower" ? 4 : 0; this.room.lamp.intensity = 3; if (st.lampAt) this.room.lamp.position.set(...st.lampAt); }

    // ---------------- props ----------------
    for (const list of this.fgPool.values()) for (const g of list) g.visible = false;
    { const used: Record<string, number> = {};
      for (const q of st.fg ?? []) { const key = `${q.kind}|${q.w ?? 0}`, n = used[key] ?? 0; used[key] = n + 1;
        let list = this.fgPool.get(key); if (!list) { list = []; this.fgPool.set(key, list); }
        while (list.length <= n) { const g = isBKind(q.kind) ? buildBProp(q.kind, q.w ?? 0) : isPKind(q.kind) ? buildPProp(q.kind, q.w ?? 0) : buildProp(q.kind as FgKind, q.w ?? 0); this.root.add(g); list.push(g); }
        const g = list[n]; g.visible = true; g.position.set(...q.p); g.rotation.set(q.tilt ?? 0, q.yaw ?? 0, q.roll ?? 0, "YXZ"); g.scale.setScalar(q.s ?? 1); } }
    this.drawTubes(st.tubes ?? []);
    for (const p of Object.values(this.cards)) p.hide();
    const cn: Record<string, number> = {};
    for (const cd of st.cards ?? []) { const k = cn[cd.kind] ?? 0; cn[cd.kind] = k + 1; this.cards[cd.kind].put(k, cd.p, cam, cd.spin, cd.s, !!cd.flat, !!cd.wall); }
    this.grips.forEach((m, i) => { const q = st.grips?.[i]; m.visible = !!q; if (!q) return; m.position.set(...q); m.quaternion.copy(cam.quaternion); m.translateZ(0.012); m.scale.setScalar(0.026); });
    const right = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0);
    // ---- cast ----
    this.frustum.setFromProjectionMatrix(this.m4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    const lightA = Math.round(Math.atan2(-sunDir.y, sunDir.dot(right)) / (Math.PI / 4)) * (Math.PI / 4);
    const people = (st.people ?? []).map((q0) => { const w = OUT[q0.who] ?? OUT.man; return { q: q0, w }; });
    this.lastPeople = people.map(({ q }) => ({ back: backTo(q, cam), name: q.who, p: (q.side?.sit ? [q.p[0], q.p[1] - sideSitUp((OUT[q.who] ?? OUT.man).o) * SUc, q.p[2]] : q.side?.kneel ? [q.p[0], q.p[1] - 0.4, q.p[2]] : q.mode === "sit" ? [q.p[0], q.p[1] - 0.52, q.p[2]] : q.mode === "kneel" || q.mode === "kneel2" ? [q.p[0], q.p[1] - (q.mode === "kneel2" ? 0.48 : 0.4), q.p[2]] : q.p) as V3, low: !!q.low, extra: !!q.extra || !!q.side, s: q.s ?? 1, mode: q.mode, seated: !!q.seated, holds: !!q.hw?.length || !!q.side?.carry }));
    let ai = 0, si = 0;
    this.skin.forEach((m) => { m.visible = false; });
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
        const mode = q.side.sit ? "sit" : q.side.kneel ? "kneel" : q.side.stand ? "stand" : "march";
        const kkey = `S|${w.key}|${q.expr}|${ph}|${bl}|${lt.toFixed(2)}|${carry ? carry.map((x) => Math.round(x / 12)).join(",") : ""}|${point ? point.map((x) => Math.round(x / 12)).join(",") : ""}|${carry2 ? carry2.map((x) => Math.round(x / 12)).join(",") : ""}|${q.side.stride ?? 0.8}|${mode}`;
        act.r = this.pool.req(kkey, cw, ch, kk, (p: Pen) => bodySide(p, w.o, { mode, phase: ph, expr: q.expr, blink: bl, stride: q.side!.stride ?? 0.8, stomp: 0.4, light: lt, seed: w.seed, carry, carry2, point }));
      } else {
        let hr: [number, number] | undefined, hl: [number, number] | undefined;
        const give = (hc: [number, number]) => { if ((hc[0] >= 0 && !hr) || hl) hr = hc; else hl = hc; };
        for (const hwp of q.hw ?? []) give(onCard(V(...hwp)));
        if (q.skinHands) for (const hwp of q.hw ?? []) { const m = this.skin[si++]; if (!m) break; const wp = V(...hwp), dir = wp.clone().sub(cam.position), tt = o3.clone().sub(cam.position).dot(n3) / dir.dot(n3), pc = cam.position.clone().addScaledVector(dir, tt);
          m.visible = true; m.position.copy(pc); m.quaternion.copy(cam.quaternion); m.translateZ(0.05); m.scale.setScalar(0.04); }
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
    const cc = set === "room" ? "#2a2420" : set === "hall" ? "#8a847a" : "#4a4440";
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
