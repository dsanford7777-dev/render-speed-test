// The conference world, in the football look (Daniel, Dec 10 2026: football episodes get their own set and real people
// and teams get their colours and a loose look). The set is the shared football set (shared/footballSet.ts): a stadium,
// a sideline board (the episode's board: a ranking or a page of lines), the analyst desk where the four AIs stand.
// Who stands in it: the four AIs as hosts (a jacket in each AI's colour, no company logo), coaches and fans through
// shared/looks.ts ("coach:Smart", "coach@Purdue", "fan@Utah:3"), and a fan for each conference (the conference's plain
// colour and its initials on the cap: no logos). Brand spots (shared/brands.ts): three of the set's spots, background only.
// Posed per frame from the shot's spec (story.ts); qa() measures the framing (no drawing).
import * as THREE from "three";
import { V, Kit } from "../bridge/build";
import { Pen, bodyFront, bodySide, fxContact, Outfit } from "../bridge/toon";
import { LIGHTS, LOOK, LightPreset, WorldLook } from "../bridge/lights";
import { TONE, CHAR, untone } from "../bridge/shade";
import { NOINK } from "../bridge/ink";
import { Pool, Actor, Fx } from "../bridge/cast";
import { Grass } from "../bridge/grass";
import { screenChecks, labelEchoes, QaPerson, QaLabel, Rect } from "../bridge/checks";
import { buildFootballSet, FootballSet, fbGroundY, signTex } from "../shared/footballSet";
import { cast } from "../shared/looks";
import { V3, FPS } from "./place";
import { noteTex, boardTex, plateTex, bidTex, fileTex, cupTex, TOWN, CONFS } from "./spaint";
import type { St3, Person3 } from "./story";
import { ITEMS, CAPTION_MUTE } from "./story";
import { words } from "./timeline";
type Light = St3["light"];
/** the video's name for the brand spots (brandPicks): the same spots every render */
export const BRAND_KEY = "ConfTwo";
/** the two teams on the set when a shot names none */
export const HOME: [string, string] = ["Iowa", "Iowa State"];
/** is this person seen from behind? Their `heading` (the way they face, a yaw: 0 = +z) points away from the camera */
export const backTo = (q: Person3, cam: THREE.Camera) => { if (q.heading === undefined || q.side) return false;
  const dx = q.p[0] - cam.position.x, dz = q.p[2] - cam.position.z, d = Math.hypot(dx, dz) || 1; return (dx * Math.sin(q.heading) + dz * Math.cos(q.heading)) / d > 0.2; };

const D = LIGHTS.day;
const LP: Record<Light, LightPreset> = {
  day: { ...D, fogNear: 220, fogFar: 1700, lit: [1.4, 1.33, 1.18], shade: [0.47, 0.48, 0.56], lift: [0.06, 0.06, 0.08], charTint: [1.01, 0.99, 0.96], sideTint: [0.9, 0.91, 0.95], hemiI: 0.68, sunI: 2.35, sunCol: "#fff4e4", sky: "#98c0ea", ground: "#7a8a58", fog: "#d8e2e6" },
  storm: { ...D, fogNear: 30, fogFar: 380, lit: [0.84, 0.88, 0.97], shade: [0.42, 0.45, 0.53], lift: [0.05, 0.055, 0.07], charTint: [0.84, 0.88, 0.97], sideTint: [0.86, 0.88, 0.95], hemiI: 0.78, sunI: 0.8, sunCol: "#c8d4e8", sky: "#8a94a8", ground: "#4a5248", fog: "#727b86" },
  dusk: { ...D, fogNear: 200, fogFar: 1700, lit: [1.26, 1.0, 0.8], shade: [0.44, 0.38, 0.4], lift: [0.065, 0.052, 0.058], charTint: [1.06, 0.94, 0.86], sideTint: [0.9, 0.86, 0.9], hemiI: 0.6, sunI: 1.9, sunCol: "#ffb878", sky: "#8a86a8", ground: "#6a5a44", fog: "#d8b494" },
};
const LK: WorldLook = LOOK.day;
const BG: Record<Light, string> = { day: "#d8e2e6", storm: "#727b86", dusk: "#d8b494" };
const SUN: Record<Light, V3> = { day: [-0.32, 0.66, -0.68], storm: [-0.32, 0.66, -0.68], dusk: [-0.5, 0.36, -0.72] };

