// The Old Man world: the notch (msets.ts) and the FDNY room set (1945), only the one in shot switched on.
// Look: character look B (bridge/toon.ts) and the background rules: sets carry no ink line, every light has a source.
// People are flat cards with contact shadows only (no card shadows: seen edge-on they read as ruled lines or ghost figures).
// Posed per frame: the face (on, or gone with its rods hanging), the cloud bank, people (standing, kneeling, walking or pointing
// in profile, hanging in the bosun's chair on the steel cable), the caretaker's cable from the grip hoist, held papers and the
// quarter, tools (the surveyor's compass on its staff, a trowel, a sprayer's wand, a broom, a sledge).
import * as THREE from "three";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { V, Kit, lam } from "../bridge/build";
import { Pen, bodyFront, bodySide, fxContact, Outfit, sideSitUp, slingKnotUp } from "../bridge/toon";
import { LIGHTS, LOOK, LightPreset, WorldLook } from "../bridge/lights";
import { TONE, CHAR, untone } from "../bridge/shade";
import { NOINK } from "../bridge/ink";
import { Pool, Actor, Fx } from "../bridge/cast";
import { RopeLine } from "../bridge/rope";
import { screenChecks, labelEchoes, QaPerson, Rect } from "../bridge/checks";
import { M } from "../frozen/fsets";
import { V3, FPS, SUN, groundY, SET } from "./place";
import { buildNotch, NotchSet } from "./msets";
import { buildRoom, RoomSet } from "../fdny/fsets";
import { coinTex, emblemTex } from "./mpaint";
import type { St3, CardKind, Person3 } from "./story";
import { ITEMS, CAPTION_MUTE } from "./story";
import { words } from "./timeline";
import { buildProp, FgKind } from "./props";
type Light = St3["light"];
/** is this person seen from behind? Their `heading` (the way they face, a yaw: 0 = +z) points away from the camera */
export const backTo = (q: Person3, cam: THREE.Camera) => { if (q.heading === undefined || q.side) return false;
  const dx = q.p[0] - cam.position.x, dz = q.p[2] - cam.position.z, d = Math.hypot(dx, dz) || 1; return (dx * Math.sin(q.heading) + dz * Math.cos(q.heading)) / d > 0.2; };

const D = LIGHTS.day;
const LP: Record<Light, LightPreset> = {
  // a clear summer day in the notch
  summer: { ...D, fogNear: 300, fogFar: 2800, lit: [1.32, 1.27, 1.16], shade: [0.62, 0.62, 0.64], lift: [0.04, 0.045, 0.04], charTint: [1.02, 0.99, 0.95], sideTint: [0.9, 0.9, 0.94], hemiI: 1.15, sunI: 1.9, sunCol: "#fff2dc", sky: "#c4c2bc", ground: "#6a6a52", fog: "#c8d8e4" },
  // May 2003: two days of cloud, the mountain lost in it
  grey: { ...D, fogNear: 60, fogFar: 760, lit: [1.0, 1.0, 1.0], shade: [0.62, 0.63, 0.66], lift: [0.08, 0.08, 0.09], charTint: [1.0, 1.0, 1.0], sideTint: [0.94, 0.94, 0.96], hemiI: 1.05, sunI: 0.35, sunCol: "#e8ecf0", sky: "#b4babe", ground: "#6a6a60", fog: "#b8bec2" },
  // Saturday morning, May 3, 2003: the cloud lifting, a pale cool light
  morning: { ...D, fogNear: 300, fogFar: 2600, lit: [1.16, 1.15, 1.12], shade: [0.62, 0.63, 0.66], lift: [0.04, 0.045, 0.04], charTint: [1.0, 0.99, 0.97], sideTint: [0.92, 0.92, 0.95], hemiI: 1.25, sunI: 1.1, sunCol: "#f4f0e6", sky: "#c4c6c6", ground: "#6a6a5a", fog: "#ccd4da" },
  // the chamber (1945)
  room: { ...D, fogNear: 30, fogFar: 200, lit: [1.12, 1.08, 1.0], shade: [0.38, 0.37, 0.38], lift: [0.05, 0.05, 0.06], charTint: [1.02, 0.98, 0.94], sideTint: [0.92, 0.9, 0.9], hemiI: 0.74, sunI: 0, sunCol: "#ffffff", sky: "#e0d8c4", ground: "#6a5a48", fog: "#2a2420" },
};
const LK: WorldLook = LOOK.day;
const BG: Record<Light, string> = { summer: "#c8d8e4", grey: "#b8bec2", morning: "#ccd4da", room: "#2a2420" };
const SETOF = (l: Light) => (l === "room" ? "room" : "notch");

