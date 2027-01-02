// The Crater of Diamonds long-form's new sets and props (the farm and the office are the Short's, ../crater/csets.ts).
//   city     street fronts: New York (brownstones), Fifth Avenue (stone), London (brick and stone), the Justice Department
//            (a columned front), the Arkansas State Capitol (columns and a dome)
//   pipe     the farm's ground cut open: the field on top, the volcanic pipe painted on the cut face
//   hole     the Big Hole at Kimberley, South Africa: a stepped pit, water at the bottom, headframes on the rim
//   factory  a factory hall: a line of cars (Ford), or a wartime line of lathes
//   ball     an inaugural ballroom: cream walls, red drapes, chandeliers
// Props (each built on demand, posed per shot): a 1920s car, the Bureau of Mines truck, drill rigs, a test plant, a tractor and
// plough, the office shed on piers, a paper bundle, a headstone and other stones, tents, survey stakes, a ticket stand, the
// waste heap, the crusher, fences, an archive box, file cabinets, a jeweller's counter, lathes, a ring and its box, a tray, a
// gold pan, core boxes, a mule (a horse re-coated, long ears), a lumber load.
import * as THREE from "three";
import { V, lam, Batch, boxGeo } from "../bridge/build";
import { M, noInk } from "../frozen/fsets";
import { brick } from "../bridge/paint";
import { bushGeo } from "../bridge/scenery";
import { Truck } from "../buses/vehicles";
import { daySkyTex, signTex, rep } from "../crater/cpaint";
import { ctex } from "../bridge/paint";
import { facadeTex, pipeTex, stoneTex, crackTex } from "./clpaint";
import { SET, CITY, KERB, CUT, pipeR, PHOUSE, HOLE, HALL, BALL } from "./clplace";

const B = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, tile = 0) => boxGeo(V(Math.min(x0, x1), Math.min(y0, y1), Math.min(z0, z1)), V(Math.max(x0, x1), Math.max(y0, y1), Math.max(z0, z1)), tile);
const mesh = (g: THREE.Object3D, geo: THREE.BufferGeometry, m: THREE.Material, cast = true) => { const o = new THREE.Mesh(geo, m); o.castShadow = cast; o.receiveShadow = true; g.add(o); return o; };
const cyl = (r0: number, r1: number, h: number, n = 16) => new THREE.CylinderGeometry(r0, r1, h, n);
const rr = (k: number) => { const s = Math.sin(k * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
/** a sign: a lettered board (signTex) facing -z, its middle at the origin */
export const signMesh = (text: string, sub = "", w = 3, bg = "#efe2c2", fg = "#2a1f16") => { const h = sub ? 0.27 : 0.21, tx = signTex(text, sub, bg, fg, 1536, Math.round(1536 * h));
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w * h), new THREE.MeshLambertMaterial({ map: tx, emissive: new THREE.Color("#303030"), emissiveMap: tx })); m.rotation.y = Math.PI; return m; };
const sky = (at: THREE.Vector3Tuple) => { const s = new THREE.Mesh(new THREE.SphereGeometry(1400, 32, 16), new THREE.MeshBasicMaterial({ map: daySkyTex(), side: THREE.BackSide, fog: false, depthWrite: false })); s.position.set(at[0], at[1] - 120, at[2]); s.renderOrder = -10; return s; };

// =====================================================================================================================
export type CitySet = { group: THREE.Group; sky: THREE.Object3D };
export function buildCity(): CitySet {
  const G = new THREE.Group(), b = new Batch(), [ox, , oz] = SET.city;
  const road = M("clAsphalt", "#4a4846"), walk = M("clWalk", "#a8a49a"), kerb = M("clKerb", "#8a867e");
  b.add(B(ox - 300, -0.1, oz - 400, ox + 2000, 0, oz + 400), M("clCityGround", "#6a6a60"));
  const lamps = new Batch(); // the lamp posts cast no shadow (contact review 1, fault 16: it lay on the walls as a see-through ghost)
  // (London is its own street below: contact review 2, fault 8: it was New York's brick street with a LONDON pill)
  const fronts: [number, string, string, string, number][] = [[CITY.ny, "ny", "#8a5a46", "#3a4656", 22], [CITY.fifth, "fifth", "#c8bca4", "#3e4a58", 30]];
  for (const [cx, key, wall, win, hgt] of fronts) {
    const x0 = ox + cx;
    b.add(B(x0 - 70, 0, oz - 26, x0 + 70, 0.01, oz + KERB - 3), road); b.add(B(x0 - 70, 0, oz + KERB - 3, x0 + 70, 0.16, oz + KERB), kerb); b.add(B(x0 - 70, 0, oz + KERB, x0 + 70, 0.15, oz), walk);
    b.add(B(x0 - 70, 0, oz - 30, x0 + 70, 0.15, oz - 26), walk);
    // the far side of the street too (behind the camera in most shots)
    // each front meets the next exactly (fault 16: overlapping faces flickered into a see-through strip)
    for (let i = 0; i < 9; i++) { const w = 14.5, hh = hgt * (0.7 + 0.5 * rr(i * 3 + cx)), xa = x0 - 58 + i * 14.5;
      const tex = rep(facadeTex(key + (i % 3), [wall, "#b8a890", "#7a5040", "#a89478", "#d4c8b0", "#8a6248"][(i + (cx / 400)) % 6 | 0], win, "#e8e0d0"), w / 9, hh / 9);
      b.add(B(xa, 0, oz, xa + w, hh, oz + 16), lam("clFac" + key + i, () => ({ map: tex })));
      b.add(B(xa, hh, oz - 0.6, xa + w, hh + 0.7, oz + 16), M("clCornice", "#e6dccb"));
      b.add(B(xa + 1, 0, oz - 0.05, xa + 3, 2.6, oz), M("clDoor", "#3a2a22")); }
    // lamp posts along the kerb
    for (let i = 0; i < 6; i++) { const lx = x0 - 50 + i * 20; lamps.add(cyl(0.08, 0.1, 4.6, 8).translate(lx, 2.3, oz + KERB + 0.4), M("clPost", "#2a2e2a")); lamps.add(new THREE.SphereGeometry(0.28, 10, 8).translate(lx, 4.8, oz + KERB + 0.4), M("clLampG", "#f2ecd0")); }
  }
  // the columned fronts: the Justice Department (dc) and the State Capitol (with a dome)
  for (const [cx, dome] of [[CITY.dc, false], [CITY.capitol, true]] as [number, boolean][]) {
    const x0 = ox + cx, st = M("clMarble", "#e8e4da"), st2 = M("clMarble2", "#d4d0c4");
    b.add(B(x0 - 90, 0, oz - 70, x0 + 90, 0.02, oz - 8), M("clLawn", "#6a8a4a")); b.add(B(x0 - 5, 0, oz - 70, x0 + 5, 0.04, oz - 8), walk);
    for (let k = 0; k < 6; k++) b.add(B(x0 - 22 + k * 0.6, 0, oz - 8 + k * 0.5 - 0.5, x0 + 22 - k * 0.6, 0.3 + k * 0.3, oz + 2), st2);
    b.add(B(x0 - 40, 0, oz + 2, x0 + 40, 16, oz + 30), lam("clGov" + cx, () => ({ map: rep(facadeTex("gov", "#e4e0d6", "#4a5462", "#f2eee6"), 9, 1.8) })));
    b.add(B(x0 - 21, 1.8, oz - 2, x0 + 21, 3, oz + 2), st);
    for (let k = 0; k < 10; k++) b.add(cyl(0.75, 0.85, 12, 16).translate(x0 - 18 + k * 4, 8.8, oz - 0.5), st);
    b.add(B(x0 - 21, 14.8, oz - 2.2, x0 + 21, 16.4, oz + 2.5), st);
    { const s = new THREE.Shape([new THREE.Vector2(-21.5, 0), new THREE.Vector2(21.5, 0), new THREE.Vector2(0, 5.5)]); const pg = new THREE.ExtrudeGeometry(s, { depth: 3, bevelEnabled: false }); pg.translate(x0, 16.4, oz - 2.2); b.add(pg, st); }
    b.add(B(x0 - 41, 16, oz + 1.6, x0 + 41, 17.2, oz + 30), st);
    if (dome) { b.add(cyl(11, 11, 9, 32).translate(x0, 21.5, oz + 16), st); for (let k = 0; k < 20; k++) { const a = (k / 20) * Math.PI * 2; b.add(cyl(0.45, 0.5, 8, 10).translate(x0 + 11.4 * Math.cos(a), 21.5, oz + 16 + 11.4 * Math.sin(a)), st2); }
      b.add(new THREE.SphereGeometry(10.5, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2).translate(x0, 26, oz + 16), st); b.add(cyl(1.4, 1.8, 5, 12).translate(x0, 38, oz + 16), st); }
    for (let k = 0; k < 8; k++) { const tx = x0 + (k < 4 ? -70 + k * 10 : 40 + (k - 4) * 10), g = bushGeo(3.2, k + 11, 7); g.translate(tx, 6, oz - 40 + 6 * rr(k)); b.add(g, M("clTree", "#4e7034")); b.add(cyl(0.35, 0.45, 5, 8).translate(tx, 2.5, oz - 40 + 6 * rr(k)), M("clBark", "#5a4632")); }
  }
  buildLondon(b, lamps, road, walk, kerb);
  b.build(G, true); lamps.build(G, false); noInk(G);
  const s = sky([ox + 800, 0, oz]); G.add(s);
  return { group: G, sky: s };
}

