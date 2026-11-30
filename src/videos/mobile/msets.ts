// The Mobile Bay sets (place.ts says where). Built to the background rules and the production checklist: skies are
// closed, the water moves and breaks white along every hull and the beach, nothing floats (dune grass and the fort stand
// on the sand, every torpedo is moored to the bed), the fort stands on level ground, flags read at phone size.
import * as THREE from "three";
import { Batch, boxGeo, V, lam } from "../bridge/build";
import { planksHD } from "../bridge/paint";
import { mergeFacets, bushGeo, dustMotes } from "../bridge/scenery";
import { M, noInk, shadowAll, sheet, flame } from "../frozen/fsets";
import { NOINK } from "../bridge/ink";
import { SET, V3, bayY, shoreX, BED_Y, FORT, FORT_R, FORT_H, FORT_Y, BUOY, FIELD, SINK, SLOOP, CONSORT, MONITOR, ROOM, DESK, MAP } from "./place";
import { labelTex, mbSkyTex, SkyKind, sandTex, fortBrickTex, hullTex, copperTex, plateTex, ratlineTex, kegTex, foamTex, ceilTex, flag1864Tex, boardTex, Page, rep } from "./mpaint";

const M4 = (x: number, y: number, z: number, ry = 0, s = 1) => new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)), V(s, s, s));
type Fol = { g: THREE.BufferGeometry; m: THREE.Matrix4; tint?: number }[];
const B = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, tile = 0) => boxGeo(V(Math.min(x0, x1), Math.min(y0, y1), Math.min(z0, z1)), V(Math.max(x0, x1), Math.max(y0, y1), Math.max(z0, z1)), tile, true);
const rr = (k: number) => { const s = Math.sin(k * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const rod = (a: THREE.Vector3, c: THREE.Vector3, r: number, seg = 6, r2 = r) => { const d = c.clone().sub(a), g = new THREE.CylinderGeometry(r2, r, d.length(), seg); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.clone().normalize())); g.translate((a.x + c.x) / 2, (a.y + c.y) / 2, (a.z + c.z) / 2); return g; };
const D2 = THREE.DoubleSide;
/** the bay's water (after frozen/fsets waterMat): the same moving sheet, with small soft round crest flecks instead of
 *  square ones, and less of the sky in it, so it reads as green Gulf water */
const waterMat = (deep: string, shallow: string, sky: string, key: string) => {
  const U = { uTime: { value: 0 }, uSun: { value: new THREE.Vector3(0.5, 0.4, -0.7) }, uDeep: { value: new THREE.Color(deep) }, uShal: { value: new THREE.Color(shallow) }, uSky: { value: new THREE.Color(sky) }, uAmp: { value: 1 } };
  const m = new THREE.MeshLambertMaterial({ color: 0xffffff });
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nuniform float uTime, uAmp;\nvarying vec3 vWP; varying vec3 vWN;\nfloat wv(vec2 p){ return 0.11*sin(p.x*0.9+uTime*1.3)+0.07*sin(p.y*1.3-uTime*1.7+p.x*0.4)+0.04*sin((p.x+p.y)*2.6+uTime*2.4)+0.025*sin(p.x*5.1-p.y*3.7+uTime*3.1); }")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvec4 wp0 = modelMatrix * vec4(position, 1.0);\nfloat hh = wv(wp0.xz) * uAmp;\ntransformed.y += hh;\nfloat ex = (wv(wp0.xz + vec2(0.15, 0.0)) - wv(wp0.xz - vec2(0.15, 0.0))) * uAmp / 0.3, ez = (wv(wp0.xz + vec2(0.0, 0.15)) - wv(wp0.xz - vec2(0.0, 0.15))) * uAmp / 0.3;\nvWN = normalize(vec3(-ex, 1.0, -ez));\nvWP = (modelMatrix * vec4(transformed, 1.0)).xyz;");
    sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nuniform float uTime; uniform vec3 uSun, uDeep, uShal, uSky; varying vec3 vWP; varying vec3 vWN;\nfloat hs(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }")
      .replace("#include <map_fragment>", `
  vec3 Vd = normalize(cameraPosition - vWP); vec3 N = normalize(vWN);
  float fr = pow(1.0 - max(dot(N, Vd), 0.0), 3.0);
  vec3 wc = mix(uShal, uDeep, clamp(0.35 + 0.5 * N.x + 0.3 * sin(vWP.x * 0.21 + vWP.z * 0.13), 0.0, 1.0));
  wc = mix(wc, uSky, 0.08 + 0.55 * fr);
  vec2 q = vWP.xz * vec2(1.1, 2.3) + vec2(uTime * 0.5, uTime * 0.2); vec2 cg = floor(q), cf = fract(q) - 0.5;
  float fl = step(0.93, hs(cg)) * smoothstep(0.45, 0.12, length(cf * vec2(1.0, 1.6))) * smoothstep(0.03, 0.16, vWP.y);
  wc = mix(wc, vec3(0.95, 0.97, 1.0), fl * 0.7);
  vec3 Hh = normalize(normalize(uSun) + Vd); float sp = pow(max(dot(N, Hh), 0.0), 120.0);
  diffuseColor.rgb = wc + vec3(1.0, 0.92, 0.78) * sp * 1.6;`)
      .replace("#include <lights_fragment_end>", "#include <lights_fragment_end>\n  reflectedLight.directDiffuse = diffuseColor.rgb * 0.62; reflectedLight.indirectDiffuse = diffuseColor.rgb * 0.38;");
  };
  m.customProgramCacheKey = () => "mbWater_" + key;
  return { mat: m, U };
};
/** a sky all the way round with a lid in its top colour (checklist: skies are closed) */
const skyPl = (G: THREE.Object3D, kind: SkyKind, top: string, x: number, z: number, r: number, h: number, y0: number) => {
  const tx = mbSkyTex(kind).clone(); tx.wrapS = THREE.RepeatWrapping; tx.repeat.set(3, 1); tx.needsUpdate = true;
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 64, 1, true), new THREE.MeshBasicMaterial({ map: tx, side: THREE.BackSide, fog: false, depthWrite: false }));
  m.position.set(x, y0 + h / 2, z); m.layers.set(NOINK); m.renderOrder = -6;
  const lid = new THREE.Mesh(new THREE.CircleGeometry(r, 64), new THREE.MeshBasicMaterial({ color: new THREE.Color(top), fog: false, depthWrite: false, side: D2 }));
  lid.rotation.x = Math.PI / 2; lid.position.y = h / 2 - 0.5; lid.renderOrder = -5; lid.layers.set(NOINK); m.add(lid); G.add(m); return m; };
