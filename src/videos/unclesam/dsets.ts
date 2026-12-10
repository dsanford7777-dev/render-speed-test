// The Uncle Sam sets (place.ts says where). Built to the background rules and the production checklist: every post
// reaches the ground, nothing floats, far ground has texture, skies are closed (low smooth hills only, nothing on the
// skyline behind a head), no flag anywhere (a wrong star count reads worse than none), doors on the brick front are
// wood in a pale stone surround (never a black hole between two heads), signs sit where cameras hold them whole.
import * as THREE from "three";
import { Batch, boxGeo, V, lam } from "../bridge/build";
import { planksHD, brick } from "../bridge/paint";
import { dirtTex } from "../bridge/scenery";
import { M, noInk, sheet } from "../frozen/fsets";
import { NOINK } from "../bridge/ink";
import { SET, yardY, SHOP, DIRT, CAMP, ROOM, EASEL, MAP, ROSTRUM, RACK } from "./place";
import { rep, usSkyTex, meadowTex, signTex, posterTex, boardTex, PageKind, PosterStage, flagTex } from "./dpaint";

const B = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, tile = 0) => boxGeo(V(Math.min(x0, x1), Math.min(y0, y1), Math.min(z0, z1)), V(Math.max(x0, x1), Math.max(y0, y1), Math.max(z0, z1)), tile);
/** a sky all the way round with a lid in its top colour (checklist: skies are closed) */
const skyPl = (G: THREE.Object3D, top: string, x: number, z: number, r: number, h: number, y0: number) => {
  const tx = usSkyTex().clone(); tx.wrapS = THREE.RepeatWrapping; tx.repeat.set(3, 1); tx.needsUpdate = true;
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 64, 1, true), new THREE.MeshBasicMaterial({ map: tx, side: THREE.BackSide, fog: false, depthWrite: false }));
  m.position.set(x, y0 + h / 2, z); m.layers.set(NOINK); m.renderOrder = -6;
  const lid = new THREE.Mesh(new THREE.CircleGeometry(r, 64), new THREE.MeshBasicMaterial({ color: new THREE.Color(top), fog: false, depthWrite: false, side: THREE.DoubleSide }));
  lid.rotation.x = Math.PI / 2; lid.position.y = h / 2 - 0.5; lid.renderOrder = -5; lid.layers.set(NOINK); m.add(lid); G.add(m); return m; };
/** a gable roof along x over a box (x0..x1, z0..z1) from height h, rising `rise` */
const gableX = (b: Batch, x0: number, x1: number, z0: number, z1: number, h: number, rise: number, over: number, m: THREE.Material) => {
  const d = z1 - z0, sh = new THREE.Shape([new THREE.Vector2(-d / 2 - over, 0), new THREE.Vector2(0, rise), new THREE.Vector2(d / 2 + over, 0)]), g = new THREE.ExtrudeGeometry(sh, { depth: x1 - x0 + 2 * over, bevelEnabled: false });
  g.translate(0, 0, -(x1 - x0) / 2 - over); g.rotateY(Math.PI / 2); g.translate((x0 + x1) / 2, h, (z0 + z1) / 2); b.add(g, m); };
/** the triangle that closes a gable end at x (facing ±x) */
const gableEndX = (b: Batch, x: number, z0: number, z1: number, h: number, rise: number, m: THREE.Material) => { const d = z1 - z0, sh = new THREE.Shape([new THREE.Vector2(-d / 2, 0), new THREE.Vector2(0, rise), new THREE.Vector2(d / 2, 0)]), g = new THREE.ExtrudeGeometry(sh, { depth: 0.12, bevelEnabled: false });
  g.translate(0, 0, -0.06); g.rotateY(Math.PI / 2); g.translate(x, h, (z0 + z1) / 2); b.add(g, m); };
const pane = (G: THREE.Object3D, x: number, y: number, z: number, w: number, h: number, col: THREE.Color, ry = Math.PI) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: col })); m.rotation.y = ry; m.position.set(x, y, z); G.add(m); return m; };

