// The survival city's world: the set (sets.ts) dressed per frame. Copied from the crime episode's world (endcrime/world.ts);
// new here: district plates, coloured drones with scan beams, walkers, smoke, shield domes, red or dark districts, supplies.
import * as THREE from "three";
import { V } from "../bridge/build";
import { Pen, bodyFront, bodySide, fxContact } from "../bridge/toon";
import { LIGHTS, LOOK, LightPreset, WorldLook } from "../bridge/lights";
import { TONE, CHAR, untone } from "../bridge/shade";
import { NOINK, AFTERINK } from "../bridge/ink";
import { puffTex } from "../frozen/paint";
import { buildDrone } from "../takeover/ssets";
import { Pool, Actor, Fx } from "../bridge/cast";
import type { Person3 } from "../cfp/story";
import { screenChecks, labelEchoes, QaPerson, QaLabel, Rect } from "../bridge/checks";
import { buildWorld, buildBot, WorldSet, V3, WIN, LAMP, FIRE, Item, ROOM } from "./sets";
import { whoIs, AI, AIS, Dist, DISTS, Kind } from "./looks";
import { screenTex } from "./paint";
import type { Board } from "./paint";

export type { Person3 };
export type Light = "day" | "storm" | "dusk" | "night";
/** a drone: where, how big, whose (the colour of its eye and beam), where its beam lands and how wide */
export type Drone = { p: V3; s?: number; col: string; yaw?: number; tilt?: number; beam?: V3; r?: number };
export type Bot = { p: V3; ry?: number; s?: number; ph?: number };
export type Puff = { p: V3; s: number; c: V3; a: number; add?: boolean };
/** a plate that always faces the camera; `w` = its width as a share of the frame's */
export type Tag = { p: V3; tex: () => THREE.Texture; key: string; w: number; ar: number };
export type HoSt = { light?: Light; cam: { pos: V3; look: V3; fov: number; roll?: number }; focus?: V3; dof?: number; shadowR?: number; people?: Person3[];
  drones?: Drone[]; bots?: Bot[]; puffs?: Puff[]; tags?: Tag[]; domes?: { p: V3; r: number; col: string; a?: number }[]; discs?: { p: V3; r: number; col: string }[];
  /** a coloured slab over a district: taken (red), no power (dark blue) */ zones?: Partial<Record<Dist, { col: string; a: number }>>;
  room?: { kind: Kind; food: number; water: number; items?: [Item, number, number, number?][] }; depot?: { show?: Item[]; tags?: boolean }; dead?: AI[];
  board?: { b: Board; x: number; z: number; y?: number; ry?: number; s?: number };
  closeup?: boolean; subjects?: [string, V3, number][] };
export type QaFeed = { labels: QaLabel[]; words: { w: string; f: number }[]; muted: (f: number) => boolean };

