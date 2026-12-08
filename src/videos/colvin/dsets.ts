// The Claudette Colvin sets (place.ts says where). Built to the background rules and the production checklist: skies
// are closed and flat, every post reaches the ground, buildings stand on level ground with a footing, a reverse angle in
// a room has its fourth wall and the ceiling a bottom face, no flag anywhere, signs are whole words.
import * as THREE from "three";
import { Batch, boxGeo, V, lam } from "../bridge/build";
import { planksHD } from "../bridge/paint";
import { M, noInk } from "../frozen/fsets";
import { brickTex } from "../frozen/paint";
import { NOINK } from "../bridge/ink";
import { SET, STREET, FAR, NEAR, ROOM, MAP, COURT, WITNESS, EASEL, PLAQUE, CELL, BLACK, TABLE, DESK } from "./place";
import { rep, cvSkyTex, asphaltTex, walkTex, blackboardTex, cinderTex, plaqueTex, boardTex, PageKind } from "./dpaint";

const B = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, tile = 0) => boxGeo(V(Math.min(x0, x1), Math.min(y0, y1), Math.min(z0, z1)), V(Math.max(x0, x1), Math.max(y0, y1), Math.max(z0, z1)), tile);
/** a sky all the way round with a lid in its top colour (checklist: skies are closed; mirrored repeat, an even count) */
const skyPl = (G: THREE.Object3D, top: string, x: number, z: number, r: number, h: number, y0: number) => {
  const tx = cvSkyTex("day").clone(); tx.wrapS = THREE.MirroredRepeatWrapping; tx.repeat.set(4, 1); tx.needsUpdate = true;
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 64, 1, true), new THREE.MeshBasicMaterial({ map: tx, side: THREE.BackSide, fog: false, depthWrite: false }));
  m.position.set(x, y0 + h / 2, z); m.layers.set(NOINK); m.renderOrder = -6;
  const lid = new THREE.Mesh(new THREE.CircleGeometry(r, 64), new THREE.MeshBasicMaterial({ color: new THREE.Color(top), fog: false, depthWrite: false, side: THREE.DoubleSide }));
  lid.rotation.x = Math.PI / 2; lid.position.y = h / 2 - 0.5; lid.renderOrder = -5; lid.layers.set(NOINK); m.add(lid); G.add(m); return m; };
/** a flat picture facing the cameras (-z), or facing +z (face = 1) */
const card = (G: THREE.Object3D, mat: THREE.Material, x: number, y: number, z: number, w: number, h: number, face: -1 | 1 = -1) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.rotation.y = face < 0 ? Math.PI : 0; m.position.set(x, y, z); G.add(m); return m; };

