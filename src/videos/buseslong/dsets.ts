// The school bus sets (place.ts says where). Built to the background rules and the production checklist: every post
// reaches the ground, nothing floats, far ground has texture, skies are closed and flat (no tree or hill on the skyline
// behind a head), no flag anywhere (a wrong star count reads worse than none), signs sit where cameras hold them whole.
import * as THREE from "three";
import { Batch, boxGeo, V, lam } from "../bridge/build";
import { planksHD, brick } from "../bridge/paint";
import { dirtTex } from "../bridge/scenery";
import { M, noInk, sheet } from "../frozen/fsets";
import { NOINK } from "../bridge/ink";
import { SET, roadY, ROAD, SCHOOL, SOD, DEPOT, VX, ROOM, DESK, TABLE, STRIPS, MAP, stripAt, stripCol, PICK } from "./place";
import { rep, bsSkyTex, meadowTex, sodTex, asphaltTex, nameTex, boardTex, PageKind, PAGES, SkyKind, forestTex, bsWindowTex, clapTex } from "./dpaint";

const B = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, tile = 0) => boxGeo(V(Math.min(x0, x1), Math.min(y0, y1), Math.min(z0, z1)), V(Math.max(x0, x1), Math.max(y0, y1), Math.max(z0, z1)), tile);
/** a sky all the way round with a lid in its top colour (checklist: skies are closed) */
const skyPl = (G: THREE.Object3D, kind: SkyKind, top: string, x: number, z: number, r: number, h: number, y0: number) => {
  const tx = bsSkyTex(kind).clone(); tx.wrapS = THREE.RepeatWrapping; tx.repeat.set(3, 1); tx.needsUpdate = true;
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 64, 1, true), new THREE.MeshBasicMaterial({ map: tx, side: THREE.BackSide, fog: false, depthWrite: false }));
  m.position.set(x, y0 + h / 2, z); m.layers.set(NOINK); m.renderOrder = -6;
  const lid = new THREE.Mesh(new THREE.CircleGeometry(r, 64), new THREE.MeshBasicMaterial({ color: new THREE.Color(top), fog: false, depthWrite: false, side: THREE.DoubleSide }));
  lid.rotation.x = Math.PI / 2; lid.position.y = h / 2 - 0.5; lid.renderOrder = -5; lid.layers.set(NOINK); m.add(lid); G.add(m); return m; };
/** a gable roof along x over a box (x0..x1, z0..z1) from height h, rising `rise` */
const gableX = (b: Batch, x0: number, x1: number, z0: number, z1: number, h: number, rise: number, over: number, m: THREE.Material) => {
  const d = z1 - z0, sh = new THREE.Shape([new THREE.Vector2(-d / 2 - over, 0), new THREE.Vector2(0, rise), new THREE.Vector2(d / 2 + over, 0)]), g = new THREE.ExtrudeGeometry(sh, { depth: x1 - x0 + 2 * over, bevelEnabled: false });
  g.translate(0, 0, -(x1 - x0) / 2 - over); g.rotateY(Math.PI / 2); g.translate((x0 + x1) / 2, h, (z0 + z1) / 2); b.add(g, m); };
/** a gable roof along z (its gable end faces the cameras) */
const gableZ = (b: Batch, x0: number, x1: number, z0: number, z1: number, h: number, rise: number, over: number, m: THREE.Material) => {
  const w = x1 - x0, sh = new THREE.Shape([new THREE.Vector2(-w / 2 - over, 0), new THREE.Vector2(0, rise), new THREE.Vector2(w / 2 + over, 0)]), g = new THREE.ExtrudeGeometry(sh, { depth: z1 - z0 + 2 * over, bevelEnabled: false });
  g.translate((x0 + x1) / 2, h, z0 - over); b.add(g, m); };
/** the triangle that closes a gable end facing -z */
const gableEnd = (b: Batch, x0: number, x1: number, z: number, h: number, rise: number, m: THREE.Material) => { const w = x1 - x0, sh = new THREE.Shape([new THREE.Vector2(-w / 2, 0), new THREE.Vector2(0, rise), new THREE.Vector2(w / 2, 0)]), g = new THREE.ExtrudeGeometry(sh, { depth: 0.1, bevelEnabled: false }); g.translate((x0 + x1) / 2, h, z); b.add(g, m); };
const pane = (G: THREE.Object3D, x: number, y: number, z: number, w: number, h: number, col: THREE.Color, ry = Math.PI) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: col })); m.rotation.y = ry; m.position.set(x, y, z); G.add(m); return m; };