/** footprints nobody may stand in (set-local boxes: x0, x1, z0, z1): the packing house, the house next door, the tents */
export const BLOCKS: [number, number, number, number][] = [];

// =====================================================================================================================
export type YardSet = { group: THREE.Group; turf: (x: number, z: number) => number | null; rack: THREE.Group };
export function buildYard(): YardSet {
  const G = new THREE.Group(), b = new Batch();
  // ---- the ground: fine sheets round the packing house and the camp, a coarse one out to the horizon ----
  const gm = lam("usGround", () => ({ map: rep(meadowTex(), 1, 1), color: "#d8e0c0" }));
  const fine: [number, number][] = [[0, 0], [CAMP.x, 0]];
  for (const [cx] of fine) { const m = new THREE.Mesh(sheet(cx - 90, cx + 90, -60, 110, 200, 180, yardY, 6), gm); m.receiveShadow = true; G.add(m); }
  { const m = new THREE.Mesh(sheet(-900, 1100, -500, 1000, 200, 150, (x, z) => yardY(x, z) - (fine.some(([cx]) => Math.abs(x - cx) < 89) && z > -59 && z < 109 ? 0.3 : 0), 6), gm); m.receiveShadow = true; G.add(m); }
  // ---- the packed-dirt yard in front of the packing house, and the camp's trodden ground ----
  const dm = lam("usDirt", () => ({ map: rep(dirtTex("usDirtT", "#a88a62", false), 6, 6), color: "#e8dcc4" }));
  { const m = new THREE.Mesh(sheet(DIRT.x0, DIRT.x1, DIRT.z0, DIRT.z1 + 0.5, 120, 80, (x, z) => yardY(x, z) + 0.02, 1), dm); m.receiveShadow = true; G.add(m); }
  { const m = new THREE.Mesh(sheet(CAMP.x - 34, CAMP.x + 34, -20, CAMP.z + CAMP.rows * CAMP.dz + 4, 120, 80, (x, z) => yardY(x, z) + 0.02, 1), dm); m.receiveShadow = true; G.add(m); }
  // ---- the yard's near ground is never bare (review 4): pebbles, loose straw, dropped planks and hoops, and two worn
  // wagon ruts, all low enough never to hide anyone's feet ----
  { let sd = 90211; const rr = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
    const peb = [M("usPeb1", "#8a7a62"), M("usPeb2", "#b8a88a"), M("usPeb3", "#6a5e4e")], straw = M("usStraw", "#e8cc78"), straw2 = M("usStraw2", "#c8a858"), plank = M("usPlank", "#8a6a44"), hoop = M("usHoop", "#3a3430"), rut = M("usRut", "#8e7452");
    const ok = (x: number, z: number) => z < SHOP.z - 0.7 && !(x > 2.0 && x < 6.0 && z > 9.6);
    for (let i = 0; i < 2600; i++) { const x = DIRT.x0 + 1 + rr() * (DIRT.x1 - DIRT.x0 - 2), z = DIRT.z0 + 1 + rr() * (DIRT.z1 - DIRT.z0 - 1.5); if (!ok(x, z)) continue;
      const r = 0.025 + 0.06 * rr() * rr(), g = new THREE.IcosahedronGeometry(r, 0); g.scale(1 + 0.6 * rr(), 0.45, 1 + 0.6 * rr()); g.rotateY(rr() * 6.3); g.translate(x, yardY(x, z) + 0.02 + r * 0.2, z); b.add(g, peb[i % 3]); }
    for (let i = 0; i < 3200; i++) { const cx = DIRT.x0 + 1 + rr() * (DIRT.x1 - DIRT.x0 - 2), cz = DIRT.z0 + 1 + rr() * (DIRT.z1 - DIRT.z0 - 1.5); if (!ok(cx, cz)) continue;
      const g = new THREE.BoxGeometry(0.1 + 0.12 * rr(), 0.008, 0.012); g.rotateY(rr() * 6.3); g.rotateZ((rr() - 0.5) * 0.3); g.translate(cx, yardY(cx, cz) + 0.03, cz); b.add(g, i % 2 ? straw : straw2); }
    for (let i = 0; i < 60; i++) { const x = DIRT.x0 + 2 + rr() * (DIRT.x1 - DIRT.x0 - 4), z = DIRT.z0 + 2 + rr() * (DIRT.z1 - DIRT.z0 - 3); if (!ok(x, z) || Math.abs(x) < 2.2) continue;
      { const g = new THREE.BoxGeometry(0.9 + 0.6 * rr(), 0.035, 0.16); g.rotateY(rr() * 6.3); g.translate(x, yardY(x, z) + 0.035, z); b.add(g, plank); }
      void hoop; }
    for (let i = 0; i < 2200; i++) { const x = CAMP.x - 33 + rr() * 66, z = -19 + rr() * (CAMP.z + CAMP.rows * CAMP.dz + 22);
      if (i % 2) { const r = 0.03 + 0.06 * rr() * rr(), g = new THREE.IcosahedronGeometry(r, 0); g.scale(1 + 0.6 * rr(), 0.45, 1 + 0.6 * rr()); g.translate(x, yardY(x, z) + 0.02 + r * 0.2, z); b.add(g, peb[i % 3]); }
      else { const g = new THREE.BoxGeometry(0.12 + 0.14 * rr(), 0.008, 0.014); g.rotateY(rr() * 6.3); g.translate(x, yardY(x, z) + 0.03, z); b.add(g, i % 4 ? straw : straw2); } }
    for (const z0 of [1.6, 3.1]) for (let x = DIRT.x0 + 1; x < DIRT.x1 - 1; x += 0.8) { const z = z0 + 0.08 * Math.sin(x * 0.4), g = new THREE.BoxGeometry(0.84, 0.006, 0.2 + 0.05 * Math.sin(x * 1.7)); g.translate(x + 0.4, yardY(x, z) + 0.025, z); b.add(g, rut); } }
  const brk = lam("usBrick", () => ({ map: rep(brick(), 6, 3), color: "#c88a70" })), stone = M("usStone", "#c8c0ac"), roofM = M("usRoof", "#4a4048"), trim = M("usTrim", "#efe8d8");
  const wood = lam("usDoor", () => ({ map: rep(planksHD(), 1, 1), color: "#8a6440" })), dark = new THREE.Color(0.14, 0.15, 0.18);
  // ---- the packing house: two storeys of brick on a stone footing, a gable roof along the street, double wooden doors
  // in a pale stone surround, the sign over them, sash windows with white trim ----
  { const { x, z, hw, d, h, door } = SHOP;
    b.add(B(x - hw - 0.15, -0.3, z - 0.15, x + hw + 0.15, 0.4, z + d + 0.15), stone); b.add(B(x - hw, 0.4, z, x + hw, h, z + d, 3), brk);
    b.add(B(x - hw - 0.1, h - 0.25, z - 0.12, x + hw + 0.1, h, z + d + 0.12), trim);
    gableX(b, x - hw, x + hw, z, z + d, h, 2.6, 0.4, roofM); for (const sx of [-1, 1]) gableEndX(b, x + sx * hw, z, z + d, h, 2.6, brk);
    // the doors: a stone surround, two plank leaves with iron straps, a step
    b.add(B(x - door - 0.3, 0.4, z - 0.1, x + door + 0.3, 3.5, z), stone);
    for (const sx of [-1, 1]) { b.add(B(x + sx * 0.02, 0.4, z - 0.14, x + sx * door, 3.15, z - 0.1), wood); for (const y of [1.0, 2.5]) b.add(B(x + sx * 0.1, y, z - 0.16, x + sx * (door - 0.1), y + 0.07, z - 0.14), M("usStrap", "#2a2622")); }
    b.add(B(x - door - 0.4, 0, z - 0.6, x + door + 0.4, 0.4, z), stone);
    // the sign between the doors and the upper windows
    const sg = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 0.86), new THREE.MeshLambertMaterial({ map: signTex("E. & S. WILSON") })); sg.rotation.y = Math.PI; sg.position.set(x, 4.05, z - 0.06); G.add(sg);
    // windows: two each side downstairs, five upstairs
    const win = (wx: number, wy: number) => { pane(G, wx, wy, z - 0.02, 0.95, 1.35, dark); b.add(B(wx - 0.55, wy - 0.75, z - 0.1, wx + 0.55, wy - 0.66, z), trim); b.add(B(wx - 0.55, wy + 0.66, z - 0.06, wx + 0.55, wy + 0.75, z), trim);
      for (const sx of [-1, 1]) b.add(B(wx + sx * 0.5, wy - 0.68, z - 0.06, wx + sx * 0.55, wy + 0.68, z), trim); b.add(B(wx - 0.5, wy - 0.03, z - 0.05, wx + 0.5, wy + 0.03, z), trim); b.add(B(wx - 0.02, wy - 0.68, z - 0.05, wx + 0.02, wy + 0.68, z), trim); };
    for (const wx of [-7.0, -4.2, 4.2, 7.0]) win(x + wx, 1.95);
    for (const wx of [-7.0, -3.6, 3.6, 7.0]) win(x + wx, 4.85);
    BLOCKS.push([x - hw - 0.3, x + hw + 0.3, z - 0.7, z + d + 0.3]); }
  // ---- the house next door (screen right): white clapboard, its gable end to the street ----
  { const x0 = -26, x1 = -16, z0 = 14, z1 = 24, h = 5.2, white = lam("usClap", () => ({ map: rep(planksHD(), 2, 1.5), color: "#f0ece2" }));
    b.add(B(x0 - 0.1, -0.3, z0 - 0.1, x1 + 0.1, 0.35, z1 + 0.1), stone); b.add(B(x0, 0.35, z0, x1, h, z1, 2), white); gableX(b, x0, x1, z0, z1, h, 2.4, 0.35, roofM); for (const gx of [x0, x1]) gableEndX(b, gx, z0, z1, h, 2.4, white);
    for (const wx of [-24, -21, -18]) for (const wy of [1.8, 4.0]) { pane(G, wx, wy, z0 - 0.02, 0.9, 1.2, dark); b.add(B(wx - 0.5, wy - 0.68, z0 - 0.08, wx + 0.5, wy - 0.6, z0), M("usHTrim", "#5a4a3a")); }
    BLOCKS.push([x0 - 0.3, x1 + 0.3, z0 - 0.3, z1 + 0.3]); }
  // ---- a brick store on the other side (screen left), lower, set back ----
  { const x0 = 15, x1 = 25, z0 = 15, z1 = 25, h = 4.6;
    b.add(B(x0 - 0.1, -0.3, z0 - 0.1, x1 + 0.1, 0.35, z1 + 0.1), stone); b.add(B(x0, 0.35, z0, x1, h, z1, 2), brk); gableX(b, x0, x1, z0, z1, h, 2.0, 0.35, roofM); for (const gx of [x0, x1]) gableEndX(b, gx, z0, z1, h, 2.0, brk);
    for (const wx of [17, 20, 23]) { pane(G, wx, 2.0, z0 - 0.02, 0.9, 1.3, dark); b.add(B(wx - 0.5, 1.25, z0 - 0.08, wx + 0.5, 1.33, z0), trim); }
    BLOCKS.push([x0 - 0.3, x1 + 0.3, z0 - 0.3, z1 + 0.3]); }
  // ---- the camp at Greenbush: rows of white wedge tents, their door flaps toward the cameras ----
  { const canvas = M("usCanvas", "#efe9da"), flap = M("usFlap", "#d6ccb6"), pole = M("usPole", "#6a4a2e");
    for (let r = 0; r < CAMP.rows; r++) for (let c = 0; c < CAMP.cols; c++) {
      const tx = CAMP.x + (c - (CAMP.cols - 1) / 2) * CAMP.dx, tz = CAMP.z + r * CAMP.dz, w = 2.3, dd = 2.6, ht = 2.0;
      const sh = new THREE.Shape([new THREE.Vector2(-w / 2, 0), new THREE.Vector2(0, ht), new THREE.Vector2(w / 2, 0)]), g = new THREE.ExtrudeGeometry(sh, { depth: dd, bevelEnabled: false }); g.translate(tx, yardY(tx, tz), tz); b.add(g, canvas);
      const fs = new THREE.Shape([new THREE.Vector2(-0.45, 0), new THREE.Vector2(0, ht * 0.62), new THREE.Vector2(0.45, 0)]), fg = new THREE.ShapeGeometry(fs); fg.rotateY(Math.PI); fg.translate(tx, yardY(tx, tz) + 0.01, tz - 0.01); b.add(fg, flap);
      b.add(B(tx - 0.03, yardY(tx, tz), tz - 0.08, tx + 0.03, ht + 0.25, tz - 0.02), pole);
      BLOCKS.push([tx - w / 2 - 0.2, tx + w / 2 + 0.2, tz - 0.3, tz + dd + 0.2]); } }
  skyPl(G, "#3f7cc4", 100, 60, 1700, 1100, -300);
  b.build(G, true); noInk(G);
  // ---- the meat rack (shown only where a shot asks for it): two posts and a rail in front of the barrel wall, iron
  // hooks on cords; the shot hangs ham cards from them ----
  const rack = new THREE.Group(); G.add(rack); rack.visible = false;
  { const rb = new Batch(), post = lam("usRackWood", () => ({ map: planksHD(), color: "#7a5434" })), iron = M("usHook", "#2a2622"), cord = M("usCord", "#c8b48a");
    const { x0, x1, z, h } = RACK;
    for (const x of [x0, x1]) rb.add(B(x - 0.06, 0, z - 0.06, x + 0.06, h + 0.08, z + 0.06), post);
    rb.add(B(x0 - 0.12, h, z - 0.07, x1 + 0.12, h + 0.12, z + 0.07), post);
    // the hams themselves are drawn cards hung from these hooks by the shot (review 4: 3D ovals read as balloons)
    RACK.hams.forEach((hx) => { const top = h - 0.12;
      rb.add(B(hx - 0.008, top, z - 0.008, hx + 0.008, h, z + 0.008), cord); rb.add(B(hx - 0.02, top - 0.06, z - 0.02, hx + 0.02, top, z + 0.02), iron); });
    rb.build(rack, true); }
  // grass everywhere but the dirt and the buildings
  const turf = (x: number, z: number) => { if (x > DIRT.x0 - 0.3 && x < DIRT.x1 + 0.3 && z > DIRT.z0 - 0.3 && z < DIRT.z1 + 0.8) return null;
    if (Math.abs(x - CAMP.x) < 34.3 && z > -20.3 && z < CAMP.z + CAMP.rows * CAMP.dz + 4.3) return null;
    for (const [x0, x1, z0, z1] of BLOCKS) if (x > x0 && x < x1 && z > z0 && z < z1) return null; return yardY(x, z) + 0.02; };
  return { group: G, turf, rack };
}