const mk = (G: THREE.Object3D, l: Fol, key: string, col: string, extra: THREE.MeshLambertMaterialParameters = {}) => { if (!l.length) return null; const a = new THREE.Mesh(mergeFacets(l), lam(key, () => ({ color: col, vertexColors: true, flatShading: true, ...extra }))); shadowAll(a); G.add(a); return a; };

// ---------------- hulls ----------------
type Beam = (u: number) => number;
/** half beam along a wooden hull: u = 0 at the stern (a narrow rounded counter), 1 at the stem */
const beamShip: Beam = (u) => { const a = u < 0.16 ? 0.32 + 0.68 * Math.sin((u / 0.16) * Math.PI / 2) : 1, b = u > 0.6 ? Math.pow(Math.cos(((u - 0.6) / 0.4) * Math.PI / 2), 0.7) : 1; return Math.max(0.02, a * b); };
/** an ironclad's raft: pointed at both ends */
const beamRaft: Beam = (u) => Math.max(0.03, Math.pow(Math.sin(Math.PI * Math.min(1, Math.max(0, u))), 0.5));
/** a hull surface lofted through stations along x: the section profile [k, y] (k = share of the half beam) on both sides */
const loft = (L: number, hb: number, prof: [number, number][], beam: Beam = beamShip, n = 44) => {
  const pos: number[] = [], uv: number[] = [], idx: number[] = [], m = prof.length;
  for (const side of [1, -1]) {
    const base = pos.length / 3;
    for (let i = 0; i <= n; i++) { const u = i / n, x = -L / 2 + u * L, w = hb * beam(u); for (let j = 0; j < m; j++) { pos.push(x, prof[j][1], side * w * prof[j][0]); uv.push((u * L) / 9, prof[j][1] / 4.5); } }
    for (let i = 0; i < n; i++) for (let j = 0; j < m - 1; j++) { const a = base + i * m + j, b = a + m, c = b + 1, d = a + 1; if (side > 0) idx.push(a, b, c, a, c, d); else idx.push(a, c, b, a, d, c); }
  }
  // close the stern between the two sides
  for (let j = 0; j < m - 1; j++) { const a = j, d = j + 1, b = (n + 1) * m + j, c = b + 1; idx.push(a, d, c, a, c, b); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
};
const planShape = (L: number, hb: number, beam: Beam = beamShip, n = 44) => { const p: THREE.Vector2[] = []; for (let i = 0; i <= n; i++) { const u = i / n; p.push(new THREE.Vector2(-L / 2 + u * L, hb * beam(u))); } for (let i = n; i >= 0; i--) { const u = i / n; p.push(new THREE.Vector2(-L / 2 + u * L, -hb * beam(u))); } return new THREE.Shape(p); };
const flat = (s: THREE.Shape, y: number) => new THREE.ShapeGeometry(s).rotateX(-Math.PI / 2).translate(0, y, 0);
/** a broken white line of foam round a hull at the waterline */
const foamRing = (L: number, hb: number, beam: Beam) => { const s = planShape(L + 1.6, hb + 0.9, beam), h = planShape(L - 0.2, hb - 0.12, beam); s.holes.push(new THREE.Path(h.getPoints()));
  const m = new THREE.Mesh(flat(s, 0.1), new THREE.MeshBasicMaterial({ map: rep(foamTex(), 0.12, 0.12), transparent: true, opacity: 0.85, depthWrite: false })); m.renderOrder = 2; return m; };
const flagMesh = (w: number) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w * 0.58, 8, 2), new THREE.MeshLambertMaterial({ map: flag1864Tex(), side: D2 })); const p = m.geometry.attributes.position as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) p.setZ(i, 0.12 * Math.sin(p.getX(i) * 2.4)); m.geometry.computeVertexNormals(); return m; };
/** a shroud panel: ratlines on a quad from the rail (wide) up to the top (narrow) */
const shroud = (x0: number, x1: number, y0: number, z0: number, xt: number, y1: number, z1: number) => { const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute([x0, y0, z0, x1, y0, z0, xt + 0.5, y1, z1, xt - 0.5, y1, z1], 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2)); g.setIndex([0, 1, 2, 0, 2, 3]); g.computeVertexNormals(); return g; };

const HULLB = () => lam("mbHullBlack", () => ({ map: rep(hullTex("black", "#2a2624", "#0e0c0c"), 1, 1), side: D2 }));
const COPPER = () => lam("mbCopperM", () => ({ map: rep(copperTex(), 1, 1), side: D2 }));
const DECKM = () => lam("mbDeckM", () => ({ map: planksHD(), color: "#d8c8a4" }));
const SPAR = () => M("mbSpar", "#8a6a44"), ROPE = () => M("mbRope", "#2a221c"), SAIL = () => M("mbSail", "#e9e2cf"), IRONB = () => M("mbGunIron", "#1e1e22");
const RATS = () => lam("mbRats", () => ({ map: ratlineTex(), alphaTest: 0.45, side: D2 }));

/** a wooden steam sloop-of-war (the Hartford, the Brooklyn and their sisters): black hull over copper, a pale strake,
 *  guns through the bulwarks, three masts with tops, yards and furled sails, shrouds with ratlines, a funnel, the flag */