const D = LIGHTS.day;
const LP: Record<Light, LightPreset> = {
  day: { ...D, fogNear: 220, fogFar: 1700, lit: [1.4, 1.33, 1.18], shade: [0.47, 0.48, 0.56], lift: [0.06, 0.06, 0.08], charTint: [1.01, 0.99, 0.96], sideTint: [0.9, 0.91, 0.95], hemiI: 0.68, sunI: 2.35, sunCol: "#fff4e4", sky: "#98c0ea", ground: "#7a8a58", fog: "#d8e2e6" },
  storm: { ...D, fogNear: 30, fogFar: 380, lit: [0.84, 0.88, 0.97], shade: [0.42, 0.45, 0.53], lift: [0.05, 0.055, 0.07], charTint: [0.84, 0.88, 0.97], sideTint: [0.86, 0.88, 0.95], hemiI: 0.78, sunI: 0.8, sunCol: "#c8d4e8", sky: "#8a94a8", ground: "#4a5248", fog: "#727b86" },
  dusk: { ...D, fogNear: 200, fogFar: 1700, lit: [1.26, 1.0, 0.8], shade: [0.44, 0.38, 0.4], lift: [0.065, 0.052, 0.058], charTint: [1.06, 0.94, 0.86], sideTint: [0.9, 0.86, 0.9], hemiI: 0.6, sunI: 1.9, sunCol: "#ffb878", sky: "#8a86a8", ground: "#6a5a44", fog: "#d8b494" },
  night: { ...D, fogNear: 160, fogFar: 1500, lit: [0.62, 0.72, 1.02], shade: [0.3, 0.34, 0.5], lift: [0.05, 0.055, 0.09], charTint: [0.74, 0.8, 0.98], sideTint: [0.8, 0.84, 0.98], hemiI: 0.62, sunI: 1.0, sunCol: "#a8bcf0", sky: "#5a6aa8", ground: "#3a4058", fog: "#39406c" },
};
const LK: WorldLook = LOOK.day;
const BG: Record<Light, string> = { day: "#d8e2e6", storm: "#727b86", dusk: "#d8b494", night: "#39406c" };
const SUN: Record<Light, V3> = { day: [-0.32, 0.66, -0.68], storm: [-0.32, 0.66, -0.68], dusk: [-0.5, 0.36, -0.72], night: [-0.4, 0.7, -0.6] };

const SUc = 0.00216;
const tier = (d: number): [number, number, number] => d < 3.2 ? [1800, 3000, 3.0] : d < 6.5 ? [1080, 1800, 1.8] : d < 16 ? [480, 800, 0.8] : [240, 400, 0.4];
const backTo = (q: Person3, cam: THREE.Camera) => { if (q.heading === undefined || q.side) return false;
  const dx = q.p[0] - cam.position.x, dz = q.p[2] - cam.position.z, d = Math.hypot(dx, dz) || 1; return (dx * Math.sin(q.heading) + dz * Math.cos(q.heading)) / d > 0.2; };

export class HideoutWorld {
  root = new THREE.Group();
  set: WorldSet;
  private drones: { g: THREE.Group; beam: THREE.Mesh; eye: THREE.MeshBasicMaterial; bm: THREE.MeshBasicMaterial }[] = []; private bots: ReturnType<typeof buildBot>[] = [];
  private puffs: THREE.Sprite[] = []; private tags: THREE.Mesh[] = []; private tagKeys: string[] = []; private domes: THREE.Mesh[] = []; private discs: THREE.Mesh[] = [];
  private pool = new Pool(); private actors: Actor[] = []; private fxs: Fx[] = [];
  private hemi: THREE.HemisphereLight; private sun: THREE.DirectionalLight;
  private fog = new THREE.Fog("#2a2024", 80, 600); private bg = new THREE.Color();
  private frustum = new THREE.Frustum(); private m4 = new THREE.Matrix4(); private sph = new THREE.Sphere(); private v = new THREE.Vector3();
  private faceKey = "";
  private labels: QaLabel[]; private echoes: Map<string, string>; private ray = new THREE.Raycaster();
  private lastPeople: { back: boolean; name: string; p: V3; low: boolean; extra: boolean; s: number; mode?: string; seated: boolean; holds: boolean }[] = [];

