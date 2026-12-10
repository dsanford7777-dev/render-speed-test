// The trench world: one set (ssets.ts), two trenches over frozen no man's land, dressed per frame for whichever front
// the narration is on. Look: character look B (bridge/toon.ts) and the background rules: sets carry no ink line, every
// light has a source, characters cast real shadows (a shadow twin turned to the sun).
// Posed per frame: the ten soldiers (under cover, on the fire step, out in the open), each trench's board (which AI
// commands it), the candles and Christmas trees on a parapet, the blankets over the dead and the graves that replace
// them, gifts held in a hand (cards), the football, rifle smoke (puffs).
// Deaths: a man who has been killed is simply no longer there. Nobody is shown hurt.
import * as THREE from "three";
import { V, Kit, lam } from "../bridge/build";
import { Pen, bodyFront, bodySide, fxContact, Outfit } from "../bridge/toon";
import { LIGHTS, LOOK, LightPreset, WorldLook } from "../bridge/lights";
import { TONE, CHAR, untone } from "../bridge/shade";
import { NOINK, AFTERINK } from "../bridge/ink";
import { Pool, Actor, Fx } from "../bridge/cast";
import { screenChecks, labelEchoes, QaPerson, QaLabel, Rect } from "../bridge/checks";
import { puffTex } from "../frozen/paint";
import { V3, FPS, SUN as SUN_DAY, Side } from "./place";
import { buildTrenches, TrenchSet, groundY } from "./ssets";
import { boardTex, giftTex, Town } from "./spaint";
import type { St3, CardKind, Person3, Film } from "./kit";
type Light = St3["light"];
/** is this person seen from behind? Their `heading` (the way they face, a yaw: 0 = +z) points away from the camera */
export const backTo = (q: Person3, cam: THREE.Camera) => { if (q.heading === undefined || q.side) return false;
  const dx = q.p[0] - cam.position.x, dz = q.p[2] - cam.position.z, d = Math.hypot(dx, dz) || 1; return (dx * Math.sin(q.heading) + dz * Math.cos(q.heading)) / d > 0.2; };

const D = LIGHTS.day;
const LP: Record<Light, LightPreset> = {
  // Christmas Day: a hard white frost under a pale clear sky, cold light bouncing off the ground
  frost: { ...D, fogNear: 60, fogFar: 520, lit: [1.16, 1.19, 1.26], shade: [0.6, 0.66, 0.8], lift: [0.09, 0.1, 0.13], charTint: [0.98, 1.0, 1.03], sideTint: [0.92, 0.95, 1.0], hemiI: 0.95, sunI: 1.75, sunCol: "#f4f6ff", sky: "#cfe0f6", ground: "#dfe8f2", fog: "#e2e8ee" },
  // dusk: a low red sun, long shadows
  dusk: { ...D, fogNear: 50, fogFar: 460, lit: [1.22, 0.98, 0.84], shade: [0.46, 0.42, 0.5], lift: [0.065, 0.055, 0.07], charTint: [1.05, 0.95, 0.9], sideTint: [0.9, 0.87, 0.93], hemiI: 0.66, sunI: 1.7, sunCol: "#ffb486", sky: "#8a86a8", ground: "#8a8496", fog: "#d2b0a4" },
  // night: moonlight on the frost (bright enough to read every face on a phone)
  night: { ...D, fogNear: 26, fogFar: 300, lit: [0.62, 0.72, 1.0], shade: [0.3, 0.36, 0.6], lift: [0.04, 0.05, 0.09], charTint: [0.74, 0.82, 1.04], sideTint: [0.8, 0.86, 1.0], hemiI: 0.62, sunI: 1.0, sunCol: "#b8ccff", sky: "#40528a", ground: "#39466e", fog: "#1e2a4c" },
  // dawn: grey-pink, mist low over the ground
  dawn: { ...D, fogNear: 24, fogFar: 240, lit: [1.04, 0.98, 1.0], shade: [0.54, 0.54, 0.66], lift: [0.08, 0.08, 0.1], charTint: [1.0, 0.97, 0.98], sideTint: [0.92, 0.92, 0.98], hemiI: 0.9, sunI: 1.1, sunCol: "#ffd8c8", sky: "#c2c0d6", ground: "#b6b4c2", fog: "#d6cfd4" },
};
const LK: WorldLook = LOOK.day;
const BG: Record<Light, string> = { frost: "#e2e8ee", dusk: "#d2b0a4", night: "#1e2a4c", dawn: "#d6cfd4" };
const SUN: Record<Light, V3> = { frost: [-0.42, 0.5, -0.76], dusk: [-0.74, 0.3, -0.5], night: [0.5, 0.6, -0.5], dawn: [0.7, 0.28, -0.4] };

