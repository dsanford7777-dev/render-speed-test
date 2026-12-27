// The Lincoln sets (place.ts says where): Oak Ridge Cemetery with the granite tomb (night or day), and one room dressed six
// ways. Background rules: sets carry no ink line (NOINK), ground shaded per pixel in world space (soft value noise, no tiled
// bitmap), skies closed, nothing floats, no flat black holes (the tomb's door is an iron grille over a lit interior).
import * as THREE from "three";
import { Batch, boxGeo, V, lam } from "../bridge/build";
import { planksHD } from "../bridge/paint";
import { M } from "../frozen/fsets";
import { NOINK } from "../bridge/ink";
import { SET, ROOM, TOMB, SARC, PIT, COUNTER, BENCH, PO, tombY } from "./place";
import { rep } from "./cpaint";
import { roomInTex } from "./hpaint";
import { nightSkyTex } from "./spaint";
import { NOISE, noInk, skyCyl, sheet, pines, lin, rr, addHouse, HOUSES, HouseSpec } from "./ssets";
import { graniteTex, marbleTex, backbarTex, grilleTex, flagTex } from "./lpaint";

const B = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, tile = 0) => boxGeo(V(Math.min(x0, x1), Math.min(y0, y1), Math.min(z0, z1)), V(Math.max(x0, x1), Math.max(y0, y1), Math.max(z0, z1)), tile);

