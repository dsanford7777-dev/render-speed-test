// The Yerkes sets (place.ts says where). Built to the background rules: sets carry no ink line (NOINK), the ground is shaded per
// pixel in world space (soft value noise and worn setts, no tiled bitmap), skies are closed, every post reaches the ground,
// nothing floats, water is never one flat colour (ripples, glints, the sky's sheen, moving).
import * as THREE from "three";
import { Batch, boxGeo, V, lam } from "../bridge/build";
import { planksHD, stoneHD, facadeHD, roofHD } from "../bridge/paint";
import { M, noInk, shadowAll } from "../frozen/fsets";
import { NOINK } from "../bridge/ink";
import { SET, BLK, PRISON, CHI, QUAY, LOTS, WAL, ROOM, EASEL, TABLE, CELLBED, BENCH, TUN, STA } from "./place";
import { rep, skyTex, SkyKind, signTex, windowTex, paintingTex, ringTex, tileTex, litWinTex, nameBoardTex, lotsFrontTex, paperEdgeTex } from "./cpaint";

const B = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, tile = 0) => boxGeo(V(Math.min(x0, x1), Math.min(y0, y1), Math.min(z0, z1)), V(Math.max(x0, x1), Math.max(y0, y1), Math.max(z0, z1)), tile);
const lin = (h: string) => { const c = new THREE.Color(h); return `vec3(${c.r.toFixed(4)}, ${c.g.toFixed(4)}, ${c.b.toFixed(4)})`; };
const NOISE = `float sgH(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float sgN(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(sgH(i), sgH(i + vec2(1.0, 0.0)), f.x), mix(sgH(i + vec2(0.0, 1.0)), sgH(i + vec2(1.0, 1.0)), f.x), f.y); }
float sgF(vec2 p){ mat2 R = mat2(0.8, -0.6, 0.6, 0.8); float n = 0.5 * sgN(p); p = R * p * 2.3 + 7.1; n += 0.3 * sgN(p); p = R * p * 2.3 + 3.7; n += 0.2 * sgN(p); return n; }`;

/** street ground: a base colour mottled by soft value noise; with setts, rows of small worn stones drawn per pixel (each stone
 *  its own shade, soft dark joints that fade out with distance so they never alias into stripes) */