// ---------------- cast ----------------
type Who = { o: Outfit; seed: number; key: string };
const BASE = (jacket: string, extra: Partial<Outfit> = {}): Outfit => ({ jacket, pants: "#3a3f52", boots: "#2a2420", hat: "hair", hair: "#3a2a20", buttons: jacket, skin: "#f0d2b0", noDrop: true, ...extra });
/** a conference's initials on a fan's cap (plain block letters, no wordmark) */
const CONF_MARK: Record<string, string> = { "SEC": "SEC", "Big 12": "B12", "Big Ten": "B10", "ACC": "ACC", "MAC": "MAC", "Conference USA": "CUSA", "Mountain West": "MW", "Pac-12": "P12", "American": "AAC", "Sun Belt": "SBC" };
const SKINS = ["#f0d2b0", "#a87048", "#e2b48c", "#7c5034", "#f4d8ba", "#c99a6c"], HAIRS = ["#3a2a20", "#1a1414", "#5a3a24", "#c9a050", "#8a8480", "#a8522a"];
const confFan = (k: string, i: number): Who => { const c = CONFS[k];
  return { o: BASE(c.col, { pants: "#3a3f52", hat: "cap", cap: c.col, capMark: CONF_MARK[k], markCol: c.fg, browLow: true, skin: SKINS[i % 6], hair: HAIRS[(i * 5) % 6], collar: c.fg, buttons: c.fg, build: i % 4 === 2 ? "stout" : undefined }), seed: 960 + i, key: "conf:" + k }; };
/** the four AIs as hosts (as in football/world.ts), the conferences' fans, the viewer who asked, the subscribe card's mayor */
export const OUT: Record<string, Who> = {
  "ai:claude": { o: BASE("#d97745", { shirt: "#f6f2e8", hair: "#5a3a24" }), seed: 951, key: "ai:claude" },
  "ai:gpt": { o: BASE("#12a37f", { shirt: "#f6f2e8", hair: "#1a1414", skin: "#c99a6c" }), seed: 952, key: "ai:gpt" },
  "ai:grok": { o: BASE("#22222a", { shirt: "#f6f2e8", hair: "#8a8480", glasses: true }), seed: 953, key: "ai:grok" },
  "ai:gemini": { o: BASE("#3f7fe8", { shirt: "#f6f2e8", hair: "#c9a050", skin: "#e2b48c" }), seed: 954, key: "ai:gemini" },
  ...Object.fromEntries(Object.keys(CONF_MARK).map((k, i) => ["conf:" + k, confFan(k, i)])),
  viewer: { o: BASE("#6a7a8c", { pants: "#2e3442", hat: "cap", cap: "#2e3442", browLow: true, skin: "#e2b48c", hair: "#3a2a20" }), seed: 977, key: "viewer" },
  june: { o: BASE("#6a3a6a", { pants: "#6a3a6a", dress: "#6a3a6a", sash: "#d8b04a", shirt: "#f6f2e8", hair: "#c9a050", skin: "#f2d4b4" }), seed: 910, key: "june" },
  man: { o: BASE("#5a5a5a"), seed: 999, key: "man" },
};
/** who -> outfit: this kit's table first, then the shared looks, then a plain person */
export const whoIs = (who: string): Who => OUT[who] ?? cast(who) ?? OUT.man;

const SUc = 0.00216;
const tier = (d: number): [number, number, number] => d < 3.2 ? [1800, 3000, 3.0] : d < 6.5 ? [1080, 1800, 1.8] : d < 16 ? [480, 800, 0.8] : [240, 400, 0.4];