export const sloop = (): THREE.Group => {
  const g = new THREE.Group(), b = new Batch(), S = SLOOP, L = S.L, hb = S.hb, zAt = (x: number) => hb * beamShip((x + L / 2) / L);
  b.add(loft(L, hb, [[0.05, -5.2], [0.5, -4.8], [0.85, -3.4], [0.97, -1.4], [1, -0.25]]), COPPER());
  b.add(loft(L, hb, [[1, -0.25], [1, 2.6], [0.975, S.deck], [0.955, S.rail]]), HULLB());
  b.add(loft(L, hb * 1.006, [[1, 2.7], [0.992, 3.2]]), M("mbStrake", "#e6dcc0", { side: D2 }));
  b.add(flat(planShape(L - 0.6, hb * 0.955), S.deck), DECKM());
  // the guns: nine a side on the spar deck, muzzles out through ports in the bulwarks
  const wood = lam("mbCarriage", () => ({ map: planksHD(), color: "#7a4a30" }));
  for (let k = 0; k < 9; k++) { const x = -19 + k * 4.4; for (const s of [-1, 1]) { const z = s * zAt(x) * 0.965;
    b.add(B(x - 0.5, S.deck + 0.35, z - s * 0.02, x + 0.5, S.deck + 1.05, z + s * 0.06), M("mbPort", "#0c0a0a"));
    b.add(new THREE.CylinderGeometry(0.2, 0.27, 3.2, 10).rotateX(Math.PI / 2).translate(x, S.deck + 0.72, z - s * 0.8), IRONB());
    b.add(B(x - 0.45, S.deck, z - s * 2.6, x + 0.45, S.deck + 0.5, z - s * 1.0), wood); } }
  // masts, tops, yards with furled sails, shrouds
  const H = [35, 39, 29], tops = [S.top - 1, S.top, S.top - 4];
  S.masts.forEach((mx, i) => { const top = tops[i];
    b.add(rod(V(mx, S.deck - 0.4, 0), V(mx, top + 1.6, 0), 0.42, 10, 0.34), SPAR()); b.add(rod(V(mx, top - 0.8, 0.0), V(mx, H[i], 0), 0.26, 8, 0.14), SPAR());
    b.add(B(mx - 1.2, top, -1.6, mx + 1.0, top + 0.16, 1.6), SPAR());
    const yards: [number, number][] = i < 2 ? [[top - 2.6, 9.2], [top + (H[i] - top) * 0.52, 6.6]] : [[top - 2.2, 6.0]];
    for (const [y, hl] of yards) { b.add(rod(V(mx + 0.55, y, -hl), V(mx + 0.55, y, hl), 0.2, 8), SPAR()); b.add(rod(V(mx + 0.55, y + 0.3, -hl * 0.86), V(mx + 0.55, y + 0.3, hl * 0.86), 0.36, 8), SAIL()); }
    for (const s of [-1, 1]) b.add(shroud(mx - 3.4, mx + 2.2, S.rail, s * zAt(mx) * 0.955, mx, top, s * 1.2), RATS());
    // topmast shrouds: a narrow ladder on up
    for (const s of [-1, 1]) b.add(shroud(mx - 0.9, mx + 0.9, top + 0.2, s * 1.5, mx, top + (H[i] - top) * 0.5, s * 0.25), RATS()); });
  // stays and the bowsprit
  b.add(rod(V(L / 2 - 4, S.rail - 0.2, 0), V(L / 2 + 9, 8.6, 0), 0.32, 8, 0.2), SPAR());
  for (const [a, c] of [[V(S.masts[0], H[0] - 1, 0), V(L / 2 + 8.6, 8.5, 0)], [V(S.masts[0], tops[0], 0), V(L / 2 + 4, 7.4, 0)], [V(S.masts[1], H[1] - 1, 0), V(S.masts[0], tops[0] + 1, 0)], [V(S.masts[1], tops[1], 0), V(S.masts[0], S.deck + 3, 0)], [V(S.masts[2], H[2] - 1, 0), V(S.masts[1], tops[1] + 1, 0)], [V(S.masts[2], H[2] - 6, 0), V(-L / 2 + 1, S.rail + 1, 0)]] as [THREE.Vector3, THREE.Vector3][]) b.add(rod(a, c, 0.055, 5), ROPE());
  // the funnel, hatches, the wheel, a skylight, boats on the quarters
  b.add(new THREE.CylinderGeometry(0.95, 1.05, 9.5, 16).translate(S.funnel, S.deck + 4.75, 0), M("mbFunnel", "#1c1a1c"));
  for (const x of [11.5, 2.5, -8, -14]) b.add(B(x - 1.2, S.deck, -1.0, x + 1.2, S.deck + 0.4, 1.0), lam("mbHatch", () => ({ map: planksHD(), color: "#5a4030" })));
  b.add(B(S.wheel - 0.15, S.deck, -0.9, S.wheel + 0.15, S.deck + 1.1, 0.9), wood); b.add(new THREE.TorusGeometry(0.7, 0.07, 6, 16).rotateY(Math.PI / 2).translate(S.wheel + 0.25, S.deck + 1.25, 0), wood);
  for (let k = 0; k < 8; k++) b.add(rod(V(S.wheel + 0.25, S.deck + 1.25, 0), V(S.wheel + 0.25, S.deck + 1.25 + 0.85 * Math.cos((k * Math.PI) / 4), 0.85 * Math.sin((k * Math.PI) / 4)), 0.035, 5), wood);
  for (const s of [-1, 1]) { const bx = -24, bz = s * (zAt(bx) + 0.9); b.add(loft(7, 0.9, [[0.1, 0], [0.9, 0.3], [1, 1.0]], beamRaft, 10).translate(bx, S.rail + 0.3, bz), M("mbBoat", "#e9e4d6", { side: D2 }));
    for (const dx of [-2.4, 2.4]) b.add(rod(V(bx + dx, S.rail - 0.2, s * zAt(bx) * 0.95), V(bx + dx, S.rail + 2.2, bz), 0.07, 5), IRONB()); }
  b.build(g, true);
  // the flag on a staff at the stern, streaming aft
  const staff = new THREE.Mesh(rod(V(-L / 2 + 1.2, S.rail - 0.3, 0), V(-L / 2 - 0.6, S.rail + 7.5, 0), 0.09, 6), SPAR()); g.add(staff);
  const fl = flagMesh(4.6); fl.position.set(-L / 2 - 2.9, S.rail + 5.9, 0); g.add(fl);
  shadowAll(g); g.add(foamRing(L, hb, beamShip));
  return g;
};
/** a side-wheel gunboat (the Metacomet and the other consorts): low black hull, paddle boxes, a tall funnel, two pole masts */
export const gunboat = (): THREE.Group => {
  const g = new THREE.Group(), b = new Batch(), L = CONSORT.L, hb = 4.4, dk = CONSORT.deck;
  b.add(loft(L, hb, [[0.05, -3.0], [0.6, -2.6], [0.95, -1.2], [1, -0.2]], beamRaft), COPPER());
  b.add(loft(L, hb, [[1, -0.2], [1, dk], [0.97, dk + 0.9]], beamRaft), HULLB());
  b.add(flat(planShape(L - 0.6, hb * 0.95, beamRaft), dk), DECKM());
  const box = M("mbPaddleBox", "#d8d0bc");
  for (const s of [-1, 1]) { b.add(new THREE.CylinderGeometry(3.5, 3.5, 1.7, 22).rotateX(Math.PI / 2).translate(0, 1.5, s * (hb + 0.75)), box); b.add(B(-3.6, dk - 0.2, s * (hb - 0.2), 3.6, dk + 0.9, s * (hb + 1.6)), box); }
  b.add(new THREE.CylinderGeometry(0.7, 0.8, 8.5, 14).translate(-3.5, dk + 4.25, 0), M("mbFunnel", "#1c1a1c"));
  b.add(B(5, dk, -1.5, 9, dk + 2.3, 1.5), box); b.add(B(4.8, dk + 2.3, -1.7, 9.2, dk + 2.45, 1.7), M("mbRoofDark", "#3a3430"));
  for (const [mx, h] of [[14, 20], [-13, 18]] as [number, number][]) { b.add(rod(V(mx, dk, 0), V(mx, dk + h, 0), 0.22, 8, 0.1), SPAR()); b.add(rod(V(mx + 0.3, dk + h * 0.62, -4.2), V(mx + 0.3, dk + h * 0.62, 4.2), 0.12, 6), SPAR());
    for (const s of [-1, 1]) b.add(shroud(mx - 1.8, mx + 1.2, dk + 0.9, s * hb * 0.9, mx, dk + h * 0.6, s * 0.3), RATS()); }
  for (const x of [-17, 17]) b.add(new THREE.CylinderGeometry(0.24, 0.3, 3.0, 10).rotateZ(Math.PI / 2).translate(x, dk + 1.0, 0), IRONB());
  b.build(g, true); shadowAll(g); g.add(foamRing(L, hb, beamRaft));
  return g;
};
/** a sloop with her consort lashed to her port side */
export const pair = (): THREE.Group => { const g = new THREE.Group(), s = sloop(), c = gunboat(); c.position.set(-3, 0, CONSORT.z); g.add(s, c);
  const b = new Batch(); for (const x of [-16, -3, 12]) b.add(rod(V(x, SLOOP.rail - 0.2, -SLOOP.hb * 0.95), V(x - 3, CONSORT.deck + 0.9, CONSORT.z + 4.3), 0.07, 5), ROPE()); b.build(g, true); return g; };