/** a late-autumn lawn: dull green with soft olive and straw mottling (value noise in world space), the gravel path per pixel */
const lawnMat = (key: string, paths: string) => { const m = lam(key, () => ({ color: "#ffffff" }));
  m.customProgramCacheKey = () => key;
  m.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vHbP;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvHbP = (modelMatrix * vec4(transformed, 1.0)).xyz;");
    sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vHbP;\n" + NOISE).replace("#include <color_fragment>", `#include <color_fragment>
  { vec2 p = vHbP.xz; float n = hbF(p * 0.07), n2 = hbF(p * 0.7 + 4.0);
    vec3 c = mix(${lin("#6a7a44")}, ${lin("#8a8450")}, smoothstep(0.3, 0.8, n));
    float path = 0.0; ${paths}
    c = mix(c, ${lin("#b8ae9c")} * (0.92 + 0.12 * n2), path * 0.9);
    diffuseColor.rgb *= c * (0.9 + 0.14 * n2);
  }`); };
  return m; };

export type TombSet = { group: THREE.Group; skyDay: THREE.Object3D; skyNight: THREE.Object3D; grilleLit: THREE.Object3D; grilleDay: THREE.Object3D };
/** the tomb on its lawn: a granite base (16 m square, 4.2 m high) with its entrance in the -z face (a stepped surround, a
 *  lintel and pediment, an iron grille door over the lit hall inside), two steps, a plinth and the obelisk on top; a gravel
 *  path to the door; headstones on the lawn either side; pines well back */
export function buildTomb(): TombSet {
  const G = new THREE.Group(), ox = SET.tomb[0], oz = SET.tomb[2], rb = new Batch(), T = TOMB;
  const skyDay = skyCyl(G, "old", "#7a96b8", ox, oz, 1200, 600, -100);
  const skyNight = new THREE.Mesh(new THREE.CylinderGeometry(1190, 1190, 600, 64, 1, true), new THREE.MeshBasicMaterial({ map: (() => { const t = nightSkyTex().clone(); t.wrapS = THREE.RepeatWrapping; t.repeat.set(6, 1); t.needsUpdate = true; return t; })(), side: THREE.BackSide, fog: false, depthWrite: false }));
  skyNight.position.set(ox, 200, oz); skyNight.renderOrder = -6; { const lid = new THREE.Mesh(new THREE.CircleGeometry(1190, 64), new THREE.MeshBasicMaterial({ color: "#0e1634", fog: false, depthWrite: false, side: THREE.DoubleSide })); lid.rotation.x = Math.PI / 2; lid.position.y = 299; lid.renderOrder = -5; skyNight.add(lid); }
  skyNight.visible = false; G.add(skyNight);
  G.add(sheet(ox, -400, 400, -400, 400, 4, (x, z) => tombY(x, z), lawnMat("lnLawn", `{ vec2 q = p - vec2(${ox.toFixed(1)}, ${oz.toFixed(1)});
      float a = abs(q.x + 0.5 * sin(q.y * 0.06)) - 1.4; if (q.y > ${T.z0.toFixed(1)} || q.y < -70.0) a = 99.0;
      float ring = abs(max(abs(q.x), abs(q.y - ${(T.z0 + T.d / 2).toFixed(1)})) - ${(T.w / 2 + 1.6).toFixed(1)}) - 1.1;
      float d = min(a, ring);
      path = 1.0 - smoothstep(0.0, 0.5, d + 0.4 * (hbN(q * 0.6) - 0.5)); }`)));
  const z0 = oz + T.z0, zc = z0 + T.d / 2, hw = T.w / 2, dw = T.doorW / 2;
  const gran = (k: string, wm: number, hm: number) => lam("lnGranM" + k, () => ({ map: graniteTex(k, wm, hm) }));
  const plain = M("lnGranCore", "#a29c90");
  // the base: a core box, then textured faces a hair proud (the front in three pieces round the door opening)
  rb.add(B(ox - hw, 0, z0 + 0.6, ox + hw, T.h, z0 + T.d), plain);
  const face = (mat: THREE.Material, w: number, h: number, x: number, y: number, z: number, ry: number) => { const g = new THREE.PlaneGeometry(w, h); g.rotateY(ry); g.translate(x, y, z); rb.add(g, mat); };
  face(gran("S", T.d, T.h), T.d, T.h, ox - hw - 0.01, T.h / 2, zc, -Math.PI / 2); face(gran("S", T.d, T.h), T.d, T.h, ox + hw + 0.01, T.h / 2, zc, Math.PI / 2);
  face(gran("B", T.w, T.h), T.w, T.h, ox, T.h / 2, z0 + T.d + 0.01, 0);
  // the front: two wings and the piece over the door, all on the front plane (z0); the core sits 0.6 m back, the door recess between
  rb.add(B(ox - hw, 0, z0, ox - dw - 0.5, T.h, z0 + 0.6), plain); rb.add(B(ox + dw + 0.5, 0, z0, ox + hw, T.h, z0 + 0.6), plain);
  rb.add(B(ox - dw - 0.5, T.doorH + 0.5, z0, ox + dw + 0.5, T.h, z0 + 0.6), plain);
  const fw = hw - dw - 0.5; face(gran("FL", fw, T.h), fw, T.h, ox - dw - 0.5 - fw / 2, T.h / 2, z0 - 0.01, Math.PI); face(gran("FR", fw, T.h), fw, T.h, ox + dw + 0.5 + fw / 2, T.h / 2, z0 - 0.01, Math.PI);
  face(gran("FT", T.doorW + 1, T.h - T.doorH - 0.5), T.doorW + 1, T.h - T.doorH - 0.5, ox, (T.h + T.doorH + 0.5) / 2, z0 - 0.01, Math.PI);
  // the entrance: a pale dressed surround (jambs, lintel, a low pediment standing proud), the reveal back to the grille
  const pale = M("lnGranPale", "#c4beb2"), rev = M("lnGranRev", "#8e887c");
  rb.add(B(ox - dw - 0.5, 0, z0 - 0.18, ox - dw, T.doorH, z0 + 0.02), pale); rb.add(B(ox + dw, 0, z0 - 0.18, ox + dw + 0.5, T.doorH, z0 + 0.02), pale);
  rb.add(B(ox - dw - 0.7, T.doorH, z0 - 0.24, ox + dw + 0.7, T.doorH + 0.5, z0 + 0.02), pale);
  { const sh = new THREE.Shape([new THREE.Vector2(-dw - 0.85, 0), new THREE.Vector2(dw + 0.85, 0), new THREE.Vector2(0, 0.55)]), g = new THREE.ExtrudeGeometry(sh, { depth: 0.26, bevelEnabled: false }); g.translate(ox, T.doorH + 0.5, z0 - 0.26); rb.add(g, pale); }
  rb.add(B(ox - dw, 0, z0, ox - dw + 0.06, T.doorH, z0 + 0.6), rev); rb.add(B(ox + dw - 0.06, 0, z0, ox + dw, T.doorH, z0 + 0.6), rev); rb.add(B(ox - dw, T.doorH - 0.06, z0, ox + dw, T.doorH, z0 + 0.6), rev);
  // two broad granite steps
  rb.add(B(ox - dw - 1.2, 0, z0 - T.stepD, ox + dw + 1.2, 0.17, z0), pale); rb.add(B(ox - dw - 1.2, 0.17, z0 - T.stepD / 2, ox + dw + 1.2, 0.34, z0), pale);
  // a cornice round the top of the base
  rb.add(B(ox - hw - 0.25, T.h - 0.05, z0 - 0.25, ox + hw + 0.25, T.h + 0.3, z0 + T.d + 0.25), pale);
  // the plinth and the obelisk (a tapered square shaft, a pyramidion)
  const py0 = T.h + 0.3; rb.add(B(ox - T.plinth / 2, py0, zc - T.plinth / 2, ox + T.plinth / 2, py0 + T.plinthH, zc + T.plinth / 2), gran("P", T.plinth, T.plinthH));
  rb.add(B(ox - T.plinth / 2 - 0.15, py0 + T.plinthH, zc - T.plinth / 2 - 0.15, ox + T.plinth / 2 + 0.15, py0 + T.plinthH + 0.2, zc + T.plinth / 2 + 0.15), pale);
  { const y0 = py0 + T.plinthH + 0.2, sh = new THREE.CylinderGeometry(T.shaftT / Math.SQRT2, T.shaftB / Math.SQRT2, T.shaft, 4, 1); sh.rotateY(Math.PI / 4); sh.translate(ox, y0 + T.shaft / 2, zc); rb.add(sh, lam("lnObelisk", () => ({ map: rep(graniteTex("O", 4, 4, "#b0aa9e"), 1, 2.5) })));
    const cp = new THREE.ConeGeometry(T.shaftT / Math.SQRT2, T.cap, 4); cp.rotateY(Math.PI / 4); cp.translate(ox, y0 + T.shaft + T.cap / 2, zc); rb.add(cp, pale); }
  // headstones on the lawn: rounded-top slabs in rows either side of the path, well clear of the camera spots near the door
  { const stone = M("lnStone", "#9c988e"), stone2 = M("lnStone2", "#b4aea0");
    for (let i = 0; i < 70; i++) { const sx = i % 2 ? 1 : -1, x = sx * (14 + rr(i) * 60), z = -60 + rr(i + 9) * 110; if (Math.abs(x) < 13 && z > -6) continue;
      const w = 0.6 + rr(i + 3) * 0.3, h = 0.7 + rr(i + 4) * 0.5, sh = new THREE.Shape(); sh.moveTo(-w / 2, 0); sh.lineTo(w / 2, 0); sh.lineTo(w / 2, h - w / 2); sh.absarc(0, h - w / 2, w / 2, 0, Math.PI, false); sh.lineTo(-w / 2, 0);
      const g = new THREE.ExtrudeGeometry(sh, { depth: 0.16, bevelEnabled: false }); g.translate(0, -0.05, -0.08); g.rotateY((rr(i + 5) - 0.5) * 0.3); g.translate(ox + x, tombY(x, z), oz + z); rb.add(g, i % 3 ? stone : stone2); } }
  rb.build(G, true);
  // the grille door: a lit interior behind iron bars (night) or a pale one (day), set at the back of the recess
  const mk = (lit: boolean) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(T.doorW, T.doorH), lam("lnGrille" + lit, () => ({ map: grilleTex(lit), emissive: new THREE.Color(lit ? "#6a4a28" : "#2a2824"), emissiveMap: grilleTex(lit) })));
    m.rotation.y = Math.PI; m.position.set(ox, T.doorH / 2, z0 + 0.58); G.add(m); return m; };
  const grilleLit = mk(true), grilleDay = mk(false); grilleLit.visible = false;
  // the grille's lock: an iron lock box on the bars' latch side (world x +0.2 from the door's middle, 1.1 m up), a brass keyhole plate
  { const lb = new THREE.Mesh(B(-0.32, -0.54, 0.0, -0.08, -0.26, 0.07), M("lnLockBox", "#34343a")); grilleLit.add(lb);
    grilleLit.add(new THREE.Mesh(B(-0.23, -0.43, 0.065, -0.17, -0.37, 0.08), M("lnLockBrass", "#c89a40"))); }
  // pines: well back, with a clear gap behind the tomb so nothing sits on the obelisk
  { const spots: [number, number, number, number][] = [];
    for (let i = 0; i < 420; i++) { const a = rr(i) * Math.PI * 2, r = 55 + rr(i + 7) * 260, x = Math.sin(a) * r, z = 18 + Math.cos(a) * r;
      if (Math.abs(x) < 30 && z > 20) continue; if (Math.abs(x) < 20 && z < -10) continue;
      spots.push([ox + x, tombY(x, z), oz + z, 0.8 + rr(i + 3) * 0.6]); }
    pines(G, spots, "T"); }
  noInk(G); return { group: G, skyDay, skyNight, grilleLit, grilleDay };
}

export type VillageSet = { group: THREE.Group };
/** a quiet street of frame houses on lawns (1963): the street along x at z 0, houses on its far side, trees well back */
export function buildVillage(): VillageSet {
  const G = new THREE.Group(), ox = SET.village[0], rb = new Batch();
  skyCyl(G, "old", "#7a96b8", ox, 0, 1200, 600, -100);
  G.add(sheet(ox, -400, 400, -400, 400, 8, () => 0, lawnMat("lnVillG", `{ float z = p.y; float rd = 1.0 - smoothstep(4.0, 4.6, abs(z) + 0.3 * (hbN(p * 0.4) - 0.5));
      float w = (1.0 - smoothstep(0.7, 1.0, abs(p.x - ${(ox + PO.x).toFixed(1)}))) * step(4.0, z) * step(z, ${(PO.z - PO.d / 2 - 2.0).toFixed(1)});
      path = max(rd, w); }`)));
  const home: HouseSpec = { ...HOUSES[0], porch: true, seed: 31, doorX: 0.5 };
  addHouse(rb, G, new THREE.Matrix4().makeTranslation(ox + PO.x, 0, PO.z), home);
  for (const [x, k, z] of [[-17, 4, 12], [17, 3, 12], [-34, 5, 13], [34, 2, 13]] as [number, number, number][]) addHouse(rb, G, new THREE.Matrix4().makeTranslation(ox + x, 0, z), HOUSES[k]);
  rb.build(G, true);
  pines(G, Array.from({ length: 220 }, (_, i) => { const x = (rr(i) - 0.5) * 700, z = 40 + rr(i + 3) * 260; return [ox + x, 0, z, 0.8 + rr(i + 1) * 0.6] as [number, number, number, number]; }).filter(([x, , z]) => !(Math.abs(x - ox) < 12 && z < 70)), "V");
  noInk(G); return { group: G };
}

export type RoomKind = "saloon" | "cell" | "court" | "cryptN" | "crypt" | "crypt01" | "parlor";
export type RoomSet = { group: THREE.Group; dress: Record<string, THREE.Group>; plain: THREE.Group; stone: THREE.Group; crypt: THREE.Group; sarc: THREE.Group; sarcLid: THREE.Object3D; sarcEnd: THREE.Object3D;
  ceilM: THREE.MeshBasicMaterial; floorWhole: THREE.Object3D; floorPit: THREE.Object3D; pit: THREE.Group; fill: THREE.Mesh; cage: THREE.Group; lamp: THREE.PointLight; win: THREE.PointLight };
/** one room: plaster walls over a wood wainscot (saloon, court, parlour), dressed granite (the cell, darker; the burial room,
 *  pale), each dressing's own furniture */
export function buildRoom(): RoomSet {
  const G = new THREE.Group(), ox = SET.room[0], W = ROOM.w, z0 = ROOM.z0, z1 = ROOM.z1, h = ROOM.h;
  const ceilM = new THREE.MeshBasicMaterial({ color: "#c2b8a2" });
  const plaster = M("hbPlaster", "#d8ccb0"), wain = lam("hbWain", () => ({ map: rep(planksHD(), 1, 0.4), color: "#7a5434" })), floorM = lam("hbFloor", () => ({ map: rep(planksHD(), 3, 3), color: "#9a7a58" }));
  { const rb = new Batch(); rb.add(boxGeo(V(ox - W / 2, h, z0), V(ox + W / 2, h + 0.1, z1), 0, true), ceilM); rb.build(G, true); }
  // the plaster shell with its plank floor
  const plain = new THREE.Group(); G.add(plain);
  { const b = new Batch();
    b.add(B(ox - W / 2, -0.1, z0, ox + W / 2, 0, z1), floorM);
    b.add(B(ox - W / 2, 0, z1, ox + W / 2, h, z1 + 0.1), plaster); b.add(B(ox - W / 2 - 0.1, 0, z0, ox - W / 2, h, z1), plaster); b.add(B(ox + W / 2, 0, z0, ox + W / 2 + 0.1, h, z1), plaster);
    b.add(B(ox - W / 2, 0, z1 - 0.04, ox + W / 2, 1.0, z1), wain); b.add(B(ox - W / 2, 0, z0, ox - W / 2 + 0.04, 1.0, z1), wain); b.add(B(ox + W / 2 - 0.04, 0, z0, ox + W / 2, 1.0, z1), wain);
    b.add(B(ox - W / 2, h - 0.18, z1 - 0.08, ox + W / 2, h, z1), M("hbCrown", "#f0e8d8"));
    for (const wz of [-2.4, 0.6]) { b.add(B(ox + W / 2 - 0.06, 1.0, wz - 0.75, ox + W / 2 - 0.02, 2.9, wz + 0.75), M("hbWinF", "#4a3424"));
      const gl = new THREE.PlaneGeometry(1.3, 1.7); gl.rotateY(-Math.PI / 2); gl.translate(ox + W / 2 - 0.07, 1.95, wz); b.add(gl, new THREE.MeshBasicMaterial({ color: new THREE.Color(1.15, 1.2, 1.25) }));
      b.add(B(ox + W / 2 - 0.1, 1.92, wz - 0.65, ox + W / 2 - 0.07, 1.98, wz + 0.65), M("hbSashW", "#f2eee4")); b.add(B(ox + W / 2 - 0.1, 1.1, wz - 0.03, ox + W / 2 - 0.07, 2.8, wz + 0.03), M("hbSashW", "#f2eee4")); }
    { const dz = -1.4; b.add(B(ox - W / 2 + 0.02, 0, dz - 0.62, ox - W / 2 + 0.1, 2.35, dz + 0.62), M("hbDoorF", "#4a3424")); b.add(B(ox - W / 2 + 0.06, 0, dz - 0.5, ox - W / 2 + 0.12, 2.2, dz + 0.5), M("hbDoorL", "#6a4428"));
      for (const [y0, y1] of [[0.25, 1.0], [1.2, 2.0]]) b.add(B(ox - W / 2 + 0.12, y0, dz - 0.38, ox - W / 2 + 0.14, y1, dz + 0.38), M("hbDoorP", "#5a3820"));
      b.add(new THREE.SphereGeometry(0.045, 10, 8).translate(ox - W / 2 + 0.17, 1.05, dz + 0.38), M("hbKnob", "#d8b04a")); }
    b.build(plain, true); }
  // the cell's shell: dark dressed stone walls, a stone floor, a small barred window high in the back wall
  const stone = new THREE.Group(); G.add(stone);
  { const b = new Batch(), gm = (k: string, wm: number) => lam("lnCellW" + k, () => ({ map: graniteTex("c" + k, wm, h, "#8a8478") }));
    b.add(B(ox - W / 2, -0.1, z0, ox + W / 2, 0, z1), lam("lnCellF", () => ({ map: rep(graniteTex("cf", 4, 4, "#7a766c"), 2, 2) })));
    { const g = new THREE.PlaneGeometry(W, h); g.rotateY(Math.PI); g.translate(ox, h / 2, z1); b.add(g, gm("B", W)); }
    for (const sx of [-1, 1]) { const g = new THREE.PlaneGeometry(z1 - z0, h); g.rotateY(-sx * Math.PI / 2); g.translate(ox + sx * W / 2, h / 2, (z0 + z1) / 2); b.add(g, gm("S", z1 - z0)); }
    // the window: a deep reveal, bright sky, five bars, high in the back wall (y 2.75-3.15, clear of a pill over a face)
    b.add(B(ox - 0.55, 2.75, z1 - 0.3, ox + 0.55, 2.8, z1), M("lnCellRev", "#6e6a60")); b.add(B(ox - 0.55, 3.1, z1 - 0.3, ox + 0.55, 3.15, z1), M("lnCellRev", "#6e6a60"));
    for (const sx of [-1, 1]) b.add(B(ox + sx * 0.55 - 0.03, 2.75, z1 - 0.3, ox + sx * 0.55 + 0.03, 3.15, z1), M("lnCellRev", "#6e6a60"));
    { const g = new THREE.PlaneGeometry(1.1, 0.3); g.rotateY(Math.PI); g.translate(ox, 2.95, z1 - 0.02); b.add(g, new THREE.MeshBasicMaterial({ color: new THREE.Color(0.95, 1.0, 1.08) })); }
    for (let k = 0; k < 5; k++) b.add(new THREE.CylinderGeometry(0.025, 0.025, 0.32, 8).translate(ox - 0.44 + k * 0.22, 2.95, z1 - 0.15), M("lnIron", "#2c2a2c"));
    // the barred door in the -x wall (screen right): a frame and upright bars, a cross bar, a lock box
    const dz = -0.2; b.add(B(ox - W / 2, 0, dz - 0.65, ox - W / 2 + 0.12, 2.3, dz - 0.55), M("lnIron", "#2c2a2c")); b.add(B(ox - W / 2, 0, dz + 0.55, ox - W / 2 + 0.12, 2.3, dz + 0.65), M("lnIron", "#2c2a2c"));
    b.add(B(ox - W / 2, 2.2, dz - 0.65, ox - W / 2 + 0.12, 2.3, dz + 0.65), M("lnIron", "#2c2a2c")); b.add(B(ox - W / 2, 1.1, dz - 0.6, ox - W / 2 + 0.12, 1.18, dz + 0.6), M("lnIron", "#2c2a2c"));
    { const g = new THREE.PlaneGeometry(1.1, 2.2); g.rotateY(Math.PI / 2); g.translate(ox - W / 2 + 0.01, 1.1, dz); b.add(g, lam("lnCorr", () => ({ color: "#8a8270", emissive: new THREE.Color("#2a2418") }))); }
    for (let k = 0; k < 7; k++) b.add(new THREE.CylinderGeometry(0.022, 0.022, 2.2, 8).translate(ox - W / 2 + 0.07, 1.1, dz - 0.48 + k * 0.16), M("lnIron", "#2c2a2c"));
    b.add(B(ox - W / 2 + 0.03, 0.95, dz + 0.32, ox - W / 2 + 0.16, 1.3, dz + 0.5), M("lnLock", "#3a3a3e"));
    // a plank cot on iron legs along the +x wall (screen left), a grey blanket
    b.add(B(ox + W / 2 - 0.85, 0.42, 0.2, ox + W / 2 - 0.05, 0.5, 2.2), lam("lnCot", () => ({ map: rep(planksHD(), 1, 0.4), color: "#7a6044" })));
    b.add(B(ox + W / 2 - 0.82, 0.5, 0.8, ox + W / 2 - 0.08, 0.56, 2.15), M("lnBlanket", "#6a6e72"));
    for (const z of [0.3, 2.1]) b.add(B(ox + W / 2 - 0.8, 0, z - 0.03, ox + W / 2 - 0.74, 0.42, z + 0.03), M("lnIron", "#2c2a2c"));
    b.build(stone, true); }
  // the burial room's shell: pale dressed granite walls, a pale marble floor (whole, or with the 1901 vault cut in it); a
  // doorway in the -x wall (screen right) with an iron grille over the lit passage
  const crypt = new THREE.Group(); G.add(crypt);
  const floorWhole = new THREE.Group(), floorPit = new THREE.Group(); crypt.add(floorWhole, floorPit);
  { const b = new Batch(), gm = (k: string, wm: number) => lam("lnCrW" + k, () => ({ map: graniteTex("k" + k, wm, h, "#c0b8a8") })), fl = lam("lnCrF", () => ({ map: rep(marbleTex("f", "#d8d0c0"), 3, 4) }));
    { const g = new THREE.PlaneGeometry(W, h); g.rotateY(Math.PI); g.translate(ox, h / 2, z1); b.add(g, gm("B", W)); }
    { const g = new THREE.PlaneGeometry(W, h); g.translate(ox, h / 2, z0); b.add(g, gm("F", W)); }
    for (const sx of [-1, 1]) { const g = new THREE.PlaneGeometry(z1 - z0, h); g.rotateY(-sx * Math.PI / 2); g.translate(ox + sx * W / 2, h / 2, (z0 + z1) / 2); b.add(g, gm("S", z1 - z0)); }
    const dz = -1.6; b.add(B(ox - W / 2, 0, dz - 0.85, ox - W / 2 + 0.18, 2.6, dz - 0.65), M("lnGranPale", "#c4beb2")); b.add(B(ox - W / 2, 0, dz + 0.65, ox - W / 2 + 0.18, 2.6, dz + 0.85), M("lnGranPale", "#c4beb2")); b.add(B(ox - W / 2, 2.45, dz - 0.85, ox - W / 2 + 0.18, 2.7, dz + 0.85), M("lnGranPale", "#c4beb2"));
    { const g = new THREE.PlaneGeometry(1.3, 2.45); g.rotateY(Math.PI / 2); g.translate(ox - W / 2 + 0.02, 1.225, dz); b.add(g, lam("lnCrDoor", () => ({ map: grilleTex(true), emissiveMap: grilleTex(true), emissive: new THREE.Color("#5a4028") }))); }
    // a plain moulding along the walls' foot and top
    b.add(B(ox - W / 2, 0, z1 - 0.12, ox + W / 2, 0.22, z1), M("lnGranPale", "#c4beb2")); b.add(B(ox - W / 2, h - 0.25, z1 - 0.12, ox + W / 2, h, z1), M("lnGranPale", "#c4beb2"));
    b.build(crypt, true);
    const f1 = new Batch(); f1.add(B(ox - W / 2, -0.1, z0, ox + W / 2, 0, z1), fl); f1.build(floorWhole, true);
    const f2 = new Batch(), P = PIT, x0 = ox + P.x - P.w / 2, x1 = ox + P.x + P.w / 2, pz0 = P.z - P.d / 2, pz1 = P.z + P.d / 2;
    f2.add(B(ox - W / 2, -0.1, z0, ox + W / 2, 0, pz0), fl); f2.add(B(ox - W / 2, -0.1, pz1, ox + W / 2, 0, z1), fl);
    f2.add(B(ox - W / 2, -0.1, pz0, x0, 0, pz1), fl); f2.add(B(x1, -0.1, pz0, ox + W / 2, 0, pz1), fl);
    f2.build(floorPit, true); }
  // the vault: rough concrete-lined walls 10 feet down, lit; the concrete fill (raised per shot); the steel cage round the coffin
  const pit = new THREE.Group(); crypt.add(pit);
  let fill: THREE.Mesh;
  { const b = new Batch(), P = PIT, x0 = ox + P.x - P.w / 2, x1 = ox + P.x + P.w / 2, pz0 = P.z - P.d / 2, pz1 = P.z + P.d / 2, wall = lam("lnPitW", () => ({ map: rep(graniteTex("pw", 3, 3, "#b4aea2"), 1, 1), emissive: new THREE.Color("#1c1814") }));
    b.add(B(x0 - 0.1, -P.depth, pz0 - 0.1, x0, 0, pz1 + 0.1), wall); b.add(B(x1, -P.depth, pz0 - 0.1, x1 + 0.1, 0, pz1 + 0.1), wall);
    b.add(B(x0, -P.depth, pz0 - 0.1, x1, 0, pz0), wall); b.add(B(x0, -P.depth, pz1, x1, 0, pz1 + 0.1), wall);
    b.add(B(x0, -P.depth - 0.1, pz0, x1, -P.depth, pz1), M("lnPitF", "#9a958a"));
    // a rim of fresh-cut stone round the opening
    b.add(B(x0 - 0.12, 0, pz0 - 0.12, x1 + 0.12, 0.04, pz0), M("lnRim", "#a8a294")); b.add(B(x0 - 0.12, 0, pz1, x1 + 0.12, 0.04, pz1 + 0.12), M("lnRim", "#a8a294"));
    b.add(B(x0 - 0.12, 0, pz0, x0, 0.04, pz1), M("lnRim", "#a8a294")); b.add(B(x1, 0, pz0, x1 + 0.12, 0.04, pz1), M("lnRim", "#a8a294"));
    b.build(pit, true);
    fill = new THREE.Mesh(new THREE.BoxGeometry(P.w - 0.02, 1, P.d - 0.02), lam("lnConcrete", () => ({ color: "#80848b", emissive: new THREE.Color("#101214") })));
    fill.position.set(ox + P.x, -P.depth, P.z); pit.add(fill); }
  const cage = cageGroup(); cage.position.set(ox + PIT.x, -PIT.depth, PIT.z); pit.add(cage);
  // the sarcophagus: a plinth, the marble chest, its +x end panel (taken off by the thieves), the lid (shifted by them)
  const sarc = new THREE.Group(); crypt.add(sarc);
  let sarcLid: THREE.Object3D, sarcEnd: THREE.Object3D;
  { const b = new Batch(), S = SARC, mm = lam("lnSarc", () => ({ map: marbleTex("s") })), dark = M("lnSarcIn", "#8e887e"), x0 = ox + S.x - S.w / 2, x1 = ox + S.x + S.w / 2, zz0 = S.z - S.d / 2, zz1 = S.z + S.d / 2;
    b.add(B(x0 - 0.12, 0, zz0 - 0.12, x1 + 0.12, S.base, zz1 + 0.12), lam("lnSarcB", () => ({ map: marbleTex("b", "#d4ccbc") })));
    const t = 0.1, y0 = S.base, y1 = S.base + S.h;
    b.add(B(x0, y0, zz0, x1, y0 + 0.08, zz1), dark); // the floor of the chest
    b.add(B(x0, y0, zz0, x1, y1, zz0 + t), mm); b.add(B(x0, y0, zz1 - t, x1, y1, zz1), mm); b.add(B(x0, y0, zz0, x0 + t, y1, zz1), mm);
    b.add(B(x0 + t, y0 + 0.08, zz0 + t, x1 - t, y1 - 0.02, zz0 + t + 0.01), dark); b.add(B(x0 + t, y0 + 0.08, zz1 - t - 0.01, x1 - t, y1 - 0.02, zz1 - t), dark);
    // (round 3: the carved band along the front stuck out like a pale bar and is gone)
    b.build(sarc, true);
    sarcEnd = new THREE.Mesh(B(x1 - t, y0, zz0 + 0.004, x1 + 0.004, y1 - 0.002, zz1 - 0.004), mm); sarc.add(sarcEnd);
    sarcLid = new THREE.Mesh(B(-S.w / 2 - 0.06, 0, -S.d / 2 - 0.06, S.w / 2 + 0.06, S.lid, S.d / 2 + 0.06), mm); sarcLid.position.set(ox + S.x, y1, S.z); sarc.add(sarcLid); }
  const dress: Record<string, THREE.Group> = { saloon: new THREE.Group(), court: new THREE.Group(), parlor: new THREE.Group() };
  for (const g of Object.values(dress)) G.add(g);
  // ---- the saloon: the back bar (bottles round a mirror) on the back wall, the bar counter in front of it, a brass foot rail ----
  { const R = dress.saloon, b = new Batch(), c = COUNTER, wood = lam("lnCounter", () => ({ map: rep(planksHD(), 2, 0.5), color: "#7a4e2e" })), dark = M("lnCounterD", "#4a2e1a");
    { const g = new THREE.PlaneGeometry(W - 0.3, 3.0); g.rotateY(Math.PI); g.translate(ox, 1.5, z1 - 0.06); b.add(g, lam("lnBackbar", () => ({ map: backbarTex(), emissive: new THREE.Color("#1a1008") }))); }
    b.add(B(ox - c.w / 2, 0, c.z, ox + c.w / 2, c.y - 0.06, c.z + c.d), wood); b.add(B(ox - c.w / 2 - 0.05, c.y - 0.06, c.z - 0.06, ox + c.w / 2 + 0.05, c.y, c.z + c.d + 0.03), dark);
    for (let k = 0; k < 6; k++) { const x = ox - c.w / 2 + 0.2 + k * (c.w - 0.4) / 6; b.add(B(x + 0.06, 0.18, c.z - 0.012, x + (c.w - 0.4) / 6 - 0.06, c.y - 0.2, c.z), dark); }
    const rail = new THREE.CylinderGeometry(0.03, 0.03, c.w - 0.2, 10); rail.rotateZ(Math.PI / 2); rail.translate(ox, 0.2, c.z - 0.18); b.add(rail, M("lnBrass", "#c89a40"));
    for (const x of [-2, 0, 2]) b.add(B(ox + x - 0.02, 0, c.z - 0.2, ox + x + 0.02, 0.2, c.z), M("lnBrass", "#c89a40"));
    b.build(R, true); }
  // ---- the courtroom: a tall panelled judge's bench, a witness rail, a dark panelled back wall ----
  { const R = dress.court, b = new Batch(), wood = lam("lnBench", () => ({ map: rep(planksHD(), 2, 0.6), color: "#5a3820" })), dark = M("lnBenchD", "#3a2414"), K = BENCH;
    b.add(B(ox + K.x - K.w / 2, 0, K.z - K.d / 2, ox + K.x + K.w / 2, K.y, K.z + K.d / 2), wood); b.add(B(ox + K.x - K.w / 2 - 0.06, K.y, K.z - K.d / 2 - 0.08, ox + K.x + K.w / 2 + 0.06, K.y + 0.06, K.z + K.d / 2), dark);
    for (let k = 0; k < 3; k++) { const x = ox + K.x - K.w / 2 + 0.15 + k * (K.w - 0.3) / 3; b.add(B(x + 0.06, 0.2, K.z - K.d / 2 - 0.012, x + (K.w - 0.3) / 3 - 0.06, K.y - 0.2, K.z - K.d / 2), dark); }
    b.add(B(ox + K.x - K.w / 2, 0, K.z + K.d / 2, ox + K.x + K.w / 2, 0.45, K.z + K.d / 2 + 0.9), dark); // the dais behind it
    b.add(B(ox - W / 2, 0, z1 - 0.05, ox + W / 2, 2.6, z1 - 0.01), lam("lnPanel", () => ({ map: rep(planksHD(), 3, 1), color: "#6a4428" })));
    b.add(B(ox - W / 2, 2.6, z1 - 0.09, ox + W / 2, 2.72, z1 - 0.01), dark);
    // the flag on the wall behind the bench (a gold rod above it), and the judge's gavel on a sounding block on the bench top
    b.add(B(ox + K.x - 0.8, 2.5, z1 - 0.1, ox + K.x + 0.9, 2.56, z1 - 0.07), M("lnBrass", "#c89a40"));
    const gx = ox + K.x - 0.3, gz = 2.0;
    b.add(B(gx - 0.15, 1.31, gz - 0.1, gx + 0.15, 1.36, gz + 0.1), M("lnBenchD2", "#2c1a0e"));
    b.add(B(gx - 0.14, 1.36, gz - 0.015, gx + 0.16, 1.395, gz + 0.015), M("lnGavelH", "#8a5a30"));
    b.add(B(gx + 0.1, 1.36, gz - 0.09, gx + 0.22, 1.47, gz + 0.09), M("lnGavelH", "#8a5a30"));
    b.build(R, true);
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.5 * 240 / 380), lam("lnFlagM", () => ({ map: flagTex(), side: THREE.DoubleSide }))); fl.rotation.y = Math.PI; fl.position.set(ox + K.x + 0.05, 1.86, z1 - 0.065); R.add(fl); }
  // ---- the parlour (1963): a rug, a wing chair, a side table and lamp, two framed pictures ----
  { const R = dress.parlor, b = new Batch();
    b.add(B(ox + 1.7, 0, 2.6, ox + 2.6, 0.45, 3.5), M("lnChair", "#5a6e5a")); b.add(B(ox + 1.7, 0.45, 3.3, ox + 2.6, 1.3, 3.6), M("lnChair", "#5a6e5a"));
    for (const sx of [1.7, 2.5]) b.add(B(ox + sx, 0.45, 2.7, ox + sx + 0.1, 0.75, 3.5), M("lnChair", "#4e604e"));
    b.add(B(ox - 2.5, 0, 3.0, ox - 1.9, 0.7, 3.6), M("lnSideT", "#5a3a22")); b.add(new THREE.CylinderGeometry(0.06, 0.1, 0.4, 12).translate(ox - 2.2, 0.9, 3.3), M("lnLampB", "#c89a40"));
    b.add(new THREE.CylinderGeometry(0.16, 0.24, 0.26, 16, 1, true).translate(ox - 2.2, 1.22, 3.3), lam("lnShade", () => ({ color: "#efe2c2", emissive: new THREE.Color("#4a3a20"), side: THREE.DoubleSide })));
    for (const [x, w] of [[-0.78, 0.55], [0.95, 0.6]] as [number, number][]) b.add(B(ox + x - w / 2 - 0.05, 1.9, z1 - 0.05, ox + x + w / 2 + 0.05, 2.55, z1 - 0.01), M("stPicF", "#3a2416"));
    b.build(R, true);
    for (const [x, w] of [[-0.78, 0.55], [0.95, 0.6]] as [number, number][]) { const pic = new THREE.Mesh(new THREE.PlaneGeometry(w, 0.55), lam("stPic", () => ({ map: roomInTex() }))); pic.rotation.y = Math.PI; pic.position.set(ox + x, 2.225, z1 - 0.06); R.add(pic); } }
  const lamp = new THREE.PointLight("#ffe2b0", 4, 12, 1.4); lamp.position.set(ox, 3.2, 0.4); G.add(lamp);
  const win = new THREE.PointLight("#e8f0ff", 6, 14, 1.2); win.position.set(ox + W / 2 - 0.8, 2.2, -0.9); G.add(win);
  noInk(G); return { group: G, ceilM, dress, plain, stone, crypt, sarc, sarcLid: sarcLid!, sarcEnd: sarcEnd!, floorWhole, floorPit, pit, fill: fill!, cage, lamp, win };
}

/** the coffin (local origin on the floor under its middle, long axis along x): a six-sided walnut case covered in black cloth,
 *  a lid with a raised panel, silver handles along both sides and a silver plate-less edge band. Always closed. */
export const coffinGroup = (bright = false, open = false) => { const g = new THREE.Group(), L = 1.95, H = 0.5, wH = 0.33, wF = 0.6, wT = 0.44;
  const sh = new THREE.Shape([new THREE.Vector2(-L / 2, -wT / 2), new THREE.Vector2(L * 0.18, -wH), new THREE.Vector2(L / 2, -wF / 2 + 0.06), new THREE.Vector2(L / 2, wF / 2 - 0.06), new THREE.Vector2(L * 0.18, wH), new THREE.Vector2(-L / 2, wT / 2)]);
  const body = new THREE.ExtrudeGeometry(sh, { depth: H, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 1 }); body.rotateX(-Math.PI / 2); body.translate(0, 0.02, 0);
  const cloth = M(bright ? "lnCoffinB" : "lnCoffin", bright ? "#4a3a30" : "#2a2226"), silver = M("lnSilver", "#c8ccd0");
  g.add(new THREE.Mesh(body, cloth));
  if (open) { // lid off: a pale satin lining shows inside a dark rim (no body)
    const lin = new THREE.ExtrudeGeometry(sh, { depth: 0.02, bevelEnabled: false }); lin.rotateX(-Math.PI / 2); lin.scale(0.9, 1, 0.8); lin.translate(0.0, H + 0.04, 0); g.add(new THREE.Mesh(lin, new THREE.MeshBasicMaterial({ color: "#f2ead8" })));
    const pil = new THREE.ExtrudeGeometry(sh, { depth: 0.06, bevelEnabled: false }); pil.rotateX(-Math.PI / 2); pil.scale(0.2, 1, 0.34); pil.translate(-L * 0.34, H + 0.05, 0); g.add(new THREE.Mesh(pil, new THREE.MeshBasicMaterial({ color: "#fffaf0" })));
  } else {
  const lid = new THREE.ExtrudeGeometry(sh, { depth: 0.05, bevelEnabled: false }); lid.rotateX(-Math.PI / 2); lid.scale(0.92, 1, 0.84); lid.translate(0.0, H + 0.04, 0); g.add(new THREE.Mesh(lid, M(bright ? "lnCoffinLidB" : "lnCoffinLid", bright ? "#6a5648" : "#3e3236")));
  }
  const band = new THREE.ExtrudeGeometry(sh, { depth: 0.03, bevelEnabled: false }); band.rotateX(-Math.PI / 2); band.scale(1.02, 1, 1.04); band.translate(0, H * 0.72, 0); g.add(new THREE.Mesh(band, silver));
  // dark iron bar handles flat on the case's sides (the case's half-width at x from its outline), a small loop standing 2.5 cm out
  const halfW = (x: number) => { const a = [[-L / 2, wT / 2], [L * 0.18, wH], [L / 2, wF / 2 - 0.06]]; for (let i = 0; i < 2; i++) if (x <= a[i + 1][0]) return a[i][1] + (a[i + 1][1] - a[i][1]) * (x - a[i][0]) / (a[i + 1][0] - a[i][0]); return a[2][1]; };
  const iron = bright ? M("lnIronB", "#d6d9de") : M("lnIron", "#2c2e34");
  for (const sz of [-1, 1]) for (const x of [-0.55, 0.0, 0.55]) { const hb = new THREE.TorusGeometry(bright ? 0.1 : 0.07, bright ? 0.022 : 0.013, 6, 12, Math.PI); hb.scale(1, bright ? 0.5 : 0.32, 1); hb.rotateX(sz > 0 ? Math.PI / 2 : -Math.PI / 2); hb.translate(x, H * 0.45, sz * (halfW(x) + 0.012)); g.add(new THREE.Mesh(hb, iron)); }
  return noInk(g); };

/** the steel cage (origin on the floor under its middle): a box of flat steel bars round the coffin, open to show it inside */
export const cageGroup = (withCoffin = true) => { const g = new THREE.Group(), b = new Batch(), L = 2.25, D = 0.8, Hh = 0.75, st = M("lnSteel", "#4e5258");
  for (const y of [0.02, Hh]) { b.add(B(-L / 2, y - 0.03, -D / 2, L / 2, y, -D / 2 + 0.04), st); b.add(B(-L / 2, y - 0.03, D / 2 - 0.04, L / 2, y, D / 2), st); b.add(B(-L / 2, y - 0.03, -D / 2, -L / 2 + 0.04, y, D / 2), st); b.add(B(L / 2 - 0.04, y - 0.03, -D / 2, L / 2, y, D / 2), st); }
  for (let x = -L / 2; x <= L / 2 + 0.01; x += L / 8) for (const z of [-D / 2, D / 2]) b.add(B(x - 0.02, 0, z - 0.02, x + 0.02, Hh, z + 0.02), st);
  for (let x = -L / 2; x <= L / 2 + 0.01; x += L / 6) b.add(B(x - 0.02, Hh - 0.03, -D / 2, x + 0.02, Hh, D / 2), st);
  for (const x of [-L / 2, L / 2]) for (let z = -D / 2; z <= D / 2 + 0.01; z += D / 3) b.add(B(x - 0.02, 0, z - 0.02, x + 0.02, Hh, z + 0.02), st);
  b.build(g, true);
  if (withCoffin) { const c = coffinGroup(); c.scale.setScalar(1.08); c.position.y = 0.04; g.add(c); }
  return noInk(g); };
