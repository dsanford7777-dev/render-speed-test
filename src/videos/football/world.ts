// The football world: the shared football set (shared/footballSet.ts: stadium, analyst desk, war room) with the kits'
// usual cast, lights and cards. This is the smallest world that shows the set; an episode copies this folder (or swaps
// its own world's buildTown() for buildFootballSet()) and adds its own story on top.
// Who can stand in it: anyone looks.ts knows ("coach:Scalley", "coach@Utah:headset", "player:Dampier:helmet",
// "player@Georgia:15", "fan@Utah:3"), the four AI hosts below ("ai:claude" ...), or anyone added to OUT.
import * as THREE from "three";
import { V } from "../bridge/build";
import { Pen, bodyFront, bodySide, fxContact, Outfit } from "../bridge/toon";
import { LIGHTS, LOOK, LightPreset, WorldLook } from "../bridge/lights";
import { TONE, CHAR, untone } from "../bridge/shade";
import { NOINK } from "../bridge/ink";
import { Pool, Actor, Fx } from "../bridge/cast";
import { Grass } from "../bridge/grass";
import type { Person3 } from "../cfp/story";
import { buildFootballSet, FB_START_TEAMS, FootballSet, teamPlateTex, V3 } from "../shared/footballSet";
import { cast } from "../shared/looks";

export type Light = "day" | "storm" | "dusk";
export type FbCard = { /** "p:Utah" = that team's plate */ kind: string; p: V3; s: number; spin?: number; flat?: boolean };
/** one frame of the football world */
export type FbSt = { light?: Light; cam: { pos: V3; look: V3; fov: number; roll?: number }; focus?: V3; dof?: number; shadowR?: number;
  people?: Person3[]; cards?: FbCard[];
  /** the two teams on the set: [home, away] (end zones, banners, the crowd) */
  teams?: [string, string];
  /** what the board shows (the sideline board, the big screen and the war room's board share it) */
  board?: { key: string; tex: () => THREE.Texture };
  /** the plate on the analyst desk's front */
  desk?: { key: string; tex: () => THREE.Texture };
  /** the video's name: decides which brand spots are dressed (shared/brands.ts); leave out for none */
  brandsFor?: string; brandCount?: number };

const D = LIGHTS.day;
const LP: Record<Light, LightPreset> = {
  day: { ...D, fogNear: 220, fogFar: 1700, lit: [1.4, 1.33, 1.18], shade: [0.47, 0.48, 0.56], lift: [0.06, 0.06, 0.08], charTint: [1.01, 0.99, 0.96], sideTint: [0.9, 0.91, 0.95], hemiI: 0.68, sunI: 2.35, sunCol: "#fff4e4", sky: "#98c0ea", ground: "#7a8a58", fog: "#d8e2e6" },
  storm: { ...D, fogNear: 30, fogFar: 380, lit: [0.84, 0.88, 0.97], shade: [0.42, 0.45, 0.53], lift: [0.05, 0.055, 0.07], charTint: [0.84, 0.88, 0.97], sideTint: [0.86, 0.88, 0.95], hemiI: 0.78, sunI: 0.8, sunCol: "#c8d4e8", sky: "#8a94a8", ground: "#4a5248", fog: "#727b86" },
  dusk: { ...D, fogNear: 200, fogFar: 1700, lit: [1.26, 1.0, 0.8], shade: [0.44, 0.38, 0.4], lift: [0.065, 0.052, 0.058], charTint: [1.06, 0.94, 0.86], sideTint: [0.9, 0.86, 0.9], hemiI: 0.6, sunI: 1.9, sunCol: "#ffb878", sky: "#8a86a8", ground: "#6a5a44", fog: "#d8b494" },
};
const LK: WorldLook = LOOK.day;
const BG: Record<Light, string> = { day: "#d8e2e6", storm: "#727b86", dusk: "#d8b494" };
const SUN: Record<Light, V3> = { day: [-0.32, 0.66, -0.68], storm: [-0.32, 0.66, -0.68], dusk: [-0.5, 0.36, -0.72] };

type Who = { o: Outfit; seed: number; key: string };
const BASE = (jacket: string, extra: Partial<Outfit> = {}): Outfit => ({ jacket, pants: "#3a3f52", boots: "#2a2420", hat: "hair", hair: "#3a2a20", buttons: jacket, skin: "#f0d2b0", noDrop: true, ...extra });
/** the four AIs as hosts: a jacket in each AI's colour (no company logo anywhere), and a plain person for anyone unknown */
export const OUT: Record<string, Who> = {
  "ai:claude": { o: BASE("#d97745", { shirt: "#f6f2e8", hair: "#5a3a24" }), seed: 951, key: "ai:claude" },
  "ai:gpt": { o: BASE("#12a37f", { shirt: "#f6f2e8", hair: "#1a1414", skin: "#c99a6c" }), seed: 952, key: "ai:gpt" },
  "ai:grok": { o: BASE("#22222a", { shirt: "#f6f2e8", hair: "#8a8480", glasses: true }), seed: 953, key: "ai:grok" },
  "ai:gemini": { o: BASE("#3f7fe8", { shirt: "#f6f2e8", hair: "#c9a050", skin: "#e2b48c" }), seed: 954, key: "ai:gemini" },
  man: { o: BASE("#5a5a5a"), seed: 999, key: "man" },
};
/** who -> outfit: the kit's own table first, then the shared looks, then a plain person */
export const whoIs = (who: string): Who => OUT[who] ?? cast(who) ?? OUT.man;