const PLATE = () => lam("mbPlateM", () => ({ map: rep(plateTex("mon", "#4a4c52"), 0.25, 0.25) }));
/** a single-turret monitor (the Tecumseh and her sisters): an iron raft barely above the water, the round turret with
 *  its two guns and the pilot house on top, a funnel, the flag. Red lead under the waterline (seen when she rolls). */
export const monitor = (): THREE.Group => {
  const g = new THREE.Group(), b = new Batch(), Mo = MONITOR, L = Mo.L, hb = Mo.hb;
  const hull = new THREE.ExtrudeGeometry(planShape(L, hb, beamRaft), { depth: 1.1, bevelEnabled: false }).rotateX(-Math.PI / 2).translate(0, Mo.deck - 1.1, 0); b.add(hull, PLATE());
  b.add(loft(L - 2, hb - 0.7, [[0.05, -3.2], [0.7, -2.7], [1, -0.55]], beamRaft), M("mbRedLead", "#8a3a2c", { side: D2 }));
  const turret = lam("mbTurretM", () => ({ map: rep(plateTex("tur", "#54565c"), 0.5, 0.35) }));
  b.add(new THREE.CylinderGeometry(Mo.tr, Mo.tr, Mo.th, 30).translate(Mo.tx, Mo.deck + Mo.th / 2, 0), turret);
  b.add(new THREE.CylinderGeometry(Mo.tr + 0.12, Mo.tr + 0.12, 0.16, 30).translate(Mo.tx, Mo.deck + Mo.th + 0.08, 0), M("mbTurretTop", "#3a3c42"));
  b.add(new THREE.CylinderGeometry(1.0, 1.0, 1.5, 18).translate(Mo.tx, Mo.deck + Mo.th + 0.9, 0), turret);
  for (const s of [-1, 1]) { b.add(new THREE.CylinderGeometry(0.42, 0.42, 1.7, 12).rotateZ(Math.PI / 2).translate(Mo.tx + Mo.tr + 0.2, Mo.deck + 1.3, s * 0.95), IRONB()); b.add(new THREE.CylinderGeometry(0.62, 0.62, 0.1, 14).rotateZ(Math.PI / 2).translate(Mo.tx + Mo.tr * 0.985, Mo.deck + 1.3, s * 0.95), M("mbPort", "#0c0a0a")); }
  b.add(new THREE.CylinderGeometry(1.0, 1.1, 5.0, 16).translate(-6, Mo.deck + 2.5, 0), M("mbFunnel", "#1c1a1c")); b.add(new THREE.CylinderGeometry(0.5, 0.5, 2.2, 12).translate(-13, Mo.deck + 1.1, 0), M("mbFunnel", "#1c1a1c"));
  for (const x of [20, -20]) b.add(B(x - 0.6, Mo.deck, -0.6, x + 0.6, Mo.deck + 0.25, 0.6), M("mbTurretTop", "#3a3c42"));
  b.build(g, true);
  g.add(new THREE.Mesh(rod(V(-L / 2 + 4, Mo.deck, 0), V(-L / 2 + 3, Mo.deck + 6.5, 0), 0.07, 6), SPAR())); const fl = flagMesh(3.4); fl.position.set(-L / 2 + 1.2, Mo.deck + 5.4, 0); g.add(fl);
  shadowAll(g); const foam = foamRing(L, hb, beamRaft); foam.name = "foam"; g.add(foam);
  return g;
};
/** the Confederate ram Tennessee: a long low hull with a sloped iron casemate amidships, gun ports, one funnel */
export const ram = (): THREE.Group => {
  const g = new THREE.Group(), b = new Batch(), L = 64, hb = 7.2, iron = lam("mbRamM", () => ({ map: rep(plateTex("ram", "#4e4640"), 0.3, 0.3), side: D2 }));
  const hull = new THREE.ExtrudeGeometry(planShape(L, hb, beamRaft), { depth: 3.2, bevelEnabled: false }).rotateX(-Math.PI / 2).translate(0, -2.3, 0); b.add(hull, iron);
  // the casemate: a truncated pyramid
  { const x0 = 13, z0 = 6.0, x1 = 10.2, z1 = 3.4, y0 = 0.9, y1 = 4.0, P: number[] = [], I: number[] = [];
    const c = [[-x0, y0, -z0], [x0, y0, -z0], [x0, y0, z0], [-x0, y0, z0], [-x1, y1, -z1], [x1, y1, -z1], [x1, y1, z1], [-x1, y1, z1]];
    const q = (a: number, bb: number, cc: number, d: number) => { const o = P.length / 3; for (const k of [a, bb, cc, d]) P.push(...c[k]); I.push(o, o + 1, o + 2, o, o + 2, o + 3); };
    q(3, 2, 6, 7); q(1, 0, 4, 5); q(2, 1, 5, 6); q(0, 3, 7, 4); q(7, 6, 5, 4);
    const cg = new THREE.BufferGeometry(); cg.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); cg.setAttribute("uv", new THREE.Float32BufferAttribute(P.filter((_, i) => i % 3 !== 1).map((v) => v / 3), 2)); cg.setIndex(I); cg.computeVertexNormals(); b.add(cg, iron);
    for (const s of [-1, 1]) for (const x of [-7, 0, 7]) b.add(B(x - 0.6, 1.9, s * 4.75 - 0.25, x + 0.6, 2.9, s * 4.75 + 0.25), M("mbPort", "#0c0a0a"));
    b.add(B(x0 - 1.4, 1.9, -0.6, x0 - 0.6, 2.9, 0.6), M("mbPort", "#0c0a0a")); b.add(new THREE.CylinderGeometry(0.34, 0.4, 2.2, 10).rotateZ(-Math.PI / 2).translate(x0 - 0.2, 2.4, 0), IRONB()); }
  b.add(new THREE.CylinderGeometry(0.95, 1.05, 5.5, 16).translate(-2, 4.0 + 2.75, 0), M("mbFunnel", "#1c1a1c")); b.add(B(6, 4.0, -0.9, 8, 4.9, 0.9), iron);
  b.build(g, true); shadowAll(g); g.add(foamRing(L, hb, beamRaft));
  return g;
};
/** a torpedo of the kind the Confederates moored in the channel: a tarred keg with cone ends and primers on top */
const kegParts = (): THREE.BufferGeometry[] => [new THREE.CylinderGeometry(0.33, 0.33, 0.9, 14).rotateZ(Math.PI / 2), new THREE.ConeGeometry(0.33, 0.5, 14).rotateZ(-Math.PI / 2).translate(0.7, 0, 0), new THREE.ConeGeometry(0.33, 0.5, 14).rotateZ(Math.PI / 2).translate(-0.7, 0, 0),
  ...[-0.25, 0, 0.25].map((x) => new THREE.CylinderGeometry(0.035, 0.035, 0.16, 6).translate(x, 0.38, 0))];