/** London's street (only at CITY.london; New York and Fifth Avenue are untouched): grey stone fronts on both sides of a long
 *  street, black lamp posts, a red telephone box against the near wall, a red double-decker bus parked in the road, and a clock
 *  tower (Big Ben style) closing the far end against the sky. No words anywhere (contact review 2, fault 8). */
export const LONDON = { box: [35, -0.75] as [number, number], bus: [12, -19.5] as [number, number], tower: [-245, -15.8] as [number, number], x0: -230, x1: 80 };
const clockTex = () => ctex("clClockFace", 256, 256, (g) => {
  g.fillStyle = "#c8a85a"; g.fillRect(0, 0, 256, 256); g.fillStyle = "#f4f0e2"; g.beginPath(); g.arc(128, 128, 112, 0, Math.PI * 2); g.fill();
  g.strokeStyle = "#2a2420"; g.lineWidth = 8; g.stroke();
  for (let k = 0; k < 12; k++) { const a = (k / 12) * Math.PI * 2; g.lineWidth = k % 3 ? 5 : 10; g.beginPath(); g.moveTo(128 + 92 * Math.sin(a), 128 - 92 * Math.cos(a)); g.lineTo(128 + 106 * Math.sin(a), 128 - 106 * Math.cos(a)); g.stroke(); }
  g.lineCap = "round"; g.lineWidth = 12; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + 50 * Math.sin(2.0), 128 - 50 * Math.cos(2.0)); g.stroke();
  g.lineWidth = 8; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + 84 * Math.sin(-0.5), 128 - 84 * Math.cos(-0.5)); g.stroke();
  g.fillStyle = "#2a2420"; g.beginPath(); g.arc(128, 128, 9, 0, Math.PI * 2); g.fill(); });