// ---------------- cast: the same ten soldiers on every front, five to a trench ----------------
type Who = { o: Outfit; seed: number; key: string };
const who = (o: Outfit, seed: number, key: string): Who => ({ o, seed, key });
// British: khaki service dress, a soft peaked cap. German: field grey, the spiked helmet of 1914.
const TOMMY = (extra: Partial<Outfit> = {}): Outfit => ({ jacket: "#8f8254", pants: "#7f7349", boots: "#3a2a1e", hat: "visor", cap: "#8f8254", band: "#7a6e44", buttons: "#c9a850", belt: "#6a4a2a", hair: "#3a2a20", skin: "#f0d2b0", ...extra });
const FRITZ = (extra: Partial<Outfit> = {}): Outfit => ({ jacket: "#76827a", pants: "#68736c", boots: "#1d1b22", hat: "spike", buttons: "#e8c45a", belt: "#2a2420", hair: "#5a4a30", skin: "#f0d2b0", ...extra });
export const OUT: Record<string, Who> = {
  // Hale, the British captain: an officer's bars on the cap, a moustache
  hale: who(TOMMY({ bars: true, moustache: "#5a4030", shirt: "#c9bc8a", tie: "#6a6038" }), 1401, "hale"),
  // Pike, the sergeant: stout, a heavy moustache
  pike: who(TOMMY({ moustache: "#2a1e18", build: "stout", skin: "#e8c4a0" }), 1402, "pike"),
  // Doyle, the best shot: his rifle at his side
  doyle: who(TOMMY({ rifle: true, skin: "#eac8a6", hair: "#8a4a2a" }), 1403, "doyle"),
  // Webb, a private
  webb: who(TOMMY({ skin: "#f2d4b4", hair: "#c9a050" }), 1404, "webb"),
  // Moss, the stretcher-bearer: a red cross on his tunic
  moss: who(TOMMY({ cross: "#d2262a", skin: "#c99a70", hair: "#1a1414" }), 1405, "moss"),
  // Brandt, the German captain: spectacles, a moustache
  brandt: who(FRITZ({ moustache: "#8a8480", glasses: true, sash: "#c9ccd0" }), 1411, "brandt"),
  // Kurz, the sergeant: stout, a moustache
  kurz: who(FRITZ({ moustache: "#5a4030", build: "stout", skin: "#e8c4a0" }), 1412, "kurz"),
  // Voss, the best shot: his rifle at his side
  voss: who(FRITZ({ rifle: true, skin: "#eac8a6" }), 1413, "voss"),
  // Lang, a private
  lang: who(FRITZ({ skin: "#f2d4b4", hair: "#c9a050" }), 1414, "lang"),
  // Engel, the stretcher-bearer: a red cross on his tunic
  engel: who(FRITZ({ cross: "#d2262a", skin: "#e8c8a4" }), 1415, "engel"),
  man: who(TOMMY(), 1499, "man"),
};
// nobody carries the "nervous" sweat drop; brows sit under every cap
for (const w of Object.values(OUT)) { w.o.noDrop = true; if (w.o.hat === "visor" || w.o.hat === "spike") w.o.browLow = true; }

const SUc = 0.00216;
const tier = (d: number): [number, number, number] => d < 3.2 ? [1800, 3000, 3.0] : d < 6.5 ? [1080, 1800, 1.8] : d < 16 ? [480, 800, 0.8] : [240, 400, 0.4];

