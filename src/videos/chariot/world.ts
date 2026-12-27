// The Chariot world: three sets (csets.ts), only the one in shot is switched on: Tournament Park (the football field in the
// dirt oval, the 1902 bleachers or the chariot years' grandstand, crowds painted on the rows), a Pasadena street, a snowy street.
// Horses (hayes/horse.ts) pull the chariots; the ostrich, elephant and camel are cprops.ts animals with running legs.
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
import { buildPark, buildStreet, buildSnow, ParkSet, StreetSet, SnowSet } from "./csets";
import { Horse, COATS } from "../hayes/horse";
import { letterTex } from "./spaint";
import { buildCProp, isCKind, poseProp } from "./cprops";
import type { St3, CardKind, Person3, Light } from "./story";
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
  park: { ...SNOW, ground: "#8a8458", fog: "#dfe6ec", fogNear: 300, fogFar: 2600 }, street: { ...SNOW, ground: "#8a8458", fog: "#dfe6ec", fogNear: 300, fogFar: 2600 }, snow: { ...GREY, sky: "#b8c2cc", ground: "#c8ccd0", fog: "#d8dce0", fogNear: 200, fogFar: 1400 },
};
const LK: WorldLook = LOOK.day;
const BG: Record<Light, string> = { park: "#dfe6ec", street: "#dfe6ec", snow: "#d8dce0" };
const SETOF: Record<Light, SetKey> = { park: "park", street: "street", snow: "snow" };
const LAMPLIT = (_l: Light) => false;

