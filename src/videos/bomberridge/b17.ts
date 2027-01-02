// The B-17F Flying Fortress (42-3399) for the Bomber Mountain Short and long-form: low-poly, built in code, toon-lit.
// Local frame: +x forward (the nose), +y up, +z the right wing; origin on the fuselage axis at the wing root.
// Real size: 22.8 m long, 31.6 m span. Paint: olive drab on top, neutral grey underneath (1943), white stars.
// `skin(k)` switches the paint: "od" (new), "worn" (two years on the ridge: drab with bare patches), "bare" (the paint
// gone, bare aluminium). The same skin drives the wreck (the pieces left on the ridge), so both always match.
// Also here: the little search plane (a high-wing liaison plane) and the wreck itself.
import * as THREE from "three";
import { lam } from "../bridge/build";
import { ctex } from "../bridge/paint";
import { NOINK, AFTERINK } from "../bridge/ink";

export type Skin = "od" | "worn" | "bare";
const OD = new THREE.Color("#6c6a4c"), OD2 = new THREE.Color("#646248"), GREY = new THREE.Color("#a2a49e"), AL = new THREE.Color("#a9aeb5"), AL2 = new THREE.Color("#949aa2");
const h3 = (x: number, y: number, z: number) => { const s = Math.sin(x * 12.9898 + y * 78.233 + z * 37.719) * 43758.5453; return s - Math.floor(s); };
/** smooth-ish value noise for the worn paint: bare patches where it is high */
const blot = (x: number, y: number, z: number) => 0.5 + 0.25 * Math.sin(x * 1.7 + z * 0.6) * Math.sin(y * 2.3 + x * 0.4) + 0.25 * Math.sin(z * 2.1 - y * 1.3 + x * 0.9);

/** three colour sets for one geometry (per vertex, from the facet normal and position) */
const paintSets = (g: THREE.BufferGeometry, under = true) => {
  const p = g.attributes.position as THREE.BufferAttribute, n = g.attributes.normal as THREE.BufferAttribute, N = p.count;
  const od = new Float32Array(N * 3), worn = new Float32Array(N * 3), bare = new Float32Array(N * 3), c = new THREE.Color();
  for (let i = 0; i < N; i += 3) {
    const x = (p.getX(i) + p.getX(i + 1) + p.getX(i + 2)) / 3, y = (p.getY(i) + p.getY(i + 1) + p.getY(i + 2)) / 3, z = (p.getZ(i) + p.getZ(i + 1) + p.getZ(i + 2)) / 3;
    const ny = (n.getY(i) + n.getY(i + 1) + n.getY(i + 2)) / 3, j = 0.94 + 0.1 * h3(x, y, z);
    const base = under && ny < -0.3 ? GREY : h3(Math.floor(x * 0.7), 0, Math.floor(z * 0.7)) > 0.5 ? OD : OD2;
    const al = h3(x * 3, y * 3, z * 3) > 0.5 ? AL : AL2, b = blot(x, y, z);
    for (let k = 0; k < 3; k++) {
      c.copy(base).multiplyScalar(j); od.set([c.r, c.g, c.b], (i + k) * 3);
      c.copy(b > 0.62 ? al : base).multiplyScalar(j); worn.set([c.r, c.g, c.b], (i + k) * 3);
      c.copy(al).multiplyScalar(0.95 + 0.08 * h3(x, z, y)); bare.set([c.r, c.g, c.b], (i + k) * 3);
    }
  }
  g.setAttribute("color", new THREE.BufferAttribute(od.slice(), 3));
  return { od, worn, bare };
};