/** footprints nobody may stand in (set-local boxes: x0, x1, z0, z1): the schoolhouse, the sod house, the farm, the garage */
export const BLOCKS: [number, number, number, number][] = [];

// =====================================================================================================================
export type RoadSet = { group: THREE.Group; skies: Record<SkyKind, THREE.Mesh>; turf: (x: number, z: number) => number | null; depot: THREE.Group; village: THREE.Group };
export function buildRoad(): RoadSet {
  const G = new THREE.Group(), b = new Batch();
  // ---- the ground: fine sheets where the story plays (the road and the school, the sod house, the depot), a coarse one out to the horizon ----
  const gm = lam("bsGround", () => ({ map: rep(meadowTex(), 1, 1), color: "#d8e0c0" }));
  const fine: [number, number][] = [[0, 0], [SOD[0], 0], [DEPOT.x, 0]];
  for (const [cx] of fine) { const m = new THREE.Mesh(sheet(cx - 90, cx + 90, -60, 110, 200, 180, roadY, 6), gm); m.receiveShadow = true; G.add(m); }
  { const m = new THREE.Mesh(sheet(-900, 1100, -500, 1000, 200, 150, (x, z) => roadY(x, z) - (fine.some(([cx]) => Math.abs(x - cx) < 89) && z > -59 && z < 109 ? 0.3 : 0), 6), gm); m.receiveShadow = true; G.add(m); }
  // ---- the dirt road along x (two wheel ruts), not through the depot lot ----
  { const rm = lam("bsRoad", () => ({ map: rep(dirtTex("bsDirt", "#b49a72", true), 60, 1.2), color: "#e8dcc4" }));
    for (const [x0, x1] of [[-240, 400]] as [number, number][]) { const m = new THREE.Mesh(sheet(x0, x1, ROAD.z - ROAD.hw, ROAD.z + ROAD.hw, 320, 6, (x, z) => roadY(x, z) + 0.025, 1), rm); m.receiveShadow = true; G.add(m); } }
  const white = lam("bsClap", () => ({ map: rep(planksHD(), 2, 1.5), color: "#f0ece2" })), trim = M("bsTrim", "#5a4a3a"), roofM = M("bsRoof", "#5a5058"), dark = new THREE.Color(0.12, 0.13, 0.16), stone = M("bsStone", "#a8a090");
  // ---- the schoolhouse: white clapboard on a stone footing, its gable end to the road, a bell cupola, steps, a sign ----
  { const { x, z, hw, d, h } = SCHOOL;
    b.add(B(x - hw - 0.15, -0.3, z - 0.15, x + hw + 0.15, 0.45, z + d + 0.15), stone); b.add(B(x - hw, 0.45, z, x + hw, h, z + d, 2), white);
    gableEnd(b, x - hw, x + hw, z - 0.05, h, 2.2, white); gableZ(b, x - hw, x + hw, z, z + d, h, 2.2, 0.35, roofM);
    // the cupola on the ridge over the front, its bell under a little pyramid roof
    b.add(B(x - 0.55, h + 1.6, z + 0.9, x + 0.55, h + 2.9, z + 2.0), white); b.add(new THREE.ConeGeometry(0.95, 0.9, 4).rotateY(Math.PI / 4).translate(x, h + 3.35, z + 1.45), roofM);
    pane(G, x, h + 2.3, z + 0.89, 0.6, 0.7, dark); b.add(new THREE.SphereGeometry(0.2, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2).rotateX(Math.PI).translate(x, h + 2.45, z + 1.3), M("bsBell", "#9a7a3a"));
    // the door, two windows beside it, the sign over it; the steps
    b.add(B(x - 0.6, 0.45, z - 0.06, x + 0.6, 2.55, z), trim); for (const dx of [-2.6, 2.6]) { pane(G, x + dx, 1.9, z - 0.02, 1.1, 1.5, dark); b.add(B(x + dx - 0.62, 1.1, z - 0.08, x + dx + 0.62, 1.17, z), trim); }
    const sg = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 0.5), new THREE.MeshLambertMaterial({ map: nameTex("SCHOOL", "#2f3a4a") })); sg.rotation.y = Math.PI; sg.position.set(x, 2.95, z - 0.03); G.add(sg);
    for (let k = 0; k < 3; k++) b.add(B(x - 1.0, 0, z - 0.4 - (2 - k) * 0.3, x + 1.0, 0.15 * (k + 1), z), M("bsStep", "#b8b0a0"));
    BLOCKS.push([x - hw - 0.2, x + hw + 0.2, z - 1.0, z + d + 0.2]); }
  // ---- the farm far back on screen left: a red barn and a windmill (well off the skyline behind the close shots) ----
  { const fx = 70, fz = 150, red = lam("bsBarn", () => ({ map: rep(planksHD(), 3, 2), color: "#a8443a" }));
    b.add(B(fx - 8, 0, fz, fx + 8, 6, fz + 12, 2), red); gableX(b, fx - 8, fx + 8, fz, fz + 12, 6, 4, 0.4, roofM);
    const wx = fx - 16, wz = fz + 4, iron = M("bsMill", "#6a6a70");
    for (const [dx, dz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const a = V(wx + dx * 1.4, 0, wz + dz * 1.4), c = V(wx + dx * 0.25, 11, wz + dz * 0.25), dd = c.clone().sub(a), g = new THREE.CylinderGeometry(0.07, 0.09, dd.length(), 6); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), dd.clone().normalize())); g.translate((a.x + c.x) / 2, (a.y + c.y) / 2, (a.z + c.z) / 2); b.add(g, iron); }
    b.add(new THREE.CylinderGeometry(1.8, 1.8, 0.1, 18).rotateX(Math.PI / 2).translate(wx, 11.4, wz - 0.4), iron);
    BLOCKS.push([fx - 18, fx + 9, fz - 1, fz + 13]); }
  // ---- the sod house: sod walls, a low sod roof with grass on it, a plank door, one small window ----
  { const [x, , z] = SOD, sm = lam("bsSodWall", () => ({ map: rep(sodTex(), 2, 1.2) })), hw = 3.2, d = 4.4, h = 2.1;
    b.add(B(x - hw, -0.1, z, x + hw, h, z + d, 2), sm); gableX(b, x - hw, x + hw, z, z + d, h, 0.8, 0.3, lam("bsSodRoof", () => ({ map: rep(meadowTex(), 2, 1), color: "#c8d4a8" })));
    b.add(B(x - 0.45, 0, z - 0.06, x + 0.45, 1.8, z), M("bsSodDoor", "#6a4a2e")); pane(G, x + 1.7, 1.25, z - 0.02, 0.6, 0.5, dark);
    BLOCKS.push([x - hw - 0.2, x + hw + 0.2, z - 0.2, z + d + 0.2]); }
  // ---- today's depot: an asphalt lot with bay lines, a brick garage behind it (the buses are posed by the world) ----
  const depot = new THREE.Group(); G.add(depot);
  { const db = new Batch(), x0 = DEPOT.x - 40, x1 = DEPOT.x + 40, z0 = -10, z1 = DEPOT.z + DEPOT.rows * DEPOT.dz + 6;
    const am = new THREE.Mesh(sheet(x0, x1, z0, z1, 80, 60, (x, z) => roadY(x, z) + 0.03, 1), lam("bsAsphalt", () => ({ map: rep(asphaltTex(), 12, 12), color: "#d8d6dc" }))); am.receiveShadow = true; depot.add(am);
    const line = M("bsBay", "#ece8d8");
    for (let r = 0; r < DEPOT.rows; r++) for (let c = 0; c <= DEPOT.cols; c++) { const lx = DEPOT.x + (c - DEPOT.cols / 2) * DEPOT.dx, lz = DEPOT.z + r * DEPOT.dz; db.add(B(lx - 0.06, 0.035, lz - 5.5, lx + 0.06, 0.05, lz + 5.5), line); }
    const gz = z1 + 2; db.add(B(x0 + 4, 0, gz, x1 - 4, 6.5, gz + 14, 3), lam("bsGarage", () => ({ map: rep(brick(), 8, 3), color: "#c89a80" }))); db.add(B(x0 + 3.6, 6.5, gz - 0.4, x1 - 3.6, 7.0, gz + 14.4), M("bsGarageTop", "#5a5058"));
    for (let k = 0; k < 6; k++) { const dx = x0 + 10 + k * 12; db.add(B(dx, 0, gz - 0.06, dx + 6, 4.6, gz), M("bsGarageDoor", "#c8ccd2")); }
    db.build(depot, true); }
  // ---- Stamford, N.Y.: a small village on the road, wooded hills of the Catskills behind it (hidden unless a shot asks) ----
  const village = new THREE.Group(); village.visible = false; G.add(village);
  { const vb = new Batch(), winM = lam("bsVWin", () => ({ map: bsWindowTex() })), vstone = M("bsVStone", "#9a9488"), vtrim = M("bsVTrim", "#f2eee4");
    const clap = (key: string, col: string) => lam(key, () => ({ map: rep(clapTex(), 1, 1), color: col }));
    /** a window on a wall facing -z (its middle at x, y; z the wall's face), with a white frame and sill */
    const winZ = (x: number, y: number, z: number, w = 0.9, h = 1.3) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), winM); m.rotation.y = Math.PI; m.position.set(x, y, z - 0.02); village.add(m);
      vb.add(B(x - w / 2 - 0.08, y - h / 2 - 0.1, z - 0.07, x + w / 2 + 0.08, y - h / 2, z), vtrim); vb.add(B(x - w / 2 - 0.08, y + h / 2, z - 0.05, x + w / 2 + 0.08, y + h / 2 + 0.08, z), vtrim); };
    /** a window on a wall facing -x or +x (sx: which way it faces) */
    const winX = (x: number, y: number, z: number, sx: number, w = 0.9, h = 1.3) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), winM); m.rotation.y = sx > 0 ? Math.PI / 2 : -Math.PI / 2; m.position.set(x + sx * 0.02, y, z); village.add(m);
      vb.add(B(x, y - h / 2 - 0.1, z - w / 2 - 0.08, x + sx * 0.07, y - h / 2, z + w / 2 + 0.08), vtrim); };
    /** a gable roof whose ridge runs along x: a thin slab each side (no solid end caps), and the wall's colour in the
     *  gable triangles at both ends */
    const roofX = (x0: number, x1: number, z0: number, z1: number, h: number, rise: number, over: number, roofM: THREE.Material, wallM: THREE.Material) => {
      const d = z1 - z0, W = d / 2 + over, R = rise * W / (d / 2), th = 0.14;
      const sh = new THREE.Shape([new THREE.Vector2(-W, -over * rise / (d / 2)), new THREE.Vector2(0, rise), new THREE.Vector2(W, -over * rise / (d / 2)), new THREE.Vector2(W, -over * rise / (d / 2) - th), new THREE.Vector2(0, rise - th * 1.2), new THREE.Vector2(-W, -over * rise / (d / 2) - th)]);
      const g = new THREE.ExtrudeGeometry(sh, { depth: x1 - x0 + 0.5, bevelEnabled: false }); g.translate(0, 0, -(x1 - x0) / 2 - 0.25); g.rotateY(Math.PI / 2); g.translate((x0 + x1) / 2, h, (z0 + z1) / 2); vb.add(g, roofM); void R;
      for (const xe of [x0, x1]) { const t = new THREE.Shape([new THREE.Vector2(-d / 2, 0), new THREE.Vector2(0, rise - 0.02), new THREE.Vector2(d / 2, 0)]), tg = new THREE.ExtrudeGeometry(t, { depth: 0.12, bevelEnabled: false });
        tg.translate(0, 0, -0.06); tg.rotateY(Math.PI / 2); tg.translate(xe, h, (z0 + z1) / 2); vb.add(tg, wallM); } };
    // Cyr's house: blue-grey clapboard on a stone footing, its long side to the road, a porch with a flat roof on two posts
    { const x0 = VX - 3, x1 = VX + 5, z0 = 12, z1 = 19, h = 3.45, wall = clap("bsVBlue", "#7d93a8");
      vb.add(B(x0 - 0.12, -0.3, z0 - 0.12, x1 + 0.12, 0.45, z1 + 0.12), vstone); vb.add(B(x0, 0.45, z0, x1, h, z1, 1), wall);
      roofX(x0, x1, z0, z1, h, 2.0, 0.45, M("bsVRoof1", "#4a4448"), wall);
      vb.add(B(VX + 0.5, 0.45, z0 - 0.06, VX + 1.5, 2.5, z0), M("bsVDoor1", "#6a3a2a")); vb.add(B(VX + 0.42, 2.5, z0 - 0.08, VX + 1.58, 2.6, z0), vtrim);
      winZ(VX - 2.1, 1.85, z0); winZ(VX + 4.1, 1.85, z0); winX(x1, 1.85, 15.5, -1); winX(x0, 1.85, 15.5, 1);
      // the porch: a plank floor on the ground, two posts from the ground to its flat roof, a step
      const pz0 = z0 - 1.8, porch = M("bsVPorch", "#8a6a4a");
      vb.add(B(VX - 1.4, 0, pz0, VX + 3.4, 0.42, z0), porch); vb.add(B(VX + 0.3, 0, pz0 - 0.35, VX + 1.7, 0.2, pz0), vstone);
      for (const px of [VX - 1.25, VX + 3.25]) vb.add(B(px - 0.08, 0, pz0 + 0.07, px + 0.08, 2.8, pz0 + 0.23), vtrim);
      vb.add(B(VX - 1.55, 2.8, pz0 - 0.1, VX + 3.55, 2.94, z0), vtrim);
      BLOCKS.push([x0 - 0.4, x1 + 0.4, pz0 - 0.6, z1 + 0.4]); }
    // a second house in ochre, its gable end to the road
    { const x0 = VX - 13, x1 = VX - 7.5, z0 = 13, z1 = 19, h = 3.25, wall = clap("bsVOchre", "#c8a860"), rf = M("bsVRoof2", "#6a3a30");
      vb.add(B(x0 - 0.12, -0.3, z0 - 0.12, x1 + 0.12, 0.45, z1 + 0.12), vstone); vb.add(B(x0, 0.45, z0, x1, h, z1, 1), wall);
      gableEnd(vb, x0, x1, z0 - 0.05, h, 2.4, wall); gableZ(vb, x0, x1, z0, z1, h, 2.4, 0.35, rf);
      vb.add(B(VX - 9.6, 0.45, z0 - 0.06, VX - 8.6, 2.45, z0), M("bsVDoor2", "#3a4a5a")); vb.add(B(VX - 10.0, 0, z0 - 0.5, VX - 8.2, 0.3, z0), vstone);
      winZ(VX - 11.6, 1.8, z0); winZ(VX - 10.25, h + 1.0, z0 - 0.05, 0.6, 0.8); winX(x0, 1.8, 16, -1);
      BLOCKS.push([x0 - 0.3, x1 + 0.3, z0 - 0.8, z1 + 0.3]); }
    // the white church: its gable end to the road, a square tower at the front with the belfry and a steeple
    { const x0 = VX - 26, x1 = VX - 20.5, z0 = 30, z1 = 40, h = 5.2, cx = (x0 + x1) / 2, wall = clap("bsVChurch", "#f0ece2"), rf = M("bsVRoof3", "#4a4a52");
      vb.add(B(x0 - 0.12, -0.3, z0 - 0.12, x1 + 0.12, 0.45, z1 + 0.12), vstone); vb.add(B(x0, 0.45, z0, x1, h, z1, 1), wall);
      gableEnd(vb, x0, x1, z0 - 0.05, h, 2.6, wall); gableZ(vb, x0, x1, z0, z1, h, 2.6, 0.35, rf);
      // the tower: from the ground in front of the gable, the belfry with louvres, a little pyramid roof's eaves, the spire
      const tz0 = z0 - 1.6, tz1 = z0 + 0.4, tw = 1.1, th = h + 3.2;
      vb.add(B(cx - tw, -0.3, tz0, cx + tw, th, tz1, 1), wall); vb.add(B(cx - tw - 0.1, th, tz0 - 0.1, cx + tw + 0.1, th + 0.18, tz1 + 0.1), vtrim);
      vb.add(B(cx - 0.8, th + 0.18, tz0 + 0.2, cx + 0.8, th + 2.1, tz1 - 0.2, 1), wall);
      for (let k = 0; k < 4; k++) vb.add(B(cx - 0.45, th + 0.55 + k * 0.3, tz0 + 0.14, cx + 0.45, th + 0.66 + k * 0.3, tz0 + 0.2), M("bsVLouvre", "#7a7a80"));
      vb.add(new THREE.ConeGeometry(1.25, 5.6, 4).rotateY(Math.PI / 4).translate(cx, th + 2.1 + 2.8, (tz0 + tz1) / 2), rf);
      vb.add(B(cx - 0.6, 0.45, tz0 - 0.06, cx + 0.6, 2.8, tz0), M("bsVDoor3", "#6a3a2a")); vb.add(B(cx - 1.0, 0, tz0 - 0.6, cx + 1.0, 0.3, tz0), vstone);
      winZ(cx, 4.2, tz0, 0.7, 1.2); for (const wx of [x0 + 0.9, x1 - 0.9]) winZ(wx, 2.4, z0 - 0.05, 0.8, 1.8);
      for (const wz of [33, 36.5]) { winX(x0, 2.6, wz, -1, 0.8, 1.9); winX(x1, 2.6, wz, 1, 0.8, 1.9); }
      BLOCKS.push([x0 - 0.3, x1 + 0.3, tz0 - 0.8, z1 + 0.3]); }
    // trees behind and between the houses (none straight behind where Cyr stands)
    { const bark = M("bsVBark", "#5a4232"), leaf = [M("bsVLeaf0", "#3f6a34"), M("bsVLeaf1", "#4f7a3a"), M("bsVLeaf2", "#5a823e")];
      const TREES: [number, number, number][] = [[VX - 17, 24, 8], [VX - 10, 28, 8.5], [VX - 4, 31, 7.5], [VX + 1.5, 29, 8], [VX + 6, 34, 8.5], [VX + 24, 22, 8], [VX + 44, 34, 9], [VX - 30, 22, 7.5], [VX - 33, 45, 9]];
      TREES.forEach(([tx, tz, th], i) => { vb.add(new THREE.CylinderGeometry(0.22, 0.32, th * 0.55, 8).translate(tx, th * 0.275, tz), bark);
        for (let k = 0; k < 3; k++) { const a = i * 2.1 + k * 2.2, r = th * (0.15 + 0.035 * k); vb.add(new THREE.IcosahedronGeometry(r, 1).translate(tx + 0.6 * Math.cos(a), th * (0.62 + 0.11 * k), tz + 0.6 * Math.sin(a)), leaf[(i + k) % 3]); }
        BLOCKS.push([tx - 0.5, tx + 0.5, tz - 0.5, tz + 0.5]); }); }
    vb.build(village, true);
    // the hills: three wooded ridges one behind the other, each bluer and taller with distance, their crests rolling
    // (sunk under the ground at their feet, so they rise out of the fields)
    const ft = forestTex();
    for (const [zc, rz, H, col, ph, tile] of [[150, 70, 40, "#3f6a3a", 0.0, 45], [330, 120, 75, "#4f7a56", 1.7, 70], [540, 160, 115, "#6a8f84", 3.1, 95]] as [number, number, number, string, number, number][]) {
      const y = (x: number, z: number) => { const u = (z - zc) / rz; if (Math.abs(u) >= 1) return -2;
        const roll = 0.8 + 0.14 * Math.sin((x - VX) / (rz * 0.55) + ph) + 0.08 * Math.sin((x - VX) / (rz * 0.21) + 2 * ph);
        return H * roll * (0.5 + 0.5 * Math.cos(Math.PI * u)) - 2 * Math.abs(u) ** 6; };
      const m = new THREE.Mesh(sheet(VX - 700, VX + 800, zc - rz, zc + rz, 220, 40, y, tile), lam("bsHill" + zc, () => ({ map: rep(ft, 1, 1), color: col })));
      m.receiveShadow = false; village.add(m); }
  }
  const skies = { day: skyPl(G, "day", "#3f7cc4", 100, 60, 1700, 1100, -300), dawn: skyPl(G, "dawn", "#33406e", 100, 60, 1699, 1100, -300), today: skyPl(G, "today", "#3a7ed0", 100, 60, 1698, 1100, -300) };
  b.build(G, true); noInk(G);
  // grass everywhere but the road, the depot lot and the buildings
  const turf = (x: number, z: number) => { if (Math.abs(z - ROAD.z) < ROAD.hw + 0.15 && x > -240 && x < 400) return null; if (Math.abs(x - DEPOT.x) < 41 && z > -11) return null;
    for (const [x0, x1, z0, z1] of BLOCKS) if (x > x0 && x < x1 && z > z0 && z < z1) return null; return roadY(x, z) + 0.02; };
  return { group: G, skies, turf, depot, village };
}

