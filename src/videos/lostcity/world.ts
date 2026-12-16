// The Lost City world: two sets (csets.ts), only the one in shot is switched on.
// Look: character look B (bridge/toon.ts) and the background rules: sets carry no ink line, every light has a source,
// characters cast real shadows (a shadow twin turned to the light).
// Posed per frame: the people, the water's level (river, rising, lake), the houses as ruins or whole, the museum half-built or
// done, the dam's two waters, the props in hands.
import * as THREE from "three";
import { V, Kit } from "../bridge/build";
import { Pen, bodyFront, bodySide, fxContact, Outfit, headBlob, mul } from "../bridge/toon";
import { LIGHTS, LOOK, LightPreset, WorldLook } from "../bridge/lights";
import { TONE, CHAR, untone } from "../bridge/shade";
import { NOINK } from "../bridge/ink";
import { Pool, Actor, Fx } from "../bridge/cast";
import { screenChecks, labelEchoes, QaPerson, Rect } from "../bridge/checks";
import { V3, FPS, SET, lakeY, damY, RIVER, BIG, SMALL, RIDGEP, Plan, PropKind } from "./place";
import { rockGeo } from "../bridge/scenery";
import { buildValley, buildDam, Valley, DamSet, GROUND_U } from "./csets";
import type { St3, Person3 } from "./story";
import { ITEMS, CAPTION_MUTE } from "./story";
import { words } from "./timeline";
type Light = St3["light"];
/** is this person seen from behind? Their `heading` (the way they face, a yaw: 0 = +z) points away from the camera */
export const backTo = (q: Person3, cam: THREE.Camera) => { if (q.heading === undefined || q.side) return false;
  const dx = q.p[0] - cam.position.x, dz = q.p[2] - cam.position.z, d = Math.hypot(dx, dz) || 1; return (dx * Math.sin(q.heading) + dz * Math.cos(q.heading)) / d > 0.2; };

const D = LIGHTS.day;
const LP: Record<Light, LightPreset> = {
  // 1924 / 1934: hard desert sun, a pale hazy horizon (the shade warm and near neutral, never blue)
  day: { ...D, fogNear: 300, fogFar: 3600, lit: [1.4, 1.32, 1.14], shade: [0.47, 0.45, 0.47], lift: [0.06, 0.06, 0.07], charTint: [1.03, 0.98, 0.92], sideTint: [0.9, 0.9, 0.94], hemiI: 0.7, sunI: 2.3, sunCol: "#fff0d4", sky: "#a6c8e4", ground: "#9a8462", fog: "#dfe0da" },
  // about AD 1100: warm afternoon light on plastered walls
  old: { ...D, fogNear: 280, fogFar: 3400, lit: [1.42, 1.24, 1.0], shade: [0.48, 0.43, 0.43], lift: [0.065, 0.058, 0.06], charTint: [1.05, 0.97, 0.9], sideTint: [0.9, 0.88, 0.9], hemiI: 0.68, sunI: 2.2, sunCol: "#ffe2b4", sky: "#a8c0dc", ground: "#9a7a58", fog: "#e4d8c8" },
  // the same, at sundown: low gold light
  late: { ...D, fogNear: 280, fogFar: 3400, lit: [1.3, 1.04, 0.82], shade: [0.45, 0.39, 0.41], lift: [0.065, 0.052, 0.058], charTint: [1.06, 0.94, 0.86], sideTint: [0.9, 0.86, 0.9], hemiI: 0.62, sunI: 1.9, sunCol: "#ffc488", sky: "#8a86a8", ground: "#7a6048", fog: "#e0bc98" },
  // Black Canyon at the dam: the same hard sun
  dam: { ...D, fogNear: 400, fogFar: 3600, lit: [1.4, 1.32, 1.16], shade: [0.47, 0.45, 0.48], lift: [0.06, 0.06, 0.07], charTint: [1.03, 0.98, 0.93], sideTint: [0.9, 0.9, 0.94], hemiI: 0.74, sunI: 2.3, sunCol: "#fff2da", sky: "#a8cae6", ground: "#8a6a52", fog: "#e2e2dc" },
};
const LK: WorldLook = LOOK.day;
const BG: Record<Light, string> = { day: "#dfe0da", old: "#e4d8c8", late: "#e0bc98", dam: "#e2e2dc" };
// (Lost City review 2: loose dark shadow blobs on the sand at the bottom of the frame, cast by things behind the lens, and a ladder's
// long shadow on a wall read as a ghost ladder) a high sun everywhere in the valley: short shadows that stay under what casts them
const HELD = new Set<PropKind>(["grip", "pencil", "notebook", "paper", "pot", "stone", "brick"]);
const SUN: Record<Light, V3> = { day: [0.36, 1.25, 0.42], old: [-0.5, 1.15, 0.36], late: [-0.42, 1.35, 0.5], dam: [0.35, 0.75, 0.55] };
type SetKey = "lake" | "dam";
const SETOF: Record<Light, SetKey> = { day: "lake", old: "lake", late: "lake", dam: "dam" };
const LAMPLIT = new Set<Light>([]);
/** the river's water (muddy green-brown) and the lake's (blue-green): one body of water, one colour family per picture */
const WATER: Record<"river" | "flood" | "lake", [string, string]> = { river: ["#3e5236", "#5e6a48"], flood: ["#44503a", "#6e6c4c"], lake: ["#1f5670", "#4f8a8a"] };