/** a tube through stations [x, rY (half height), rZ (half width), yc (centre height)], n round; flat facets, non-indexed */
export const loft = (st: [number, number, number, number][], n = 20, cap0 = true, cap1 = true) => {
  const pos: number[] = [];
  const ring = (s: [number, number, number, number]) => Array.from({ length: n }, (_, k) => { const a = (k / n) * Math.PI * 2; return new THREE.Vector3(s[0], s[3] + Math.cos(a) * s[1], Math.sin(a) * s[2]); });
  const R = st.map(ring), push = (...v: THREE.Vector3[]) => v.forEach((q) => pos.push(q.x, q.y, q.z));
  for (let i = 0; i < R.length - 1; i++) for (let k = 0; k < n; k++) { const a = R[i][k], b = R[i][(k + 1) % n], c = R[i + 1][(k + 1) % n], d = R[i + 1][k]; push(a, d, c, a, c, b); }
  const cap = (r: THREE.Vector3[], flip: boolean) => { const c = r.reduce((s, v) => s.add(v), new THREE.Vector3()).multiplyScalar(1 / r.length); for (let k = 0; k < n; k++) { const a = r[k], b = r[(k + 1) % n]; if (flip) push(c, b, a); else push(c, a, b); } };
  if (cap0) cap(R[0], true); if (cap1) cap(R[R.length - 1], false);
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); return g;
};
/** a tapered slab (wing, stabiliser) between two sections: [le x, te x, z, y, thickness] */
export const slab = (a: [number, number, number, number, number], b: [number, number, number, number, number]) => {
  const pos: number[] = [];
  const pts = (s: [number, number, number, number, number]) => { const [le, te, z, y, t] = s, mid = le - (le - te) * 0.3;
    return [new THREE.Vector3(le, y, z), new THREE.Vector3(mid, y + t * 0.6, z), new THREE.Vector3(te, y + t * 0.05, z), new THREE.Vector3(mid, y - t * 0.4, z)]; };
  const A = pts(a), B = pts(b), push = (...v: THREE.Vector3[]) => v.forEach((q) => pos.push(q.x, q.y, q.z));
  const flip = b[2] < a[2];
  for (let k = 0; k < 4; k++) { const p0 = A[k], p1 = A[(k + 1) % 4], q1 = B[(k + 1) % 4], q0 = B[k]; if (flip) push(p0, p1, q1, p0, q1, q0); else push(p0, q1, p1, p0, q0, q1); }
  const capq = (S: THREE.Vector3[], f: boolean) => { if (f) push(S[0], S[1], S[2], S[0], S[2], S[3]); else push(S[0], S[2], S[1], S[0], S[3], S[2]); };
  capq(A, !flip); capq(B, flip);
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); return g;
};
/** a flat polygon (in x, y) with thickness th along z, centred on z = 0 */
const plate = (pts: [number, number][], th: number) => { const sh = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y))); const g = new THREE.ExtrudeGeometry(sh, { depth: th, bevelEnabled: false }); g.translate(0, 0, -th / 2); return g.toNonIndexed(); };