class CardPool {
  list: THREE.Mesh[] = [];
  constructor(root: THREE.Object3D, tex: THREE.Texture, n: number, w: number, h: number, layer: number) {
    const mat = new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide, fog: false });
    for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.visible = false; m.layers.set(layer); m.renderOrder = 3; root.add(m); this.list.push(m); }
  }
  hide() { for (const m of this.list) m.visible = false; }
  put(k: number, p: V3, cam: THREE.Camera, spin: number, s: number, flat: boolean) { const m = this.list[k]; if (!m) return; m.visible = true; m.position.set(...p);
    if (flat) m.quaternion.setFromEuler(new THREE.Euler(-Math.PI / 2, 0, spin)); else { m.quaternion.copy(cam.quaternion); m.rotateZ(spin); } m.scale.setScalar(s); }
}
export class SdWorld {
  root = new THREE.Group();
  private pool = new Pool();
  private actors: Actor[] = []; private fxs: Fx[] = [];
  private hemi: THREE.HemisphereLight; private sun: THREE.DirectionalLight;
  private fog = new THREE.Fog("#2a2024", 80, 600); private bg = new THREE.Color();
  private set: TrenchSet;
  private cards: Record<CardKind, CardPool>;
  private puffs: THREE.Sprite[] = [];
  private labels: QaLabel[]; private echoes: ReturnType<typeof labelEchoes>;
  private lastPeople: { back: boolean; name: string; p: V3; low: boolean; extra: boolean; s: number; mode?: string; seated: boolean; holds: boolean }[] = [];
  private ray = new THREE.Raycaster();
  private frustum = new THREE.Frustum(); private m4 = new THREE.Matrix4(); private sph = new THREE.Sphere(); private v = new THREE.Vector3();
  private boardKey: Record<Side, string> = { b: "", g: "" };

