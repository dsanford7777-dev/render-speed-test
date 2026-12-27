// The Vernal props: a pressed brick, a brick wrapped in paper, a crate (open with up to ten wrapped bricks in two layers of five,
// or nailed shut with its parcel label), a neat stack of crates, a pile of bare bricks, a work table, a platform postal scale with
// a dial, the post office counter and its pigeonhole case, an office desk, a museum case, the route map on an easel, a 1916
// truck with a load of crates, a bricklayer's trowel.
// Local origin on the ground (or the surface it sits on) under the middle, front toward local -z. No ink line, nothing floats.
import * as THREE from "three";
import { Batch, boxGeo, V, lam } from "../bridge/build";
import { planksHD, rep } from "../bridge/paint";
import { M } from "../frozen/fsets";
import { NOINK } from "../bridge/ink";
import { BRICK, CRATE } from "./place";
import { brickFaceTex, paperTex, crateTex, dialTex, mapTex, MAP } from "./vpaint";

export const VKINDS = ["brick", "wbrick", "crate", "crateC", "crates", "brickpile", "wtable", "scale", "counter", "pigeon", "odesk", "case", "mapb", "truck", "trowel", "chairO", "lid", "bigcrate"] as const;
export type VKind = typeof VKINDS[number];
export const isVKind = (k: string): k is VKind => (VKINDS as readonly string[]).includes(k);