// ---------------- cast ----------------
type Who = { o: Outfit; seed: number; key: string };
const who = (o: Outfit, seed: number, key: string): Who => ({ o, seed, key });
const H = (o: Partial<Outfit>) => ({ noParting: true, hairTop: 0.15, browY: 15, browLevel: true, ...o });
const FED = (cap: string) => ({ hat: "fedora", cap, hatLevel: true, browUnderBrim: true });
const TRI = (cap: string) => ({ hat: "roundhat", cap, hatLevel: true, browUnderBrim: true });
export const OUT: Record<string, Who> = {
  // 1902 football players (no helmets, no team marks): Michigan in plain dark blue sweaters, Stanford in plain red; canvas pants
  mich1: who(H({ jacket: "#26386e", pants: "#c8b48a", boots: "#2a1e16", hat: "hair", hair: "#4a3020", browCol: "#3a2414", skin: "#eec4a0", buttons: "#26386e", sleeve: "#26386e", shirt: "#26386e" }) as Outfit, 9201, "mich1"),
  mich2: who(H({ jacket: "#26386e", pants: "#c8b48a", boots: "#2a1e16", hat: "hair", hair: "#a8743a", browCol: "#7a5226", skin: "#f2cca8", buttons: "#26386e", sleeve: "#26386e", shirt: "#26386e" }) as Outfit, 9202, "mich2"),
  mich3: who(H({ jacket: "#26386e", pants: "#c8b48a", boots: "#2a1e16", hat: "hair", hair: "#2a1e16", browCol: "#2a1e16", skin: "#e0b088", buttons: "#26386e", sleeve: "#26386e", shirt: "#26386e" }) as Outfit, 9203, "mich3"),
  stan1: who(H({ jacket: "#b02a2e", pants: "#c8b48a", boots: "#2a1e16", hat: "hair", hair: "#5a3a24", browCol: "#4a2e1a", skin: "#eec4a0", buttons: "#b02a2e", sleeve: "#b02a2e", shirt: "#b02a2e" }) as Outfit, 9204, "stan1"),
  stan2: who(H({ jacket: "#b02a2e", pants: "#c8b48a", boots: "#2a1e16", hat: "hair", hair: "#c89a5a", browCol: "#8a6a3a", skin: "#f2cca8", buttons: "#b02a2e", sleeve: "#b02a2e", shirt: "#b02a2e" }) as Outfit, 9205, "stan2"),
  stan3: who(H({ jacket: "#b02a2e", pants: "#c8b48a", boots: "#2a1e16", hat: "hair", hair: "#2a1e16", browCol: "#2a1e16", skin: "#e8bc96", buttons: "#b02a2e", sleeve: "#b02a2e", shirt: "#b02a2e" }) as Outfit, 9206, "stan3"),
  // the referee: a white shirt, a black bow tie, dark trousers, a flat black cap
  referee: who({ jacket: "#f2f0ea", pants: "#2e2e34", boots: "#141418", hat: "cap", cap: "#1e1e22", skin: "#eec4a0", hair: "#5a3a24", moustache: "#5a3a24", buttons: "#f2f0ea", sleeve: "#f2f0ea", shirt: "#f2f0ea", tie: "#1e1e22" } as Outfit, 9207, "referee"),
  // the Tournament's organizers: a black frock coat and top hat; a brown suit and a derby
  org1: who({ jacket: "#2a2a30", pants: "#2a2a30", boots: "#141418", hat: "tophat", cap: "#1e1a1e", hatLevel: true, browUnderBrim: true, skin: "#eec4a0", hair: "#6a6662", moustache: "#6a6662", buttons: "#2a2a30", sleeve: "#2a2a30", shirt: "#f4f0e6", tie: "#5a1e22" } as Outfit, 9208, "org1"),
  org2: who({ jacket: "#6a4a2e", pants: "#4a3a2a", boots: "#1e1812", hat: "fedora", cap: "#3a2a1e", hatLevel: true, browUnderBrim: true, skin: "#f0caa4", hair: "#3a2a1e", buttons: "#6a4a2e", sleeve: "#6a4a2e", shirt: "#f4f0e6", tie: "#2e3a5a" } as Outfit, 9209, "org2"),
  // the founder (Charles F. Holder, unnamed on screen): a light grey summer suit, a straw boater, a grey moustache
  holder: who({ jacket: "#b8b4aa", pants: "#8a867e", boots: "#2a1e16", hat: "broad", cap: "#e0c88a", hatLevel: true, browUnderBrim: true, skin: "#eec4a0", hair: "#8e8a86", moustache: "#8e8a86", buttons: "#b8b4aa", sleeve: "#b8b4aa", shirt: "#f4f0e6", tie: "#7a2e2e" } as Outfit, 9210, "holder"),
  // the carriage driver in the parade: a white suit and a dark derby; two people watching from the roadside
  floatman: who({ jacket: "#efe8d8", pants: "#efe8d8", boots: "#2a1e16", hat: "fedora", cap: "#2a2a30", hatLevel: true, browUnderBrim: true, skin: "#f0caa4", hair: "#4a3020", buttons: "#efe8d8", sleeve: "#efe8d8", shirt: "#f4f0e6", tie: "#c8283a" } as Outfit, 9211, "floatman"),
  lady: who(H({ jacket: "#f4f0e6", pants: "#d8a0b0", dress: "#d8a0b0", boots: "#1e1812", hat: "bonnet", cap: "#f4f0e6", hair: "#6a4a2a", browCol: "#4a3018", skin: "#f2cca8", buttons: "#f4f0e6", shirt: "#f4f0e6", sleeve: "#f4f0e6" }) as Outfit, 9212, "lady"),
  boy: who({ jacket: "#5a7a9a", pants: "#4a4038", boots: "#1e1812", hat: "cap", cap: "#8a6a3a", skin: "#f0caa4", hair: "#7a4a2a", buttons: "#5a7a9a", sleeve: "#5a7a9a", shirt: "#e8e2d4", build: "kid" } as Outfit, 9213, "boy"),
  // Easterners in the snow: a long dark green overcoat and a fur hood; a brown overcoat, a grey scarf and a cap
  east1: who({ jacket: "#2e4a3a", pants: "#2e2e34", boots: "#141418", hat: "furhood", cap: "#6a5a44", skin: "#eec4a0", hair: "#4a3020", buttons: "#2e4a3a", sleeve: "#2e4a3a", shirt: "#8a8680" } as Outfit, 9214, "east1"),
  east2: who({ jacket: "#6a4a2e", pants: "#3a3630", boots: "#141418", hat: "cap", cap: "#5a5a60", skin: "#f0caa4", hair: "#2a1e16", moustache: "#2a1e16", buttons: "#6a4a2e", sleeve: "#6a4a2e", shirt: "#8a8680" } as Outfit, 9215, "east2"),
  // fans of 1902 running for the seats: coats and hats in many colours
  fan1: who({ jacket: "#2e3a5a", pants: "#3a3a40", boots: "#141418", hat: "fedora", cap: "#3a2a1e", hatLevel: true, browUnderBrim: true, skin: "#eec4a0", hair: "#4a3020", buttons: "#2e3a5a", sleeve: "#2e3a5a", shirt: "#f4f0e6" } as Outfit, 9216, "fan1"),
  fan2: who(H({ jacket: "#efe8d8", pants: "#5a3a7a", dress: "#5a3a7a", boots: "#1e1812", hat: "bonnet", cap: "#d8c08a", hair: "#3a2414", browCol: "#3a2414", skin: "#f2cca8", buttons: "#e8dcc0", shirt: "#efe8d8", sleeve: "#efe8d8" }) as Outfit, 9217, "fan2"),
  fan3: who({ jacket: "#8a6a44", pants: "#4a4038", boots: "#1e1812", hat: "broad", cap: "#d8c08a", hatLevel: true, browUnderBrim: true, skin: "#e8bc96", hair: "#3a2a1e", buttons: "#8a6a44", sleeve: "#8a6a44", shirt: "#e8e2d4" } as Outfit, 9218, "fan3"),
  fan4: who({ jacket: "#3a3a3e", pants: "#2a2a30", boots: "#141418", hat: "tophat", cap: "#1e1a1e", hatLevel: true, browUnderBrim: true, skin: "#f0caa4", hair: "#8a6a3a", buttons: "#3a3a3e", sleeve: "#3a3a3e", shirt: "#f4f0e6", tie: "#7a2e2e" } as Outfit, 9219, "fan4"),
  fan5: who(H({ jacket: "#e8dcc0", pants: "#2e4a3a", dress: "#2e4a3a", boots: "#1e1812", hat: "bonnet", cap: "#2e2a2a", hair: "#7a4a2a", browCol: "#5a3418", skin: "#f2cca8", buttons: "#e8dcc0", shirt: "#efe8d8", sleeve: "#e8dcc0" }) as Outfit, 9220, "fan5"),
  fan6: who({ jacket: "#7a2e2e", pants: "#3a3630", boots: "#1e1812", hat: "cap", cap: "#4a4a52", skin: "#e8bc96", hair: "#5a3a24", buttons: "#7a2e2e", sleeve: "#7a2e2e", shirt: "#e8e2d4" } as Outfit, 9221, "fan6"),
  // chariot drivers in Roman dress: a short red tunic and a bronze helmet; a green tunic and a bronze helmet
  driver: who({ jacket: "#b8342a", pants: "#e8bc96", boots: "#6a4a2a", hat: "kettle", cap: "#c8963a", hatLevel: true, browUnderBrim: true, skin: "#e8bc96", hair: "#3a2a1e", buttons: "#d8a83a", sleeve: "#e8bc96", shirt: "#b8342a", belt: "#d8a83a" } as Outfit, 9222, "driver"),
  driver2: who({ jacket: "#2e6a4a", pants: "#f0caa4", boots: "#6a4a2a", hat: "kettle", cap: "#c8963a", hatLevel: true, browUnderBrim: true, skin: "#f0caa4", hair: "#7a4a2a", buttons: "#d8a83a", sleeve: "#f0caa4", shirt: "#2e6a4a", belt: "#d8a83a" } as Outfit, 9223, "driver2"),
  // the ostrich's rider: a yellow shirt, brown breeches, a white cap
  jockey: who({ jacket: "#e8c03a", pants: "#7a5a3a", boots: "#2a1e16", hat: "cap", cap: "#f2f0ea", skin: "#eec4a0", hair: "#3a2a1e", buttons: "#e8c03a", sleeve: "#e8c03a", shirt: "#e8c03a" } as Outfit, 9224, "jockey"),
  // 1916: Washington State in plain crimson sweaters and grey pants, Brown in plain brown sweaters and white pants (no marks)
  wsu1: who(H({ jacket: "#8a1e2e", pants: "#8a8a90", boots: "#2a1e16", hat: "hair", hair: "#4a3020", browCol: "#3a2414", skin: "#eec4a0", buttons: "#8a1e2e", sleeve: "#8a1e2e", shirt: "#8a1e2e" }) as Outfit, 9225, "wsu1"),
  wsu2: who(H({ jacket: "#8a1e2e", pants: "#8a8a90", boots: "#2a1e16", hat: "hair", hair: "#c89a5a", browCol: "#8a6a3a", skin: "#f2cca8", buttons: "#8a1e2e", sleeve: "#8a1e2e", shirt: "#8a1e2e" }) as Outfit, 9226, "wsu2"),
  brown1: who(H({ jacket: "#5a3a22", pants: "#e8e2d4", boots: "#2a1e16", hat: "hair", hair: "#2a1e16", browCol: "#2a1e16", skin: "#e8bc96", buttons: "#5a3a22", sleeve: "#5a3a22", shirt: "#5a3a22" }) as Outfit, 9227, "brown1"),
  brown2: who(H({ jacket: "#5a3a22", pants: "#e8e2d4", boots: "#2a1e16", hat: "hair", hair: "#8a5a2a", browCol: "#5a3a18", skin: "#f0caa4", buttons: "#5a3a22", sleeve: "#5a3a22", shirt: "#5a3a22" }) as Outfit, 9228, "brown2"),
  man: who({ jacket: "#5a5a5a", pants: "#5a5a5a", boots: "#2a1e18", hat: "hair", hair: "#3a2a20" } as Outfit, 999, "man"),
};
for (const w of Object.values(OUT)) { w.o.noDrop = true; w.o.noseOut = true; if (w.o.hat === "cap" || w.o.hat === "visor" || w.o.hat === "sunvisor") { w.o.browLow = true; w.o.browUnderBrim = true; } }