// ---------------- cast ----------------
type Who = { o: Outfit; seed: number; key: string };
const who = (o: Outfit, seed: number, key: string): Who => ({ o, seed, key });
/** the people drawn as Park Service men: the campaign hat and the badge are painted over their front-view card */
const RANGER = new Set(["arch"]);
/** the Park Service ranger's look, painted on a front-view card after the body (bridge/toon has no campaign hat): a flat,
 *  wide, stiff brim and a tall crown pinched to a peak by four dents (the "Montana peak" of the 1920s-30s ranger Stetson), a
 *  brown leather band; and a gold shield badge on the left chest. Head geometry follows bodyFront (adult build, stand or
 *  kneel, facing 0, no tilt) */
const parkRanger = (p: Pen, w: Who, mode: string | undefined, light: number) => {
  const H = headBlob(w.seed, 118, 0), W = 2 * H.a, HH = 2 * H.b, u = W / 100, ow = 0.85 * 5 * u;
  const torsoBot = 975 - (mode === "kneel" ? 0.52 : mode === "kneel2" ? 0.36 : 1.4) * HH, chin = torsoBot - 1.1 * HH, hc = chin - H.b, crown = hc - H.b;
  const hx = 300 + 0.5 * H.asym * H.a, yb = crown + 0.2 * HH, col = w.o.cap ?? "#a88a5a", dk = mul(col, [0.7, 0.68, 0.66]), felt = (c: string) => mul(c, [0.62, 0.62, 0.7]);
  p.rot = null;
  const body: [number, number][] = [[hx - 0.37 * W, yb + 0.02 * HH], [hx - 0.35 * W, yb - 0.28 * HH], [hx - 0.27 * W, yb - 0.46 * HH], [hx - 0.15 * W, yb - 0.57 * HH], [hx - 0.06 * W, yb - 0.66 * HH], [hx, yb - 0.69 * HH],
    [hx + 0.06 * W, yb - 0.66 * HH], [hx + 0.15 * W, yb - 0.57 * HH], [hx + 0.27 * W, yb - 0.46 * HH], [hx + 0.35 * W, yb - 0.28 * HH], [hx + 0.37 * W, yb + 0.02 * HH]];
  p.shadedFill(body, col, felt(col), light, 0.37 * W, 0.4);
  // the four dents: the front crease down from the peak, and a dent each side
  p.stroke([[hx, yb - 0.64 * HH], [hx - 0.01 * W, yb - 0.5 * HH], [hx, yb - 0.38 * HH]], 3 * u, dk);
  p.stroke([[hx - 0.2 * W, yb - 0.5 * HH], [hx - 0.24 * W, yb - 0.36 * HH], [hx - 0.25 * W, yb - 0.24 * HH]], 2.6 * u, dk);
  p.stroke([[hx + 0.2 * W, yb - 0.5 * HH], [hx + 0.24 * W, yb - 0.36 * HH], [hx + 0.25 * W, yb - 0.24 * HH]], 2.6 * u, dk);
  p.clip(body, () => p.band([[hx - 0.45 * W, yb - 0.07 * HH], [hx + 0.45 * W, yb - 0.07 * HH]], "#5a3a22", 0.11 * HH, 0.8 * u));
  p.poly(body, null, ow);
  // the brim: flat and stiff, wider than the shoulders' top
  p.ell(hx, yb + 1 * u, 0.95 * W, 0.075 * HH, mul(col, [0.86, 0.85, 0.84]), ow);
  // the badge: a gold shield, its eagle a darker mark
  const bx = 300 + 0.22 * W, by = chin + 0.2 * HH, bw = 0.075 * W, bh = 0.085 * HH;
  p.poly([[bx - bw, by - bh], [bx - 0.3 * bw, by - 0.8 * bh], [bx, by - 1.05 * bh], [bx + 0.3 * bw, by - 0.8 * bh], [bx + bw, by - bh], [bx + bw, by + 0.15 * bh], [bx, by + bh], [bx - bw, by + 0.15 * bh]], "#e2b844", 2.2 * u);
  p.ell(bx, by - 0.05 * bh, 0.38 * bw, 0.38 * bh, "#a07a24", 0);
};
const OUT: Record<string, Who> = {
  // the Perkins brothers of Overton, 1924: work shirts and wide hats, one costume each, neither in the mascot's red and blue
  john: who({ jacket: "#6a7a4a", pants: "#4e4436", boots: "#3a2a1a", hat: "cowboy", cap: "#b08a5a", buttons: "#6a7a4a", skin: "#e8c09a", shirt: "#6a7a4a", noseOut: true, levelBrim: true, hatLevel: true, browUnderBrim: true }, 901, "john"),
  fay: who({ jacket: "#9a5a3a", pants: "#5a4a3a", boots: "#3a2a1a", hat: "cowboy", cap: "#6e6862", buttons: "#9a5a3a", skin: "#ecc6a0", shirt: "#9a5a3a", braces: "#3a2a1a", noseOut: true, levelBrim: true, hatLevel: true, browUnderBrim: true }, 902, "fay"),
  // Fay Perkins later, the museum's curator: the same face, grey at the sides, a brown suit, a tie
  // Fay Perkins later, the museum's curator: the same face and the same grey hat as in 1924 (one look per person), a brown
  // suit and a tie (Lost City review 1: grey side hair read as earmuffs)
  fayOld: who({ jacket: "#6a5240", pants: "#4a3a2e", boots: "#2a2018", hat: "cowboy", cap: "#6e6862", buttons: "#6a5240", skin: "#ecc6a0", shirt: "#f2eee4", tie: "#2a4a3a", noseOut: true, levelBrim: true, hatLevel: true, browUnderBrim: true }, 902, "fayOld"),
  // Governor James Scrugham, 1924: a navy suit, a charcoal fedora, a blue tie; no glasses or moustache (unlike Harrington)
  gov: who({ jacket: "#3e3a38", pants: "#34302e", boots: "#1a1614", hat: "fedora", cap: "#2a2624", buttons: "#3e3a38", skin: "#f0cfae", shirt: "#f2eee4", tie: "#8a2a2a", noseOut: true, hatLevel: true, browUnderBrim: true }, 914, "gov"),
  // Mark Harrington, the archaeologist: a fedora, glasses, a moustache, a grey-tan field jacket and a tie
  harrington: who({ jacket: "#8a8070", pants: "#5a5246", boots: "#2a2018", hat: "fedora", cap: "#5a4a3a", buttons: "#8a8070", skin: "#f0d0ae", glasses: true, moustache: "#5a4232", shirt: "#ece6da", tie: "#6a2a2a", noseOut: true, hatLevel: true, browUnderBrim: true }, 903, "harrington"),
  // young men of the CCC, 1934: work clothes in three shades, caps or bare heads
  ccc1: who({ jacket: "#6a6a48", pants: "#4a4a3a", boots: "#3a2a1a", hat: "cap", cap: "#9a8a5a", buttons: "#6a6a48", skin: "#f0d0ae", shirt: "#6a6a48", noseOut: true }, 904, "ccc1"),
  ccc2: who({ jacket: "#a8946a", pants: "#5a5040", boots: "#3a2a1a", hat: "hair", hair: "#3a2a1c", noParting: true, hairTop: 0.15, browY: 15, buttons: "#a8946a", skin: "#d8ae86", shirt: "#a8946a", noseOut: true }, 905, "ccc2"),
  ccc3: who({ jacket: "#7a8068", pants: "#3e4234", boots: "#3a2a1a", hat: "cap", cap: "#5a5a46", buttons: "#7a8068", skin: "#f4d6b8", shirt: "#7a8068", noseOut: true }, 906, "ccc3"),
  ccc4: who({ jacket: "#8a7458", pants: "#4a4034", boots: "#3a2a1a", hat: "hair", hair: "#8a5a32", noParting: true, hairTop: 0.15, browY: 15, buttons: "#8a7458", skin: "#f2d2b0", shirt: "#8a7458", noseOut: true }, 907, "ccc4"),
  // the Park Service archaeologist, 1934-35: a wide-brimmed field hat, a khaki shirt, dark green trousers
  // (Lost City review 3, N18: "By the Park Service's account" showed nothing of the Park Service) he wears the Park Service
  // ranger's flat-brimmed campaign hat with its pinched "Montana peak" crown and the ranger's gold shield badge on his left
  // chest: no toon hat draws that crown, so `hat` is left off here and parkRanger() paints both over his card (front view)
  // (round-4 group 10, review 3 fault 12: his tan hat and green coat were brother John's look, tan hat and green vest) a
  // charcoal-slate coat and trousers and a pale grey felt hat: no other character wears either
  arch: who({ jacket: "#46505a", pants: "#34383e", boots: "#2a2018", hat: null, cap: "#bdb4a2", buttons: "#c8a040", skin: "#eccaa8", shirt: "#e4dcc4", tie: "#2e3426", noseOut: true, hatLevel: true, browUnderBrim: true }, 908, "arch"),
  // the Ancestral Puebloan people who built and lived in it (about AD 1100): plain woven cotton and hide, black hair; drawn
  // as ordinary people at work, never as a costume
  pw: who({ jacket: "#e0d2b0", pants: "#8a6a48", boots: "#6a4a30", hat: "hair", hair: "#1e1a16", noParting: true, hairTop: 0.22, browY: 15, buttons: "#e0d2b0", skin: "#a8724e", noseOut: true, chest: " ", chestBig: true, sash: "#8a4a2e" }, 910, "pw"),
  pm: who({ jacket: "#b88a5e", pants: "#6a5038", boots: "#5a4028", hat: "hair", hair: "#1a1612", noParting: true, hairTop: 0.15, browY: 15, buttons: "#b88a5e", skin: "#9a6644", noseOut: true, chest: " ", chestBig: true, sash: "#7a3a24" }, 911, "pm"),
  pk: who({ jacket: "#e8dcc0", pants: "#9a7a58", boots: "#6a4a30", hat: "hair", hair: "#1e1a16", noParting: true, hairTop: 0.15, browY: 15, buttons: "#e8dcc0", skin: "#a8724e", build: "kid", noseOut: true, chest: " ", chestBig: true }, 912, "pk"),
  pe: who({ jacket: "#c8b490", pants: "#5a4430", boots: "#5a4028", hat: "hair", hair: "#2a2420", noParting: true, hairTop: 0.15, browY: 15, buttons: "#c8b490", skin: "#966444", noseOut: true, chest: " ", chestBig: true, sash: "#7a3a24" }, 913, "pe"),
  man: who({ jacket: "#5a5a5a", pants: "#3a3640", boots: "#4a3020", hat: "hair", hair: "#3a2a20", buttons: "#5a5a5a", skin: "#f0d2b0" }, 999, "man"),
};
// nobody carries the "nervous" sweat drop; brows sit under every cap
for (const w of Object.values(OUT)) { w.o.noDrop = true; w.o.browLevel = true; // (Lost City review 1: V brows read angry or sullen) friendly level brows on everyone
  if (w.o.hat === "cap" || w.o.hat === "visor") w.o.browLow = true; }