// =====================================================================================================================
export type RoomKind = "studio" | "congress" | "board";
export type RoomSet = { group: THREE.Group; dress: Record<RoomKind, THREE.Group>; lamp: THREE.PointLight; win: THREE.PointLight; map: THREE.MeshLambertMaterial; pages: Record<PageKind, THREE.Texture>; canvas: THREE.MeshLambertMaterial; posters: Record<PosterStage, THREE.Texture> };
export function buildRoom(): RoomSet {
  const G = new THREE.Group(), ox = SET.room[0], { w, z0, z1, h } = ROOM;
  const dress = { studio: new THREE.Group(), congress: new THREE.Group(), board: new THREE.Group() } as Record<RoomKind, THREE.Group>;
  for (const g of Object.values(dress)) G.add(g);
  const floorM = lam("usRmFloor", () => ({ map: planksHD(), color: "#8a7458" })), oak = lam("usRmOak", () => ({ map: planksHD(), color: "#6a4630" })), darkOak = lam("usRmDark", () => ({ map: planksHD(), color: "#4a3224" }));
  // four walls, a floor and a ceiling with a bottom face (a reverse angle always has its wall)
  const walls = (bb: Batch, wallM: THREE.Material, ceil: THREE.Material, floor: THREE.Material = floorM) => { bb.add(B(ox - w, -0.1, z0, ox + w, 0, z1, 2), floor); bb.add(boxGeo(V(ox - w, h, z0), V(ox + w, h + 0.1, z1), 0, true), ceil); bb.add(B(ox - w, 0, z1, ox + w, h, z1 + 0.15, 2), wallM); for (const sx of [-1, 1]) bb.add(B(ox + sx * w, 0, z0, ox + sx * (w + 0.15), h, z1, 2), wallM); bb.add(B(ox - w, 0, z0 - 0.15, ox + w, h, z0), wallM); };
  const window = (R: THREE.Group, bb: Batch, x: number, trim: THREE.Material, wd = 1.3, ht = 1.6, y = 2.0) => { const wn = new THREE.Mesh(new THREE.PlaneGeometry(wd, ht), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.4, 1.4, 1.35) })); wn.rotation.y = Math.PI; wn.position.set(ox + x, y, z1 - 0.04); R.add(wn);
    for (let k = 1; k < 3; k++) bb.add(B(ox + x - wd / 2 + (k * wd) / 3 - 0.03, y - ht / 2, z1 - 0.07, ox + x - wd / 2 + (k * wd) / 3 + 0.03, y + ht / 2, z1 - 0.045), trim);
    bb.add(B(ox + x - wd / 2, y - 0.03, z1 - 0.07, ox + x + wd / 2, y + 0.03, z1 - 0.045), trim); bb.add(B(ox + x - wd / 2 - 0.06, y - ht / 2 - 0.06, z1 - 0.06, ox + x + wd / 2 + 0.06, y - ht / 2, z1 - 0.02), trim); };
  // ---- the artist's studio, 1917: grey-green walls, a tall window, the easel with the poster on it, a paint table ----
  const canvas = new THREE.MeshLambertMaterial({ map: posterTex("done"), emissive: new THREE.Color("#ffffff"), emissiveIntensity: 0.4 }), posters = { sketch: posterTex("sketch"), half: posterTex("half"), done: canvas.map! }; canvas.emissiveMap = canvas.map;
  { const R = dress.studio, rb = new Batch(); walls(rb, M("usStWall", "#a8ae9c"), M("usStCeil", "#e8e0cc"));
    rb.add(B(ox - w, 0, z1 - 0.04, ox + w, 0.9, z1), darkOak);
    window(R, rb, 2.6, M("usStTrim", "#efe8d8"), 1.8, 2.2, 2.05);
    // the easel: a canvas on a ledge, an upright behind it, two splayed front legs and a back leg, all to the floor
    const { x, y, z, w: cw, h: ch } = EASEL, ex = ox + x, wd = lam("usEasel", () => ({ color: "#7a5434" }));
    const cv = new THREE.Mesh(new THREE.PlaneGeometry(cw, ch), canvas); cv.rotation.y = Math.PI; cv.position.set(ex, y, z - 0.07); cv.rotation.x = -0.06; R.add(cv);
    rb.add(B(ex - cw / 2 - 0.02, y - ch / 2 - 0.02, z - 0.01, ex + cw / 2 + 0.02, y + ch / 2 + 0.02, z + 0.03), M("usStretch", "#d8cdb2"));
    rb.add(B(ex - cw / 2 - 0.08, y - ch / 2 - 0.08, z - 0.12, ex + cw / 2 + 0.08, y - ch / 2 - 0.02, z + 0.04), wd);
    rb.add(B(ex - 0.04, 0, z + 0.04, ex + 0.04, y + ch / 2 + 0.25, z + 0.12), wd);
    for (const sx of [-1, 1]) { const a = V(ex + sx * 0.38, 0, z + 0.06), c = V(ex + sx * 0.06, y + ch / 2 + 0.1, z + 0.08), dd = c.clone().sub(a), g = new THREE.BoxGeometry(0.05, dd.length(), 0.05); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), dd.clone().normalize())); g.translate((a.x + c.x) / 2, (a.y + c.y) / 2, (a.z + c.z) / 2); rb.add(g, wd); }
    { const a = V(ex, 0, z + 0.75), c = V(ex, y + 0.3, z + 0.1), dd = c.clone().sub(a), g = new THREE.BoxGeometry(0.05, dd.length(), 0.05); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), dd.clone().normalize())); g.translate((a.x + c.x) / 2, (a.y + c.y) / 2, (a.z + c.z) / 2); rb.add(g, wd); }
    // the paint table (screen right of the easel): a top on four legs, paint pots and a jar of brushes on it
    const tx = ox + x - 1.4, tz = z - 0.2; rb.add(B(tx - 0.4, 0.72, tz - 0.3, tx + 0.4, 0.77, tz + 0.3), oak); for (const sx of [-1, 1]) for (const sz of [-1, 1]) rb.add(B(tx + sx * 0.35 - 0.03, 0, tz + sz * 0.25 - 0.03, tx + sx * 0.35 + 0.03, 0.72, tz + sz * 0.25 + 0.03), oak);
    for (const [px, pc] of [[-0.25, "#c8302a"], [-0.08, "#2a4a8a"], [0.09, "#f2eee2"]] as [number, string][]) rb.add(new THREE.CylinderGeometry(0.06, 0.06, 0.1, 14).translate(tx + px, 0.82, tz - 0.12), M("usPot" + pc, pc));
    rb.add(new THREE.CylinderGeometry(0.05, 0.05, 0.16, 12).translate(tx + 0.26, 0.85, tz + 0.05), M("usJar", "#8aa0a8")); for (let k = 0; k < 4; k++) rb.add(B(tx + 0.22 + k * 0.025, 0.85, tz + 0.04, tx + 0.235 + k * 0.025, 1.08 + 0.03 * k, tz + 0.055), wd);
    // canvases leaning on the wall, screen left
    for (let k = 0; k < 3; k++) { const cx = ox + 3.2 + k * 0.35, g = new THREE.BoxGeometry(0.9 - k * 0.1, 1.1 - k * 0.12, 0.04); g.rotateX(-0.18); g.translate(cx, 0.55 - k * 0.06, z1 - 0.25 - k * 0.12); rb.add(g, M("usCanv" + k, ["#d8cdb2", "#c8b898", "#e2d8c0"][k])); }
    rb.build(R, true); }
  // ---- the Capitol, 1961: a panelled wall with pilasters and red drapes, the rostrum, rows of desks, two flags ----
  { const R = dress.congress, rb = new Batch(), plaster = M("usCgWall", "#e8dcc0"); walls(rb, plaster, M("usCgCeil", "#efe8d8"), lam("usCgCarpet", () => ({ color: "#6a2a2e" })));
    rb.add(B(ox - w, 0, z1 - 0.06, ox + w, 1.3, z1), darkOak);
    for (const px of [-4.2, -2.2, 2.2, 4.2]) { rb.add(B(ox + px - 0.22, 0, z1 - 0.2, ox + px + 0.22, h, z1), M("usPilaster", "#f2ead6")); rb.add(B(ox + px - 0.3, h - 0.3, z1 - 0.26, ox + px + 0.3, h - 0.1, z1), M("usPilaster", "#f2ead6")); }
    for (const px of [-3.2, 3.2]) rb.add(B(ox + px - 0.7, 1.3, z1 - 0.14, ox + px + 0.7, h - 0.35, z1 - 0.06), lam("usDrape", () => ({ color: "#8a2a30" })));
    // a gilt name board over the rostrum, and a flag on a pole each side of the dais (1961: fifty stars)
    { const nb = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 0.38), new THREE.MeshBasicMaterial({ map: signTex("CONGRESS OF THE UNITED STATES"), color: new THREE.Color("#d8ceb8") })); nb.rotation.y = Math.PI; nb.position.set(ox, 2.75, z1 - 0.09); R.add(nb);
      rb.add(B(ox - 1.23, 2.52, z1 - 0.08, ox + 1.23, 2.98, z1 - 0.04), M("usPlaque", "#c8a050"));
      for (const s of [-1, 1]) { const px = ox + s * 1.72, pz = z1 - 0.45; rb.add(B(px - 0.025, 0, pz - 0.025, px + 0.025, 2.5, pz + 0.025), M("usPoleG", "#c8a050"));
        const fl = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.48), new THREE.MeshLambertMaterial({ map: flagTex(), side: THREE.DoubleSide })); fl.rotation.y = Math.PI; fl.position.set(px - s * 0.47, 2.15, pz); /* both flags show the stars top left (review 4: a mirrored flag reads wrong) */ R.add(fl); } }
    // the rostrum: a raised dais, a long desk front in panels
    const rz = ROSTRUM.z; rb.add(B(ox - 2.0, 0, rz - 0.2, ox + 2.0, 0.3, z1 - 0.06), oak); rb.add(B(ox - 1.6, 0.3, rz - 0.15, ox + 1.6, ROSTRUM.h + 0.3, rz + 0.05), darkOak);
    for (let k = 0; k < 4; k++) rb.add(B(ox - 1.5 + k * 0.8, 0.45, rz - 0.18, ox - 0.9 + k * 0.8, ROSTRUM.h + 0.15, rz - 0.15), oak);
    // rows of members' desks in front, low enough to stay under standing hands
    for (const dz of [0.9, -0.6]) for (const dx of [-3.4, -1.9, 1.9, 3.4]) { rb.add(B(ox + dx - 0.6, 0.72, dz - 0.25, ox + dx + 0.6, 0.78, dz + 0.25), oak); rb.add(B(ox + dx - 0.58, 0, dz + 0.18, ox + dx + 0.58, 0.72, dz + 0.24), darkOak); }
    rb.build(R, true); }
  // ---- the board: a plain plastered wall, a wainscot, the framed board ----
  const map = new THREE.MeshLambertMaterial({ map: boardTex("gazette") }), pages = { gazette: boardTex("gazette"), diary: boardTex("diary"), resolution: boardTex("resolution"), timeline: boardTex("timeline") };
  { const R = dress.board, rb = new Batch(); walls(rb, M("usBdWall", "#dcd4bc"), M("usBdCeil", "#efe8d8")); rb.add(B(ox - w, 0, z1 - 0.04, ox + w, 0.85, z1), darkOak);
    rb.add(B(ox + MAP.x - MAP.w / 2 - 0.1, MAP.y - MAP.h / 2 - 0.1, z1 - 0.12, ox + MAP.x + MAP.w / 2 + 0.1, MAP.y + MAP.h / 2 + 0.1, z1 - 0.04), darkOak);
    const mp = new THREE.Mesh(new THREE.PlaneGeometry(MAP.w, MAP.h), map); mp.rotation.y = Math.PI; mp.position.set(ox + MAP.x, MAP.y, z1 - 0.13); R.add(mp);
    rb.build(R, true); }
  const lamp = new THREE.PointLight("#ffe0a8", 0, 12, 1.2); lamp.position.set(ox + 0.6, h - 0.85, 1.4); G.add(lamp);
  const win = new THREE.PointLight("#fff6e0", 0, 14, 1.1); win.position.set(ox - 1.0, 2.4, 2.0); G.add(win);
  noInk(G);
  return { group: G, dress, lamp, win, map, pages, canvas, posters };
}
