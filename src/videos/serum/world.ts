// The Serum Run world: five sets (ssets.ts), only the one in shot is switched on.
// Look: character look B (bridge/toon.ts) and the background rules: sets carry no ink line, every light has a source,
// characters cast real shadows (a shadow twin turned to the light). Outdoors the shade stays warm-neutral (no blue-glass
// snow): the cold comes from the sky, the fog and the light's colour, not from tinting every shadow blue.
// Posed per frame: up to three dog teams on their paths (each dog drops onto the ground), loose dogs (the statue, the
// museum mount, the sideshow, waiting teams), the train at the depot, the floes breaking up, falling and blowing snow,
// smoke and breath puffs, people (mushers ride the runners: story.ts places them from the team's runner point).
import * as THREE from "three";
import { V, Kit } from "../bridge/build";
import { Pen, bodyFront, bodySide, fxContact, Outfit } from "../bridge/toon";
import { LIGHTS, LOOK, LightPreset, WorldLook } from "../bridge/lights";
import { TONE, CHAR, untone } from "../bridge/shade";
import { NOINK, AFTERINK } from "../bridge/ink";
import { Pool, Actor, Fx } from "../bridge/cast";
import { puffTex } from "../frozen/paint";
import { ctex } from "../bridge/paint";
import { V3, FPS, SET, SetKey, trailY, soundY, soundStand, nomeY, CASE } from "./place";
import { buildTrail, buildSound, buildNome, buildPark, buildRoom, TrailSet, SoundSet, NomeSet, ParkSet, RoomSet, RoomKind } from "./ssets";
import { HAZE, cardTex } from "./spaint";
import { Dog, Team, COATS, Gait } from "./dog";
import type { St3, Person3 } from "./story";
type Light = St3["light"];