export const keg = (): THREE.Group => { const g = new THREE.Group(), m = lam("mbKegHero", () => ({ map: kegTex(), color: "#ffe2b8", emissive: "#2a2018" })); for (const p of kegParts()) g.add(new THREE.Mesh(p, m));
  g.add(new THREE.Mesh(rod(V(0, -0.3, 0), V(0, -9, 0), 0.035, 5), ROPE())); shadowAll(g); return g; };

/** the guns on the fort's wall that bear on the channel: muzzle point and the way it points (set-local) */
export const FORT_GUNS: { p: V3; d: V3 }[] = [];

// =====================================================================================================================
export type BaySet = { group: THREE.Group; marks: THREE.Group; skies: Record<SkyKind, THREE.Mesh>; water: ReturnType<typeof waterMat>; near: THREE.Mesh; far: THREE.Mesh; ceil: THREE.Mesh;
  war: THREE.Group; today: THREE.Group; buoy: THREE.Group; hart: THREE.Group; brook: THREE.Group; pairs: THREE.Group[]; mons: THREE.Group[]; tec: THREE.Group; ram: THREE.Group; kegs: THREE.Group[];
  motes: ReturnType<typeof dustMotes>; drift: (t: number) => void };
export function buildBay(): BaySet {
  const G = new THREE.Group(), war = new THREE.Group(), today = new THREE.Group(); G.add(war, today);
  // ---- the sand of Mobile Point and the bed under the water ----
  { const g = sheet(-1700, 900, -900, 1600, 320, 300, bayY, 9), p = g.attributes.position as THREE.BufferAttribute, c = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) { const y = p.getY(i), x = p.getX(i), z = p.getZ(i), k = 0.9 + 0.14 * rr(Math.floor(x / 13) + Math.floor(z / 13) * 17), wet = y < 0.5 ? 0.78 : 1, deep = y < -1 ? 0.62 : 1; c.set([k * wet * deep * 0.96, k * wet * deep, k * wet * (deep < 1 ? 0.98 : 0.95)], i * 3); }
    g.setAttribute("color", new THREE.BufferAttribute(c, 3)); const m = new THREE.Mesh(g, lam("mbSandM", () => ({ map: sandTex(), vertexColors: true }))); m.receiveShadow = true; G.add(m); }
  // dune grass on the point (not on the fort's level ground, not on the wet beach)
  { const gr: Fol = []; for (let i = 0; i < 2600; i++) { const x = -1200 + rr(i + 100) * 1080, z = -500 + rr(i + 200) * 1500, y = bayY(x, z); if (y < 2.0 || Math.hypot(x - FORT[0], z - FORT[2]) < FORT_R + 46) continue;
      gr.push({ g: bushGeo(0.5, i, 3).scale(0.8, 1.5, 0.8), m: M4(x, y - 0.1, z, i), tint: 0.82 + 0.3 * rr(i + 300) }); }
    mk(G, gr, "mbDuneGrass", "#9aa868"); }
  // ---- Fort Morgan: a brick star fort, five bastions, earth on the wall top, guns over the parapet, the citadel inside ----
  { const b = new Batch(), brick = lam("mbBrickM", () => ({ map: rep(fortBrickTex(), 0.09, 0.09) })), [fx, , fz] = FORT, y0 = FORT_Y - 1.5, yt = FORT_Y + FORT_H;
    const star = (k: number) => { const p: THREE.Vector2[] = []; for (let i = 0; i < 5; i++) { const a = (i * 72 * Math.PI) / 180, a2 = a + (36 * Math.PI) / 180; p.push(new THREE.Vector2(Math.cos(a) * (FORT_R + 26) * k, Math.sin(a) * (FORT_R + 26) * k), new THREE.Vector2(Math.cos(a2) * FORT_R * 0.8 * k, Math.sin(a2) * FORT_R * 0.8 * k)); } return p; };
    const outer = star(1), ring = new THREE.Shape(outer); ring.holes.push(new THREE.Path(star(0.78)));
    b.add(new THREE.ExtrudeGeometry(ring, { depth: FORT_H + 1.5, bevelEnabled: false }).rotateX(-Math.PI / 2).translate(fx, y0, fz), brick);
    b.add(new THREE.ShapeGeometry(ring).rotateX(-Math.PI / 2).translate(fx, yt + 0.03, fz), M("mbTerre", "#8a9060"));
    // a low parapet along the outer edge
    { const par = new THREE.Shape(outer); par.holes.push(new THREE.Path(star(0.955))); b.add(new THREE.ExtrudeGeometry(par, { depth: 1.1, bevelEnabled: false }).rotateX(-Math.PI / 2).translate(fx, yt, fz), brick); }
    // the citadel: a ten-sided brick barracks with a slate roof
    b.add(new THREE.CylinderGeometry(27, 27, 8.5, 10).translate(fx, FORT_Y + 4.2, fz), brick); b.add(new THREE.ConeGeometry(29, 5, 10).translate(fx, FORT_Y + 11, fz), M("mbSlate", "#4a4a52"));
    // guns en barbette on the faces that look at the channel (+x) and the Gulf (-z); shape y maps to world -z
    const carr = lam("mbFortCarr", () => ({ map: planksHD(), color: "#6a4a34" }));
    for (let i = 0; i < outer.length; i++) { const a = outer[i], c = outer[(i + 1) % outer.length], ex = c.x - a.x, ez = -(c.y - a.y), el = Math.hypot(ex, ez), nx0 = ez / el, nz0 = -ex / el;
      const mx = (a.x + c.x) / 2, mz = -(a.y + c.y) / 2, sgn = nx0 * mx + nz0 * mz > 0 ? 1 : -1, nx = nx0 * sgn, nz = nz0 * sgn; if (nx < 0.25 && nz > -0.6) continue;
      for (let d = 9; d < el - 6; d += 10) { const px = fx + a.x + (ex / el) * d - nx * 3.2, pz = fz - a.y + (ez / el) * d - nz * 3.2, ang = Math.atan2(nx, nz);
        const gun = new THREE.CylinderGeometry(0.3, 0.42, 4.2, 12).rotateX(Math.PI / 2).translate(0, 1.75, 1.4), cg = B(-0.7, 0, -1.4, 0.7, 1.3, 1.2), mm = M4(px, yt, pz, ang);
        b.add(gun, IRONB(), mm); b.add(cg, carr, mm); FORT_GUNS.push({ p: [px + nx * 3.7, yt + 1.75, pz + nz * 3.7], d: [nx, 0, nz] }); } }
    b.build(G, true);
    // the flagstaff on the wall; the flag flies there today (1864's colours are left out)
    const pole = new THREE.Mesh(rod(V(fx + 40, yt, fz - 30), V(fx + 40, yt + 20, fz - 30), 0.16, 8, 0.1), M("mbPoleW", "#e8e4d8")); pole.castShadow = true; G.add(pole);
    const fl = flagMesh(7); fl.position.set(fx + 43.6, yt + 17.6, fz - 30); fl.castShadow = true; today.add(fl); }
  // ---- the black buoy at the east end of the torpedo field; the torpedoes; the pilings far to the west ----
  const buoy = new THREE.Group(); { const bb = new Batch(), blk = M("mbBuoyBlk", "#141416"); bb.add(new THREE.CylinderGeometry(0.85, 0.95, 1.9, 16).translate(0, 0.45, 0), blk); bb.add(new THREE.ConeGeometry(0.85, 1.2, 16).translate(0, 2.0, 0), blk); bb.add(rod(V(0, 2.4, 0), V(0, 3.6, 0), 0.06, 5), blk); bb.add(rod(V(0, -0.4, 0), V(0, BED_Y, 0), 0.05, 5), ROPE()); bb.build(buoy, true); buoy.position.set(BUOY[0], 0, BUOY[2]); war.add(buoy); }
  { const kg: Fol = [], moor: Fol = [], parts = kegParts(); let i = 0;
    for (const z0 of FIELD.zs) for (let x = FIELD.x0 + (z0 % 5); x < FIELD.x1; x += FIELD.dx) { i++; const z = z0 + 3 * (rr(i) - 0.5), xx = x + 3 * (rr(i + 50) - 0.5), mm = M4(xx, -0.02, z, rr(i + 90) * 6.28);
      for (const p of parts) kg.push({ g: p, m: mm }); moor.push({ g: rod(V(0, -0.3, 0), V(1.2, bayY(xx + 1.2, z) + 0.15, 0), 0.04, 5), m: M4(xx, 0, z) }, { g: new THREE.CylinderGeometry(0.55, 0.7, 0.22, 10), m: M4(xx + 1.2, bayY(xx + 1.2, z) + 0.1, z) }); }
    const km = new THREE.Mesh(mergeFacets(kg), lam("mbKegField", () => ({ map: kegTex() }))); shadowAll(km); war.add(km); mk(war, moor, "mbMoor", "#2a2420"); }
  { const pl: Fol = []; for (let x = 470; x < 1300; x += 3.6) pl.push({ g: new THREE.CylinderGeometry(0.26, 0.3, 7, 7), m: M4(x, -0.6, 300 + 4 * Math.sin(x * 0.05)), tint: 0.8 + 0.3 * rr(x) }); mk(war, pl, "mbPiles", "#4a3a2c"); }
  // today: a steel buoy marks where the Tecumseh lies
  { const tb = new Batch(), red = M("mbBuoyRed", "#b8372a"); tb.add(new THREE.CylinderGeometry(0.9, 1.0, 2.0, 16).translate(0, 0.5, 0), red); tb.add(new THREE.ConeGeometry(0.9, 1.3, 16).translate(0, 2.15, 0), M("mbBuoyTop", "#e8e4d8")); tb.add(rod(V(0, -0.4, 0), V(0, BED_Y, 0), 0.05, 5), ROPE());
    const tg = new THREE.Group(); tb.build(tg, true); tg.position.set(SINK[0], 0, SINK[2]); today.add(tg); }
  // ---- the map beat: a red band over the torpedo field and two labels lying flat, read from the south ----
  const marks = new THREE.Group(); marks.visible = false; G.add(marks);
  { const lab = (text: string, col: string, w: number, x: number, y: number, z: number) => { const t = labelTex(text, col), m = new THREE.Mesh(new THREE.PlaneGeometry(w, w * 0.2).rotateX(-Math.PI / 2).rotateY(Math.PI / 2), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, fog: false })); m.position.set(x, y, z); m.renderOrder = 5; marks.add(m); };
    const band = new THREE.Mesh(new THREE.PlaneGeometry(FIELD.x1 - FIELD.x0 + 20, 60).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: "#e0332e", transparent: true, opacity: 0.4, depthWrite: false, fog: false })); band.position.set((FIELD.x0 + FIELD.x1) / 2, 0.9, 302); band.renderOrder = 4; marks.add(band);
    lab("TORPEDOES", "#ffffff", 200, 190, 1.4, 302); lab("FORT MORGAN", "#ffffff", 300, FORT[0] - 10, FORT_Y + FORT_H + 16, FORT[2]); lab("THE ONLY GAP", "#ffd166", 230, -58, 1.4, 300); }
  // ---- the ships (posed per shot) ----
  const hart = pair(), brook = pair(), pairs = [pair(), pair(), pair(), pair(), pair()], mons = [monitor(), monitor(), monitor()], tec = monitor(), rm = ram();
  for (const s of [hart, brook, ...pairs, ...mons, tec, rm]) { s.visible = false; G.add(s); }
  const kegs: THREE.Group[] = []; for (let i = 0; i < 8; i++) { const k = keg(); k.visible = false; G.add(k); kegs.push(k); }
  // ---- the water: a fine sheet that follows the camera, a coarse one out to the horizon; from below, a bright ceiling ----
  const water = waterMat("#2a5a66", "#5c9c94", "#d8e2e4", "mbBay"); water.U.uAmp.value = 1.7; 
  const near = new THREE.Mesh(new THREE.PlaneGeometry(720, 720, 300, 300).rotateX(-Math.PI / 2), water.mat); near.receiveShadow = true; G.add(near);
  const far = new THREE.Mesh(new THREE.PlaneGeometry(9000, 9000, 60, 60).rotateX(-Math.PI / 2), water.mat); far.position.y = -0.35; G.add(far);
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(1400, 1400).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ map: rep(ceilTex(), 40, 40) })); ceil.position.y = -0.02; ceil.visible = false; G.add(ceil);
  const skies = { morn: skyPl(G, "morn", "#5f8fc8", 0, 300, 2600, 1500, -120), smoke: skyPl(G, "smoke", "#7c8ea6", 0, 300, 2599, 1500, -120), today: skyPl(G, "today", "#3574c4", 0, 300, 2598, 1500, -120) };
  const motes = dustMotes(V(0, 4, 300), V(300, 8, 300), 200, new THREE.Color(1, 0.96, 0.86), 0.05, 0.4); G.add(motes.points);
  noInk(G);
  void shoreX; void flame;
  return { group: G, marks, skies, water, near, far, ceil, war, today, buoy, hart, brook, pairs, mons, tec, ram: rm, kegs, motes, drift: (t) => { water.U.uTime.value = t; motes.drift(t); } };
}

