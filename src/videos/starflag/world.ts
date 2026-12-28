// The starflag world: five sets at one spot (sets.ts), flat look-B people (bridge/toon.ts), painted cards (paint.ts) for the
// flag, scissors, snippets, letters and ships. No card shadows (contact blobs only).
import * as THREE from "three";
import { V, Kit } from "../bridge/build";
import { Pen, bodyFront, bodySide, fxContact, Outfit } from "../bridge/toon";
import { LIGHTS, LOOK, LightPreset, WorldLook } from "../bridge/lights";
import { TONE, CHAR, untone } from "../bridge/shade";
import { NOINK } from "../bridge/ink";
import { Pool, Actor, Fx } from "../bridge/cast";
import { screenChecks, labelEchoes, QaPerson, Rect } from "../bridge/checks";
import { V3, FPS, SUN } from "./place";
import { buildSets, buildProp, PropKind } from "./sets";
import { CARD_TEX } from "./paint";
import type { St3, Light, Card } from "./story";
import { ITEMS, CAPTION_MUTE } from "./story";
import { words } from "./timeline";

const D = LIGHTS.day;
const P0 = (sky: string, lit: [number, number, number], shade: [number, number, number] = [0.4, 0.39, 0.42]): LightPreset => ({ ...D, fogNear: 80, fogFar: 600, lit, shade, lift: [0.06, 0.06, 0.065], charTint: [1.02, 0.98, 0.94], sideTint: [0.92, 0.9, 0.9], hemiI: 0.8, sunI: 0, sunCol: "#ffffff", sky, ground: "#6a5a48", fog: "#2a2420" });
const LP: Record<Light, LightPreset> = { parlor: P0("#e8d8b8", [1.14, 1.06, 0.96]), day: P0("#e0e4ec", [1.16, 1.12, 1.04]), dawn: P0("#f0d0b8", [1.18, 1.06, 0.94]), night: P0("#8a90b8", [0.86, 0.86, 1.02], [0.34, 0.34, 0.46]), museum: P0("#dce4f0", [1.16, 1.14, 1.1]), grave: P0("#d0d4d8", [1.08, 1.08, 1.06]) };
const LK: WorldLook = LOOK.day;

