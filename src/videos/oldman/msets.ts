// The Old Man Short's sets (place.ts says where). Built to the background rules: sets carry no ink line (NOINK), ground and
// rock are shaded per pixel by soft world-space value noise (no tiled bitmap, no ruled strata, no flat facets on the big rock),
// skies are closed, every post reaches the ground, nothing floats; the water is never one flat colour.
// The notch: the valley and Profile Lake, Cannon Mountain and its cliff, the five ledges of the face (on, or gone with only
// the rods and the epoxy left), the 1916 tie rods and turnbuckles, Profile Plaza's seven steel profilers, the highway with
// a parked car and the state route sign, the cloud bank of May 2003.
import * as THREE from "three";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { Batch, boxGeo, V, lam } from "../bridge/build";
import { mergeFacets, pineGeo, rockGeo } from "../bridge/scenery";
import { M } from "../frozen/fsets";
import { NOINK } from "../bridge/ink";
import { SET, FACE, PROFILE, LEDGE_Y, RODS, LAKE, PLAZA, PROFILERS, ROAD, groundY, sst } from "./place";
import { skyTex, SkyKind, plateTex, routeTex, steelTex } from "./mpaint";
import { cloudHD, CLOUD_DAY } from "../bridge/paint";

const B = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, tile = 0) => boxGeo(V(Math.min(x0, x1), Math.min(y0, y1), Math.min(z0, z1)), V(Math.max(x0, x1), Math.max(y0, y1), Math.max(z0, z1)), tile);
const rr = (k: number) => { const s = Math.sin(k * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const M4 = (x: number, y: number, z: number, ry = 0, s = 1, sy = s) => new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)), V(s, sy, s));
type Fol = { g: THREE.BufferGeometry; m: THREE.Matrix4; tint?: number }[];
const noInk = <O extends THREE.Object3D>(o: O) => { o.traverse((c) => c.layers.set(NOINK)); return o; };

const NOISE = `float sgH(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float sgN(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(sgH(i), sgH(i + vec2(1.0, 0.0)), f.x), mix(sgH(i + vec2(0.0, 1.0)), sgH(i + vec2(1.0, 1.0)), f.x), f.y); }
float sgF(vec2 p){ mat2 R = mat2(0.8, -0.6, 0.6, 0.8); float n = 0.5 * sgN(p); p = R * p * 2.3 + 7.1; n += 0.3 * sgN(p); p = R * p * 2.3 + 3.7; n += 0.2 * sgN(p); return n; }`;
/** smooth seamless shading (Lake Mead review): soft value noise in world space, sampled over the surface's own two directions
 *  (triplanar), at two scales; `k` the broad scale, `amp` its strength */
export const smoothShade = (m: THREE.MeshLambertMaterial, k: number, amp: number, key: string) => {
  m.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vSgP; varying vec3 vSgN;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvSgP = (modelMatrix * vec4(transformed, 1.0)).xyz; vSgN = normalize(mat3(modelMatrix) * objectNormal);");
    sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vSgP; varying vec3 vSgN;\n" + NOISE)
      .replace("#include <color_fragment>", `#include <color_fragment>
  { vec3 b = pow(abs(normalize(vSgN)), vec3(4.0)); b /= (b.x + b.y + b.z); float kk = ${k.toFixed(4)};
    float n = sgF(vSgP.zy * kk) * b.x + sgF(vSgP.xz * kk) * b.y + sgF(vSgP.xy * kk) * b.z;
    float n2 = sgF(vSgP.zy * kk * 7.0 + 3.0) * b.x + sgF(vSgP.xz * kk * 7.0 + 3.0) * b.y + sgF(vSgP.xy * kk * 7.0 + 3.0) * b.z;
    float fine = 1.0 - smoothstep(0.3, 1.2, fwidth(vSgP.x * kk * 7.0) + fwidth(vSgP.y * kk * 7.0));
    diffuseColor.rgb *= 1.0 + ${amp.toFixed(3)} * (n - 0.5) * 2.0 + ${(amp * 0.6).toFixed(3)} * (n2 - 0.5) * 2.0 * fine; }`);
  };
  m.customProgramCacheKey = () => key; return m; };

