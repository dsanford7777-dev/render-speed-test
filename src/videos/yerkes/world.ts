// The Yerkes world: three sets (ysets.ts), only the one in shot is switched on (and on the street, only the block in shot).
// Look: character look B (bridge/toon.ts) and the background rules: sets carry no ink line, every light has a source.
// People are flat cards with contact shadows only (no card shadows: seen edge-on they read as ruled lines or ghost figures).
// Posed per frame: people (standing, seated, walking in profile), held papers with ink-dot hands, the room's sign, the
// elevated car, the street car, the tube train, the growing piles of papers, the station's name boards.
import * as THREE from "three";
import { V, Kit } from "../bridge/build";
import { Pen, bodyFront, bodySide, fxContact, Outfit, sideSitUp } from "../bridge/toon";
import { LIGHTS, LOOK, LightPreset, WorldLook } from "../bridge/lights";
import { TONE, CHAR, untone } from "../bridge/shade";
import { NOINK } from "../bridge/ink";
import { Pool, Actor, Fx } from "../bridge/cast";
import { screenChecks, labelEchoes, QaPerson, Rect } from "../bridge/checks";
import { V3, FPS, SET, BLK, SUN, groundY, ROOM, CHI, STA, EASEL, TABLE, BENCH, PRISON, LOTS, WAL, SCAR } from "./place";
import { buildStreet, buildRoom, buildTube, StreetSet, RoomSet, TubeSet, RoomKind, BlockKey, TubeKind, WATERU, STA_AY } from "./ysets";
import { bondTex, newsTex, ledgerTex, sentenceTex, pardonTex, planTex, placardTex, deedTex, moneyTex, roundelTex, signTex, tileTex, rep } from "./cpaint";
import type { St3, CardKind, Person3 } from "./story";
import { ITEMS, CAPTION_MUTE, PLACARD_STICK } from "./story";
import { words } from "./timeline";
type Light = St3["light"];
/** is this person seen from behind? Their `heading` (the way they face, a yaw: 0 = +z) points away from the camera */
export const backTo = (q: Person3, cam: THREE.Camera) => { if (q.heading === undefined || q.side) return false;
  const dx = q.p[0] - cam.position.x, dz = q.p[2] - cam.position.z, d = Math.hypot(dx, dz) || 1; return (dx * Math.sin(q.heading) + dz * Math.cos(q.heading)) / d > 0.2; };

const D = LIGHTS.day;
const ROOMP = (sky: string, lit: [number, number, number] = [1.1, 1.06, 0.98]): LightPreset => ({ ...D, fogNear: 30, fogFar: 200, lit, shade: [0.38, 0.37, 0.38], lift: [0.05, 0.05, 0.06], charTint: [1.02, 0.98, 0.94], sideTint: [0.92, 0.9, 0.9], hemiI: 0.74, sunI: 0, sunCol: "#ffffff", sky, ground: "#6a5a48", fog: "#2a2420" });
const LP: Record<Light, LightPreset> = {
  // Philadelphia (the prison front, the quay): a clear autumn day
  philly: { ...D, fogNear: 200, fogFar: 1400, lit: [1.32, 1.26, 1.14], shade: [0.54, 0.52, 0.56], lift: [0.065, 0.065, 0.075], charTint: [1.02, 0.99, 0.95], sideTint: [0.9, 0.9, 0.94], hemiI: 0.72, sunI: 2.2, sunCol: "#fff2dc", sky: "#a8c6e2", ground: "#8a8478", fog: "#dcdcd4" },
  chicago: { ...D, fogNear: 220, fogFar: 1500, lit: [1.34, 1.28, 1.14], shade: [0.54, 0.52, 0.56], lift: [0.065, 0.065, 0.075], charTint: [1.02, 0.99, 0.95], sideTint: [0.9, 0.9, 0.94], hemiI: 0.72, sunI: 2.3, sunCol: "#fff2dc", sky: "#a2c4e2", ground: "#8a8478", fog: "#dedcd4" },
  // London: soft bright overcast, the shade lifted
  london: { ...D, fogNear: 240, fogFar: 1600, lit: [1.2, 1.18, 1.14], shade: [0.6, 0.6, 0.64], lift: [0.08, 0.08, 0.09], charTint: [1.0, 0.99, 0.97], sideTint: [0.92, 0.92, 0.95], hemiI: 0.9, sunI: 1.4, sunCol: "#f4f0e8", sky: "#c2cad2", ground: "#8a8478", fog: "#d8dad6" },
  // New York at night: the hotel's lit front and the street lamps; moonlight from the camera's side, shade kept blue-grey, lifted
  night: { ...D, fogNear: 160, fogFar: 900, lit: [0.95, 0.9, 0.92], shade: [0.42, 0.42, 0.52], lift: [0.06, 0.06, 0.09], charTint: [1.04, 0.98, 0.92], sideTint: [0.9, 0.9, 0.96], hemiI: 0.75, sunI: 1.1, sunCol: "#c8d0f0", sky: "#4a5a8a", ground: "#3a3a44", fog: "#1e2236" },
  broker: ROOMP("#d0d4c0"), court: ROOMP("#d8c8b0", [1.08, 1.02, 0.94]), cell: ROOMP("#e0e2e4", [1.1, 1.1, 1.08]), office: ROOMP("#e0c8b8", [1.12, 1.04, 0.96]), auction: ROOMP("#d0d4d8"), hotel: ROOMP("#ead8bc", [1.1, 1.02, 0.92]),
  dig: ROOMP("#c8a878", [1.14, 1.02, 0.86]), bakerloo: ROOMP("#e8dcc0"), picc: ROOMP("#e8dcc0"), hamp: ROOMP("#e8dcc0"), district: ROOMP("#e8dcc0"), empty: ROOMP("#d8ccb0", [1.02, 0.96, 0.88]),
};
const LK: WorldLook = LOOK.day;
const BG: Record<Light, string> = { philly: "#dcdcd4", chicago: "#dedcd4", london: "#d8dad6", night: "#1e2236", broker: "#2a2420", court: "#2a2420", cell: "#2a2420", office: "#2a2420", auction: "#2a2420", hotel: "#2a2420", dig: "#2a2420", bakerloo: "#2a2420", picc: "#2a2420", hamp: "#2a2420", district: "#2a2420", empty: "#2a2420" };
type SetKey = "street" | "room" | "tube";
const SETOF = (l: Light): SetKey => (["philly", "chicago", "london", "night"].includes(l) ? "street" : ["broker", "court", "cell", "office", "auction", "hotel"].includes(l) ? "room" : "tube");
const LAMPLIT = (l: Light) => SETOF(l) !== "street";
/** the street block a camera stands in (the nearest block's middle) */
const blockOf = (x: number): BlockKey => { const ks: [BlockKey, number][] = [["prison", BLK.PRISON], ["chi", BLK.CHI], ["quay", BLK.QUAY], ["lots", BLK.LOTS], ["waldorf", BLK.WALDORF]]; return ks.reduce((b, k) => (Math.abs(k[1] - x) < Math.abs(b[1] - x) ? k : b))[0]; };
const TILEBAND: Record<string, string> = { bakerloo: "#7a3a20", picc: "#2a3a7a", hamp: "#3a3a3a", district: "#2a5a3a", empty: "#7a3a20", dig: "#7a3a20" };