// ---------------- cast ----------------
type Who = { o: Outfit; seed: number; key: string };
const who = (o: Outfit, seed: number, key: string): Who => ({ o, seed, key });
const H = (o: Partial<Outfit>) => ({ noParting: true, hairTop: 0.15, browY: 15, browLevel: true, ...o });
export const OUT: Record<string, Who> = {
  // 1805: two surveyors in long coats and round broad hats (a brown coat; a dark olive coat, never the mascot's blue)
  surv1: who({ jacket: "#6a4a30", pants: "#c8b890", boots: "#2a1e18", hat: "broad", cap: "#2e2a26", band: "#4a3a2a", hatLevel: true, browUnderBrim: true, buttons: "#c8a050", skin: "#eec4a0", hair: "#5a3e28", shirt: "#e8e0cc", tie: "#e8e0cc" } as Outfit, 7001, "surv1"),
  surv2: who({ jacket: "#5a5440", pants: "#b8ac90", boots: "#2a1e18", hat: "broad", cap: "#3a3028", band: "#2a2420", hatLevel: true, browUnderBrim: true, buttons: "#c8a050", skin: "#f0caa4", hair: "#8a6a44", moustache: "#8a6a44", shirt: "#ece6d6", tie: "#ece6d6" } as Outfit, 7002, "surv2"),
  // 1916: Edward Geddes, the quarry superintendent: a flat grey cap, a dark coat (its sleeves the same dark brown: pale-blue
  // sleeves read as a cord tied round him, contact review 4), a white shirt, a brown moustache
  geddes: who({ jacket: "#3a3430", pants: "#4a4440", boots: "#2a1e18", hat: "cap", cap: "#6a6a6e", skin: "#eec4a0", hair: "#4a3424", moustache: "#5a3a24", buttons: "#c8a050", shirt: "#f2eee4", sleeve: "#4a403a", tie: "#2a2a30" } as Outfit, 7011, "geddes"),
  // 1945: two lawmakers in suits (a navy double-breasted suit; a brown suit, glasses)
  law1: who(H({ jacket: "#22304a", pants: "#22304a", boots: "#141418", hat: "hair", hair: "#8e8a86", browCol: "#6a6662", buttons: "#c8b080", skin: "#eec4a0", shirt: "#f4f4f0", tie: "#8a2a2a" }) as Outfit, 7021, "law1"),
  law2: who(H({ jacket: "#5a4434", pants: "#4a3a2e", boots: "#141418", hat: "hair", hair: "#4a3424", browCol: "#3a2a1e", buttons: "#c8b080", skin: "#f0caa4", shirt: "#f4f4f0", tie: "#2a4a6a", glasses: true }) as Outfit, 7022, "law2"),
  // Niels Nielsen (caretaker from 1965): a yellow hard hat, a red plaid work shirt, work trousers, a grey moustache
  niels: who({ jacket: "#b03a2a", pants: "#4a4a52", boots: "#3a2a1e", hat: "hardhat", cap: "#e8c030", skin: "#eec0a0", hair: "#8e8a86", moustache: "#8e8a86", buttons: "#b03a2a", plaid: "#5a1a14", shirt: "#b03a2a", sleeve: "#b03a2a", browLow: true, browUnderBrim: true } as Outfit, 7031, "niels"),
  // David Nielsen, his son: a white hard hat, a blue work shirt, brown hair, clean-shaven
  david: who({ jacket: "#8a6038", pants: "#3a3a44", boots: "#3a2a1e", hat: "hardhat", cap: "#f2f0ea", skin: "#f0c8a4", hair: "#5a3e28", buttons: "#5a3e22", shirt: "#8a6038", sleeve: "#8a6038", browLow: true, browUnderBrim: true } as Outfit, 7032, "david"),
  // David in 2003, at the lake: the same man in the same brown work jacket and white hard hat (one costume per character)
  david03: who({ jacket: "#8a6038", pants: "#3a3a44", boots: "#3a2a1e", hat: "hardhat", cap: "#f2f0ea", skin: "#f0c8a4", hair: "#5a3e28", buttons: "#5a3e22", shirt: "#8a6038", sleeve: "#8a6038", browLow: true, hatUp: 0.2, browY: 13, browUnderBrim: true } as Outfit, 7032, "david03"),
  // the volunteer crew: an orange cap and a grey T-shirt; a royal-blue cap and an olive shirt (contact review 3: his pale tan
  // cap was close to his skin and read as a bald head with a stripe)
  crew1: who({ jacket: "#8a8c90", pants: "#3a4a6a", boots: "#3a2a1e", hat: "cap", cap: "#d8702a", skin: "#f0caa4", hair: "#3a2a1e", buttons: "#8a8c90", shirt: "#8a8c90", sleeve: "#8a8c90" } as Outfit, 7041, "crew1"),
  crew2: who({ jacket: "#6a7040", pants: "#5a4e3e", boots: "#3a2a1e", hat: "cap", cap: "#2f5aa8", skin: "#e8bc96", hair: "#8a6a44", moustache: "#8a6a44", buttons: "#6a7040", shirt: "#6a7040", sleeve: "#6a7040" } as Outfit, 7042, "crew2"),
  // the state park trail crew, May 3, 2003: forest-green park shirts, tan trousers, orange hard hats
  // (contact review 2: a park cue) a ranger's tan campaign hat with a brown band over the forest-green park uniform
  trail1: who({ jacket: "#2e5a3a", pants: "#a8946a", boots: "#3a2a1e", hat: "broad", cap: "#c8a870", band: "#5a3a22", hatLevel: true, skin: "#f0caa4", hair: "#4a3424", buttons: "#c8a050", shirt: "#2e5a3a", sleeve: "#2e5a3a", browLow: true, browUnderBrim: true } as Outfit, 7051, "trail1"),
  // the second trail-crew member: a tan park shirt, a dark green cap, no moustache (contact review 1: the two read as twins)
  trail2: who({ jacket: "#2e5a3a", pants: "#4a4a3a", boots: "#3a2a1e", hat: "hardhat", cap: "#e0782a", skin: "#c8946a", hair: "#2a2018", buttons: "#c8a050", shirt: "#2e5a3a", sleeve: "#2e5a3a", browLow: true, browUnderBrim: true } as Outfit, 7053, "trail2"),
  // 2003: the state's people who chose not to rebuild (a grey suit and red tie; a camel jacket and glasses; a green cardigan)
  off1: who(H({ jacket: "#4a4c52", pants: "#4a4c52", boots: "#141418", hat: "hair", hair: "#b8b4ae", browCol: "#8a8680", buttons: "#2a2a2e", skin: "#eec4a0", shirt: "#f4f4f0", tie: "#a82a2a" }) as Outfit, 7081, "off1"),
  off2: who(H({ jacket: "#a8865a", pants: "#4a3a2e", boots: "#141418", hat: "hair", hair: "#3a2a1e", browCol: "#3a2a1e", buttons: "#6a5030", skin: "#d8a47e", shirt: "#e8e4d8", tie: "#2a3a5a", glasses: true }) as Outfit, 7082, "off2"),
  off3: who(H({ jacket: "#2e5a66", pants: "#3a3a40", boots: "#141418", hat: "hair", hair: "#8a5a34", browCol: "#5a3a20", buttons: "#1e3a44", skin: "#f2cca8", shirt: "#ece6d6", moustache: "#8a5a34" }) as Outfit, 7083, "off3"),
  // a hiker on the cliff top, the size cue for the face (a look nobody else wears: a purple jacket, a teal cap)
  hiker: who({ jacket: "#6a3a7a", pants: "#3a3a44", boots: "#3a2a1e", hat: "cap", cap: "#2a7a8a", skin: "#eec4a0", hair: "#3a2a1e", buttons: "#6a3a7a", shirt: "#6a3a7a", sleeve: "#6a3a7a" } as Outfit, 7091, "hiker"),
  // a boy in 2000 with the new quarter: a yellow jacket, bare-headed
  boy: who(H({ jacket: "#3a8a5a", pants: "#3a4a6a", boots: "#2a2a2a", hat: "hair", hair: "#7a5434", browCol: "#5a3a24", buttons: "#3a8a5a", skin: "#f2cca8", build: "kid", shirt: "#3a8a5a", sleeve: "#3a8a5a" }) as Outfit, 7061, "boy"),
  // a visitor at Profile Plaza today (the end card's figure): a straw hat, an orange shirt, khaki trousers
  visitor: who({ jacket: "#e07a30", pants: "#b8a47a", boots: "#4a3a2a", hat: "broad", cap: "#e0c890", band: "#8a5a2a", hatLevel: true, browUnderBrim: true, skin: "#eec4a0", hair: "#3a2a1e", buttons: "#e07a30", shirt: "#e07a30", sleeve: "#e07a30" } as Outfit, 7071, "visitor"),
  man: who({ jacket: "#5a5a5a", pants: "#5a5a5a", boots: "#2a1e18", hat: "hair", hair: "#3a2a20" } as Outfit, 999, "man"),
};
for (const w of Object.values(OUT)) { w.o.noDrop = true; w.o.noseOut = true; if (w.o.hat === "cap" || w.o.hat === "visor") { w.o.browLow = true; w.o.browUnderBrim = true; } }

const SUc = 0.00216;
/** the bosun's chair: how far the harness knot sits above the feet point of someone hanging in it (metres) */
export const slingKnot = (k: string) => { const w = OUT[k] ?? OUT.man; return slingKnotUp(w.o, w.seed) * SUc; };
export const SLING_DROP = 0.35;
const tier = (d: number): [number, number, number] => d < 3.2 ? [1800, 3000, 3.0] : d < 6.5 ? [1080, 1800, 1.8] : d < 16 ? [480, 800, 0.8] : [240, 400, 0.4];

class CardPool {
  list: THREE.Mesh[] = [];
  constructor(root: THREE.Object3D, tex: THREE.Texture, n: number, w: number, h: number, layer: number) {
    const mat = new THREE.MeshLambertMaterial({ map: tex, transparent: false, alphaTest: 0.4, side: THREE.DoubleSide });
    for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.visible = false; m.layers.set(layer); m.renderOrder = 2; root.add(m); this.list.push(m); }
  }
  hide() { for (const m of this.list) m.visible = false; }
  put(k: number, p: V3, cam: THREE.Camera, spin: number, s: number) { const m = this.list[k]; if (!m) return; m.visible = true; m.position.set(...p); m.quaternion.copy(cam.quaternion); m.rotateZ(spin); m.scale.setScalar(s); }
}
/** papers and the coin at their real size (the emblem a letter sheet, the quarter 24.26 mm) */
export const CARD_SIZE: Record<CardKind, [number, number]> = { emblem: [0.216, 0.277], coin: [0.0243, 0.0243] };