class CardPool {
  list: THREE.Mesh[] = [];
  constructor(root: THREE.Object3D, tex: THREE.Texture, n: number, w: number, h: number, cut = false) {
    const mat = new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide, fog: false, alphaTest: cut ? 0.5 : 0 });
    for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.visible = false; m.layers.set(NOINK); m.renderOrder = 3; root.add(m); this.list.push(m); }
  }
  hide() { for (const m of this.list) m.visible = false; }
  put(k: number, p: V3, cam: THREE.Camera, spin: number, s: number, flat: boolean) { const m = this.list[k]; if (!m) return; m.visible = true; m.position.set(...p);
    if (flat) m.quaternion.setFromEuler(new THREE.Euler(-Math.PI / 2, 0, spin)); else { m.quaternion.copy(cam.quaternion); m.rotateZ(spin); } m.scale.setScalar(s); }
}

export class SdWorld {
  root = new THREE.Group();
  private set: FootballSet;
  private pool = new Pool();
  private actors: Actor[] = []; private fxs: Fx[] = [];
  private hemi: THREE.HemisphereLight; private sun: THREE.DirectionalLight;
  private fog = new THREE.Fog("#2a2024", 80, 600); private bg = new THREE.Color();
  private grass: Grass; private cards: Record<string, CardPool> = {};
  private labels = ITEMS().filter((i) => i.kind !== "chips" && i.kind !== "tag") as QaLabel[]; private echoes = labelEchoes(ITEMS().filter((i) => i.kind !== "chips" && i.kind !== "tag") as QaLabel[], words().map((w) => ({ w: w.w, f: Math.round(w.s * FPS) })), (f) => CAPTION_MUTE.some(([a, b]) => f >= a && f < b));
  private lastPeople: { back: boolean; name: string; p: V3; low: boolean; extra: boolean; s: number; mode?: string; seated: boolean; holds: boolean }[] = [];
  private ray = new THREE.Raycaster();
  private frustum = new THREE.Frustum(); private m4 = new THREE.Matrix4(); private sph = new THREE.Sphere(); private v = new THREE.Vector3();
  private faceKey = { board: "", desk: "" };