// ---------------- cast ----------------
type Who = { o: Outfit; seed: number; key: string };
const who = (o: Outfit, seed: number, key: string): Who => ({ o, seed, key });
const H = (o: Partial<Outfit>) => ({ noParting: true, hairTop: 0.15, browY: 15, browLevel: true, ...o });
export const OUT: Record<string, Who> = {
  // Yerkes: ONE look all through the film (Yerkes review 1, fault 3): a black frock coat, a red tie, a silk top hat, the same
  // face (seed 5002) and the same dark grey-brown moustache and hair, from 1871 to 1905. In prison: the same face and
  // moustache, bare-headed, in prison grey.
  yerkes: who({ jacket: "#22222a", pants: "#34343c", boots: "#141418", hat: "tophat", cap: "#18181c", hatLevel: true, browUnderBrim: true, buttons: "#22222a", skin: "#eec4a0", hair: "#5e4c40", moustache: "#5e4c40", shirt: "#f4f0e6", tie: "#8a1e22" } as Outfit, 5002, "yerkes"),
  convict: who(H({ jacket: "#8a8478", pants: "#7a746a", boots: "#2a2420", hat: "hair", hair: "#5e4c40", browCol: "#4a3a30", moustache: "#5e4c40", buttons: "#8a8478", skin: "#eec4a0", shirt: "#d8d2c4" }) as Outfit, 5002, "convict"),
  // a client buying the city's bonds (1871): a brown coat, a bowler-like dark hat is avoided; bare light-brown hair
  client: who(H({ jacket: "#6a4a32", pants: "#4a4038", boots: "#2a1e18", hat: "hair", hair: "#8a6a44", browCol: "#6a4a2a", buttons: "#6a4a32", skin: "#f0caa4", shirt: "#ece4d2" }) as Outfit, 5011, "client"),
  // a clerk with the evening paper: a green jacket (fix 4: white shirt-sleeves read as flaps beside the paper, no hands)
  clerk: who(H({ jacket: "#3e5a3a", pants: "#4a4440", boots: "#2a1e18", hat: "hair", hair: "#5a3a24", browCol: "#4a2e1e", buttons: "#d8c090", skin: "#f2cca8", shirt: "#f2eee4" }) as Outfit, 5012, "clerk"),
  // the city's treasury man with the ledger: a grey coat, spectacles, grey-brown hair
  official: who(H({ jacket: "#5a5e66", pants: "#4a4e56", boots: "#1e1e22", hat: "hair", hair: "#6a5a4a", browCol: "#5a4a3a", glasses: true, buttons: "#5a5e66", skin: "#eec6a2", shirt: "#ece8de", tie: "#2a2a30" }) as Outfit, 5013, "official"),
  // the judge: a black robe, white hair in mid grey, a white collar
  judge: who(H({ jacket: "#26262e", pants: "#26262e", boots: "#141418", hat: "hair", hair: "#8e8a86", browCol: "#6a6662", buttons: "#26262e", skin: "#eec4a0", shirt: "#f4f4f0", sleeve: "#4a4a58" }) as Outfit, 5014, "judge"),
  // protesters in Chicago (1890s): a workman in a flat cap and a brown coat; a woman in a dark green jacket and skirt
  worker1: who({ jacket: "#6a5038", pants: "#4a4440", boots: "#2a1e18", hat: "cap", cap: "#4a4a52", browLow: true, buttons: "#6a5038", skin: "#e8bc96", hair: "#3a2a1e", moustache: "#3a2a1e" } as Outfit, 5021, "worker1"),
  worker2: who(H({ jacket: "#2e4a3a", pants: "#3a3a44", boots: "#2a1e18", hat: "hair", hair: "#6a3a24", browCol: "#5a3020", buttons: "#c8b080", skin: "#f2cca8", shirt: "#ece4d2" }) as Outfit, 5022, "worker2"),
  // the London engineer: a tweed-brown suit, a flat cap, a fair moustache
  engineer: who({ jacket: "#7a6448", pants: "#5a4a3a", boots: "#2a1e18", hat: "cap", cap: "#6a5a44", browLow: true, buttons: "#7a6448", skin: "#f0c8a4", hair: "#a88a5a", moustache: "#a88a5a", shirt: "#ece4d2", tie: "#2a3a5a" } as Outfit, 5031, "engineer"),
  // tunnel navvies: waistcoats over shirts, flat caps (blue-grey, brown), one with a lamp
  navvy1: who({ jacket: "#4a4e5a", pants: "#3e3a36", boots: "#2a1e18", hat: "cap", cap: "#3a3e4a", browLow: true, buttons: "#4a4e5a", skin: "#e8bc96", hair: "#2a2018", moustache: "#2a2018", shirt: "#d8d0c0", sleeve: "#d8d0c0" } as Outfit, 5041, "navvy1"),
  // (fix 5: his brown jacket and cap matched the engineer's) a rust-red waistcoat and a dark grey cap
  navvy2: who({ jacket: "#8a3e2a", pants: "#4a4440", boots: "#2a1e18", hat: "cap", cap: "#3e3e44", browLow: true, buttons: "#6a4a2e", skin: "#f0caa4", hair: "#7a5434", shirt: "#e2d8c4", sleeve: "#e2d8c4" } as Outfit, 5042, "navvy2"),
  // the Waldorf's doorman: a maroon greatcoat with brass buttons, his peaked cap held in his hands (bare grey-brown hair)
  doorman: who(H({ jacket: "#5a1e2a", pants: "#2a2a30", boots: "#141418", hat: "hair", hair: "#5a4a3a", browCol: "#4a3a2a", buttons: "#d8b24a", skin: "#eec6a2" }) as Outfit, 5051, "doorman"),
  // the auctioneer and two bidders (1910): a grey frock coat; a dark blue coat; a woman in plum
  // (fix 5: a black suit, a red tie and a brown moustache read as Yerkes selling his own estate) a tan coat, a green tie, a bald
  // grey head, clean-shaven
  auctioneer: who(H({ jacket: "#9a8460", pants: "#5a5040", boots: "#2a1e18", hat: "balding", hair: "#9a9690", browCol: "#7a7672", buttons: "#9a8460", skin: "#f0caa4", shirt: "#f2eee4", tie: "#2a5a3a" }) as Outfit, 5061, "auctioneer"),
  bidder1: who(H({ jacket: "#2a3450", pants: "#3a3a44", boots: "#1e1e22", hat: "hair", hair: "#8a6a44", browCol: "#6a4a2a", buttons: "#2a3450", skin: "#f2cca8", shirt: "#ece4d2" }) as Outfit, 5062, "bidder1"),
  bidder2: who(H({ jacket: "#3e6a7a", pants: "#3a4a52", boots: "#1e1e22", hat: "hair", hair: "#b0905a", browCol: "#8a6a3a", buttons: "#3e6a7a", skin: "#f0caa4", shirt: "#ece4d2" }) as Outfit, 5063, "bidder2"),
  // the platform guard (1906): a dark navy uniform, a peaked cap, a brass whistle cord
  guard: who({ jacket: "#22304a", pants: "#22304a", boots: "#141418", hat: "visor", cap: "#1e2a40", band: "#1e2a40", buttons: "#d8b24a", skin: "#f0caa4", hair: "#5a3a24", moustache: "#5a3a24", whistle: "#d8b24a" } as Outfit, 5071, "guard"),
  // passengers (1906): a woman in a blue coat; a man in a brown overcoat with bare fair hair
  pass1: who(H({ jacket: "#3a5a8a", pants: "#2e3a52", boots: "#1e1e22", hat: "hair", hair: "#5a3a24", browCol: "#4a2e1e", buttons: "#3a5a8a", skin: "#f2cca8", dress: "#2e3a52" }) as Outfit, 5081, "pass1"),
  pass2: who(H({ jacket: "#7a5a3a", pants: "#4a4440", boots: "#2a1e18", hat: "hair", hair: "#b0905a", browCol: "#8a6a3a", buttons: "#7a5a3a", skin: "#eec6a2", shirt: "#ece4d2" }) as Outfit, 5082, "pass2"),
  // a prison guard at Eastern State (1872): a dark grey-blue tunic, a peaked cap, a ring of keys (brass buttons)
  pguard: who({ jacket: "#3e4652", pants: "#3a3e46", boots: "#1a1a1e", hat: "visor", cap: "#2e343e", band: "#2e343e", buttons: "#c8a050", skin: "#eec6a2", hair: "#4a3424", moustache: "#4a3424" } as Outfit, 5091, "pguard"),
  // the street-railway owner who sells to Yerkes (1880s): a brown suit, a bowler-less bare head with grey side hair, mutton chops
  // (fix 5: his flat grey beard read as a cloth face mask) clean chin, a grey moustache, a bald crown, an olive suit
  seller: who(H({ jacket: "#56603e", pants: "#4a4a3a", boots: "#2a1e18", hat: "balding", hair: "#8e8a86", browCol: "#6a6662", moustache: "#8e8a86", buttons: "#56603e", skin: "#f0c8a4", shirt: "#ece4d2", tie: "#7a2a4a" }) as Outfit, 5092, "seller"),
  // the syndicate man who buys him out (1899): a light grey suit, fair hair, spectacles
  // (fix 5: grey suit and round glasses read as the treasury man of 1871) a navy coat, a dark fedora, a ginger moustache, no glasses
  buyer: who({ jacket: "#26385a", pants: "#2a2e3a", boots: "#1e1e22", hat: "fedora", cap: "#3a2e26", buttons: "#c8b080", skin: "#f2cca8", hair: "#a8562a", moustache: "#a8562a", shirt: "#ece8de", tie: "#c89a3a" } as Outfit, 5093, "buyer"),
  // a third protester: an older man in a dark brown coat and a grey cap
  worker3: who({ jacket: "#2e3e52", pants: "#3a3a40", boots: "#2a1e18", hat: "cap", cap: "#6a6a70", browLow: true, buttons: "#4a3a2e", skin: "#eec4a0", hair: "#8e8a86", moustache: "#8e8a86" } as Outfit, 5094, "worker3"),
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
  put(k: number, p: V3, cam: THREE.Camera, spin: number, s: number, flat: boolean) { const m = this.list[k]; if (!m) return; m.visible = true; m.position.set(...p);
    if (flat) m.quaternion.setFromEuler(new THREE.Euler(-Math.PI / 2, 0, spin)); else { m.quaternion.copy(cam.quaternion); m.rotateZ(spin); } m.scale.setScalar(s); }
}
export const CARD_SIZE: Record<CardKind, [number, number]> = { bond: [0.3, 0.385], news: [0.36, 0.46], ledger: [0.3, 0.385], sentence: [0.3, 0.385], pardon: [0.3, 0.385], plan: [0.62, 0.484], placard: [0.9, 0.6], deed: [0.3, 0.385], money: [0.26, 0.171] };