function buildLondon(b: Batch, lamps: Batch, road: THREE.Material, walk: THREE.Material, kerb: THREE.Material) {
  const [ox, , oz] = SET.city, L = ox + CITY.london, xa0 = L + LONDON.x0, xa1 = L + LONDON.x1;
  b.add(B(xa0 - 40, 0, oz - 26, xa1, 0.01, oz + KERB - 3), road); b.add(B(xa0 - 40, 0, oz + KERB - 3, xa1, 0.16, oz + KERB), kerb); b.add(B(xa0 - 40, 0, oz + KERB, xa1, 0.15, oz), walk);
  b.add(B(xa0 - 40, 0, oz - 30, xa1, 0.15, oz - 26), walk);
  // white lane dashes down the middle
  for (let x = xa0 - 30; x < xa1; x += 9) b.add(B(x, 0.01, oz - 15.9, x + 4, 0.025, oz - 15.7), M("clLaneW", "#e8e4d8"));
  // grey and pale stone fronts on both sides, each exactly as wide as its spacing (fault 16)
  const stones = ["#b4b2aa", "#a4a49e", "#c2bfb4", "#9a9a94", "#bab6aa", "#aaa8a0"], n = Math.round((xa1 - xa0) / 14.5);
  for (const side of [1, -1]) for (let i = 0; i < n; i++) { const w = 14.5, hh = 15 * (0.8 + 0.45 * rr(i * 7 + (side > 0 ? 3 : 11))), xa = xa0 + i * w, k = (i + (side > 0 ? 0 : 3)) % 6;
    const z0 = side > 0 ? oz : oz - 46, z1 = side > 0 ? oz + 16 : oz - 30;
    const tex = rep(facadeTex("lstone" + k, stones[k], "#2e3a48", "#ecebe4"), w / 9, hh / 9);
    b.add(B(xa, 0, z0, xa + w, hh, z1), lam("clFacL" + k + "_" + Math.round(hh), () => ({ map: tex })));
    b.add(B(xa, hh, z0 - (side > 0 ? 0.6 : 0), xa + w, hh + 0.8, z1 + (side > 0 ? 0 : 0.6)), M("clCorniceL", "#d8d6ce"));
    // (no door right behind where Oppenheimer walks: a dark slab behind his dark suit)
    const dz = side > 0 ? z0 - 0.05 : z1; if (side < 0 || xa + 8.5 < L + 28 || xa + 8.5 > L + 58) b.add(B(xa + 8.5, 0, dz, xa + 10.3, 2.7, dz + 0.05), M("clDoorL", "#1e2a24")); }
  // black lamp posts along both kerbs, well behind where people walk
  for (let i = 0; i < 12; i++) { const lx = xa0 + 10 + i * 20; for (const lz of [oz + KERB + 0.4, oz - 26.4]) {
    lamps.add(cyl(0.08, 0.1, 4.6, 8).translate(lx, 2.3, lz), M("clPostL", "#1e2220")); lamps.add(new THREE.SphereGeometry(0.28, 10, 8).translate(lx, 4.8, lz), M("clLampG", "#f2ecd0")); } }
  // a red telephone box against the near wall: red frame, glazed sides in small panes, a domed roof
  { const red = M("clPhoneR", "#c41e1a"), gl = M("clPhoneG", "#2a3440"), [bx, bz] = LONDON.box, x = L + bx, z = oz + bz;
    b.add(B(x - 0.5, 0.15, z - 0.5, x + 0.5, 2.55, z + 0.5), red);
    for (let r = 0; r < 6; r++) for (let c = 0; c < 3; c++) { const y0 = 0.75 + r * 0.24, x0 = x - 0.36 + c * 0.25;
      b.add(B(x0, y0, z - 0.52, x0 + 0.2, y0 + 0.19, z - 0.5), gl); b.add(B(x + 0.5, y0, z - 0.36 + c * 0.25, x + 0.52, y0 + 0.19, z - 0.16 + c * 0.25), gl); b.add(B(x - 0.52, y0, z - 0.36 + c * 0.25, x - 0.5, y0 + 0.19, z - 0.16 + c * 0.25), gl); }
    b.add(B(x - 0.56, 2.55, z - 0.56, x + 0.56, 2.7, z + 0.56), red);
    b.add(cyl(0.55, 0.55, 0.3, 16).rotateZ(Math.PI / 2).scale(1, 0.6, 1).translate(x, 2.72, z), red); }
  // a red double-decker bus parked in the road (side to the street, nose toward +x): red body, two bands of dark windows, a
  // cream stripe between the decks, black wheels
  { const red = M("clBusR", "#c42a22"), win = M("clBusW", "#2c3642"), cr = M("clBusC", "#efe6cc"), tyre = M("clBusT", "#1c1c1c"), [bx, bz] = LONDON.bus, x = L + bx, z = oz + bz;
    b.add(B(x - 5.5, 0.45, z - 1.25, x + 5.5, 4.4, z + 1.25), red);
    b.add(B(x - 5.52, 2.25, z - 1.27, x + 5.52, 2.45, z + 1.27), cr);
    for (const [y0, y1] of [[1.35, 2.1], [2.75, 3.75]]) { b.add(B(x - 5.1, y0, z - 1.27, x + 4.6, y1, z + 1.27), win); b.add(B(x + 5.5, y0, z - 1.0, x + 5.52, y1, z + 1.0), win);
      for (let k = 0; k < 7; k++) b.add(B(x - 4.6 + k * 1.4, y0, z - 1.29, x - 4.45 + k * 1.4, y1, z + 1.29), red); }
    for (const wx of [-3.6, 3.4]) for (const sz of [-1, 1]) b.add(cyl(0.5, 0.5, 0.3, 16).rotateX(Math.PI / 2).translate(x + wx, 0.5, z + sz * 1.15), tyre); }
  // the clock tower closing the street's far end: a pale stone shaft, a clock face on each side under a dark belfry and a spire
  { const st = M("clTowerS", "#cdbb8a"), st2 = M("clTowerS2", "#b8a476"), dk = M("clTowerD", "#4a4a3e"), [tx, tz] = LONDON.tower, x = L + tx, z = oz + tz;
    const T = new THREE.Matrix4().makeTranslation(x, 0, z).multiply(new THREE.Matrix4().makeScale(0.82, 0.82, 0.82)).multiply(new THREE.Matrix4().makeTranslation(-x, 0, -z));
    const face = lam("clClock", () => ({ map: clockTex(), emissive: new THREE.Color("#404040"), emissiveMap: clockTex() }));
    b.add(B(x - 8, 0, z - 8, x + 8, 52, z + 8), st, T);
    for (let k = 0; k < 9; k++) for (const sx of [-1, 1]) b.add(B(x + sx * (8 - 0.1) - 0.4, 0, z - 8 + k * 2, x + sx * (8 + 0.3), 52, z - 7.4 + k * 2), st2, T);
    b.add(B(x - 9, 52, z - 9, x + 9, 68, z + 9), st, T);
    for (const [nx, nz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const cg = new THREE.CircleGeometry(6.2, 40); cg.rotateY(Math.atan2(nx, nz)); cg.translate(x + nx * 9.05, 60, z + nz * 9.05); b.add(cg, face, T); }
    b.add(B(x - 8.4, 68, z - 8.4, x + 8.4, 77, z + 8.4), dk, T);
    for (let k = 0; k < 5; k++) for (const sx of [-1, 1]) { b.add(B(x - 7 + k * 3.2, 69, z + sx * 8.42 - 0.02, x - 5.6 + k * 3.2, 76, z + sx * 8.42 + 0.02), st2, T); b.add(B(x + sx * 8.42 - 0.02, 69, z - 7 + k * 3.2, x + sx * 8.42 + 0.02, 76, z - 5.6 + k * 3.2), st2, T); }
    b.add(new THREE.ConeGeometry(11.5, 22, 4).rotateY(Math.PI / 4).translate(x, 88, z), dk, T);
    b.add(cyl(0.3, 0.5, 6, 8).translate(x, 102, z), st2, T);
    // low stone buildings either side of the tower, so the street's end is a square, not bare ground
    for (const sz of [-1, 1]) b.add(B(x - 30, 0, z + sz * 14, x + 14, 18, z + sz * 40), lam("clFacLt", () => ({ map: rep(facadeTex("lstone2", stones[2], "#2e3a48", "#ecebe4"), 50 / 9, 18 / 9) })));
    b.add(B(x - 60, 0, z - 60, x - 12, 24, z + 60), lam("clFacLb", () => ({ map: rep(facadeTex("lstone4", stones[4], "#2e3a48", "#ecebe4"), 120 / 9, 24 / 9) }))); }
}

// =====================================================================================================================
export function buildPipe(): THREE.Group {
  const G = new THREE.Group(), b = new Batch(), [ox, , oz] = SET.pipe, { w, depth, back } = CUT;
  // the cut face
  const face = new THREE.Mesh(new THREE.PlaneGeometry(2 * w, depth), new THREE.MeshLambertMaterial({ map: pipeTex(pipeR, w, depth), emissive: new THREE.Color("#2a2420") }));
  face.rotation.y = Math.PI; face.position.set(ox, -depth / 2, oz); face.rotation.y = Math.PI; G.add(face);
  // the ground on top: the field (bare soil) over the pipe, grass beyond; the block's two side faces in plain rock
  b.add(B(ox - w, -1.2, oz, ox + w, 0, oz + back), M("clPipeTop", "#7a8a52"));
  b.add(B(ox - pipeR(0), 0, oz, ox + pipeR(0), 0.04, oz + back * 0.7), M("clPipeSoil", "#8a6a4c"));
  for (const s of [-1, 1]) b.add(B(ox + s * w, -depth, oz, ox + s * (w + 0.6), 0, oz + back), M("clPipeSide", "#8e6a4a"));
  // the farmhouse and a barn on the field's far side, a fence, trees
  { const hx = ox + PHOUSE.x, hz = oz + PHOUSE.z; b.add(B(hx - 4, 0, hz, hx + 4, 3.2, hz + 6), M("crHouseW", "#d8ccb0"));
    const rf = new THREE.Shape([new THREE.Vector2(-4.6, 0), new THREE.Vector2(4.6, 0), new THREE.Vector2(0, 2.6)]), rg = new THREE.ExtrudeGeometry(rf, { depth: 6.6, bevelEnabled: false }); rg.translate(hx, 3.2, hz - 0.3); b.add(rg, M("clRoof", "#5a3a2e"));
    b.add(B(hx + 14, 0, hz + 4, hx + 22, 5, hz + 12), M("clBarn", "#9a3a2e")); }
  for (let i = 0; i < 22; i++) { const x = ox - w + 4 + rr(i) * (2 * w - 8), z = oz + back * 0.72 + rr(i * 3) * back * 0.25, g = bushGeo(2.4, i + 5, 6); g.translate(x, 3, z); b.add(g, M("clTree", "#4e7034")); }
  for (let k = 0; k < 30; k++) b.add(B(ox - w + k * (2 * w / 30), 0, oz + 0.3, ox - w + k * (2 * w / 30) + 0.12, 1.1, oz + 0.42), M("clFence", "#8a6a4a"));
  b.add(B(ox - w, 0.7, oz + 0.33, ox + w, 0.8, oz + 0.4), M("clFence", "#8a6a4a"));
  b.add(B(ox - 600, -depth - 1, oz + back, ox + 600, -1.2, oz + 900), M("clPipeFar", "#6a7a4a"));
  b.add(B(ox - 600, -1.2, oz + back, ox + 600, 0, oz + 900), M("clPipeTop", "#7a8a52"));
  b.build(G, true); noInk(G); G.add(sky([ox, 0, oz]));
  return G;
}

// =====================================================================================================================
export function buildHole(): THREE.Group {
  const G = new THREE.Group(), b = new Batch(), [ox, , oz] = SET.hole, { r, d, water, steps } = HOLE;
  const pts: THREE.Vector2[] = [new THREE.Vector2(0.01, water - 2)];
  for (let k = steps; k >= 0; k--) { const rad = r * (0.35 + 0.65 * k / steps), y = water + (-water) * (k / steps); pts.push(new THREE.Vector2(rad - 3.5, y - (d / steps) * 0.85), new THREE.Vector2(rad, y)); }
  pts[1] = new THREE.Vector2(r * 0.35 - 3.5, water - 2);
  const lathe = new THREE.LatheGeometry(pts.slice(1), 64);
  const wall = new THREE.Mesh(lathe, new THREE.MeshLambertMaterial({ color: "#94704c", side: THREE.DoubleSide })); wall.position.set(ox, 0, oz); wall.receiveShadow = true; G.add(wall);
  // the terraces' flat ledges in a paler tone, so the steps read from the rim (review: the pit read as one flat brown wall)
  for (let k = steps; k >= 1; k--) { const rad = r * (0.35 + 0.65 * k / steps), y = water + (-water) * (k / steps);
    const led = new THREE.Mesh(new THREE.RingGeometry(rad - 3.5, rad, 64, 1), new THREE.MeshLambertMaterial({ color: k % 2 ? "#c8aa7a" : "#bc9c6c", side: THREE.DoubleSide }));
    led.rotation.x = -Math.PI / 2; led.position.set(ox, y + 0.06, oz); G.add(led); }
  const wat = new THREE.Mesh(new THREE.CircleGeometry(r * 0.35, 48), new THREE.MeshLambertMaterial({ color: "#3e6a6a" })); wat.rotation.x = -Math.PI / 2; wat.position.set(ox, water + 0.5, oz); G.add(wat);
  const rg = new THREE.RingGeometry(r, 1200, 64, 1); const ground = new THREE.Mesh(rg, new THREE.MeshLambertMaterial({ color: "#b89a6c" })); ground.rotation.x = -Math.PI / 2; ground.position.set(ox, 0, oz); ground.receiveShadow = true; G.add(ground);
  // headframes and tin sheds on the rim (the near rim at -z)
  for (let i = 0; i < 9; i++) { const a = -Math.PI / 2 + (i - 4) * 0.33, x = ox + Math.cos(a) * (r + 8 + 6 * rr(i)), z = oz + Math.sin(a) * (r + 8 + 6 * rr(i)) * -1 + 0;
    if (i % 3 === 0) { for (const [dx, dz] of [[-1.5, -1.5], [1.5, -1.5], [-1.5, 1.5], [1.5, 1.5]]) b.add(B(x + dx - 0.15, 0, z + dz - 0.15, x + dx * 0.4 + 0.15, 12, z + dz * 0.4 + 0.15), M("clHeadf", "#5a4636")); b.add(cyl(1.2, 1.2, 0.3, 16).rotateX(Math.PI / 2).translate(x, 12.4, z), M("clWheel", "#3a3a3a")); }
    else b.add(B(x - 3, 0, z - 2, x + 3, 3 + rr(i) * 1.5, z + 2), M("clTin" + (i % 2), i % 2 ? "#9a9a96" : "#8a7a6a")); }
  b.build(G, true); noInk(G); G.add(sky([ox, 0, oz]));
  return G;
}

// =====================================================================================================================
export type HallKind = "ford" | "war";
export type HallSet = { group: THREE.Group; dress: Record<HallKind, THREE.Group>; lamps: THREE.PointLight[] };
export function buildFactory(): HallSet {
  const G = new THREE.Group(), b = new Batch(), [ox, , oz] = SET.factory, { hw, z0, z1, h } = HALL;
  const dress = { ford: new THREE.Group(), war: new THREE.Group() } as Record<HallKind, THREE.Group>; G.add(dress.ford, dress.war);
  b.add(B(ox - hw, -0.1, oz + z0, ox + hw, 0, oz + z1), M("clFloor", "#7a766c"));
  b.add(B(ox - hw - 0.3, 0, oz + z1, ox + hw + 0.3, h, oz + z1 + 0.3), M("clHallW", "#b8b0a0"));
  for (const s of [-1, 1]) { b.add(B(ox + s * hw, 0, oz + z0, ox + s * (hw + 0.3), h, oz + z1), M("clHallW", "#b8b0a0"));
    for (let z = z0 + 4; z < z1; z += 8) { const wm = new THREE.Mesh(new THREE.PlaneGeometry(5, 3), new THREE.MeshBasicMaterial({ color: "#e8eef2" })); wm.position.set(ox + s * (hw - 0.02), h - 2.4, oz + z); wm.rotation.y = -s * Math.PI / 2; G.add(wm); } }
  b.add(B(ox - hw - 0.3, h, oz + z0, ox + hw + 0.3, h + 0.3, oz + z1), M("clHallC", "#8a8478"));
  for (let z = z0; z < z1; z += 6) b.add(B(ox - hw, h - 0.8, oz + z - 0.15, ox + hw, h - 0.5, oz + z + 0.15), M("clTruss", "#4a4a4e"));
  for (let z = z0 + 3; z < z1; z += 12) for (const x of [-hw * 0.5, hw * 0.5]) { b.add(cyl(0.25, 0.9, 0.5, 12).translate(ox + x, h - 1.6, oz + z), M("clShade", "#3a4a3a")); b.add(cyl(0.02, 0.02, 1.2, 4).translate(ox + x, h - 0.9, oz + z), M("clTruss", "#4a4a4e")); }
  // the line along the middle (both dressings): a floor rail
  b.add(B(ox - 1.4, 0, oz + z0 + 2, ox + 1.4, 0.35, oz + z1 - 2), M("clLine", "#3a3e42"));
  b.build(G, true);
  // the wartime dressing: lathes in two rows either side of the line
  { const wb = new Batch(); for (let z = z0 + 4; z < z1 - 4; z += 5) for (const s of [-1, 1]) { const x = ox + s * 5.5, zz = oz + z;
      wb.add(B(x - 0.5, 0, zz - 1.4, x + 0.5, 0.9, zz + 1.4), M("clLathe", "#4a5a4e")); wb.add(B(x - 0.4, 0.9, zz - 1.4, x + 0.4, 1.5, zz - 0.7), M("clLathe2", "#3a4a3e"));
      wb.add(cyl(0.18, 0.18, 0.2, 14).rotateX(Math.PI / 2).translate(x, 1.2, zz - 0.6), M("clSteel", "#a8acb0")); wb.add(cyl(0.06, 0.06, 1.4, 8).rotateX(Math.PI / 2).translate(x, 1.2, zz + 0.1), M("clSteelB", "#d0d4d8"));
      wb.add(B(x - 0.3, 0.9, zz + 0.8, x + 0.3, 1.35, zz + 1.3), M("clLathe2", "#3a4a3e")); }
    wb.build(dress.war, true); }
  // Ford's line: car bodies on the rail (built in story as props), stacks of wheels and parts bins either side
  { const fb = new Batch(); for (let z = z0 + 5; z < z1 - 4; z += 7) for (const s of [-1, 1]) { const x = ox + s * 6.5, zz = oz + z;
      for (let k = 0; k < 4; k++) fb.add(cyl(0.4, 0.4, 0.14, 14).rotateX(Math.PI / 2).rotateY(Math.PI / 2).translate(x, 0.07 + k * 0.15, zz), M("clTyre", "#1e1e22"));
      fb.add(B(x + s * 1.2 - 0.6, 0, zz + 1.6, x + s * 1.2 + 0.6, 0.8, zz + 2.8), M("clBin", "#6a5a3a")); }
    fb.build(dress.ford, true); }
  const lamps: THREE.PointLight[] = []; for (const z of [0, 20, 40]) { const l = new THREE.PointLight("#fff2d8", 0, 40, 1.2); l.position.set(ox, h - 2, oz + z); G.add(l); lamps.push(l); }
  noInk(G);
  return { group: G, dress, lamps };
}
export type BallSet = { group: THREE.Group; lamps: THREE.PointLight[]; chand: THREE.Vector3[] };
export function buildBall(): BallSet {
  const G = new THREE.Group(), b = new Batch(), [ox, , oz] = SET.ball, { hw, z0, z1, h } = BALL;
  b.add(B(ox - hw, -0.1, oz + z0, ox + hw, 0, oz + z1), M("clBallF", "#8a5a3a"));
  const wall = M("clBallW", "#e8d8b0"), drape = M("clDrape", "#8a1e24"), gold = M("clGold", "#c8a040");
  b.add(B(ox - hw, 0, oz + z1, ox + hw, h, oz + z1 + 0.3), wall);
  for (const s of [-1, 1]) b.add(B(ox + s * hw, 0, oz + z0, ox + s * (hw + 0.3), h, oz + z1), wall);
  b.add(B(ox - hw, h, oz + z0, ox + hw, h + 0.3, oz + z1), M("clBallC", "#f2e8d0"));
  for (let k = 0; k < 7; k++) { const x = ox - hw + 2.5 + k * ((2 * hw - 5) / 6); b.add(B(x - 1.1, 0.5, oz + z1 - 0.5, x + 1.1, h - 0.4, oz + z1 - 0.1), drape); b.add(B(x - 1.3, h - 0.6, oz + z1 - 0.6, x + 1.3, h - 0.3, oz + z1 - 0.1), gold); }
  for (const s of [-1, 1]) for (let z = z0 + 3; z < z1; z += 6) b.add(B(ox + s * (hw - 0.4), 0, oz + z - 0.4, ox + s * hw, h, oz + z + 0.4), M("clPilaster", "#f4ead2"));
  b.add(B(ox - 6, 0, oz + z1 - 4, ox + 6, 0.9, oz + z1 - 0.6), M("clStage", "#5a3a2a"));
  const chand: THREE.Vector3[] = [];
  for (const [x, z] of [[-8, 0], [8, 0], [0, 8], [-8, 12], [8, 12]]) { const c = V(ox + x, h - 1.6, oz + z); chand.push(c); b.add(new THREE.SphereGeometry(0.7, 14, 8).translate(c.x, c.y, c.z), M("clCrystal", "#fff4d8", { emissive: new THREE.Color("#c8a868") })); b.add(cyl(0.03, 0.03, 1.3, 4).translate(c.x, h - 0.6, c.z), gold); }
  b.build(G, true);
  const lamps: THREE.PointLight[] = chand.slice(0, 3).map((c) => { const l = new THREE.PointLight("#ffe2b0", 0, 30, 1.2); l.position.copy(c); G.add(l); return l; });
  noInk(G);
  return { group: G, lamps, chand };
}

// =====================================================================================================================
// props: each kind built on demand; local frame: +x forward (vehicles), +y up, origin on the ground under the middle
export type PropKind = "car" | "carford" | "truck" | "rig" | "tplant" | "tractor" | "shed" | "bundle" | "headstone" | "stones" | "tent" | "stake" | "stand" | "wheap" | "crusher" | "fence" | "abox" | "cabinet" | "counter" | "ring" | "ringbox" | "tray" | "pan" | "cores" | "lumber" | "drum" | "crate" | "table" | "puddle" | "crack" | "plow" | "post" | "drill" | "flowers" | "loupe";
const wheel = (g: THREE.Group, x: number, z: number, r: number, w = 0.16, spokes = true) => { const t = mesh(g, cyl(r, r, w, 20).rotateX(Math.PI / 2).translate(x, r, z), M("clTyre", "#1e1e22"));
  if (spokes) mesh(g, cyl(r * 0.62, r * 0.62, w + 0.02, 12).rotateX(Math.PI / 2).translate(x, r, z), M("clRim", "#c8b890")); return t; };
const car = (col: string) => { const g = new THREE.Group(), body = lam("clCar" + col, () => ({ color: col })), blk = M("clCarBlk", "#18161a"), gl = M("clCarGl", "#2c3846"), ch = M("clChrome", "#b8bcc0");
  mesh(g, B(-2.0, 0.42, -0.72, 1.9, 0.62, 0.72), blk);
  mesh(g, B(-1.75, 0.62, -0.8, 0.35, 1.9, 0.8), body); mesh(g, B(-1.82, 1.88, -0.86, 0.42, 1.98, 0.86), blk);
  for (const s of [-1, 1]) { mesh(g, B(-1.45, 1.2, s * 0.805 - 0.01, -0.75, 1.75, s * 0.805 + 0.01), gl); mesh(g, B(-0.6, 1.2, s * 0.805 - 0.01, 0.2, 1.75, s * 0.805 + 0.01), gl); }
  mesh(g, B(0.34, 1.15, -0.7, 0.36, 1.8, 0.7), gl);
  mesh(g, B(0.35, 0.62, -0.5, 1.85, 1.2, 0.5), body); mesh(g, B(1.85, 0.6, -0.48, 1.95, 1.25, 0.48), M("clGrille", "#3a3a3a"));
  for (const s of [-1, 1]) { mesh(g, new THREE.SphereGeometry(0.13, 12, 8).translate(1.95, 1.2, s * 0.6), ch);
    for (const x of [1.25, -1.35]) mesh(g, new THREE.CylinderGeometry(0.46, 0.46, 0.3, 16, 1, false, 0, Math.PI).rotateX(Math.PI / 2).rotateZ(0).translate(x, 0.44, s * 0.72), blk);
    mesh(g, B(-1.0, 0.36, s * 0.75, 0.9, 0.42, s * 0.98), blk); wheel(g, 1.25, s * 0.74, 0.42); wheel(g, -1.35, s * 0.74, 0.42); }
  mesh(g, cyl(0.4, 0.4, 0.14, 16).rotateZ(Math.PI / 2).translate(-2.1, 1.0, 0), M("clTyre", "#1e1e22"));
  return g; };
const rig = () => { const g = new THREE.Group(), red = M("clRigRed", "#b8402e"), wh = M("clRigW", "#e8e4dc"), st = M("clRigSt", "#6a6e72");
  mesh(g, B(-4, 0.5, -1.2, 3, 1.3, 1.2), wh); mesh(g, B(3, 0.5, -1.2, 4.6, 2.9, 1.2), red); mesh(g, B(3.05, 1.9, -1.21, 4.4, 2.6, 1.21), M("clCarGl", "#2c3846"));
  for (const x of [-3, -0.5, 3.6]) for (const s of [-1, 1]) wheel(g, x, s * 1.05, 0.5, 0.3, false);
  for (const [dx, dz] of [[-0.6, -0.6], [0.6, -0.6], [-0.6, 0.6], [0.6, 0.6]]) mesh(g, B(-3.3 + dx - 0.08, 1.3, dz - 0.08, -3.3 + dx * 0.3 + 0.08, 13, dz * 0.3 + 0.08), red);
  for (let y = 2.5; y < 13; y += 1.6) mesh(g, B(-3.95, y, -0.62, -2.65, y + 0.08, 0.62), red);
  mesh(g, cyl(0.12, 0.12, 12, 8).translate(-3.3, 6.5, 0), st); mesh(g, B(-1.8, 1.3, -1.0, 0.8, 2.6, 1.0), M("clEngine", "#4a4e52"));
  return g; };
const tplant = () => { const g = new THREE.Group(), st = M("clPlantSt", "#8a9096"), bl = M("clPlantBl", "#3e5a7a"), y = M("clPlantY", "#d8b030");
  for (const [x, z] of [[-5, -3], [5, -3], [-5, 3], [5, 3]]) mesh(g, B(x - 0.2, 0, z - 0.2, x + 0.2, 8, z + 0.2), st);
  mesh(g, B(-5.5, 4, -3.5, 5.5, 4.3, 3.5), st); mesh(g, B(-5.5, 7.8, -3.5, 5.5, 8.1, 3.5), st); mesh(g, B(-5.4, 4.3, -3.6, 5.4, 4.5, -3.55), y);
  for (const x of [-3, 2]) mesh(g, cyl(1.4, 1.4, 3.4, 18).translate(x, 6, 0), bl);
  mesh(g, B(-1.2, 0, -1.2, 1.2, 3.8, 1.2), M("clPlantShed", "#b8b8b0"));
  const cv = mesh(g, B(0, -0.25, -0.5, 13, 0.25, 0.5), M("clConv", "#2a2a2e")); cv.rotation.z = 0.5; cv.position.set(5.5, 8.2, 0); cv.rotation.set(0, 0, Math.PI - 0.5);
  mesh(g, B(-1.5, 8.1, -1.5, 1.5, 10, 1.5), y);
  return g; };
const tractor = () => { const g = new THREE.Group(), c = M("clTractor", "#3e5a86"), blk = M("clCarBlk", "#18161a");
  mesh(g, B(-0.3, 0.7, -0.45, 2.0, 1.5, 0.45), c); mesh(g, B(-1.2, 0.8, -0.6, -0.2, 1.4, 0.6), c); mesh(g, B(-1.1, 1.4, -0.35, -0.5, 1.5, 0.35), blk);
  mesh(g, B(-1.3, 1.4, -0.6, -0.2, 2.6, -0.55), blk); mesh(g, B(-1.3, 1.4, 0.55, -0.2, 2.6, 0.6), blk); mesh(g, B(-1.35, 2.6, -0.7, -0.15, 2.7, 0.7), c);
  mesh(g, cyl(0.06, 0.06, 1.0, 8).translate(1.5, 2.0, 0.2), blk);
  for (const s of [-1, 1]) { wheel(g, -0.8, s * 0.85, 0.75, 0.4, false); wheel(g, 1.6, s * 0.6, 0.4, 0.22, false); }
  // the plough behind: a frame and four discs
  mesh(g, B(-3.6, 0.45, -0.9, -1.6, 0.6, 0.9), blk); for (let k = 0; k < 4; k++) mesh(g, cyl(0.32, 0.32, 0.04, 16).rotateX(Math.PI / 2).rotateY(0.4).translate(-3.3 + k * 0.5, 0.32, -0.6 + k * 0.4), M("clSteel", "#a8acb0"));
  return g; };
const shed = () => { const g = new THREE.Group(), pl = lam("clShedW", () => ({ color: "#9a7a5a" })), stn = M("clPier", "#8a8478");
  for (const x of [-2.4, 0, 2.4]) for (const z of [0.2, 3.2]) mesh(g, B(x - 0.25, 0, z - 0.25, x + 0.25, 0.75, z + 0.25), stn);
  mesh(g, B(-2.6, 0.75, 0, 2.6, 0.85, 3.4), pl); mesh(g, B(-2.6, 0.85, 0, 2.6, 3.2, 3.4), pl);
  mesh(g, B(-0.5, 0.85, -0.02, 0.5, 2.7, 0), M("clDoor", "#3a2a22")); mesh(g, B(1.2, 1.7, -0.02, 2.1, 2.5, 0), M("clCarGl", "#2c3846"));
  const rf = new THREE.Shape([new THREE.Vector2(-0.3, 0), new THREE.Vector2(4.0, 0), new THREE.Vector2(1.85, 1.3)]), rg = new THREE.ExtrudeGeometry(rf, { depth: 5.6, bevelEnabled: false }); rg.rotateY(Math.PI / 2); rg.translate(-2.8, 3.2, 3.55); mesh(g, rg, M("clRoof", "#5a3a2e"));
  // the dark crawl space under the floor
  mesh(g, B(-2.55, 0, 0.05, 2.55, 0.74, 3.35), M("clUnder", "#1e1812"), false);
  return g; };
const bundle = () => { const g = new THREE.Group(); mesh(g, B(-0.3, 0, -0.2, 0.3, 0.24, 0.2), M("clBundle", "#d8c8a0")); for (const x of [-0.12, 0.12]) mesh(g, B(x - 0.015, -0.005, -0.205, x + 0.015, 0.245, 0.205), M("clString", "#5a3a22")); return g; };
const headstone = () => { const g = new THREE.Group(), gr = M("clGranite", "#8e8c88");
  mesh(g, B(-0.5, 0, -0.12, 0.5, 0.9, 0.12), gr); mesh(g, cyl(0.5, 0.5, 0.24, 20, ).rotateX(Math.PI / 2).translate(0, 0.9, 0), gr); mesh(g, B(-0.6, 0, -0.22, 0.6, 0.12, 0.22), M("clGranite2", "#7a7874"));
  const f = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.05), new THREE.MeshLambertMaterial({ map: stoneTex() })); f.position.set(0, 0.75, -0.125); f.rotation.y = Math.PI; g.add(f);
  return g; };