const D = LIGHTS.day;
const LP: Record<Light, LightPreset> = {
  // the Interior at night: moonlight off the snow, cold blue from the sky, lamps warm (shade kept near neutral)
  night: { ...D, fogNear: 60, fogFar: 900, lit: [0.9, 0.98, 1.16], shade: [0.42, 0.42, 0.48], lift: [0.06, 0.065, 0.085], charTint: [0.96, 0.97, 1.04], sideTint: [0.88, 0.9, 0.98], hemiI: 0.75, sunI: 0.9, sunCol: "#c8d8ff", sky: "#5a6c9c", ground: "#9aa6c0", fog: HAZE.night },
  // the gale on the sound and the blizzard: flat grey light, distance closing in
  storm: { ...D, fogNear: 14, fogFar: 260, lit: [1.06, 1.08, 1.14], shade: [0.5, 0.5, 0.53], lift: [0.05, 0.05, 0.06], charTint: [0.98, 0.98, 1.02], sideTint: [0.92, 0.92, 0.96], hemiI: 0.95, sunI: 0.7, sunCol: "#dfe6f2", sky: "#8a94a8", ground: "#b8c0cc", fog: HAZE.storm },
  // the long blue hour before the sun (5:30 in the morning in Nome is still dark)
  dawn: { ...D, fogNear: 60, fogFar: 700, lit: [0.98, 1.0, 1.14], shade: [0.44, 0.43, 0.48], lift: [0.07, 0.07, 0.09], charTint: [0.98, 0.98, 1.04], sideTint: [0.9, 0.9, 0.98], hemiI: 0.8, sunI: 0.8, sunCol: "#d8e0ff", sky: "#6a7aac", ground: "#a8b0c8", fog: HAZE.dawn },
  // a low winter sun: long warm light on the snow, the shade near neutral
  day: { ...D, fogNear: 200, fogFar: 2200, lit: [1.42, 1.34, 1.2], shade: [0.52, 0.48, 0.48], lift: [0.085, 0.075, 0.075], charTint: [1.02, 0.99, 0.95], sideTint: [0.93, 0.92, 0.94], hemiI: 0.62, sunI: 2.1, sunCol: "#ffe8cc", sky: "#a8c0dc", ground: "#d8dce4", fog: HAZE.day },
  dusk: { ...D, fogNear: 120, fogFar: 1600, lit: [1.34, 1.12, 1.0], shade: [0.5, 0.44, 0.46], lift: [0.08, 0.07, 0.075], charTint: [1.04, 0.96, 0.92], sideTint: [0.94, 0.9, 0.92], hemiI: 0.64, sunI: 1.7, sunCol: "#ffc8a0", sky: "#a890b0", ground: "#d0c4c8", fog: HAZE.dusk },
  // New York in December: an overcast, even winter light
  city: { ...D, fogNear: 60, fogFar: 700, lit: [1.18, 1.16, 1.14], shade: [0.52, 0.5, 0.5], lift: [0.085, 0.08, 0.08], charTint: [1.0, 0.99, 0.97], sideTint: [0.93, 0.93, 0.94], hemiI: 0.8, sunI: 1.2, sunCol: "#f2eee8", sky: "#b8bcc6", ground: "#d4d4d8", fog: HAZE.city },
  // inside
  ward: { ...D, fogNear: 30, fogFar: 200, lit: [1.06, 0.98, 0.86], shade: [0.3, 0.28, 0.28], lift: [0.05, 0.045, 0.05], charTint: [1.04, 0.97, 0.9], sideTint: [0.92, 0.88, 0.86], hemiI: 0.45, sunI: 0, sunCol: "#ffd8a0", sky: "#6a5a4a", ground: "#2a2018", fog: "#1a1410" },
  wire: { ...D, fogNear: 30, fogFar: 200, lit: [1.04, 0.98, 0.88], shade: [0.3, 0.29, 0.3], lift: [0.05, 0.05, 0.055], charTint: [1.03, 0.98, 0.92], sideTint: [0.92, 0.9, 0.88], hemiI: 0.5, sunI: 0, sunCol: "#ffffff", sky: "#b0a490", ground: "#5a4a38", fog: "#22201c" },
  news: { ...D, fogNear: 30, fogFar: 200, lit: [1.06, 1.02, 0.94], shade: [0.32, 0.31, 0.34], lift: [0.05, 0.05, 0.06], charTint: [1.02, 0.98, 0.93], sideTint: [0.92, 0.9, 0.9], hemiI: 0.6, sunI: 0, sunCol: "#ffffff", sky: "#c8c0b0", ground: "#6a5a48", fog: "#2a2420" },
  road: { ...D, fogNear: 30, fogFar: 200, lit: [1.06, 0.88, 0.66], shade: [0.27, 0.22, 0.2], lift: [0.045, 0.038, 0.04], charTint: [1.06, 0.95, 0.82], sideTint: [0.92, 0.85, 0.8], hemiI: 0.4, sunI: 0, sunCol: "#ffd8a0", sky: "#6a5040", ground: "#2a1e16", fog: "#140e0a" },
  museum: { ...D, fogNear: 30, fogFar: 200, lit: [1.12, 1.1, 1.06], shade: [0.4, 0.4, 0.44], lift: [0.06, 0.06, 0.07], charTint: [1.0, 0.99, 0.97], sideTint: [0.93, 0.93, 0.94], hemiI: 0.7, sunI: 0, sunCol: "#ffffff", sky: "#e0e0dc", ground: "#8a7a68", fog: "#3a3a38" },
  show: { ...D, fogNear: 30, fogFar: 200, lit: [0.96, 0.82, 0.66], shade: [0.26, 0.21, 0.2], lift: [0.045, 0.036, 0.036], charTint: [1.02, 0.92, 0.82], sideTint: [0.9, 0.84, 0.8], hemiI: 0.38, sunI: 0, sunCol: "#ffd8a0", sky: "#5a4030", ground: "#2a1e16", fog: "#120c0a" },
};
const LK: WorldLook = LOOK.day;
const ROOMS = new Set<Light>(["ward", "wire", "news", "road", "museum", "show"]);
/** lamp-lit: characters take light from the point lights, their shadows fall from the key lamp */
const LAMPLIT = new Set<Light>(["ward", "wire", "news", "road", "museum", "show"]);
const BG: Record<Light, string> = { night: HAZE.night, storm: HAZE.storm, dawn: HAZE.dawn, day: HAZE.day, dusk: HAZE.dusk, city: HAZE.city, ward: "#1a1410", wire: "#22201c", news: "#2a2420", road: "#140e0a", museum: "#3a3a38", show: "#120c0a" };
/** where the sun or moon stands per light: behind the camera's right shoulder for the -z cameras */
const SUN: Record<Light, V3> = { night: [-0.45, 0.6, -0.66], storm: [-0.3, 0.8, -0.5], dawn: [-0.4, 0.5, -0.76], day: [-0.5, 0.36, -0.79], dusk: [0.55, 0.3, -0.78], city: [-0.4, 0.7, -0.6], ward: [0, 1, 0], wire: [0, 1, 0], news: [0, 1, 0], road: [0, 1, 0], museum: [0, 1, 0], show: [0, 1, 0] };