export class YkWorld {
  root = new THREE.Group();
  private pool = new Pool();
  private actors: Actor[] = []; private fxs: Fx[] = [];
  private hemi: THREE.HemisphereLight; private sun: THREE.DirectionalLight;
  private fog = new THREE.Fog("#2a2024", 80, 600); private bg = new THREE.Color();
  private street: StreetSet; private room: RoomSet; private tube: TubeSet;
  private cards: Record<CardKind, CardPool>;
  private grips: THREE.Mesh[] = []; private roomSign: THREE.Mesh; private stick: THREE.Mesh; private gavel: THREE.Group; private lampProp: THREE.Group; private rug: THREE.Mesh; private barge: THREE.Group;
  private labels = ITEMS(); private echoes = labelEchoes(ITEMS(), words().map((w) => ({ w: w.w, f: Math.round(w.s * FPS) })), (f) => CAPTION_MUTE.some(([a, b]) => f >= a && f < b));
  private lastPeople: { back: boolean; name: string; p: V3; low: boolean; extra: boolean; s: number; mode?: string; seated: boolean; holds: boolean }[] = [];
  private ray = new THREE.Raycaster(); private flatSun = false;
  private frustum = new THREE.Frustum(); private m4 = new THREE.Matrix4(); private sph = new THREE.Sphere(); private v = new THREE.Vector3();