/** a sky all the way round with a lid in its top colour (skies are closed); mirrored repeat, an even number of times */
const skyCyl = (G: THREE.Object3D, kind: SkyKind, top: string, x: number, z: number, r: number, h: number, y0: number) => {
  const tx = skyTex(kind).clone(); tx.wrapS = THREE.MirroredRepeatWrapping; tx.repeat.set(4, 1); tx.needsUpdate = true;
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 64, 1, true), new THREE.MeshBasicMaterial({ map: tx, side: THREE.BackSide, fog: false, depthWrite: false }));
  m.position.set(x, y0 + h / 2, z); m.layers.set(NOINK); m.renderOrder = -6;
  const lid = new THREE.Mesh(new THREE.CircleGeometry(r, 64), new THREE.MeshBasicMaterial({ color: new THREE.Color(top), fog: false, depthWrite: false, side: THREE.DoubleSide }));
  lid.rotation.x = Math.PI / 2; lid.position.y = h / 2 - 0.5; lid.renderOrder = -5; lid.layers.set(NOINK); m.add(lid); G.add(m); return m; };

/** a ground sheet over [x0, x1] x [z0, z1] following groundY (minus `sink`), coloured by what the ground is: granite where it is
 *  steep or bare on the cliff top, dark forest on the mountain's slopes, meadow on the valley floor, mud at the lake's edge */
const groundSheet = (x0: number, x1: number, z0: number, z1: number, nx: number, nz: number, sink: (x: number, z: number) => number) => {
  const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0, nx, nz); g.rotateX(-Math.PI / 2); g.translate((x0 + x1) / 2, 0, (z0 + z1) / 2);
  const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, groundY(x, z) - sink(x, z)); }
  g.computeVertexNormals();
  const n = g.attributes.normal as THREE.BufferAttribute, c = new Float32Array(p.count * 3), t = new THREE.Color();
  const granite = new THREE.Color("#9a8f86"), graniteD = new THREE.Color("#7c736c"), forest = new THREE.Color("#3c5334"), forestD = new THREE.Color("#2e4229"), meadow = new THREE.Color("#6e7a46"), mud = new THREE.Color("#6a5e4a"), lichen = new THREE.Color("#8a8a70");
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), ny = n.getY(i), steep = sst(0.78, 0.55, ny);
    const m1 = 0.5 + 0.5 * Math.sin(x * 0.031 + 0.4) * Math.sin(z * 0.027 + 1.1), m2 = 0.5 + 0.5 * Math.sin(x * 0.083 - z * 0.061 + 2.0);
    const q = Math.hypot((x - LAKE.x) / LAKE.rx, (z - LAKE.z) / LAKE.rz);
    t.copy(y < 40 ? meadow : forest).lerp(forestD, 0.5 * m1).lerp(forest, sst(15, 60, y));
    if (y < 40) t.lerp(forest, sst(0.9, 0.3, m2) * 0.8 * sst(2.5, 5, y + (q < 1.3 ? -10 : 0)));
    t.lerp(mud, sst(1.25, 1.0, q) * sst(0.7, 1.0, q));
    // bare rock on the steep faces, high up, and on the cliff top round the face
    const top = sst(340, 360, y);
    t.lerp(graniteD.clone().lerp(granite, m2), Math.max(steep, top * 0.85, sst(250, 420, y) * 0.6)); if (top > 0.5) t.lerp(lichen, 0.25 * m1);
    c.set([t.r, t.g, t.b], i * 3); }
  g.setAttribute("color", new THREE.BufferAttribute(c, 3)); return g; };

/** the five ledges: each block the outline between two joints, run back into the cliff, given depth along z and roughened
 *  (hashed vertex jitter, smooth normals), each a slightly different shade and shifted a little, so they read as five
 *  stacked blocks of granite. Face-local: origin at the forehead's top on the cliff's edge, the face toward -x */