const groundMat = (key: string, base: string, setts: boolean) => { const m = lam(key, () => ({ color: base }));
  m.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vSgP;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvSgP = (modelMatrix * vec4(transformed, 1.0)).xyz;");
    sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vSgP;\n" + NOISE).replace("#include <color_fragment>", `#include <color_fragment>
  { vec2 p = vSgP.xz; float n = sgF(p * 0.18), n2 = sgF(p * 1.3 + 4.0);
    diffuseColor.rgb *= 0.86 + 0.22 * n + 0.08 * n2;
    ${setts ? `vec2 q = vec2(p.x / 0.22, p.y / 0.14); q.x += 0.5 * mod(floor(q.y), 2.0); vec2 c = floor(q), f = fract(q);
    float w = fwidth(q.x) + fwidth(q.y), fade = 1.0 - smoothstep(0.25, 0.7, w);
    float edge = smoothstep(0.0, 0.12 + w, f.x) * smoothstep(0.0, 0.12 + w, 1.0 - f.x) * smoothstep(0.0, 0.16 + w, f.y) * smoothstep(0.0, 0.16 + w, 1.0 - f.y);
    float sh = 0.9 + 0.2 * sgH(c);
    diffuseColor.rgb *= mix(1.0, (0.72 + 0.28 * edge) * sh, fade);` : ""}
  }`); };
  return m; };

/** moving water: the river's own colour, soft swells and fine ripples in world space, sun glints, the sky's sheen at a grazing
 *  view; uT is the time in seconds */
export const WATERU = { uT: { value: 0 } };
const waterMat = (deep: string, sheen: string) => { const m = new THREE.MeshLambertMaterial({ color: deep });
  m.onBeforeCompile = (sh) => { sh.uniforms.uT = WATERU.uT;
    sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vSgP;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvSgP = (modelMatrix * vec4(transformed, 1.0)).xyz;");
    sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nuniform float uT; varying vec3 vSgP;\n" + NOISE).replace("#include <color_fragment>", `#include <color_fragment>
  { vec2 p = vSgP.xz; float t = uT;
    float sw = sgF(vec2(p.x * 0.08 + t * 0.05, p.y * 0.2)), rp = sgF(vec2(p.x * 0.9 - t * 0.6, p.y * 1.6 + t * 0.2));
    float w = fwidth(p.x * 0.9) + fwidth(p.y * 1.6), fine = 1.0 - smoothstep(0.3, 1.0, w);
    vec3 V = normalize(cameraPosition - vSgP); float graze = pow(1.0 - abs(V.y), 3.0);
    diffuseColor.rgb = mix(diffuseColor.rgb * (0.85 + 0.3 * sw), ${lin(sheen)}, 0.45 * graze + 0.12 * sw);
    float crest = smoothstep(0.62, 0.78, rp) * fine; diffuseColor.rgb = mix(diffuseColor.rgb, ${lin(sheen)} * 1.15, 0.35 * crest);
    float gl = smoothstep(0.8, 0.9, sgF(vec2(p.x * 2.1 + t * 0.4, p.y * 6.0 - t * 0.3))) * fine; diffuseColor.rgb += vec3(0.25) * gl;
  }`); };
  m.userData.noShadow = true; return m; };

/** a sky all the way round with a lid in its top colour (skies are closed); mirrored repeat, an even number of times */
const skyCyl = (G: THREE.Object3D, kind: SkyKind, top: string, x: number, z: number, r: number, h: number, y0: number) => {
  const tx = skyTex(kind).clone(); tx.wrapS = THREE.MirroredRepeatWrapping; tx.repeat.set(4, 1); tx.needsUpdate = true;
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 64, 1, true), new THREE.MeshBasicMaterial({ map: tx, side: THREE.BackSide, fog: false, depthWrite: false }));
  m.position.set(x, y0 + h / 2, z); m.layers.set(NOINK); m.renderOrder = -6;
  const lid = new THREE.Mesh(new THREE.CircleGeometry(r, 64), new THREE.MeshBasicMaterial({ color: new THREE.Color(top), fog: false, depthWrite: false, side: THREE.DoubleSide }));
  lid.rotation.x = Math.PI / 2; lid.position.y = h / 2 - 0.5; lid.renderOrder = -5; lid.layers.set(NOINK); m.add(lid); G.add(m); return m; };
/** a flat textured face (a building front, a sign) facing -z (toward the cameras) */
const face = (G: THREE.Object3D, tex: THREE.Texture, x: number, y: number, z: number, w: number, h: number, key: string, basic = false) => {
  const mat = basic ? new THREE.MeshBasicMaterial({ map: tex }) : lam(key, () => ({ map: tex }));
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.rotation.y = Math.PI; m.position.set(x, y, z); G.add(m); return m; };
const cyl = (rt: number, rb: number, h: number, n = 16) => new THREE.CylinderGeometry(rt, rb, h, n);
const at = (g: THREE.BufferGeometry, x: number, y: number, z: number, rx = 0, rz = 0) => { g.rotateX(rx); g.rotateZ(rz); g.translate(x, y, z); return g; };

// =====================================================================================================================
export type BlockKey = "prison" | "chi" | "quay" | "lots" | "waldorf";
export type StreetSet = { group: THREE.Group; blocks: Record<BlockKey, THREE.Group>; elCar: THREE.Group; streetCar: THREE.Group };
export function buildStreet(): StreetSet {
  const G = new THREE.Group();
  const blocks = { prison: new THREE.Group(), chi: new THREE.Group(), quay: new THREE.Group(), lots: new THREE.Group(), waldorf: new THREE.Group() } as Record<BlockKey, THREE.Group>;
  for (const g of Object.values(blocks)) G.add(g);
  const stone = lam("ykStone", () => ({ map: rep(stoneHD("ykStoneHD"), 1, 1), color: "#d2c8b6" }));
  const iron = M("ykIron", "#3a4048"), ironG = M("ykIronG", "#45504a");
  const plane = (R: THREE.Object3D, x0: number, x1: number, z0: number, z1: number, mat: THREE.Material, y = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0), mat); m.rotation.x = -Math.PI / 2; m.position.set((x0 + x1) / 2, y, (z0 + z1) / 2); m.receiveShadow = true; R.add(m); return m; };
  const kerb = (rb: Batch, x0: number, x1: number, z0: number, z1: number) => rb.add(B(x0, 0, z0, x1, 0.15, z1), M("ykKerb", "#b8b2a6"));
  const lamp = (rb: Batch, R: THREE.Object3D, x: number, z: number, lit: boolean) => { rb.add(at(cyl(0.07, 0.1, 4.2, 10), x, 2.1, z), iron); rb.add(at(cyl(0.16, 0.12, 0.12, 10), x, 4.25, z), iron);
    const gl = new THREE.Mesh(new THREE.SphereGeometry(0.22, 14, 10), new THREE.MeshBasicMaterial({ color: lit ? "#ffe6a8" : "#e8e4d8" })); gl.position.set(x, 4.5, z); R.add(gl); };

  // ---- PRISON: Eastern State's front, a long stone wall with battlements, the gatehouse with its towers and the gate ----
  { const R = blocks.prison, ox = BLK.PRISON, rb = new Batch(), P = PRISON;
    skyCyl(R, "philly", "#5a8ac4", ox, 0, 260, 220, -20);
    plane(R, ox - 250, ox + 250, -250, P.z, groundMat("ykGrP", "#a09a8c", true));
    plane(R, ox - 250, ox + 250, P.z, 250, groundMat("ykGrP2", "#8a8478", false), -0.02);
    kerb(rb, ox - 120, ox + 120, P.z - 6, P.z - 5.8);
    plane(R, ox - 120, ox + 120, P.z - 5.8, P.z, groundMat("ykPave", "#b8b0a2", false), 0.15);
    const wall = (x0: number, x1: number, z0: number, z1: number, h: number) => { rb.add(B(ox + x0, 0, z0, ox + x1, h, z1, 3), stone);
      for (let x = x0; x < x1 - 0.6; x += 2.4) rb.add(B(ox + x, h, z0, ox + Math.min(x + 1.4, x1), h + 1.1, z1, 3), stone); };
    wall(-P.len, -P.houseW / 2 - P.towerW, P.z, P.z + 2, P.h);
    wall(P.houseW / 2 + P.towerW, P.len, P.z, P.z + 2, P.h);
    wall(-P.houseW / 2, P.houseW / 2, P.z - 1.5, P.z + 8, P.houseH);
    for (const s of [-1, 1]) wall(s > 0 ? P.houseW / 2 : -P.houseW / 2 - P.towerW, s > 0 ? P.houseW / 2 + P.towerW : -P.houseW / 2, P.z - 2.5, P.z + 6, P.towerH);
    // the gate: two tall plank leaves with iron straps in a deep stone reveal, a pointed stone arch over them
    const gw = P.gateW, gh = P.gateH, zf = P.z - 1.5, wood = lam("ykGateW", () => ({ map: rep(planksHD(), 1, 2), color: "#6a4a30" }));
    rb.add(B(ox - gw / 2, 0, zf + 0.6, ox + gw / 2, gh, zf + 0.7), wood);
    for (const y of [1.2, 3.0, 4.8]) rb.add(B(ox - gw / 2, y, zf + 0.55, ox + gw / 2, y + 0.14, zf + 0.6), iron);
    rb.add(B(ox - 0.03, 0, zf + 0.55, ox + 0.03, gh, zf + 0.6), iron);
    for (const s of [-1, 1]) rb.add(B(ox + s * gw / 2, 0, zf - 0.05, ox + s * (gw / 2 + 0.5), gh + 0.6, zf + 0.6), M("ykStoneDk", "#b4aa98"));
    rb.add(B(ox - gw / 2 - 0.5, gh, zf - 0.05, ox + gw / 2 + 0.5, gh + 0.7, zf + 0.6), M("ykStoneDk", "#b4aa98"));
    // the name over the gate (switched on in the shots that say it)
    face(R, signTex("EASTERN STATE", "PENITENTIARY", "#2a2a2e", "#ece6d2", 1536, 420), ox, gh + 2.2, zf - 0.08, 7.2, 7.2 * 420 / 1536, "ykPrSign");
    for (const s of [-1, 1]) lamp(rb, R, ox + s * 6, P.z - 6.4, false);
    rb.build(R, true); }

  // ---- CHI: a Chicago street: brick blocks, the elevated Loop's steel structure along the street, a street-railway car ----
  const elCar = new THREE.Group(), streetCar = new THREE.Group();
  { const R = blocks.chi, ox = BLK.CHI, rb = new Batch();
    skyCyl(R, "chicago", "#4c80c0", ox, 0, 260, 220, -20);
    plane(R, ox - 250, ox + 250, -250, CHI.backZ - 5, groundMat("ykGrC", "#8e8678", true));
    plane(R, ox - 250, ox + 250, CHI.backZ - 5, 250, groundMat("ykPaveC", "#b2aa9c", false), 0.15);
    kerb(rb, ox - 120, ox + 120, CHI.backZ - 5.2, CHI.backZ - 5);
    // the brick blocks behind (different heights and colours, windows painted by facadeHD), with cornices
    const cols = ["#9a4a32", "#a8724e", "#7e3c2c", "#b08a62", "#8a5a3a", "#9a4a32", "#a8724e", "#7e3c2c"];
    let x = -100; let k = 0; while (x < 100) { const w = 18 + (k % 3) * 6, h = 16 + ((k * 7) % 4) * 4;
      rb.add(B(ox + x, 0, CHI.backZ, ox + x + w, h, CHI.backZ + 18), M("ykBlk" + (k % 5), cols[k % cols.length]));
      face(R, facadeHD("ykChi" + (k % 4), w, h, { wall: cols[k % cols.length], shutter: "#3a3a3a", brick: true, door: true }), ox + x + w / 2, h / 2, CHI.backZ - 0.02, w, h, "ykChiF" + (k % 4));
      rb.add(B(ox + x - 0.3, h, CHI.backZ - 0.5, ox + x + w + 0.3, h + 0.7, CHI.backZ + 18), M("ykCornice", "#5a4a3e"));
      x += w; k++; }
    // the elevated: steel columns in pairs every span (each to the ground on a footing), cross girders, two plate girders, ties
    const zc = CHI.elZ, y = CHI.elY;
    for (let xx = -108; xx <= 108; xx += CHI.span) for (const s of [-1, 1]) { rb.add(B(ox + xx - 0.22, 0, zc + s * 2.4 - 0.22, ox + xx + 0.22, y - 0.6, zc + s * 2.4 + 0.22), ironG); rb.add(B(ox + xx - 0.4, 0, zc + s * 2.4 - 0.4, ox + xx + 0.4, 0.3, zc + s * 2.4 + 0.4), M("ykFoot", "#a8a296"));
      rb.add(B(ox + xx - 0.25, y - 1.3, zc - 2.7, ox + xx + 0.25, y - 0.6, zc + 2.7), ironG);
      rb.add(new THREE.BufferGeometry().copy(at(new THREE.BoxGeometry(0.1, 2.0, 0.1), ox + xx, y - 1.55, zc + s * 2.0, 0, s * 0.7)), ironG); }
    for (const s of [-1, 1]) rb.add(B(ox - 110, y - 1.4, zc + s * 1.6 - 0.15, ox + 110, y - 0.1, zc + s * 1.6 + 0.15), ironG);
    rb.add(B(ox - 110, y - 0.1, zc - 1.9, ox + 110, y, zc + 1.9), M("ykTies", "#4a3a2c"));
    for (const s of [-1, 1]) rb.add(B(ox - 110, y, zc + s * 0.72 - 0.04, ox + 110, y + 0.12, zc + s * 0.72 + 0.04), iron);
    // the street railway's rails in the roadway
    for (const s of [-1, 1]) rb.add(B(ox - 200, 0, CHI.carZ + s * 0.72 - 0.04, ox + 200, 0.03, CHI.carZ + s * 0.72 + 0.04), M("ykRail", "#6a6a6e"));
    for (const xx of [-40, 0, 40]) lamp(rb, R, ox + xx, CHI.backZ - 5.6, false);
    rb.build(R, true);
    // an elevated car (a wooden car, maroon with a cream window band, a clerestory roof), posed by the world along the deck
    const cb = new Batch(), body = M("ykElBody", "#7a2e26"), band = M("ykElBand", "#e8dcc0"), roofM = M("ykElRoof", "#3a3434"), glass = M("ykGlass", "#6a7a8a");
    cb.add(B(-7, 0.5, -1.3, 7, 2.9, 1.3), body); cb.add(B(-7.02, 1.5, -1.32, 7.02, 2.4, 1.32), band);
    for (let i = -6; i <= 5; i++) cb.add(B(i + 0.15, 1.6, -1.34, i + 0.85, 2.3, 1.34), glass);
    cb.add(B(-7.2, 2.9, -1.45, 7.2, 3.05, 1.45), roofM); cb.add(B(-6, 3.05, -0.7, 6, 3.45, 0.7), roofM);
    for (const s of [-1, 1]) cb.add(B(s * 5 - 1, 0.0, -1.0, s * 5 + 1, 0.5, 1.0), iron);
    cb.build(elCar, true); R.add(elCar);
    // a street-railway car: a cable-car grip car style trailer, yellow with a green band
    const sb = new Batch(), sbody = M("ykScBody", "#d8a838"), sband = M("ykScBand", "#3a6a4a");
    sb.add(B(-4.5, 0.35, -1.15, 4.5, 2.6, 1.15), sbody); sb.add(B(-4.52, 0.35, -1.17, 4.52, 0.9, 1.17), sband);
    for (let i = -4; i <= 3; i++) sb.add(B(i + 0.12, 1.35, -1.18, i + 0.88, 2.2, 1.18), glass);
    sb.add(B(-4.8, 2.6, -1.3, 4.8, 2.75, 1.3), roofM);
    // the ends: two front windows, a sign board over them, an open platform with its dash panel and a headlamp
    for (const e of [-1, 1]) { const xe = e * 4.5, xo = e * 4.53, lo = Math.min(xe, xo), hi = Math.max(xe, xo);
      for (const zz of [-0.55, 0.55]) sb.add(B(lo, 1.35, zz - 0.4, hi, 2.2, zz + 0.4), glass);
      sb.add(B(lo, 2.27, -0.7, hi + 0.0, 2.52, 0.7), M("ykScSign", "#2a2a2a"));
      const px = e * 5.15, plo = Math.min(xe, px), phi = Math.max(xe, px);
      sb.add(B(plo, 0.35, -1.05, phi, 0.5, 1.05), iron);
      sb.add(B(Math.min(px, px - e * 0.06), 0.5, -1.05, Math.max(px, px - e * 0.06), 1.3, 1.05), sband);
      for (const zz of [-1.0, 1.0]) sb.add(B(Math.min(px, xe) , 1.3, zz - 0.04, Math.max(px, xe), 2.6, zz + 0.04), iron);
      const hl = new THREE.CylinderGeometry(0.14, 0.14, 0.08, 16); hl.rotateZ(Math.PI / 2); hl.translate(px + e * 0.04, 1.05, 0); sb.add(hl, M("ykScLamp", "#fff2c0")); }
 sb.add(B(-3.8, 2.75, -0.6, 3.8, 3.05, 0.6), roofM);
    for (const s of [-1, 1]) for (const zz of [-0.72, 0.72]) { const w = new THREE.CylinderGeometry(0.35, 0.35, 0.1, 18); w.rotateX(Math.PI / 2); w.translate(s * 3, 0.35, zz); sb.add(w, iron); }
    sb.build(streetCar, true); R.add(streetCar); }

  // ---- QUAY: a stone quay, the water, a steamship alongside (black hull, red boot-top, white decks, two buff funnels) ----
  { const R = blocks.quay, ox = BLK.QUAY, rb = new Batch(), e = QUAY.edge;
    skyCyl(R, "philly", "#5a8ac4", ox, 0, 300, 220, -20);
    plane(R, ox - 280, ox + 280, -280, e, groundMat("ykGrQ", "#a09888", true));
    rb.add(B(ox - 280, QUAY.waterY - 3, e - 0.6, ox + 280, 0, e), stone);
    const wat = plane(R, ox - 300, ox + 300, e, 300, waterMat("#3e5a5e", "#a8bcc8"), QUAY.waterY); wat.receiveShadow = false;
    const zs = QUAY.ship, L = QUAY.shipL / 2, hull = M("ykHull", "#1e1e22"), boot = M("ykBoot", "#9a2a22"), white = M("ykWhite", "#ece8dc"), buff = M("ykBuff", "#c89a52");
    rb.add(B(ox - L, QUAY.waterY - 1, zs, ox + L, 7.0, zs + 15), hull);
    rb.add(B(ox - L - 0.02, QUAY.waterY - 0.3, zs - 0.02, ox + L + 0.02, QUAY.waterY + 0.5, zs + 15.02), boot);
    rb.add(B(ox - L + 0.5, 6.6, zs - 0.03, ox + L - 0.5, 6.9, zs), white);
    for (let i = -L + 3; i < L - 3; i += 2.2) { const ph = new THREE.CircleGeometry(0.22, 14); ph.rotateY(Math.PI); ph.translate(ox + i, 5.4, zs - 0.03); rb.add(ph, M("ykPort", "#c8d0d8")); }
    rb.add(B(ox - 26, 7.0, zs + 2, ox + 26, 10.5, zs + 13), white); rb.add(B(ox - 14, 10.5, zs + 3, ox + 14, 13.2, zs + 12), white);
    for (let i = -24; i < 24; i += 2) rb.add(B(ox + i + 0.3, 8.0, zs + 1.97, ox + i + 1.3, 9.2, zs + 2), M("ykShipWin", "#3a4a5a"));
    for (const fx of [-8, 8]) { rb.add(at(cyl(2.0, 2.2, 13, 20), ox + fx, 13.2 + 6.5, zs + 7.5), buff); rb.add(at(cyl(2.05, 2.05, 2.2, 20), ox + fx, 13.2 + 12, zs + 7.5), hull); }
    for (const mx of [-38, 38]) rb.add(at(cyl(0.25, 0.32, 22, 10), ox + mx, 7 + 11, zs + 7.5), M("ykMast", "#6a4a30"));
    // the gangway from the quay up to the hull's door, rails both sides
    const gx = ox + 6; rb.add(new THREE.BufferGeometry().copy(at(new THREE.BoxGeometry(1.2, 0.12, 2.6), gx, 0, 3.3, -0.0, 0)), M("ykGang", "#7a5a3a"));
    { const gw = new THREE.BoxGeometry(1.2, 0.12, 5.2); gw.rotateX(-0.7); gw.translate(gx, 1.7, e + 1.4); rb.add(gw, M("ykGang", "#7a5a3a")); }
    for (const bx of [-30, -12, 22, 40]) { rb.add(at(cyl(0.28, 0.32, 0.7, 12), ox + bx, 0.35, e - 1.0), iron); rb.add(at(cyl(0.38, 0.38, 0.12, 12), ox + bx, 0.75, e - 1.0), iron); }
    rb.build(R, true); }

  // ---- LOTS: the Thames at Chelsea, the near embankment and its parapet, Lots Road power station on the far bank ----
  { const R = blocks.lots, ox = BLK.LOTS, rb = new Batch(), n = LOTS.near, fb = LOTS.far;
    skyCyl(R, "london", "#7a8ea8", ox, 60, 420, 300, -40);
    plane(R, ox - 400, ox + 400, -400, n, groundMat("ykGrL", "#a49c8c", true));
    plane(R, ox - 400, ox + 400, fb, 480, groundMat("ykGrL2", "#8e887c", true));
    rb.add(B(ox - 400, LOTS.waterY - 3, n - 0.6, ox + 400, 0, n), stone);
    rb.add(B(ox - 400, 0, n - 0.7, ox + 400, 1.0, n - 0.1), stone);
    rb.add(B(ox - 400, LOTS.waterY - 3, fb, ox + 400, 0, fb + 0.6), stone);
    const wat = plane(R, ox - 420, ox + 420, n - 0.1, fb + 0.1, waterMat("#4a5a52", "#b8c4c8"), LOTS.waterY); wat.receiveShadow = false;
    // the power station: a long brick hall, tall round-headed windows (facadeHD), a slate roof in two pitches, four chimneys
    const z0 = LOTS.st, w = LOTS.w / 2, h = LOTS.h, brickC = "#8a4632";
    rb.add(B(ox - w, 0, z0, ox + w, h, z0 + LOTS.d), M("ykLotsB", brickC));
    face(R, lotsFrontTex(), ox, h / 2, z0 - 0.03, LOTS.w, h, "ykLotsFM");
    for (const s of [-1, 1]) { const rf = new THREE.BoxGeometry(LOTS.w + 1, 0.5, LOTS.d / 2 * 1.16); rf.rotateX(s * 0.5); rf.translate(ox, h + 4.6, z0 + LOTS.d / 2 + s * (LOTS.d / 4)); rb.add(rf, lam("ykSlate", () => ({ map: rep(roofHD("#4a4e58", true), 8, 2), color: "#7a7e88" }))); }
    for (const s of [-1, 1]) rb.add(B(ox + s * w - 0.01, h, z0, ox + s * w + 0.01, h + 9.6, z0 + LOTS.d), M("ykLotsB", brickC));
    for (const cx of [-45, -15, 15, 45]) { rb.add(at(cyl(2.6, 3.4, LOTS.chimH, 24), ox + cx, LOTS.chimH / 2, z0 + LOTS.d / 2), lam("ykChim", () => ({ map: rep(facadeHD("ykChimB", 4, 4, { wall: brickC, shutter: "#333", brick: true }), 3, 14), color: "#c8b0a0" })));
      rb.add(at(cyl(2.75, 2.75, 3, 24), ox + cx, LOTS.chimH - 1.5, z0 + LOTS.d / 2), M("ykChimTop", "#2a2624")); }
    // the station's own forecourt on its bank (the camera's ground for the close shots) and a door
    face(R, signTex("LOTS ROAD", "POWER STATION", "#2a3a34", "#ece6d2", 1536, 420), ox, 9.5, z0 - 0.06, 10, 10 * 420 / 1536, "ykLotsSign");
    for (const xx of [-30, 30]) lamp(rb, R, ox + xx, n - 2.4, false);
    rb.build(R, true); }

  // ---- WALDORF: the Waldorf-Astoria's front at night: a tall brick-and-stone front with lit windows, a canopy, its name ----
  { const R = blocks.waldorf, ox = BLK.WALDORF, rb = new Batch(), z = WAL.z;
    skyCyl(R, "night", "#0e1430", ox, 0, 260, 220, -20);
    plane(R, ox - 250, ox + 250, -250, z - 6, groundMat("ykGrW", "#4a4a50", true));
    plane(R, ox - 250, ox + 250, z - 6, 250, groundMat("ykPaveW", "#6a6a70", false), 0.15);
    kerb(rb, ox - 120, ox + 120, z - 6.2, z - 6);
    rb.add(B(ox - WAL.w / 2, 0, z, ox + WAL.w / 2, WAL.h, z + 30), M("ykWalB", "#7a5a4a"));
    rb.add(B(ox - WAL.w / 2, 0, z - 0.3, ox + WAL.w / 2, 5.2, z), M("ykWalStone", "#b8ae9c"));
    for (let f = 0; f < 11; f++) rb.add(B(ox - WAL.w / 2, 7 + f * 3.8 - 0.15, z - 0.12, ox + WAL.w / 2, 7 + f * 3.8, z), M("ykWalCourse", "#a89a86"));
    const lit = new THREE.MeshBasicMaterial({ map: litWinTex() }), dark = M("ykWalDark", "#2a2e3e");
    let s = 3; const rr = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
    for (let f = 0; f < 11; f++) for (let i = 0; i < 16; i++) { const wx = ox - WAL.w / 2 + 2.6 + i * 4.3, wy = 8.6 + f * 3.8;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 2.0), rr() > 0.45 ? lit : dark); m.rotation.y = Math.PI; m.position.set(wx, wy, z - 0.05); R.add(m); }
    // the entrance: a lit doorway under a canopy on posts
    const door = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 3.6), new THREE.MeshBasicMaterial({ color: "#e8c890" })); door.rotation.y = Math.PI; door.position.set(ox, 1.8, z - 0.32); R.add(door);
    rb.add(B(ox - 4, 4.2, z - 5.2, ox + 4, 4.5, z - 0.3), M("ykCanopy", "#3a2a22"));
    for (const sx of [-1, 1]) rb.add(B(ox + sx * 3.8 - 0.08, 0, z - 5.1, ox + sx * 3.8 + 0.08, 4.2, z - 4.9), M("ykBrass", "#b8964a"));
    face(R, signTex("WALDORF-ASTORIA", "", "#2a2420", "#f2dca0", 1536, 300), ox, 5.6, z - 0.34, 9.6, 9.6 * 300 / 1536, "ykWalSign", true);
    for (const xx of [-14, 14]) lamp(rb, R, ox + xx, z - 6.6, true);
    rb.build(R, true); }
  noInk(G); shadowAll(G);
  G.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh && (m.material as THREE.Material).userData?.noShadow) m.castShadow = false; });
  return { group: G, blocks, elCar, streetCar };
}

// =====================================================================================================================
export type RoomKind = "broker" | "court" | "cell" | "office" | "auction";
export type RoomSet = { group: THREE.Group; dress: Record<RoomKind, THREE.Group>; win: THREE.PointLight; lamp: THREE.PointLight; stack: THREE.Mesh[] };
export function buildRoom(): RoomSet {
  const G = new THREE.Group(), ox = SET.room[0], { w, z0, z1, h } = ROOM;
  const dress = { broker: new THREE.Group(), court: new THREE.Group(), cell: new THREE.Group(), office: new THREE.Group(), auction: new THREE.Group() } as Record<RoomKind, THREE.Group>;
  for (const g of Object.values(dress)) G.add(g);
  const floorM = lam("ykRmFloor", () => ({ map: planksHD(), color: "#8a7458" })), oak = lam("ykRmOak", () => ({ map: planksHD(), color: "#6a4630" })), darkOak = lam("ykRmDark", () => ({ map: planksHD(), color: "#4a3224" }));
  const walls = (bb: Batch, wallM: THREE.Material, ceil: THREE.Material, wains: THREE.Material | null = darkOak, floor: THREE.Material = floorM) => { bb.add(B(ox - w, -0.1, z0, ox + w, 0, z1, 2), floor); bb.add(boxGeo(V(ox - w, h, z0), V(ox + w, h + 0.1, z1), 0, true), ceil); bb.add(B(ox - w, 0, z1, ox + w, h, z1 + 0.15, 2), wallM); for (const sx of [-1, 1]) bb.add(B(ox + sx * w, 0, z0, ox + sx * (w + 0.15), h, z1, 2), wallM); bb.add(B(ox - w, 0, z0 - 0.15, ox + w, h, z0), wallM);
    if (wains) bb.add(B(ox - w, 0, z1 - 0.04, ox + w, 0.9, z1), wains); };
  const windowAt = (R: THREE.Group, rb: Batch, wx: number, wy = 1.95, wd = 1.4, ht = 1.8) => { const trim = M("ykTrim", "#efe8d8");
    const wn = new THREE.Mesh(new THREE.PlaneGeometry(wd, ht), new THREE.MeshBasicMaterial({ map: windowTex(), color: new THREE.Color(1.12, 1.12, 1.12) })); wn.rotation.y = Math.PI; wn.position.set(ox + wx, wy, z1 - 0.04); R.add(wn);
    rb.add(B(ox + wx - wd / 2 - 0.08, wy - ht / 2 - 0.08, z1 - 0.1, ox + wx + wd / 2 + 0.08, wy - ht / 2, z1 - 0.02), trim); };
  // ---- the broker's office (Philadelphia, 1871): green-grey walls, a window, a tall wooden counter-desk at the left ----
  { const R = dress.broker, rb = new Batch(); walls(rb, M("ykBrWall", "#9aa88e"), M("ykBrCeil", "#e8e4d4"));
    windowAt(R, rb, 2.6); rb.build(R, true); }
  // ---- the courtroom: dark panelled walls, the judge's raised bench across the back ----
  { const R = dress.court, rb = new Batch(); walls(rb, lam("ykCtWall", () => ({ map: rep(planksHD(), 2, 1), color: "#6a4a34" })), M("ykCtCeil", "#d8d0bc"), null);
    rb.add(B(ox + BENCH.x - BENCH.w / 2, 0, BENCH.z, ox + BENCH.x + BENCH.w / 2, BENCH.y, z1 - 0.2), oak);
    rb.add(B(ox + BENCH.x - BENCH.w / 2 - 0.05, BENCH.y, BENCH.z - 0.08, ox + BENCH.x + BENCH.w / 2 + 0.05, BENCH.y + 0.08, z1 - 0.2), darkOak);
    rb.add(B(ox + BENCH.x - BENCH.w / 2, 0, z1 - 0.2, ox + BENCH.x + BENCH.w / 2, BENCH.y + 0.4, z1 - 0.05), darkOak);
    rb.build(R, true); }
  // ---- the cell: whitewashed stone, a low vaulted ceiling with the skylight, an iron bed along the back wall, a stool ----
  { const R = dress.cell, rb = new Batch(), lime = lam("ykCellW", () => ({ map: rep(stoneHD("ykCellHD", ["#e2ddd2", "#d8d2c6", "#e8e4da", "#d2ccc0"], "#bab2a4"), 2, 1), color: "#ffffff" }));
    walls(rb, lime, M("ykCellCeil", "#d8d4ca"), null, M("ykCellFloor", "#9a948a"));
    const sky = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.9), new THREE.MeshBasicMaterial({ color: "#f4f6f8" })); sky.rotation.x = Math.PI / 2; sky.position.set(ox, h - 0.01, 1.2); R.add(sky);
    const bx = ox + CELLBED.x, bz = CELLBED.z, L = CELLBED.l / 2, W2 = CELLBED.w / 2, ironC = M("ykIronC", "#3a3a40");
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) rb.add(B(bx + sx * L - 0.025, 0, bz + sz * W2 - 0.025, bx + sx * L + 0.025, CELLBED.y + (sx > 0 ? 0.4 : 0.2), bz + sz * W2 + 0.025), ironC);
    rb.add(B(bx - L, CELLBED.y - 0.05, bz - W2, bx + L, CELLBED.y, bz + W2), ironC);
    rb.add(B(bx - L + 0.02, CELLBED.y, bz - W2 + 0.02, bx + L - 0.02, CELLBED.y + 0.1, bz + W2 - 0.02), M("ykTick", "#b8a888"));
    rb.add(B(bx - L + 0.02, CELLBED.y + 0.1, bz - W2 - 0.01, bx, CELLBED.y + 0.14, bz + W2), M("ykCellBl", "#6a6660"));
    rb.add(B(ox - 1.6, 0, 2.9, ox - 1.2, 0.45, 3.3), oak);
    rb.build(R, true); }
  // ---- the London office (1905): deep red walls, a window, the table where the papers pile up ----
  const stack: THREE.Mesh[] = [];
  { const R = dress.office, rb = new Batch(); walls(rb, M("ykOfWall", "#8a3a32"), M("ykOfCeil", "#e8dcc8"));
    windowAt(R, rb, 2.8);
    const tx = ox + TABLE.x, tz = TABLE.z, tw = TABLE.w / 2, td = TABLE.d / 2;
    rb.add(B(tx - tw, TABLE.y - 0.05, tz - td, tx + tw, TABLE.y, tz + td), oak);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) rb.add(B(tx + sx * (tw - 0.08) - 0.04, 0, tz + sz * (td - 0.08) - 0.04, tx + sx * (tw - 0.08) + 0.04, TABLE.y - 0.05, tz + sz * (td - 0.08) + 0.04), oak);
    // the papers: three piles of sheets, each grown by the world (scale y) as the borrowing piles up
    const pm = lam("ykPapers", () => ({ map: paperEdgeTex() })), lines = 0;
    for (let i = 0; i < 3; i++) { const m = new THREE.Mesh(B(-0.17, 0, -0.12, 0.17, 1, 0.12), pm); void lines; m.position.set(tx - 0.5 + i * 0.5, TABLE.y, tz - 0.05 + (i % 2) * 0.06); m.rotation.y = (i - 1) * 0.12; m.castShadow = true; R.add(m); stack.push(m); }
    rb.build(R, true); }
  // ---- the auction room: blue-grey walls, the easel with the framed painting, the auctioneer's rostrum ----
  { const R = dress.auction, rb = new Batch(); walls(rb, M("ykAuWall", "#6a7a8a"), M("ykAuCeil", "#e4e0d4"));
    const ex = ox + EASEL.x, ez = EASEL.z, wood = M("ykEasel", "#6a4a2a");
    for (const s of [-1, 1]) { const l = new THREE.BoxGeometry(0.05, 1.9, 0.05); l.rotateZ(s * 0.12); l.translate(ex + s * 0.38, 0.95, ez); rb.add(l, wood); }
    { const l = new THREE.BoxGeometry(0.05, 1.9, 0.05); l.rotateX(-0.25); l.translate(ex, 0.92, ez + 0.24); rb.add(l, wood); }
    rb.add(B(ex - 0.55, 0.86, ez - 0.08, ex + 0.55, 0.92, ez + 0.04), wood);
    const pt = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.86), lam("ykPaintM", () => ({ map: paintingTex() }))); pt.rotation.set(-0.12, Math.PI, 0, "YXZ"); pt.position.set(ex, 1.35, ez - 0.07); R.add(pt);
    rb.add(B(ox - 2.0, 0, 2.4, ox - 0.9, 1.05, 3.2), oak);
    rb.build(R, true); }
  const win = new THREE.PointLight("#fff6e0", 0, 14, 1.1); win.position.set(ox + 1.6, 2.5, 1.0); G.add(win);
  const lamp = new THREE.PointLight("#ffe0a8", 0, 10, 1.2); lamp.position.set(ox - 0.5, h - 0.7, -0.6); G.add(lamp);
  noInk(G);
  return { group: G, dress, win, lamp, stack };
}

// =====================================================================================================================
export type TubeKind = "dig" | "bakerloo" | "picc" | "hamp" | "district" | "empty";
export type TubeSet = { group: THREE.Group; tunnel: THREE.Group; station: THREE.Group; boards: Record<Exclude<TubeKind, "dig">, THREE.Group>; train: THREE.Group; lamps: THREE.PointLight[]; tiles: THREE.MeshLambertMaterial; band: THREE.MeshLambertMaterial };
export const STA_AY = 2.4;
export function buildTube(): TubeSet {
  const G = new THREE.Group(), ox = SET.tube[0], tunnel = new THREE.Group(), station = new THREE.Group(); G.add(tunnel, station);
  const lamps: THREE.PointLight[] = [];
  // ---- the running tunnel: cast-iron rings, a plank walkway, the contractors' narrow rails, the shield at the face ----
  { const rb = new Batch(), r = TUN.r, ay = r - 0.25, L = TUN.face;
    const tube = new THREE.CylinderGeometry(r, r, L + 20, 40, 1, true); tube.rotateX(Math.PI / 2); tube.translate(ox, ay, L / 2 - 10);
    const tm = new THREE.Mesh(tube, lam("ykRingM", () => ({ map: rep(ringTex(), 6, (L + 20) / 0.5), color: "#ffffff", side: THREE.BackSide }))); tm.receiveShadow = true; tunnel.add(tm);
    const fw = Math.sqrt(r * r - (ay - 0.0) * (ay - 0.0));
    rb.add(B(ox - fw, -0.3, -10, ox + fw, 0, L), lam("ykWalk", () => ({ map: rep(planksHD(), 1, 8), color: "#7a6448" })));
    for (const s of [-1, 1]) rb.add(B(ox + s * 0.3 - 0.03, 0, -10, ox + s * 0.3 + 0.03, 0.06, L), M("ykRailT", "#5a5a5e"));
    // the shield: a steel ring round the face, its cutting edge, the clay face inside (lit), two rams
    const steel = M("ykSteel", "#6a6e74"); const ring = new THREE.TorusGeometry(r - 0.12, 0.16, 10, 40); ring.translate(ox, ay, L - 0.2); rb.add(ring, steel);
    const clay = new THREE.Mesh(new THREE.CircleGeometry(r - 0.05, 40), M("ykClay", "#8a7458")); clay.position.set(ox, ay, L); clay.rotation.y = Math.PI; tunnel.add(clay);
    rb.add(B(ox - r + 0.2, ay - 0.06, L - 0.3, ox + r - 0.2, ay + 0.06, L - 0.1), steel);
    for (const s of [-1, 1]) rb.add(at(cyl(0.08, 0.08, 1.4, 10), ox + s * 1.0, ay + 0.5, L - 0.9, Math.PI / 2), steel);
    // a tip wagon on the rails with spoil in it
    rb.add(B(ox - 0.45, 0.15, L - 6.2, ox + 0.45, 0.8, L - 4.6), M("ykTip", "#5a4a3a")); rb.add(B(ox - 0.4, 0.8, L - 6.1, ox + 0.4, 0.98, L - 4.7), M("ykClay", "#8a7458"));
    rb.build(tunnel, true);
    for (const z of [8, 24, L - 3]) { const gl = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), new THREE.MeshBasicMaterial({ color: "#ffe2a0" })); gl.position.set(ox + r * 0.62, ay + r * 0.62, z); tunnel.add(gl);
      const pl = new THREE.PointLight("#ffd898", 0, 16, 1.3); pl.position.copy(gl.position).add(V(-0.3, -0.3, 0)); tunnel.add(pl); lamps.push(pl); } }
  // ---- the station tunnel: glazed tiles, the platform along +x, the track bed and rails, name boards, a train ----
  const boards = { bakerloo: new THREE.Group(), picc: new THREE.Group(), hamp: new THREE.Group(), district: new THREE.Group(), empty: new THREE.Group() } as Record<Exclude<TubeKind, "dig">, THREE.Group>;
  const train = new THREE.Group();
  const tiles = lam("ykTiles", () => ({ map: rep(tileTex(""), 40, STA.len / 0.5), color: "#ffffff", side: THREE.BackSide })) as THREE.MeshLambertMaterial;
  const frieze = new THREE.MeshLambertMaterial({ color: "#7a3a20", side: THREE.BackSide });
  { const rb = new Batch(), sx = ox + STA.x, r = STA.r, ay = STA_AY, L = STA.len;
    const tube = new THREE.CylinderGeometry(r, r, L, 48, 1, true); tube.rotateX(Math.PI / 2); tube.rotateZ(Math.PI); tube.translate(sx, ay, L / 2);
    const tm = new THREE.Mesh(tube, tiles); tm.receiveShadow = true; station.add(tm);
    // a coloured frieze band along both walls at the boards' height (the station's colour), just inside the tiles
    for (const side of [1, -1]) { const a0 = side > 0 ? -0.62 : Math.PI - 0.62 + 0.62 * 2 - 0.62; void a0;
      const bg = new THREE.CylinderGeometry(r - 0.02, r - 0.02, L, 12, 1, true, side > 0 ? 1.54 : 4.52, 0.22); bg.rotateX(Math.PI / 2); bg.translate(sx, ay, L / 2);
      const bm = new THREE.Mesh(bg, frieze); station.add(bm); }
    const half = (y: number) => Math.sqrt(Math.max(0, r * r - (ay - y) * (ay - y)));
    rb.add(B(sx - half(0), -0.4, 0, sx + STA.edge, 0, L), M("ykBallast", "#5a524a"));
    rb.add(B(sx + STA.edge, 0, 0, sx + half(STA.py), STA.py, L), M("ykPlatF", "#6a625a"));
    rb.add(B(sx + STA.edge - 0.02, STA.py - 0.02, 0, sx + half(STA.py), STA.py + 0.02, L), lam("ykPlat", () => ({ map: rep(planksHD(), 2, 20), color: "#9a8a72" })));
    rb.add(B(sx + STA.edge - 0.02, STA.py - 0.03, 0, sx + STA.edge + 0.25, STA.py + 0.025, L), M("ykEdge", "#d8d0b8"));
    for (const s of [-1, 1]) rb.add(B(sx - 1.0 + s * 0.72 - 0.04, 0, 0, sx - 1.0 + s * 0.72 + 0.04, 0.12, L), M("ykRailS", "#7a7a80"));
    // the tunnel's two ends: a tiled end wall with the running tunnel's mouth (lit inside so it never reads as a black hole)
    for (const ez of [0.02, L - 0.02]) { const wall = new THREE.Mesh(new THREE.CircleGeometry(r, 48), M("ykEnd", "#d8d0bc")); wall.position.set(sx, ay, ez); wall.rotation.y = ez < 1 ? 0 : Math.PI; station.add(wall);
      const mouth = new THREE.Mesh(new THREE.CircleGeometry(1.75, 32), M("ykMouth", "#3e3a38")); mouth.position.set(sx - 1.0, 1.6, ez + (ez < 1 ? 0.01 : -0.01)); mouth.rotation.y = ez < 1 ? 0 : Math.PI; station.add(mouth); }
    rb.build(station, true);
    // name boards on the wall behind the platform (each station its own colour), every 12 m
    const BD: Record<Exclude<TubeKind, "dig">, [string, string]> = { bakerloo: ["BAKER STREET", "#7a3a20"], picc: ["PICCADILLY CIRCUS", "#2a3a7a"], hamp: ["HAMPSTEAD", "#1e1e1e"], district: ["DISTRICT RAILWAY", "#2a5a3a"], empty: ["", "#000"] };
    const wy = 2.7, wx = Math.sqrt(r * r - (wy - ay) * (wy - ay)) - 0.06;
    for (const [k, [txt, bg]] of Object.entries(BD) as [Exclude<TubeKind, "dig">, [string, string]][]) { if (!txt) continue; station.add(boards[k]);
      for (let z = 8; z < L - 6; z += 12) { const m = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 0.585), lam("ykBd" + k, () => ({ map: nameBoardTex(txt, bg) }))); m.position.set(sx + wx, wy, z); m.rotation.y = -Math.PI / 2; m.rotateX(0); boards[k].add(m); } }
    station.add(boards.empty);
    // the train: three cars (maroon, a cream window band, gated ends), along the track, posed by the world
    const tb = new Batch(), body = M("ykTrBody", "#6e2a24"), band = M("ykTrBand", "#e8dcc0"), roofM = M("ykTrRoof", "#2e2a2a"), glass = M("ykTrGlass", "#c8b888"), iron = M("ykTrIron", "#2a2a2e");
    for (let c = 0; c < 3; c++) { const z = c * 15.2; tb.add(B(-1.25, 0.45, z, 1.25, 2.85, z + 14.6), body); tb.add(B(-1.27, 1.45, z + 0.3, 1.27, 2.35, z + 14.3), band);
      for (let i = 0; i < 9; i++) tb.add(B(-1.29, 1.55, z + 0.9 + i * 1.45, 1.29, 2.25, z + 2.0 + i * 1.45), glass);
      tb.add(B(-1.2, 2.85, z, 1.2, 3.05, z + 14.6), roofM); for (const s of [0.6, 13.6]) tb.add(B(-1.0, 0.1, z + s - 0.5, 1.0, 0.45, z + s + 0.5), iron); }
    tb.build(train, true); train.position.set(sx - 1.0, 0, 6); station.add(train);
    for (let z = 10; z < L; z += 16) { const gl = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 10), new THREE.MeshBasicMaterial({ color: "#fff0c8" })); gl.position.set(sx + 0.4, ay + r - 0.25, z); station.add(gl); }
    for (const z of [14, 40, 66, 92]) { const pl = new THREE.PointLight("#ffecc0", 0, 30, 1.2); pl.position.set(sx + 0.6, ay + 2.4, z); station.add(pl); lamps.push(pl); } }
  noInk(G); shadowAll(G);
  return { group: G, tunnel, station, boards, train, lamps, tiles, band: frieze };
}
