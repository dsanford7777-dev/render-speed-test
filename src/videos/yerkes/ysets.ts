// The Yerkes sets (place.ts says where). Built to the background rules: sets carry no ink line (NOINK), the ground is shaded per
// pixel in world space (soft value noise and worn setts, no tiled bitmap), skies are closed, every post reaches the ground,
// nothing floats, water is never one flat colour (ripples, glints, the sky's sheen, moving).
import * as THREE from "three";
import { Batch, boxGeo, V, lam } from "../bridge/build";
import { planksHD, stoneHD, facadeHD, roofHD } from "../bridge/paint";
import { M, noInk, shadowAll } from "../frozen/fsets";
import { NOINK } from "../bridge/ink";
import { SET, BLK, PRISON, CHI, QUAY, LOTS, WAL, ROOM, EASEL, TABLE, CELLBED, BENCH, TUN, STA, CELL_DOOR, CELL_WIN, HOTEL, TERRACE, SCAR } from "./place";
import { rep, skyTex, SkyKind, signTex, wallpaperTex, roundelTex, passageTex, hotelDoorTex, windowTex, paintingTex, ringTex, tileTex, litWinTex, nameBoardTex, lotsFrontTex, paperEdgeTex, curtainTex, nightWinTex } from "./cpaint";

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
export type StreetSet = { group: THREE.Group; blocks: Record<BlockKey, THREE.Group>; elCar: THREE.Group; streetCar: THREE.Group; gateLeaves: THREE.Group; doorman: THREE.Group; prSign: THREE.Mesh };
export function buildStreet(): StreetSet {
  const G = new THREE.Group();
  const blocks = { prison: new THREE.Group(), chi: new THREE.Group(), quay: new THREE.Group(), lots: new THREE.Group(), waldorf: new THREE.Group() } as Record<BlockKey, THREE.Group>;
  for (const g of Object.values(blocks)) G.add(g);
  const gateLeaves = new THREE.Group(), doorman = new THREE.Group(); let prSign!: THREE.Mesh;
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
    // the gate (Yerkes review 1, fault 7: a pale outline that did not read as a gate): a round stone arch standing proud of the
    // gatehouse front, two heavy dark oak leaves with iron straps and studs, an iron grille in the arch's half-round head. The
    // leaves are their own group (`gateLeaves`): open, they stand swung back into the passage and its dark yard shows.
    const gw = P.gateW, gh = P.gateH, zf = P.z - 1.5, ar = gw / 2, oak = lam("ykGateW", () => ({ map: rep(planksHD(), 1, 2), color: "#4a3424" })), stoneDk = M("ykStoneDk", "#b4aa98");
    for (const s2 of [-1, 1]) rb.add(B(ox + s2 * ar, 0, zf - 0.5, ox + s2 * (ar + 0.7), gh, zf), stoneDk);
    { const ring = new THREE.TorusGeometry(ar + 0.35, 0.35, 8, 28, Math.PI); ring.scale(1, 1, 1.4); ring.translate(ox, gh, zf - 0.25); rb.add(ring, stoneDk); }
    rb.add(B(ox - ar - 0.75, gh + ar + 0.6, zf - 0.55, ox + ar + 0.75, gh + ar + 0.9, zf), stoneDk);
    { const head = new THREE.CircleGeometry(ar, 28, 0, Math.PI); head.rotateY(Math.PI); head.translate(ox, gh, zf - 0.03); rb.add(head, M("ykGrille", "#2a2420"));
      for (let k = 1; k < 6; k++) { const a = (k / 6) * Math.PI, bar = new THREE.BoxGeometry(0.06, ar, 0.04); bar.translate(0, ar / 2, 0); bar.rotateZ(a - Math.PI / 2); bar.translate(ox, gh, zf - 0.06); rb.add(bar, iron); }
      const hb = new THREE.TorusGeometry(ar * 0.55, 0.035, 6, 20, Math.PI); hb.translate(ox, gh, zf - 0.06); rb.add(hb, iron); }
    // the passage behind the leaves: dark stone fading to the yard's light far in
    { const pas = new THREE.Mesh(new THREE.PlaneGeometry(gw, gh), new THREE.MeshBasicMaterial({ map: passageTex() })); pas.rotation.y = Math.PI; pas.position.set(ox, gh / 2, zf - 0.02); R.add(pas); }
    { const lb = new Batch(); for (const s2 of [-1, 1]) { const g2 = new THREE.Group(); const lw = gw / 2 - 0.02;
        lb.add(B(0, 0, -0.08, s2 * lw, gh - 0.02, 0), oak);
        for (const y of [0.6, 2.2, 3.9, 5.5]) lb.add(B(0, y, -0.11, s2 * lw, y + 0.16, -0.08), iron);
        for (const y of [0.68, 2.28, 3.98, 5.58]) for (let k = 1; k < 6; k++) { const st2 = new THREE.SphereGeometry(0.035, 8, 6); st2.translate(s2 * k * lw / 6, y, -0.12); lb.add(st2, iron); }
        lb.add(B(s2 * (lw - 0.06), 0, -0.1, s2 * lw, gh - 0.02, -0.08), iron); void g2; }
      lb.add(B(-0.18, 2.9, -0.14, -0.04, 3.2, -0.1), M("ykRing2", "#2a2a2e")); lb.add(B(0.04, 2.9, -0.14, 0.18, 3.2, -0.1), M("ykRing2", "#2a2a2e"));
      lb.build(gateLeaves, true); gateLeaves.position.set(ox, 0, zf - 0.04); R.add(gateLeaves); }
    // the name over the gate (switched on in the shots that say it)
    prSign = face(R, signTex("EASTERN STATE", "PENITENTIARY", "#2a2a2e", "#ece6d2", 1536, 420), ox, gh + ar + 2.2, zf - 0.08, 7.2, 7.2 * 420 / 1536, "ykPrSign");
    { const sm = prSign.material as THREE.MeshLambertMaterial; sm.transparent = true; }  // (fix 5) the world fades it in after the 33 MONTHS stamp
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
    // a street-railway car (Yerkes recheck 2, fault 9: the long car filled the width as a yellow band with its wheels under the
    // captions): a short single-truck car, yellow with a green band, seen whole on a far track with its wheels on its own rails
    // (the rails are part of the car's group, so they only show with it). Body +-SCAR.hb, platforms to +-SCAR.hl.
    const sb = new Batch(), sbody = M("ykScBody", "#d8a838"), sband = M("ykScBand", "#3a6a4a"), hb = SCAR.hb;
    sb.add(B(-hb, 0.62, -1.15, hb, 2.6, 1.15), sbody); sb.add(B(-hb - 0.02, 0.62, -1.17, hb + 0.02, 1.0, 1.17), sband);
    for (let i = -2; i <= 1; i++) sb.add(B(i * 1.15 + 0.2, 1.35, -1.18, i * 1.15 + 0.95, 2.2, 1.18), glass);
    sb.add(B(-SCAR.hl, 2.6, -1.3, SCAR.hl, 2.75, 1.3), roofM);
    // the ends: two front windows, a sign board over them, an open platform with its dash panel and a headlamp
    for (const e of [-1, 1]) { const xe = e * hb, xo = e * (hb + 0.03), lo = Math.min(xe, xo), hi = Math.max(xe, xo);
      for (const zz of [-0.55, 0.55]) sb.add(B(lo, 1.35, zz - 0.4, hi, 2.2, zz + 0.4), glass);
      sb.add(B(lo, 2.27, -0.7, hi + 0.0, 2.52, 0.7), M("ykScSign", "#2a2a2a"));
      const px = e * (SCAR.hl - 0.15), plo = Math.min(xe, px), phi = Math.max(xe, px);
      sb.add(B(plo, 0.35, -1.05, phi, 0.5, 1.05), iron);
      sb.add(B(Math.min(px, px - e * 0.06), 0.5, -1.05, Math.max(px, px - e * 0.06), 1.3, 1.05), sband);
      for (const zz of [-1.0, 1.0]) sb.add(B(Math.min(px, xe) , 1.3, zz - 0.04, Math.max(px, xe), 2.6, zz + 0.04), iron);
      const hl = new THREE.CylinderGeometry(0.14, 0.14, 0.08, 16); hl.rotateZ(Math.PI / 2); hl.translate(px + e * 0.04, 1.05, 0); sb.add(hl, M("ykScLamp", "#fff2c0")); }
    sb.add(B(-hb + 0.6, 2.75, -0.6, hb - 0.6, 3.05, 0.6), roofM);
    // wheels on the rails, seen under the body's side: a solid iron disc, a pale rim, a hub; the truck frame between them
    for (const s of [-1, 1]) for (const zz of [-0.72, 0.72]) { const w = new THREE.CylinderGeometry(0.34, 0.34, 0.1, 22); w.rotateX(Math.PI / 2); w.translate(s * 0.95, 0.37, zz); sb.add(w, iron);
      const rim = new THREE.TorusGeometry(0.3, 0.035, 6, 22); rim.translate(s * 0.95, 0.37, zz + Math.sign(zz) * 0.06); sb.add(rim, M("ykRimP", "#8a8a8e"));
      const hub = new THREE.CylinderGeometry(0.08, 0.08, 0.14, 10); hub.rotateX(Math.PI / 2); hub.translate(s * 0.95, 0.37, zz + Math.sign(zz) * 0.04); sb.add(hub, M("ykRimP", "#8a8a8e")); }
    sb.add(B(-1.5, 0.5, -1.0, 1.5, 0.62, 1.0), iron);
    // its track: two rails in the roadway under it, running the length of the street
    for (const s of [-1, 1]) sb.add(B(-200, 0, s * 0.72 - 0.04, 200, 0.03, s * 0.72 + 0.04), M("ykRail", "#6a6a6e"));
    sb.build(streetCar, true); R.add(streetCar);
    // (fix 5) the cars take no shadows: the edge of the sun's shadow box crossed the street car as a see-through wedge
    for (const g of [streetCar, elCar]) g.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) m.receiveShadow = false; }); }

  // ---- QUAY: a stone quay, the water, a steamship alongside (black hull, red boot-top, white decks, two buff funnels) ----
  { const R = blocks.quay, ox = BLK.QUAY, rb = new Batch(), e = QUAY.edge;
    skyCyl(R, "philly", "#5a8ac4", ox, 0, 300, 220, -20);
    plane(R, ox - 280, ox + 280, -280, e, groundMat("ykGrQ", "#a09888", true));
    rb.add(B(ox - 280, QUAY.waterY - 3, e - 0.6, ox + 280, 0, e), stone);
    const wat = plane(R, ox - 300, ox + 300, e, 300, waterMat("#3e5a5e", "#a8bcc8"), QUAY.waterY); wat.receiveShadow = false;
    const zs = QUAY.ship, L = QUAY.shipL / 2, hull = M("ykHull", "#1e1e22"), boot = M("ykBoot", "#9a2a22"), white = M("ykWhite", "#ece8dc"), buff = M("ykBuff", "#c89a52");
    // (fix 5: a flat dark wall did not read as a liner) the hull ends in a raked, pointed bow (the box runs to L - 12)
    rb.add(B(ox - L, QUAY.waterY - 1, zs, ox + L - 12, 7.0, zs + 15), hull);
    rb.add(B(ox - L - 0.02, QUAY.waterY - 0.3, zs - 0.02, ox + L - 12, QUAY.waterY + 0.5, zs + 15.02), boot);
    { const bow = (x0: number, tip: number, y0: number, y1: number, grow: number, m: THREE.Material) => { const sh = new THREE.Shape(); sh.moveTo(x0, zs - grow); sh.lineTo(tip, zs + 7.5); sh.lineTo(x0, zs + 15 + grow); sh.lineTo(x0, zs - grow);
        const g = new THREE.ExtrudeGeometry(sh, { depth: y1 - y0, bevelEnabled: false }); g.rotateX(Math.PI / 2); g.translate(0, y1, 0); rb.add(g, m); };
      bow(ox + L - 12, ox + L + 6, QUAY.waterY - 1, 7.0, 0, hull); bow(ox + L - 12, ox + L + 6.05, QUAY.waterY - 0.3, QUAY.waterY + 0.5, 0.02, boot);
      bow(ox + L - 12, ox + L + 6.2, 6.95, 7.15, 0.05, white); }
    rb.add(B(ox - L + 0.5, 6.6, zs - 0.03, ox + L - 12.5, 6.9, zs), white);
    for (let i = -L + 3; i < L - 14; i += 2.2) { const ph = new THREE.CircleGeometry(0.22, 14); ph.rotateY(Math.PI); ph.translate(ox + i, 5.4, zs - 0.03); rb.add(ph, M("ykPort", "#c8d0d8")); }
    rb.add(B(ox - 26, 7.0, zs + 2, ox + 26, 10.5, zs + 13), white); rb.add(B(ox - 14, 10.5, zs + 3, ox + 14, 13.2, zs + 12), white);
    for (let i = -24; i < 24; i += 2) rb.add(B(ox + i + 0.3, 8.0, zs + 1.97, ox + i + 1.3, 9.2, zs + 2), M("ykShipWin", "#3a4a5a"));
    for (const fx of [-8, 8]) { rb.add(at(cyl(2.0, 2.2, 8, 20), ox + fx, 13.2 + 4, zs + 7.5), buff); rb.add(at(cyl(2.05, 2.05, 1.6, 20), ox + fx, 13.2 + 7.4, zs + 7.5), hull); }
    for (const mx of [-38, 38]) rb.add(at(cyl(0.25, 0.32, 14, 10), ox + mx, 7 + 7, zs + 7.5), M("ykMast", "#6a4a30"));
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
    // (fix 5) the gable ends are triangles under the roof's slopes (full rectangles stuck out above the eaves as brick wedges)
    for (const s of [-1, 1]) { const gs = new THREE.Shape(); gs.moveTo(z0, h - 0.2); gs.lineTo(z0 + LOTS.d / 2, h + 9.2); gs.lineTo(z0 + LOTS.d, h - 0.2); gs.lineTo(z0, h - 0.2);
      const gg = new THREE.ExtrudeGeometry(gs, { depth: 0.3, bevelEnabled: false }); gg.rotateY(-Math.PI / 2); gg.translate(ox + s * w + 0.15, 0, 0); rb.add(gg, M("ykLotsB", brickC)); }
    // (fix 5) plain brick chimneys with two dark bands (the window-facade texture put shuttered windows on them)
    for (const cx of [-27, -9, 9, 27]) { rb.add(at(cyl(2.6, 3.4, LOTS.chimH, 24), ox + cx, LOTS.chimH / 2, z0 + LOTS.d / 2), M("ykChimP", "#94502f"));
      for (const yy of [LOTS.chimH * 0.55, LOTS.chimH * 0.82]) rb.add(at(cyl(2.75, 2.8, 1.2, 24), ox + cx, yy, z0 + LOTS.d / 2), M("ykChimBand", "#6e3a26"));
      rb.add(at(cyl(2.75, 2.75, 3, 24), ox + cx, LOTS.chimH - 1.5, z0 + LOTS.d / 2), M("ykChimTop", "#2a2624")); }
    // the station's own forecourt on its bank (the camera's ground for the close shots) and a door
    // (no name sign on the front: the caption sat on it, and the pill names it; Yerkes review 1, fault 16)
    // the station's door with a lamp over it (the size cue's spot)
    rb.add(B(ox - 2.2, 0, z0 - 0.08, ox + 2.2, 4.6, z0 - 0.02), M("ykLotsDoor", "#3a3430")); rb.add(B(ox - 2.5, 4.6, z0 - 0.3, ox + 2.5, 4.9, z0 - 0.02), M("ykStoneDk", "#b4aa98"));
    for (const xx of [-30, 30]) lamp(rb, R, ox + xx, n - 2.4, false);
    // the raised terrace (stone walls, a paved top, a parapet on its two river-facing edges)
    { const T = TERRACE; rb.add(B(ox + T.x0, 0, T.z0, ox + T.x1, T.y, T.z1, 3), stone);
      plane(R, ox + T.x0, ox + T.x1, T.z0, T.z1, groundMat("ykTerr", "#b2aa9a", true), T.y + 0.01);
      // the river edge has an iron railing, not a stone parapet, so the river shows through it below the people
      rb.add(B(ox + T.x0, T.y, T.z1 - 0.3, ox + T.x1, T.y + 0.18, T.z1), stone);
      for (let x = T.x0 + 0.3; x < T.x1; x += 1.3) rb.add(B(ox + x - 0.03, T.y + 0.18, T.z1 - 0.18, ox + x + 0.03, T.y + 1.05, T.z1 - 0.12), iron);
      for (const yy of [0.55, 1.02]) rb.add(B(ox + T.x0, T.y + yy, T.z1 - 0.19, ox + T.x1, T.y + yy + 0.05, T.z1 - 0.11), iron);
      rb.add(B(ox + T.x0, T.y, T.z0, ox + T.x0 + 0.5, T.y + 1.0, T.z1), stone); }
    rb.build(R, true);
    // (fix 5) the far station takes no shadows: the sun's shadow box ends somewhere across it and drew a pale wedge over its roof
    // (fix 5, second pass: the front was a positioned plane whose own geometry box sits at z 0, so it kept taking shadows) the
    // test uses each mesh's box in world space
    R.updateMatrixWorld(true);
    R.traverse((o) => { const m = o as THREE.Mesh; if (!m.isMesh) return; const bb = new THREE.Box3().setFromObject(m); if (bb.min.z > LOTS.far - 1) m.receiveShadow = false; }); }

  // ---- WALDORF: the Waldorf-Astoria's front at night: a tall brick-and-stone front with lit windows, a canopy, its name ----
  { const R = blocks.waldorf, ox = BLK.WALDORF, rb = new Batch(), z = WAL.z;
    skyCyl(R, "night", "#0e1430", ox, 0, 260, 220, -20);
    plane(R, ox - 250, ox + 250, -250, z - 6, groundMat("ykGrW", "#4a4a50", true));
    plane(R, ox - 250, ox + 250, z - 6, 250, groundMat("ykPaveW", "#6a6a70", false), 0.15);
    kerb(rb, ox - 120, ox + 120, z - 6.2, z - 6);
    rb.add(B(ox - WAL.w / 2, 0, z, ox + WAL.w / 2, WAL.h, z + 30), M("ykWalB", "#7a5a4a"));
    rb.add(B(ox - WAL.w / 2, 0, z - 0.3, ox + WAL.w / 2, 5.2, z), M("ykWalStone", "#b8ae9c"));
    for (let f = 0; f < 4; f++) rb.add(B(ox - WAL.w / 2, 7 + f * 3.8 - 0.15, z - 0.12, ox + WAL.w / 2, 7 + f * 3.8, z), M("ykWalCourse", "#a89a86"));
    const lit = new THREE.MeshBasicMaterial({ map: litWinTex() }), dark = M("ykWalDark", "#2a2e3e");
    let s = 3; const rr = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
    for (let f = 0; f < 4; f++) for (let i = 0; i < 10; i++) { const wx = ox - WAL.w / 2 + 2.0 + i * 4.44, wy = 8.6 + f * 3.8;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 2.0), rr() > 0.45 ? lit : dark); m.rotation.y = Math.PI; m.position.set(wx, wy, z - 0.05); R.add(m); }
    // the entrance: a lit doorway under a canopy on posts
    // glazed double doors, lit from inside (Yerkes review 1, fault 19: the door was a blank pale rectangle)
    const door = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 3.6), new THREE.MeshBasicMaterial({ map: hotelDoorTex() })); door.rotation.y = Math.PI; door.position.set(ox, 1.8, z - 0.32); R.add(door);
    rb.add(B(ox - 2.4, 0, z - 0.45, ox - 2.1, 3.9, z - 0.3), M("ykWalStoneD", "#9a8e7a")); rb.add(B(ox + 2.1, 0, z - 0.45, ox + 2.4, 3.9, z - 0.3), M("ykWalStoneD", "#9a8e7a"));
    rb.add(B(ox - 2.4, 3.6, z - 0.45, ox + 2.4, 3.9, z - 0.3), M("ykWalStoneD", "#9a8e7a"));
    // the roof: a cornice and a mansard with dormers, so the top reads as a grand hotel, not a cut block
    rb.add(B(ox - WAL.w / 2 - 0.6, WAL.h, z - 0.8, ox + WAL.w / 2 + 0.6, WAL.h + 0.8, z + 30), M("ykWalCornice", "#a89a86"));
    { const rf = new THREE.BoxGeometry(WAL.w - 1, 4, 3); rf.rotateX(-0.45); rf.translate(ox, WAL.h + 2.4, z + 0.8); rb.add(rf, M("ykWalRoof", "#3e4656")); }
    for (let i = 0; i < 8; i++) { const dx = ox - WAL.w / 2 + 4 + i * 5.14; rb.add(B(dx - 0.8, WAL.h + 0.8, z + 0.2, dx + 0.8, WAL.h + 3.4, z + 1.2), M("ykWalStone", "#b8ae9c"));
      const dw = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.5), new THREE.MeshBasicMaterial({ map: litWinTex() })); dw.rotation.y = Math.PI; dw.position.set(dx, WAL.h + 1.9, z + 0.17); R.add(dw); }
    rb.add(B(ox - 4, 4.2, z - 5.2, ox + 4, 4.5, z - 0.3), M("ykCanopy", "#3a2a22"));
    for (const sx of [-1, 1]) rb.add(B(ox + sx * 3.8 - 0.08, 0, z - 5.1, ox + sx * 3.8 + 0.08, 4.2, z - 4.9), M("ykBrass", "#b8964a"));
    // (fix 4) no name sign on the front: at this size its letters were 10 px; the name is a pill over the room shot
    for (const xx of [-14, 14]) lamp(rb, R, ox + xx, z - 6.6, true);
    rb.build(R, true); }
  noInk(G); shadowAll(G);
  G.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh && (m.material as THREE.Material).userData?.noShadow) m.castShadow = false; });
  return { group: G, blocks, elCar, streetCar, gateLeaves, doorman, prSign };
}