/** the near (-z) face of ledge k, face-local (before the bevel) */
const LEDGE_D = (k: number) => FACE.depth * (k === 0 ? 1.1 : k === 4 ? 1.0 : 0.86 + 0.08 * k);
const LEDGE_FRONT = (k: number) => -LEDGE_D(k) / 2 + (k % 2 ? 0.25 : -0.2);
export const buildLedges = (): THREE.Group => {
  const G = new THREE.Group(), cols = ["#a0948a", "#968b82", "#a69a8e", "#93887f", "#9c9086"];
  const yAt = (pts: [number, number][], y: number) => { for (let i = 0; i < pts.length - 1; i++) { const [x0, y0] = pts[i], [x1, y1] = pts[i + 1]; if ((y0 - y) * (y1 - y) <= 0 && y0 !== y1) return x0 + ((x1 - x0) * (y - y0)) / (y1 - y0); } return pts[pts.length - 1][0]; };
  for (let k = 0; k < 5; k++) {
    const ya = LEDGE_Y[k], yb = LEDGE_Y[k + 1], seg = PROFILE.filter(([, y]) => y < ya && y > yb);
    const outline: [number, number][] = [[yAt(PROFILE, ya), ya], ...seg, [yAt(PROFILE, yb), yb]];
    const sh = new THREE.Shape(); sh.moveTo(3.2, ya); for (const [x, y] of outline) sh.lineTo(x, y); sh.lineTo(3.2, yb); sh.closePath();
    const d = LEDGE_D(k), geo = new THREE.ExtrudeGeometry(sh, { depth: d, bevelEnabled: true, bevelThickness: 0.18, bevelSize: 0.14, bevelSegments: 2, curveSegments: 4, steps: 6 });
    geo.translate(0, 0, -d / 2 + (k % 2 ? 0.25 : -0.2));
    const g2 = geo.toNonIndexed(), p = g2.attributes.position as THREE.BufferAttribute;
    const h = (x: number, y: number, z: number) => { const s = Math.sin(Math.round(x * 3) * 127.1 + Math.round(y * 3) * 311.7 + Math.round(z * 3) * 74.7 + k * 13.1) * 43758.5453; return s - Math.floor(s); };
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), j = 0.16;
      p.setXYZ(i, x + (h(x, y, z) - 0.5) * j + 0.12 * Math.sin(y * 2.1 + z * 0.9), y + (h(y, z, x) - 0.5) * j * 0.6, z + (h(z, x, y) - 0.5) * j + 0.3 * Math.sin(y * 1.3 + k)); }
    let mg = new THREE.BufferGeometry(); mg.setAttribute("position", p); mg = mergeVertices(mg, 0.02); mg.computeVertexNormals(); const pm = mg.attributes.position as THREE.BufferAttribute;
    // moss in the joints and the shaded underside (green), lichen on top (pale): vertex colours
    const n = mg.attributes.normal as THREE.BufferAttribute, c = new Float32Array(pm.count * 3), base = new THREE.Color(cols[k]), moss = new THREE.Color("#5e7040"), t = new THREE.Color();
    for (let i = 0; i < pm.count; i++) { const y = pm.getY(i), z = pm.getZ(i), under = sst(-0.2, -0.8, n.getY(i)), joint = Math.max(sst(ya - 0.5, ya, y), sst(yb + 0.5, yb, y));
      t.copy(base).lerp(moss, 0.45 * Math.max(under, joint) * (0.5 + 0.5 * Math.sin(z * 1.7 + y))); c.set([t.r, t.g, t.b], i * 3); }
    mg.setAttribute("color", new THREE.BufferAttribute(c, 3));
    const m = new THREE.Mesh(mg, smoothShade(lam("omLedge", () => ({ vertexColors: true })), 0.9, 0.09, "omLedgeSm"));
    m.castShadow = true; m.receiveShadow = true; G.add(m);
  }
  return noInk(G);
};

/** the 1916 tie rods (and later the cables) from the forehead's top back to U-bolts in the cliff, each with a turnbuckle in its
 *  middle; face-local like the ledges. `gone`: the forehead has fallen and the rods hang over the edge from their bolts */