  constructor(feed: QaFeed) {
    this.labels = feed.labels; this.echoes = labelEchoes(feed.labels, feed.words, feed.muted);
    const R = this.root;
    this.hemi = new THREE.HemisphereLight("#ffe9d0", "#5c4a44", 0.6);
    this.sun = new THREE.DirectionalLight("#fff0d6", 2.4); this.sun.castShadow = true; this.sun.shadow.mapSize.set(4096, 4096);
    R.add(this.hemi, this.sun, this.sun.target);
    this.set = buildWorld(); R.add(this.set.group);
    const rotor = new THREE.MeshBasicMaterial({ color: "#c8d0dc", transparent: true, opacity: 0.3, depthWrite: false }), red = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.6, 0.2, 0.1), fog: false });
    for (let i = 0; i < 12; i++) { const eye = new THREE.MeshBasicMaterial({ fog: false }), bm = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, fog: false }), g = buildDrone(eye, rotor), beam = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 1, 1, 28, 1, true).translate(0, -0.5, 0), bm); g.visible = beam.visible = false; beam.layers.set(AFTERINK); beam.renderOrder = 7; R.add(g, beam); this.drones.push({ g, beam, eye, bm }); }
    for (let i = 0; i < 9; i++) { const q = buildBot(red); q.g.visible = false; R.add(q.g); this.bots.push(q); }
    const pt = puffTex(); for (let i = 0; i < 30; i++) { const q = new THREE.Sprite(new THREE.SpriteMaterial({ map: pt, transparent: true, depthWrite: false, fog: false })); q.visible = false; q.layers.set(AFTERINK); R.add(q); this.puffs.push(q); }
    for (let i = 0; i < 14; i++) { const q = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ fog: false, depthTest: false, toneMapped: false })); q.renderOrder = 9; q.layers.set(NOINK); q.visible = false; R.add(q); this.tags.push(q); this.tagKeys.push(""); }
    for (let i = 0; i < 6; i++) { const q = new THREE.Mesh(new THREE.SphereGeometry(1, 36, 18, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, fog: false })); q.visible = false; q.layers.set(AFTERINK); q.renderOrder = 6; R.add(q); this.domes.push(q); const d = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 0.3, 36), new THREE.MeshBasicMaterial({ fog: false })); d.visible = false; d.layers.set(NOINK); R.add(d); this.discs.push(d); }
  }
  private actor(i: number) { while (this.actors.length <= i) this.actors.push(new Actor(this.root)); return this.actors[i]; }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }

  /** pose the world for one frame; returns the point the lens should focus on */
  update(st: HoSt, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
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
    // ---- the city's dressing ----
    const S = this.set, dark = light === "night" || light === "dusk";
    for (const k of ["day", "storm", "dusk", "night"] as Light[]) S.skies[k].visible = light === k;
    if (light === "night") WIN.color.setRGB(1.3, 0.95, 0.45); else if (light === "dusk") WIN.color.setRGB(1.0, 0.75, 0.4); else WIN.color.set("#6f8fa4");
    if (dark) LAMP.color.setRGB(2.2, 1.8, 1.1); else LAMP.color.set("#fff6dc"); FIRE.color.setRGB(1.6 + 0.7 * Math.sin(t * 6), 0.6, 0.15);
    S.board.group.visible = !!st.board; S.board.mat.emissive.setScalar(dark || light === "storm" ? 0.6 : 0.25);
    if (st.board) { const bd = st.board; S.board.group.position.set(bd.x, bd.y ?? 0.05, bd.z); S.board.group.rotation.y = bd.ry ?? 0; S.board.group.scale.setScalar(bd.s ?? 1); if (this.faceKey !== bd.b.key) { this.faceKey = bd.b.key; S.board.mat.map = S.board.mat.emissiveMap = bd.b.tex(); S.board.mat.needsUpdate = true; } }
    for (const d of DISTS) { const z = st.zones?.[d], m = S.zones[d], mt = m.material as THREE.MeshBasicMaterial; m.visible = !!z && z.a > 0.01; if (z) { mt.color.set(z.col); mt.opacity = z.a; } }
    { const rm = st.room, Q = S.room; Q.group.visible = c.pos[0] > ROOM - 40; (Object.keys(Q.kinds) as Kind[]).forEach((k) => { Q.kinds[k].visible = rm?.kind === k; }); Q.cans.forEach((g, i) => { g.visible = i < (rm?.food ?? 0); }); Q.jugs.forEach((g, i) => { g.visible = i < (rm?.water ?? 0); }); (Object.keys(Q.items) as Item[]).forEach((k) => { const it = rm?.items?.find((x) => x[0] === k); Q.items[k].visible = !!it; if (it) { Q.items[k].position.set(it[1], 0.05, it[2]); Q.items[k].scale.setScalar(it[3] ?? 1.2); } }); }
    { const D2 = S.depot; D2.group.visible = c.pos[0] > ROOM - 40; for (const it of D2.items) { const on = !st.depot?.show || st.depot.show.includes(it.k); it.g.visible = on; it.tag.visible = on && st.depot?.tags !== false; } }
    { const K = S.control; K.group.visible = c.pos[0] > ROOM - 40; for (const a of AIS) { const d = !!st.dead?.includes(a), q = K.screens[a]; if (q.dead !== d) { q.dead = d; q.mat.map = q.mat.emissiveMap = screenTex(a, d); q.mat.needsUpdate = true; } } }
    this.drones.forEach((d, i) => { const q = st.drones?.[i]; d.g.visible = !!q; d.beam.visible = !!q?.beam; if (!q) return; d.g.position.set(...q.p); d.g.scale.setScalar(q.s ?? 1); d.g.rotation.set(q.tilt ?? 0, q.yaw ?? 0, 0, "YXZ"); d.eye.color.set(q.col).multiplyScalar(2.4); d.bm.color.set(q.col); d.bm.opacity = dark ? 0.2 : 0.42; d.bm.blending = dark ? THREE.AdditiveBlending : THREE.NormalBlending;
      if (q.beam) { const from = V(q.p[0], q.p[1] - 0.12 * (q.s ?? 1), q.p[2]), dir = V(...q.beam).sub(from), len = dir.length(); d.beam.position.copy(from); d.beam.quaternion.setFromUnitVectors(V(0, -1, 0), dir.normalize()); d.beam.scale.set(q.r ?? 1.5, len, q.r ?? 1.5); } });
    this.bots.forEach((b, i) => { const q = st.bots?.[i]; b.g.visible = !!q; if (!q) return; b.g.position.set(q.p[0], q.p[1] + 0.06 * Math.abs(Math.sin((q.ph ?? 0) * Math.PI * 2)), q.p[2]); b.g.rotation.y = q.ry ?? 0; b.g.scale.setScalar(q.s ?? 1); b.legs.forEach((l, k) => { l.rotation.x = q.ph === undefined ? 0 : 0.42 * Math.sin(q.ph * Math.PI * 2 + k * Math.PI); }); });
    this.puffs.forEach((s, i) => { const pf = st.puffs?.[i]; s.visible = !!pf; if (pf) { s.position.set(...pf.p); s.scale.setScalar(pf.s); const m2 = s.material as THREE.SpriteMaterial; m2.color.setRGB(...pf.c); m2.opacity = pf.a; m2.rotation = i * 1.7; m2.blending = pf.add ? THREE.AdditiveBlending : THREE.NormalBlending; } });
    this.domes.forEach((m, i) => { const q = st.domes?.[i]; m.visible = !!q; if (q) { m.position.set(...q.p); m.scale.setScalar(q.r); const mt = m.material as THREE.MeshBasicMaterial; mt.color.set(q.col); mt.opacity = (q.a ?? 0.28) * (0.9 + 0.1 * Math.sin(t * 4 + i)); } });
    this.discs.forEach((m, i) => { const q = st.discs?.[i]; m.visible = !!q; if (q) { m.position.set(...q.p); m.scale.set(q.r, 1, q.r); (m.material as THREE.MeshBasicMaterial).color.set(q.col); } });
    this.tags.forEach((m, i) => { const q = st.tags?.[i]; m.visible = !!q; if (!q) return; if (this.tagKeys[i] !== q.key) { this.tagKeys[i] = q.key; const mt = m.material as THREE.MeshBasicMaterial; mt.map = q.tex(); mt.needsUpdate = true; } m.position.set(...q.p); m.quaternion.copy(cam.quaternion);
      const depth = m.position.clone().sub(cam.position).dot(cam.getWorldDirection(this.v)), w = q.w * 2 * depth * Math.tan((cam.fov * Math.PI) / 360) * cam.aspect; m.scale.set(w, w * q.ar, 1); });
    // ---- cast ----
    this.frustum.setFromProjectionMatrix(this.m4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    const right = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0);
    const lightA = Math.round(Math.atan2(-sunDir.y, sunDir.dot(right)) / (Math.PI / 4)) * (Math.PI / 4);
    const blink = (seed: number) => { const n2 = Math.floor((t + seed * 0.37) / 2.3), ph = (t + seed * 0.37) - n2 * 2.3; return ph < 0.13 ? 1 : 0; };
    const people = (st.people ?? []).map((q) => ({ q, w: whoIs(q.who) }));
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
      // map figures stand parallel to the picture (turned to the camera's own yaw and leaned back a little), or they tip over near the edges
      if (ks > 4) act.mesh.rotation.set(-0.38, Math.atan2(st.cam.pos[0] - st.cam.look[0], st.cam.pos[2] - st.cam.look[2]), 0);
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
  qa(st: HoSt, cam: THREE.PerspectiveCamera, f = -1): string[] {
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
      if (q.back && !q.extra && head.frac > 0.02) out.push(`${q.name}: seen from behind (shoot from ahead or the side, or mark them extra)`);
    }
    { const rect = (c: V3, x0: number, x1: number, y0: number, y1: number): Rect | null => { let a = 9, b = -9, cc = 9, d = -9;
        for (const [dx, dy] of [[x0, y0], [x1, y0], [x0, y1], [x1, y1]]) { p.set(c[0], c[1] + dy, c[2]).addScaledVector(right, dx); if (p.clone().sub(cam.position).dot(cam.getWorldDirection(this.v)) < 0.15) return null; p.project(cam); a = Math.min(a, p.x); b = Math.max(b, p.x); cc = Math.min(cc, p.y); d = Math.max(d, p.y); }
        return [a, cc, b, d]; };
      const ppl: QaPerson[] = this.lastPeople.map((q) => ({ name: q.name, head: rect(q.p, -0.25 * q.s, 0.25 * q.s, 1.2 * q.s, 1.68 * q.s), body: rect(q.p, -0.17 * q.s, 0.17 * q.s, 0.72 * q.s, 1.12 * q.s), extra: q.extra, holds: q.holds, mode: q.mode, seated: q.seated }));
      out.push(...screenChecks({ f, people: ppl, labels: f >= 0 ? this.labels : [], echoes: this.echoes, frame: [1920, 1080] })); }
    // everyone stands on the ground (the field, the desk's stage, the war room's floor), not sunk or floating
    for (const q of st.people ?? []) { if (q.air) continue; const g = 0.05; if (Math.abs(q.p[1] - g) > 0.35) out.push(`${q.who}: ${(q.p[1] - g).toFixed(2)} m off the ground`); }
    { const c = cam.position, g = 0; if (c.y < g + 0.3) out.push(`camera: under the ground (${(g - c.y).toFixed(1)} m)`); }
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
        if (this.actors.some((a) => a.mesh === m || a.caster === m)) return false;
        return !(Array.isArray(mat) ? false : mat.transparent || (mat as THREE.Material & { alphaTest?: number }).alphaTest > 0 || mat.colorWrite === false);
      });
      if (hit && hit.distance < dist - r) out.push(`${name}: hidden behind something ${(dist - hit.distance).toFixed(2)} m in front of it (${((hit.object as THREE.Mesh).material as THREE.Material).name || (hit.object as THREE.Mesh).geometry.type} at ${hit.point.x.toFixed(1)}, ${hit.point.y.toFixed(1)}, ${hit.point.z.toFixed(1)})`);
    }
    return out;
  }
}