const stones = () => { const g = new THREE.Group(); for (let i = 0; i < 9; i++) { const x = (i % 3) * 2.6 - 2.6, z = Math.floor(i / 3) * 2.8, hh = 0.5 + 0.4 * rr(i);
    mesh(g, B(x - 0.32, 0, z - 0.09, x + 0.32, hh, z + 0.09), M("clGranite" + (i % 2 ? "3" : "4"), i % 2 ? "#9a968e" : "#7e7c78")); } return g; };
const tent = () => { const g = new THREE.Group(), cv = M("clCanvas", "#e4dcc4"); mesh(g, B(-1.6, 0, -1.3, 1.6, 1.2, 1.3), cv);
  const s = new THREE.Shape([new THREE.Vector2(-1.75, 0), new THREE.Vector2(1.75, 0), new THREE.Vector2(0, 1.2)]), rg = new THREE.ExtrudeGeometry(s, { depth: 2.7, bevelEnabled: false }); rg.translate(0, 1.2, -1.35); mesh(g, rg, M("clCanvas2", "#d8ceb2"));
  mesh(g, B(-0.5, 0, -1.32, 0.5, 1.5, -1.3), M("clTentDoor", "#5a4a3a")); return g; };
const stake = () => { const g = new THREE.Group(); mesh(g, B(-0.03, 0, -0.03, 0.03, 0.9, 0.03), M("clStake", "#c8a878")); mesh(g, B(0.03, 0.72, -0.01, 0.2, 0.84, 0.01), M("clRag", "#e8e0d0")); return g; };
const stand = () => { const g = new THREE.Group(), w = M("clStandW", "#e8e0cc"), r = M("clStandR", "#b83a30");
  mesh(g, B(-1.3, 0, -1, 1.3, 2.4, 1), w); mesh(g, B(-0.9, 1.0, -1.02, 0.9, 1.9, -1.0), M("clCarGl", "#2c3846")); mesh(g, B(-1.4, 1.0, -1.4, 1.4, 1.08, -1.0), M("clShelf", "#8a6a4a"));
  for (let k = 0; k < 6; k++) mesh(g, B(-1.5 + k * 0.5, 2.4, -1.7, -1.0 + k * 0.5, 2.5, 1.1), k % 2 ? w : r); return g; };