  constructor(kit: Kit, film: Film) {
    this.labels = film.items.filter((i) => i.kind !== "chips" && i.kind !== "tag" && i.kind !== "paper") as QaLabel[];
    this.echoes = labelEchoes(this.labels, film.words.map((w) => ({ w: w.w, f: Math.round(w.s * FPS) })), (f) => film.mute.some(([a, b]) => f >= a && f < b));
    void kit; const R = this.root;
    this.hemi = new THREE.HemisphereLight("#ffe9d0", "#5c4a44", 0.6);
    this.sun = new THREE.DirectionalLight("#fff0d6", 2.4);
    this.sun.castShadow = true; this.sun.shadow.mapSize.set(4096, 4096);
    R.add(this.hemi, this.sun, this.sun.target);
    this.set = buildTrenches(); R.add(this.set.group);
    const gift = (k: CardKind) => new CardPool(R, giftTex(k), 4, 0.36, 0.29, NOINK);
    this.cards = { tin: gift("tin"), cigars: gift("cigars"), bottle: gift("bottle"), food: gift("food") };
    const puffT = puffTex();
    for (let i = 0; i < 24; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffT, transparent: true, depthWrite: false, fog: false })); s.visible = false; s.layers.set(AFTERINK); R.add(s); this.puffs.push(s); }
  }

  private actor(i: number) { while (this.actors.length <= i) this.actors.push(new Actor(this.root)); return this.actors[i]; }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }

  /** pose the world for shot `id` (spec st) at frame f */
  update(_id: number, st: St3, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const t = f / FPS, light: Light = st.light, L = LP[light];
    const c = st.cam;
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll);
    cam.fov = c.fov; cam.near = 0.1; cam.far = 3600; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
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
    CHAR.uBodyGrad.value = L.bodyGrad; CHAR.uSideTint.value.set(...L.sideTint); CHAR.uLamp.value.x = 0;
    untone(L.fog, this.fog.color); this.fog.near = L.fogNear; this.fog.far = L.fogFar; scene.fog = this.fog; scene.background = this.bg.set(BG[light]);
    // ---------------- the set's dressing ----------------
    const T_ = this.set;
    for (const k of Object.keys(T_.skies) as Light[]) T_.skies[k].visible = light === k;
    for (const sd of ["b", "g"] as Side[]) { const ai = st.ai?.[sd] ?? null, key = String(ai);
      if (this.boardKey[sd] !== key) { this.boardKey[sd] = key; T_.board[sd].map = boardTex(sd === "b" ? "BRITISH" : "GERMAN", ai); T_.board[sd].needsUpdate = true; }
      T_.lights[sd].visible = !!st.lit?.[sd];
      const n = st.buried?.[sd] ?? 0; T_.blanket[sd].forEach((m, i) => { m.visible = i >= n; }); T_.grave[sd].forEach((m, i) => { m.visible = i < n; }); }
    T_.ball.visible = !!st.ball; if (st.ball) T_.ball.position.set(st.ball[0], st.ball[1] + 0.13, st.ball[2]);
    // ---------------- props ----------------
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
    this.lastPeople = people.map(({ q }) => ({ back: backTo(q, cam), name: q.who, p: q.p, low: !!q.low, extra: !!q.extra || !!q.side, s: q.s ?? 1, mode: q.mode, seated: !!q.seated, holds: !!q.hw?.length || !!q.side?.carry }));
    let ai = 0;
    for (const { q, w } of people) {
      if (!this.frustum.intersectsSphere(this.sph.set(this.v.set(q.p[0], q.p[1] + 1.1, q.p[2]), 3.5))) continue;
      const d = cam.position.distanceTo(this.v.set(q.p[0], q.p[1] + 1.2, q.p[2]));
      const [cw, ch, kk] = tier(d), act = this.actor(ai++), bl = blink(w.seed), ks = q.s ?? 1;
      const o3 = V(...q.p), nx = cam.position.x - q.p[0], nz2 = cam.position.z - q.p[2], nl2 = Math.hypot(nx, nz2) || 1, n3 = V(nx / nl2, 0, nz2 / nl2), crs = V(n3.z, 0, -n3.x);
      const onCard = (wp: THREE.Vector3): [number, number] => { const dir = wp.clone().sub(cam.position), tt = o3.clone().sub(cam.position).dot(n3) / dir.dot(n3), pc = cam.position.clone().addScaledVector(dir, tt); return [pc.clone().sub(o3).dot(crs) / ks, (pc.y - q.p[1]) / ks]; };
      const back = backTo(q, cam);
      const mirror = !!q.side && (q.side.mirror !== (right.x < 0));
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
        const eb = q.eyes ?? bl, kkey = `F|${w.key}|${q.expr}|${q.look ?? 0}|${(q.headTilt ?? 0).toFixed(2)}|${q.facing ?? 0}|${eb}|${q.wave ?? "-"}|${hk}|${q.march === undefined ? "" : Math.round(q.march * 12)}|${lt.toFixed(2)}|${q.mode ?? ""}|${back ? "B" : ""}|${(q.lean ?? 0).toFixed(1)}`;
        const hands = hr || hl ? { r: hr ? [300 + hr[0] / SUc, 975 - hr[1] / SUc] as [number, number] : undefined, l: hl ? [300 + hl[0] / SUc, 975 - hl[1] / SUc] as [number, number] : undefined } : undefined;
        act.r = this.pool.req(kkey, cw, ch, kk, (p: Pen) => bodyFront(p, w.o, { mode: q.mode ?? (q.march === undefined ? "stand" : "march"), phase: q.march === undefined ? undefined : Math.round(q.march * 12) / 12, expr: q.expr, look: q.look ?? 0, headTilt: q.headTilt ?? 0, facing: q.facing ?? 0, blink: eb, wave: hands ? undefined : q.wave, hands, light: lt, seed: w.seed, back, tilt: q.lean ?? 0 }));
      }
      act.mesh.visible = true;
      act.mesh.position.set(...q.p);
      act.mesh.rotation.set(0, Math.atan2(cam.position.x - q.p[0], cam.position.z - q.p[2]), q.tilt ?? 0);
      act.mesh.scale.set((mirror ? -1 : 1) * ks, ks, 1);
      act.mesh.castShadow = false; act.mesh.receiveShadow = false;
      act.caster.visible = !q.air; act.caster.position.set(...q.p); act.caster.scale.copy(act.mesh.scale);
      act.caster.rotation.set(0, Math.atan2(sunDir.x, sunDir.z), 0);
    }
    for (let i = ai; i < this.actors.length; i++) this.actors[i].mesh.visible = this.actors[i].caster.visible = false;
    // ---- contact shadows ----
    const cc = light === "night" ? "#1a2238" : "#6c7a90";
    let fi = 0;
    for (const { q } of people) {
      if (q.low || q.air) continue;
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
      // (a small background figure, such as a helmet behind the far parapet, may be cut by the frame edge: with ten men
      // in a line no portrait frame holds them all. Anyone the shot is about, and anyone near the lens, may not.)
      else if (head.frac > 0.02 && head.frac < 0.97 && !(q.extra && head.h < 0.18)) out.push(`${q.name}: head cut off by the frame edge (${Math.round(head.frac * 100)}% in shot)`);
      else if (head.frac <= 0.02 && body.frac > 0.12) out.push(`${q.name}: body in shot without the head`);
      if (head.frac > 0.02 && head.h > 1.6 && !st.closeup) out.push(`${q.name}: face fills the screen`);
      if (!q.extra && head.frac >= 0 && head.frac <= 0.02 && body.frac <= 0.12) out.push(`${q.name}: not in shot at all`);
      if (q.back && !q.extra && head.frac > 0.02) out.push(`${q.name}: seen from behind (the camera is behind someone the shot is about; shoot from ahead or the side, or mark them extra)`);
    }
    // ---- the shared screen checks (bridge/checks.ts): labels on heads, heads under YouTube's buttons, nobody big
    // enough to read, labels that only repeat the caption ----
    { const rect = (c: V3, x0: number, x1: number, y0: number, y1: number): Rect | null => { let a = 9, b = -9, cc = 9, d = -9;
        for (const [dx, dy] of [[x0, y0], [x1, y0], [x0, y1], [x1, y1]]) { p.set(c[0], c[1] + dy, c[2]).addScaledVector(right, dx); if (p.clone().sub(cam.position).dot(cam.getWorldDirection(this.v)) < 0.15) return null; p.project(cam); a = Math.min(a, p.x); b = Math.max(b, p.x); cc = Math.min(cc, p.y); d = Math.max(d, p.y); }
        return [a, cc, b, d]; };
      const ppl: QaPerson[] = this.lastPeople.map((q) => ({ name: q.name, head: rect(q.p, -0.25 * q.s, 0.25 * q.s, 1.2 * q.s, 1.68 * q.s), body: rect(q.p, -0.17 * q.s, 0.17 * q.s, 0.72 * q.s, 1.12 * q.s), extra: q.extra, holds: q.holds, mode: q.mode, seated: q.seated }));
      out.push(...screenChecks({ f, people: ppl, labels: f >= 0 ? this.labels : [], echoes: this.echoes })); }
    // everyone stands on the ground (trench floor, fire step or open ground)
    for (const q of st.people ?? []) { if (q.air) continue; const g = groundY(q.p[0], q.p[2]); if (Math.abs(q.p[1] - g) > 0.12) out.push(`${q.who}: ${(q.p[1] - g).toFixed(2)} m off the ground`); }
    { const c = cam.position, g = groundY(c.x, c.z); if (c.y < g + 0.3) out.push(`camera: under the ground (${(g - c.y).toFixed(1)} m)`); }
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
      if (hit && hit.distance < dist - r) out.push(`${name}: hidden behind something ${(dist - hit.distance).toFixed(2)} m in front of it (${((hit.object as THREE.Mesh).material as THREE.Material).name || (hit.object as THREE.Mesh).geometry.type} at ${hit.point.x.toFixed(1)}, ${hit.point.y.toFixed(1)}, ${hit.point.z.toFixed(1)})`);
    }
    return out;
  }
}