export const buildRods = (gone: boolean): THREE.Group => {
  const G = new THREE.Group(), iron = M("omIron", "#3a3634"), rust = M("omRust", "#6a3e26");
  const rod = (a: THREE.Vector3, b: THREE.Vector3, r: number, m: THREE.Material) => { const d = b.clone().sub(a), g = new THREE.Mesh(new THREE.CylinderGeometry(r, r, d.length(), 8), m); g.position.copy(a).addScaledVector(d, 0.5); g.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); G.add(g); return g; };
  RODS.fz.forEach((z, i) => {
    const bolt = V(RODS.bx + 0.3 * i, 0.12, z);
    // the U-bolt: a staple over the rod's eye, sunk into the rock
    const u = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.035, 6, 12, Math.PI), iron); u.position.copy(bolt); u.rotation.y = Math.PI / 2; G.add(u);
    if (!gone) { const a = V(RODS.fx[i], 0.45, z), mid = V(RODS.tx, 0.47, z);
      rod(a, mid, 0.03, rust); rod(mid, bolt, 0.03, rust);
      // the turnbuckle: an open frame round the rod's middle
      const tb = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.5, 8, 1, true), iron); tb.position.copy(mid); tb.quaternion.setFromUnitVectors(V(0, 1, 0), bolt.clone().sub(a).normalize()); G.add(tb);
      const pin = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 6), iron); pin.position.copy(a).add(V(0, -0.02, 0)); G.add(pin); }
    else { // bent over the edge: from the bolt back to the edge, then hanging down the bare scar
      const e = V(0.2, 0.06, z + 0.1 * i), d1 = V(-0.9, -1.6 - 0.5 * i, z + 0.2), d2 = V(-1.1, -2.9 - 0.8 * i, z + 0.35);
      rod(bolt, e, 0.03, rust); rod(e, d1, 0.03, rust); rod(d1, d2, 0.03, rust);
      const tb = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.5, 8, 1, true), iron); tb.position.copy(e.clone().lerp(d1, 0.6)); tb.quaternion.setFromUnitVectors(V(0, 1, 0), d1.clone().sub(e).normalize()); G.add(tb); }
  });
  // the steel cables of later years: two lines from bolts further back, over the brow (or hanging when gone)
  [[-0.9, 5.4], [1.0, 5.6]].forEach(([z, bx], i) => { const b = V(bx, 0.12, z), m = M("omCable", "#5a5c60");
    const u = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.03, 6, 12, Math.PI), M("omIron", "#3a3634")); u.position.copy(b); u.rotation.y = Math.PI / 2; G.add(u);
    u.name = "later"; if (!gone) { rod(b, V(3.7, 0.44, z), 0.022, m).name = "later"; rod(V(3.7, 0.44, z), V(-1.2, 0.46, z), 0.022, m).name = "later"; rod(V(-1.2, 0.46, z), V(-3.0 - 0.3 * i, -0.45, z + 0.1), 0.022, m).name = "later"; }
    else { rod(b, V(0.1, 0.06, z), 0.022, m); rod(V(0.1, 0.06, z), V(-1.0, -3.5 - i, z + 0.2), 0.022, m); } });
  // the epoxy: pale grey seams along the joints the caretakers sealed (on the ledges' near side, or on the bare scar)
  const ep = M("omEpoxy", "#b9b5ab");
  // the long crack across the forehead's top, filled (the caretakers' main seam)
  if (!gone) { const m = new THREE.Mesh(B(-1.05, 0.24, -3.3, -0.8, 0.38, 3.1), ep); m.name = "later"; G.add(m); }
  if (!gone) LEDGE_Y.slice(1, 5).forEach((y, j) => { const zf = Math.max(LEDGE_FRONT(j), LEDGE_FRONT(j + 1)) - 0.3, x0 = -3.6, x1 = 1.5, m = new THREE.Mesh(B(x0, y - 0.07, zf - 0.1, x1, y + 0.07, zf + 0.15), ep); m.name = "later"; G.add(m); });
  else { for (let i = 0; i < 5; i++) { const y = -1.2 - i * 2.4; const m = new THREE.Mesh(B(-0.6 + 0.2 * i, y - 0.08, -2.6 + 0.9 * i, 0.9, y + 0.08, -1.4 + 0.9 * i), ep); G.add(m); }
    for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(B(-0.35, -1 - i * 3.1, -3 + 1.6 * i, -0.2, 0.0 - i * 3.1, -2.6 + 1.6 * i), ep); G.add(m); } }
  G.traverse((o) => { o.castShadow = true; }); return noInk(G);
};

/** the bare scar where the face hung (gone): lighter, fresher granite stepped back into the cliff (irregular blocks) */
const buildScar = (): THREE.Group => { const G = new THREE.Group(), l: Fol = [];
  for (let i = 0; i < 26; i++) { const y = -0.8 - rr(i * 3.1) * 12.5, z = -3.6 + rr(i * 5.7) * 7.2, s = 0.8 + rr(i * 2.3) * 1.4; l.push({ g: rockGeo(s, i + 70, 1, 0.8), m: M4(0.9 + s * 0.4, y, z, rr(i) * 6, 1), tint: 0.95 + 0.1 * rr(i * 9) }); }
  const m = new THREE.Mesh(mergeFacets(l), smoothShade(lam("omScar", () => ({ color: "#b8aea2", vertexColors: true })), 0.9, 0.08, "omScarSm")); m.castShadow = true; m.receiveShadow = true; G.add(m);
  return noInk(G); };