// =====================================================================================================================
// the street: downtown Montgomery in 1955. Shopfronts of two and three storeys on both sides (the far row faces the
// cameras; the near row, facing +z, closes the reverse angles), sidewalks on kerbs, the asphalt street between.
const SHOPS = ["DRUGS", "HARDWARE", "SHOES", "CAFE", "GROCERY", "FURNITURE", "BARBER", "BAKERY", "HATS", "TAILOR", "RADIO", "BOOKS", "LUNCH", "DRY GOODS", "JEWELRY", "FLORIST"];
const FACADES: { brick: string[]; mortar: string; tint: string; trim: string; awning: string; sign: [string, string] }[] = [
  { brick: ["#9a4a36", "#8a4030", "#a85a42"], mortar: "#c8b8a0", tint: "#ffffff", trim: "#efe6d0", awning: "#2f6a4c", sign: ["#1e3a2c", "#f4ecd0"] },
  { brick: ["#c8a878", "#bc9a6a", "#d2b488"], mortar: "#e2d6c0", tint: "#ffffff", trim: "#5a3a2a", awning: "#a8382c", sign: ["#f4ecd0", "#6a2420"] },
  { brick: ["#7a3a2e", "#6e3428", "#864434"], mortar: "#b8a890", tint: "#ffffff", trim: "#e8dcc0", awning: "#2c4a7a", sign: ["#2c2a34", "#f2d27a"] },
  { brick: ["#e6dcc6", "#ddd2ba", "#ece2ce"], mortar: "#d8ccb4", tint: "#ffffff", trim: "#4a5a6a", awning: "#d8a23a", sign: ["#4a5a6a", "#ffffff"] },
  { brick: ["#a8603e", "#9a5636", "#b46a48"], mortar: "#cfc0a6", tint: "#ffffff", trim: "#f0e8d4", awning: "#6a2e4a", sign: ["#f0e8d4", "#2a2a30"] },
];
export type StreetSet = { group: THREE.Group };
export function buildStreet(): StreetSet {
  const G = new THREE.Group(), b = new Batch(), { z0, z1, kerb, walk, x0, x1 } = STREET;
  // ---- the street, kerbs, sidewalks ----
  { const am = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0 + 0.4), lam("cvAsph", () => ({ map: rep(asphaltTex(), (x1 - x0) / 6, 1.5), color: "#d8d6dc" })));
    am.rotation.x = -Math.PI / 2; am.position.set((x0 + x1) / 2, 0, (z0 + z1) / 2); am.receiveShadow = true; G.add(am); }
  const wm = lam("cvWalk", () => ({ map: rep(walkTex(), 1, 1), color: "#e8e2d6" })), kerbM = M("cvKerb", "#b4ac9e");
  for (const [a, c] of [[NEAR, z0], [z1, FAR]] as [number, number][]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, c - a), lam("cvWalkT", () => ({ map: rep(walkTex(), (x1 - x0) / 3.2, 1), color: "#e8e2d6" }))); m.rotation.x = -Math.PI / 2; m.position.set((x0 + x1) / 2, kerb, (a + c) / 2); m.receiveShadow = true; G.add(m); }
  void wm;
  b.add(B(x0, 0, z0 - 0.18, x1, kerb, z0), kerbM); b.add(B(x0, 0, z1, x1, kerb, z1 + 0.18), kerbM);
  // ---- the shopfronts: a row of buildings on each side, each with a shop window band, a sign, an awning, upper windows ----
  const dark = new THREE.Color(0.1, 0.11, 0.13), shopGlass = new THREE.Color(0.2, 0.22, 0.24);
  let n = 0;
  for (const side of [1, -1] as const) {
    const face = side > 0 ? FAR : NEAR, out = side, dz = (d: number) => face + out * d;
    let x = x0 + 4, k = side > 0 ? 0 : 7;
    while (x < x1 - 4) {
      const w = 6 + ((k * 37) % 5), h = 7 + ((k * 53) % 4) * 1.4, F = FACADES[k % FACADES.length], name = SHOPS[(k * 5 + (side > 0 ? 0 : 3)) % SHOPS.length];
      const bm = lam(`cvBrick${k % FACADES.length}`, () => ({ map: rep(brickTex(`cvBrickT${k % FACADES.length}`, F.brick, F.mortar, 0.1), 2, 2), color: F.tint }));
      const trim = M(`cvTrim${k % FACADES.length}`, F.trim);
      // the body, on a footing at the sidewalk's height; a cornice along the top
      b.add(B(x, kerb, dz(0), x + w - 0.08, h, dz(10), 2), bm);
      b.add(B(x - 0.04, h - 0.35, dz(-0.18), x + w - 0.04, h, dz(0)), trim);
      b.add(B(x - 0.04, h, dz(-0.1), x + w - 0.04, h + 0.12, dz(0.4)), trim);
      // the shop band: a pale frame, two big windows either side of a door, the sign over them
      b.add(B(x + 0.2, kerb, dz(-0.06), x + w - 0.28, 3.55, dz(0)), trim);
      const pw = (w - 0.48 - 1.2) / 2;
      for (const [a, c] of [[x + 0.35, x + 0.35 + pw - 0.15], [x + 0.35 + pw + 1.05, x + w - 0.43]] as [number, number][]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(c - a, 1.9), new THREE.MeshLambertMaterial({ color: shopGlass })); m.rotation.y = side > 0 ? Math.PI : 0; m.position.set((a + c) / 2, kerb + 0.6 + 0.95, dz(-0.07)); G.add(m);
        b.add(B(a - 0.04, kerb, dz(-0.1), c + 0.04, kerb + 0.6, dz(-0.06)), trim); }
      { const dx0 = x + 0.35 + pw - 0.05, dx1 = dx0 + 1.0; b.add(B(dx0, kerb, dz(-0.07), dx1, kerb + 2.5, dz(-0.06)), M("cvDoor", "#3a2a22")); }
      const sg = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.9, 0.62), new THREE.MeshLambertMaterial({ map: plaqueTex(" ", F.sign[0], F.sign[1], 1400, 260) })); sg.rotation.y = side > 0 ? Math.PI : 0; sg.position.set(x + (w - 0.08) / 2, 3.18, dz(-0.075)); G.add(sg);
      // the awning over the windows: a sloped canvas with a valance, on two thin rods back to the wall
      { const aw = M(`cvAwn${k % FACADES.length}`, F.awning), ax0 = x + 0.3, ax1 = x + w - 0.38, g = new THREE.PlaneGeometry(ax1 - ax0, 1.25); g.rotateX(side > 0 ? -Math.PI / 2 + 0.55 : Math.PI / 2 - 0.55); g.rotateY(side > 0 ? Math.PI : 0);
        g.translate((ax0 + ax1) / 2, 2.72, dz(-0.55)); const m = new THREE.Mesh(g, aw); (m.material as THREE.Material).side = THREE.DoubleSide; m.castShadow = true; G.add(m);
        b.add(B(ax0, 2.22, dz(-1.06), ax1, 2.42, dz(-1.1)), aw); }
      // the upper floors: rows of windows with pale sills and heads
      for (let fl = 0; fl * 3.0 + 4.4 < h - 1.0; fl++) { const wy = 4.4 + fl * 3.0 + 0.9, nw = Math.max(2, Math.floor(w / 2.1));
        for (let j = 0; j < nw; j++) { const wx = x + (w - 0.08) * (j + 0.5) / nw; const m = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 1.5), new THREE.MeshLambertMaterial({ color: dark })); m.rotation.y = side > 0 ? Math.PI : 0; m.position.set(wx, wy, dz(-0.02)); G.add(m);
          b.add(B(wx - 0.58, wy - 0.86, dz(-0.12), wx + 0.58, wy - 0.76, dz(0)), trim); b.add(B(wx - 0.55, wy + 0.75, dz(-0.06), wx + 0.55, wy + 0.86, dz(0)), trim); b.add(B(wx - 0.025, wy - 0.75, dz(-0.04), wx + 0.025, wy + 0.75, dz(-0.02)), trim); } }
      x += w; k++; n++;
    }
  }
  // ---- street lamps on the sidewalks' outer edges (each post on the sidewalk) ----
  const iron = M("cvIron", "#2e3034"), globe = lam("cvGlobe", () => ({ color: "#f4f0e0", emissive: "#3a3628" }));
  for (const [z, s] of [[z0 - 0.6, -1], [z1 + 0.6, 1]] as [number, number][]) for (let lx = -100; lx <= 100; lx += 24) { const xx = lx + (s > 0 ? 12 : 0);
    b.add(new THREE.CylinderGeometry(0.07, 0.1, 4.2, 10).translate(xx, kerb + 2.1, z), iron); b.add(new THREE.CylinderGeometry(0.16, 0.2, 0.35, 10).translate(xx, kerb + 0.17, z), iron); b.add(new THREE.SphereGeometry(0.24, 14, 10).translate(xx, kerb + 4.45, z), globe); }
  // ---- the bus stop on the near sidewalk by the kerb (the boycott shot walks past it): a post and a BUS STOP plate facing the road ----
  { const sx = 3.0, sz = -0.3; b.add(new THREE.CylinderGeometry(0.045, 0.045, 2.6, 10).translate(sx, kerb + 1.3, sz), iron);
    const pl = new THREE.Mesh(new THREE.PlaneGeometry(0.72, 0.42), new THREE.MeshLambertMaterial({ map: plaqueTex("BUS|STOP", "#f2eee2", "#1e3a6a", 720, 420), side: THREE.DoubleSide })); pl.position.set(sx, kerb + 2.3, sz + 0.05); G.add(pl); }
  skyPl(G, "#3f7cc4", 0, 4.5, 600, 700, -100);
  b.build(G, true); noInk(G);
  void n;
  return { group: G };
}

