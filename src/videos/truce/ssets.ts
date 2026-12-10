// The trench set (place.ts says where): two trenches facing each other over frozen no man's land, the same on every
// front. Built to the background rules: nothing floats, far ground has texture, the sky is closed, no flag and no logo.
// What changes with the story is switched per frame by the world: each trench's board (which AI commands it), the
// candles (and, on the German side, the small Christmas trees) on a parapet, the dead under their blankets and the
// graves that take their place, the football.
import * as THREE from "three";
import { Batch, boxGeo, V, lam } from "../bridge/build";
import { mergeFacets } from "../bridge/scenery";
import { M, noInk, shadowAll, sheet, flame } from "../frozen/fsets";
import { NOINK } from "../bridge/ink";
import { Side, SZ, TOWARD, TZ, FLOOR, STEP, PARAPET, LEN, dOf, zAt, HOLES, DEAD, BOARD } from "./place";
import { boardTex, frostTex, fieldTex, earthTex, sandbagTex, plankTex, blanketTex, skyTex, rep, SkyKind } from "./spaint";

const M4 = (x: number, y: number, z: number, ry = 0, s = 1) => new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)), V(s, s, s));
type Fol = { g: THREE.BufferGeometry; m: THREE.Matrix4; tint?: number }[];
const B = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, tile = 0) => boxGeo(V(Math.min(x0, x1), Math.min(y0, y1), Math.min(z0, z1)), V(Math.max(x0, x1), Math.max(y0, y1), Math.max(z0, z1)), tile);
const rr = (k: number) => { const s = Math.sin(k * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const sstep = (a: number, b: number, x: number) => { const u = clamp01((x - a) / (b - a)); return u * u * (3 - 2 * u); };
const SIDES: Side[] = ["b", "g"];
/** how far the plank and sandbag work runs along x (the trench itself shallows out past it and ends before LEN) */
const WORK = LEN - 9;
/** a trench's profile across its width: 0 on the level, STEP on the fire step, FLOOR on the floor, a low bank of spoil behind */
const prof = (d: number) => { const a = sstep(-1.2, -1.1, d), b = sstep(0.5, 0.6, d), c = sstep(1.3, 1.4, d);
  return a * (FLOOR + (STEP - FLOOR) * b - STEP * c) + 0.3 * sstep(-2.4, -1.8, d) * (1 - sstep(-1.5, -1.25, d)); };
const fade = (x: number) => 1 - sstep(LEN - 8, LEN - 3, Math.abs(x));
/** the ground a figure stands on: trench floor, fire step, no man's land with its shell holes, the flat fields beyond */
export const groundY = (x: number, z: number) => { let y = 0, inT = false;
  for (const s of SIDES) { const d = dOf(s, z); if (Math.abs(d) < 3) { y += fade(x) * prof(d); inT = true; } }
  if (!inT && Math.abs(z) < TZ) for (const [hx, hz, r, dep] of HOLES) { const q = Math.hypot(x - hx, z - hz) / r; if (q < 1.6) y += -dep * Math.exp(-q * q * 2.2) + 0.12 * dep * Math.exp(-(q - 1.05) * (q - 1.05) * 14); }
  return y + 0.7 * sstep(60, 260, Math.abs(z)) * (0.5 + 0.5 * Math.sin(x * 0.013 + z * 0.007 + 1.3)); };
/** the ground mesh: the same, a hand lower inside a trench so the duckboards and the fire step's sandbags lie on top */
const landY = (x: number, z: number) => { let low = 0; for (const s of SIDES) { const d = dOf(s, z); if (d > -1.1 && d < 1.3) low = 0.06 * fade(x); } return groundY(x, z) - low; };
const facets = (G: THREE.Object3D, l: Fol, key: string, col: string) => { if (!l.length) return; const a = new THREE.Mesh(mergeFacets(l), lam(key, () => ({ color: col, vertexColors: true, flatShading: true }))); shadowAll(a); G.add(a); };
const pic = (tex: THREE.Texture) => new THREE.MeshLambertMaterial({ map: tex });
const sky = (G: THREE.Object3D, kind: SkyKind, top: string, r: number) => {
  const tx = skyTex(kind).clone(); tx.wrapS = THREE.RepeatWrapping; tx.repeat.set(2, 1); tx.needsUpdate = true;
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 900, 64, 1, true), new THREE.MeshBasicMaterial({ map: tx, side: THREE.BackSide, fog: false, depthWrite: false }));
  m.position.set(0, 450 - 110, 0); m.layers.set(NOINK); m.renderOrder = -6;
  const lid = new THREE.Mesh(new THREE.CircleGeometry(r, 64), new THREE.MeshBasicMaterial({ color: new THREE.Color(top), fog: false, depthWrite: false, side: THREE.DoubleSide }));
  lid.rotation.x = Math.PI / 2; lid.position.y = 450 - 0.5; lid.renderOrder = -5; lid.layers.set(NOINK); m.add(lid); G.add(m); return m; };