/** how far below a standing figure a kneeling one carries its head (metres) */
export const KNEEL_DROP = 0.4;
const SUc = 0.00216;
const tier = (d: number): [number, number, number] => d < 3.2 ? [1800, 3000, 3.0] : d < 6.5 ? [1080, 1800, 1.8] : d < 16 ? [480, 800, 0.8] : [240, 400, 0.4];

export class LcWorld {
  root = new THREE.Group();
  private pool = new Pool();
  private actors: Actor[] = []; private fxs: Fx[] = [];
  private hemi: THREE.HemisphereLight; private sun: THREE.DirectionalLight;
  private fog = new THREE.Fog("#2a2024", 80, 600); private bg = new THREE.Color();
  private val: Valley; private dam: DamSet; private fore: THREE.Mesh[] = [];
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
    this.val = buildValley(); this.dam = buildDam();
    R.add(this.val.group, this.dam.group);
    // foreground stones near the lens (Lake Mead fix 6, dead ground), placed per shot (st.fore)
    { const fm = new THREE.MeshLambertMaterial({ color: "#b49a7a", emissive: "#3a3026" });
      for (let i = 0; i < 10; i++) { const g2 = new THREE.IcosahedronGeometry(1, 3); { const pa = g2.attributes.position as THREE.BufferAttribute; for (let k = 0; k < pa.count; k++) { const x = pa.getX(k), y = pa.getY(k), z = pa.getZ(k), n = 0.82 + 0.18 * Math.sin(x * 3.1 + i) * Math.sin(z * 2.7 + 2 * i) + 0.1 * Math.sin(y * 4 + i); pa.setXYZ(k, x * n * (1 + 0.25 * Math.sin(i)), y * n * 0.6, z * n); } g2.computeVertexNormals(); }
        void rockGeo; const m = new THREE.Mesh(g2, fm); m.layers.set(NOINK); m.visible = false; m.castShadow = m.receiveShadow = true; R.add(m); this.fore.push(m); } }
  }

  private actor(i: number) { while (this.actors.length <= i) this.actors.push(new Actor(this.root)); return this.actors[i]; }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }

  /** pose the world for shot `id` (spec st) at frame f */
  update(_id: number, st: St3, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const t = f / FPS, light: Light = st.light, L = LP[light], set = SETOF[light];
    const c = st.cam;
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll);
    cam.fov = c.fov; cam.near = 0.1; cam.far = 6500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const focus = V(...(st.focus ?? c.look)), dist = cam.position.distanceTo(focus);
    cam.layers.enable(NOINK);
    // ---- lights ----
    const sunDir = this.v.set(...SUN[light]).normalize().clone();
    this.hemi.color.set(L.sky); this.hemi.groundColor.set(L.ground); this.hemi.intensity = L.hemiI;
    this.sun.color.set(L.sunCol); this.sun.intensity = L.sunI; // castShadow stays on (Yerkes fix 5: switching it between pictures rendered black frames)
    const Rr = Math.max(st.shadowR ?? 90, Math.min(dist * 1.15 + 6, 300)); // (Lost City review 1: the shadow box ending across far walls drew grey see-through boxes) the box always reaches past the set in shot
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
    const K = this.val, Dm = this.dam;
    K.group.visible = set === "lake"; Dm.group.visible = set === "dam";
    K.props.begin();
    const setWater = (U: ReturnType<typeof buildValley>["water"]["U"], lvl: number, tint: [string, string], rip: number) => { U.uLevel.value = lvl; U.uTime.value = t; U.uSun.value.copy(sunDir); U.uRip.value = rip; U.uGlare.value = st.glare ?? 1;
      U.uDeep.value.set(tint[0]); U.uShal.value.set(tint[1]); U.uBank.value = st.bank ?? (st.water === "flood" || st.water === "river" ? 0 : 1); U.uMir.value = st.mir ?? (st.water === "flood" || st.water === "river" ? 0.4 : 1); U.uMud.value = tint === WATER.lake ? st.lakeMud ?? 0 : st.mud ?? 0.88; (U.uSpl.value as THREE.Vector4[]).forEach((v, k) => { const q = st.spl?.[k]; if (q) v.set(...q); else v.set(0, 0, 0, 0); }); U.uCrest.value.set(st.crest?.[0] ?? 1, st.crest?.[1] ?? 0, st.crest?.[2] ?? 1, st.crest?.[3] ?? 0.045); (U.uVP.value as THREE.Matrix4).multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); (U.uSee.value as THREE.Vector2).set(st.see?.[0] ?? 0, st.see?.[1] ?? 3); (U.uSeeC.value as THREE.Vector4).set(st.see?.[2] ?? 0, st.see?.[3] ?? 0, st.see?.[4] ?? 1e5, st.see?.[5] ?? 2e5); };
    if (set === "lake") {
      K.skies.day.visible = light !== "late"; K.skies.late.visible = light === "late";
      GROUND_U.uShore.value = st.shore ?? 0;
      const lvl = st.level ?? RIVER; K.waterMesh.position.y = lvl; setWater(K.water.U, lvl, WATER[st.water ?? "river"], st.rip ?? 1);
      // (round-4 group 13) see-through water only in the shot that asks for it: every other shot keeps the opaque water as before
      // (the see-through water is two passes: K.seeMesh multiplies what lies under it by the water's transmission, then the
      // water's own colour is added on top, One + One)
      { const want = (st.see?.[0] ?? 0) > 0, wm = K.water.mat; K.seeMesh.visible = want; if (K.lowBush) K.lowBush.visible = !want; /* (round-5 group 5) the bushes standing in the lake's shallows are hidden under clear water */ K.seeMesh.position.y = lvl; K.waterMesh.renderOrder = want ? 2 : 0; /* (drawn after the people's contact shadows otherwise covered them) */
        if (wm.transparent !== want) { wm.transparent = want; wm.blending = want ? THREE.CustomBlending : THREE.NormalBlending; wm.blendSrc = THREE.OneFactor; wm.blendDst = THREE.OneFactor; wm.depthWrite = true; wm.needsUpdate = true; } }
      const era = st.era ?? "ruin"; K.ruins.visible = era === "ruin"; K.ridge.visible = st.ridge !== false; K.bigOld.visible = !st.bigRooms; K.bigRooms.visible = !!st.bigRooms; K.pueblo.visible = era === "whole"; K.camp.visible = !!st.camp;
      K.musDone.visible = st.museum === "done"; K.musBuild.visible = st.museum === "build";
    } else {
      const up = st.damUp ?? 20; Dm.upMesh.position.y = up; setWater(Dm.up.U, up, WATER.lake, st.rip ?? 1); setWater(Dm.down.U, 1.2, WATER.river, 1);
    }
    // props in hands and on the ground
    const used: Partial<Record<PropKind, number>> = {};
    for (const pr of st.props ?? []) { const i = used[pr.k] ?? 0; used[pr.k] = i + 1; const o = K.props.use(pr.k, i); if (o.parent !== (set === "lake" ? K.group : Dm.group)) (set === "lake" ? K.group : Dm.group).add(o);
      o.position.set(...pr.p); o.scale.setScalar(pr.s ?? 1);
      // (Lost City review 2: loose dark shadow blobs on the sand with nothing casting them) the people are cards that cast no
      // shadow, so nothing they hold casts one either: a held pot, stone, brick or notebook's shadow lay on the ground apart from
      // anyone's feet
      if (HELD.has(pr.k)) o.traverse((m) => { m.castShadow = false; });
      if (pr.col) ((o.children[0] as THREE.Mesh).material as THREE.MeshLambertMaterial).color.set(pr.col);
      // a prop laid along a line (a shovel from its blade to its grip): its +y turned onto the line, then spun about it
      if (pr.to) { const d = V(pr.to[0] - pr.p[0], pr.to[1] - pr.p[1], pr.to[2] - pr.p[2]).normalize(); o.quaternion.setFromUnitVectors(this.up, d); o.rotateY(pr.r?.[1] ?? 0);
        // a shovel's blade turned flat to the lens (edge-on it read as a spear point)
        if (pr.face) { const lc = cam.position.clone().sub(o.position).applyQuaternion(o.quaternion.clone().invert()); o.rotateY(Math.atan2(lc.x, lc.z)); } }
      else o.rotation.set(pr.r?.[0] ?? 0, pr.r?.[1] ?? 0, pr.r?.[2] ?? 0, "YXZ"); }
    this.fore.forEach((m, i) => { const r = st.fore?.[i]; m.visible = !!r; if (r) { const [x, z, sc2] = r, gy = set === "dam" ? damY(x - SET.dam[0], z) : lakeY(x, z); m.position.set(x, gy - sc2 * 0.22, z); m.scale.setScalar(sc2); m.rotation.set(0, i * 1.7, 0); } });
    // ---- cast ----
    this.frustum.setFromProjectionMatrix(this.m4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    const right = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0);
    const lightA = Math.round(Math.atan2(-sunDir.y, sunDir.dot(right)) / (Math.PI / 4)) * (Math.PI / 4);
    // no blinks: a review still that lands on a blink reads as shut, bored eyes (Sinks review 3, shot 12)
    const blink = (seed: number) => { void seed; return 0; };
    const riders: Person3[] = [];
    const people = [...(st.people ?? []), ...riders].map((q0) => { const w = OUT[q0.who] ?? OUT.man; return { q: (w.o.moustache || w.o.beard) && (q0.expr === "shock" || q0.expr === "nervous") ? { ...q0, expr: "firm" as const } : q0, w }; }); // (Lake Mead fix 8: the nervous wavy mouth under a moustache read as a second moustache)
    // someone lying down is left out of the framing measurements (their card is turned on its side); they are checked by eye
    this.lastPeople = people.map(({ q }) => ({ back: backTo(q, cam), name: q.who, p: (q.side?.sit ? [q.p[0], q.p[1] - 0.42, q.p[2]] : q.mode === "sit" ? [q.p[0], q.p[1] - 0.8, q.p[2]] : q.mode === "kneel" || q.mode === "kneel2" ? [q.p[0], q.p[1] - (q.mode === "kneel2" ? KNEEL_DROP + 0.08 : KNEEL_DROP), q.p[2]] : q.p) as V3, low: !!q.low || !!q.ride, extra: !!q.extra || !!q.side || !!q.ride, s: q.s ?? (OUT[q.who]?.o.build === "kid" ? 0.72 : 1), mode: q.mode, seated: !!q.seated, holds: !!q.hw?.length || !!q.side?.carry }));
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
        const pw = q.side.point, py = pw ? onCard(V(...pw)) : null, point = py ? [300 + (mirror ? -py[0] : py[0]) / SUc, 975 - py[1] / SUc] as [number, number] : undefined;
        const c23 = q.side.carry2, cy2 = c23 ? onCard(V(...c23)) : null, carry2 = cy2 ? [300 + (mirror ? -cy2[0] : cy2[0]) / SUc, 975 - cy2[1] / SUc] as [number, number] : undefined;
        const kkey = `S|${w.key}|${q.expr}|${ph}|${bl}|${lt.toFixed(2)}|${carry ? carry.map((x) => Math.round(x / 12)).join(",") : ""}|${point ? point.map((x) => Math.round(x / 12)).join(",") : ""}|${carry2 ? carry2.map((x) => Math.round(x / 12)).join(",") : ""}|${q.side.sit ? "si" : q.side.stand ? "st" : ""}|${q.side.stride ?? 0.8}`;
        act.r = this.pool.req(kkey, cw, ch, kk, (p: Pen) => bodySide(p, w.o, { mode: q.side!.sit ? "sit" : q.side!.stand ? "stand" : "march", phase: ph, expr: q.expr, blink: bl, stride: q.side!.stride ?? 0.8, stomp: 0.4, light: lt, seed: w.seed, carry, carry2, point }));
      } else {
        let hr: [number, number] | undefined, hl: [number, number] | undefined;
        const give = (hc: [number, number]) => { if ((hc[0] >= 0 && !hr) || hl) hr = hc; else hl = hc; };
        for (const hwp of q.hw ?? []) give(onCard(V(...hwp)));
        const hk = hr || hl ? [hr, hl].flat().map((x) => (x ?? 9).toFixed(2)).join(",") : "";
        const eb = q.eyes ?? bl, kkey = `F|${q.sling ? "SL|" : ""}${q.bandage ? "BD" + q.bandage + "|" : ""}${w.key}|${q.expr}|${q.look ?? 0}|${(q.headTilt ?? 0).toFixed(2)}|${q.facing ?? 0}|${eb}|${q.wave ?? "-"}|${hk}|${q.march === undefined ? "" : Math.round(q.march * 12)}|${lt.toFixed(2)}|${q.mode ?? ""}|${back ? "B" : ""}|${(q.lean ?? 0).toFixed(1)}`;
        const hands = hr || hl ? { r: hr ? [300 + hr[0] / SUc, 975 - hr[1] / SUc] as [number, number] : undefined, l: hl ? [300 + hl[0] / SUc, 975 - hl[1] / SUc] as [number, number] : undefined } : undefined;
        act.r = this.pool.req(kkey, cw, ch, kk, (p: Pen) => { bodyFront(p, w.o, { mode: q.mode ?? (q.march === undefined ? "stand" : "march"), phase: q.march === undefined ? undefined : Math.round(q.march * 12) / 12, expr: q.expr, look: q.look ?? 0, headTilt: q.headTilt ?? 0, facing: q.facing ?? 0, blink: eb, wave: hands ? undefined : q.wave, hands, light: lt, seed: w.seed, back, tilt: q.lean ?? 0, armSling: q.sling, bandage: q.bandage }); if (RANGER.has(w.key) && !back) parkRanger(p, w, q.mode, lt); });
      }
      act.mesh.visible = true;
      act.mesh.position.set(...q.p);
      act.mesh.rotation.set(0, Math.atan2(cam.position.x - q.p[0], cam.position.z - q.p[2]), q.ride ? q.ride.tilt ?? 0 : q.tilt ?? 0);
      act.mesh.scale.set((mirror ? -1 : 1) * ks, ks, 1);
      act.mesh.castShadow = false; act.mesh.receiveShadow = false;
      // card shadows off everywhere (Crater; Lost City review 1: grey ghost silhouettes)
      act.caster.visible = false; void q.noCast; act.caster.position.set(...q.p); act.caster.scale.copy(act.mesh.scale);
      act.caster.rotation.set(0, L.sunI <= 0 || LAMPLIT.has(light) ? Math.atan2(key[0] - q.p[0], key[2] - q.p[2]) : Math.atan2(sunDir.x, sunDir.z), 0);
    }
    for (let i = ai; i < this.actors.length; i++) this.actors[i].mesh.visible = this.actors[i].caster.visible = false;
    // ---- contact shadows ----
    const cc = "#4a4436";
    let fi = 0;
    for (const { q } of people) {
      if (q.low || q.air || q.ride || q.side?.sit) continue; // no dark blob on a raft's floor under a seated man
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
      out.push(...screenChecks({ f, people: ppl, labels: f >= 0 ? this.labels : [], echoes: this.echoes, strictRight: true })); }
    const set = SETOF[st.light], ground = (x: number, z: number) => set === "lake" ? lakeY(x, z) : damY(x - SET.dam[0], z);
    const lvl = set === "lake" ? st.level ?? RIVER : st.damUp ?? 20;
    // anyone standing on dry ground stands on it (people on a roof or a ladder say so: onBoard)
    for (const q of st.people ?? []) { if (q.air || q.onBoard) continue; const g = ground(q.p[0], q.p[2]); if (Math.abs(q.p[1] - g) > 0.12) out.push(`${q.who}: ${(q.p[1] - g).toFixed(2)} m off the ground`); if (set === "lake" && g < lvl - 0.25 && !q.wade) out.push(`${q.who}: standing in the water`); }
    // houses and the museum whole or fully out of the frame (Lake Mead recheck 5: walls cut by the frame edges), when asked
    for (const P of st.whole ?? []) { const pl = ({ big: BIG, small: SMALL, ridge: RIDGEP } as Record<string, Plan>)[P]; if (!pl) continue; let inn = 0, outn = 0; const c = Math.cos(pl.ry), sn = Math.sin(pl.ry), hw = pl.nx * pl.cell / 2, hd = pl.nz * pl.cell / 2;
      for (const [lx, lz] of [[-hw, -hd], [hw, -hd], [hw, hd], [-hw, hd]]) { const x = pl.cx + lx * c - lz * sn, z = pl.cz + lx * sn + lz * c, y = lakeY(x, z);
        for (const yy of [y, y + (st.era === "whole" ? 2.5 : 1)]) { const s2 = V(x, yy, z).project(cam); if (Math.abs(s2.x) < 0.97 && Math.abs(s2.y) < 0.97 && s2.z < 1) inn++; else outn++; } }
      if (inn > 0 && outn > 0) out.push(`house ${P}: cut by the frame edge`); }
    // the camera under the ground or the water
    { const c = cam.position, g = ground(c.x, c.z); if (c.y < g + 0.3) out.push(`camera: under the ground (${(g - c.y).toFixed(1)} m)`); if (set === "lake" && c.y < lvl + 0.25) out.push(`camera: under the water (${(lvl - c.y).toFixed(2)} m)`); }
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