const starTex = () => ctex("bmStar", 512, 256, (g) => {
  g.clearRect(0, 0, 512, 256);
  // the white bars either side, then the blue disc and the white star
  g.fillStyle = "#f2f2ee"; g.fillRect(40, 96, 432, 64); g.strokeStyle = "#1e2c5a"; g.lineWidth = 8; g.strokeRect(40, 96, 432, 64);
  g.fillStyle = "#1e2c5a"; g.beginPath(); g.arc(256, 128, 110, 0, Math.PI * 2); g.fill();
  g.fillStyle = "#f2f2ee"; g.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + (k * Math.PI) / 5, r = k % 2 ? 40 : 104; g.lineTo(256 + Math.cos(a) * r, 128 + Math.sin(a) * r); } g.closePath(); g.fill();
});
const serialTex = () => ctex("bmSerial", 512, 192, (g) => { g.clearRect(0, 0, 512, 192); g.fillStyle = "#e8c23a"; g.font = "900 130px Montserrat, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("23399", 256, 100); });
const flareTex = () => ctex("bmFlare", 256, 256, (g) => {
  g.clearRect(0, 0, 256, 256); const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.12, "rgba(255,250,230,0.9)"); gr.addColorStop(0.4, "rgba(255,240,200,0.22)"); gr.addColorStop(1, "rgba(255,240,200,0)"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  g.fillStyle = "rgba(255,255,255,0.95)"; for (const a of [0, Math.PI / 2]) { g.save(); g.translate(128, 128); g.rotate(a); g.beginPath(); g.moveTo(-128, 0); g.lineTo(0, -6); g.lineTo(128, 0); g.lineTo(0, 6); g.closePath(); g.fill(); g.restore(); }
  g.save(); g.translate(128, 128); g.rotate(Math.PI / 4); g.globalAlpha = 0.5; g.beginPath(); g.moveTo(-70, 0); g.lineTo(0, -3); g.lineTo(70, 0); g.lineTo(0, 3); g.closePath(); g.fill(); g.rotate(Math.PI / 2); g.beginPath(); g.moveTo(-70, 0); g.lineTo(0, -3); g.lineTo(70, 0); g.lineTo(0, 3); g.closePath(); g.fill(); g.restore(); });
const glowTex2 = () => ctex("bmGlow", 128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.3, "rgba(255,255,255,0.45)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });
const discTex = () => ctex("bmPropDisc", 256, 256, (g) => { g.clearRect(0, 0, 256, 256); const gr = g.createRadialGradient(128, 128, 20, 128, 128, 126); gr.addColorStop(0, "rgba(40,40,40,0.0)"); gr.addColorStop(0.6, "rgba(40,40,40,0.22)"); gr.addColorStop(0.93, "rgba(230,200,60,0.35)"); gr.addColorStop(1, "rgba(40,40,40,0)"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); });

/** one painted part: a mesh whose colour attribute swaps between the three skins */
type Part = { mesh: THREE.Mesh; sets: ReturnType<typeof paintSets> };
const SKIN_M = () => lam("bmSkinM", () => ({ vertexColors: true, flatShading: true, color: "#ffffff" }));
const DARK_M = () => lam("bmGlassM", () => ({ color: "#1c2430", flatShading: true }));
const PLEXI_M = () => lam("bmPlexiM", () => ({ color: "#a8c4dc", flatShading: true, emissive: "#3a4a5a" }));
const TYRE_M = () => lam("bmTyreM", () => ({ color: "#1e1c1c", flatShading: true }));
const METAL_M = () => lam("bmMetalM", () => ({ color: "#5a5a5e", flatShading: true }));
const BLADE_M = () => lam("bmBladeM", () => ({ color: "#1a1a1c", flatShading: true }));

/** the stations of the fuselage (x, half height, half width, centre y) */
const FUSE: [number, number, number, number][] = [
  [-13.2, 0.22, 0.22, 0.35], [-12.6, 0.42, 0.4, 0.35], [-11.2, 0.6, 0.55, 0.3], [-8.5, 0.92, 0.85, 0.2], [-5.5, 1.18, 1.1, 0.1], [-2.0, 1.32, 1.24, 0.05],
  [2.0, 1.35, 1.26, 0.05], [4.5, 1.33, 1.24, 0.1], [6.2, 1.22, 1.15, 0.05], [7.4, 1.02, 1.0, -0.05],
];
const NOSE: [number, number, number, number][] = [[7.4, 1.02, 1.0, -0.05], [8.5, 0.82, 0.82, -0.1], [9.3, 0.5, 0.5, -0.15], [9.65, 0.12, 0.12, -0.18]];
/** engine spans (z) and the wing's leading edge x there */
export const ENG_Z = [-7.4, -3.6, 3.6, 7.4];
const leX = (z: number) => 2.4 - (Math.abs(z) - 1.3) * 0.17;
const wingY = (z: number) => -0.55 + (Math.abs(z) - 1.3) * 0.075;

export type PlanePose = { p: [number, number, number]; yaw: number; pitch?: number; roll?: number; prop?: number; gear?: boolean; lights?: number; skin?: Skin; exhaust?: number; broken?: boolean };

export class B17 {
  g = new THREE.Group(); body = new THREE.Group();
  private parts: Part[] = []; private props: THREE.Group[] = []; private discs: THREE.Mesh[] = []; private gear = new THREE.Group();
  private nav: THREE.Sprite[] = []; private exh: THREE.Sprite[] = []; private decals: THREE.Mesh[] = [];
  /** whole: what a broken airframe (PlanePose.broken) no longer has; front: the stub fuselage it shows instead */
  private whole: THREE.Object3D[] = []; private front: THREE.Object3D;
  /** the tail fin's tip (body frame), the cockpit (for cameras) */
  static FIN: [number, number, number] = [-12.0, 4.4, 0]; static COCKPIT: [number, number, number] = [6.6, 1.05, -0.45];
  constructor() {
    this.g.add(this.body);
    const add = (geo: THREE.BufferGeometry, under = true) => { const sets = paintSets(geo, under), m = new THREE.Mesh(geo, SKIN_M()); m.castShadow = m.receiveShadow = true; this.body.add(m); this.parts.push({ mesh: m, sets }); return m; };
    this.whole.push(add(loft(FUSE, 22, true, false)));
    this.front = add(loft(FUSE.filter((s) => s[0] >= -5.5), 22, true, false)); this.front.visible = false;
    // nose: the plexiglass cone, a frame ring
    { const n = new THREE.Mesh(loft(NOSE, 22, false, true), PLEXI_M()); this.body.add(n);
      for (const [x, r] of [[7.45, 1.02], [8.5, 0.83]] as [number, number][]) { const ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.045, 5, 22), DARK_M()); ring.rotation.y = Math.PI / 2; ring.position.set(x, x > 8 ? -0.1 : -0.05, 0); this.body.add(ring); } }
    // cockpit glazing: dark panes on both sides and the windscreen, the top turret dome, the ball turret, waist windows
    for (const s of [-1, 1]) { const w = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.42, 0.04), DARK_M()); w.position.set(6.55, 0.98, s * 0.98); w.rotation.x = s * 0.38; this.body.add(w);
      const ws = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.36, 0.04), DARK_M()); ws.position.set(-4.8, 0.45, s * 1.13); this.body.add(ws);
      const rad = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.3, 0.04), DARK_M()); rad.position.set(1.0, 0.9, s * 1.22); this.body.add(rad); }
    { const ws = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.4, 1.3), DARK_M()); ws.position.set(7.15, 1.02, 0); ws.rotation.z = 0.75; this.body.add(ws); }
    { const dome = new THREE.Mesh(new THREE.SphereGeometry(0.55, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), PLEXI_M()); dome.position.set(5.1, 1.28, 0); this.body.add(dome);
      const ball = new THREE.Mesh(new THREE.SphereGeometry(0.58, 14, 10), lam("bmBallM", () => ({ color: "#4a4c46", flatShading: true }))); ball.position.set(-1.6, -1.3, 0); this.body.add(ball);
      const tg = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.36, 0.5), PLEXI_M()); tg.position.set(-13.0, 0.4, 0); this.body.add(tg); this.whole.push(tg); }
    // wings with dihedral, the tips rounded off by a last narrow section
    for (const s of [-1, 1]) {
      add(slab([leX(1.3), -3.6, s * 1.3, wingY(1.3), 0.62], [leX(14.6), -2.3, s * 14.6, wingY(14.6), 0.26]));
      add(slab([leX(14.6), -2.3, s * 14.6, wingY(14.6), 0.26], [leX(15.8) - 0.5, -2.0, s * 15.8, wingY(15.8), 0.14]));
      // horizontal stabiliser
      this.whole.push(add(slab([-10.6, -13.0, s * 0.5, 0.35, 0.3], [-12.0, -13.1, s * 5.6, 0.35, 0.12])));
    }
    // the tall fin with the dorsal fillet, the serial number on both sides
    { const fin = plate([[-4.2, 1.05], [-8.0, 1.6], [-10.6, 3.6], [-11.6, 4.55], [-12.6, 4.6], [-13.15, 4.0], [-13.2, 0.6], [-11.0, 0.7]], 0.22); this.whole.push(add(fin, false));
      for (const s of [-1, 1]) { const d = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.55), new THREE.MeshBasicMaterial({ map: serialTex(), transparent: true, alphaTest: 0.3, fog: true })); d.position.set(-11.9, 3.0, s * 0.125); d.rotation.y = s > 0 ? 0 : Math.PI; this.body.add(d); this.decals.push(d); this.whole.push(d); } }
    // national insignia on both sides of the waist, on the left upper wing and the right lower wing
    { const mk = (w: number, h: number) => new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: starTex(), transparent: true, alphaTest: 0.3, fog: true, polygonOffset: true, polygonOffsetFactor: -2 }));
      for (const s of [-1, 1]) { const d = mk(3.0, 1.5); d.position.set(-6.4, 0.2, s * 1.04); d.rotation.y = s > 0 ? 0 : Math.PI; this.body.add(d); this.decals.push(d); }
      const up = mk(3.4, 1.7); up.rotation.set(-Math.PI / 2, 0, Math.PI / 2); up.position.set(-0.9, wingY(11) + 0.2, -11); this.body.add(up); this.decals.push(up);
      const dn = mk(3.4, 1.7); dn.rotation.set(Math.PI / 2, 0, -Math.PI / 2); dn.position.set(-0.9, wingY(11) - 0.14, 11); this.body.add(dn); this.decals.push(dn); }
    // engines: nacelle (cowling ring + body into the wing), three-blade props with a blur disc
    for (const z of ENG_Z) {
      const x0 = leX(z) + 1.7, y = wingY(z) + 0.05;
      add(loft([[x0, 0.62, 0.62, y], [x0 - 0.5, 0.72, 0.72, y], [x0 - 2.0, 0.6, 0.55, y - 0.05], [x0 - 4.6, 0.25, 0.35, y + 0.05]], 16, true, true));
      const face = new THREE.Mesh(new THREE.CircleGeometry(0.56, 16), METAL_M()); face.rotation.y = Math.PI / 2; face.position.set(x0 + 0.01, y, z); this.body.add(face);
      const pg = new THREE.Group(); pg.position.set(x0 + 0.22, y, z); this.body.add(pg); this.props.push(pg);
      const hub = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.45, 10), METAL_M()); hub.rotation.z = -Math.PI / 2; hub.position.x = 0.12; pg.add(hub);
      for (let k = 0; k < 3; k++) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.72, 0.24), BLADE_M()); b.geometry.translate(0, 0.86, 0); b.rotation.x = (k * Math.PI * 2) / 3; pg.add(b);
        const tip = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.16, 0.25), lam("bmTipM", () => ({ color: "#e8c23a" }))); tip.position.y = 1.66; b.add(tip); }
      const disc = new THREE.Mesh(new THREE.CircleGeometry(1.8, 32), new THREE.MeshBasicMaterial({ map: discTex(), transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: true })); disc.rotation.y = Math.PI / 2; disc.position.set(x0 + 0.24, y, z); disc.layers.set(NOINK); this.body.add(disc); this.discs.push(disc);
      // turbo exhaust glow under the nacelle (seen at night)
      const ex = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex2(), color: new THREE.Color(1.6, 0.7, 0.25), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); ex.position.set(x0 - 3.0, y - 0.55, z); ex.scale.setScalar(1.1); ex.layers.set(AFTERINK); this.body.add(ex); this.exh.push(ex);
    }
    // landing gear: main wheels under the inner engines, the tail wheel
    { for (const z of [-3.6, 3.6]) { const x = leX(z) - 0.6, y = wingY(z); const st = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 1.7, 8), METAL_M()); st.position.set(x, y - 0.95, z); this.gear.add(st);
        const w = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.66, 0.42, 18), TYRE_M()); w.rotation.x = Math.PI / 2; w.position.set(x, y - 1.95, z); this.gear.add(w); }
      const tw = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.2, 14), TYRE_M()); tw.rotation.x = Math.PI / 2; tw.position.set(-10.4, -0.7, 0); this.gear.add(tw);
      const ts = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.8, 6), METAL_M()); ts.position.set(-10.4, -0.25, 0); this.gear.add(ts);
      this.gear.traverse((m) => { m.castShadow = true; }); this.body.add(this.gear); }
    // navigation lights: red on the left tip, green on the right, white on the tail
    for (const [p, c] of [[[leX(15.6) - 0.6, wingY(15.6), -15.7], new THREE.Color(2.4, 0.2, 0.15)], [[leX(15.6) - 0.6, wingY(15.6), 15.7], new THREE.Color(0.2, 2.2, 0.5)], [[-13.25, 0.4, 0], new THREE.Color(2, 2, 2)]] as [[number, number, number], THREE.Color][]) {
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex2(), color: c, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); s.position.set(...p); s.scale.setScalar(1.4); s.layers.set(AFTERINK); this.body.add(s); this.nav.push(s); }
  }
  /** gear height: fuselage axis above the ground when sitting on its wheels (tail down 9.5 degrees) */
  static GROUND_Y = 2.55; static GROUND_PITCH = 0.165;
  skin(k: Skin) { for (const pt of this.parts) { const a = pt.mesh.geometry.attributes.color as THREE.BufferAttribute; (a.array as Float32Array).set(pt.sets[k]); a.needsUpdate = true; } for (const d of this.decals) d.visible = k !== "bare"; }
  pose(q: PlanePose, t: number) {
    // yaw on the group; in the body frame roll first, then pitch (nose up = +pitch)
    this.g.position.set(...q.p); this.g.rotation.set(0, q.yaw, 0); this.body.rotation.order = "ZXY"; this.body.rotation.set(q.roll ?? 0, 0, q.pitch ?? 0);
    const sp = q.prop ?? 0; // 0 still, 1 full power
    this.props.forEach((pg, i) => { pg.rotation.x = (sp > 0.5 ? t * 40 + i * 1.3 : t * 6 * sp + i * 0.7) % (Math.PI * 2); pg.children.forEach((c, k) => { if (k > 0) c.visible = sp < 0.85; }); });
    this.discs.forEach((d) => { d.visible = sp > 0.4; (d.material as THREE.MeshBasicMaterial).opacity = Math.min(1, (sp - 0.4) * 2.5); });
    this.gear.visible = q.gear ?? false;
    const L = q.lights ?? 0; this.nav.forEach((s, i) => { s.visible = L > 0; (s.material as THREE.SpriteMaterial).opacity = L * (i === 2 ? 0.7 + 0.3 * Math.sin(t * 7) : 1); });
    const E = q.exhaust ?? 0; this.exh.forEach((s, i) => { s.visible = E > 0; (s.material as THREE.SpriteMaterial).opacity = E * (0.8 + 0.2 * Math.sin(t * 17 + i)); });
    if (q.skin) this.skin(q.skin);
    for (const o of this.whole) o.visible = !q.broken && !(q.skin === "bare" && this.decals.includes(o as THREE.Mesh)); this.front.visible = !!q.broken;
    if (q.broken) this.nav[2].visible = false;
  }
}