  constructor(kit: Kit) {
    void kit; const R = this.root;
    this.hemi = new THREE.HemisphereLight("#ffe9d0", "#5c4a44", 0.6);
    this.sun = new THREE.DirectionalLight("#fff0d6", 2.4);
    this.sun.castShadow = true; this.sun.shadow.mapSize.set(4096, 4096);
    R.add(this.hemi, this.sun, this.sun.target);
    this.street = buildStreet(); this.room = buildRoom(); this.tube = buildTube();
    R.add(this.street.group, this.room.group, this.tube.group);
    for (const g of [this.room.group, this.tube.group]) g.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) m.receiveShadow = false; });
    { const gm2 = new THREE.MeshBasicMaterial({ color: "#120c16" }); for (let i = 0; i < 8; i++) { const m = new THREE.Mesh(new THREE.CircleGeometry(1, 20), gm2); m.visible = false; m.layers.set(NOINK); m.renderOrder = 3; R.add(m); this.grips.push(m); } }
    const tx: Record<CardKind, () => THREE.Texture> = { bond: bondTex, news: newsTex, ledger: ledgerTex, sentence: sentenceTex, pardon: pardonTex, plan: planTex, placard: placardTex, deed: deedTex, money: moneyTex };
    this.cards = Object.fromEntries((Object.keys(tx) as CardKind[]).map((k) => [k, new CardPool(R, tx[k](), 2, CARD_SIZE[k][0], CARD_SIZE[k][1], NOINK)])) as Record<CardKind, CardPool>;
    this.roomSign = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshLambertMaterial({ color: "#ffffff" })); this.roomSign.rotation.y = Math.PI; this.roomSign.layers.set(NOINK); this.roomSign.visible = false; R.add(this.roomSign);
    // the placard's stick: from under the placard down past the holder's hands
    this.stick = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1, 6), new THREE.MeshLambertMaterial({ color: "#7a5a3a" })); this.stick.visible = false; this.stick.layers.set(NOINK); R.add(this.stick);
    // the auctioneer's gavel (a head on a handle), the navvy's oil lamp (a brass body, a glowing glass)
    this.gavel = new THREE.Group(); { const wd = new THREE.MeshLambertMaterial({ color: "#5a3a22" }); const hd = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.16, 12), wd); hd.rotation.z = Math.PI / 2; hd.position.y = 0.17; const hl = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.3, 8), wd); hl.position.y = 0.02; this.gavel.add(hd, hl); }
    this.gavel.visible = false; this.gavel.traverse((o) => o.layers.set(NOINK)); R.add(this.gavel);
    this.lampProp = new THREE.Group(); { const br = new THREE.MeshLambertMaterial({ color: "#b8903e" }); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.08, 12), br); const gl = new THREE.Mesh(new THREE.SphereGeometry(0.065, 12, 10), new THREE.MeshBasicMaterial({ color: "#ffe6a0" })); gl.position.y = 0.09; const tp = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.06, 0.05, 12), br); tp.position.y = 0.16; const hd = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.008, 6, 16, Math.PI), br); hd.position.y = 0.2; this.lampProp.add(b, gl, tp, hd); }
    this.lampProp.visible = false; this.lampProp.traverse((o) => o.layers.set(NOINK)); R.add(this.lampProp);
    // (fix 4) a coal lighter (a black hull, a tan rubbing strake, heaped coal): fill the river under Lots Road
    { const G = new THREE.Group(), L = (c: string) => new THREE.MeshLambertMaterial({ color: c });
      for (const [dz, dx] of [[0, 0]]) {
        const hull = new THREE.Shape(); hull.moveTo(-12, -0.6); hull.lineTo(10.5, -0.6); hull.lineTo(12.5, 1.6); hull.lineTo(-12.3, 1.6); hull.lineTo(-12, -0.6);
        const hg = new THREE.ExtrudeGeometry(hull, { depth: 5.2, bevelEnabled: false }); hg.translate(dx, 0, dz - 2.6); G.add(new THREE.Mesh(hg, L("#3a2a22")));
        const wale = new THREE.BoxGeometry(24.4, 0.3, 5.3); wale.translate(dx + 0.2, 1.4, dz); G.add(new THREE.Mesh(wale, L("#b89a60")));
        for (const hx of [-7, 0, 7]) { const heap = new THREE.ConeGeometry(1, 1, 12, 1); heap.scale(3.6, 2.2, 2.3); heap.translate(dx + hx, 1.6 + 1.1, dz); G.add(new THREE.Mesh(heap, L("#5a5a62"))); } }
      this.barge = G; G.visible = false; R.add(G); }
    // (fix 3) a patterned oval rug for room shots, so the floor in front of the people is not bare boards (Clark fix 5)
    { const cv = document.createElement("canvas"); cv.width = 1024; cv.height = 640; const g = cv.getContext("2d")!; const cx = 512, cy = 320;
      // a quiet braided oval: a wide deep-red field, a navy band and a dull gold band at the rim, a small medallion
      g.fillStyle = "#2f3346"; g.beginPath(); g.ellipse(cx, cy, 506, 314, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#8a6a40"; g.beginPath(); g.ellipse(cx, cy, 466, 288, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#5e2a25"; g.beginPath(); g.ellipse(cx, cy, 446, 274, 0, 0, Math.PI * 2); g.fill();
      let sd = 12345; const rnd = () => ((sd = (sd * 1103515245 + 12345) % 2147483648) / 2147483648);
      for (let i = 0; i < 900; i++) { const t = rnd() * Math.PI * 2, r = Math.sqrt(rnd()) * 0.95; g.fillStyle = rnd() < 0.5 ? "rgba(0,0,0,0.06)" : "rgba(255,220,180,0.05)"; g.fillRect(cx + Math.cos(t) * 440 * r, cy + Math.sin(t) * 270 * r, 10, 6); }
      g.fillStyle = "#7a3a2c"; g.beginPath(); g.ellipse(cx, cy, 150, 92, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#8a6a40"; g.beginPath(); g.ellipse(cx, cy, 60, 37, 0, 0, Math.PI * 2); g.fill();
      for (let a = 0; a < 48; a++) { const t = (a / 48) * Math.PI * 2; g.fillStyle = "#3a3e54"; g.beginPath(); g.ellipse(cx + Math.cos(t) * 486, cy + Math.sin(t) * 301, 9, 6, t, 0, Math.PI * 2); g.fill(); }
      const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8;
      this.rug = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshLambertMaterial({ map: tx, transparent: true, alphaTest: 0.5 })); this.rug.rotation.x = -Math.PI / 2; this.rug.layers.set(NOINK); this.rug.visible = false; R.add(this.rug);
      // an oval: the canvas corners are cut by an alpha mask
      const cm = document.createElement("canvas"); cm.width = 256; cm.height = 160; const gm = cm.getContext("2d")!; gm.fillStyle = "#000"; gm.fillRect(0, 0, 256, 160); gm.fillStyle = "#fff"; gm.beginPath(); gm.ellipse(128, 80, 127, 79, 0, 0, Math.PI * 2); gm.fill();
      (this.rug.material as THREE.MeshLambertMaterial).alphaMap = new THREE.CanvasTexture(cm); }
  }

  private actor(i: number) { while (this.actors.length <= i) this.actors.push(new Actor(this.root)); return this.actors[i]; }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }

  /** pose the world for shot `id` (spec st) at frame f */
  update(_id: number, st: St3, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const light: Light = st.light, L = LP[light], set = SETOF(light);
    const c = st.cam;
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll);
    cam.fov = c.fov; cam.near = set !== "street" || st.closeup ? 0.02 : 0.08; cam.far = 4000; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const focus = V(...(st.focus ?? c.look)), dist = cam.position.distanceTo(focus);
    cam.layers.enable(NOINK);
    WATERU.uT.value = f / FPS;
    // ---- lights ----
    const sunDir = this.v.set(...(st.sun ?? SUN)).normalize().clone();
    this.hemi.color.set(L.sky); this.hemi.groundColor.set(L.ground); this.hemi.intensity = L.hemiI;
    this.sun.color.set(L.sunCol); this.sun.intensity = L.sunI;
    // (fix 5) the sun always casts (the room and tube sets take no shadows instead): switching castShadow off for a room and on
    // again for the street left the night hotel unlit for five frames in one render tab (Yerkes-20261213-0118, f1283-1287)
    this.sun.castShadow = true;
    // (fix 5, second pass) Lots Road's shots: no set mesh takes the sun's shadow map (the shadow box ended across the far station
    // and drew a pale see-through wedge over its roof, front and chimneys); people's shadows are discs and do not need it
    { const fs = !!st.flatSun; if (fs !== this.flatSun) { this.flatSun = fs; this.street.group.traverse((o) => { const m = o as THREE.Mesh; if (!m.isMesh) return;
      if (m.userData.rs0 === undefined) m.userData.rs0 = m.receiveShadow; m.receiveShadow = fs ? false : (m.userData.rs0 as boolean); }); } }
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
    this.street.group.visible = set === "street"; this.room.group.visible = set === "room"; this.tube.group.visible = set === "tube";
    if (set === "street") { const bk = blockOf(c.pos[0]); for (const [k, g] of Object.entries(this.street.blocks)) g.visible = k === bk;
      const el = this.street.elCar; el.visible = !!st.el; if (st.el) el.position.set(BLK.CHI + st.el.x, CHI.elY + 0.12, CHI.elZ);
      const sc2 = this.street.streetCar; sc2.visible = !!st.scar; if (st.scar) sc2.position.set(BLK.CHI + st.scar.x, 0, st.scar.z ?? CHI.carZ);
      this.street.gateLeaves.visible = !st.gateOpen;
      { const sg = st.prSign ?? 1, sm = this.street.prSign.material as THREE.MeshLambertMaterial; this.street.prSign.visible = sg > 0.01; sm.opacity = sg; sm.depthWrite = sg > 0.99; } }
    if (set === "room") { const Rm = this.room, kind = light as RoomKind;
      for (const [k, g] of Object.entries(Rm.dress)) g.visible = k === kind;
      Rm.win.intensity = 7; Rm.lamp.intensity = 4;
      Rm.stack.forEach((m, i) => { const hgt = 0.02 + (st.stack ?? 0) * (0.22 + 0.08 * i); m.scale.set(1, hgt, 1); }); }
    if (set === "tube") { const T = this.tube, kind = light as TubeKind;
      T.tunnel.visible = kind === "dig"; T.station.visible = kind !== "dig";
      for (const [k, g] of Object.entries(T.boards)) { g.visible = k === kind && !st.noBoards; const hb = st.hideBoards; g.children.forEach((m) => (m.visible = !(hb && (!hb.wall || m.name === hb.wall) && m.position.z >= hb.z0 && m.position.z <= hb.z1))); }
      T.band.color.set(TILEBAND[kind] ?? "#7a3a20"); void tileTex; void rep;
      T.lamps.forEach((l) => (l.intensity = 6));
      T.train.visible = !!st.train; if (st.train) T.train.position.set(SET.tube[0] + STA.x - 1.0, 0, st.train.z);
      T.loco.visible = !!st.loco; if (st.loco) T.loco.position.set(SET.tube[0] + STA.x - 1.0, 0, st.loco.z);
      T.lift.visible = !!st.liftRail; if (st.liftRail) { const [a, b] = st.liftRail, va = V(...a), vb = V(...b); T.lift.position.copy(va); T.lift.lookAt(vb); T.lift.scale.set(1, 1, va.distanceTo(vb)); }
      T.crail.visible = !!st.crail; if (st.crail) { const [z0, z1] = st.crail, Lc = Math.max(0.1, z1 - z0); T.crail.position.set(SET.tube[0] + STA.x - 1.0, 0, z0); T.crail.scale.set(1, 1, Lc);
        const pots = T.crail.getObjectByName("pots")!; pots.scale.set(1, 1, 1 / Lc); pots.children.forEach((m) => (m.visible = m.position.z <= Lc)); }
      T.roundel.visible = !!st.roundel; if (st.roundel) { const r0 = st.roundel; T.roundel.position.set(...r0); T.roundel.rotation.set(0, Math.PI, 0);
        const top = STA_AY + Math.sqrt(Math.max(0, STA.r * STA.r - (r0[0] - SET.tube[0] - STA.x) ** 2)) - 0.1, len = Math.max(0.05, top - r0[1] - 0.7);
        T.roundel.children.filter((o) => o.name === "rod").forEach((o) => { o.scale.set(1, len, 1); o.position.y = 0.7 + len / 2; }); } }
    { const rs = st.roomSign; this.roomSign.visible = !!rs; if (rs) { const m = this.roomSign.material as THREE.MeshLambertMaterial; const tx = signTex(rs.text, rs.sub ?? "", rs.bg ?? "#2a3a2e", rs.fg ?? "#f2e6c4", 1536, rs.sub ? 420 : 320);
        if (m.map !== tx) { m.map = tx; m.needsUpdate = true; } this.roomSign.position.set(...rs.p); this.roomSign.rotation.y = rs.rotY ?? Math.PI; this.roomSign.scale.set(rs.w, rs.w * (rs.sub ? 420 : 320) / 1536, 1); } }
    // ---------------- props ----------------
    for (const p of Object.values(this.cards)) p.hide();
    const cn: Record<string, number> = {};
    for (const cd of st.cards ?? []) { const k = cn[cd.kind] ?? 0; cn[cd.kind] = k + 1; this.cards[cd.kind].put(k, cd.p, cam, cd.spin, cd.s, !!cd.flat); }
    this.grips.forEach((m, i) => { const q = st.grips?.[i]; m.visible = !!q; if (!q) return; m.position.set(...q); m.quaternion.copy(cam.quaternion); m.translateZ(0.012); m.scale.setScalar(0.026); });
    // the placard's stick runs down from the middle of its lower edge along the placard's own down axis (a placard held at a lean
    // leans its stick with it), PLACARD_STICK long
    { const pc = st.cards?.find((x) => x.kind === "placard"); this.stick.visible = !!pc; if (pc) { this.stick.quaternion.copy(cam.quaternion); this.stick.rotateZ(pc.spin);
      const dn = V(0, -1, 0).applyQuaternion(this.stick.quaternion); this.stick.position.set(...pc.p).addScaledVector(dn, 0.3 * pc.s + PLACARD_STICK / 2); this.stick.position.addScaledVector(cam.getWorldDirection(this.v), 0.02); this.stick.scale.set(1, PLACARD_STICK, 1); } }
    this.gavel.visible = !!st.gavel; if (st.gavel) { this.gavel.position.set(...st.gavel.p); this.gavel.rotation.set(0, 0, st.gavel.tilt ?? 0); }
    this.lampProp.visible = !!st.lamp; if (st.lamp) this.lampProp.position.set(...st.lamp);
    this.barge.visible = !!st.barge; if (st.barge) { this.barge.position.set(...st.barge.p); this.barge.rotation.y = st.barge.rotY ?? 0; this.barge.scale.setScalar(st.barge.s ?? 1); }
    this.rug.visible = !!st.rug; if (st.rug) { this.rug.position.set(st.rug.p[0], 0.006, st.rug.p[2]); this.rug.scale.set(st.rug.w, st.rug.d, 1); this.rug.rotation.z = st.rug.rot ?? 0; }
    const riders: Person3[] = [];
    // ---- cast ----
    this.frustum.setFromProjectionMatrix(this.m4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    const right = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0);
    const lightA = Math.round(Math.atan2(-sunDir.y, sunDir.dot(right)) / (Math.PI / 4)) * (Math.PI / 4);
    const people = [...(st.people ?? []), ...riders].map((q0) => { const w = OUT[q0.who] ?? OUT.man; return { q: q0, w }; });
    this.lastPeople = people.map(({ q }) => ({ back: backTo(q, cam), name: q.who, p: (q.side?.sit ? [q.p[0], q.p[1] - sideSitUp((OUT[q.who] ?? OUT.man).o) * SUc, q.p[2]] : q.mode === "sit" ? [q.p[0], q.p[1] - 0.52, q.p[2]] : q.mode === "kneel" || q.mode === "kneel2" ? [q.p[0], q.p[1] - (q.mode === "kneel2" ? 0.48 : 0.4), q.p[2]] : q.p) as V3, low: !!q.low || !!q.ride, extra: !!q.extra || !!q.side || !!q.ride, s: q.s ?? 1, mode: q.mode, seated: !!q.seated, holds: !!q.hw?.length || !!q.side?.carry }));
    let ai = 0;
    for (const { q, w } of people) {
      if (!this.frustum.intersectsSphere(this.sph.set(this.v.set(q.p[0], q.p[1] + 1.1, q.p[2]), 3.5))) continue;
      const d = cam.position.distanceTo(this.v.set(q.p[0], q.p[1] + 1.2, q.p[2]));
      const [cw, ch, kk] = tier(d), act = this.actor(ai++), bl = 0, ks = q.s ?? 1;
      const o3 = V(...q.p), nx = cam.position.x - q.p[0], nz2 = cam.position.z - q.p[2], nl2 = Math.hypot(nx, nz2) || 1, n3 = V(nx / nl2, 0, nz2 / nl2), crs = V(n3.z, 0, -n3.x);
      const onCard = (wp: THREE.Vector3): [number, number] => { const dir = wp.clone().sub(cam.position), tt = o3.clone().sub(cam.position).dot(n3) / dir.dot(n3), pc = cam.position.clone().addScaledVector(dir, tt); return [pc.clone().sub(o3).dot(crs) / ks, (pc.y - q.p[1]) / ks]; };
      const back = backTo(q, cam);
      const mirror = q.ride ? q.ride.mirror : !!q.side && (q.side.mirror !== (right.x < 0));
      const lt = mirror ? Math.PI - lightA : lightA;
      if (q.ride) {
        const kkey = `RU|${w.key}|${q.expr}|${lt.toFixed(2)}`;
        act.r = this.pool.req(kkey, cw, ch, kk, (p: Pen) => bodySide(p, w.o, { mode: "ride", seat: "upright", pose: 0, expr: q.expr, blink: 0, light: lt, seed: w.seed }));
      } else if (q.side) {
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
        const eb = q.eyes ?? bl, kkey = `F|${w.key}|${q.expr}|${q.look ?? 0}|${(q.headTilt ?? 0).toFixed(2)}|${q.facing ?? 0}|${eb}|${q.wave ?? "-"}|${hk}|${q.march === undefined ? "" : Math.round(q.march * 12)}|${lt.toFixed(2)}|${q.mode ?? ""}|${back ? "B" : ""}|${(q.lean ?? 0).toFixed(1)}|${q.sling ?? ""}|${q.bandage ?? ""}`;
        const hands = hr || hl ? { r: hr ? [300 + hr[0] / SUc, 975 - hr[1] / SUc] as [number, number] : undefined, l: hl ? [300 + hl[0] / SUc, 975 - hl[1] / SUc] as [number, number] : undefined } : undefined;
        act.r = this.pool.req(kkey, cw, ch, kk, (p: Pen) => bodyFront(p, w.o, { mode: q.mode ?? (q.march === undefined ? "stand" : "march"), phase: q.march === undefined ? undefined : Math.round(q.march * 12) / 12, expr: q.expr, look: q.look ?? 0, headTilt: q.headTilt ?? 0, facing: q.facing ?? 0, blink: eb, wave: hands ? undefined : q.wave, hands, light: lt, seed: w.seed, back, tilt: q.lean ?? 0, armSling: q.sling, bandage: q.bandage }));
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
      if (q.low || q.air || q.seated || q.side?.sit || q.ride) continue;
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
    if (set === "street") for (const q of st.people ?? []) { if (q.air || q.onBoard) continue; const g = ground(q.p[0], q.p[2]) + (q.y0 ?? 0); if (Math.abs(q.p[1] - g) > 0.12) out.push(`${q.who}: ${(q.p[1] - g).toFixed(2)} m off the ground`); }
    { const c = cam.position, g = ground(c.x, c.z); if (set === "street" && c.y < g + 0.08) out.push(`camera: under the ground (${(g - c.y).toFixed(1)} m)`); }
    // whole or fully out (Crater review 3's buildings check), and nothing in the Like / Share column (right of 84 %, 46-84 % down)
    this.root.updateMatrixWorld(true);
    { const boxes: [string, THREE.Box3][] = [], bx = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number) => new THREE.Box3(V(x0, y0, z0), V(x1, y1, z1));
      const rs = st.roomSign; if (rs) { const h = rs.w * (rs.sub ? 420 : 320) / 1536, side = rs.rotY !== undefined && Math.abs(Math.sin(rs.rotY)) > 0.7, ax = side ? 0.02 : rs.w / 2, az = side ? rs.w / 2 : 0.02; boxes.push(["the room sign", bx(rs.p[0] - ax, rs.p[1] - h / 2, rs.p[2] - az, rs.p[0] + ax, rs.p[1] + h / 2, rs.p[2] + az)]); }
      for (const cd of st.cards ?? []) { const [w, h] = CARD_SIZE[cd.kind]; boxes.push([`the ${cd.kind}`, bx(cd.p[0] - w * cd.s / 2, cd.p[1] - h * cd.s / 2, cd.p[2] - 0.01, cd.p[0] + w * cd.s / 2, cd.p[1] + h * cd.s / 2, cd.p[2] + 0.01)]); }
      for (const [name, b0, b1] of st.wholes ?? []) boxes.push([name, bx(b0[0], b0[1], b0[2], b1[0], b1[1], b1[2])]);
      if (set === "room" && st.light === "auction") { const ox = SET.room[0]; boxes.push(["the painting", bx(ox + EASEL.x - 0.56, 0.9, EASEL.z - 0.1, ox + EASEL.x + 0.56, 1.8, EASEL.z)]); }
      if (set === "room" && st.light === "office") { const ox = SET.room[0]; boxes.push(["the table", bx(ox + TABLE.x - TABLE.w / 2, 0, TABLE.z - TABLE.d / 2, ox + TABLE.x + TABLE.w / 2, TABLE.y + 0.5, TABLE.z + TABLE.d / 2)]); }
      if (set === "room" && st.light === "court") { const ox = SET.room[0]; boxes.push(["the bench", bx(ox + BENCH.x - BENCH.w / 2, 0, BENCH.z, ox + BENCH.x + BENCH.w / 2, BENCH.y + 0.1, ROOM.z1 - 0.2)]); }
      if (st.scar && set === "street") { const x = BLK.CHI + st.scar.x, z = st.scar.z ?? CHI.carZ; boxes.push(["the street car", bx(x - SCAR.hl, 0, z - 1.3, x + SCAR.hl, 3.05, z + 1.3)]); }
      if (st.el && set === "street" && !st.elCrop) { const x = BLK.CHI + st.el.x; boxes.push(["the elevated car", bx(x - 7.2, CHI.elY, CHI.elZ - 1.45, x + 7.2, CHI.elY + 3.6, CHI.elZ + 1.45)]); }
      void PRISON; void LOTS; void WAL; void STA_AY;
      for (const q of this.lastPeople) { const k = q.s; boxes.push([`${q.name}'s body`, bx(q.p[0] - 0.22 * k, q.p[1] + 0.05 * k, q.p[2] - 0.22 * k, q.p[0] + 0.22 * k, q.p[1] + 1.8 * k, q.p[2] + 0.22 * k)]); }
      const fwd = cam.getWorldDirection(new THREE.Vector3());
      for (const [name, b] of boxes) { let x0 = 9, x1 = -9, y0 = 9, y1 = -9, behind = 0, front = 0;
        for (const x of [b.min.x, b.max.x]) for (const y of [b.min.y, b.max.y]) for (const z of [b.min.z, b.max.z]) { p.set(x, y, z);
          if (p.clone().sub(cam.position).dot(fwd) < 0.1) { behind++; continue; } front++; p.project(cam); x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); y0 = Math.min(y0, p.y); y1 = Math.max(y1, p.y); }
        if (!front || x1 < -1 || x0 > 1 || y1 < -1 || y0 > 1) continue;
        const person = name.endsWith("'s body");
        if (!person && x0 < -1 && x1 > 1) continue; // a backdrop running past both side edges
        if (!person && (behind || x0 < -0.995 || x1 > 0.995 || y0 < -0.995 || y1 > 0.995)) out.push(`${name}: cut by the frame edge (whole in frame or fully out)`);
        if (x1 > 0.68 && y1 > -0.68 && y0 < 0.08) out.push(`${name}: in the Like / Share column (right of 84 %, 46-84 % down)`); } }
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