// =====================================================================================================================
export type RoomKind = "hold" | "news" | "study" | "museum";
export type RoomSet = { group: THREE.Group; dress: Record<RoomKind, THREE.Group>; board: THREE.MeshLambertMaterial; boardTex: Record<Page, THREE.Texture>;
  lamp: THREE.PointLight; win: THREE.PointLight; lantern: THREE.Group; dust: ReturnType<typeof dustMotes>; drift: (t: number) => void };
export function buildRoom(): RoomSet {
  const G = new THREE.Group(), ox = SET.room[0], { w, z0, z1, h } = ROOM;
  const dress = { hold: new THREE.Group(), news: new THREE.Group(), study: new THREE.Group(), museum: new THREE.Group() } as Record<RoomKind, THREE.Group>; for (const g of Object.values(dress)) G.add(g);
  const floorM = lam("mbRmFloor", () => ({ map: planksHD(), color: "#7a6048" })), wood = lam("mbRmWood", () => ({ map: planksHD(), color: "#6a4a30" })), dark = lam("mbRmDark", () => ({ map: planksHD(), color: "#3a2a20" }));
  const walls = (bb: Batch, wallM: THREE.Material, ceil: THREE.Material, fl: THREE.Material = floorM, hh = h) => { bb.add(B(ox - w, -0.1, z0, ox + w, 0, z1, 2), fl); bb.add(B(ox - w, hh, z0, ox + w, hh + 0.1, z1), ceil); bb.add(B(ox - w, 0, z1, ox + w, hh, z1 + 0.15, 2), wallM); for (const sx of [-1, 1]) bb.add(B(ox + sx * w, 0, z0, ox + sx * (w + 0.15), hh, z1, 2), wallM); bb.add(B(ox - w, 0, z0 - 0.15, ox + w, hh, z0), wallM); };
  const boardTx = { times: boardTex("times"), book: boardTex("book"), poster: boardTex("poster"), plaque: boardTex("plaque") } as Record<Page, THREE.Texture>;
  const board = new THREE.MeshLambertMaterial({ map: boardTx.times });
  const frame = (sb: Batch, m: THREE.Material) => sb.add(B(ox + MAP.x - MAP.w / 2 - 0.08, MAP.y - MAP.h / 2 - 0.08, z1 - 0.1, ox + MAP.x + MAP.w / 2 + 0.08, MAP.y + MAP.h / 2 + 0.08, z1 - 0.03), m);
  // ---- the Hartford's berth deck: the hull's planking for a wall, heavy beams overhead, hammocks, a lantern on a hook ----
  const lantern = new THREE.Group();
  { const S = dress.hold, sb = new Batch(), plank = lam("mbHoldWall", () => ({ map: planksHD(), color: "#5a4634" })); walls(sb, plank, lam("mbHoldCeil", () => ({ map: planksHD(), color: "#4a3a2c" })), lam("mbHoldFloor", () => ({ map: planksHD(), color: "#6a5642" })), 2.15);
    for (let x = -w + 0.7; x < w; x += 1.4) sb.add(B(ox + x - 0.11, 1.9, z0, ox + x + 0.11, 2.15, z1), dark);
    // the hull's frames (ribs) up the side
    for (let x = -w + 0.35; x < w; x += 0.7) sb.add(B(ox + x - 0.07, 0, z1 - 0.16, ox + x + 0.07, 2.15, z1), dark);
    // hammocks slung from the beams along the far side, sea chests, a water cask
    for (const x of [-3.2, 2.9]) { sb.add(new THREE.CylinderGeometry(0.26, 0.26, 1.9, 10, 1, false).rotateX(Math.PI / 2).scale(1, 0.55, 1).translate(ox + x, 1.45, 1.9), M("mbHammock", "#d8ceb0")); for (const dz of [-0.95, 0.95]) sb.add(rod(V(ox + x, 1.5, 1.9 + dz), V(ox + x, 1.92, 1.9 + dz * 1.25), 0.015, 4), ROPE()); }
    sb.add(B(ox - 2.4, 0, 2.7, ox - 1.5, 0.5, 3.3), wood); sb.add(new THREE.CylinderGeometry(0.34, 0.3, 0.9, 14).translate(ox + 3.3, 0.45, 3.0), M("mbCask", "#6a4a30"));
    sb.build(S, true);
    const lb = new Batch(); lb.add(new THREE.CylinderGeometry(0.09, 0.09, 0.03, 10).translate(0, 0.14, 0), IRONB()); lb.add(new THREE.CylinderGeometry(0.09, 0.09, 0.03, 10).translate(0, -0.14, 0), IRONB()); for (let k = 0; k < 4; k++) lb.add(rod(V(0.085 * Math.cos(k * 1.57), -0.14, 0.085 * Math.sin(k * 1.57)), V(0.085 * Math.cos(k * 1.57), 0.14, 0.085 * Math.sin(k * 1.57)), 0.008, 4), IRONB()); lb.add(rod(V(0, 0.14, 0), V(0, 0.42, 0), 0.006, 4), IRONB()); lb.build(lantern, true);
    flame(lantern, V(0, -0.02, 0), 0.035); lantern.position.set(ox - 1.9, 1.55, 2.5); S.add(lantern); }
  // ---- the newspaper office (New Orleans, 1864): board walls, a desk, a type case, the page on the wall board ----
  { const S = dress.news, sb = new Batch(), wallN = lam("mbNewsWall", () => ({ map: planksHD(), color: "#b8a888" })); walls(sb, wallN, M("mbCeilN", "#d8d0bc"));
    const [dx, , dz] = DESK; sb.add(B(ox + dx - 0.8, 0.74, dz - 0.4, ox + dx + 0.8, 0.8, dz + 0.4), wood); sb.add(B(ox + dx - 0.75, 0, dz - 0.35, ox + dx - 0.25, 0.74, dz + 0.35), wood); sb.add(B(ox + dx + 0.72, 0, dz - 0.35, ox + dx + 0.78, 0.74, dz + 0.35), wood);
    sb.add(B(ox + dx - 0.2, 0.8, dz - 0.25, ox + dx + 0.3, 0.81, dz + 0.1), M("mbPaperM", "#f2ecdc")); sb.add(new THREE.CylinderGeometry(0.05, 0.06, 0.08, 10).translate(ox + dx + 0.5, 0.84, dz), M("mbInk", "#1e1a22"));
    sb.add(B(ox - 3.9, 0, z1 - 0.6, ox - 2.9, 1.2, z1 - 0.05), dark); frame(sb, dark); sb.build(S, true); }
  // ---- a study (1878): green walls, a bookcase, the desk, the title page on the wall board ----
  { const S = dress.study, sb = new Batch(); walls(sb, M("mbStudyWall", "#5a6e5a"), M("mbCeilS", "#e0d8c4"), lam("mbStudyFloor", () => ({ map: planksHD(), color: "#6a4a34" })));
    const [dx, , dz] = DESK; sb.add(B(ox + dx - 0.8, 0.74, dz - 0.4, ox + dx + 0.8, 0.8, dz + 0.4), dark); sb.add(B(ox + dx - 0.75, 0, dz - 0.35, ox + dx - 0.25, 0.74, dz + 0.35), dark); sb.add(B(ox + dx + 0.25, 0, dz - 0.35, ox + dx + 0.75, 0.74, dz + 0.35), dark);
    sb.add(B(ox - 3.95, 0, z1 - 0.5, ox - 2.75, 2.3, z1 - 0.05), dark); for (let k = 0; k < 4; k++) for (let i = 0; i < 9; i++) { const c = ["#7a2a22", "#2a4a6a", "#3a5a3a", "#8a6a2a", "#4a2a4a"][(i + k) % 5]; sb.add(B(ox - 3.88 + i * 0.12, 0.2 + k * 0.52, z1 - 0.52, ox - 3.78 + i * 0.12, 0.6 + k * 0.52 - 0.06 * rr(i + k * 9), z1 - 0.3), M("mbBook" + c, c)); }
    frame(sb, M("mbGilt", "#b8944a")); sb.build(S, true); }
  // ---- a museum wall (today): white, the poster / the plaque in a frame, rope stanchions ----
  { const S = dress.museum, sb = new Batch(); walls(sb, M("mbMusWall", "#eae6dc"), M("mbCeilM", "#f4f2ec"), lam("mbMusFloor", () => ({ map: planksHD(), color: "#a89478" })));
    frame(sb, M("mbMusFrame", "#3a3a3e")); for (const x of [-2.2, 1.2]) { sb.add(new THREE.CylinderGeometry(0.03, 0.03, 0.95, 8).translate(ox + x, 0.475, 2.6), M("mbBrass", "#c8a45a")); sb.add(new THREE.CylinderGeometry(0.16, 0.18, 0.04, 12).translate(ox + x, 0.02, 2.6), M("mbBrass", "#c8a45a")); }
    sb.add(rod(V(ox - 2.2, 0.9, 2.6), V(ox + 1.2, 0.9, 2.6), 0.025, 6), M("mbVelvet", "#8a2a2a")); sb.build(S, true); }
  for (const k of ["news", "study", "museum"] as RoomKind[]) { const mp = new THREE.Mesh(new THREE.PlaneGeometry(MAP.w, MAP.h), board); mp.rotation.y = Math.PI; mp.position.set(ox + MAP.x, MAP.y, z1 - 0.11); dress[k].add(mp); }
  const lamp = new THREE.PointLight("#ffd8a0", 0, 9, 1.3); lamp.position.set(ox - 1.9, 1.5, 2.5); G.add(lamp);
  const win = new THREE.PointLight("#fff4e0", 0, 14, 1.2); win.position.set(ox, 2.2, z1 - 1.4); G.add(win);
  const dust = dustMotes(V(ox, 1.3, 0), V(7, 2.2, 7), 140, new THREE.Color(1, 0.92, 0.75), 0.03, 0.4); G.add(dust.points);
  noInk(G);
  return { group: G, dress, board, boardTex: boardTx, lamp, win, lantern, dust, drift: (t) => dust.drift(t) };
}