/** a bare winter tree: a trunk and a few boughs (h = height) */
const bareTree = (h: number, seed: number) => { const parts: THREE.BufferGeometry[] = [new THREE.CylinderGeometry(0.05 * h, 0.085 * h, h * 0.62, 6).translate(0, h * 0.31, 0)];
  for (let k = 0; k < 7; k++) { const a = rr(seed + k) * 6.28, up = 0.5 + 0.45 * rr(seed + k * 3 + 1), len = h * (0.3 + 0.22 * rr(seed + k * 5 + 2)), g = new THREE.CylinderGeometry(0.012 * h, 0.03 * h, len, 5).translate(0, len / 2, 0);
    g.rotateZ(0.5 + 0.5 * rr(seed + k * 7)); g.rotateY(a); g.translate(0, h * (0.36 + 0.3 * up), 0); parts.push(g); }
  return parts; };

export type TrenchSet = { group: THREE.Group; skies: Record<SkyKind, THREE.Mesh>;
  /** per side: the board's face (its map names the AI in command), the candles on the parapet (and the German trees) */
  board: Record<Side, THREE.MeshLambertMaterial>; lights: Record<Side, THREE.Group>;
  /** per side, per dead man: the blanket over him, and the grave that takes its place once he is buried */
  blanket: Record<Side, THREE.Object3D[]>; grave: Record<Side, THREE.Object3D[]>;
  ball: THREE.Mesh };