// =====================================================================================================================
export type RoomKind = "broker" | "court" | "cell" | "office" | "auction" | "hotel";
export type RoomSet = { group: THREE.Group; dress: Record<RoomKind, THREE.Group>; win: THREE.PointLight; lamp: THREE.PointLight; stack: THREE.Mesh[] };
export function buildRoom(): RoomSet {
  const G = new THREE.Group(), ox = SET.room[0], { w, z0, z1, h } = ROOM;
  const dress = { broker: new THREE.Group(), court: new THREE.Group(), cell: new THREE.Group(), office: new THREE.Group(), auction: new THREE.Group(), hotel: new THREE.Group() } as Record<RoomKind, THREE.Group>;
  for (const g of Object.values(dress)) G.add(g);
  const floorM = lam("ykRmFloor", () => ({ map: planksHD(), color: "#8a7458" })), oak = lam("ykRmOak", () => ({ map: planksHD(), color: "#6a4630" })), darkOak = lam("ykRmDark", () => ({ map: planksHD(), color: "#4a3224" }));
  const walls = (bb: Batch, wallM: THREE.Material, ceil: THREE.Material, wains: THREE.Material | null = darkOak, floor: THREE.Material = floorM) => { bb.add(B(ox - w, -0.1, z0, ox + w, 0, z1, 2), floor); bb.add(boxGeo(V(ox - w, h, z0), V(ox + w, h + 0.1, z1), 0, true), ceil); bb.add(B(ox - w, 0, z1, ox + w, h, z1 + 0.15, 2), wallM); for (const sx of [-1, 1]) bb.add(B(ox + sx * w, 0, z0, ox + sx * (w + 0.15), h, z1, 2), wallM); bb.add(B(ox - w, 0, z0 - 0.15, ox + w, h, z0), wallM);
    if (wains) bb.add(B(ox - w, 0, z1 - 0.04, ox + w, 0.9, z1), wains); };
  const windowAt = (R: THREE.Group, rb: Batch, wx: number, wy = 1.95, wd = 1.4, ht = 1.8) => { const trim = M("ykTrim", "#efe8d8");
    const wn = new THREE.Mesh(new THREE.PlaneGeometry(wd, ht), new THREE.MeshBasicMaterial({ map: windowTex(), color: new THREE.Color(1.12, 1.12, 1.12) })); wn.rotation.y = Math.PI; wn.position.set(ox + wx, wy, z1 - 0.04); R.add(wn);
    rb.add(B(ox + wx - wd / 2 - 0.08, wy - ht / 2 - 0.08, z1 - 0.1, ox + wx + wd / 2 + 0.08, wy - ht / 2, z1 - 0.02), trim); };
  // ---- the broker's office (Philadelphia, 1871): green-grey walls, a window, a tall wooden counter-desk at the left ----
  { const R = dress.broker, rb = new Batch(); walls(rb, M("ykBrWall", "#9aa88e"), M("ykBrCeil", "#e8e4d4"));
    // (fix 5: the reverse angle saw the same green wall as the front-on shots) the office's front side: a long oak counter across
    // the whole room (past both edges of any view of it), so the treasury man's reverse angle is another side
    rb.add(B(ox - w, 0, z0 + 0.15, ox + w, 1.05, z0 + 0.85), oak); rb.add(B(ox - w, 1.05, z0 + 0.1, ox + w, 1.11, z0 + 0.95), darkOak);
    rb.build(R, true); } // no window: it was cut by the frame edge in two shots (Yerkes review 1, fault 5)
  // ---- the courtroom: dark panelled walls, the judge's raised bench across the back ----
  { const R = dress.court, rb = new Batch(); walls(rb, M("ykCtWall", "#c8b898"), M("ykCtCeil", "#d8d0bc"));  // (fix 4) plaster over a dark wainscot: the oak bench reads against it
    rb.add(B(ox + BENCH.x - BENCH.w / 2, 0, BENCH.z, ox + BENCH.x + BENCH.w / 2, BENCH.y, z1 - 0.2), oak);
    rb.add(B(ox + BENCH.x - BENCH.w / 2 - 0.05, BENCH.y, BENCH.z - 0.08, ox + BENCH.x + BENCH.w / 2 + 0.05, BENCH.y + 0.08, z1 - 0.2), darkOak);
    rb.add(B(ox + BENCH.x - BENCH.w / 2, 0, z1 - 0.2, ox + BENCH.x + BENCH.w / 2, BENCH.y + 0.4, z1 - 0.05), darkOak);
    // (fix 5: the bench top was bare, the close shot an empty desk) law books stacked at one end, an ink stand with its quill at
    // the other, a gavel block in the middle
    { const bt = BENCH.y + 0.08, bx0 = ox + BENCH.x, zz = BENCH.z + 0.35;
      for (const [dx, dy, c, rot] of [[0.62, 0, "#6a2a22", 0.1], [0.6, 0.075, "#2a3a5a", -0.08], [0.63, 0.15, "#5a4a2a", 0.05]] as [number, number, string, number][]) { const bk = new THREE.BoxGeometry(0.34, 0.07, 0.24); bk.rotateY(rot); bk.translate(bx0 + dx, bt + dy + 0.035, zz); rb.add(bk, M("ykBook" + c, c)); const pg = new THREE.BoxGeometry(0.33, 0.05, 0.005); pg.rotateY(rot); pg.translate(bx0 + dx, bt + dy + 0.035, zz - 0.121); rb.add(pg, M("ykPages", "#efe6d0")); }
      rb.add(B(bx0 - 0.78, bt, zz - 0.1, bx0 - 0.48, bt + 0.04, zz + 0.1), M("ykInkB", "#3a2a1e")); rb.add(at(cyl(0.045, 0.05, 0.08, 12), bx0 - 0.63, bt + 0.08, zz), M("ykInk", "#1a1a22"));
      { const q = new THREE.CylinderGeometry(0.006, 0.012, 0.3, 6); q.rotateZ(0.5); q.translate(bx0 - 0.58, bt + 0.2, zz); rb.add(q, M("ykQuill", "#f2ece0")); }
      rb.add(at(cyl(0.09, 0.1, 0.04, 16), bx0 - 0.15, bt + 0.02, zz), M("ykGavB", "#4a2e1c")); }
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
    // the cell door (Yerkes review 1, fault 2: the cell read as a bathroom): an iron-barred door in the back wall, the dark
    // corridor behind it, and a small barred window high up
    { const dx = ox + CELL_DOOR.x, dw = CELL_DOOR.w / 2, dh = CELL_DOOR.h, zf = z1 - 0.02;
      const dark = new THREE.Mesh(new THREE.PlaneGeometry(CELL_DOOR.w, dh), M("ykCellDark", "#4a4640")); dark.rotation.y = Math.PI; dark.position.set(dx, dh / 2, zf); R.add(dark);
      rb.add(B(dx - dw - 0.1, 0, zf - 0.08, dx - dw, dh + 0.1, zf), ironC); rb.add(B(dx + dw, 0, zf - 0.08, dx + dw + 0.1, dh + 0.1, zf), ironC);
      rb.add(B(dx - dw - 0.1, dh, zf - 0.08, dx + dw + 0.1, dh + 0.1, zf), ironC);
      for (const yy of [0.12, 1.0, 1.85]) rb.add(B(dx - dw, yy, zf - 0.07, dx + dw, yy + 0.07, zf - 0.02), ironC);
      for (let k = 0; k <= 5; k++) { const bx2 = dx - dw + 0.06 + k * ((CELL_DOOR.w - 0.12) / 5); rb.add(at(cyl(0.022, 0.022, dh, 8), bx2, dh / 2, zf - 0.05), ironC); }
      rb.add(B(dx - dw + 0.08, 1.02, zf - 0.1, dx - dw + 0.2, 1.16, zf - 0.07), M("ykLock", "#2a2a2e"));
      const wx = ox + CELL_WIN.x, wy = CELL_WIN.y, ww = 0.62, wh = 0.48;
      const pane = new THREE.Mesh(new THREE.PlaneGeometry(ww, wh), new THREE.MeshBasicMaterial({ color: "#dfe8ee" })); pane.rotation.y = Math.PI; pane.position.set(wx, wy, zf); R.add(pane);
      rb.add(B(wx - ww / 2 - 0.06, wy - wh / 2 - 0.06, zf - 0.05, wx + ww / 2 + 0.06, wy - wh / 2, zf), M("ykSill", "#b8b0a2"));
      for (let k = 0; k < 5; k++) rb.add(at(cyl(0.02, 0.02, wh, 8), wx - ww / 2 + 0.06 + k * ((ww - 0.12) / 4), wy, zf - 0.03), ironC); }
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
    rb.add(B(ox - 0.7, 0, 2.55, ox + 0.08, 1.05, 3.2), oak);  // (fix 4) the rostrum behind the auctioneer (it was cut by the frame edge)
    rb.build(R, true); }
  // ---- the hotel room (the Waldorf-Astoria, December 1905): papered walls, a made bed nobody is in, an empty armchair, his top
  // hat on the hat stand, the curtains drawn, a lamp lit. No figure (Yerkes review 1, fault 20) ----
  { const R = dress.hotel, rb = new Batch(), paperW = lam("ykHtWall", () => ({ map: rep(wallpaperTex(), 3, 1.4), color: "#ffffff" }));
    walls(rb, paperW, M("ykHtCeil", "#ece4d0"), darkOak, lam("ykHtFloor", () => ({ map: planksHD(), color: "#7a5a3e" })));
    const H2 = HOTEL, wood = M("ykHtWood", "#5a3a26"), linen = M("ykLinen", "#f2ece0"), cover = M("ykCover", "#8a2e2e");
    // the bed: head against the back wall, foot toward the camera
    const bx = ox + H2.bedX, bw = 0.62;
    rb.add(B(bx - bw, 0, z1 - 2.0, bx + bw, 0.42, z1 - 0.06), wood); rb.add(B(bx - bw + 0.02, 0.42, z1 - 1.98, bx + bw - 0.02, 0.6, z1 - 0.08), linen);
    rb.add(B(bx - bw + 0.01, 0.6, z1 - 1.99, bx + bw - 0.01, 0.66, z1 - 0.62), cover); rb.add(B(bx - bw + 0.01, 0.2, z1 - 2.0, bx + bw - 0.01, 0.62, z1 - 1.97), cover);
    rb.add(B(bx - bw + 0.12, 0.6, z1 - 0.55, bx + bw - 0.12, 0.74, z1 - 0.16), linen);
    rb.add(B(bx - bw - 0.04, 0, z1 - 0.1, bx + bw + 0.04, 1.25, z1 - 0.02), wood); rb.add(B(bx - bw - 0.04, 0, z1 - 2.05, bx + bw + 0.04, 0.78, z1 - 1.97), wood);
    // the bedside table and its lamp (lit)
    const tx = bx + bw + 0.42; rb.add(B(tx - 0.24, 0, z1 - 0.5, tx + 0.24, 0.66, z1 - 0.06), wood);
    rb.add(at(cyl(0.03, 0.08, 0.36, 12), tx, 0.84, z1 - 0.28), M("ykBrassL", "#b8964a"));
    const shade = new THREE.Mesh(cyl(0.11, 0.2, 0.22, 16), new THREE.MeshBasicMaterial({ color: "#f2d898" })); shade.position.set(tx, 1.1, z1 - 0.28); R.add(shade);
    // the window, its heavy curtains drawn shut
    // (fix 4) parted a little: cloth folds, and the night window shows between them
    // (fix 5: the window was cut by an edge in both pictures) over the bed's head, higher: whole in the bed picture, out of the other
    const wx = ox + H2.winX, cw = 0.5; { const wn = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.9), new THREE.MeshBasicMaterial({ map: nightWinTex() })); wn.rotation.y = Math.PI; wn.position.set(wx, 1.75, z1 - 0.03); R.add(wn); }
    for (const s2 of [-1, 1]) { const c = new THREE.Mesh(new THREE.BoxGeometry(cw, 2.3, 0.06), lam("ykCurtain2", () => ({ map: curtainTex(), color: "#ffffff" }))); c.position.set(wx + s2 * (cw / 2 + 0.2), 1.7, z1 - 0.12); R.add(c); }
    rb.add(B(wx - 0.75, 2.86, z1 - 0.2, wx + 0.75, 2.92, z1 - 0.04), M("ykBrassL", "#b8964a"));
    // the empty armchair, turned a little toward the bed
    { const ch = new THREE.Group(), red = M("ykChair", "#6a2a2a"), cb = new Batch();
      cb.add(B(-0.36, 0.0, -0.34, 0.36, 0.44, 0.34), red); cb.add(B(-0.36, 0.44, 0.22, 0.36, 1.05, 0.36), red); for (const s2 of [-1, 1]) cb.add(B(s2 * 0.36 - 0.07, 0.44, -0.34, s2 * 0.36 + 0.07, 0.66, 0.34), red);
      cb.add(B(-0.3, 0.44, -0.3, 0.3, 0.5, 0.22), M("ykChairS", "#7a3434")); cb.build(ch, true); ch.position.set(ox + H2.chairX, 0, H2.chairZ); ch.rotation.y = 0.35; R.add(ch); }
    // the hat stand with his top hat and his black coat on it
    { const sx2 = ox + H2.standX, sz = H2.standZ; rb.add(at(cyl(0.025, 0.03, 1.72, 10), sx2, 0.86, sz), wood); rb.add(at(cyl(0.22, 0.24, 0.04, 16), sx2, 0.02, sz), wood);
      for (const a of [0, 2.1, 4.2]) { const pg = new THREE.CylinderGeometry(0.012, 0.012, 0.22, 6); pg.rotateZ(1.0); pg.rotateY(a); pg.translate(sx2 + 0.08 * Math.cos(a), 1.62, sz - 0.08 * Math.sin(a)); rb.add(pg, wood); }
      const blk = M("ykHatBlk", "#1a1a20"); rb.add(at(cyl(0.16, 0.15, 0.24, 20), sx2, 1.86, sz), blk); rb.add(at(cyl(0.25, 0.25, 0.02, 24), sx2, 1.74, sz), blk);
      rb.add(at(cyl(0.162, 0.162, 0.04, 20), sx2, 1.77, sz), M("ykHatBand", "#3a3a44"));
      // (fix 5: a plain black box read as no coat) a frock coat hung by its collar: sloping shoulders, sleeves hanging at its
      // sides, the skirt flaring to the knee, a grey lapel V and a row of buttons
      { const cs = new THREE.Shape(); cs.moveTo(-0.05, 1.64); cs.lineTo(-0.2, 1.56); cs.lineTo(-0.25, 1.5); cs.lineTo(-0.26, 1.02); cs.lineTo(-0.2, 1.0); cs.lineTo(-0.2, 0.98);
        cs.lineTo(-0.27, 0.72); cs.lineTo(0.27, 0.72); cs.lineTo(0.2, 0.98); cs.lineTo(0.2, 1.0); cs.lineTo(0.26, 1.02); cs.lineTo(0.25, 1.5); cs.lineTo(0.2, 1.56); cs.lineTo(0.05, 1.64); cs.lineTo(-0.05, 1.64);
        const cg = new THREE.ExtrudeGeometry(cs, { depth: 0.12, bevelEnabled: false }); cg.translate(sx2, 0, sz - 0.06); rb.add(cg, M("ykCoat", "#24242c"));
        const lp = new THREE.Shape(); lp.moveTo(-0.09, 1.6); lp.lineTo(0.09, 1.6); lp.lineTo(0.0, 1.3); lp.lineTo(-0.09, 1.6);
        const lg = new THREE.ShapeGeometry(lp); lg.rotateY(Math.PI); lg.translate(sx2, 0, sz - 0.065); rb.add(lg, M("ykLapel", "#5a5a66"));
        for (const sl of [-1, 1]) rb.add(B(sx2 + sl * 0.205 - 0.004, 1.03, sz - 0.068, sx2 + sl * 0.205 + 0.004, 1.48, sz - 0.062), M("ykCoatSeam", "#3e3e4a"));
        for (const by of [1.24, 1.14, 1.04]) { const bt = new THREE.CircleGeometry(0.014, 10); bt.rotateY(Math.PI); bt.translate(sx2, by, sz - 0.066); rb.add(bt, M("ykCoatBtn", "#6a6a76")); } } }
    rb.build(R, true); }
  const win = new THREE.PointLight("#fff6e0", 0, 14, 1.1); win.position.set(ox + 1.6, 2.5, 1.0); G.add(win);
  const lamp = new THREE.PointLight("#ffe0a8", 0, 10, 1.2); lamp.position.set(ox - 0.5, h - 0.7, -0.6); G.add(lamp);
  noInk(G);
  return { group: G, dress, win, lamp, stack };
}