// ---------------- cast ----------------
type Who = { o: Outfit; seed: number; key: string };
const who = (o: Outfit, seed: number, key: string): Who => ({ o, seed, key });
/** a musher in a fur parka with the hood up: parka colour, ruff, trousers, mukluks */
const PARKA = (jacket: string, extra: Partial<Outfit> = {}): Outfit => ({ jacket, pants: "#3a3430", boots: "#d8ccb0", hat: "furhood", cap: jacket, band: "#dccfb4", buttons: jacket, skin: "#eac6a2", ...extra });
const SUIT = (jacket: string, extra: Partial<Outfit> = {}): Outfit => ({ jacket, pants: "#2a2a30", boots: "#1a1a1e", hat: "fedora", cap: "#3a3430", buttons: jacket, skin: "#eac6a2", shirt: "#f2ecdc", tie: "#6a2a2a", ...extra });
const OUT: Record<string, Who> = {
  // Leonhard Seppala, 47: small, wiry, clean-shaven, a dark fur parka
  seppala: who(PARKA("#5a3e2a", { skin: "#ecc8a6", cap: "#4a3222" }), 901, "seppala"),
  // Gunnar Kaasen: a pale canvas parka over fur, a moustache
  kaasen: who(PARKA("#8a7a5e", { moustache: "#6a4a30", band: "#c8b89a" }), 902, "kaasen"),
  // "Wild Bill" Shannon: a red-checked wool coat under the hood
  shannon: who(PARKA("#8a3a2e", { plaid: "#2a1a1a", band: "#d0c0a0" }), 903, "shannon"),
  // Edgar Kallands, 21, Athabaskan: a caribou-skin parka with a dark trim
  kallands: who(PARKA("#9a7650", { skin: "#c08a62", band: "#6a4a32" }), 904, "kallands"),
  // Henry Ivanoff, Charlie Olson, Ed Rohn
  ivanoff: who(PARKA("#6a5a4a", { skin: "#c89870" }), 905, "ivanoff"),
  olson: who(PARKA("#4a5a6a", { moustache: "#8a6a4a" }), 906, "olson"),
  rohn: who(PARKA("#5a6a5a", {}), 907, "rohn"),
  musher: who(PARKA("#6a5040", { skin: "#b88a64" }), 908, "musher"), musher2: who(PARKA("#4a4a5a", { skin: "#c89a72" }), 909, "musher2"),
  // Dr. Curtis Welch: a dark suit, a white coat over it, a grey moustache; a nurse in white
  welch: who({ jacket: "#efede6", pants: "#3a3a40", boots: "#1a1a1e", hat: "hair", hair: "#a8a8a4", buttons: "#efede6", skin: "#ecc8a6", shirt: "#f2ecdc", tie: "#3a3a52", moustache: "#9a9a96" }, 910, "welch"),
  nurse: who({ jacket: "#f4f2ec", pants: "#f4f2ec", boots: "#f2f0ea", hat: "hair", hair: "#6a4a2a", buttons: "#f4f2ec", skin: "#f0d2b0", dress: "#f4f2ec" }, 911, "nurse"),
  // the children in the ward (sitting up in bed), a mother beside them
  kid1: who({ jacket: "#d8c8a8", pants: "#9fb0c2", boots: "#f2f0ea", hat: "hair", hair: "#3a2a1a", buttons: "#d8c8a8", skin: "#c89a72", build: "kid" }, 912, "kid1"),
  kid2: who({ jacket: "#e8dcc4", pants: "#9fb0c2", boots: "#f2f0ea", hat: "hair", hair: "#8a6a3a", buttons: "#e8dcc4", skin: "#f2d4b8", build: "kid" }, 913, "kid2"),
  mother: who({ jacket: "#6a4a5a", pants: "#3a3040", boots: "#2a2420", hat: "hair", hair: "#2a1e14", buttons: "#6a4a5a", skin: "#c89a72", dress: "#5a3a4a" }, 914, "mother"),
  // the telegraph operator: shirtsleeves, a green eyeshade
  op: who({ jacket: "#e8e0cc", pants: "#3a3a40", boots: "#1a1a1e", hat: "visor", cap: "#3a7a4a", band: "#3a7a4a", buttons: "#e8e0cc", skin: "#f0d2b0", shirt: "#e8e0cc", braces: "#3a2a1e" }, 915, "op"),
  // reporters and an editor (1925), the crowd in Nome, New Yorkers in December
  editor: who({ jacket: "#e8e0cc", pants: "#4a4038", boots: "#2a1e1a", hat: "hair", hair: "#3a2a1a", buttons: "#e8e0cc", skin: "#f0d2b0", shirt: "#e8e0cc", braces: "#3a2a1e", moustache: "#3a2a1a" }, 920, "editor"),
  reporter: who(SUIT("#4a4a52", { cap: "#2a2a30" }), 921, "reporter"), reporter2: who(SUIT("#6a5a48", { cap: "#4a3a2a", skin: "#f2d4b8" }), 922, "reporter2"),
  nome1: who(PARKA("#7a5a3a", { skin: "#c08a62" }), 930, "nome1"), nome2: who(PARKA("#5a4a4a", {}), 931, "nome2"), nome3: who(PARKA("#9a8a6a", { skin: "#f0d2b0", build: "kid" }), 932, "nome3"), nome4: who(PARKA("#4a5a6a", { skin: "#c89a72" }), 933, "nome4"),
  ny1: who(SUIT("#3a3a44"), 940, "ny1"), ny2: who({ jacket: "#7a3a3a", pants: "#3a2a2a", boots: "#2a1e1a", hat: "bonnet", buttons: "#7a3a3a", skin: "#f2d4b8", dress: "#6a2a2a" }, 941, "ny2"), ny3: who(SUIT("#5a4a3a", { skin: "#c89a72" }), 942, "ny3"), nykid: who({ jacket: "#2a4a6a", pants: "#3a3a44", boots: "#2a1e1a", hat: "cap", cap: "#8a2a2a", buttons: "#2a4a6a", skin: "#f2d4b8", build: "kid" }, 943, "nykid"),
  // George Kimble of Cleveland; the sideshow barker
  kimble: who(SUIT("#5a4a3a", { moustache: "#3a2a1a", build: "stout" }), 950, "kimble"),
  barker: who({ jacket: "#8a2a2a", pants: "#2a2a30", boots: "#1a1a1e", hat: "tophat", buttons: "#d8b04a", skin: "#f0d2b0", shirt: "#f2ecdc", moustache: "#2a1e14" }, 951, "barker"),
  // museum visitors today
  visitor: who({ jacket: "#d8502a", pants: "#4a4a52", boots: "#5a3a24", hat: "cap", cap: "#2a4a6a", buttons: "#d8502a", skin: "#f2d0ae", shirt: "#f2f2f2" }, 960, "visitor"),
  visitor2: who({ jacket: "#2a8ad8", pants: "#c8b890", boots: "#5a3a24", hat: "hair", hair: "#3a2a1a", buttons: "#2a8ad8", skin: "#c89a72", shirt: "#f2f2f2" }, 961, "visitor2"),
  kid: who({ jacket: "#5a8a3a", pants: "#4a4a52", boots: "#5a3a24", hat: "hair", hair: "#6a4a2a", buttons: "#5a8a3a", skin: "#f2d4b8", shirt: "#f2f2f2", build: "kid" }, 962, "kid"),
  curator: who({ jacket: "#3a4a5a", pants: "#2a2a30", boots: "#1a1a1e", hat: "hair", hair: "#5a4a3a", buttons: "#3a4a5a", skin: "#ecc8a6", shirt: "#f2f2f2" }, 963, "curator"),
  man: who(PARKA("#6a5040"), 999, "man"),
};