export function buildTrenches(): TrenchSet {
  const G = new THREE.Group(), b = new Batch();
  // ---- the ground: a fine sheet where the trenches are cut, coarse fields all round it ----
  { const frost = lam("trFrost", () => ({ map: rep(frostTex(), 1, 1) })), field = lam("trField", () => ({ map: rep(fieldTex(), 1, 1) })), HZ = 16;
    const add = (g: THREE.BufferGeometry, m: THREE.Material) => { const me = new THREE.Mesh(g, m); me.receiveShadow = true; G.add(me); };
    add(sheet(-LEN, LEN, -HZ, HZ, 120, 320, landY, 6), frost);
    add(sheet(-LEN, LEN, HZ, 520, 24, 60, groundY, 9), field); add(sheet(-LEN, LEN, -520, -HZ, 24, 60, groundY, 9), field);
    add(sheet(-760, -LEN, -520, 520, 40, 60, groundY, 9), field); add(sheet(LEN, 760, -520, 520, 40, 60, groundY, 9), field); }
  // ---- the two trenches: duckboards, the fire step, the boarded walls, the sandbag parapet ----
  const bags = lam("trBags", () => ({ map: sandbagTex() })), plank = lam("trPlank", () => ({ map: plankTex() })), earth = lam("trEarth", () => ({ map: earthTex() })), wood = M("trWood", "#6a5038");
  const board = {} as Record<Side, THREE.MeshLambertMaterial>, lights = {} as Record<Side, THREE.Group>, blanket = { b: [], g: [] } as Record<Side, THREE.Object3D[]>, grave = { b: [], g: [] } as Record<Side, THREE.Object3D[]>;
  for (const s of SIDES) { const z = (d: number) => zAt(s, d);
    b.add(B(-WORK, FLOOR - 0.2, z(-0.95), WORK, FLOOR, z(0.44), 1.2), plank);
    b.add(B(-WORK, FLOOR - 0.2, z(0.44), WORK, STEP, z(1.27), 1.6), bags);
    b.add(B(-WORK, STEP - 0.1, z(1.24), WORK, 0.02, z(1.3), 1.2), plank);
    b.add(B(-WORK, FLOOR - 0.1, z(-1.08), WORK, 0.06, z(-1.0), 1.2), plank);
    // the parapet: two courses of sandbags, the upper one set back and broken by loopholes' gaps
    b.add(B(-WORK, -0.06, z(1.28), WORK, 0.22, z(2.0), 1.6), bags);
    for (let k = 0; k < 2 * WORK / 3.4; k++) { const x0 = -WORK + k * 3.4; b.add(B(x0, 0.22, z(1.34), x0 + 3.0, PARAPET, z(1.92), 1.6), bags); }
    // posts that hold the wall boards, every few metres along both walls
    for (let x = -WORK; x <= WORK; x += 2.6) { b.add(B(x - 0.05, FLOOR, z(-1.0), x + 0.05, 0.16, z(-0.92)), wood); b.add(B(x - 0.05, STEP, z(1.16), x + 0.05, 0.1, z(1.24)), wood); }
    // the board behind the trench, on two posts set in the spoil bank, facing the enemy
    { const { x, y, w, h, d } = BOARD, zb = z(d), mat = pic(boardTex(s === "b" ? "BRITISH" : "GERMAN", null)); board[s] = mat;
      for (const px of [x - w / 2 + 0.35, x + w / 2 - 0.35]) b.add(B(px - 0.08, -0.3, zb - 0.07 * TOWARD[s], px + 0.08, y + h / 2 + 0.12, zb - 0.2 * TOWARD[s]), wood);
      b.add(B(x - w / 2 - 0.08, y - h / 2 - 0.08, zb - 0.07 * TOWARD[s], x + w / 2 + 0.08, y + h / 2 + 0.08, zb - 0.01 * TOWARD[s]), M("trBoardBack", "#3a2c1e"));
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(x, y, zb + 0.015 * TOWARD[s]); if (s === "g") m.rotation.y = Math.PI; G.add(m); }
    // wire: pickets and two strands, off to both sides (the middle is open ground)
    { const zw = z(4.6), iron = M("trIron", "#3a3a40");
      for (const sx of [-1, 1]) { for (let x = 11; x <= WORK - 4; x += 3.2) { b.add(new THREE.CylinderGeometry(0.035, 0.035, 1.25, 6).translate(sx * x, 0.5, zw + 0.5 * (rr(x) - 0.5)), wood); }
        for (const [y, o] of [[0.5, 0.05], [0.95, -0.05]]) b.add(B(sx * 11, y - 0.012, zw + o - 0.012, sx * (WORK - 4.2), y + 0.012, zw + o + 0.012), iron); } }
    // candles along the parapet (their flames glow); on the German side, small Christmas trees between them
    { const L = new THREE.Group(), lb = new Batch(), wax = M("trWax", "#f6f0dc"), fir = M("trFir", "#2f6a3c"), pot = M("trPot", "#6a4a30");
      for (let k = -6; k <= 6; k++) { const x = k * 1.15 + 0.3, zc = z(1.62 + 0.12 * (rr(k + 40) - 0.5)); if (s === "g" && k % 3 === 0) {
          lb.add(new THREE.CylinderGeometry(0.11, 0.09, 0.14, 10).translate(x, PARAPET + 0.07, zc), pot); lb.add(new THREE.CylinderGeometry(0.025, 0.03, 0.2, 6).translate(x, PARAPET + 0.2, zc), wood);
          for (const [yy, rad, hh] of [[0.26, 0.3, 0.34], [0.46, 0.22, 0.3], [0.64, 0.14, 0.28]]) lb.add(new THREE.ConeGeometry(rad, hh, 9).translate(x, PARAPET + yy + hh / 2, zc), fir);
          for (const [dx, yy] of [[-0.2, 0.36], [0.17, 0.42], [-0.1, 0.6], [0.08, 0.74], [0, 0.96]]) flame(L, V(x + dx, PARAPET + yy, zc + 0.16 * TOWARD[s]), 0.022);
        } else { lb.add(new THREE.CylinderGeometry(0.022, 0.022, 0.16, 6).translate(x, PARAPET + 0.08, zc), wax); flame(L, V(x, PARAPET + 0.2, zc), 0.028); } }
      lb.build(L, true); noInk(L); L.visible = false; lights[s] = L; G.add(L); }
    // the dead between the lines: a blanket over each; once buried, a mound of earth and a wooden cross
    DEAD[s].forEach((p, i) => { const yaw = (rr(i + (s === "b" ? 3 : 9)) - 0.5) * 0.9;
      const bl = new THREE.Mesh(new THREE.SphereGeometry(1, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2).scale(0.95, 0.27, 0.36), new THREE.MeshLambertMaterial({ map: blanketTex(s), emissive: 0xffffff, emissiveMap: blanketTex(s), emissiveIntensity: 0.34 })); bl.rotation.y = yaw; bl.position.set(p[0], groundY(p[0], p[2]) - 0.02, p[2]); bl.castShadow = bl.receiveShadow = true; G.add(bl); blanket[s].push(bl);
      const gr = new THREE.Group(), gb = new Batch(); gb.add(new THREE.SphereGeometry(1, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2).scale(1.0, 0.24, 0.46), earth);
      gb.add(B(1.0, 0, -0.04, 1.09, 1.05, 0.04), wood); gb.add(B(0.74, 0.68, -0.035, 1.35, 0.78, 0.035), wood); gb.build(gr, true);
      gr.rotation.y = yaw; gr.position.copy(bl.position); gr.visible = false; G.add(gr); grave[s].push(gr); }); }
  // ---- far scenery: bare trees along the field edges, splintered stumps nearer the lines (never near the cast or a camera) ----
  { const trees: Fol = [], stumps: Fol = [];
    for (let i = 0; i < 260; i++) { const far = i % 4 !== 0, sgn = i % 2 ? 1 : -1, x = -520 + rr(i + 10) * 1040, z = sgn * (far ? 70 + rr(i + 20) * 330 : 30 + rr(i + 20) * 30), h = 7 + rr(i + 30) * 7;
      for (const g of bareTree(h, i * 13)) trees.push({ g, m: M4(x, groundY(x, z) - 0.2, z, i), tint: 0.75 + 0.4 * rr(i + 40) }); }
    for (let i = 0; i < 46; i++) { const sgn = i % 2 ? 1 : -1, x = -56 + rr(i + 50) * 112, z = sgn * (14.5 + rr(i + 60) * 16), h = 0.6 + rr(i + 70) * 1.5; if (Math.abs(x) < 9 && Math.abs(z) < 17) continue;
      stumps.push({ g: new THREE.CylinderGeometry(0.1 + 0.05 * rr(i), 0.2, h, 6).translate(0, h / 2, 0), m: M4(x, groundY(x, z) - 0.05, z, i), tint: 0.8 + 0.3 * rr(i + 80) }); }
    facets(G, trees, "trTree", "#4a4038"); facets(G, stumps, "trStump", "#54463a"); }
  const skies = { frost: sky(G, "frost", "#7f9cc0", 900), dusk: sky(G, "dusk", "#3e4672", 899), night: sky(G, "night", "#0c1430", 898), dawn: sky(G, "dawn", "#5a6a96", 897) };
  b.build(G, true); noInk(G);
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.13, 16, 12), M("trBall", "#7a4a2a")); ball.castShadow = true; ball.visible = false; ball.layers.set(NOINK); G.add(ball);
  void SZ;
  return { group: G, skies, board, lights, blanket, grave, ball };
}