const SUc = 0.00216;
const tier = (d: number): [number, number, number] => d < 3.2 ? [1800, 3000, 3.0] : d < 6.5 ? [1080, 1800, 1.8] : d < 16 ? [480, 800, 0.8] : [240, 400, 0.4];

/** papers people hold: letters, a child's letter, the newspaper, an envelope */
export const CARD_SIZE: Record<CardKind, [number, number]> = { letter: [0.216, 0.279] };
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

/** the Plymouth world */
export class HbWorld {
  root = new THREE.Group();
  private pool = new Pool();
  private actors: Actor[] = []; private fxs: Fx[] = [];
  private hemi: THREE.HemisphereLight; private sun: THREE.DirectionalLight;
  private fog = new THREE.Fog("#2a2024", 80, 600); private bg = new THREE.Color();
  private park: ParkSet; private street: StreetSet; private snow: SnowSet;
  private horses: Horse[] = []; private reins: THREE.Mesh[] = [];
  private cards: Record<CardKind, CardPool>;
  private grips: THREE.Mesh[] = [];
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
    R.add(this.hemi, this.sun, this.sun.target);
    this.park = buildPark(); this.street = buildStreet(); this.snow = buildSnow();
    R.add(this.park.group, this.street.group, this.snow.group);
    const coats = [COATS.bay, COATS.grey, COATS.darkbay, COATS.chestnut, COATS.black];
    for (let i = 0; i < 12; i++) { const h = new Horse(coats[i % coats.length], 0, "ch" + i, "#c8a040"); h.rider(false, false); h.g.visible = false; R.add(h.g); this.horses.push(h); }
    { const rm = new THREE.MeshLambertMaterial({ color: "#2a1c12" }); for (let i = 0; i < 12; i++) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1, 5), rm); m.visible = false; R.add(m); this.reins.push(m); } }
    { const gm2 = new THREE.MeshBasicMaterial({ color: "#120c16" }); for (let i = 0; i < 10; i++) { const m = new THREE.Mesh(new THREE.CircleGeometry(1, 20), gm2); m.visible = false; m.layers.set(NOINK); m.renderOrder = 3; R.add(m); this.grips.push(m); } }
    { const rm = new THREE.MeshBasicMaterial({ color: "#120c16", depthTest: false }), dm = new THREE.MeshBasicMaterial({ color: "#f0c8a2", depthTest: false });
      for (let i = 0; i < 3; i++) { const m = new THREE.Mesh(new THREE.CircleGeometry(1, 24), rm), d = new THREE.Mesh(new THREE.CircleGeometry(0.74, 24), dm); d.position.z = 0.01; d.renderOrder = 6; d.layers.set(NOINK); m.add(d); m.visible = false; m.layers.set(NOINK); m.renderOrder = 5; R.add(m); this.skin.push(m); } }
    const tx: Record<CardKind, () => THREE.Texture> = { letter: letterTex };
    this.cards = Object.fromEntries((Object.keys(tx) as CardKind[]).map((k) => [k, new CardPool(R, tx[k](), 2, CARD_SIZE[k][0], CARD_SIZE[k][1], NOINK)])) as Record<CardKind, CardPool>;
  }


  private actor(i: number) { while (this.actors.length <= i) this.actors.push(new Actor(this.root)); return this.actors[i]; }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }

  /** pose the world for shot `id` (spec st) at frame f */
  update(_id: number, st: St3, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const light: Light = st.light, L = LP[light], set = SETOF[light];
    const c = st.cam;
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll);
    cam.fov = c.fov; cam.near = st.closeup ? 0.02 : 0.1; cam.far = 4000; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const focus = V(...(st.focus ?? c.look)), dist = cam.position.distanceTo(focus);
    cam.layers.enable(NOINK);
    // ---- lights ----
    const sunDir = this.v.set(...(st.sun ?? SUN)).normalize().clone();
    this.hemi.color.set(L.sky); this.hemi.groundColor.set(L.ground); this.hemi.intensity = L.hemiI;
    this.sun.color.set(L.sunCol); this.sun.intensity = L.sunI;
    // rooms and flatSun pictures: no shadow map at all (its box's edge drew see-through wedges; log and rail shadows read as cracks)
    this.sun.castShadow = !st.flatSun;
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
    this.park.group.visible = set === "park"; this.street.group.visible = set === "street"; this.snow.group.visible = set === "snow";
    { const era = st.era ?? "1902"; this.park.small.visible = era === "1902"; this.park.big.visible = era !== "1902"; this.park.posts.visible = era !== "chariot";
      this.park.smallCrowd.visible = this.park.bigCrowd.visible = st.crowd !== false; }
    // ---- horses: chariot teams (four abreast ahead of the axle) and single horses; reins from the driver's hands to each bit ----
    { let hi = 0, ri = 0; const T = new THREE.Vector3(), Bv = new THREE.Vector3();
      for (const h of this.horses) h.g.visible = false; for (const r of this.reins) r.visible = false;
      const putHorse = (x: number, y: number, z: number, yaw: number, gait: "stand" | "walk" | "trot" | "canter" | "gallop", ph: number) => { const h = this.horses[hi++]; if (!h) return null;
        h.g.visible = true; h.g.position.set(x, y, z); h.g.rotation.set(0, yaw, 0); h.pose({ gait, phase: ph }); return h; };
      for (const t of st.horses ?? []) putHorse(t.p[0], t.p[1], t.p[2], t.yaw, t.gait, t.phase);
      for (const t of st.teams ?? []) { const fx = Math.cos(t.yaw), fz = -Math.sin(t.yaw), rx = Math.sin(t.yaw), rz = Math.cos(t.yaw), n = t.n ?? 4;
        for (let k = 0; k < n; k++) { const off = (k - (n - 1) / 2) * 0.9, ahead = 3.55 + 0.25 * Math.abs(off) * 0;
          const h = putHorse(t.p[0] + fx * ahead + rx * off, t.p[1], t.p[2] + fz * ahead + rz * off, t.yaw, t.gait, (t.phase + k * 0.07) % 1);
          if (h && t.hands) { const m = this.reins[ri++]; if (!m) continue; h.bit.getWorldPosition(T); Bv.set(...t.hands); const d = Bv.clone().sub(T);
            m.visible = true; m.position.copy(T).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()); m.scale.set(1, d.length(), 1); } } } }

    // ---------------- props ----------------
    for (const list of this.fgPool.values()) for (const g of list) g.visible = false;
    { const used: Record<string, number> = {};
      for (const q of st.fg ?? []) { const key = `${q.kind}|${q.w ?? 0}`, n = used[key] ?? 0; used[key] = n + 1;
        let list = this.fgPool.get(key); if (!list) { list = []; this.fgPool.set(key, list); }
        while (list.length <= n) { const g = isCKind(q.kind) ? buildCProp(q.kind, q.w ?? 0) : buildProp(q.kind as FgKind, q.w ?? 0); this.root.add(g); list.push(g); }
        const g = list[n]; g.visible = true; g.position.set(...q.p); g.rotation.set(q.tilt ?? 0, q.yaw ?? 0, q.roll ?? 0, "YXZ"); g.scale.setScalar(q.s ?? 1); if (q.ph !== undefined) poseProp(g, q.ph, q.gait ?? 1);
        const rg = g.userData.rig as { wheels?: THREE.Group[] } | undefined; rg?.wheels?.forEach((wg, i) => { wg.visible = q.off !== i; }); } }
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
        const mode = q.side.ride ? "ride" : q.side.sit ? "sit" : q.side.kneel ? "kneel" : q.side.stand ? "stand" : "march";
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
    const cc = "#4a4440";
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
    const set = SETOF[st.light], ground = (x: number, z: number) => groundY(set, x, z);
    for (const q of st.people ?? []) { if (q.air || q.onBoard || q.side?.sit) continue; const g = ground(q.p[0], q.p[2]) + (q.y0 ?? 0); if (Math.abs(q.p[1] - g) > 0.16) out.push(`${q.who}: ${(q.p[1] - g).toFixed(2)} m off the ground`); }
    { const c = cam.position, g = ground(c.x, c.z); if (c.y < g + 0.08) out.push(`camera: under the ground (${(g - c.y).toFixed(1)} m)`); }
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