const wheap = () => { const g = new THREE.Group(), geo = new THREE.SphereGeometry(1, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), n = 1 + 0.08 * Math.sin(x * 9 + z * 7) * Math.sin(z * 5); p.setXYZ(i, x * n, y * n, z * n); } geo.computeVertexNormals();
  const m = mesh(g, geo, M("clWaste", "#8a8478")); m.scale.set(9, 5.2, 7.5);
  const ch = mesh(g, B(0, -0.3, -0.6, 14, 0, 0.6), M("clChute", "#5a4a3a")); ch.position.set(-15, 9, 0); ch.rotation.z = -0.32; return g; };
const crusher = () => { const g = new THREE.Group(), st = M("clCrush", "#4a4e52"), rs = M("clRust", "#7a4a2e");
  for (const [x, z] of [[-1.2, -1.2], [1.2, -1.2], [-1.2, 1.2], [1.2, 1.2]]) mesh(g, B(x - 0.15, 0, z - 0.15, x + 0.15, 2.6, z + 0.15), st);
  mesh(g, B(-1.4, 2.6, -1.4, 1.4, 3.6, 1.4), rs); const hp = mesh(g, cyl(1.8, 0.9, 1.4, 4).rotateY(Math.PI / 4).translate(0, 4.3, 0), st); void hp;
  mesh(g, cyl(0.7, 0.7, 0.2, 18).rotateX(Math.PI / 2).translate(0, 3.1, 1.55), M("clWheel", "#3a3a3a"));
  const cv = mesh(g, B(0, -0.15, -0.45, 9, 0.15, 0.45), M("clConv", "#2a2a2e")); cv.position.set(1.4, 3.0, 0); cv.rotation.z = 0.25; return g; };
