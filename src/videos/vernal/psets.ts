// The Plymouth sets (place.ts says where): the shore with the Rock's harbour, the town (square, liberty pole, Pilgrim Hall, the
// Harlow house's doorstep) and one plain room. Background rules: sets carry no ink line (NOINK), ground shaded per pixel in world
// space (soft value noise, no tiled bitmap), skies closed, water never one flat colour, nothing floats, no flat black holes.
import * as THREE from "three";
import { Batch, boxGeo, V, lam } from "../bridge/build";
import { planksHD } from "../bridge/paint";
import { M } from "../frozen/fsets";
import { SET, ROOM, BANK, PO, STREET, basinY, roadX, ROADW } from "./place";
import { rep } from "./cpaint";
import { bankFrontTex, sideBrickTex } from "./vpaint";
import { clapTex } from "./hpaint";
import { NOISE, noInk, skyCyl, sheet, lin, rr } from "./ssets";

const B = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, tile = 0, bottom = false) => boxGeo(V(Math.min(x0, x1), Math.min(y0, y1), Math.min(z0, z1)), V(Math.max(x0, x1), Math.max(y0, y1), Math.max(z0, z1)), tile, bottom);

/** ground shaded per pixel: a base colour mottled by soft value noise in world space, `extra` GLSL may set `path` (0..1) */
const groundMat = (key: string, a: string, b: string, pathCol: string, paths = "") => { const m = lam(key, () => ({ color: "#ffffff" }));
  m.customProgramCacheKey = () => key;
  m.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vHbP;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvHbP = (modelMatrix * vec4(transformed, 1.0)).xyz;");
    sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vHbP;\n" + NOISE).replace("#include <color_fragment>", `#include <color_fragment>
  { vec2 p = vHbP.xz; float n = hbF(p * 0.08), n2 = hbF(p * 0.8 + 4.0);
    vec3 c = mix(${lin(a)}, ${lin(b)}, smoothstep(0.3, 0.8, n));
    float path = 0.0; float wet = 0.0; ${paths}
    c = mix(c, ${lin(pathCol)} * (0.92 + 0.12 * n2), path * 0.9);
    c *= 1.0 - 0.32 * wet;
    diffuseColor.rgb *= c * (0.9 + 0.14 * n2);
  }`); };
  return m; };


const sage = (G: THREE.Object3D, spots: [number, number, number, number][], key: string) => {
  // sagebrush: low rounded grey-green clumps, each a few squashed lumps (smooth-shaded, no shadows: long jagged shadows read as cracks)
  const b = new Batch(), cols = ["#7e8a6c", "#8a9274", "#6e7a5e"];
  spots.forEach(([x, y, z, s], i) => { for (let k = 0; k < 3; k++) { const g = new THREE.IcosahedronGeometry(1, 1), r = s * (0.32 + 0.16 * rr(i * 7 + k));
      g.scale(r * 1.2, r * 0.75, r); g.translate(x + (rr(i * 3 + k) - 0.5) * s * 0.6, y + r * 0.45, z + (rr(i * 5 + k) - 0.5) * s * 0.5); b.add(g, M("vnSage" + key + (k % 3), cols[(i + k) % 3])); } });
  b.build(G, false); G.traverse((o) => { o.castShadow = false; }); };

export type BasinSet = { group: THREE.Group };
/** the Uinta Basin: sagebrush flats, a rutted dirt road along z (wandering a little, roadX), low bluffs far off */
export function buildBasin(): BasinSet {
  const G = new THREE.Group(), ox = SET.basin[0];
  skyCyl(G, "old", "#7a96b8", ox, 0, 1500, 700, -100);
  G.add(sheet(ox, -500, 500, -200, 700, 4, (x, z) => basinY(x, z), groundMat("vnBasin", "#b8a684", "#a89a7c", "#c8b694", `{ float rx = 2.2 * sin(p.y * 0.018) + 0.8 * sin(p.y * 0.047 + 1.3) + ${ox.toFixed(1)};
      float d = abs(p.x - rx); path = 1.0 - smoothstep(${(ROADW / 2 - 0.2).toFixed(2)}, ${(ROADW / 2 + 0.35).toFixed(2)}, d + 0.25 * (hbN(p * 0.6) - 0.5));
      float rut = (1.0 - smoothstep(0.08, 0.22, abs(d - 0.8))) * path; wet = 0.55 * rut; }`)));
  // far bluffs: a long line of low flat-topped hills (soft rises, a flat cap) 300-600 m off, grey-tan
  { const sh = sheet(ox, -1400, 1400, 330, 620, 12, (x, z) => { const k = (z - 330) / 290, top = 26 + 10 * Math.sin(x * 0.006) + 7 * Math.sin(x * 0.017 + 1.3); return basinY(x, 330) + Math.min(top, top * 1.6 * Math.sin(Math.min(1, k) * Math.PI * 0.5)); },
      groundMat("vnBluff", "#b0a088", "#9c8c78", "#c4b49c", `path = smoothstep(18.0, 30.0, vHbP.y) * 0.5;`));
    G.add(sh); }
  // sagebrush both sides of the road, thick near it, none on it
  const spots: [number, number, number, number][] = [];
  for (let i = 0; i < 2600; i++) { const z = -60 + rr(i + 11) * 420, side = rr(i + 2) > 0.5 ? 1 : -1, off = ROADW / 2 + 0.8 + Math.pow(rr(i + 5), 1.6) * 120, x = roadX(z) + side * off;
    spots.push([ox + x, basinY(x, z), z, 0.7 + 0.8 * rr(i + 9)]); }
  sage(G, spots, "B");
  noInk(G); return { group: G };
}

export type TownSet = { group: THREE.Group };
/** Main Street, 1916: a dirt street along x, a plank sidewalk on the north side, the Bank of Vernal (BANK) with its red pressed-brick
 *  front and buff brick sides, frame stores with false fronts either side of it, the post office across the street, rolling hills
 *  with sagebrush behind */
export function buildTown(): TownSet {
  const G = new THREE.Group(), ox = SET.town[0], rb = new Batch();
  skyCyl(G, "old", "#7a96b8", ox, 0, 1200, 600, -100);
  G.add(sheet(ox, -400, 400, -300, 400, 6, (x, z) => (z > 60 ? 0.03 * Math.pow(z - 60, 1.3) * (0.6 + 0.4 * Math.sin(x * 0.01)) : 0), groundMat("vnTownG", "#a8986e", "#98906a", "#b8a47e", `{ float st = 1.0 - smoothstep(${(STREET.w / 2).toFixed(1)}, ${(STREET.w / 2 + 0.8).toFixed(1)}, abs(p.y - ${STREET.z.toFixed(1)}) + 0.5 * (hbN(p * 0.4) - 0.5)); path = st; wet = 0.25 * st * smoothstep(0.55, 0.8, hbN(p * vec2(0.5, 2.0))); }`)));
  // the bank: a two-storey block, red pressed-brick front (the painted face), buff brick sides and back, a dark cornice and a parapet cap
  const B0 = BANK, bx = ox + B0.x, hw = B0.w / 2;
  { const side = lam("vnSideB", () => ({ map: rep(sideBrickTex(), 1, 1) }));
    rb.add(B(bx - hw, 0, B0.z, bx + hw, B0.h, B0.z + B0.d, 1), side);
    const f = new THREE.PlaneGeometry(B0.w, B0.h); f.rotateY(Math.PI); f.translate(bx, B0.h / 2, B0.z - 0.012); rb.add(f, lam("vnBankF", () => ({ map: bankFrontTex() })));
    const dk = M("vnCornice", "#5a2a20"), st = M("vnStone", "#d8cfbc");
    rb.add(B(bx - hw - 0.12, B0.h - 0.05, B0.z - 0.35, bx + hw + 0.12, B0.h + 0.3, B0.z + 0.4), dk);
    rb.add(B(bx - hw - 0.05, B0.h + 0.3, B0.z - 0.12, bx + hw + 0.05, B0.h + 0.42, B0.z + 0.3), st);
    rb.add(B(bx - hw - 0.04, 4.0 * 1.0, B0.z - 0.1, bx + hw + 0.04, 4.28, B0.z), st);
    // second-floor sills and lintels stand proud of the wall
    for (let i = 0; i < 4; i++) { const cx = bx + hw - (1.25 + i * 1.97); rb.add(B(cx - 0.5, 5.18, B0.z - 0.09, cx + 0.5, 5.3, B0.z), st);
      rb.add(B(cx - 0.54, 7.22, B0.z - 0.09, cx + 0.54, 7.42, B0.z), st); }
    // a stone step at the door
    rb.add(B(bx + hw - 3.45 - 1.5 - 0.1, 0, B0.z - 0.5, bx + hw - 3.45 + 0.1, 0.12, B0.z), st); }
  // the plank sidewalk along the north side of the street
  rb.add(B(ox - 60, 0, B0.z - 2.6, ox + 60, 0.14, B0.z), lam("vnWalk", () => ({ map: rep(planksHD(), 30, 1.4), color: "#a08868" })));
  // frame stores either side of the bank (false fronts: a square board front taller than the gable behind it)
  const store = (x: number, w: number, h: number, wall: string, trim: string, seed: number) => { const z = B0.z + 0.4, d = 12;
    rb.add(B(ox + x - w / 2, 0, z, ox + x + w / 2, h - 1.4, z + d), M("vnStoreW" + wall, wall));
    const f = new THREE.PlaneGeometry(w, h); f.rotateY(Math.PI); f.translate(ox + x, h / 2, z - 0.012); rb.add(f, lam("vnStoreF" + seed, () => ({ map: clapTex("vn" + seed, w, h, wall, trim, { door: true, doorX: 0.5, storeys: 2, win: 2 }) })));
    rb.add(B(ox + x - w / 2 - 0.1, h, z - 0.2, ox + x + w / 2 + 0.1, h + 0.25, z + 0.1), M("vnStoreT" + trim, trim)); };
  store(B0.x + hw + 4.0, 7.2, 6.2, "#c8b48e", "#6a4a3a", 1); store(B0.x + hw + 11.8, 7.6, 5.6, "#9ab0b8", "#efe8d8", 2); store(B0.x - hw - 3.9, 7.0, 5.8, "#d8ccb0", "#5a6a52", 3);
  store(B0.x - hw - 11.4, 7.4, 6.4, "#b88a6a", "#efe8d8", 4); store(B0.x + hw + 19.6, 7.2, 5.4, "#d8c89a", "#4a5a6a", 5); store(B0.x - hw - 19.2, 7.6, 5.8, "#a8b098", "#efe8d8", 6);
  // the post office across the street (a plain brick block, its front facing the bank)
  { const x = ox + PO.x, z = PO.z, w = PO.w, h = PO.h; rb.add(B(x - w / 2, 0, z - 10, x + w / 2, h, z), lam("vnSideB", () => ({ map: rep(sideBrickTex(), 1, 1) })));
    const f = new THREE.PlaneGeometry(w, h); f.translate(x, h / 2, z + 0.012); rb.add(f, lam("vnPoF", () => ({ map: clapTex("vnPo", w, h, "#b89a7a", "#efe8d8", { door: true, doorX: 0.5, storeys: 1, win: 2 }) }))); }
  // rolling hills behind the town, sagebrush on them
  { const spots: [number, number, number, number][] = []; for (let i = 0; i < 900; i++) { const x = (rr(i + 3) - 0.5) * 500, z = 40 + rr(i + 7) * 200; if (Math.abs(x) < 40 && z < 60) continue; spots.push([ox + x, z > 60 ? 0.03 * Math.pow(z - 60, 1.3) * (0.6 + 0.4 * Math.sin(x * 0.01)) : 0, z, 0.8 + rr(i) * 0.7]); } sage(G, spots, "T"); }
  rb.build(G, true);
  noInk(G); return { group: G };
}

export type RoomSet = { group: THREE.Group; lamp: THREE.PointLight; win: THREE.PointLight; plaster: THREE.MeshLambertMaterial; wain: THREE.MeshLambertMaterial };
/** one plain room: plaster walls over a plank wainscot (both recoloured per shot), a plank floor, a tall window in the +x wall
 *  (screen left), a pressed-tin coloured ceiling */
export function buildRoom(): RoomSet {
  const G = new THREE.Group(), ox = SET.room[0], W = ROOM.w, z0 = ROOM.z0, z1 = ROOM.z1, h = ROOM.h;
  const plaster = new THREE.MeshLambertMaterial({ color: "#d8ccb0" }), wain = new THREE.MeshLambertMaterial({ map: rep(planksHD(), 1, 0.4), color: "#6a4a30" }), floorM = lam("vnFloor", () => ({ map: rep(planksHD(), 3, 3), color: "#8a6a4a" }));
  const b = new Batch();
  b.add(boxGeo(V(ox - W / 2, h, z0), V(ox + W / 2, h + 0.1, z1), 0, true), new THREE.MeshBasicMaterial({ color: "#c8c0ae" }));
  b.add(B(ox - W / 2, -0.1, z0, ox + W / 2, 0, z1), floorM);
  b.add(B(ox - W / 2, 0, z1, ox + W / 2, h, z1 + 0.1), plaster); b.add(B(ox - W / 2 - 0.1, 0, z0, ox - W / 2, h, z1), plaster); b.add(B(ox + W / 2, 0, z0, ox + W / 2 + 0.1, h, z1), plaster);
  b.add(B(ox - W / 2, 0, z1 - 0.04, ox + W / 2, 1.0, z1), wain); b.add(B(ox - W / 2, 0, z0, ox - W / 2 + 0.04, 1.0, z1), wain); b.add(B(ox + W / 2 - 0.04, 0, z0, ox + W / 2, 1.0, z1), wain);
  b.add(B(ox - W / 2, 1.0, z1 - 0.06, ox + W / 2, 1.06, z1), M("vnRail", "#4a3424")); b.add(B(ox - W / 2, 1.0, z0, ox - W / 2 + 0.06, 1.06, z1), M("vnRail", "#4a3424")); b.add(B(ox + W / 2 - 0.06, 1.0, z0, ox + W / 2, 1.06, z1), M("vnRail", "#4a3424"));
  // the window in the +x wall: a frame, a tall two-sash window, bright glass
  for (const wz of [0.4]) { b.add(B(ox + W / 2 - 0.06, 1.1, wz - 0.65, ox + W / 2 - 0.02, 2.75, wz + 0.65), M("vnWinF", "#efe8d8"));
    const gl = new THREE.PlaneGeometry(1.1, 1.45); gl.rotateY(-Math.PI / 2); gl.translate(ox + W / 2 - 0.07, 1.92, wz); b.add(gl, new THREE.MeshBasicMaterial({ color: new THREE.Color(1.1, 1.15, 1.2) }));
    b.add(B(ox + W / 2 - 0.1, 1.9, wz - 0.55, ox + W / 2 - 0.07, 1.96, wz + 0.55), M("vnWinF", "#efe8d8")); }
  b.build(G, true);
  const lamp = new THREE.PointLight("#ffe8c8", 3, 10, 1.4); lamp.position.set(ox, 2.6, 0.8); G.add(lamp);
  const win = new THREE.PointLight("#e8f0ff", 5, 12, 1.2); win.position.set(ox + W / 2 - 0.8, 2.0, 0.4); G.add(win);
  noInk(G); return { group: G, lamp, win, plaster, wain };
}