const SUc = 0.00216;
const tier = (d: number): [number, number, number] => d < 3.2 ? [1800, 3000, 3.0] : d < 6.5 ? [1080, 1800, 1.8] : d < 16 ? [480, 800, 0.8] : [240, 400, 0.4];
const backTo = (q: Person3, cam: THREE.Camera) => { if (q.heading === undefined || q.side) return false;
  const dx = q.p[0] - cam.position.x, dz = q.p[2] - cam.position.z, d = Math.hypot(dx, dz) || 1; return (dx * Math.sin(q.heading) + dz * Math.cos(q.heading)) / d > 0.2; };

class CardPool {
  list: THREE.Mesh[] = [];
  constructor(root: THREE.Object3D, tex: THREE.Texture, n: number, w: number, h: number) {
    const mat = new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide, fog: false });
    for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.visible = false; m.layers.set(NOINK); m.renderOrder = 3; root.add(m); this.list.push(m); }
  }
  hide() { for (const m of this.list) m.visible = false; }
  put(k: number, p: V3, cam: THREE.Camera, spin: number, s: number, flat: boolean) { const m = this.list[k]; if (!m) return; m.visible = true; m.position.set(...p);
    if (flat) m.quaternion.setFromEuler(new THREE.Euler(-Math.PI / 2, 0, spin)); else { m.quaternion.copy(cam.quaternion); m.rotateZ(spin); } m.scale.setScalar(s); }
}

export class FbWorld {
  root = new THREE.Group();
  set: FootballSet;
  private pool = new Pool(); private actors: Actor[] = []; private fxs: Fx[] = [];
  private hemi: THREE.HemisphereLight; private sun: THREE.DirectionalLight;
  private fog = new THREE.Fog("#2a2024", 80, 600); private bg = new THREE.Color();
  private grass: Grass; private cards: Record<string, CardPool> = {};
  private frustum = new THREE.Frustum(); private m4 = new THREE.Matrix4(); private sph = new THREE.Sphere(); private v = new THREE.Vector3();
  private faceKey = { board: "", desk: "" };
  /** the faces the set was built with (the board's is empty, the desk's says THE AI DESK): what a shot that gives none shows */
  private first: { board: THREE.Texture | null; desk: THREE.Texture | null } = { board: null, desk: null };

  constructor() {
    const R = this.root;
    this.hemi = new THREE.HemisphereLight("#ffe9d0", "#5c4a44", 0.6);
    this.sun = new THREE.DirectionalLight("#fff0d6", 2.4); this.sun.castShadow = true; this.sun.shadow.mapSize.set(4096, 4096);
    R.add(this.hemi, this.sun, this.sun.target);
    this.set = buildFootballSet(); R.add(this.set.group); this.first = { board: this.set.board.map, desk: this.set.deskSign.map };
    this.grass = new Grass(this.set.group, this.set.turf, 0.4);
  }
  private card(kind: string): CardPool { let c = this.cards[kind]; if (!c) c = this.cards[kind] = new CardPool(this.root, teamPlateTex(kind.replace(/^p:/, "")), 6, 0.84, 0.29); return c; }
  private actor(i: number) { while (this.actors.length <= i) this.actors.push(new Actor(this.root)); return this.actors[i]; }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }

  /** pose the world for one frame; returns the point the lens should focus on */
  update(st: FbSt, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const t = f / 30, light: Light = st.light ?? "day", L = LP[light], c = st.cam;
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll ?? 0);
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
    // ---- the set's dressing ----
    const S = this.set;
    S.skies.day.visible = light === "day"; S.skies.storm.visible = light === "storm"; S.skies.dusk.visible = light === "dusk"; this.grass.update(cam);
    // Every shot is drawn from its own `st` alone: a shot that names no teams, board or desk plate gets the set's starting
    // ones, never what the shot before it left behind. (A render is cut into chunks, and a still is drawn on its own, so a
    // left-over face would show in some frames of a shot and not in others.)
    const tm = st.teams ?? FB_START_TEAMS; S.dress(tm[0], tm[1]);
    S.brands(st.brandsFor ?? "", st.brandsFor ? st.brandCount ?? 3 : 0);
    const bk = st.board?.key ?? "", dk = st.desk?.key ?? "";
    if (this.faceKey.board !== bk) { this.faceKey.board = bk; S.board.map = st.board ? st.board.tex() : this.first.board; S.board.needsUpdate = true; }
    if (this.faceKey.desk !== dk) { this.faceKey.desk = dk; S.deskSign.map = st.desk ? st.desk.tex() : this.first.desk; S.deskSign.needsUpdate = true; }
    for (const p of Object.values(this.cards)) p.hide();
    const cn: Record<string, number> = {};
    for (const cd of st.cards ?? []) { const k = cn[cd.kind] ?? 0; cn[cd.kind] = k + 1; this.card(cd.kind).put(k, cd.p, cam, cd.spin ?? 0, cd.s, !!cd.flat); }
    // ---- cast ----
    this.frustum.setFromProjectionMatrix(this.m4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    const right = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0);
    const lightA = Math.round(Math.atan2(-sunDir.y, sunDir.dot(right)) / (Math.PI / 4)) * (Math.PI / 4);
    const blink = (seed: number) => { const n2 = Math.floor((t + seed * 0.37) / 2.3), ph = (t + seed * 0.37) - n2 * 2.3; return ph < 0.13 ? 1 : 0; };
    const people = (st.people ?? []).map((q) => ({ q, w: whoIs(q.who) }));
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
}