type Who = { o: Outfit; seed: number };
const H = (o: Partial<Outfit>) => ({ noParting: true, hairTop: 0.15, browY: 15, browLevel: true, ...o });
const man = (jacket: string, pants: string, hair: string, o: Partial<Outfit> = {}) => H({ jacket, pants, boots: "#1e1e22", hat: "hair", hair, browCol: hair, skin: "#eec4a0", buttons: jacket, sleeve: jacket, shirt: "#f4f0e6", tie: "#2a2a30", ...o }) as Outfit;
const woman = (dress: string, hair: string, o: Partial<Outfit> = {}) => H({ jacket: dress, pants: dress, dress, boots: "#2a1e18", hat: "hair", hair, browCol: hair, skin: "#f2cca8", buttons: "#f2eee4", shirt: "#f2eee4", sleeve: dress, ...o }) as Outfit;
export const OUT: Record<string, Who> = {
  georgiana: { o: woman("#6a3a6a", "#4a2e1e"), seed: 9101 },
  louisa: { o: woman("#2e5a6a", "#7a4a2a"), seed: 9102 },
  girl: { o: woman("#d89a32", "#8a5a30", { build: "kid" }), seed: 9103 },
  widow: { o: woman("#24222a", "#5a3a24", { hat: "bonnet", cap: "#1a181e" }), seed: 9104 },
  appleton: { o: man("#3a3a44", "#32323a", "#5a3a24", { moustache: "#5a3a24" }), seed: 9105 },
  veteran: { o: man("#6a5a3a", "#4a4038", "#8e8a86"), seed: 9106 },
  salisbury: { o: man("#7a4a30", "#3e342c", "#5a4a3a", { glasses: true }), seed: 9107 },
  key: { o: man("#2a2a3a", "#3a3a44", "#4a2e1c", { tie: "#f4f0e6" }), seed: 9108 },
  armistead: { o: man("#22325e", "#e8e2d4", "#5a3a24", { hat: "shako", buttons: "#e0b448", sash: "#b8302a", boots: "#141418" }), seed: 9109 },
  soldier: { o: man("#2e4a7a", "#d8d2c4", "#3a2a1e", { hat: "shako", buttons: "#d8dce0" }), seed: 9110 },
  official: { o: man("#2e3a32", "#3a3a40", "#6a6660", { hat: "tophat", cap: "#1c1a20", tie: "#7a2a2a" }), seed: 9111 },
  lincoln: { o: man("#1c1c22", "#1c1c22", "#2a1e16", { hat: "tophat", cap: "#141318", beard: "#2a1e16", beardShort: true, beardNoPatch: true }), seed: 9112 },
  eben: { o: man("#4a4e58", "#3a3e46", "#8e8a86", { moustache: "#8e8a86" }), seed: 9113 },
  curator: { o: man("#5a6a48", "#4a4238", "#3a2a1e", { glasses: true, tie: "#7a3a2a" }), seed: 9114 },
  visitorW: { o: woman("#2e7a6a", "#c8a060"), seed: 9115 },
  visitorK: { o: man("#d8742a", "#4a5a6a", "#6a4224", { build: "kid" }), seed: 9116 },
  man: { o: man("#5a5a5a", "#4a4a4a", "#3a2a20"), seed: 999 },
};
for (const w of Object.values(OUT)) { w.o.noDrop = true; w.o.noseOut = true; if (w.o.hat === "shako" || w.o.hat === "tophat") w.o.browUnderBrim = true; }
const SUc = 0.00216;
const KIDQ = 0.73;
const tier = (d: number): [number, number, number] => d < 3.2 ? [1800, 3000, 3.0] : d < 8 ? [1080, 1800, 1.8] : d < 16 ? [480, 800, 0.8] : [240, 400, 0.4];

/** a painted card: cloth (the flags) has folds and can fly (wave) from its hoist edge */
class Cards {
  private pools = new Map<string, THREE.Mesh[]>(); private used = new Map<string, number>();
  constructor(private root: THREE.Object3D) {}
  reset() { this.used.clear(); for (const l of this.pools.values()) for (const m of l) m.visible = false; }
  put(c: Card, cam: THREE.Camera, f: number) {
    const cloth = c.tex.startsWith("flag_"), n = this.used.get(c.tex) ?? 0; this.used.set(c.tex, n + 1);
    let l = this.pools.get(c.tex); if (!l) { l = []; this.pools.set(c.tex, l); }
    while (l.length <= n) { const t = CARD_TEX[c.tex]();
      const mat = c.tex === "burst" || c.tex === "ship" ? new THREE.MeshBasicMaterial({ map: t, alphaTest: 0.4, side: THREE.DoubleSide, fog: false }) : new THREE.MeshLambertMaterial({ map: t, emissiveMap: t, emissive: new THREE.Color(0.34, 0.34, 0.34), alphaTest: 0.4, side: THREE.DoubleSide });
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1, cloth ? 60 : 1, cloth ? 24 : 1), mat); m.layers.set(NOINK); this.root.add(m); l.push(m); }
    const m = l[n]; m.visible = true; m.position.set(...c.p); m.scale.set(c.w, c.h, 1);
    if (c.face === "floor") m.rotation.set(-Math.PI / 2, 0, Math.PI + (c.spin ?? 0));
    else if (c.face === "cam") { m.quaternion.copy(cam.quaternion); m.rotateZ(c.spin ?? 0); }
    else { m.rotation.set(0, Math.PI, c.spin ?? 0); }
    if (cloth) { const g = m.geometry as THREE.PlaneGeometry, p = g.attributes.position as THREE.BufferAttribute, wave = c.wave ?? 0;
      for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), u = x + 0.5;
        // hung cloth: soft upright folds; flying cloth: a travelling ripple growing from the hoist
        p.setZ(i, wave ? wave * u * Math.sin(u * 11 - f * 0.22 + y * 2) : 0.035 * Math.sin(u * 27 + Math.sin(y * 3) * 0.6) * (0.4 + 0.6 * (0.5 - y))); }
      p.needsUpdate = true; g.computeVertexNormals(); }
  }
}