export class OmWorld {
  root = new THREE.Group();
  private pool = new Pool();
  private actors: Actor[] = []; private fxs: Fx[] = [];
  private hemi: THREE.HemisphereLight; private sun: THREE.DirectionalLight;
  private fog = new THREE.Fog("#2a2024", 80, 600); private bg = new THREE.Color();
  private notch: NotchSet; private room: RoomSet;
  private cards: Record<CardKind, CardPool>;
  private grips: THREE.Mesh[] = []; private openHands: THREE.Group[] = [];
  private cable: RopeLine; private coin!: THREE.Mesh; private palm!: THREE.Group; private plank!: THREE.Mesh; private ropes!: RopeLine[]; private ring!: THREE.Mesh; private hoist: THREE.Group; private flags!: THREE.Group; private rug!: THREE.Mesh; private tools: Record<string, THREE.Group> = {};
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
    this.notch = buildNotch(); this.room = buildRoom();
    R.add(this.notch.group, this.room.group);
    { const gm2 = new THREE.MeshBasicMaterial({ color: "#120c16", side: THREE.DoubleSide }), sk = new THREE.MeshBasicMaterial({ color: "#e8b894", side: THREE.DoubleSide });
      for (let i = 0; i < 6; i++) { const m = new THREE.Mesh(new THREE.CircleGeometry(1, 20), gm2), f2 = new THREE.Mesh(new THREE.CircleGeometry(0.74, 20), sk); f2.position.z = 0.02; f2.renderOrder = 4; m.add(f2);
        m.visible = false; m.layers.set(NOINK); f2.layers.set(NOINK); m.renderOrder = 3; R.add(m); this.grips.push(m); }
      // an open hand raised in a vote (units of gripR; the wrist at the origin): a round palm, four fingers and a thumb, an ink
      // outline round a skin fill, so a raised arm ends in a hand and not in a ball
      const rr = (x: number, y: number, w: number, h: number, r: number) => { const sh = new THREE.Shape(), x0 = x - w / 2, y0 = y;
        sh.moveTo(x0 + r, y0); sh.lineTo(x0 + w - r, y0); sh.quadraticCurveTo(x0 + w, y0, x0 + w, y0 + r); sh.lineTo(x0 + w, y0 + h - r);
        sh.quadraticCurveTo(x0 + w, y0 + h, x0 + w - r, y0 + h); sh.lineTo(x0 + r, y0 + h); sh.quadraticCurveTo(x0, y0 + h, x0, y0 + h - r);
        sh.lineTo(x0, y0 + r); sh.quadraticCurveTo(x0, y0, x0 + r, y0); return new THREE.ShapeGeometry(sh, 6); };
      const parts = (k: number) => { const fw = 0.36 + k * 2, g: THREE.BufferGeometry[] = [new THREE.CircleGeometry(0.95 + k, 24)];
        [[-0.6, 1.55, 0.1], [-0.2, 1.8, 0.03], [0.2, 1.75, -0.03], [0.58, 1.45, -0.1]].forEach(([x, h, tl]) => { const q = rr(x, 0.2 - k, fw, h + 2 * k, fw / 2); q.rotateZ(tl); g.push(q); });
        const th = rr(0, -k, fw * 1.05, 1.15 + 2 * k, fw / 2); th.translate(0, 0, 0); th.rotateZ(1.05); th.translate(-0.62, -0.25, 0); g.push(th); return g; };
      for (let i = 0; i < 2; i++) { const g = new THREE.Group();
        for (const q of parts(0.17)) { const m = new THREE.Mesh(q, gm2); m.renderOrder = 3; m.layers.set(NOINK); g.add(m); }
        for (const q of parts(0)) { const m = new THREE.Mesh(q, sk); m.position.z = 0.02; m.renderOrder = 4; m.layers.set(NOINK); g.add(m); }
        g.visible = false; R.add(g); this.openHands.push(g); } }
    const tx: Record<CardKind, () => THREE.Texture> = { emblem: emblemTex, coin: coinTex };
    this.cards = Object.fromEntries((Object.keys(tx) as CardKind[]).map((k) => [k, new CardPool(R, tx[k](), 2, CARD_SIZE[k][0], CARD_SIZE[k][1], NOINK)])) as Record<CardKind, CardPool>;
    // the caretaker's steel cable (a smooth line through the story's points, ending in the harness knot) and the grip hoist
    // it is fed from: a small steel winch bolted to the cliff top, its handle up
    this.cable = new RopeLine(R, M("omCableL", "#4a4c50"), 64, 0.012);
    { const g = new THREE.Group(), st = M("omHoist", "#d8a020"), dk = M("omHoistD", "#2a2a2c");
      g.add(new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.26, 0.22).translate(0, 0.16, 0), st)); g.add(new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.04, 0.34).translate(0, 0.02, 0), dk));
      g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.75, 6).rotateZ(-0.5).translate(0.32, 0.55, 0), dk));
      g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.3, 16).rotateX(Math.PI / 2).translate(-0.2, 0.42, 0), M("omHoistC", "#6a6c70")));
      for (const sz of [-1, 1]) g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.03, 16).rotateX(Math.PI / 2).translate(-0.2, 0.42, sz * 0.16), st));
      g.visible = false; g.traverse((o) => o.layers.set(NOINK)); R.add(g); this.hoist = g; }
    // the quarter as a real coin (a thin disc, the reverse on top, a reeded silver edge) for the inserts where it lies on something
    { const top = new THREE.MeshLambertMaterial({ map: coinTex() }), edge = M("omCoinEdge", "#a8aaae");
      this.coin = new THREE.Mesh(new THREE.CylinderGeometry(0.01213, 0.01213, 0.00175, 48), [edge, top, edge]); this.coin.visible = false; this.coin.castShadow = true; this.coin.layers.set(NOINK); R.add(this.coin); }
    // an open right hand, palm up (its palm's top at the origin, fingers along +z, thumb toward -x, forearm and a green shirt
    // cuff back along -z), drawn like the Short's people (contact review 4: a smooth outline-less hand read as a foam glove):
    // an ink outline round every part (a dark shell a little bigger than it, its back faces only), a palm with rounded corners,
    // four fingers of two joints each, bent up a little, of different lengths with gaps between them, and a thumb of two joints
    // coming off the heel of the hand, turned out to the side
    { const g = new THREE.Group(), skin = M("omHandSkin", "#eec4a0"), cuff = M("omHandCuff", "#3a8a5a"), ink = new THREE.MeshBasicMaterial({ color: "#1a1218", side: THREE.BackSide });
      const weld = (geo: THREE.BufferGeometry) => { geo.deleteAttribute("uv"); geo.deleteAttribute("normal"); return mergeVertices(geo, 1e-5); };
      const part = (geo0: THREE.BufferGeometry, m: THREE.Material, t = 0.0013) => { const geo = weld(geo0); geo.computeVertexNormals(); g.add(new THREE.Mesh(geo, m));
        const h = geo.clone(), p = h.attributes.position as THREE.BufferAttribute, n = h.attributes.normal as THREE.BufferAttribute;
        for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) + n.getX(i) * t, p.getY(i) + n.getY(i) * t, p.getZ(i) + n.getZ(i) * t);
        const hm = new THREE.Mesh(h, ink); hm.castShadow = false; g.add(hm); };
      /** a tapering segment from a to b (radius ra at a, rb at b), rounded ends */
      const seg = (a: THREE.Vector3, b: THREE.Vector3, ra: number, rb: number) => { const d = b.clone().sub(a), L = d.length();
        const pts = [new THREE.Vector2(0, -ra)]; for (let k = 1; k <= 5; k++) { const t = (k / 5) * (Math.PI / 2); pts.push(new THREE.Vector2(ra * Math.sin(t), -ra * Math.cos(t))); }
        for (let k = 0; k <= 5; k++) { const t = (k / 5) * (Math.PI / 2); pts.push(new THREE.Vector2(rb * Math.cos(t), L + rb * Math.sin(t))); }
        const geo = new THREE.LatheGeometry(pts, 14); geo.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())); geo.translate(a.x, a.y, a.z); return geo; };
      // the palm: a rounded slab a little wider at the knuckles, its top at y 0.0034 (the coin lies on it)
      { const geo = new RoundedBoxGeometry(0.076, 0.022, 0.088, 4, 0.0095); const p = geo.attributes.position as THREE.BufferAttribute;
        for (let i = 0; i < p.count; i++) { const z = p.getZ(i); p.setX(i, p.getX(i) * (0.9 + 0.1 * (z + 0.044) / 0.088)); }
        geo.translate(0, -0.0076, 0.0); part(geo, skin); }
      // the heel of the thumb (a soft pad on the palm's thumb side)
      { const geo = new THREE.SphereGeometry(1, 18, 12); geo.scale(0.019, 0.011, 0.03); geo.translate(-0.022, -0.003, -0.018); part(geo, skin, 0.0011); }
      // the fingers: index (thumb side, -x) to little finger; knuckle on the palm's front edge, two segments, bent up a little
      ([[-0.0275, 0.0082, 0.05, 0.1], [-0.0092, 0.0086, 0.056, 0.03], [0.0092, 0.0083, 0.052, -0.04], [0.0272, 0.0072, 0.041, -0.12]] as const).forEach(([x, r, len, splay]) => {
        const k0 = new THREE.Vector3(x, -0.0062, 0.038), dir1 = new THREE.Vector3(Math.sin(splay) * 0.98, 0.16, Math.cos(splay)).normalize(), k1 = k0.clone().addScaledVector(dir1, len * 0.56);
        const dir2 = new THREE.Vector3(Math.sin(splay) * 0.98, 0.42, Math.cos(splay)).normalize(), k2 = k1.clone().addScaledVector(dir2, len * 0.44);
        part(seg(k0, k1, r, r * 0.93), skin); part(seg(k1, k2, r * 0.93, r * 0.82), skin); });
      // the thumb: off the heel, out to the side and forward, its tip bent up
      { const t0 = new THREE.Vector3(-0.034, -0.006, -0.022), t1 = t0.clone().add(new THREE.Vector3(-0.022, 0.006, 0.024)), t2 = t1.clone().add(new THREE.Vector3(-0.008, 0.012, 0.024));
        part(seg(t0, t1, 0.0112, 0.0102), skin); part(seg(t1, t2, 0.0102, 0.009), skin); }
      // the wrist and forearm, and his green shirt cuff
      { const geo = new THREE.CylinderGeometry(0.026, 0.03, 0.3, 22).rotateX(Math.PI / 2).scale(1.18, 0.72, 1).translate(0, -0.012, -0.19); part(geo, skin); }
      { const geo = new THREE.CylinderGeometry(0.041, 0.045, 0.3, 22).rotateX(Math.PI / 2).scale(1.18, 0.82, 1).translate(0, -0.012, -0.235); part(geo, cuff); }
      g.traverse((o) => { o.layers.set(NOINK); if ((o as THREE.Mesh).material !== ink) o.castShadow = o.receiveShadow = true; }); g.visible = false; R.add(g); this.palm = g; }
    // the bosun's chair: a plank seat, two ropes from its ends up to a steel ring well above the head, the cable on the ring
    { this.plank = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.04, 0.2), M("omPlank", "#9a7046")); this.plank.visible = false; this.plank.layers.set(NOINK); R.add(this.plank);
      this.ropes = [new RopeLine(R, M("omChairRope", "#c8b080"), 16, 0.011), new RopeLine(R, M("omChairRope", "#c8b080"), 16, 0.011)];
      this.ring = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.012, 8, 16), M("omRing", "#8a8c90")); this.ring.visible = false; this.ring.layers.set(NOINK); R.add(this.ring); }
    // the chamber's flags (1945): the Stars and Stripes and the state's blue flag on poles either side of the clerk's desk
    { const flagTex = (us: boolean) => { const c = document.createElement("canvas"); c.width = 380; c.height = 240; const g = c.getContext("2d")!;
        if (us) { for (let k = 0; k < 13; k++) { g.fillStyle = k % 2 ? "#f4f0e6" : "#b8282e"; g.fillRect(0, (k * 240) / 13, 380, 240 / 13 + 1); } g.fillStyle = "#2a3a6a"; g.fillRect(0, 0, 160, 130);
          g.fillStyle = "#f4f0e6"; for (let r = 0; r < 5; r++) for (let q = 0; q < 6; q++) { g.beginPath(); g.arc(14 + q * 26 + (r % 2) * 13, 14 + r * 25, 4, 0, 6.283); g.fill(); } }
        else { g.fillStyle = "#2a3a7a"; g.fillRect(0, 0, 380, 240); g.strokeStyle = "#e8c040"; g.lineWidth = 10; g.beginPath(); g.arc(190, 120, 70, 0, 6.283); g.stroke(); g.fillStyle = "#e8c040"; g.beginPath(); g.arc(190, 120, 40, 0, 6.283); g.fill(); }
        const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
      const fg = new THREE.Group(), pole = M("omPole", "#5a3a22"), gold = M("omFinial", "#d8aa48");
      [[-1.3, true], [1.3, false]].forEach(([dx, us]) => { const x = SET.room[0] + (dx as number), z = 3.55;
        fg.add(new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 2.6, 8).translate(x, 1.3, z), pole)); fg.add(new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8).translate(x, 2.64, z), gold));
        fg.add(new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 0.08, 14).translate(x, 0.04, z), pole));
        const geo = new THREE.PlaneGeometry(0.95, 0.6, 12, 2), pp = geo.attributes.position as THREE.BufferAttribute; for (let i = 0; i < pp.count; i++) { const u = pp.getX(i) + 0.475; pp.setZ(i, 0.06 * Math.sin(u * 7)); pp.setY(i, pp.getY(i) - 0.35 * u * u); }
        geo.computeVertexNormals(); const fl = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ map: flagTex(us as boolean), side: THREE.DoubleSide })); fl.rotation.y = Math.PI; fl.position.set(x - (dx as number > 0 ? 0.5 : -0.5) * -1, 2.2, z - 0.02); fl.scale.x = dx as number > 0 ? -1 : 1; fg.add(fl); });
      fg.traverse((o) => o.layers.set(NOINK)); this.room.dress.leg.add(fg); this.flags = fg;
      // a deep red velvet drape hung across the chamber's back wall, floor to near the ceiling, in soft vertical folds (contact
      // review 2: the bare plank wainscot behind the lawmakers read as a brick wall)
      { const geo = new THREE.PlaneGeometry(4.5, 3.3, 90, 1), pp = geo.attributes.position as THREE.BufferAttribute;
        for (let i = 0; i < pp.count; i++) { const x = pp.getX(i); pp.setZ(i, 0.07 * Math.sin(x * 9.5) + 0.025 * Math.sin(x * 23 + 1)); }
        geo.computeVertexNormals(); const dr = new THREE.Mesh(geo, lam("omDrape", () => ({ color: "#7a1e26", side: THREE.DoubleSide })));
        dr.position.set(SET.room[0], 1.65, 3.86); dr.rotation.y = Math.PI; dr.layers.set(NOINK); dr.receiveShadow = true; this.room.dress.leg.add(dr);
        const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 4.6, 8).rotateZ(Math.PI / 2), M("omDrapeRod", "#c8a050")); rod.position.set(SET.room[0], 3.32, 3.8); rod.layers.set(NOINK); this.room.dress.leg.add(rod); }
      // the state's seal hung on the drape above the lawmakers' heads, and a panelled front on the clerk's desk (contact review 3:
      // the plank desk read as a brick wall and nothing said "state house"): a gilt-rimmed round seal, a navy ring of stars round
      // a cream field with the sun rising over the water and a ship on its stocks (no lettering); the desk's front in framed
      // mahogany panels with a gilt rail
      { const c = document.createElement("canvas"); c.width = c.height = 512; const g = c.getContext("2d")!, C = 256;
        const ring = (r: number, col: string) => { g.fillStyle = col; g.beginPath(); g.arc(C, C, r, 0, 6.283); g.fill(); };
        ring(256, "#b8862c"); ring(242, "#e8c060"); ring(226, "#1e2c5a"); ring(160, "#e8c060"); ring(150, "#f2ead4");
        g.fillStyle = "#f2d070"; for (let k = 0; k < 20; k++) { const a = (k / 20) * 6.283, x = C + Math.cos(a) * 193, y = C + Math.sin(a) * 193; g.beginPath(); for (let j = 0; j < 10; j++) { const rr = j % 2 ? 6 : 15, aa = a + (j * Math.PI) / 5; g.lineTo(x + Math.cos(aa) * rr, y + Math.sin(aa) * rr); } g.closePath(); g.fill(); }
        g.save(); g.beginPath(); g.arc(C, C, 150, 0, 6.283); g.clip();
        g.fillStyle = "#f0c048"; g.beginPath(); g.arc(C, C + 30, 70, Math.PI, 0); g.fill(); g.strokeStyle = "#e0a830"; g.lineWidth = 7; for (let k = 0; k < 9; k++) { const a = Math.PI + ((k + 0.5) / 9) * Math.PI; g.beginPath(); g.moveTo(C + Math.cos(a) * 82, C + 30 + Math.sin(a) * 82); g.lineTo(C + Math.cos(a) * 118, C + 30 + Math.sin(a) * 118); g.stroke(); }
        g.fillStyle = "#3a6a9a"; g.fillRect(0, C + 30, 512, 140); g.fillStyle = "#6a4a2a"; g.fillRect(0, C + 78, 512, 100);
        g.fillStyle = "#5a3a20"; g.beginPath(); g.moveTo(C - 95, C + 10); g.lineTo(C + 95, C + 10); g.lineTo(C + 70, C + 52); g.lineTo(C - 80, C + 52); g.closePath(); g.fill();
        g.fillStyle = "#3a2a1a"; g.fillRect(C - 4, C - 105, 8, 118); g.fillRect(C - 54, C - 80, 6, 92); g.fillRect(C + 46, C - 80, 6, 92);
        g.fillStyle = "#f2ead4"; g.strokeStyle = "#8a7a5a"; g.lineWidth = 2; for (const [x, y, w2, h2] of [[C + 6, C - 98, 38, 34], [C + 6, C - 58, 46, 36], [C - 46, C - 72, 30, 26], [C + 54, C - 72, 26, 26]]) { g.fillRect(x, y, w2, h2); g.strokeRect(x, y, w2, h2); }
        g.fillStyle = "#4a6a3a"; g.fillRect(C - 150, C + 52, 300, 26); g.restore();
        g.strokeStyle = "#7a5a1c"; g.lineWidth = 5; for (const r of [242, 226, 160]) { g.beginPath(); g.arc(C, C, r, 0, 6.283); g.stroke(); }
        const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.center.set(0.5, 0.5); t.rotation = Math.PI / 2;
        const seal = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.04, 48).rotateX(Math.PI / 2), [M("omSealRim", "#b8862c"), new THREE.MeshLambertMaterial({ map: t }), M("omSealRim", "#b8862c")]);
        seal.rotation.y = Math.PI; seal.position.set(SET.room[0] + 0.15, 2.66, 3.76); seal.layers.set(NOINK); this.room.dress.leg.add(seal);
        const pan = M("omDeskPanel", "#3e1a12"), frame = M("omDeskFrame", "#4e2618"), gilt = M("omDeskGilt", "#c89a40"), zf = 2.7 - 0.35 - 0.045, x0 = SET.room[0] - 1.1, x1 = SET.room[0] + 1.1;
        const bx = (a: number, b: number, y0: number, y1: number, dz: number, m: THREE.Material) => { const mm = new THREE.Mesh(new THREE.BoxGeometry(b - a, y1 - y0, dz), m); mm.position.set((a + b) / 2, (y0 + y1) / 2, zf - dz / 2 + 0.04); mm.layers.set(NOINK); this.room.dress.leg.add(mm); };
        bx(x0 - 0.02, x1 + 0.02, 0, 0.86, 0.05, frame); bx(x0 - 0.04, x1 + 0.04, 0.76, 0.81, 0.08, gilt); bx(x0 - 0.03, x1 + 0.03, 0, 0.09, 0.07, frame);
        for (let k = 0; k < 4; k++) { const a = x0 + 0.1 + k * 0.52, b = a + 0.42; bx(a, b, 0.17, 0.68, 0.08, pan); bx(a + 0.05, b - 0.05, 0.22, 0.63, 0.1, frame); } }
      // a red chamber carpet with a gold border in front of the clerk's desk (rebuild a only, St3.rug: the bare plank floor filled
      // the bottom fifth under the three officials)
      { const c = document.createElement("canvas"); c.width = 512; c.height = 512; const g = c.getContext("2d")!;
        g.fillStyle = "#c89a40"; g.fillRect(0, 0, 512, 512); g.fillStyle = "#6e1820"; g.fillRect(22, 22, 468, 468); g.strokeStyle = "#d8b050"; g.lineWidth = 6; g.strokeRect(44, 44, 424, 424);
        g.fillStyle = "#7e2028"; for (let y = 70; y < 450; y += 64) for (let x = 70 + ((y / 64) % 2) * 32; x < 450; x += 64) { g.beginPath(); g.moveTo(x, y - 14); g.lineTo(x + 14, y); g.lineTo(x, y + 14); g.lineTo(x - 14, y); g.closePath(); g.fill(); }
        g.fillStyle = "#a8783a"; for (let y = 70; y < 450; y += 64) for (let x = 70 + ((y / 64) % 2) * 32; x < 450; x += 64) { g.beginPath(); g.arc(x, y, 3, 0, 6.283); g.fill(); }
        const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
        const rug = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 3.0).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ map: t }));
        rug.position.set(SET.room[0], SET.room[1] + 0.006, SET.room[2] + 0.75); rug.receiveShadow = true; rug.layers.set(NOINK); rug.visible = false; this.room.dress.leg.add(rug); this.rug = rug; }
    }
    // tools, each with its origin at the grip and running along +y: the surveyor's compass on its staff (origin at the staff's
    // foot), a trowel, a sprayer's wand and tank hose, a broom, a sledge
    const tool = (name: string, parts: THREE.Mesh[]) => { const g = new THREE.Group(); parts.forEach((p) => g.add(p)); g.visible = false; g.traverse((o) => o.layers.set(NOINK)); R.add(g); this.tools[name] = g; };
    const wood = M("omWood", "#8a5a32"), brass = M("omBrass", "#d8aa48"), steel = M("omSteelT", "#a8acb4"), dark = M("omToolD", "#2a2a2c");
    tool("compass", [new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 1.3, 8).translate(0, 0.65, 0), wood), new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.06, 0.2).translate(0, 1.33, 0), wood),
      new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.03, 18).translate(0, 1.38, 0), brass), new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.12, 0.03).translate(-0.09, 1.42, 0), brass), new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.12, 0.03).translate(0.09, 1.42, 0), brass)]);
    tool("trowel", [new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.12, 8).translate(0, 0.0, 0), wood), new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.2, 0.01).translate(0, 0.16, 0), steel)]);
    tool("wand", [new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.62, 6).translate(0, 0.25, 0), dark), new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.012, 0.07, 8).translate(0, 0.58, 0), brass)]);
    // the push broom (crew): origin at the lower hand, the handle along +y, its head 0.9 m down the handle: a dark wooden block
    // across the handle's foot (along local x; Tool.up turns its broad side to the camera), a metal brace, and a thick row of
    // dark bristles under it (contact review 3: a yellow block in the handle's plane read as a shovel or a sign)
    { const bris = M("omBristle2", "#2e2620"), blockM = M("omBroomB", "#6a4426");
      const tufts: THREE.Mesh[] = []; for (let i = 0; i < 9; i++) tufts.push(new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.1, 0.07).translate(-0.2 + i * 0.05, -0.85, 0), bris));
      tool("broom", [new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1.3, 8).translate(0, -0.13, 0), wood), new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.07, 0.09).translate(0, -0.775, 0), blockM),
        new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.03, 0.08).translate(0, -0.81, 0), bris), ...tufts,
        new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.3, 6).rotateZ(0.9).translate(0.09, -0.68, 0.03), steel), new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.3, 6).rotateZ(-0.9).translate(-0.09, -0.68, 0.03), steel)]); }
    // a hand scrub brush (crew): origin at the hand on its back, a curved wooden back over a block of dark bristles
    { const bris = M("omBristle2", "#2e2620"), blockM = M("omBroomB", "#6a4426");
      tool("scrub", [new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.05, 0.1).translate(0, -0.03, 0), blockM), new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.16, 10).rotateZ(Math.PI / 2).translate(0, 0.0, 0), blockM),
        new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.06, 0.085).translate(0, -0.085, 0), bris)]); }
    tool("sledge", [new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.022, 0.8, 8).translate(0, 0.2, 0), wood), new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.09, 0.09).translate(0, 0.62, 0), dark)]);
    tool("wrench", [new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.9, 8).translate(0, 0.25, 0), steel), new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.06, 0.05).translate(0, 0.72, 0), steel), new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.14, 0.05).translate(-0.08, 0.8, 0), steel), new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.14, 0.05).translate(0.08, 0.8, 0), steel)]);
    // the big wrench handed over (david): origin at the grip end, along +y: a red rubber grip, a thick steel shaft and a wide
    // open-ended jaw, larger and darker than the work wrench so it reads at phone size between the two men
    { const st2 = M("omWr2", "#6e7278"), grip = M("omWr2G", "#b8322a");
      tool("wrench2", [new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.22, 10).translate(0, 0.09, 0), grip), new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.42, 10).translate(0, 0.4, 0), st2),
        new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.075, 0.06).translate(0, 0.63, 0), st2), new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.15, 0.06).translate(-0.08, 0.73, 0), st2), new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.15, 0.06).translate(0.08, 0.73, 0), st2)]); }
    { const dk = M("omDrill3", "#3b3e44");   // a dark steel stake: round rod, a ring eye at the top, a short point
      tool("drill", [new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.66, 10).translate(0, -0.2, 0), dk), new THREE.Mesh(new THREE.ConeGeometry(0.024, 0.07, 10).rotateX(Math.PI).translate(0, -0.565, 0), dk), new THREE.Mesh(new THREE.TorusGeometry(0.04, 0.014, 8, 16).translate(0, 0.165, 0), dk)]); }
    // the caulking gun (epoxy a): origin at the hand on its pistol grip, the barrel along +y toward the nozzle, the grip hanging
    // toward local -z (Tool.up sets which way that is): a white cartridge with a blue label in a steel cradle, a pale pointed
    // nozzle, a black pistol grip with its trigger, and the plunger rod out the back with its thumb ring (contact review 3: a
    // thin orange stick with a white wire did not read as a caulking gun)
    { const k = 1.6, B = 0.05 * k, red = M("omCaulkF", "#c23a26"), cart = M("omCaulkC", "#efebe2"), lab = M("omCaulkL", "#2f5aa0"), noz = M("omCaulkN", "#e2d6b4");
      const cy = (r0: number, r1: number, y0: number, y1: number, m: THREE.Material, z = B) => new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, y1 - y0, 14).translate(0, (y0 + y1) / 2, z), m);
      const bx = (w: number, y0: number, y1: number, z0: number, z1: number, m: THREE.Material, x = 0) => new THREE.Mesh(new THREE.BoxGeometry(w, y1 - y0, z1 - z0).translate(x, (y0 + y1) / 2, (z0 + z1) / 2), m);
      const L = 0.24 * k, r = 0.03 * k;
      tool("caulk", [cy(r, r, 0, L * 0.18, cart), cy(r * 1.02, r * 1.02, L * 0.18, L * 0.78, lab), cy(r, r, L * 0.78, L, cart), cy(r * 0.5, r * 0.5, L, L + 0.012 * k, cart),
        cy(0.014 * k, 0.003 * k, L + 0.012 * k, L + 0.11 * k, noz),
        bx(0.012 * k, -0.01 * k, L + 0.004 * k, B - r - 0.012 * k, B - r + 0.002 * k, red), bx(0.008 * k, -0.01 * k, L + 0.004 * k, B - 0.004 * k, B + 0.004 * k, red, r + 0.002 * k), bx(0.008 * k, -0.01 * k, L + 0.004 * k, B - 0.004 * k, B + 0.004 * k, red, -r - 0.002 * k),
        cy(r * 1.18, r * 1.18, L - 0.004 * k, L + 0.01 * k, red), cy(r * 1.18, r * 1.18, -0.022 * k, -0.006 * k, red),
        bx(0.026 * k, -0.035 * k, 0.0, -0.075 * k, B - r, red), bx(0.014 * k, 0.012 * k, 0.03 * k, -0.06 * k, B - r - 0.005 * k, red),
        cy(0.0055 * k, 0.0055 * k, -0.17 * k, -0.02 * k, M("omCaulkR", "#a8acb4")), bx(0.04 * k, -0.18 * k, -0.165 * k, B - 0.02 * k, B + 0.02 * k, red)]); }
    // the sprayer's jet (epoxy b): a thin water jet of unit length along +y (Tool.len stretches it), and its splash where it hits
    // the moss: a little foam and short droplet streaks thrown up and out from that point (contact review 3: a translucent white
    // cone read as a torch beam)
    { const jm = new THREE.MeshBasicMaterial({ color: "#eef4f8", transparent: true, opacity: 0.85, depthWrite: false });
      tool("jet", [Object.assign(new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.006, 1, 10, 1, true).translate(0, 0.5, 0), jm), { renderOrder: 5 })]);
      // a foam rim of overlapping flat blobs of different sizes round the impact, a low mound in it, and a few short teardrop
      // streaks leaving it low and fast: no sticks, no ball tips (contact review 4: it read as a dandelion clock)
      const sp: THREE.Mesh[] = [], rnd = (i: number) => { const x = Math.sin(i * 91.7 + 3.1) * 43758.5; return x - Math.floor(x); };
      const blob = (r: number, sx: number, sy: number, sz: number, x: number, y: number, z: number, ry = 0) => { const m = Object.assign(new THREE.Mesh(new THREE.SphereGeometry(r, 12, 8).scale(sx, sy, sz), jm), { renderOrder: 5 }); m.position.set(x, y, z); m.rotation.y = ry; sp.push(m); };
      blob(0.05, 1.3, 0.8, 1.2, 0, 0.012, 0);
      for (let i = 0; i < 11; i++) { const a = (i / 11) * Math.PI * 2 + 0.4 * rnd(i), d = 0.055 + 0.05 * rnd(i + 20), r = 0.016 + 0.022 * rnd(i + 40);
        blob(r, 1.2 + 0.5 * rnd(i + 60), 0.42, 0.9, Math.cos(a) * d, 0.006 + 0.004 * rnd(i + 80), Math.sin(a) * d * 0.9, rnd(i) * 3); }
      for (let i = 0; i < 7; i++) { const a = (i / 7) * Math.PI * 2 + 0.7 + 0.3 * rnd(i + 5), el = 0.5 + 0.5 * rnd(i + 9), l = 0.05 + 0.05 * rnd(i + 13), d0 = 0.07 + 0.03 * rnd(i + 17);
        const d = V(Math.cos(a) * Math.cos(el), Math.sin(el), Math.sin(a) * Math.cos(el)), w = 0.009 + 0.006 * rnd(i + 25);
        const dr = new THREE.Mesh(new THREE.SphereGeometry(w, 8, 6).scale(1, 2.2 + 1.2 * rnd(i + 30), 1), jm); dr.quaternion.setFromUnitVectors(V(0, 1, 0), d);
        dr.position.copy(d.clone().multiplyScalar(d0 + l * 0.5)); dr.renderOrder = 5; sp.push(dr); }
      for (const m of sp) { m.position.multiplyScalar(1.9); m.position.y += 0.05; m.scale.multiplyScalar(1.9); }
      tool("splash", sp); }
    tool("mist", [Object.assign(new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.8, 20, 1, true).rotateX(Math.PI).translate(0, 0.4, 0), new THREE.MeshBasicMaterial({ color: "#e8eef2", transparent: true, opacity: 0.22, depthWrite: false, side: THREE.DoubleSide })), { renderOrder: 5 })]);
    tool("tank", [new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.36, 14).translate(0, 0.18, 0), M("omTank", "#d84a2a")), new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.12, 8).translate(0, 0.42, 0), dark)]);
  }

  private actor(i: number) { while (this.actors.length <= i) this.actors.push(new Actor(this.root)); return this.actors[i]; }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }

  /** pose the world for shot `id` (spec st) at frame f */
  update(_id: number, st: St3, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const light: Light = st.light, L = LP[light], set = SETOF(light);
    const c = st.cam;
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll);
    cam.fov = c.fov; cam.near = st.near ?? (set !== "notch" || st.closeup ? 0.02 : 0.1); cam.far = 9000; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const focus = V(...(st.focus ?? c.look)), dist = cam.position.distanceTo(focus);
    cam.layers.enable(NOINK);
    // ---- lights ----
    const sunDir = this.v.set(...(st.sun ?? SUN)).normalize().clone();
    this.hemi.color.set(L.sky); this.hemi.groundColor.set(L.ground); this.hemi.intensity = L.hemiI;
    this.sun.color.set(L.sunCol); this.sun.intensity = L.sunI; this.sun.castShadow = true;
    const Rr = THREE.MathUtils.clamp(dist * 2.2 + 8, 10, st.shadowR ?? 360);
    this.sun.position.copy(focus).addScaledVector(sunDir, 600); this.sun.target.position.copy(focus);
    const sc = this.sun.shadow.camera;
    sc.left = -Rr; sc.right = Rr; sc.top = Rr; sc.bottom = -Rr; sc.near = 1; sc.far = 1400; sc.updateProjectionMatrix();
    this.sun.shadow.bias = L.bias; this.sun.shadow.normalBias = L.normalBias * (Rr / 12);
    TONE.uLitCol.value.set(...L.lit); TONE.uShadeCol.value.set(...L.shade); TONE.uShadeLift.value.set(...L.lift);
    TONE.uLambert.value = L.lambert; TONE.uSideK.value = L.sideK; TONE.uTerm.value = L.term; TONE.uBounce.value.set(...LK.bounce); TONE.uSat.value = LK.sat;
    CHAR.uCharTint.value.set(...L.charTint); CHAR.uCharShade.value = L.charShade; CHAR.uGrad.value = L.charGrad;
    CHAR.uBodyGrad.value = L.bodyGrad; CHAR.uSideTint.value.set(...L.sideTint); CHAR.uLamp.value.x = set === "room" ? 1 : 0;
    untone(L.fog, this.fog.color); this.fog.near = st.fogNear ?? L.fogNear; this.fog.far = st.fogFar ?? L.fogFar; scene.fog = this.fog; scene.background = this.bg.set(BG[light]);

    // ---------------- the sets ----------------
    this.notch.group.visible = set === "notch"; this.room.group.visible = set === "room";
    if (set === "notch") { const N = this.notch;
      N.skies.summer.visible = light !== "grey"; N.skies.grey.visible = light === "grey";
      const gone = st.face === "gone"; N.ledges.visible = !gone; N.rodsOn.visible = !gone; N.rodsGone.visible = gone; N.scar.visible = gone;
      // the rods' hardware (anchors, rods, turnbuckles; "later": the cables) can be left out of a shot where a person works on
      // the forehead (contact review 1: rods ran through legs); the crack, the epoxy and the moss stay
      const hw = st.rods !== false;
      const bare = st.face === "bare";
      const slipping = st.slip != null;
      for (const o of N.rodsOn.children) o.visible = (o.name === "crack" || o.name === "fill") && st.crack === false ? false : o.name === "crack" ? !slipping : bare ? false : o.name === "moss" ? !!st.moss : o.name === "moss2" ? st.moss === "crew" : o.name === "epoxy" || o.name === "fill" ? st.face !== "1916" : hw && (o.name !== "later" || st.face !== "1916");
      // the slipping forehead: the forehead cut along its crack, its brow tipped out on its bottom front edge (the open crack is
      // the gap behind it, so the drawn crack is hidden); every other shot shows the whole forehead
      { const L0 = N.ledges.children[0], S = N.ledges.getObjectByName("slip")!; L0.visible = !slipping; S.visible = slipping; N.ledges.getObjectByName("core")!.visible = !slipping;
        (S.userData.set as (th: number) => void)(st.slip ?? 0); }
      // seen from far above, the plaza's pad and the bridge read as two white cards floating by the lake (contact review 3)
      N.plaza.visible = !st.far; N.bridge.visible = !st.far; N.knobWood.visible = !!st.far;
      // one profiler alone (St3.solo): the others and their markers are left out of a close view in which they could only be
      // cut by the frame's edge
      N.profilers.forEach((g, i) => { g.visible = st.solo === undefined || st.solo === i; N.markers[i].visible = g.visible; });
      // bigger plates (St3.bigPlates, the plate's height in metres; default 1): the plate grows up from the post's top, so seven in
      // a row read as profiles at phone size
      N.profilers.forEach((g) => { const pl = g.getObjectByName("plate")!, k = st.bigPlates ?? 1; pl.scale.set(k, k, 1); pl.position.y = (pl.userData.y0 as number) - 0.5 + 0.5 * k; });
      N.clouds.forEach((m) => { m.visible = !!st.clouds; m.quaternion.copy(cam.quaternion); m.position.x += 0; });
      if (st.clouds) N.clouds.forEach((m, i) => { m.position.x = SET.notch[0] - 260 + 90 * i + ((f * 0.35 + i * 37) % 120) - 60; });
      N.lake.U.uTime.value = f / FPS; N.lake.U.uSky.value.set(light === "grey" ? "#a8aeb2" : light === "morning" ? "#b8c6d2" : "#a8c4dc"); }
    if (set === "room") { const Rm = this.room; for (const [k, g] of Object.entries(Rm.dress)) g.visible = k === "leg"; Rm.table.visible = false; this.flags.visible = !!st.flags; this.rug.visible = !!st.rug; Rm.win.intensity = 7; Rm.lamp.intensity = 4; }
    // ---------------- props ----------------
    for (const list of this.fgPool.values()) for (const g of list) g.visible = false;
    { const used: Record<string, number> = {};
      for (const q of st.fg ?? []) { const key = `${q.kind}|${q.w ?? 0}`, n = used[key] ?? 0; used[key] = n + 1;
        let list = this.fgPool.get(key); if (!list) { list = []; this.fgPool.set(key, list); }
        while (list.length <= n) { const g = buildProp(q.kind as FgKind, q.w ?? 0); this.root.add(g); list.push(g); }
        const g = list[n]; g.visible = true; g.position.set(...q.p); g.rotation.set(0, q.yaw ?? 0, 0); g.scale.setScalar(q.s ?? 1); } }
    for (const p of Object.values(this.cards)) p.hide();
    const cn: Record<string, number> = {};
    for (const cd of st.cards ?? []) { const k = cn[cd.kind] ?? 0; cn[cd.kind] = k + 1; this.cards[cd.kind].put(k, cd.p, cam, cd.spin, cd.s); }
    this.openHands.forEach((g, i) => { const q = st.gripOpen ? st.grips?.[i] : undefined; g.visible = !!q; if (!q) return; g.position.set(...q); g.quaternion.copy(cam.quaternion); g.translateZ(0.012); const gs = st.gripR ?? 0.026; g.scale.set(st.gripFlip?.[i] ? -gs : gs, gs, gs); });
    this.grips.forEach((m, i) => { const q = st.gripOpen ? undefined : st.grips?.[i]; m.visible = !!q; if (!q) return; m.position.set(...q); m.quaternion.copy(cam.quaternion); m.translateZ(0.012); m.scale.setScalar(st.gripR ?? 0.026); });
    this.cable.set(st.cable, cam, false);
    this.palm.visible = !!st.palm; if (st.palm) { this.palm.position.set(...st.palm.p); this.palm.rotation.set(st.palm.rx, st.palm.ry ?? 0, 0); }
    this.coin.visible = !!st.coin; if (st.coin) { this.coin.position.set(...st.coin.p); this.coin.rotation.set(st.coin.rx ?? 0, st.coin.ry ?? 0, 0); }
    { const c = st.chair; this.plank.visible = this.ring.visible = !!c; this.ropes[0].set(c ? [c.a, c.ring] : null, cam, false); this.ropes[1].set(c ? [c.b, c.ring] : null, cam, false);
      if (c) { this.plank.position.set((c.a[0] + c.b[0]) / 2, (c.a[1] + c.b[1]) / 2 - 0.02, (c.a[2] + c.b[2]) / 2); this.plank.rotation.set(0, Math.atan2(-(c.b[2] - c.a[2]), c.b[0] - c.a[0]), 0);
        this.ring.position.set(...c.ring); this.ring.quaternion.copy(cam.quaternion); } }
    this.hoist.visible = !!st.hoist; if (st.hoist) { this.hoist.position.set(...st.hoist.p); this.hoist.rotation.set(0, st.hoist.yaw, 0); }
    for (const [k, g] of Object.entries(this.tools)) { const t = (st.tools ?? []).find((x) => x.kind === k); g.visible = !!t; if (t) { g.position.set(...t.p); const y = V(...t.dir).normalize();
      if (t.up) { const z = V(...t.up).addScaledVector(y, -V(...t.up).dot(y)).normalize(), x = y.clone().cross(z); g.quaternion.setFromRotationMatrix(this.m4.makeBasis(x, y, z)); }
      else g.quaternion.setFromUnitVectors(V(0, 1, 0), y);
      g.scale.set(1, t.len ?? 1, 1); } }
    // ---- cast ----
    this.frustum.setFromProjectionMatrix(this.m4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    const right = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0);
    const lightA = Math.round(Math.atan2(-sunDir.y, sunDir.dot(right)) / (Math.PI / 4)) * (Math.PI / 4);
    const people = (st.people ?? []).map((q0) => { const w = OUT[q0.who] ?? OUT.man; return { q: q0, w }; });
    this.lastPeople = people.map(({ q }) => ({ back: backTo(q, cam), name: q.who, p: (q.side?.sit ? [q.p[0], q.p[1] - sideSitUp((OUT[q.who] ?? OUT.man).o) * SUc, q.p[2]] : q.mode === "sit" ? [q.p[0], q.p[1] - 0.52, q.p[2]] : q.mode === "kneel" || q.mode === "kneel2" ? [q.p[0], q.p[1] - (q.mode === "kneel2" ? 0.48 : 0.4), q.p[2]] : q.mode === "sling" ? [q.p[0], q.p[1] - SLING_DROP, q.p[2]] : q.p) as V3, low: !!q.low, extra: !!q.extra || !!q.side, s: q.s ?? 1, mode: q.mode, seated: !!q.seated, holds: !!q.hw?.length || !!q.harness || q.mode === "sling" || !!q.side?.carry }));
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
        const eb = q.eyes ?? bl, kkey = `F|${w.key}|${q.expr}|${q.look ?? 0}|${(q.headTilt ?? 0).toFixed(2)}|${q.facing ?? 0}|${eb}|${q.wave ?? "-"}|${hk}|${q.march === undefined ? "" : Math.round(q.march * 12)}|${lt.toFixed(2)}|${q.mode ?? ""}|${back ? "B" : ""}|${q.harness ? "H" : ""}|${(q.lean ?? 0).toFixed(1)}`;
        const hands = hr || hl ? { r: hr ? [300 + hr[0] / SUc, 975 - hr[1] / SUc] as [number, number] : undefined, l: hl ? [300 + hl[0] / SUc, 975 - hl[1] / SUc] as [number, number] : undefined } : undefined;
        act.r = this.pool.req(kkey, cw, ch, kk, (p: Pen) => bodyFront(p, w.o, { mode: q.mode ?? (q.march === undefined ? "stand" : "march"), phase: q.march === undefined ? undefined : Math.round(q.march * 12) / 12, expr: q.expr, look: q.look ?? 0, headTilt: q.headTilt ?? 0, facing: q.facing ?? 0, blink: eb, wave: hands ? undefined : q.wave, hands, light: lt, seed: w.seed, back, harness: q.harness ? "#c8b080" : undefined, tilt: q.lean ?? 0 }));
      }
      act.mesh.visible = true;
      act.mesh.position.set(...q.p);
      if (q.side?.sit) act.mesh.position.y -= sideSitUp(w.o) * SUc * ks;
      act.mesh.rotation.set(0, Math.atan2(cam.position.x - q.p[0], cam.position.z - q.p[2]), q.tilt ?? 0);
      act.mesh.scale.set((mirror ? -1 : 1) * ks, ks, 1);
      act.mesh.castShadow = false; act.mesh.receiveShadow = false;
      act.caster.visible = false;
    }
    for (let i = ai; i < this.actors.length; i++) this.actors[i].mesh.visible = this.actors[i].caster.visible = false;
    // ---- contact shadows ----
    // (st.softShadow: a paler, wider, flatter blob, for a close view down onto someone on bare rock, where the dark one read as a hole)
    const cc = set !== "notch" ? "#2a2420" : st.softShadow ? "#8e8a80" : "#3a3a34";
    let fi = 0;
    for (const { q } of people) {
      if (q.low || q.air || q.seated || q.side?.sit || q.mode === "sling") continue;
      const pos: V3 = [q.p[0], q.p[1] + 0.03, q.p[2]];
      if (!this.frustum.intersectsSphere(this.sph.set(this.v.set(...pos), 0.6))) continue;
      const e2 = this.fx(fi++);
      e2.r = this.pool.req(`blob|contact|${cc}`, 128, 128, 1, (p) => fxContact(p, cc));
      e2.use(false); e2.mesh.visible = true; e2.mesh.position.set(...pos); e2.mesh.rotation.set(-Math.PI / 2, 0, 0); e2.mesh.scale.set(st.softShadow ? 0.8 : 0.55, st.softShadow ? 0.4 : 0.42, 1);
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
      out.push(...screenChecks({ f, people: ppl, line: st.cable ? this.cable.ndc(cam) : undefined, lineName: "the cable", labels: f >= 0 ? this.labels : [], echoes: this.echoes, strictRight: true }));
      for (const q of ppl) if (!q.extra && q.head && q.head[2] > -1 && q.head[0] < 1 && q.head[1] < 1 - 2 * 0.61 && q.head[3] > -1) out.push(`${q.name}: head in the caption band (below 61 %)`);
    }
    const set = SETOF(st.light), ground = (x: number, z: number) => set === "notch" ? groundY(x - SET.notch[0], z) : -1e9;
    if (set === "notch") for (const q of st.people ?? []) { if (q.air || q.mode === "sling" || q.onBoard || q.side?.sit) continue; const g = ground(q.p[0], q.p[2]) + (q.y0 ?? 0); if (Math.abs(q.p[1] - g) > 0.16) out.push(`${q.who}: ${(q.p[1] - g).toFixed(2)} m off the ground`); }
    { const c = cam.position, g = ground(c.x, c.z); if (set === "notch" && c.y < g + 0.08) out.push(`camera: under the ground (${(g - c.y).toFixed(1)} m)`); }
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
        if (!person && x0 < -1 && x1 > 1) continue;
        if (!person && (st.crop ?? []).includes(name)) continue;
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
void lam;