const fence = () => { const g = new THREE.Group(), w = M("clFence", "#8a6a4a"); for (let k = 0; k <= 4; k++) mesh(g, B(k * 2.5 - 5 - 0.07, 0, -0.07, k * 2.5 - 5 + 0.07, 1.3, 0.07), w);
  for (const y of [0.45, 0.85, 1.2]) mesh(g, B(-5, y - 0.05, -0.04, 5, y + 0.05, 0.04), w); return g; };
const abox = () => { const g = new THREE.Group(); mesh(g, B(-0.22, 0, -0.16, 0.22, 0.28, 0.16), M("clBox", "#c8a878")); mesh(g, B(-0.23, 0.26, -0.17, 0.23, 0.31, 0.17), M("clBoxL", "#b8986a")); mesh(g, B(-0.08, 0.1, -0.162, 0.08, 0.18, -0.16), M("clLabel", "#f2ead6")); return g; };
const cabinet = () => { const g = new THREE.Group(), c = M("clCab", "#6a7058"); mesh(g, B(-0.25, 0, -0.32, 0.25, 1.35, 0.32), c);
  for (let k = 0; k < 4; k++) { mesh(g, B(-0.22, 0.08 + k * 0.32, -0.33, 0.22, 0.36 + k * 0.32, -0.32), M("clCab2", "#7a8068")); mesh(g, B(-0.06, 0.2 + k * 0.32, -0.35, 0.06, 0.23 + k * 0.32, -0.33), M("clChrome", "#b8bcc0")); } return g; };