export class StarWorld {
  root = new THREE.Group();
  private pool = new Pool(); private actors: Actor[] = []; private fxs: Fx[] = [];
  private hemi = new THREE.HemisphereLight("#ffe9d0", "#5c4a44", 0.6);
  private sun = new THREE.DirectionalLight("#fff0d6", 0);
  private fog = new THREE.Fog("#2a2024", 80, 600); private bg = new THREE.Color();
  private env = buildSets(); private cards: Cards;
  private grips: THREE.Mesh[] = [];
  private labels = ITEMS(); private echoes = labelEchoes(ITEMS(), words().map((w) => ({ w: w.w, f: Math.round(w.s * FPS) })), (f) => CAPTION_MUTE.some(([a, b]) => f >= a && f < b));
  private lastPeople: { name: string; p: V3; extra: boolean; s: number; holds: boolean; low: boolean; seated: boolean }[] = [];
  private props = new Map<string, THREE.Group[]>();
  private frustum = new THREE.Frustum(); private m4 = new THREE.Matrix4(); private sph = new THREE.Sphere(); private v = new THREE.Vector3();

  constructor(kit: Kit) {
    void kit; const R = this.root;
    R.add(this.hemi, this.sun, this.sun.target, this.env.group);
    this.cards = new Cards(R);
    const gm = new THREE.MeshBasicMaterial({ color: "#120c16" }); for (let i = 0; i < 10; i++) { const m = new THREE.Mesh(new THREE.CircleGeometry(1, 20), gm); m.visible = false; m.layers.set(NOINK); R.add(m); this.grips.push(m); }
  }
  private actor(i: number) { while (this.actors.length <= i) this.actors.push(new Actor(this.root)); return this.actors[i]; }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }

  update(_id: number, st: St3, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const light = st.light, L = LP[light], c = st.cam;
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll);
    cam.fov = c.fov; cam.near = 0.05; cam.far = 4000; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); cam.layers.enable(NOINK);
    const focus = V(...(st.focus ?? c.look));
    const sunDir = this.v.set(...SUN).normalize().clone();
    this.hemi.color.set(L.sky); this.hemi.groundColor.set(L.ground); this.hemi.intensity = L.hemiI;
    this.sun.intensity = L.sunI; this.sun.castShadow = false;
    TONE.uLitCol.value.set(...L.lit); TONE.uShadeCol.value.set(...L.shade); TONE.uShadeLift.value.set(...L.lift);
    TONE.uLambert.value = L.lambert; TONE.uSideK.value = L.sideK; TONE.uTerm.value = L.term; TONE.uBounce.value.set(...LK.bounce); TONE.uSat.value = LK.sat;
    CHAR.uCharTint.value.set(...L.charTint); CHAR.uCharShade.value = L.charShade; CHAR.uGrad.value = L.charGrad;
    CHAR.uBodyGrad.value = L.bodyGrad; CHAR.uSideTint.value.set(...L.sideTint); CHAR.uLamp.value.x = 1;
    untone(L.fog, this.fog.color); this.fog.near = L.fogNear; this.fog.far = L.fogFar; scene.fog = this.fog; scene.background = this.bg.set("#1a1620");
    for (const [k, g] of Object.entries(this.env.sets)) g.visible = k === st.set;
    this.env.morning.visible = light === "dawn";
    for (const l of this.props.values()) for (const g of l) g.visible = false;
    { const used: Record<string, number> = {};
      for (const q of st.props ?? []) { const n = used[q.kind] ?? 0; used[q.kind] = n + 1;
        let l = this.props.get(q.kind); if (!l) { l = []; this.props.set(q.kind, l); }
        while (l.length <= n) { const g = buildProp(q.kind as PropKind); this.root.add(g); l.push(g); }
        l[n].visible = true; l[n].position.set(...q.p); l[n].rotation.set(0, q.yaw ?? 0, 0); l[n].scale.setScalar(q.s ?? 1); } }
    this.cards.reset();
    for (const cd of st.cards ?? []) this.cards.put(cd, cam, f);
    this.grips.forEach((m, i) => { const q = st.grips?.[i]; m.visible = !!q; if (!q) return; m.position.set(...q); m.quaternion.copy(cam.quaternion); m.translateZ(0.03); m.scale.setScalar(0.03); });
    const right = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0);
    this.frustum.setFromProjectionMatrix(this.m4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    const lightA = Math.round(Math.atan2(-sunDir.y, sunDir.dot(right)) / (Math.PI / 4)) * (Math.PI / 4);
    const people = (st.people ?? []).map((q) => ({ q, w: OUT[q.who] ?? OUT.man }));
    this.lastPeople = people.map(({ q, w }) => ({ name: q.who, p: q.p, extra: !!q.extra, s: (q.s ?? 1) * (w.o.build === "kid" ? KIDQ : 1), holds: !!q.hw?.length, low: !!q.low, seated: !!q.seated }));
    let ai = 0;
    for (const { q, w } of people) {
      if (!this.frustum.intersectsSphere(this.sph.set(this.v.set(q.p[0], q.p[1] + 1.1, q.p[2]), 3.5))) continue;
      const d = cam.position.distanceTo(this.v.set(q.p[0], q.p[1] + 1.2, q.p[2]));
      const [cw, ch, kk] = tier(d), act = this.actor(ai++), ks = q.s ?? 1;
      const o3 = V(...q.p), nx = cam.position.x - q.p[0], nz = cam.position.z - q.p[2], nl = Math.hypot(nx, nz) || 1, n3 = V(nx / nl, 0, nz / nl), crs = V(n3.z, 0, -n3.x);
      const onCard = (wp: THREE.Vector3): [number, number] => { const dir = wp.clone().sub(cam.position), tt = o3.clone().sub(cam.position).dot(n3) / dir.dot(n3), pc = cam.position.clone().addScaledVector(dir, tt); return [pc.clone().sub(o3).dot(crs) / ks, (pc.y - q.p[1]) / ks]; };
      const mirror = !!q.side && (q.side.mirror !== (right.x < 0));
      const lt = mirror ? Math.PI - lightA : lightA;
      const des = (p3: V3): [number, number] => { const h = onCard(V(...p3)); return [300 + (mirror ? -h[0] : h[0]) / SUc, 975 - h[1] / SUc]; };
      if (q.side) {
        const carry = q.side.carry ? des(q.side.carry) : undefined, point = q.side.point ? des(q.side.point) : undefined;
        const mode = q.side.stand ? "stand" : "march", ph = Math.round((q.side.phase ?? 0) * 16) / 16;
        const key = `S|${q.who}|${q.expr}|${ph}|${lt.toFixed(2)}|${carry?.map((x) => Math.round(x / 12))}|${point?.map((x) => Math.round(x / 12))}|${mode}`;
        act.r = this.pool.req(key, cw, ch, kk, (p: Pen) => bodySide(p, w.o, { mode, phase: ph, expr: q.expr, blink: 0, stride: 0.8, stomp: 0.4, light: lt, seed: w.seed, carry, point }));
      } else {
        let hr: [number, number] | undefined, hl: [number, number] | undefined;
        for (const hw of q.hw ?? []) { const h = onCard(V(...hw)); if ((h[0] >= 0 && !hr) || hl) hr = h; else hl = h; }
        const hands = hr || hl ? { r: hr ? [300 + hr[0] / SUc, 975 - hr[1] / SUc] as [number, number] : undefined, l: hl ? [300 + hl[0] / SUc, 975 - hl[1] / SUc] as [number, number] : undefined } : undefined;
        const key = `F|${q.who}|${q.expr}|${q.look ?? 0}|${[hr, hl].flat().map((x) => (x ?? 9).toFixed(2))}|${lt.toFixed(2)}`;
        act.r = this.pool.req(key, cw, ch, kk, (p: Pen) => bodyFront(p, w.o, { mode: "stand", expr: q.expr, look: q.look ?? 0, blink: 0, hands, light: lt, seed: w.seed }));
      }
      act.mesh.visible = true; act.mesh.position.set(...q.p);
      act.mesh.rotation.set(0, Math.atan2(nx, nz), 0); act.mesh.scale.set((mirror ? -1 : 1) * ks, ks, 1);
      act.mesh.castShadow = false; act.mesh.receiveShadow = false; act.caster.visible = false;
    }
    for (let i = ai; i < this.actors.length; i++) this.actors[i].mesh.visible = this.actors[i].caster.visible = false;
    let fi = 0;
    for (const { q } of people) {
      const e = this.fx(fi++); e.r = this.pool.req("blob|contact|#2a2420", 128, 128, 1, (p) => fxContact(p, "#2a2420"));
      e.use(false); e.mesh.visible = true; e.mesh.position.set(q.p[0], q.p[1] + 0.025, q.p[2]); e.mesh.rotation.set(-Math.PI / 2, 0, 0); e.mesh.scale.set(0.55, 0.42, 1);
    }
    for (let i = fi; i < this.fxs.length; i++) this.fxs[i].mesh.visible = false;
    this.pool.flush();
    for (const a of this.actors) if (a.mesh.visible) a.bind();
    for (const e of this.fxs) if (e.mesh.visible) e.bind();
    return focus;
  }
  /** framing checks for this frame (call right after update) */
  qa(st: St3, cam: THREE.PerspectiveCamera, f = -1): string[] {
    const out: string[] = [], right = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0), p = new THREE.Vector3(), fwd = cam.getWorldDirection(new THREE.Vector3());
    const rect = (c: V3, x0: number, x1: number, y0: number, y1: number): Rect | null => { let a = 9, b = -9, cc = 9, d = -9;
      for (const [dx, dy] of [[x0, y0], [x1, y0], [x0, y1], [x1, y1]]) { p.set(c[0], c[1] + dy, c[2]).addScaledVector(right, dx); if (p.clone().sub(cam.position).dot(fwd) < 0.15) return null; p.project(cam); a = Math.min(a, p.x); b = Math.max(b, p.x); cc = Math.min(cc, p.y); d = Math.max(d, p.y); }
      return [a, cc, b, d]; };
    const ppl: QaPerson[] = this.lastPeople.map((q) => ({ name: q.name, head: rect(q.p, -0.25 * q.s, 0.25 * q.s, 1.2 * q.s, 1.68 * q.s), body: rect(q.p, -0.17 * q.s, 0.17 * q.s, 0.72 * q.s, 1.12 * q.s), extra: q.extra, holds: q.holds, seated: q.seated }));
    for (const q of ppl) { if (q.extra) continue; const h = q.head;
      if (!h || h[2] < -1 || h[0] > 1) { out.push(`${q.name}: not in shot`); continue; }
      if (h[0] < -1 || h[2] > 1 || h[3] > 1) out.push(`${q.name}: head cut off by the frame edge`);
      if (h[1] < 1 - 2 * 0.61) out.push(`${q.name}: head in the caption band (below 61 %)`);
      const b = q.body; if (b && (b[0] < -1 || b[2] > 1)) out.push(`${q.name}: body cut by the frame edge`); }
    out.push(...screenChecks({ f, people: ppl, labels: f >= 0 ? this.labels : [], echoes: this.echoes, strictRight: true }));
    for (const [name, at] of st.subjects ?? []) {
      p.set(...at).project(cam);
      if (p.z > 1 || Math.abs(p.x) > 0.92 || Math.abs(p.y) > 0.9) { out.push(`${name}: not in shot`); continue; }
      if (p.y < -0.22 && Math.abs(p.x) < 0.75) out.push(`${name}: under the captions (below 61 %)`);
      if (p.y > 1 - 2 * 0.2) out.push(`${name}: under the top label band (above 20 %)`);
    }
    return out;
  }
}