/** the little search plane: a high-wing liaison plane, olive drab, one engine */
export class Cub {
  g = new THREE.Group(); private prop = new THREE.Group();
  constructor() {
    const M = lam("bmCubM", () => ({ color: "#6a6a44", flatShading: true })), Y = lam("bmCubY", () => ({ color: "#d8b03a", flatShading: true }));
    const f = new THREE.Mesh(loft([[-4.2, 0.12, 0.12, 0.45], [-2.0, 0.42, 0.34, 0.25], [0.6, 0.62, 0.46, 0.15], [1.8, 0.55, 0.45, 0.05], [2.4, 0.42, 0.4, 0.0]], 12), M); this.g.add(f);
    const w = new THREE.Mesh(slab([1.0, -0.6, -5.4, 0.82, 0.18], [1.0, -0.6, 5.4, 0.82, 0.18]), M); this.g.add(w);
    for (const s of [-1, 1]) { const st = new THREE.Mesh(slab([-3.4, -4.3, 0, 0.35, 0.08], [-3.8, -4.4, s * 1.7, 0.35, 0.06]), M); this.g.add(st); }
    const fin = new THREE.Mesh(plate([[-3.2, 0.4], [-4.0, 1.4], [-4.4, 1.4], [-4.3, 0.4]], 0.08), M); this.g.add(fin);
    const win = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.38, 0.9), DARK_M()); win.position.set(0.7, 0.62, 0); this.g.add(win);
    this.prop.position.set(2.5, 0, 0); this.g.add(this.prop);
    for (let k = 0; k < 2; k++) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.9, 0.14), BLADE_M()); b.rotation.x = k * Math.PI / 2 + 0.3; this.prop.add(b); }
    const disc = new THREE.Mesh(new THREE.CircleGeometry(0.95, 24), new THREE.MeshBasicMaterial({ map: discTex(), transparent: true, depthWrite: false, side: THREE.DoubleSide })); disc.rotation.y = Math.PI / 2; disc.position.x = 0.04; disc.layers.set(NOINK); this.prop.add(disc);
    // stars under the wings and on the side
    for (const s of [-1, 1]) { const d = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.7), new THREE.MeshBasicMaterial({ map: starTex(), transparent: true, alphaTest: 0.3, polygonOffset: true, polygonOffsetFactor: -2 })); d.position.set(-1.6, 0.25, s * 0.37); d.rotation.y = s > 0 ? 0 : Math.PI; this.g.add(d); }
    void Y; this.g.traverse((m) => { m.castShadow = true; });
  }
  pose(p: [number, number, number], yaw: number, bank: number, t: number) { this.g.position.set(...p); this.g.rotation.order = "YXZ"; this.g.rotation.set(bank, yaw, 0); this.prop.rotation.x = t * 50; }
}