// =====================================================================================================================
export type RoomKind = "class" | "cell" | "court55" | "court56" | "scotus" | "court21" | "meeting" | "office" | "board";
export type RoomSet = { group: THREE.Group; dress: Record<RoomKind, THREE.Group>; lamp: THREE.PointLight; win: THREE.PointLight; map: THREE.MeshLambertMaterial; pages: Record<PageKind, THREE.Texture> };
export function buildRoom(): RoomSet {
  const G = new THREE.Group(), ox = SET.room[0], { w, z0, z1, h } = ROOM;
  const kinds: RoomKind[] = ["class", "cell", "court55", "court56", "scotus", "court21", "meeting", "office", "board"];
  const dress = Object.fromEntries(kinds.map((k) => [k, new THREE.Group()])) as Record<RoomKind, THREE.Group>;
  for (const g of Object.values(dress)) G.add(g);
  const floorM = lam("cvRmFloor", () => ({ map: planksHD(), color: "#8a7458" })), oak = lam("cvRmOak", () => ({ map: planksHD(), color: "#6a4630" })), darkOak = lam("cvRmDark", () => ({ map: planksHD(), color: "#4a3224" }));
  // four walls, a floor and a ceiling with a bottom face (a reverse angle always has its wall)
  const walls = (bb: Batch, wallM: THREE.Material, ceil: THREE.Material, flo: THREE.Material = floorM) => { bb.add(B(ox - w, -0.1, z0, ox + w, 0, z1, 2), flo); bb.add(boxGeo(V(ox - w, h, z0), V(ox + w, h + 0.1, z1), 0, true), ceil); bb.add(B(ox - w, 0, z1, ox + w, h, z1 + 0.15, 2), wallM); for (const sx of [-1, 1]) bb.add(B(ox + sx * w, 0, z0, ox + sx * (w + 0.15), h, z1, 2), wallM); bb.add(B(ox - w, 0, z0 - 0.15, ox + w, h, z0), wallM); };
  const window = (R: THREE.Group, bb: Batch, x: number, trim: THREE.Material, wd = 1.3, ht = 1.6, y = 2.0) => { card(R, new THREE.MeshBasicMaterial({ color: new THREE.Color(1.4, 1.4, 1.35) }), ox + x, y, z1 - 0.04, wd, ht);
    bb.add(B(ox + x - 0.03, y - ht / 2, z1 - 0.07, ox + x + 0.03, y + ht / 2, z1 - 0.045), trim); bb.add(B(ox + x - wd / 2, y - 0.03, z1 - 0.07, ox + x + wd / 2, y + 0.03, z1 - 0.045), trim); bb.add(B(ox + x - wd / 2 - 0.08, y - ht / 2 - 0.1, z1 - 0.12, ox + x + wd / 2 + 0.08, y - ht / 2, z1), trim); };
  const books = (bb: Batch, x: number, y = 1.7) => { for (const yy of [y, y + 0.5]) { bb.add(B(ox + x, yy, z1 - 0.34, ox + x + 1.8, yy + 0.06, z1 - 0.02), darkOak); for (let k = 0; k < 9; k++) bb.add(B(ox + x + 0.1 + k * 0.18, yy + 0.06, z1 - 0.3, ox + x + 0.22 + k * 0.18, yy + 0.38 + 0.04 * (k % 3), z1 - 0.06), M("cvBook" + (k % 5), ["#7a2a24", "#2a4a3a", "#3a3a5a", "#8a6a3a", "#4a2a1a"][k % 5])); } };
  const plaque = (R: THREE.Group, s: string, bg: string, fg: string) => card(R, new THREE.MeshLambertMaterial({ map: plaqueTex(s, bg, fg, 1400, 240) }), ox + PLAQUE.x, PLAQUE.y, z1 - 0.03, PLAQUE.w, PLAQUE.h);

  // ---- the classroom (1955): cream plaster over a green wainscot, the blackboard on the back wall with its chalk ledge,
  // the teacher's desk at screen right, two rows of pupils' desks along screen left, a window ----
  { const R = dress.class, rb = new Batch(); walls(rb, M("cvClWall", "#e8dcbc"), M("cvClCeil", "#f0e8d6")); rb.add(B(ox - w, 0, z1 - 0.05, ox + w, 1.0, z1), M("cvClWain", "#5a7a5e"));
    const bx = ox + BLACK.x; rb.add(B(bx - BLACK.w / 2 - 0.08, BLACK.y - BLACK.h / 2 - 0.08, z1 - 0.08, bx + BLACK.w / 2 + 0.08, BLACK.y + BLACK.h / 2 + 0.08, z1 - 0.03), oak);
    rb.add(B(bx - BLACK.w / 2, BLACK.y - BLACK.h / 2 - 0.08, z1 - 0.16, bx + BLACK.w / 2, BLACK.y - BLACK.h / 2 - 0.04, z1 - 0.08), oak);
    card(R, new THREE.MeshLambertMaterial({ map: blackboardTex() }), bx, BLACK.y, z1 - 0.085, BLACK.w, BLACK.h);
    for (let k = 0; k < 3; k++) rb.add(B(bx - 1.2 + k * 0.3, BLACK.y - BLACK.h / 2 - 0.04, z1 - 0.13, bx - 1.12 + k * 0.3, BLACK.y - BLACK.h / 2 - 0.02, z1 - 0.1), M("cvChalk", "#f2f0e6"));
    window(R, rb, -3.7, M("cvClTrim", "#f0e8d6"), 1.2, 1.5);
    // the teacher's desk (screen right) with a book and an apple-free blotter
    rb.add(B(ox - 3.6, 0.74, 1.9, ox - 2.2, 0.8, 2.6), oak); rb.add(B(ox - 3.55, 0, 1.95, ox - 2.25, 0.74, 2.0), oak); for (const sx of [-3.55, -2.3]) rb.add(B(ox + sx, 0, 1.95, ox + sx + 0.05, 0.74, 2.55), oak);
    rb.add(B(ox - 3.2, 0.8, 2.1, ox - 2.75, 0.86, 2.4), M("cvClBook", "#7a2a24"));
    // pupils' desks along screen left, clear of where people stand
    for (let r = 0; r < 2; r++) for (let c = 0; c < 2; c++) { const dx = ox + 3.0 + c * 1.1, dzz = 0.6 + r * 1.3; rb.add(B(dx - 0.35, 0.7, dzz - 0.25, dx + 0.35, 0.75, dzz + 0.25), oak); for (const s of [-1, 1]) rb.add(B(dx + s * 0.3 - 0.03, 0, dzz - 0.22, dx + s * 0.3 + 0.03, 0.7, dzz + 0.22), M("cvClIron", "#2e3034")); }
    rb.build(R, true); }

  // ---- the jail cell: painted concrete, a solid wall on screen left, the bars on screen right (the cameras are inside the
  // cell, so no shot looks through them), a bunk with a grey blanket on the back wall, a small high window ----
  { const R = dress.cell, rb = new Batch(), conc = lam("cvCellWall", () => ({ map: rep(cinderTex(), 1, 1), color: "#c4cabc" })), bunkM = M("cvBunk", "#5a5e62"), blanket = M("cvBlanket", "#7a7a74");
    walls(rb, M("cvCorr", "#6a7068"), M("cvCellCeil", "#b8bcb0"), M("cvCellFloor", "#8a8a84"));
    rb.add(B(ox - w, 0, z1 - 0.05, ox + w, h, z1, 1.6), conc); rb.add(B(ox + CELL.wallX, 0, z0, ox + CELL.wallX + 0.2, h, z1, 1.6), conc);
    rb.add(B(ox - w, 0, z1 - 0.06, ox + w, 0.9, z1 - 0.05), M("cvCellBand", "#6a7a6a"));
    // the bars: round bars floor to ceiling along z at x = -barsX, two cross straps
    const iron = M("cvBars", "#3a3c40"), bx = ox - CELL.barsX;
    for (let zz = z0 + 0.2; zz < z1 - 0.05; zz += 0.16) rb.add(new THREE.CylinderGeometry(0.018, 0.018, h, 8).translate(bx, h / 2, zz), iron);
    for (const yy of [0.12, 1.2, 2.2, h - 0.1]) rb.add(B(bx - 0.03, yy - 0.04, z0 + 0.1, bx + 0.03, yy + 0.04, z1), iron);
    // the bunk: a steel frame on the back wall, a thin mattress, a folded blanket
    const K = CELL.bunk; rb.add(B(ox + K.x0, K.top - 0.08, K.z0, ox + K.x1, K.top - 0.02, z1 - 0.05), bunkM); for (const xx of [K.x0, K.x1 - 0.06]) rb.add(B(ox + xx, 0, K.z0, ox + xx + 0.06, K.top - 0.02, K.z0 + 0.06), bunkM);
    rb.add(B(ox + K.x0 + 0.05, K.top - 0.02, K.z0 + 0.03, ox + K.x1 - 0.05, K.top + 0.06, z1 - 0.08), M("cvMatt", "#b8b2a2")); rb.add(B(ox + K.x1 - 0.75, K.top + 0.06, K.z0 + 0.08, ox + K.x1 - 0.1, K.top + 0.16, z1 - 0.12), blanket);
    // the high window: a pale opening with three bars (well above every head in the cell shots)
    card(R, new THREE.MeshBasicMaterial({ color: new THREE.Color(1.3, 1.32, 1.3) }), ox + 0.3, 2.75, z1 - 0.06, 0.8, 0.45); for (let k = 0; k < 3; k++) rb.add(new THREE.CylinderGeometry(0.015, 0.015, 0.45, 6).translate(ox + 0.1 + k * 0.2, 2.75, z1 - 0.08), iron);
    rb.build(R, true); }

  // ---- the courtrooms: panelled walls, the bench on a dais across the back with the judges' chairs behind it, the
  const pages = Object.fromEntries((["record", "charges", "dropped", "kept", "probation", "ruling", "cleared"] as PageKind[]).map((k) => [k, boardTex(k)])) as unknown as Record<PageKind, THREE.Texture>;
  const map = new THREE.MeshLambertMaterial({ map: pages.record });
  // witness box at screen right, a plaque over the bench that says which court it is ----
  const court = (R: THREE.Group, wallCol: string, panelCol: string, benchCol: string, plq: string | null, chairs: number, easel = false, witness = true) => {
    const rb = new Batch(), panel = lam("cvCtPanel" + panelCol, () => ({ map: planksHD(), color: panelCol })), bench = lam("cvCtBench" + benchCol, () => ({ map: planksHD(), color: benchCol })), C = COURT;
    walls(rb, M("cvCtWall" + wallCol, wallCol), M("cvCtCeil", "#efe8d8")); rb.add(B(ox - w, 0, z1 - 0.06, ox + w, 1.9, z1), panel); for (const sx of [-1, 1]) rb.add(B(ox + sx * (w - 0.06), 0, z0, ox + sx * w, 1.2, z1), panel);
    // the dais, the bench (front panel, top, the end returns)
    rb.add(B(ox - w, 0, C.daisZ, ox + w, C.dais, z1), bench);
    rb.add(B(ox - C.hx, 0, C.benchZ, ox + C.hx, C.benchTop - 0.06, C.benchZ + 0.12), bench); rb.add(B(ox - C.hx - 0.06, C.benchTop - 0.06, C.benchZ - 0.06, ox + C.hx + 0.06, C.benchTop, C.benchZ + 0.62), bench);
    for (const sx of [-1, 1]) rb.add(B(ox + sx * C.hx - 0.06, C.dais, C.benchZ, ox + sx * C.hx + 0.06, C.benchTop - 0.06, C.benchZ + 0.6), bench);
    for (let k = 0; k < 8; k++) rb.add(B(ox - C.hx + 0.2 + k * (2 * C.hx - 0.4) / 7 - 0.02, 0.15, C.benchZ - 0.015, ox - C.hx + 0.2 + k * (2 * C.hx - 0.4) / 7 + 0.02, C.benchTop - 0.2, C.benchZ), M("cvCtRib", "#3a2418"));
    // tall chair backs behind the bench, one per judge (they show above the judges' shoulders, dark leather)
    for (let k = 0; k < chairs; k++) { const cx = ox + (k - (chairs - 1) / 2) * C.jx; rb.add(B(cx - 0.34, C.dais, C.seatZ + 0.25, cx + 0.34, C.dais + 1.75, C.seatZ + 0.38), M("cvCtChair", "#3a1e1a")); }
    // the gavel's block on the bench
    rb.add(B(ox + 0.55, C.benchTop, C.benchZ + 0.15, ox + 0.75, C.benchTop + 0.04, C.benchZ + 0.3), darkOak);
    // the witness box: a raised floor and a panelled rail round three sides
    if (witness) { const Wt = WITNESS; rb.add(B(ox + Wt.x - Wt.hw, 0, Wt.z - Wt.hw, ox + Wt.x + Wt.hw, Wt.floor, Wt.z + Wt.hw), bench);
    rb.add(B(ox + Wt.x - Wt.hw, Wt.floor, Wt.z - Wt.hw - 0.05, ox + Wt.x + Wt.hw, Wt.rail, Wt.z - Wt.hw), bench);
    for (const sx of [-1, 1]) rb.add(B(ox + Wt.x + sx * Wt.hw - 0.05 * sx, Wt.floor, Wt.z - Wt.hw, ox + Wt.x + sx * Wt.hw, Wt.rail, Wt.z + Wt.hw), bench);
    rb.add(B(ox + Wt.x - Wt.hw - 0.04, Wt.rail, Wt.z - Wt.hw - 0.08, ox + Wt.x + Wt.hw + 0.04, Wt.rail + 0.05, Wt.z - Wt.hw + 0.04), bench); }
    // an easel by the bench holding the charge sheet (the shared page material)
    if (easel) { const E = EASEL; rb.add(B(ox + E.x - E.w / 2 - 0.06, E.y - E.h / 2 - 0.06, E.z + 0.02, ox + E.x + E.w / 2 + 0.06, E.y + E.h / 2 + 0.06, E.z + 0.06), darkOak);
      for (const sx of [-1, 1]) rb.add(B(ox + E.x + sx * (E.w / 2 - 0.05) - 0.025, 0, E.z + 0.06, ox + E.x + sx * (E.w / 2 - 0.05) + 0.025, E.y - E.h / 2, E.z + 0.1), darkOak);
      card(R, map, ox + E.x, E.y, E.z, E.w, E.h); }
    window(R, rb, 3.9, M("cvCtTrim", "#efe8d8"), 1.0, 1.4, 2.5);
    if (plq) plaque(R, plq, "#2a2026", "#e8d8a8");
    rb.build(R, true); };
  court(dress.court55, "#d8ccb0", "#5a3a26", "#4a2e1e", "MONTGOMERY COUNTY|CIRCUIT COURT", 1, true, false);
  court(dress.court56, "#d6d0c0", "#4a3a2e", "#3e2a1e", null, 3);
  court(dress.court21, "#e4e0d6", "#9a7a56", "#8a6a48", null, 1, false, false);
  // the Supreme Court: pale marble walls, dark bench, five chairs; no plaque (the pill names it)
  court(dress.scotus, "#e8e6e0", "#3a2e28", "#2e221c", null, 5, false, false);

  // ---- the meeting room (a church hall): cream walls, a long table with papers, chairs behind, a window ----
  { const R = dress.meeting, rb = new Batch(); walls(rb, M("cvMtWall", "#e6dcc0"), M("cvMtCeil", "#efe8d8")); rb.add(B(ox - w, 0, z1 - 0.05, ox + w, 1.1, z1), darkOak);
    for (const x of [-3.4, 3.4]) window(R, rb, x, M("cvMtTrim", "#efe8d8"), 1.2, 1.7);
    const T = TABLE; rb.add(B(ox + T.x - T.hx, T.y - 0.06, T.z - T.hz, ox + T.x + T.hx, T.y, T.z + T.hz), oak);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) rb.add(B(ox + T.x + sx * (T.hx - 0.12) - 0.05, 0, T.z + sz * (T.hz - 0.1) - 0.05, ox + T.x + sx * (T.hx - 0.12) + 0.05, T.y - 0.06, T.z + sz * (T.hz - 0.1) + 0.05), darkOak);
    const pap = M("cvPaper", "#f2ecdc"); for (let k = 0; k < 5; k++) { const px = ox + T.x - 1.4 + k * 0.66; rb.add(B(px, T.y, T.z - 0.3, px + 0.26, T.y + 0.008, T.z - 0.02), pap); }
    for (let k = 0; k < 4; k++) { const cx = ox + T.x - 1.3 + k * 0.86; rb.add(B(cx - 0.22, 0, T.z + T.hz + 0.55, cx + 0.22, 0.46, T.z + T.hz + 0.95), darkOak); rb.add(B(cx - 0.22, 0.46, T.z + T.hz + 0.9, cx + 0.22, 0.98, T.z + T.hz + 0.96), darkOak); }
    rb.build(R, true); }

  // ---- Fred Gray's law office: pale green walls over a dark wainscot, the desk, shelves of law books, the plaque ----
  { const R = dress.office, rb = new Batch(); walls(rb, M("cvOfWall", "#b8c4ac"), M("cvOfCeil", "#e8e0cc")); rb.add(B(ox - w, 0, z1 - 0.04, ox + w, 1.0, z1), darkOak);
    const [dx, , dz] = DESK; rb.add(B(ox + dx - 0.95, 0.76, dz - 0.45, ox + dx + 0.95, 0.82, dz + 0.45), oak); rb.add(B(ox + dx - 0.9, 0, dz - 0.4, ox + dx + 0.9, 0.76, dz - 0.34), oak); for (const sx of [-1, 1]) rb.add(B(ox + dx + sx * 0.9, 0, dz - 0.4, ox + dx + sx * 0.84, 0.76, dz + 0.4), oak);
    window(R, rb, 3.4, M("cvOfTrim", "#e8e0cc"), 1.2, 1.6); books(rb, -4.6, 1.3);
    rb.build(R, true); }

  // ---- the board: a plain plastered wall, a wainscot, the framed board ----
  { const R = dress.board, rb = new Batch(); walls(rb, M("cvBdWall", "#dcd4bc"), M("cvBdCeil", "#efe8d8")); rb.add(B(ox - w, 0, z1 - 0.04, ox + w, 0.85, z1), darkOak);
    rb.add(B(ox + MAP.x - MAP.w / 2 - 0.1, MAP.y - MAP.h / 2 - 0.1, z1 - 0.12, ox + MAP.x + MAP.w / 2 + 0.1, MAP.y + MAP.h / 2 + 0.1, z1 - 0.04), darkOak);
    card(R, map, ox + MAP.x, MAP.y, z1 - 0.13, MAP.w, MAP.h);
    rb.build(R, true); }
  const lamp = new THREE.PointLight("#ffe0a8", 0, 12, 1.2); lamp.position.set(ox + 0.6, h - 0.6, -0.6); G.add(lamp);
  const win = new THREE.PointLight("#fff6e0", 0, 14, 1.1); win.position.set(ox - 1.0, 2.6, -1.0); G.add(win);
  noInk(G);
  return { group: G, dress, lamp, win, map, pages };
}