const B = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, tile = 0) => boxGeo(V(Math.min(x0, x1), Math.min(y0, y1), Math.min(z0, z1)), V(Math.max(x0, x1), Math.max(y0, y1), Math.max(z0, z1)), tile);
const cyl = (rt: number, rb: number, h: number, x: number, y: number, z: number, n = 16) => new THREE.CylinderGeometry(rt, rb, h, n).translate(x, y, z);
const hs = (k: number) => { const s = Math.sin(k * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

const brickM = () => lam("vnBrickM", () => ({ map: brickFaceTex(), color: "#ffffff" }));
const paperM = () => lam("vnPaperM", () => ({ map: paperTex(), color: "#ffffff" }));
const pine = () => lam("vnPine", () => ({ map: crateTex(false), color: "#ffffff" }));
const pineL = () => lam("vnPineL", () => ({ map: crateTex(true), color: "#ffffff" }));
const pineEnd = () => M("vnPineE", "#b8945e");

/** a wrapped brick lying flat, long axis along x (paper a little larger than the brick, a fold ridge on top) */
const wrapped = (b: Batch, x: number, y: number, z: number, yaw = 0) => { const m = new THREE.Matrix4().makeRotationY(yaw).setPosition(x, y, z);
  b.add(B(-BRICK.l / 2 - 0.006, 0, -BRICK.w / 2 - 0.006, BRICK.l / 2 + 0.006, BRICK.h + 0.006, BRICK.w / 2 + 0.006), paperM(), m);
  b.add(B(-BRICK.l / 2 - 0.004, BRICK.h + 0.006, -0.012, BRICK.l / 2 + 0.004, BRICK.h + 0.012, 0.012), M("vnFold", "#cfc6ae"), m); };
/** a crate's walls (open box): pine boards, darker end blocks; H = wall height; shut: a three-board lid nailed on; m places it */
const box = (b: Batch, L: number, W: number, H: number, label: boolean, shut = false, m?: THREE.Matrix4) => { const t = 0.016, side = label ? pineL() : pine();
  b.add(B(-L / 2, 0, -W / 2, L / 2, t, W / 2), pine(), m);
  b.add(B(-L / 2, 0, -W / 2, L / 2, H, -W / 2 + t), side, m); b.add(B(-L / 2, 0, W / 2 - t, L / 2, H, W / 2), pine(), m);
  for (const sx of [-1, 1]) b.add(B(sx * L / 2 - (sx > 0 ? t : 0), 0, -W / 2, sx * L / 2 + (sx < 0 ? t : 0), H, W / 2), pineEnd(), m);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.add(B(sx * L / 2 - 0.02, 0, sz * W / 2 - 0.02, sx * L / 2 + 0.02, H, sz * W / 2 + 0.02), M("vnCleat", "#8a6a42"), m);
  if (shut) for (let k = 0; k < 3; k++) b.add(B(-L / 2, H, -W / 2 + k * W / 3 + 0.004, L / 2, H + t, -W / 2 + (k + 1) * W / 3 - 0.004), pine(), m); };

export const buildVProp = (kind: VKind, w = 0): THREE.Group => {
  const g = new THREE.Group(), b = new Batch();
  const oak = lam("vnOak", () => ({ map: planksHD(), color: "#7a5236" })), dark = lam("vnDark", () => ({ map: planksHD(), color: "#4e3424" })), iron = M("vnIron", "#2c2a2c"), brass = M("vnBrass", "#c8a048");
  if (kind === "brick") b.add(B(-BRICK.l / 2, -BRICK.h / 2, -BRICK.w / 2, BRICK.l / 2, BRICK.h / 2, BRICK.w / 2), brickM()); // origin at its middle (held)
  if (kind === "wbrick") { wrapped(b, 0, -BRICK.h / 2, 0); } // origin at its middle (held)
  if (kind === "crate" || kind === "crateC" || kind === "bigcrate") { // w: bricks inside (crate: 0..10); crateC: nailed shut with the label
    const sc = kind === "bigcrate" ? 2.2 : 1, L = CRATE.l * sc, W = CRATE.w * sc, H = CRATE.h * sc;
    box(b, L, W, H, kind !== "crate", kind !== "crate");
    if (kind === "crate") { const n = Math.round(w); for (let k = 0; k < n; k++) { const layer = Math.floor(k / 5), i = k % 5; wrapped(b, -0.19 + i * 0.096, 0.017 + layer * (BRICK.h + 0.008), 0, Math.PI / 2); } } }
  if (kind === "lid") { const t = 0.016, L = CRATE.l, W = CRATE.w; for (let k = 0; k < 3; k++) b.add(B(-L / 2, 0, -W / 2 + k * W / 3 + 0.004, L / 2, t, -W / 2 + (k + 1) * W / 3 - 0.004), pine()); }
  if (kind === "crates") { // a neat stack of nailed crates: w = columns along x (default 4), 2 rows deep, 6 layers up, labels facing -z
    const nx = Math.round(w) || 4, ny = 6, nz = 2, L = CRATE.l + 0.012, W = CRATE.w + 0.012, H = CRATE.h + 0.018;
    for (let ix = 0; ix < nx; ix++) for (let iy = 0; iy < ny; iy++) for (let iz = 0; iz < nz; iz++) { const sh = (hs(ix * 13 + iy * 7 + iz) - 0.5) * 0.03;
      const m = new THREE.Matrix4().makeRotationY((hs(ix + iy * 3 + iz * 5) - 0.5) * 0.05).setPosition((ix - (nx - 1) / 2) * L + sh, iy * H, (iz - (nz - 1) / 2) * W);
      box(b, CRATE.l, CRATE.w, CRATE.h, iz === 0, true, m); } }
  if (kind === "brickpile") { // bare pressed bricks stacked in a neat cube (hacked: crossing courses), w = courses (default 10), 1.1 m square
    const n = Math.round(w) || 10; for (let k = 0; k < n; k++) { const along = k % 2 === 0;
      for (let i = 0; i < 5; i++) for (let j = 0; j < 2; j++) { const x = along ? (i - 2) * 0.21 : (j - 0.5) * 0.42, z = along ? (j - 0.5) * 0.42 : (i - 2) * 0.21;
        const m = new THREE.Matrix4().makeRotationY(along ? 0 : Math.PI / 2).setPosition(x, k * (BRICK.h + 0.004) + BRICK.h / 2, z);
        for (let q = -1; q <= 1; q += 2) b.add(B(-BRICK.l / 2, -BRICK.h / 2, q * 0.05 - BRICK.w / 2 * 0.98 + 0.0, BRICK.l / 2, BRICK.h / 2, q * 0.05 + BRICK.w / 2 * 0.98), brickM(), m); } } }
  if (kind === "wtable") { // a plain work table, 1.6 x 0.8 m, top at 0.86 m: thick planks, four square legs, a stretcher
    const L = w || 1.6, D = 0.8, H = 0.86; b.add(B(-L / 2, H - 0.06, -D / 2, L / 2, H, D / 2), oak);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.add(B(sx * (L / 2 - 0.08) - 0.04, 0, sz * (D / 2 - 0.08) - 0.04, sx * (L / 2 - 0.08) + 0.04, H - 0.06, sz * (D / 2 - 0.08) + 0.04), dark);
    b.add(B(-L / 2 + 0.1, 0.16, -0.03, L / 2 - 0.1, 0.22, 0.03), dark); }
  if (kind === "scale") { // a platform postal scale: a low iron platform 0.7 x 0.5 m, a column at the back up to a round dial facing -z; w = 0..1 the pointer's swing
    const ir = M("vnScaleI", "#3a4a44"); b.add(B(-0.35, 0, -0.25, 0.35, 0.12, 0.25), ir); b.add(B(-0.33, 0.12, -0.23, 0.33, 0.14, 0.23), M("vnScaleP", "#6a7a72"));
    b.add(B(-0.05, 0.12, 0.17, 0.05, 1.05, 0.25), ir); b.add(cyl(0.2, 0.2, 0.08, 0, 1.2, 0.21, 28).rotateX(Math.PI / 2).translate(0, 0, 0), ir);
    const dial = new THREE.Mesh(new THREE.CircleGeometry(0.19, 40), new THREE.MeshLambertMaterial({ map: dialTex(), emissive: new THREE.Color(0.3, 0.3, 0.3), emissiveMap: dialTex() })); dial.rotation.y = Math.PI; dial.position.set(0, 1.2, 0.165); g.add(dial);
    const a = Math.PI * (1 + Math.max(0, Math.min(1, w))), nd = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.012, 0.004).translate(0.075, 0, 0), M("vnNeedle", "#1e1e22")); nd.position.set(0, 1.2, 0.16); nd.rotation.set(0, Math.PI, -(a - Math.PI) + 0); g.add(nd);
    const hub = new THREE.Mesh(new THREE.CircleGeometry(0.018, 12), M("vnHub", "#1e1e22")); hub.rotation.y = Math.PI; hub.position.set(0, 1.2, 0.155); g.add(hub); }
  if (kind === "counter") { // the post office counter, w long (default 3), 1.05 m high, 0.6 deep: a panelled front, a top, a brass grille window in the middle
    const L = w || 3; b.add(B(-L / 2, 0, -0.3, L / 2, 1.0, 0.3), dark); b.add(B(-L / 2 - 0.04, 1.0, -0.34, L / 2 + 0.04, 1.05, 0.32), oak);
    for (let x = -L / 2 + 0.35; x < L / 2 - 0.2; x += 0.7) b.add(B(x - 0.26, 0.14, -0.31, x + 0.26, 0.86, -0.3), oak);
    for (const sx of [-0.45, 0.45]) b.add(B(sx - 0.03, 1.05, -0.02, sx + 0.03, 1.75, 0.02), brass);
    b.add(B(-0.48, 1.72, -0.02, 0.48, 1.78, 0.02), brass); for (let x = -0.38; x <= 0.381; x += 0.095) b.add(cyl(0.008, 0.008, 0.67, x, 1.385, 0, 6), brass); }
  if (kind === "pigeon") { // a pigeonhole case against a wall: w wide (default 2), 2 m tall, 0.35 deep, a grid of open boxes, letters in some
    const L = w || 2, H = 2.0, D = 0.35; b.add(B(-L / 2, 0, 0, L / 2, H, 0.04), dark); for (const sx of [-1, 1]) b.add(B(sx * L / 2 - 0.03, 0, -D, sx * L / 2 + 0.03, H, 0.04), oak);
    b.add(B(-L / 2, H - 0.04, -D, L / 2, H, 0.04), oak); b.add(B(-L / 2, 0, -D, L / 2, 0.8, 0.0), oak);
    const nx = Math.round(L / 0.25), ny = 5; for (let i = 1; i < nx; i++) b.add(B(-L / 2 + i * L / nx - 0.01, 0.8, -D, -L / 2 + i * L / nx + 0.01, H, 0), oak);
    for (let j = 0; j <= ny; j++) b.add(B(-L / 2, 0.8 + j * (H - 0.84) / ny - 0.01, -D, L / 2, 0.8 + j * (H - 0.84) / ny + 0.01, 0), oak);
    for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) if (hs(i * 7 + j * 3) > 0.45) { const x = -L / 2 + (i + 0.5) * L / nx, y = 0.8 + j * (H - 0.84) / ny + 0.01; b.add(B(x - 0.08, y, -0.25, x + 0.08, y + 0.1 + 0.05 * hs(i + j), -0.06), M("vnLet" + ((i + j) % 2), (i + j) % 2 ? "#f0ead8" : "#e0d4b4")); } }
  if (kind === "odesk") { // an office desk, w long (default 1.5): a top at 0.78 m, two pedestals of drawers (brass pulls), a green blotter, an inkstand
    const L = w || 1.5, D = 0.75; b.add(B(-L / 2, 0.74, -D / 2, L / 2, 0.78, D / 2), oak);
    for (const sx of [-1, 1]) { b.add(B(sx * L / 2 - (sx > 0 ? 0.42 : 0), 0, -D / 2 + 0.02, sx * L / 2 + (sx < 0 ? 0.42 : 0), 0.74, D / 2 - 0.02), dark);
      for (let k = 0; k < 3; k++) { const x = sx * (L / 2 - 0.21); b.add(B(x - 0.17, 0.06 + k * 0.23, -D / 2 + 0.01, x + 0.17, 0.25 + k * 0.23, -D / 2 + 0.02), oak); b.add(B(x - 0.04, 0.15 + k * 0.23, -D / 2, x + 0.04, 0.17 + k * 0.23, -D / 2 + 0.01), brass); } }
    b.add(B(-0.36, 0.78, -0.24, 0.36, 0.785, 0.16), M("vnBlot", "#3e5a46")); b.add(B(0.4, 0.78, 0.05, 0.6, 0.83, 0.2), brass); b.add(cyl(0.025, 0.025, 0.06, 0.47, 0.86, 0.12, 10), M("vnInk", "#1e1e26")); }
  if (kind === "chairO") { // an office chair: a seat at 0.46 m, four legs, a curved slat back
    b.add(B(-0.23, 0.44, -0.22, 0.23, 0.48, 0.22), oak); for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.add(B(sx * 0.2 - 0.025, 0, sz * 0.19 - 0.025, sx * 0.2 + 0.025, 0.44, sz * 0.19 + 0.025), dark);
    for (const sx of [-1, 1]) b.add(B(sx * 0.2 - 0.025, 0.48, 0.17, sx * 0.2 + 0.025, 0.95, 0.22), dark); b.add(B(-0.22, 0.78, 0.18, 0.22, 0.94, 0.22), oak); }
  if (kind === "case") { // a museum case: a dark plinth 1.0 m tall, 0.6 x 0.5 top with a pale card bed; a glass box drawn by its slim bronze frame and a faint pane
    b.add(B(-0.32, 0, -0.27, 0.32, 1.0, 0.27), M("vnPlinth", "#2e3036")); b.add(B(-0.3, 1.0, -0.25, 0.3, 1.02, 0.25), M("vnBed", "#e8e2d4"));
    const fr = M("vnFrame", "#5a4a32"), y1 = 1.42; for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.add(B(sx * 0.3 - 0.012, 1.0, sz * 0.25 - 0.012, sx * 0.3 + 0.012, y1, sz * 0.25 + 0.012), fr);
    for (const sz of [-1, 1]) b.add(B(-0.31, y1 - 0.012, sz * 0.25 - 0.012, 0.31, y1 + 0.012, sz * 0.25 + 0.012), fr); for (const sx of [-1, 1]) b.add(B(sx * 0.3 - 0.012, y1 - 0.012, -0.26, sx * 0.3 + 0.012, y1 + 0.012, 0.26), fr);
    b.add(B(-0.22, 1.02, -0.24, -0.02, 1.024, -0.14), M("vnCard", "#f4f0e6")); }
  if (kind === "mapb") { // the route map on an easel: a board 1.6 x 1.1 m with its top at 2.05 m, three legs; w = legs drawn (0..3)
    const top = 2.05, mid = top - MAP.h / 2; b.add(B(-MAP.w / 2 - 0.04, mid - MAP.h / 2 - 0.04, 0.02, MAP.w / 2 + 0.04, top + 0.04, 0.06), dark);
    for (const sx of [-1, 1]) b.add(B(sx * 0.55 - 0.03, 0, 0.06, sx * 0.55 + 0.03, top - 0.1, 0.1).rotateX(-0.06), oak);
    b.add(B(-0.03, 0, 0.3, 0.03, top - 0.2, 0.36).rotateX(0.18), oak); b.add(B(-MAP.w / 2 + 0.05, mid - MAP.h / 2 - 0.1, -0.04, MAP.w / 2 - 0.05, mid - MAP.h / 2 - 0.04, 0.08), oak);
    const pg = new THREE.Mesh(new THREE.PlaneGeometry(MAP.w, MAP.h), new THREE.MeshLambertMaterial({ map: mapTex(Math.round(w)), emissive: new THREE.Color(0.25, 0.25, 0.25), emissiveMap: mapTex(Math.round(w)) })); pg.rotation.y = Math.PI; pg.position.set(0, mid, 0.015); g.add(pg); }
  if (kind === "truck") { // a 1916 chain-drive truck, heading +x: spoked wheels with solid tyres, a short hood, an open cab with a roof on posts, a stake bed loaded with crates (w = 1: loaded)
    const body = M("vnTruckB", "#2e4a3a"), blk = M("vnTruckK", "#1c1a20"), wood = M("vnTruckW", "#9a7a52"), tyre = M("vnTyre", "#1a1a1e");
    b.add(B(-2.6, 0.62, -0.6, 2.2, 0.8, 0.6), blk); // frame
    b.add(B(1.3, 0.8, -0.5, 2.25, 1.45, 0.5), body); b.add(B(2.25, 0.82, -0.46, 2.32, 1.42, 0.46), M("vnRad", "#8a8a8e")); // hood, radiator
    for (const s of [-1, 1]) b.add(B(1.25, 0.78, s * 0.5, 2.35, 0.84, s * 0.86), blk); // fenders
    b.add(B(0.4, 0.8, -0.75, 1.3, 1.25, 0.75), body); b.add(B(0.45, 1.25, -0.7, 0.75, 1.5, 0.7), M("vnSeat", "#4a2e22")); // cab floor, seat back
    for (const sx of [0.42, 1.26]) for (const s of [-1, 1]) b.add(B(sx - 0.03, 1.25, s * 0.72 - 0.03, sx + 0.03, 2.25, s * 0.72 + 0.03), blk); b.add(B(0.3, 2.25, -0.85, 1.4, 2.32, 0.85), blk); // roof on posts
    b.add(cyl(0.18, 0.18, 0.03, 1.15, 1.55, -0.3, 16).rotateZ(0).translate(0, 0, 0), blk); // wheel
    b.add(B(-2.65, 0.8, -1.0, 0.35, 0.92, 1.0), wood); // bed
    for (const s of [-1, 1]) { for (const x of [-2.6, -1.6, -0.6, 0.3]) b.add(B(x - 0.05, 0.92, s * 1.0 - 0.05, x + 0.05, 1.5, s * 1.0 + 0.05), wood); for (const y of [1.15, 1.42]) b.add(B(-2.65, y - 0.05, s * 1.0 - 0.04, 0.35, y + 0.05, s * 1.0 + 0.04), wood); }
    for (const y of [1.15, 1.42]) b.add(B(-2.69, y - 0.05, -1.0, -2.61, y + 0.05, 1.0), wood);
    const wheel = (x: number, z: number, r: number) => { const s = Math.sign(z); b.add(new THREE.TorusGeometry(r - 0.05, 0.07, 8, 26).translate(x, r, z), tyre); b.add(cyl(0.1, 0.1, 0.16, x, r, z, 12).rotateX(0).translate(0, 0, 0), blk);
      for (let k = 0; k < 12; k++) b.add(new THREE.BoxGeometry(0.04, r - 0.14, 0.05).translate(0, (r - 0.14) / 2 + 0.05, 0).rotateZ((k / 12) * Math.PI * 2).translate(x, r, z), wood);
      b.add(cyl(0.11, 0.11, 0.12, 0, 0, 0, 12).rotateX(Math.PI / 2).translate(x, r, z + s * 0.02), blk); };
    for (const s of [-1, 1]) { wheel(1.85, s * 0.86, 0.45); wheel(-1.7, s * 0.86, 0.5); }
    if (w) for (let ix = 0; ix < 5; ix++) for (let iz = 0; iz < 7; iz++) for (let iy = 0; iy < 4; iy++) { if (iy === 3 && (ix + iz) % 3 === 0) continue;
      box(b, CRATE.l, CRATE.w, CRATE.h, false, true, new THREE.Matrix4().setPosition(-2.35 + ix * 0.53, 0.92 + iy * 0.18, -0.82 + iz * 0.27)); } }
  if (kind === "trowel") { b.add(B(0, -0.004, -0.05, 0.16, 0.004, 0.05), M("vnSteel", "#9aa0a8")); b.add(cyl(0.015, 0.015, 0.11, -0.06, 0.05, 0, 8).rotateZ(0), oak); }
  b.build(g, true);
  g.traverse((o) => { o.layers.set(NOINK); });
  return g;
};
void rep;