/** the wreck on the ridge: the tail section, four engines, wing panels and pieces of skin, laid on the rocks. Built in
 *  its own frame (origin on the ground at the middle of the debris); `ground(x, z)` gives the rock height there so every
 *  piece rests on something (checklist: nothing floats). */
export class Wreck {
  g = new THREE.Group(); tail = new THREE.Group(); tailTip = new THREE.Object3D(); flare: THREE.Sprite;
  private parts: Part[] = []; private decals: THREE.Mesh[] = [];
  private mat = lam("bmWreckM", () => ({ vertexColors: true, flatShading: true, color: "#ffffff" }));
  constructor(ground: (x: number, z: number) => number) {
    const add = (geo: THREE.BufferGeometry, par: THREE.Object3D, under = true) => { const sets = paintSets(geo, under), m = new THREE.Mesh(geo, this.mat); m.castShadow = m.receiveShadow = true; par.add(m); this.parts.push({ mesh: m, sets }); return m; };
    const jag = (g: THREE.BufferGeometry, k: number, seed: number) => { const p = g.attributes.position as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); p.setXYZ(i, x + k * (h3(x + seed, y, z) - 0.5), y + k * (h3(y, z + seed, x) - 0.5), z + k * (h3(z, x, y + seed) - 0.5)); } g.computeVertexNormals(); return g; };
    // the tail: aft fuselage from the waist back, the fin and one stabiliser, broken off at the front, lying on its left
    // side with the fin standing out over the rocks (it is what catches the sun)
    { const T = this.tail, aft = FUSE.filter((s) => s[0] <= -5.5);
      add(jag(loft([[-5.0, 1.12, 1.05, 0.12], ...aft], 20, true, false), 0.12, 3), T);
      add(plate([[-4.2, 1.05], [-8.0, 1.6], [-10.6, 3.6], [-11.6, 4.55], [-12.6, 4.6], [-13.15, 4.0], [-13.2, 0.6], [-11.0, 0.7]], 0.22), T, false);
      add(slab([-10.6, -13.0, 0.5, 0.35, 0.3], [-12.0, -13.1, 5.4, 0.35, 0.12]), T);
      add(jag(slab([-10.6, -13.0, -0.5, 0.35, 0.3], [-11.4, -12.8, -2.6, 0.35, 0.2]), 0.1, 5), T);
      for (const s of [-1, 1]) { const d = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.55), new THREE.MeshBasicMaterial({ map: serialTex(), transparent: true, alphaTest: 0.3 })); d.position.set(-11.9, 3.0, s * 0.125); d.rotation.y = s > 0 ? 0 : Math.PI; T.add(d); this.decals.push(d);
        const st = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.2), new THREE.MeshBasicMaterial({ map: starTex(), transparent: true, alphaTest: 0.3, polygonOffset: true, polygonOffsetFactor: -2 })); st.position.set(-6.6, 0.2, s * 1.0); st.rotation.y = s > 0 ? 0 : Math.PI; T.add(st); this.decals.push(st); }
      this.tailTip.position.set(-12.2, 4.3, 0); T.add(this.tailTip);
      // lying on its side, broken end dug into the rocks, fin pointing up the slope and out
      T.rotation.set(0.95, 0.12, -0.06); T.position.set(4.5, ground(4.5, 1.0) + 0.95, 1.0); this.g.add(T); }
    // four engines thrown about the field, each a cowling with bent blades
    const eng = (x: number, z: number, yaw: number, seed: number) => { const e = new THREE.Group();
      add(jag(loft([[0.4, 0.6, 0.6, 0], [0, 0.72, 0.72, 0], [-1.6, 0.6, 0.55, 0], [-2.4, 0.4, 0.4, 0]], 14), 0.08, seed), e);
      // the radial engine shows at the open front of the cowling: a dark well, nine finned cylinders round the crankcase, the propeller hub
      const face = new THREE.Mesh(new THREE.CircleGeometry(0.58, 20), DARK_M()); face.rotation.y = Math.PI / 2; face.position.x = 0.42; e.add(face);
      for (let k = 0; k < 9; k++) { const c = new THREE.Group(); c.rotation.x = (k * Math.PI * 2) / 9; c.position.x = 0.48; e.add(c);
        const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.34, 8), METAL_M()); barrel.position.y = 0.33; c.add(barrel);
        for (let j = 0; j < 3; j++) { const fin = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.03, 10), METAL_M()); fin.position.y = 0.32 + j * 0.09; c.add(fin); } }
      const crank = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.18, 14), METAL_M()); crank.rotation.z = Math.PI / 2; crank.position.x = 0.5; e.add(crank);
      const hub = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.34, 12), METAL_M()); hub.rotation.z = -Math.PI / 2; hub.position.x = 0.74; e.add(hub);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.61, 0.06, 6, 22), METAL_M()); ring.rotation.y = Math.PI / 2; ring.position.x = 0.45; e.add(ring);
      for (let k = 0; k < 3; k++) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.5, 0.22), METAL_M()); b.geometry.translate(0, 0.75, 0); b.position.x = 0.5; b.rotation.set((k * Math.PI * 2) / 3 + seed, 0, 0.5 * Math.sin(seed + k)); if (k !== 1) e.add(b); }
      e.rotation.set(0.3 * Math.sin(seed), yaw, 0.25 * Math.cos(seed)); e.position.set(x, ground(x, z) + 0.45, z); this.g.add(e); };
    eng(2.5, 6.0, 0.6, 1); eng(-2.5, -3.2, 2.2, 2); eng(9.5, -3.5, -0.4, 3); eng(-13.5, -2.0, 1.4, 4);
    // two wing panels, bent, one still showing its star; skin panels and small pieces
    const panel = (x: number, z: number, yaw: number, tilt: number, len: number, seed: number, star = false) => { const pg = new THREE.Group();
      add(jag(slab([1.2, -1.4, 0, 0, 0.22], [0.6, -1.0, len, 0.25 * Math.sin(seed), 0.14]), 0.18, seed), pg);
      if (star) { const st = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.2), new THREE.MeshBasicMaterial({ map: starTex(), transparent: true, alphaTest: 0.3, polygonOffset: true, polygonOffsetFactor: -2 })); st.rotation.set(-Math.PI / 2, 0, Math.PI / 2); st.position.set(-0.1, 0.16, len * 0.55); pg.add(st); this.decals.push(st); }
      pg.rotation.set(tilt, yaw, 0.1 * Math.cos(seed)); pg.position.set(x, ground(x, z) + 0.35, z); this.g.add(pg); };
    panel(11.5, 1.0, 0.5, 0.18, 6.5, 7, true); panel(-12.5, 4.0, -2.6, -0.2, 4.8, 9);
    for (let i = 0; i < 14; i++) { const x = -14 + h3(i, 1, 2) * 28, z = -6 + h3(i, 3, 4) * 12, r = 0.5 + h3(i, 5, 6) * 0.9;
      const g = jag(loft([[-r, 0.9, 0.9, 0], [r, 0.9, 0.9, 0]], 10, false, false), 0.15, i); g.scale(1, 1, 1); const sk = new THREE.Group(); add(g, sk);
      // keep only part of the tube: a curved sheet (scale it flat)
      sk.scale.set(1, 0.35, 0.6); sk.rotation.set(h3(i, 7, 8) * 3, h3(i, 9, 1) * 6, h3(i, 2, 3) * 3); sk.position.set(x, ground(x, z) + 0.25, z); this.g.add(sk); }
    this.g.traverse((m) => { m.layers.set(NOINK); });
    // the glint: a flare sprite on the fin, shown only when the metal shines and the sun is on it
    this.flare = new THREE.Sprite(new THREE.SpriteMaterial({ map: flareTex(), color: new THREE.Color(1.6, 1.5, 1.3), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
    this.flare.layers.set(AFTERINK); this.flare.visible = false; this.g.add(this.flare);
  }
  skin(k: Skin) { for (const pt of this.parts) { const a = pt.mesh.geometry.attributes.color as THREE.BufferAttribute; (a.array as Float32Array).set(pt.sets[k]); a.needsUpdate = true; } for (const d of this.decals) d.visible = k === "od";
    // bare aluminium: a little lift so it reads as metal, never a glow (Daniel, Nov 29: the old emissive made the wreck read as a glowing snow patch)
    (this.mat as THREE.MeshLambertMaterial).emissive.set(k === "bare" ? "#1c1e22" : k === "worn" ? "#0c0d0f" : "#000000"); }
  /** world position of the fin tip */
  tip(v = new THREE.Vector3()) { this.g.updateMatrixWorld(true); return this.tailTip.getWorldPosition(v); }
  glint(k: number, size: number, cam: THREE.Camera, at?: [number, number, number]) { this.flare.visible = k > 0.01; if (!this.flare.visible) return; const w = at ? new THREE.Vector3(...at) : this.tip().clone(); this.g.worldToLocal(w); this.flare.position.copy(w);
    (this.flare.material as THREE.SpriteMaterial).opacity = Math.min(1, k); (this.flare.material as THREE.SpriteMaterial).rotation = 0.2; this.flare.scale.setScalar(size * (0.6 + 0.4 * k)); void cam; }
}

/** the crash at night: what comes off the bomber as its tail strikes the crest (the tail section, a wing tip, a cowling,
 *  scraps of skin), thrown on over the far side. `hit` = the point struck (world), `d` = seconds since the strike;
 *  the plane itself flies on as a PlanePose with `broken`. It flies toward +z. */
export class Breakup {
  g = new THREE.Group(); private bits: { o: THREE.Object3D; p0: [number, number, number]; v: [number, number, number]; r0: [number, number, number]; w: [number, number, number] }[] = [];
  constructor() {
    const M = lam("bmBreakM", () => ({ vertexColors: true, flatShading: true, color: "#ffffff" }));
    const mesh = (geo: THREE.BufferGeometry, under = true) => { paintSets(geo, under); return new THREE.Mesh(geo, M); };
    const bit = (p0: [number, number, number], v: [number, number, number], r0: [number, number, number], w: [number, number, number]) => { const o = new THREE.Group(); this.g.add(o); this.bits.push({ o, p0, v, r0, w }); return o; };
    // the tail section, in the plane's own frame about x = -9.5, turned to fly toward +z and nosed up as the plane was
    const tail = new THREE.Group(); tail.rotation.order = "ZXY";
    const inner = new THREE.Group(); inner.position.set(9.5, 0, 0); tail.add(inner);
    inner.add(mesh(loft([...FUSE.filter((s) => s[0] <= -5.5)], 22, true, true)));
    inner.add(mesh(plate([[-5.5, 1.1], [-8.0, 1.6], [-10.6, 3.6], [-11.6, 4.55], [-12.6, 4.6], [-13.15, 4.0], [-13.2, 0.6], [-11.0, 0.7]], 0.22), false));
    for (const s of [-1, 1]) inner.add(mesh(slab([-10.6, -13.0, s * 0.5, 0.35, 0.3], [-12.0, -13.1, s * 5.6, 0.35, 0.12])));
    const yawed = new THREE.Group(); yawed.rotation.y = -Math.PI / 2; yawed.add(tail);
    bit([0, 2.3, 2.4], [2.5, 6.0, 4.0], [0, 0, 0], [0, 0, 0]).add(yawed);
    this.tail = tail;
    // a wing tip, a cowling with its blades, scraps
    bit([-11, 2.4, 9], [-4, 5.5, 9], [0.1, 0, 0.1], [0.6, 0.9, 2.2]).add(mesh(slab([1.2, -1.2, -2.6, 0, 0.3], [0.5, -0.9, 2.6, 0, 0.16])));
    const eng = bit([6, 2.0, 13], [3, 4.5, 14], [0, -Math.PI / 2, 0], [2.0, 0.3, -1.6]);
    eng.add(mesh(loft([[0.4, 0.6, 0.6, 0], [0, 0.72, 0.72, 0], [-1.6, 0.6, 0.55, 0], [-2.4, 0.4, 0.4, 0]], 14)));
    for (let k = 0; k < 3; k++) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.6, 0.24), METAL_M()); b.geometry.translate(0, 0.8, 0); b.position.x = 0.5; b.rotation.x = (k * Math.PI * 2) / 3; eng.add(b); }
    for (let i = 0; i < 26; i++) { const r = (k: number) => h3(i, k, 7);
      bit([(r(1) - 0.5) * 3, 0.6 + r(2) * 1.5, (r(3) - 0.5) * 3], [(r(4) - 0.5) * 11, 2.5 + r(5) * 6, 3 + r(6) * 14], [r(8) * 6, r(9) * 6, 0], [(r(10) - 0.5) * 9, (r(11) - 0.5) * 9, (r(12) - 0.5) * 9])
        .add(mesh(slab([0.5 + r(13) * 0.5, -0.4, -0.3 - r(14) * 0.6, 0, 0.1], [0.2, -0.2, 0.3 + r(15) * 0.5, 0.1, 0.07]))); }
    this.g.traverse((m) => { m.layers.set(NOINK); }); this.g.visible = false;
  }
  private tail: THREE.Group;
  pose(hit: [number, number, number], d: number) {
    this.g.position.set(...hit);
    this.bits.forEach((b) => { b.o.position.set(b.p0[0] + b.v[0] * d, b.p0[1] + b.v[1] * d - 2.6 * d * d, b.p0[2] + b.v[2] * d); b.o.rotation.set(b.r0[0] + b.w[0] * d, b.r0[1] + b.w[1] * d, b.r0[2] + b.w[2] * d); });
    // the tail tumbles end over end, nosed up as the plane was at the strike
    this.tail.rotation.set(0.5 * d, 0, 0.18 + 0.75 * d);
  }
}