/** a steel profiler: a post, and on it the cut steel profile (alpha-tested, facing the marker behind it, toward -z) */
const buildProfiler = (h: number): THREE.Group => { const G = new THREE.Group(), steel = M("omPost", "#4a3a32");
  G.add(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, h, 10).translate(0, h / 2, 0), steel));
  G.add(new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.24, 0.12, 14).translate(0, 0.06, 0), M("omPostBase", "#6a6460")));
  const tx = steelTex().clone(); tx.wrapS = THREE.RepeatWrapping; tx.repeat.x = -1; tx.offset.x = 1; tx.needsUpdate = true;
  const pl = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.62), new THREE.MeshLambertMaterial({ map: tx, alphaTest: 0.5, side: THREE.DoubleSide })); pl.rotation.y = Math.PI; pl.position.set(0.0, h + 0.24, 0); pl.name = "plate"; G.add(pl);
  G.add(new THREE.Mesh(B(-0.03, h - 0.02, -0.03, 0.03, h + 0.1, 0.03), steel));
  return noInk(G); };

/** a 1990s sedan (nose toward +z), its plate on the rear (toward -z) */
const buildCar = (): THREE.Group => { const G = new THREE.Group(), b = new Batch(), paint = M("omCar", "#7a2a2e"), glass = M("omGlass", "#3a4650"), tire = M("omTire", "#1a1a1c"), chrome = M("omChrome", "#b8bcc2"), lamp = M("omTail", "#c02a22");
  b.add(B(-0.88, 0.32, -2.35, 0.88, 0.95, 2.35), paint); b.add(B(-0.8, 0.95, -1.05, 0.8, 1.4, 0.9), glass); b.add(B(-0.78, 1.38, -0.95, 0.78, 1.44, 0.8), paint);
  b.add(B(-0.9, 0.3, -2.4, 0.9, 0.42, -2.3), chrome); b.add(B(-0.9, 0.3, 2.3, 0.9, 0.42, 2.4), chrome);
  for (const sx of [-1, 1]) { b.add(B(sx * 0.82 - 0.14, 0.7, -2.37, sx * 0.82 + 0.14, 0.85, -2.34), lamp);
    for (const z of [-1.45, 1.45]) b.add(new THREE.CylinderGeometry(0.33, 0.33, 0.22, 18).rotateZ(Math.PI / 2).translate(sx * 0.8, 0.33, z), tire); }
  b.build(G, true);
  const pl = new THREE.Mesh(new THREE.PlaneGeometry(0.305, 0.152), new THREE.MeshLambertMaterial({ map: plateTex() })); pl.rotation.y = Math.PI; pl.position.set(0, 0.62, -2.37); pl.name = "plate"; G.add(pl);
  return noInk(G); };

/** the state route sign on its post (facing -z), its plate's middle at `h` */
const buildRouteSign = (h: number): THREE.Group => { const G = new THREE.Group(), post = M("omSignPost", "#8a8c90");
  G.add(new THREE.Mesh(B(-0.05, 0, -0.03, 0.05, h + 0.3, 0.05), post));
  const s = new THREE.Mesh(new THREE.PlaneGeometry(0.76, 0.76), new THREE.MeshLambertMaterial({ map: routeTex() })); s.rotation.y = Math.PI; s.position.set(0, h, -0.06); G.add(s);
  G.add(new THREE.Mesh(B(-0.39, h - 0.39, -0.055, 0.39, h + 0.39, -0.03), M("omSignBack", "#9a9ca0")));
  return noInk(G); };

const asphaltTex = () => { const c = document.createElement("canvas"); c.width = 256; c.height = 1024; const g = c.getContext("2d")!; g.fillStyle = "#4a4a4c"; g.fillRect(0, 0, 256, 1024);
  for (let i = 0; i < 3000; i++) { g.fillStyle = Math.random() > 0.5 ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.08)"; g.fillRect(Math.random() * 256, Math.random() * 1024, 2, 2); }
  g.fillStyle = "#e0c040"; g.fillRect(122, 0, 5, 1024); g.fillRect(131, 0, 5, 1024); g.fillStyle = "#e8e8e2"; g.fillRect(12, 0, 6, 1024); g.fillRect(238, 0, 6, 1024);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };

/** calm lake water: the sky's colour mirrored more at grazing angles, slow broad ripples and a fine ruffle (faded out before they
 *  alias), darker over the deep middle, a pale line at the shore */
const lakeMat = () => { const U = { uTime: { value: 0 }, uSky: { value: new THREE.Color("#a8c4dc") }, uDeep: { value: new THREE.Color("#24424a") }, uShal: { value: new THREE.Color("#4a6a5a") } };
  const m = new THREE.MeshLambertMaterial({ color: 0xffffff });
  m.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vWP;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvWP = (modelMatrix * vec4(transformed, 1.0)).xyz;");
    sh.fragmentShader = sh.fragmentShader.replace("#include <common>", `#include <common>\nvarying vec3 vWP; uniform float uTime; uniform vec3 uSky; uniform vec3 uDeep; uniform vec3 uShal;\n${NOISE}`)
      .replace("#include <color_fragment>", `#include <color_fragment>
  { vec2 p = vWP.xz; vec3 V = normalize(cameraPosition - vWP); float q = length((p - vec2(${LAKE.x.toFixed(1)}, ${LAKE.z.toFixed(1)})) / vec2(${LAKE.rx.toFixed(1)}, ${LAKE.rz.toFixed(1)}));
    float r1 = sgF(p * 0.06 + vec2(uTime * 0.02, uTime * 0.013)), r2 = sgF(p * 0.7 + vec2(-uTime * 0.11, uTime * 0.07));
    float fine = 1.0 - smoothstep(0.2, 0.9, fwidth(p.x * 0.7) + fwidth(p.y * 0.7));
    float fres = pow(1.0 - clamp(V.y, 0.0, 1.0), 3.0);
    vec3 body = mix(uDeep, uShal, smoothstep(0.75, 1.0, q));
    vec3 col = mix(body, uSky, 0.25 + 0.55 * fres) * (0.9 + 0.16 * r1 + 0.1 * (r2 - 0.5) * fine);
    diffuseColor.rgb = col; }`); };
  return { mat: m, U }; };

export type NotchSet = { group: THREE.Group; skies: Record<SkyKind, THREE.Mesh>; face: THREE.Group; ledges: THREE.Group; rodsOn: THREE.Group; rodsGone: THREE.Group; scar: THREE.Group;
  lake: ReturnType<typeof lakeMat>; profilers: THREE.Group[]; car: THREE.Group; sign: THREE.Group; clouds: THREE.Mesh[]; plaza: THREE.Group };