  constructor(kit: Kit) {
    void kit; const R = this.root;
    this.hemi = new THREE.HemisphereLight("#ffe9d0", "#5c4a44", 0.6);
    this.sun = new THREE.DirectionalLight("#fff0d6", 2.4); this.sun.castShadow = true; this.sun.shadow.mapSize.set(4096, 4096);
    R.add(this.hemi, this.sun, this.sun.target);
    this.set = buildFootballSet(); R.add(this.set.group);
    this.grass = new Grass(this.set.group, this.set.turf, 0.4);
  }
  /** the things people hold: a conference's or team's plate ("p:SEC"), the season file, the cup */
  private card(kind: string): CardPool { const R = this.root; let c = this.cards[kind];
    if (!c) c = this.cards[kind] = kind.startsWith("p:") ? new CardPool(R, plateTex(kind.slice(2)), 4, 0.84, 0.29) : kind === "bid" ? new CardPool(R, bidTex(), 3, 0.5, 0.254)
      : kind === "file" ? new CardPool(R, fileTex(), 4, 0.42, 0.52) : kind === "cup" ? new CardPool(R, cupTex(), 3, 0.4, 0.56, true) : new CardPool(R, noteTex("C"), 6, 0.36, 0.21);
    return c; }
  private actor(i: number) { while (this.actors.length <= i) this.actors.push(new Actor(this.root)); return this.actors[i]; }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }

  /** pose the world for shot `id` (spec st) at frame f */
  update(_id: number, st: St3, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const t = f / FPS, light: Light = st.light, L = LP[light], c = st.cam;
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
    const sc = this.sun.shadow.camera; sc.left = -Rr; sc.right = Rr; sc.top = Rr; sc.bottom = -Rr; sc.near = 1; sc.far = 420; sc.updateProjectionMatrix();
    this.sun.shadow.bias = L.bias; this.sun.shadow.normalBias = L.normalBias * (Rr / 12);
    TONE.uLitCol.value.set(...L.lit); TONE.uShadeCol.value.set(...L.shade); TONE.uShadeLift.value.set(...L.lift);
    TONE.uLambert.value = L.lambert; TONE.uSideK.value = L.sideK; TONE.uTerm.value = L.term; TONE.uBounce.value.set(...LK.bounce); TONE.uSat.value = LK.sat;
    CHAR.uCharTint.value.set(...L.charTint); CHAR.uCharShade.value = L.charShade; CHAR.uGrad.value = L.charGrad;
    CHAR.uBodyGrad.value = L.bodyGrad; CHAR.uSideTint.value.set(...L.sideTint); CHAR.uLamp.value.x = 0;
    untone(L.fog, this.fog.color); this.fog.near = L.fogNear; this.fog.far = L.fogFar; scene.fog = this.fog; scene.background = this.bg.set(BG[light]);
    // ---- the set's dressing: the teams, the brand spots, the board, the desk's plate (whose answer this is) ----
    const S = this.set;
    S.skies.day.visible = light === "day"; S.skies.storm.visible = light === "storm"; S.skies.dusk.visible = light === "dusk"; this.grass.update(cam);
    const tm = st.teams ?? HOME; S.dress(tm[0], tm[1]);
    S.brands(BRAND_KEY, 3);
    if (st.board) { const bd = st.board, key = bd.kind + bd.key + (bd.hi ?? []).join(".") + (bd.kind !== "page" && bd.focus ? "f" + bd.focus.join("-") : "");
      if (this.faceKey.board !== key) { this.faceKey.board = key; S.board.map = boardTex(bd); S.board.needsUpdate = true; } }
    { const key = st.town ?? "none"; if (this.faceKey.desk !== key) { this.faceKey.desk = key; const tw = st.town ? TOWN[st.town] : null;
      S.deskSign.map = tw ? signTex(" ", tw.col, tw.fg) : signTex("THE AI DESK"); S.deskSign.needsUpdate = true; } }
    // ---- props ----
    for (const p of Object.values(this.cards)) p.hide();
    const cn: Record<string, number> = {};
    for (const cd of st.cards ?? []) { const k = cn[cd.kind] ?? 0; cn[cd.kind] = k + 1; this.card(cd.kind).put(k, cd.p, cam, cd.spin, cd.s, !!cd.flat); }
    // ---- cast ----
    this.frustum.setFromProjectionMatrix(this.m4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    const right = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0);
    const lightA = Math.round(Math.atan2(-sunDir.y, sunDir.dot(right)) / (Math.PI / 4)) * (Math.PI / 4);
    const blink = (seed: number) => { const n2 = Math.floor((t + seed * 0.37) / 2.3), ph = (t + seed * 0.37) - n2 * 2.3; return ph < 0.13 ? 1 : 0; };
    const people = (st.people ?? []).map((q0) => { const w = whoIs(q0.who); return { q: w.o.moustache && q0.expr === "shock" ? { ...q0, expr: "nervous" as const } : q0, w }; });
    this.lastPeople = people.map(({ q }) => ({ back: backTo(q, cam), name: q.who, p: q.p, low: !!q.low, extra: !!q.extra || !!q.side, s: q.s ?? 1, mode: q.mode, seated: !!q.seated, holds: !!q.hw?.length || !!q.side?.carry }));
    let ai = 0;
    for (const { q, w } of people) {
      if (!this.frustum.intersectsSphere(this.sph.set(this.v.set(q.p[0], q.p[1] + 1.1, q.p[2]), 3.5))) continue;
      const d = cam.position.distanceTo(this.v.set(q.p[0], q.p[1] + 1.2, q.p[2]));
      const [cw, ch, kk] = tier(d), act = this.actor(ai++), bl = blink(w.seed), ks = q.s ?? 1;
      const o3 = V(...q.p), nx = cam.position.x - q.p[0], nz2 = cam.position.z - q.p[2], nl2 = Math.hypot(nx, nz2) || 1, n3 = V(nx / nl2, 0, nz2 / nl2), crs = V(n3.z, 0, -n3.x);
      const onCard = (wp: THREE.Vector3): [number, number] => { const dir = wp.clone().sub(cam.position), tt = o3.clone().sub(cam.position).dot(n3) / dir.dot(n3), pc = cam.position.clone().addScaledVector(dir, tt); return [pc.clone().sub(o3).dot(crs) / ks, (pc.y - q.p[1]) / ks]; };
      const back = backTo(q, cam), mirror = !!q.side && (q.side.mirror !== (right.x < 0)), lt = mirror ? Math.PI - lightA : lightA;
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
      act.mesh.visible = true; act.mesh.position.set(...q.p);
      act.mesh.rotation.set(0, Math.atan2(cam.position.x - q.p[0], cam.position.z - q.p[2]), q.tilt ?? 0);
      act.mesh.scale.set((mirror ? -1 : 1) * ks, ks, 1); act.mesh.castShadow = false; act.mesh.receiveShadow = false;
      act.caster.visible = !q.air; act.caster.position.set(...q.p); act.caster.scale.copy(act.mesh.scale); act.caster.rotation.set(0, Math.atan2(sunDir.x, sunDir.z), 0);
    }
    for (let i = ai; i < this.actors.length; i++) this.actors[i].mesh.visible = this.actors[i].caster.visible = false;
    // ---- contact shadows ----
    let fi = 0;
    for (const { q } of people) { if (q.low || q.air) continue; const pos: V3 = [q.p[0], q.p[1] + 0.03, q.p[2]];
      if (!this.frustum.intersectsSphere(this.sph.set(this.v.set(...pos), 0.6))) continue;
      const e2 = this.fx(fi++); e2.r = this.pool.req("blob|contact|#4a4436", 128, 128, 1, (p) => fxContact(p, "#4a4436"));
      e2.use(false); e2.mesh.visible = true; e2.mesh.position.set(...pos); e2.mesh.rotation.set(-Math.PI / 2, 0, 0); e2.mesh.scale.set(0.55, 0.42, 1); }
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
    { const rect = (c: V3, x0: number, x1: number, y0: number, y1: number): Rect | null => { let a = 9, b = -9, cc = 9, d = -9;
        for (const [dx, dy] of [[x0, y0], [x1, y0], [x0, y1], [x1, y1]]) { p.set(c[0], c[1] + dy, c[2]).addScaledVector(right, dx); if (p.clone().sub(cam.position).dot(cam.getWorldDirection(this.v)) < 0.15) return null; p.project(cam); a = Math.min(a, p.x); b = Math.max(b, p.x); cc = Math.min(cc, p.y); d = Math.max(d, p.y); }
        return [a, cc, b, d]; };
      const ppl: QaPerson[] = this.lastPeople.map((q) => ({ name: q.name, head: rect(q.p, -0.25 * q.s, 0.25 * q.s, 1.2 * q.s, 1.68 * q.s), body: rect(q.p, -0.17 * q.s, 0.17 * q.s, 0.72 * q.s, 1.12 * q.s), extra: q.extra, holds: q.holds, mode: q.mode, seated: q.seated }));
      out.push(...screenChecks({ f, people: ppl, labels: f >= 0 ? this.labels : [], echoes: this.echoes })); }
    // everyone stands on the ground (the field, the desk's stage, the lawn), not sunk into it or floating
    for (const q of st.people ?? []) { if (q.air) continue; const g = fbGroundY(q.p[0], q.p[2]); if (Math.abs(q.p[1] - g) > 0.12) out.push(`${q.who}: ${(q.p[1] - g).toFixed(2)} m off the ground`); }
    { const c = cam.position, g = fbGroundY(c.x, c.z); if (c.y < g + 0.3) out.push(`camera: under the ground (${(g - c.y).toFixed(1)} m)`); }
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
        if (!m.isMesh || (m as unknown as THREE.InstancedMesh).isInstancedMesh) return false;
        let o: THREE.Object3D | null = m; while (o) { if (!o.visible) return false; o = o.parent; }
        return !(Array.isArray(mat) ? false : mat.transparent || (mat as THREE.Material & { alphaTest?: number }).alphaTest > 0 || mat.colorWrite === false);
      });
      if (hit && hit.distance < dist - r) out.push(`${name}: hidden behind something ${(dist - hit.distance).toFixed(2)} m in front of it (${((hit.object as THREE.Mesh).material as THREE.Material).name || (hit.object as THREE.Mesh).geometry.type} at ${hit.point.x.toFixed(1)}, ${hit.point.y.toFixed(1)}, ${hit.point.z.toFixed(1)})`);
    }
    return out;
  }
}