const counter = () => { const g = new THREE.Group(); mesh(g, B(-1.6, 0, -0.3, 1.6, 0.85, 0.3), M("crRmDark2", "#4a3224")); mesh(g, B(-1.6, 0.85, -0.3, 1.6, 0.88, 0.3), M("clVelvet", "#2a3a5a"));
  const gl = new THREE.Mesh(B(-1.6, 0.88, -0.3, 1.6, 1.12, 0.3), new THREE.MeshLambertMaterial({ color: "#cfe0e8", transparent: true, opacity: 0.25 })); g.add(gl);
  mesh(g, B(-1.62, 1.12, -0.32, 1.62, 1.14, 0.32), M("clGold", "#c8a040")); return g; };
const ring = () => { const g = new THREE.Group(); mesh(g, new THREE.TorusGeometry(0.009, 0.0022, 8, 24).rotateX(Math.PI / 2), M("clGold", "#c8a040"));
  mesh(g, new THREE.OctahedronGeometry(0.006, 0).translate(0, 0.013, 0), lam("clYellowGem", () => ({ color: "#ffd640", emissive: new THREE.Color("#a08018"), flatShading: true }))); return g; };
const ringbox = () => { const g = new THREE.Group(); mesh(g, B(-0.04, 0, -0.04, 0.04, 0.035, 0.04), M("clRingBox", "#3a1a3a")); mesh(g, B(-0.035, 0.035, -0.035, 0.035, 0.04, 0.035), M("clVelvetW", "#e8e0e8"));
  const lid = mesh(g, B(-0.04, 0, -0.008, 0.04, 0.03, 0), M("clRingBox", "#3a1a3a")); lid.position.set(0, 0.04, 0.04); lid.rotation.x = -1.9; return g; };