export function buildNotch(): NotchSet {
  const G = new THREE.Group(), ox = SET.notch[0];
  // ---- the ground: a coarse sheet out to the ranges, fine sheets over the cliff top and over the lake and the plaza (the
  // coarse one sunk a little under them, so it never shows through) ----
  const gm = smoothShade(lam("omGround", () => ({ vertexColors: true })), 0.08, 0.1, "omGroundSm");
  const inCliff = (x: number, z: number) => x > -150 && x < 110 && z > 700 && z < 960, inVal = (x: number, z: number) => x > -150 && x < 90 && z > -240 && z < 400;
  { const g = groundSheet(-1600, 1600, -1000, 2600, 260, 300, (x, z) => (inCliff(x + 8, z) && inCliff(x - 8, z) ? 3 : inVal(x + 10, z) && inVal(x - 10, z) ? 1.5 : 0)); g.translate(ox, 0, 0); const m = new THREE.Mesh(g, gm); m.receiveShadow = true; G.add(m); }
  { const g = groundSheet(-150, 110, 700, 960, 208, 208, () => 0); g.translate(ox, 0, 0); const m = new THREE.Mesh(g, gm); m.receiveShadow = true; m.castShadow = true; G.add(m); }
  { const g = groundSheet(-150, 90, -240, 400, 160, 400, () => 0); g.translate(ox, 0, 0); const m = new THREE.Mesh(g, gm); m.receiveShadow = true; G.add(m); }
  // ---- skies ----
  const skies = { summer: skyCyl(G, "summer", "#4f86c8", ox, 400, 3000, 3600, -600), grey: skyCyl(G, "grey", "#8a9298", ox, 400, 3000, 3600, -600) } as Record<SkyKind, THREE.Mesh>;
  // ---- the lake ----
  const lake = lakeMat(); { const w = new THREE.Mesh(new THREE.PlaneGeometry(LAKE.rx * 2.6, LAKE.rz * 2.6).rotateX(-Math.PI / 2), lake.mat); w.position.set(ox + LAKE.x, 0, LAKE.z); w.receiveShadow = false; G.add(w); }
  // ---- the face, its rods, the scar ----
  const face = new THREE.Group(); face.position.set(ox + FACE.x, FACE.y, FACE.z); G.add(face);
  const ledges = buildLedges(), rodsOn = buildRods(false), rodsGone = buildRods(true), scar = buildScar(); face.add(ledges, rodsOn, rodsGone, scar);
  // ---- pines: on the valley floor round the lake (not in it, not on the road or the plaza, not where the cameras work) and
  // up the mountain's lower slopes; a band along the cliff's foot ----
  { const fol: Fol = [], bark: Fol = [];
    const keep = (x: number, z: number) => { const q = Math.hypot((x - LAKE.x) / LAKE.rx, (z - LAKE.z) / LAKE.rz); if (q < 1.25) return false;
      if (Math.abs(x - ROAD.x) < 12) return false; if (Math.abs(x - PLAZA.x) < PLAZA.hx + 16 && Math.abs(z - PLAZA.z) < PLAZA.hz + 30) return false;
      if (Math.abs(x + 40) < 26 && Math.abs(z - 330) < 30) return false; // the surveyors' clearing
      if (z < -205 && z > -330 && Math.abs(x + 8) < 60) return false; // behind the plaza's cameras
      if (Math.abs(x - ROAD.carX) < 16 && z < -30 && z > -110) return false;
      return true; };
    let n = 0;
    for (let i = 0; i < 9000 && n < 2600; i++) { const x = -420 + rr(i * 3.1) * 820, z = -420 + rr(i * 7.3 + 1) * 1300, y = groundY(x, z), e = 3;
      const s = Math.hypot(groundY(x + e, z) - groundY(x - e, z), groundY(x, z + e) - groundY(x, z - e)) / (2 * e);
      if (s > 0.9 || y > 330 || !keep(x, z)) continue; const sc = 0.9 + 0.8 * rr(i * 2.2), [f, t] = pineGeo(14 * sc, 3.2 * sc, (i % 23) + 3);
      fol.push({ g: f, m: M4(ox + x, y - 0.4, z, rr(i) * 6), tint: 0.75 + 0.3 * rr(i * 5) }); bark.push({ g: t, m: M4(ox + x, y - 0.4, z, rr(i) * 6) }); n++; }
    const a = new THREE.Mesh(mergeFacets(fol), lam("omPine", () => ({ color: "#3a5a3c", vertexColors: true, flatShading: true }))); a.castShadow = false; a.receiveShadow = true; G.add(a);
    const b2 = new THREE.Mesh(mergeFacets(bark), lam("omBark", () => ({ color: "#4a3c30", vertexColors: true, flatShading: true }))); G.add(b2); }
  // ---- boulders along the shore and the talus at the cliff's foot ----
  { const l: Fol = []; for (let i = 0; i < 260; i++) { const a = rr(i * 4.1) * 6.283, k = 1.05 + 0.25 * rr(i * 2.9), x = LAKE.x + Math.cos(a) * LAKE.rx * k, z = LAKE.z + Math.sin(a) * LAKE.rz * k;
      if (Math.abs(x - PLAZA.x) < PLAZA.hx + 2 && Math.abs(z - PLAZA.z) < PLAZA.hz + 14) continue; const s = 0.4 + 1.2 * rr(i * 1.7); l.push({ g: rockGeo(s, i + 200, 1, 0.6), m: M4(ox + x, groundY(x, z) - s * 0.3, z, rr(i) * 6), tint: 0.9 + 0.2 * rr(i * 3) }); }
    G.add(new THREE.Mesh(mergeFacets(l), smoothShade(lam("omBoulder", () => ({ color: "#9a9088", vertexColors: true })), 0.6, 0.08, "omBoulderSm"))); }
  // ---- the cliff top round the face: low scrub and loose slabs (clear of where people stand: x 0.5..14, |z - FACE.z| < 9) ----
  { const l: Fol = []; for (let i = 0; i < 90; i++) { const x = 2 + rr(i * 5.3) * 60, z = FACE.z - 40 + rr(i * 3.7) * 80; if (x < 18 && Math.abs(z - FACE.z) < 12) continue; const s = 0.3 + 0.8 * rr(i * 2.1);
      l.push({ g: rockGeo(s, i + 500, 1, 0.5), m: M4(ox + x, groundY(x, z) - s * 0.25, z, rr(i) * 6), tint: 0.92 + 0.16 * rr(i) }); }
    G.add(new THREE.Mesh(mergeFacets(l), smoothShade(lam("omSlab", () => ({ color: "#a29688", vertexColors: true })), 0.8, 0.08, "omSlabSm"))); }
  // ---- the plaza: granite pavers, a low stone wall on the lake side, the markers, the seven profilers ----
  const plaza = new THREE.Group(); G.add(plaza);
  { const pav = smoothShade(lam("omPaver", () => ({ color: "#b4aca2" })), 1.6, 0.06, "omPaverSm"); const pad = new THREE.Mesh(B(PLAZA.x - PLAZA.hx, PLAZA.y - 0.4, PLAZA.z - PLAZA.hz, PLAZA.x + PLAZA.hx, PLAZA.y + 0.02, PLAZA.z + PLAZA.hz), pav); pad.position.x += ox; pad.receiveShadow = true; plaza.add(pad);
    const wall = new THREE.Mesh(B(PLAZA.x - PLAZA.hx, PLAZA.y - 0.2, PLAZA.z + PLAZA.hz - 0.5, PLAZA.x + PLAZA.hx, PLAZA.y + 0.55, PLAZA.z + PLAZA.hz), smoothShade(lam("omWall", () => ({ color: "#8e867c" })), 1.4, 0.1, "omWallSm")); wall.position.x += ox; wall.castShadow = true; wall.receiveShadow = true; plaza.add(wall);
    const bronze = M("omMarker", "#8a6a3a"); for (const x of PROFILERS) { const mk = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.03, 18), bronze); mk.position.set(ox + x, PLAZA.y + 0.03, PLAZA.rowZ - PLAZA.markD); plaza.add(mk); } }
  const profilers = PROFILERS.map((x, i) => { const p = buildProfiler(1.85 + 0.04 * (i % 3)); p.position.set(ox + x, PLAZA.y, PLAZA.rowZ); plaza.add(p); return p; });
  noInk(plaza);
  // ---- the highway, the parked car, the route sign ----
  { const g = new THREE.PlaneGeometry(ROAD.w, 1400, 1, 280); g.rotateX(-Math.PI / 2); const p = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) { const x = ROAD.x + p.getX(i), z = p.getZ(i) + 200; p.setXYZ(i, ox + x, groundY(x, z) + 0.06, z); } g.computeVertexNormals();
    const t = asphaltTex(); t.repeat.set(1, 140); const m = new THREE.Mesh(g, lam("omRoad", () => ({ map: t }))); m.receiveShadow = true; m.layers.set(NOINK); G.add(m); }
  const car = buildCar(); car.position.set(ox + ROAD.carX, groundY(ROAD.carX, ROAD.carZ), ROAD.carZ); G.add(car);
  const sign = buildRouteSign(2.1); sign.position.set(ox + ROAD.signX, groundY(ROAD.signX, ROAD.signZ), ROAD.signZ); G.add(sign);
  // ---- the cloud bank (May 2003): soft grey cloud cards across the mountainside, turned to the lake ----
  const clouds: THREE.Mesh[] = [];
  for (let i = 0; i < 9; i++) { const tx = cloudHD(40 + i, { lit: "#d4d8da", mid: "#bcc2c6", shade: "#a2a8ae" }), w = 520 + 160 * rr(i * 3.3);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w * 0.5), new THREE.MeshBasicMaterial({ map: tx, transparent: true, opacity: 0.92, depthWrite: false, fog: true }));
    m.position.set(ox - 260 + 90 * i + 40 * rr(i), 180 + 70 * (i % 3) + 30 * rr(i * 7), 640 + 60 * (i % 2)); m.renderOrder = 4; m.visible = false; m.layers.set(NOINK); G.add(m); clouds.push(m); }
  void CLOUD_DAY;
  noInk(G);
  return { group: G, skies, face, ledges, rodsOn, rodsGone, scar, lake, profilers, car, sign, clouds, plaza };
}