// =====================================================================================================================
export type RoomKind = "college" | "office" | "strips" | "board";
export type RoomSet = { group: THREE.Group; dress: Record<RoomKind, THREE.Group>; lamp: THREE.PointLight; win: THREE.PointLight; map: THREE.MeshLambertMaterial; pages: Record<PageKind, THREE.Texture>; ring: THREE.Mesh };
export function buildRoom(): RoomSet {
  const G = new THREE.Group(), ox = SET.room[0], { w, z0, z1, h } = ROOM;
  const dress = { college: new THREE.Group(), office: new THREE.Group(), strips: new THREE.Group(), board: new THREE.Group() } as Record<RoomKind, THREE.Group>;
  for (const g of Object.values(dress)) G.add(g);
  const floorM = lam("bsRmFloor", () => ({ map: planksHD(), color: "#8a7458" })), oak = lam("bsRmOak", () => ({ map: planksHD(), color: "#6a4630" })), darkOak = lam("bsRmDark", () => ({ map: planksHD(), color: "#4a3224" }));
  // four walls, a floor and a ceiling with a bottom face (a reverse angle always has its wall)
  const walls = (bb: Batch, wallM: THREE.Material, ceil: THREE.Material) => { bb.add(B(ox - w, -0.1, z0, ox + w, 0, z1, 2), floorM); bb.add(boxGeo(V(ox - w, h, z0), V(ox + w, h + 0.1, z1), 0, true), ceil); bb.add(B(ox - w, 0, z1, ox + w, h, z1 + 0.15, 2), wallM); for (const sx of [-1, 1]) bb.add(B(ox + sx * w, 0, z0, ox + sx * (w + 0.15), h, z1, 2), wallM); bb.add(B(ox - w, 0, z0 - 0.15, ox + w, h, z0), wallM); };
  const window = (R: THREE.Group, bb: Batch, x: number, trim: THREE.Material, wd = 1.3, ht = 1.6) => { const wn = new THREE.Mesh(new THREE.PlaneGeometry(wd, ht), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.4, 1.4, 1.35) })); wn.rotation.y = Math.PI; wn.position.set(ox + x, 2.0, z1 - 0.04); R.add(wn);
    bb.add(B(ox + x - 0.03, 2.0 - ht / 2, z1 - 0.07, ox + x + 0.03, 2.0 + ht / 2, z1 - 0.045), trim); bb.add(B(ox + x - wd / 2, 1.97, z1 - 0.07, ox + x + wd / 2, 2.03, z1 - 0.045), trim); };
  const books = (bb: Batch, x: number) => { bb.add(B(ox + x, 1.7, z1 - 0.34, ox + x + 1.8, 1.76, z1 - 0.02), darkOak); for (let k = 0; k < 9; k++) bb.add(B(ox + x + 0.1 + k * 0.18, 1.76, z1 - 0.3, ox + x + 0.22 + k * 0.18, 2.12 + 0.06 * (k % 3), z1 - 0.06), M("bsBook" + (k % 5), ["#7a2a24", "#2a4a3a", "#3a3a5a", "#8a6a3a", "#4a2a1a"][k % 5])); };
  // ---- the conference room at Teachers College: oak panelling, cream plaster above, tall windows, the long table with
  // papers on it and chairs behind ----
  { const R = dress.college, rb = new Batch(), plaster = M("bsCoWall", "#e6dcc4"); walls(rb, plaster, M("bsCoCeil", "#efe8d8"));
    rb.add(B(ox - w, 0, z1 - 0.05, ox + w, 1.25, z1), darkOak);
    for (const x of [-3.5, 3.5]) window(R, rb, x, M("bsCoTrim", "#efe8d8"), 1.3, 1.9);
    const T = TABLE; rb.add(B(ox + T.x - T.hx, T.y - 0.06, T.z - T.hz, ox + T.x + T.hx, T.y, T.z + T.hz), oak);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) rb.add(B(ox + T.x + sx * (T.hx - 0.12) - 0.05, 0, T.z + sz * (T.hz - 0.1) - 0.05, ox + T.x + sx * (T.hx - 0.12) + 0.05, T.y - 0.06, T.z + sz * (T.hz - 0.1) + 0.05), darkOak);
    // papers lying flat on the table, and the chair backs behind it (below the standing men's hands)
    const pap = M("bsPaper", "#f2ecdc"); for (let k = 0; k < 6; k++) { const px = ox + T.x - 1.6 + k * 0.62; rb.add(B(px, T.y, T.z - 0.32, px + 0.26, T.y + 0.008, T.z - 0.0), pap); }
    for (let k = 0; k < 5; k++) { const cx = ox + T.x - 1.6 + k * 0.8; rb.add(B(cx - 0.22, 0, T.z + T.hz + 0.5, cx + 0.22, 0.46, T.z + T.hz + 0.9), darkOak); rb.add(B(cx - 0.22, 0.46, T.z + T.hz + 0.86, cx + 0.22, 0.98, T.z + T.hz + 0.92), darkOak); }
    rb.build(R, true); }
  // ---- Cyr's office: green paper over a dark wainscot, a window, the desk, a shelf of books ----
  { const R = dress.office, rb = new Batch(); walls(rb, M("bsOfWall", "#9aa890"), M("bsOfCeil", "#e8e0cc"));
    rb.add(B(ox - w, 0, z1 - 0.04, ox + w, 1.0, z1), darkOak);
    const [dx, , dz] = DESK; rb.add(B(ox + dx - 0.95, 0.76, dz - 0.45, ox + dx + 0.95, 0.82, dz + 0.45), oak); rb.add(B(ox + dx - 0.9, 0, dz - 0.4, ox + dx + 0.9, 0.76, dz - 0.34), oak); for (const sx of [-1, 1]) rb.add(B(ox + dx + sx * 0.9, 0, dz - 0.4, ox + dx + sx * 0.84, 0.76, dz + 0.4), oak);
    window(R, rb, -3.3, M("bsOfTrim", "#e8e0cc"), 1.2, 1.6); books(rb, 3.0);
    rb.build(R, true); }
  // ---- the wall of paint strips: cream plaster, a wainscot, two rows of 25 strips pinned up, lemon to deep orange-red;
  // a black frame goes round the one they picked when the story says so ----
  let ring: THREE.Mesh;
  { const R = dress.strips, rb = new Batch(); walls(rb, M("bsStWall", "#ece4d0"), M("bsStCeil", "#efe8d8")); rb.add(B(ox - w, 0, z1 - 0.04, ox + w, 0.85, z1), darkOak);
    for (let k = 0; k < STRIPS.n; k++) { const [x, y, z] = stripAt(k), m = new THREE.Mesh(new THREE.PlaneGeometry(STRIPS.w, STRIPS.h), new THREE.MeshLambertMaterial({ color: stripCol(k) })); m.rotation.y = Math.PI; m.position.set(ox + x, y, z - 0.012); R.add(m);
      const pin = new THREE.Mesh(new THREE.CircleGeometry(0.012, 8), M("bsPin", "#2a2a30")); pin.rotation.y = Math.PI; pin.position.set(ox + x, y + STRIPS.h / 2 - 0.03, z - 0.014); R.add(pin); }
    const [px, py, pz] = stripAt(PICK), shp = new THREE.Shape(); const ow = STRIPS.w / 2 + 0.045, oh = STRIPS.h / 2 + 0.045, iw = STRIPS.w / 2 + 0.012, ih = STRIPS.h / 2 + 0.012;
    shp.moveTo(-ow, -oh); shp.lineTo(ow, -oh); shp.lineTo(ow, oh); shp.lineTo(-ow, oh); shp.closePath(); const hole = new THREE.Path(); hole.moveTo(-iw, -ih); hole.lineTo(-iw, ih); hole.lineTo(iw, ih); hole.lineTo(iw, -ih); hole.closePath(); shp.holes.push(hole);
    ring = new THREE.Mesh(new THREE.ShapeGeometry(shp), new THREE.MeshBasicMaterial({ color: "#121014" })); ring.rotation.y = Math.PI; ring.position.set(ox + px, py, pz - 0.016); R.add(ring);
    rb.build(R, true); }
  // ---- the board: a plain plastered wall, a wainscot, the framed board ----
  const map = new THREE.MeshLambertMaterial({ map: boardTex("states") }), pages = Object.fromEntries(PAGES.map((k) => [k, boardTex(k)])) as unknown as Record<PageKind, THREE.Texture>;
  { const R = dress.board, rb = new Batch(); walls(rb, M("bsBdWall", "#dcd4bc"), M("bsBdCeil", "#efe8d8")); rb.add(B(ox - w, 0, z1 - 0.04, ox + w, 0.85, z1), darkOak);
    rb.add(B(ox + MAP.x - MAP.w / 2 - 0.1, MAP.y - MAP.h / 2 - 0.1, z1 - 0.12, ox + MAP.x + MAP.w / 2 + 0.1, MAP.y + MAP.h / 2 + 0.1, z1 - 0.04), darkOak);
    const mp = new THREE.Mesh(new THREE.PlaneGeometry(MAP.w, MAP.h), map); mp.rotation.y = Math.PI; mp.position.set(ox + MAP.x, MAP.y, z1 - 0.13); R.add(mp);
    rb.build(R, true); }
  const lamp = new THREE.PointLight("#ffe0a8", 0, 12, 1.2); lamp.position.set(ox + 0.6, h - 0.85, 1.4); G.add(lamp);
  const win = new THREE.PointLight("#fff6e0", 0, 14, 1.1); win.position.set(ox - 1.0, 2.4, 2.0); G.add(win);
  noInk(G);
  return { group: G, dress, lamp, win, map, pages, ring: ring! };
}