const SUc = 0.00216;
/** is this person seen from behind? Their `heading` (the way they face, a yaw: 0 = +z) points away from the camera */
export const backTo = (q: Person3, cam: THREE.Camera) => { if (q.heading === undefined || q.side) return false;
  const dx = q.p[0] - cam.position.x, dz = q.p[2] - cam.position.z, d = Math.hypot(dx, dz) || 1; return (dx * Math.sin(q.heading) + dz * Math.cos(q.heading)) / d > 0.2; };
const tier = (d: number): [number, number, number] => d < 3.2 ? [1800, 3000, 3.0] : d < 6.5 ? [1080, 1800, 1.8] : d < 16 ? [480, 800, 0.8] : [240, 400, 0.4];
/** ground height on whichever set (world x, z) */
export const groundAt = (set: SetKey, x: number, z: number) => set === "trail" ? trailY(x - SET.trail[0], z) : set === "sound" ? soundStand(x - SET.sound[0], z) : set === "nome" ? nomeY(x - SET.nome[0], z) : 0;

/** camera-facing cut-out cards (a newspaper in a hand) */
class CardPool {
  list: THREE.Mesh[] = [];
  constructor(root: THREE.Object3D, tex: THREE.Texture, n: number, w: number, h: number) {
    const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.4, side: THREE.DoubleSide, fog: false });
    for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.visible = false; m.layers.set(NOINK); m.renderOrder = 3; root.add(m); this.list.push(m); }
  }
  hide() { for (const m of this.list) m.visible = false; }
  put(k: number, p: V3, cam: THREE.Camera, spin: number, s: number) { const m = this.list[k]; if (!m) return; m.visible = true; m.position.set(...p); m.quaternion.copy(cam.quaternion); m.rotateZ(spin); m.scale.setScalar(s); }
}
const flakeTex = () => ctex("srFlake", 64, 64, (g) => { const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.45, "rgba(255,255,255,0.85)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); });

export class SrWorld {
  root = new THREE.Group();
  private pool = new Pool();
  private actors: Actor[] = []; private fxs: Fx[] = [];
  private hemi: THREE.HemisphereLight; private sun: THREE.DirectionalLight;
  private fog = new THREE.Fog("#2a2024", 80, 600); private bg = new THREE.Color();
  private trail: TrailSet; private sound: SoundSet; private nome: NomeSet; private park: ParkSet; private room: RoomSet;
  teams: Record<"a" | "b" | "c", Team>;
  private loose = new Map<string, Dog[]>();
  private news: CardPool; private vial: THREE.Group; private lantern: THREE.Group; private lanternL: THREE.PointLight;
  private puffs: THREE.Sprite[] = [];
  private snow: THREE.Points; private snowBase: Float32Array; private NS = 5000;
  private lastPeople: { back: boolean; name: string; p: V3; low: boolean; extra: boolean; s: number; bg: boolean }[] = [];
  private ray = new THREE.Raycaster();
  private frustum = new THREE.Frustum(); private m4 = new THREE.Matrix4(); private sph = new THREE.Sphere(); private v = new THREE.Vector3();

  constructor(kit: Kit) {
    void kit; const R = this.root;
    this.hemi = new THREE.HemisphereLight("#ffe9d0", "#5c4a44", 0.6);
    this.sun = new THREE.DirectionalLight("#fff0d6", 2.4);
    this.sun.castShadow = true; this.sun.shadow.mapSize.set(4096, 4096);
    R.add(this.hemi, this.sun, this.sun.target);
    this.trail = buildTrail(); this.sound = buildSound(); this.nome = buildNome(); this.park = buildPark(); this.room = buildRoom();
    R.add(this.trail.group, this.sound.group, this.nome.group, this.park.group, this.room.group);
    // three teams: Seppala's with Togo in the lead, Kaasen's with Balto, and one more for the other relay mushers
    const mix = ["grey", "sable", "black", "wolf", "red", "white"];
    const coats = (lead: string, n: number, k: number) => [COATS[lead], ...Array.from({ length: n - 1 }, (_, i) => COATS[mix[(i + k) % mix.length]])];
    this.teams = { a: new Team(coats("togo", 13, 0), "tA", "#c0392b"), b: new Team(coats("balto", 13, 2), "tB", "#2a5a9a"), c: new Team(coats("wolf", 9, 4), "tC", "#d89a2a") };
    for (const t of Object.values(this.teams)) { t.g.visible = false; R.add(t.g); }
    this.news = new CardPool(R, cardTex(), 3, 0.5, 0.375);
    // a vial of antitoxin (amber glass, a rubber stopper) and a hand lantern (posed per shot)
    this.vial = new THREE.Group(); { const g = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.1, 10), new THREE.MeshLambertMaterial({ color: "#c8882a", emissive: "#3a2008" })); const st2 = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.02, 0.025, 8).translate(0, 0.062, 0), new THREE.MeshLambertMaterial({ color: "#7a1e1e" })); this.vial.add(g, st2); this.vial.visible = false; R.add(this.vial); }
    this.lantern = new THREE.Group(); this.lanternL = new THREE.PointLight("#ffb860", 0, 14, 1.5);
    { const fr = new THREE.MeshLambertMaterial({ color: "#2a2a2e" }), box = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 0.2, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 1.5, 0.7) })), top = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.08, 8).translate(0, 0.14, 0), fr), bot = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.03, 8).translate(0, -0.11, 0), fr), bail = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.008, 4, 12, Math.PI).translate(0, 0.18, 0), fr);
      this.lantern.add(box, top, bot, bail, this.lanternL); this.lantern.visible = false; R.add(this.lantern); }
    const puffT = puffTex();
    for (let i = 0; i < 160; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffT, transparent: true, depthWrite: false, fog: true })); s.visible = false; s.layers.set(AFTERINK); R.add(s); this.puffs.push(s); }
    // falling and blowing snow: a box of flakes that rides with the camera
    { const n = this.NS, base = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const h = (k: number) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); }; base[i * 3] = h(1); base[i * 3 + 1] = h(2); base[i * 3 + 2] = h(3); }
      this.snowBase = base; const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(n * 3), 3));
      this.snow = new THREE.Points(g, new THREE.PointsMaterial({ map: flakeTex(), color: "#ffffff", size: 0.09, sizeAttenuation: true, transparent: true, opacity: 0.9, depthWrite: false, fog: false }));
      this.snow.frustumCulled = false; this.snow.layers.set(NOINK); this.snow.visible = false; R.add(this.snow); }
  }

  private actor(i: number) { while (this.actors.length <= i) this.actors.push(new Actor(this.root)); return this.actors[i]; }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }
  private dogOf(coat: string, k: number, harness: boolean) { const key = coat + (harness ? "H" : ""); let l = this.loose.get(key); if (!l) { l = []; this.loose.set(key, l); }
    while (l.length <= k) { const d = new Dog(COATS[coat], "ld_" + key + l.length, harness ? "#c0392b" : null); d.g.visible = false; this.root.add(d.g); l.push(d); } return l[k]; }

  /** pose the world for shot `id` (spec st) at frame f */
  update(_id: number, st: St3, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const t = f / FPS, light: Light = st.light, L = LP[light], set = st.set;
    const c = st.cam;
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll);
    cam.fov = c.fov; cam.near = set === "room" ? 0.04 : 0.1; cam.far = 7000; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const focus = V(...(st.focus ?? c.look)), dist = cam.position.distanceTo(focus);
    cam.layers.enable(NOINK);
    // ---- lights ----
    const sunDir = this.v.set(...SUN[light]).normalize().clone();
    this.hemi.color.set(L.sky); this.hemi.groundColor.set(L.ground); this.hemi.intensity = L.hemiI;
    this.sun.color.set(L.sunCol); this.sun.intensity = L.sunI; this.sun.castShadow = L.sunI > 0;
    const Rr = THREE.MathUtils.clamp(dist * 1.15 + 6, 10, st.shadowR ?? 90);
    this.sun.position.copy(focus).addScaledVector(sunDir, 200); this.sun.target.position.copy(focus);
    const sc = this.sun.shadow.camera;
    sc.left = -Rr; sc.right = Rr; sc.top = Rr; sc.bottom = -Rr; sc.near = 1; sc.far = 420; sc.updateProjectionMatrix();
    this.sun.shadow.bias = L.bias; this.sun.shadow.normalBias = L.normalBias * (Rr / 12);
    TONE.uLitCol.value.set(...L.lit); TONE.uShadeCol.value.set(...L.shade); TONE.uShadeLift.value.set(...L.lift);
    TONE.uLambert.value = L.lambert; TONE.uSideK.value = L.sideK; TONE.uTerm.value = L.term; TONE.uBounce.value.set(...LK.bounce); TONE.uSat.value = LK.sat;
    CHAR.uCharTint.value.set(...L.charTint); CHAR.uCharShade.value = L.charShade; CHAR.uGrad.value = L.charGrad;
    CHAR.uBodyGrad.value = L.bodyGrad; CHAR.uSideTint.value.set(...L.sideTint); CHAR.uLamp.value.x = LAMPLIT.has(light) ? 1 : 0;
    untone(L.fog, this.fog.color); this.fog.near = st.fog?.[0] ?? L.fogNear; this.fog.far = st.fog?.[1] ?? L.fogFar; scene.fog = this.fog; scene.background = this.bg.set(BG[light]);
    const flick = (k: number) => 1 + 0.1 * Math.sin(t * 9 + k) + 0.05 * Math.sin(t * 23 + 2 * k);
    const dark = light === "night" || light === "dawn" || light === "storm";

    // ---------------- the sets ----------------
    this.trail.group.visible = set === "trail"; this.sound.group.visible = set === "sound"; this.nome.group.visible = set === "nome"; this.park.group.visible = set === "park"; this.room.group.visible = set === "room";
    const sky = (sk: Partial<Record<string, THREE.Mesh>>) => { for (const [k, m] of Object.entries(sk)) if (m) m.visible = k === light; };
    if (set === "trail") { const T = this.trail; sky(T.skies); T.drift(t);
      for (const l of T.lamps) l.intensity = dark ? 8 * flick(l.position.z) : 0; T.rhLamp.intensity = dark ? 7 * flick(3) : 0;
      T.train.position.z = (T.train.userData.z0 ??= T.train.position.z) + (st.train ?? 0); T.head.intensity = dark ? 30 : 0; }
    if (set === "sound") { const S = this.sound; sky(S.skies); S.drift(t); S.lamp.intensity = dark ? 6 * flick(5) : 0;
      const u = st.breakup ?? 0; for (const fl of S.floes) { fl.mesh.position.copy(fl.base).addScaledVector(fl.dir, u); fl.mesh.rotation.y = fl.spin * u * 0.02; fl.mesh.position.y = fl.base.y - 0.08 * Math.min(1, u / 6); } }
    if (set === "nome") { const N = this.nome; sky(N.skies); N.camera.visible = !!st.press; if (st.press) { N.camera.position.set(...st.press.p); N.camera.rotation.set(0, st.press.a, 0); } N.lit.visible = dark; for (const w of N.dayWins) w.visible = !dark; N.lamps.forEach((l, i) => l.intensity = dark ? 10 * flick(i) : 0); }
    if (set === "park") { const Pk = this.park; sky(Pk.skies); Pk.lamps.forEach((l) => l.intensity = light === "city" ? 2 : 0); }
    if (set === "room") { const Rm = this.room, kind = (st.room ?? "ward") as RoomKind;
      for (const [k, g] of Object.entries(Rm.dress)) g.visible = k === kind;
      if (st.page) { Rm.board.map = Rm.boardTex[st.page]; Rm.board.needsUpdate = true; }
      Rm.lamp.intensity = kind === "road" || kind === "show" ? 3.5 * flick(1) : kind === "museum" ? 5 : 6;
      Rm.win.intensity = kind === "ward" || kind === "wire" || kind === "road" ? 3 : 0; Rm.stove.intensity = kind === "road" ? 6 * flick(4) : 0; Rm.stoveGlow.visible = kind === "road";
      Rm.caseLight.intensity = kind === "museum" ? 4 : 0; Rm.drift(t); }
    // ---------------- teams and loose dogs ----------------
    for (const [k, tm] of Object.entries(this.teams)) { const q = st.teams?.find((x) => x.k === k); tm.g.visible = !!q; if (q) tm.pose(q.path, (x, z) => groundAt(set, x, z), q.s0, t + (q.t0 ?? 0), q.gait, q.tip ?? 0, q.gang ?? true); }
    for (const l of this.loose.values()) for (const d of l) d.g.visible = false;
    const used = new Map<string, number>();
    for (const q of st.dogs ?? []) { const key = q.coat + (q.harness ? "H" : ""), k = used.get(key) ?? 0; used.set(key, k + 1); const d = this.dogOf(q.coat, k, !!q.harness);
      d.g.visible = true; d.g.position.set(...q.p); d.g.rotation.set(0, q.a - Math.PI / 2, q.roll ?? 0); d.g.scale.setScalar(q.s ?? 1); d.pose({ gait: q.gait as Gait, phase: q.phase ?? t * 1.9, head: q.head, tail: q.tail, pant: q.pant }); }
    // ---------------- cards, puffs, snow ----------------
    this.news.hide(); (st.cards ?? []).forEach((cd, i) => this.news.put(i, cd.p, cam, cd.spin, cd.s));
    this.vial.visible = !!st.vial; if (st.vial) { this.vial.position.set(...st.vial); this.vial.rotation.z = 0.25; this.vial.scale.setScalar(1.8); }
    this.lantern.visible = !!st.lantern; if (st.lantern) { this.lantern.position.set(...st.lantern); this.lanternL.intensity = 7 * flick(7); }
    this.puffs.forEach((s, i) => { const pf = st.puffs?.[i]; s.visible = !!pf; if (pf) { s.position.set(...pf.p); s.scale.setScalar(pf.s); const m2 = s.material as THREE.SpriteMaterial; m2.color.setRGB(...pf.c); m2.opacity = pf.a; m2.rotation = i * 1.7; m2.blending = pf.add ? THREE.AdditiveBlending : THREE.NormalBlending; } });
    { const k = st.snow ?? 0; this.snow.visible = k > 0;
      if (k > 0) { const n = Math.round(this.NS * Math.min(1, k)), a = this.snow.geometry.attributes.position.array as Float32Array, w = st.wind ?? [3, 0], box = [36, 16, 36], fall = 1.4 + 2 * k;
        const cx = cam.position.x, cy = cam.position.y, cz = cam.position.z, fw = cam.getWorldDirection(new THREE.Vector3());
        const ox = cx + fw.x * 14 - box[0] / 2, oy = cy - box[1] / 2 + 2, oz = cz + fw.z * 14 - box[2] / 2;
        for (let i = 0; i < this.NS; i++) { if (i >= n) { a[i * 3 + 1] = -9999; continue; } const b = this.snowBase;
          const mod = (v: number, m: number) => ((v % m) + m) % m;
          a[i * 3] = ox + mod(b[i * 3] * box[0] + w[0] * t * (1 + b[i * 3 + 1]) + 0.6 * Math.sin(t * 2 + i) - ox, box[0]);
          a[i * 3 + 1] = oy + mod(b[i * 3 + 1] * box[1] - fall * t * (0.7 + 0.6 * b[i * 3 + 2]) - oy, box[1]);
          a[i * 3 + 2] = oz + mod(b[i * 3 + 2] * box[2] + w[1] * t * (1 + b[i * 3]) - oz, box[2]); }
        this.snow.geometry.attributes.position.needsUpdate = true; (this.snow.material as THREE.PointsMaterial).size = 0.06 + 0.05 * k; (this.snow.material as THREE.PointsMaterial).opacity = Math.min(0.95, 0.5 + 0.5 * k); } }

    // ---- cast ----
    this.frustum.setFromProjectionMatrix(this.m4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    const right = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0);
    const lightA = Math.round(Math.atan2(-sunDir.y, sunDir.dot(right)) / (Math.PI / 4)) * (Math.PI / 4);
    const blink = (seed: number) => { const n2 = Math.floor((t + seed * 0.37) / 2.3), ph = (t + seed * 0.37) - n2 * 2.3; return ph < 0.13 ? 1 : 0; };
    const people = (st.people ?? []).map((q0) => { const w = OUT[q0.who] ?? OUT.man; return { q: w.o.moustache && q0.expr === "shock" ? { ...q0, expr: "nervous" as const } : q0, w }; });
    this.lastPeople = people.map(({ q }) => ({ back: backTo(q, cam), name: q.who, p: (q.mode === "sit" ? [q.p[0], q.p[1] - 0.8, q.p[2]] : q.p) as V3, low: !!q.low, extra: !!q.extra || !!q.side, s: q.s ?? (OUT[q.who]?.o.build === "kid" ? 0.72 : 1), bg: !!q.extra }));
    const key = st.key ?? [focus.x, focus.y + 2.2, focus.z - 1.5] as V3;
    let ai = 0;
    for (const { q, w } of people) {
      if (!this.frustum.intersectsSphere(this.sph.set(this.v.set(q.p[0], q.p[1] + 1.1, q.p[2]), 3.5))) continue;
      const d = cam.position.distanceTo(this.v.set(q.p[0], q.p[1] + 1.2, q.p[2]));
      const [cw, ch, kk] = tier(d), act = this.actor(ai++), bl = blink(w.seed), ks = q.s ?? (w.o.build === "kid" ? 0.72 : 1);
      const o3 = V(...q.p), nx = cam.position.x - q.p[0], nz2 = cam.position.z - q.p[2], nl2 = Math.hypot(nx, nz2) || 1, n3 = V(nx / nl2, 0, nz2 / nl2), crs = V(n3.z, 0, -n3.x);
      const onCard = (wp: THREE.Vector3): [number, number] => { const dir = wp.clone().sub(cam.position), tt = o3.clone().sub(cam.position).dot(n3) / dir.dot(n3), pc = cam.position.clone().addScaledVector(dir, tt); return [pc.clone().sub(o3).dot(crs) / ks, (pc.y - q.p[1]) / ks]; };
      const mirror = !!q.side && (q.side.mirror !== (right.x < 0));
      // a card always turns to the lens, so someone who faces away from the camera gets the back view (bridge/toon.ts)
      const back = backTo(q, cam);
      const lt = mirror ? Math.PI - lightA : lightA;
      if (q.side) {
        const ph = Math.round(q.side.phase * 16) / 16, cw3 = q.side.carry, cy = cw3 ? onCard(V(...cw3)) : null, carry = cy ? [300 + (mirror ? -cy[0] : cy[0]) / SUc, 975 - cy[1] / SUc] as [number, number] : undefined;
        const kkey = `S|${w.key}|${q.expr}|${ph}|${bl}|${lt.toFixed(2)}|${carry ? carry.map((x) => Math.round(x / 12)).join(",") : ""}|${q.side.stride ?? 0.8}`;
        act.r = this.pool.req(kkey, cw, ch, kk, (p: Pen) => bodySide(p, w.o, { mode: "march", phase: ph, expr: q.expr, blink: bl, stride: q.side!.stride ?? 0.8, stomp: 0.4, light: lt, seed: w.seed, carry }));
      } else {
        let hr: [number, number] | undefined, hl: [number, number] | undefined;
        const give = (hc: [number, number]) => { if ((hc[0] >= 0 && !hr) || hl) hr = hc; else hl = hc; };
        for (const hwp of q.hw ?? []) give(onCard(V(...hwp)));
        const hk = hr || hl ? [hr, hl].flat().map((x) => (x ?? 9).toFixed(2)).join(",") : "";
        const kkey = `F|${w.key}|${q.expr}|${q.look ?? 0}|${(q.headTilt ?? 0).toFixed(2)}|${q.facing ?? 0}|${bl}|${q.wave ?? "-"}|${hk}|${q.march === undefined ? "" : Math.round(q.march * 12)}|${lt.toFixed(2)}|${q.mode ?? ""}|${back ? "B" : ""}`;
        const hands = hr || hl ? { r: hr ? [300 + hr[0] / SUc, 975 - hr[1] / SUc] as [number, number] : undefined, l: hl ? [300 + hl[0] / SUc, 975 - hl[1] / SUc] as [number, number] : undefined } : undefined;
        act.r = this.pool.req(kkey, cw, ch, kk, (p: Pen) => bodyFront(p, w.o, { mode: q.mode ?? (q.march === undefined ? "stand" : "march"), phase: q.march === undefined ? undefined : Math.round(q.march * 12) / 12, expr: q.expr, look: q.look ?? 0, headTilt: q.headTilt ?? 0, facing: q.facing ?? 0, blink: bl, wave: hands ? undefined : q.wave, hands, light: lt, seed: w.seed, back }));
      }
      act.mesh.visible = true;
      act.mesh.position.set(...q.p);
      act.mesh.rotation.set(0, Math.atan2(cam.position.x - q.p[0], cam.position.z - q.p[2]), q.tilt ?? 0);
      act.mesh.scale.set((mirror ? -1 : 1) * ks, ks, 1);
      act.mesh.castShadow = false; act.mesh.receiveShadow = false;
      act.caster.visible = !q.air; act.caster.position.set(...q.p); act.caster.scale.copy(act.mesh.scale);
      act.caster.rotation.set(0, L.sunI <= 0 || LAMPLIT.has(light) ? Math.atan2(key[0] - q.p[0], key[2] - q.p[2]) : Math.atan2(sunDir.x, sunDir.z), 0);
    }
    for (let i = ai; i < this.actors.length; i++) this.actors[i].mesh.visible = this.actors[i].caster.visible = false;
    // ---- contact shadows ----
    const cc = set === "room" ? "#2a2420" : "#8a92a8";
    let fi = 0;
    for (const { q } of people) {
      if (q.low || q.air || q.mode === "sit") continue;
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
    void ROOMS; void CASE;
    return focus;
  }
  /** framing checks for this frame (call right after update). Pure measurement, no drawing. */
  qa(st: St3, cam: THREE.PerspectiveCamera): string[] {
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
      // whoever the shot is about shows their face: the camera must not stand behind them
      if (q.back && !q.bg && head.frac > 0.02) out.push(`${q.name}: seen from behind (the camera is behind someone the shot is about; shoot from ahead or the side, or mark them extra)`);
    }
    const hidden = (from: THREE.Vector3, at: THREE.Vector3, slack: number) => { const dir = at.clone().sub(from), dist = dir.length();
      this.ray.set(from, dir.normalize()); this.ray.far = dist; this.ray.camera = cam; this.ray.layers.set(0); this.ray.layers.enable(NOINK);
      const hit = this.ray.intersectObject(this.root, true).find((h) => { const m = h.object as THREE.Mesh, mat = m.material as THREE.Material; if (!(m as THREE.Mesh).isMesh) return false; let o: THREE.Object3D | null = m; while (o) { if (!o.visible) return false; o = o.parent; }
        return !(Array.isArray(mat) ? false : mat.transparent || (mat as THREE.Material & { alphaTest?: number }).alphaTest > 0 || mat.colorWrite === false); });
      return hit && hit.distance < dist - slack ? dist - hit.distance : 0; };
    // anyone whose head is behind scenery (a snowbank, a wall) from the camera
    for (const q of this.lastPeople) {
      if (q.bg) continue;
      const hc = V(q.p[0], q.p[1] + 1.45 * q.s, q.p[2]); p.copy(hc).project(cam); if (p.z > 1 || Math.abs(p.x) > 1 || Math.abs(p.y) > 1) continue;
      const hd = hidden(cam.position, hc, 0.6); if (hd) out.push(`${q.name}: behind scenery (${hd.toFixed(1)} m in front of the face)`);
    }
    // the camera stays above the snow (terrain sheets are one-sided)
    if (st.set !== "room" && st.set !== "park") { const c = cam.position, g = groundAt(st.set, c.x, c.z); if (c.y < g + 0.25) out.push(`camera: under the ground (${(g - c.y).toFixed(1)} m)`); }
    for (const [name, at, r] of st.subjects ?? []) {
      const v3 = V(...at);
      p.copy(v3).project(cam);
      if (p.z > 1 || Math.abs(p.x) > 0.92 || Math.abs(p.y) > 0.9) { out.push(`${name}: not in shot`); continue; }
      if (p.y < -0.48 && Math.abs(p.x) < 0.6) out.push(`${name}: under the subtitles`);
      const hd = hidden(cam.position, v3, r); if (hd) out.push(`${name}: hidden behind something ${hd.toFixed(2)} m in front of it`);
    }
    return out;
  }
}