// =====================================================================================================================
export type TubeKind = "dig" | "bakerloo" | "picc" | "hamp" | "district" | "empty";
export type TubeSet = { group: THREE.Group; tunnel: THREE.Group; station: THREE.Group; boards: Record<Exclude<TubeKind, "dig">, THREE.Group>; train: THREE.Group; lamps: THREE.PointLight[]; tiles: THREE.MeshLambertMaterial; band: THREE.MeshLambertMaterial; roundel: THREE.Group; loco: THREE.Group; crail: THREE.Group; lift: THREE.Mesh };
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
    rb.add(B(ox - 0.45, 0.15, L - 14.2, ox + 0.45, 0.8, L - 12.6), M("ykTip", "#5a4a3a")); rb.add(B(ox - 0.4, 0.8, L - 14.1, ox + 0.4, 0.98, L - 12.7), M("ykClay", "#8a7458"));  // (fix 4) behind every camera: it was cut by the frame edge
    rb.build(tunnel, true);
    // (fix 5) the tunnel's far end (seen in the reverse angle from the shield): the lit working shaft's foot, never a black hole
    { const cv = document.createElement("canvas"); cv.width = 256; cv.height = 256; const g = cv.getContext("2d")!; const gr = g.createRadialGradient(128, 150, 10, 128, 128, 128);
      gr.addColorStop(0, "#fff0c8"); gr.addColorStop(0.45, "#e0c088"); gr.addColorStop(1, "#7a6040"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
      const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace;
      const cap = new THREE.Mesh(new THREE.CircleGeometry(r + 0.02, 40), new THREE.MeshBasicMaterial({ map: tx })); cap.position.set(ox, ay, -19.9); tunnel.add(cap); }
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
      for (let z = 8; z < L - 6; z += 12) { const m = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 0.585), lam("ykBd" + k, () => ({ map: nameBoardTex(txt, bg) }))); m.position.set(sx + wx, wy, z); m.rotation.y = -Math.PI / 2; m.rotateX(0); m.name = "pw"; boards[k].add(m); }
      // the same name on the far (track-side) wall, high above the train's roof, readable from the platform across the track
      // (Yerkes review 1, fault 22: the platform-wall boards are seen edge-on from every platform camera)
      for (let z = 14; z < L - 6; z += 12) { const yb = 3.75, xb = -Math.sqrt(r * r - (yb - ay) * (yb - ay)) + 0.1; const m = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 0.7), lam("ykBd" + k, () => ({ map: nameBoardTex(txt, bg) })));
        m.position.set(sx + xb, yb, z); m.lookAt(sx, ay, z); m.name = "tw"; boards[k].add(m); } }
    station.add(boards.empty);
    // the train: three cars (maroon, a cream window band, gated ends), along the track, posed by the world
    const tb = new Batch(), body = M("ykTrBody", "#6e2a24"), band = M("ykTrBand", "#e8dcc0"), roofM = M("ykTrRoof", "#2e2a2a"), glass = M("ykTrGlass", "#c8b888"), iron = M("ykTrIron", "#2a2a2e");
    for (let c = 0; c < 3; c++) { const z = c * 15.2; tb.add(B(-1.25, 0.45, z, 1.25, 2.85, z + 14.6), body); tb.add(B(-1.27, 1.45, z + 0.3, 1.27, 2.35, z + 14.3), band);
      for (let i = 0; i < 9; i++) tb.add(B(-1.29, 1.55, z + 0.9 + i * 1.45, 1.29, 2.25, z + 2.0 + i * 1.45), glass);
      tb.add(B(-1.2, 2.85, z, 1.2, 3.05, z + 14.6), roofM); for (const s of [0.6, 13.6]) tb.add(B(-1.0, 0.1, z + s - 0.5, 1.0, 0.45, z + s + 0.5), iron); }
    // the first car's front (it faces -z): a cab with two windows, a destination board and a headlamp
    { const z = 0; for (const xx of [-0.6, 0.6]) tb.add(B(xx - 0.38, 1.5, z - 0.03, xx + 0.38, 2.3, z), glass);
      tb.add(B(-0.7, 2.42, z - 0.03, 0.7, 2.72, z), M("ykTrDest", "#1e1e22")); const hl = new THREE.CylinderGeometry(0.13, 0.13, 0.06, 16); hl.rotateX(Math.PI / 2); hl.translate(0, 1.05, z - 0.03); tb.add(hl, M("ykTrLamp", "#fff2c0"));
      tb.add(B(-1.25, 0.3, z - 0.12, 1.25, 0.5, z), iron); }
    tb.build(train, true); train.position.set(sx - 1.0, 0, 6); station.add(train);
    for (let z = 10; z < L; z += 16) { const gl = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 10), new THREE.MeshBasicMaterial({ color: "#fff0c8" })); gl.position.set(sx + 0.4, ay + r - 0.25, z); station.add(gl); }
    for (const z of [14, 40, 66, 92]) { const pl = new THREE.PointLight("#ffecc0", 0, 30, 1.2); pl.position.set(sx + 0.6, ay + 2.4, z); station.add(pl); lamps.push(pl); } }
  // the Underground's roundel on a sign hung from the vault (the hook's "London's Tube", Yerkes review 1, fault 1); the world
  // places it and its two hanging rods
  const roundel = new THREE.Group();
  { const m = new THREE.Mesh(new THREE.CircleGeometry(0.75, 40), new THREE.MeshBasicMaterial({ map: roundelTex(), transparent: true, alphaTest: 0.5, side: THREE.DoubleSide })); m.name = "disc"; roundel.add(m);
    const back = new THREE.Mesh(new THREE.CircleGeometry(0.8, 40), M("ykRdBack", "#2a2a30")); back.position.z = 0.02; back.rotation.y = Math.PI; roundel.add(back);
    for (const s2 of [-1, 1]) { const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 1, 6), M("ykRdRod", "#3a3a40")); rod.name = "rod"; rod.position.x = s2 * 0.45; roundel.add(rod); }
    roundel.visible = false; station.add(roundel); }
  // a District Railway steam tank engine (Yerkes review 1, fault 15: "steam-hauled" had no steam engine): dark green, a black
  // smokebox and chimney, a red buffer beam, three solid driving wheels a side with a coupling rod, a cab at the back. Its
  // front faces -z; the world sets its position on the track
  const loco = new THREE.Group();
  { const lb = new Batch(), green = M("ykLocoG", "#2e4a34"), black = M("ykLocoB", "#1e1e22"), red = M("ykLocoR", "#a02a22"), brass = M("ykLocoBr", "#c8a050"), steel = M("ykLocoS", "#8a8a90");
    const ay2 = 1.85; { const bo = new THREE.CylinderGeometry(0.72, 0.72, 5.4, 24); bo.rotateX(Math.PI / 2); bo.translate(0, ay2, 4.2); lb.add(bo, green); }
    { const sm = new THREE.CylinderGeometry(0.76, 0.76, 1.1, 24); sm.rotateX(Math.PI / 2); sm.translate(0, ay2, 1.55); lb.add(sm, black); }
    { const dr = new THREE.CircleGeometry(0.62, 24); dr.rotateY(Math.PI); dr.translate(0, ay2, 0.99); lb.add(dr, M("ykLocoD", "#2a2a2e")); }
    lb.add(at(cyl(0.2, 0.24, 1.0, 16), 0, ay2 + 1.15, 1.6), black); lb.add(at(cyl(0.26, 0.26, 0.12, 16), 0, ay2 + 1.66, 1.6), black);
    lb.add(at(cyl(0.26, 0.32, 0.45, 16), 0, ay2 + 0.85, 4.3), brass);
    for (const s2 of [-1, 1]) lb.add(B(s2 * 0.62, 0.9, 1.2, s2 * 1.2, ay2 + 0.2, 6.6), green);
    lb.add(B(-1.25, 0.88, 0.9, 1.25, 1.0, 9.4), black);
    lb.add(B(-1.25, 0.55, 0.75, 1.25, 1.05, 0.95), red); for (const s2 of [-1, 1]) { lb.add(at(cyl(0.07, 0.07, 0.35, 10), s2 * 0.85, 0.8, 0.6, Math.PI / 2), steel); lb.add(at(cyl(0.18, 0.18, 0.05, 14), s2 * 0.85, 0.8, 0.42, Math.PI / 2), steel); }
    lb.add(B(-1.2, 1.0, 6.9, 1.2, 3.25, 9.3), green); lb.add(B(-1.3, 3.25, 6.8, 1.3, 3.4, 9.4), black);
    for (const s2 of [-1, 1]) lb.add(B(s2 * 1.21 - 0.01, 2.0, 7.3, s2 * 1.21 + 0.01, 2.8, 8.1), M("ykLocoW", "#c8b888"));
    lb.add(B(-0.7, 2.2, 6.88, 0.7, 2.9, 6.9), M("ykLocoW", "#c8b888"));
    for (const s2 of [-1, 1]) { for (const wz of [3.0, 4.7, 6.4]) { const w = new THREE.CylinderGeometry(0.72, 0.72, 0.12, 28); w.rotateZ(Math.PI / 2); w.translate(s2 * 0.78, 0.74, wz); lb.add(w, green);
        const rim = new THREE.TorusGeometry(0.68, 0.05, 6, 28); rim.rotateY(Math.PI / 2); rim.translate(s2 * 0.85, 0.74, wz); lb.add(rim, black);
        const hub = new THREE.CylinderGeometry(0.14, 0.14, 0.16, 12); hub.rotateZ(Math.PI / 2); hub.translate(s2 * 0.86, 0.74, wz); lb.add(hub, black); }
      lb.add(B(s2 * 0.88 - 0.03, 0.58, 3.0, s2 * 0.88 + 0.03, 0.7, 6.4), steel);
      const pw = new THREE.CylinderGeometry(0.42, 0.42, 0.1, 20); pw.rotateZ(Math.PI / 2); pw.translate(s2 * 0.75, 0.44, 1.5); lb.add(pw, black); }
    lb.build(loco, true); loco.visible = false; station.add(loco); }
  // the new conductor rails being laid (electrification): a centre rail and an outside rail on white pot insulators; the world
  // shows the stretch from z0 to z1 (scale along z)
  const crail = new THREE.Group();
  { const cb = new Batch(), st2 = M("ykCrail", "#d8d8dc"), pot = M("ykPot", "#f4f2ea");
    for (const xx of [0, -1.15]) { cb.add(B(xx - 0.04, 0.12, 0, xx + 0.04, 0.2, 1), st2); }
    cb.build(crail, true);
    const pots = new THREE.Group(); pots.name = "pots"; crail.add(pots);
    for (let k = 0; k < 40; k++) for (const xx of [0, -1.15]) { const pm = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.12, 10), pot); pm.position.set(xx, 0.06, k * 2.0); pots.add(pm); }
    crail.visible = false; station.add(crail); }
  // (fix 4) the next length of conductor rail, lifted at one end by the workman laying it (posed by the world, 1 m long along z)
  const lift = new THREE.Mesh(B(-0.07, -0.06, 0, 0.07, 0.06, 1), M("ykCrail", "#d8d8dc")); lift.visible = false; station.add(lift);
  noInk(G); shadowAll(G);
  return { group: G, tunnel, station, boards, train, lamps, tiles, band: frieze, roundel, loco, crail, lift };
}