const tray = () => { const g = new THREE.Group(); mesh(g, B(-0.3, 0, -0.2, 0.3, 0.02, 0.2), M("clTray", "#2a2a34")); for (const [x0, z0, x1, z1] of [[-0.3, -0.2, 0.3, -0.18], [-0.3, 0.18, 0.3, 0.2], [-0.3, -0.2, -0.28, 0.2], [0.28, -0.2, 0.3, 0.2]]) mesh(g, B(x0, 0, z0, x1, 0.05, z1), M("clTrayR", "#6a4a30")); return g; };
const pan = () => { const g = new THREE.Group(); mesh(g, new THREE.CylinderGeometry(0.22, 0.12, 0.06, 24, 1, true).translate(0, 0.03, 0), lam("clPan", () => ({ color: "#5a5a60", side: THREE.DoubleSide }))); mesh(g, cyl(0.12, 0.12, 0.005, 24), M("clPanB", "#4a4a50")); return g; };
const cores = () => { const g = new THREE.Group(); mesh(g, B(-0.75, 0, -0.35, 0.75, 0.1, 0.35), M("clCoreBox", "#b8986a"));
  for (let k = 0; k < 4; k++) mesh(g, cyl(0.05, 0.05, 1.4, 10).rotateZ(Math.PI / 2).translate(0, 0.12, -0.25 + k * 0.17), M("clCore" + (k % 2), k % 2 ? "#4e5a52" : "#5e6a5e")); return g; };
const lumber = () => { const g = new THREE.Group(); for (let k = 0; k < 5; k++) mesh(g, B(-1.7, k * 0.12, -0.55 + (k % 2) * 0.05, 1.7, k * 0.12 + 0.1, 0.55), M("clLumber", "#c8a070")); return g; };
const drum = () => { const g = new THREE.Group(); mesh(g, cyl(0.3, 0.3, 0.9, 16).translate(0, 0.45, 0), M("clDrum", "#4a5a6a")); return g; };
const crate = () => { const g = new THREE.Group(); mesh(g, B(-0.4, 0, -0.4, 0.4, 0.7, 0.4), M("clCrate", "#a07a4a")); return g; };
const table = () => { const g = new THREE.Group(), w = M("crRmOak2", "#6a4630"); mesh(g, B(-1.4, 0.74, -0.5, 1.4, 0.8, 0.5), w); for (const [x, z] of [[-1.3, -0.4], [1.3, -0.4], [-1.3, 0.4], [1.3, 0.4]]) mesh(g, B(x - 0.04, 0, z - 0.04, x + 0.04, 0.74, z + 0.04), w); return g; };
const puddle = () => { const g = new THREE.Group(), m = new THREE.Mesh(new THREE.CircleGeometry(1, 28), new THREE.MeshLambertMaterial({ color: "#8e9aa6", polygonOffset: true, polygonOffsetFactor: -4 })); m.rotation.x = -Math.PI / 2; m.position.y = 0.012; m.scale.set(1, 0.6, 1); g.add(m); return g; };
const crack = () => { const g = new THREE.Group(), m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.MeshLambertMaterial({ map: crackTex(), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 })); m.rotation.x = -Math.PI / 2; m.position.y = 0.015; g.add(m); return g; };
const plow = () => { const g = new THREE.Group(), w = M("clPlowW", "#8a6a4a"); mesh(g, B(-1.4, 0.5, -0.04, 0.4, 0.58, 0.04), w); for (const s of [-1, 1]) mesh(g, B(-1.6, 0.55, s * 0.25 - 0.03, -0.9, 0.9 + 0.1, s * 0.25 + 0.03), w);
  mesh(g, B(0.2, 0, -0.03, 0.5, 0.5, 0.03), M("clSteel", "#a8acb0")); return g; };
const post = () => { const g = new THREE.Group(); mesh(g, B(-0.06, 0, -0.06, 0.06, 2.6, 0.06), M("clFence", "#8a6a4a")); return g; };
const drill = () => { const g = new THREE.Group(); mesh(g, cyl(0.012, 0.012, 1, 8).translate(0, -0.5, -0.02), M("clDrillH", "#1e1a18"), false); return g; };
const flowers = () => { const g = new THREE.Group(); for (let k = 0; k < 5; k++) { const b = bushGeo(0.09, k + 3, 4); b.translate(-0.2 + k * 0.1, 0.12 + 0.04 * (k % 2), 0); mesh(g, b, M("clFlower" + (k % 3), ["#e8d040", "#e86a8a", "#f2f0e8"][k % 3])); } mesh(g, B(-0.25, 0, -0.04, 0.25, 0.1, 0.04), M("clStem", "#4a7a3a")); return g; };
const loupe = () => { const g = new THREE.Group(); mesh(g, cyl(0.018, 0.018, 0.02, 16).rotateX(Math.PI / 2), M("clCarBlk", "#18161a")); return g; };
export const PROP: Record<PropKind, () => THREE.Group> = {
  car: () => car("#2a4a3a"), carford: () => car("#1a1a1e"), truck: () => { const t = new Truck(); for (const s of [-1, 1]) { const m = signMesh("BUREAU OF MINES", "", 2.6, "#efe8d4", "#24301e"); m.position.set(-1.3, 1.36, s * 1.07); m.rotation.y = s > 0 ? 0 : Math.PI; t.g.add(m); } return t.g; },
  rig, tplant, tractor, shed, bundle, headstone, stones, tent, stake, stand, wheap, crusher, fence, abox, cabinet, counter, ring, ringbox, tray, pan, cores, lumber, drum, crate, table, puddle, crack, plow, post, drill, flowers, loupe,
};
void brick;
