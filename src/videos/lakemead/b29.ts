// The B-29 Superfortress (45-21847) for the Lake Mead Short: low-poly, built in code, toon-lit.
// Local frame (as the B-17 in bomber/b17.ts): +x forward (the nose), +y up, +z the right wing; origin on the fuselage axis at
// the wing root. Real size: 30.2 m long, 43.1 m span, a tall fin; four engines with four-blade props.
// Skins: "metal" (1948: bare aluminium, the 1947 star-and-bar, the serial on the fin), "silt" (2001: dulled grey-brown under
// a film of silt, the insignia faint), "mussel" (today: every surface crusted with quagga mussels, dark brown-black shells).
// The wreck is the same plane: three engines torn off (`engines`), and today its fin broken off and lying on the bed (`finDown`).
import * as THREE from "three";
import { lam } from "../bridge/build";
import { ctex } from "../bridge/paint";
import { NOINK } from "../bridge/ink";
import { loft, slab } from "../bomber/b17";

export type Skin = "metal" | "silt" | "mussel";
const h3 = (x: number, y: number, z: number) => { const s = Math.sin(x * 12.9898 + y * 78.233 + z * 37.719) * 43758.5453; return s - Math.floor(s); };
const AL = new THREE.Color("#a7adb4"), AL2 = new THREE.Color("#959ca5"), SILT = new THREE.Color("#a09884"), SILT2 = new THREE.Color("#8c8572"), MUS = new THREE.Color("#a89580"), MUS2 = new THREE.Color("#8e7c68");
const AG = new THREE.Color("#3a3c34");
/** per-vertex colours for the three skins (from the facet's position; panels by a coarse hash, never a checker at phone size) */
const paintSets = (g: THREE.BufferGeometry, antiGlare = false) => {
  const p = g.attributes.position as THREE.BufferAttribute, N = p.count;
  const metal = new Float32Array(N * 3), silt = new Float32Array(N * 3), mussel = new Float32Array(N * 3), c = new THREE.Color();
  for (let i = 0; i < N; i += 3) {
    const x = (p.getX(i) + p.getX(i + 1) + p.getX(i + 2)) / 3, y = (p.getY(i) + p.getY(i + 1) + p.getY(i + 2)) / 3, z = (p.getZ(i) + p.getZ(i + 1) + p.getZ(i + 2)) / 3;
    const j = 0.95 + 0.07 * h3(Math.floor(x * 0.6), Math.floor(y * 0.6), Math.floor(z * 0.6));
    const ag = antiGlare && x > 9.6 && x < 11.8 && y > 0.6;
    const sm = 0.5 + 0.5 * Math.sin(x * 0.7 + z * 0.4) * Math.sin(y * 1.1 - x * 0.3);
    for (let k = 0; k < 3; k++) {
      c.copy(ag ? AG : h3(Math.floor(x * 0.5), 0, Math.floor(z * 0.5)) > 0.5 ? AL : AL2).multiplyScalar(j); metal.set([c.r, c.g, c.b], (i + k) * 3);
      c.copy(SILT).lerp(SILT2, sm).multiplyScalar(j); silt.set([c.r, c.g, c.b], (i + k) * 3);
      c.copy(MUS).lerp(MUS2, sm).multiplyScalar(j); mussel.set([c.r, c.g, c.b], (i + k) * 3);
    }
  }
  g.setAttribute("color", new THREE.BufferAttribute(metal.slice(), 3));
  return { metal, silt, mussel };
};
const plate = (pts: [number, number][], th: number) => { const sh = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y))); const g = new THREE.ExtrudeGeometry(sh, { depth: th, bevelEnabled: false }); g.translate(0, 0, -th / 2); return g.toNonIndexed(); };

/** the 1947 national insignia: white star on a blue disc, white bars with a red stripe */
const starTex = () => ctex("lmStar", 512, 256, (g) => {
  g.clearRect(0, 0, 512, 256);
  g.fillStyle = "#f2f2ee"; g.fillRect(30, 92, 452, 72); g.fillStyle = "#c22a2a"; g.fillRect(30, 118, 452, 20); g.strokeStyle = "#1e2c5a"; g.lineWidth = 8; g.strokeRect(30, 92, 452, 72);
  g.fillStyle = "#1e2c5a"; g.beginPath(); g.arc(256, 128, 112, 0, Math.PI * 2); g.fill();
  g.fillStyle = "#f2f2ee"; g.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + (k * Math.PI) / 5, r = k % 2 ? 41 : 106; g.lineTo(256 + Math.cos(a) * r, 128 + Math.sin(a) * r); } g.closePath(); g.fill();
});
const serialTex = () => ctex("lmSerial", 512, 160, (g) => { g.clearRect(0, 0, 512, 160); g.fillStyle = "#16181c"; g.font = "900 112px Montserrat, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("521847", 256, 84); });
/** the nose glazing: pale tinted panes in a dark frame (a texture on the nose cone, so the frame never stands out as bars) */
const glazeTex = () => ctex("lmGlaze", 512, 256, (g) => {
  g.fillStyle = "#8fb0c8"; g.fillRect(0, 0, 512, 256);
  const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, "rgba(255,255,255,0.35)"); gr.addColorStop(0.5, "rgba(255,255,255,0)"); gr.addColorStop(1, "rgba(20,40,60,0.35)"); g.fillStyle = gr; g.fillRect(0, 0, 512, 256);
  g.strokeStyle = "#2a3038"; g.lineWidth = 7; for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo((i * 512) / 8, 0); g.lineTo((i * 512) / 8, 256); g.stroke(); }
  for (let j = 1; j < 4; j++) { g.beginPath(); g.moveTo(0, (j * 256) / 4); g.lineTo(512, (j * 256) / 4); g.stroke(); }
});
/** a crust of quagga mussels: packed D-shaped shells, each pale with dark zigzag stripes and a dark hinge line, drawn wrapped
 *  round the canvas edges so the crust tiles without a seam (Lake Mead review: oat-flake specks read as gravel, and the old
 *  crust's cut-off shells drew tile seams and torn-paper patches) */
export const musselTex = () => ctex("lmMussel5", 1024, 1024, (g, r) => {
  // (Lake Mead fix 11: pale symmetric shells with a seam down the middle, packed evenly, read as leaves or coffee beans, and far
  // off as sandpaper) quagga mussels as they grow on a wreck: clumps of small dark shells, every shell D-shaped (a pointed end, a straight belly edge, a rounded back end) and
  // banded with cream and dark brown growth stripes; the gaps between the clumps dark, so the clumps read as lumps from afar
  g.fillStyle = "#6e604e"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 260; i++) { const m = r() * 40 | 0; g.fillStyle = `rgba(${96 + m},${82 + m},${62 + m},0.35)`; g.beginPath(); g.arc(r() * 1024, r() * 1024, 10 + r() * 30, 0, Math.PI * 2); g.fill(); }
  const shell = (x: number, y: number, w: number, a: number, v: number) => {
    g.save(); g.translate(x, y); g.rotate(a);
    const h = w * 0.9, path = () => { g.beginPath(); g.moveTo(-w, h * 0.3); g.quadraticCurveTo(-w * 0.75, -h * 0.55, -w * 0.05, -h * 0.8); g.quadraticCurveTo(w * 0.9, -h * 0.95, w, -h * 0.1);
      g.quadraticCurveTo(w * 1.02, h * 0.45, w * 0.55, h * 0.55); g.lineTo(-w, h * 0.3); g.closePath(); };
    path(); g.fillStyle = `rgb(${v},${v - 22},${v - 52})`; g.fill();
    // the stripes: growth bands round the pointed hinge end, alternating cream and dark brown, a little wavy (zigzag) along each
    g.save(); g.clip();
    for (let k = 8; k >= 1; k--) { const rr = w * 0.25 * k; g.beginPath();
      for (let t = -1.7; t <= 1.71; t += 0.17) { const q = rr * (1 + 0.06 * Math.sin(t * 9 + k)); const px = -w + Math.cos(t) * q * 1.05, py = h * 0.3 + Math.sin(t) * q * 0.9; if (t === -1.7) g.moveTo(px, py); else g.lineTo(px, py); }
      g.lineWidth = w * (k % 2 ? 0.08 : 0.12); g.strokeStyle = k % 2 ? `rgba(${Math.min(255, v + 85)},${v + 65},${v + 25},0.9)` : "rgba(46,30,16,0.9)"; g.stroke(); }
    // the light catching the rounded back edge, the belly edge in shadow
    const sh = g.createLinearGradient(0, -h, 0, h); sh.addColorStop(0, "rgba(255,240,210,0.18)"); sh.addColorStop(0.6, "rgba(0,0,0,0)"); sh.addColorStop(1, "rgba(0,0,0,0.45)"); g.fillStyle = sh; g.fillRect(-w * 1.2, -h * 1.2, w * 2.4, h * 2.4);
    g.restore();
    path(); g.strokeStyle = "rgba(12,8,4,0.95)"; g.lineWidth = Math.max(1.5, w * 0.09); g.stroke();
    g.restore(); };
  // the clumps: each a heap of shells round a point, drawn wrapped round the canvas edges so the crust tiles without a seam
  // (each clump a heap of shells at every angle, a soft shadow under it, never a rosette: radial shells read as flowers)
  const clumps: [number, number, number][] = []; for (let i = 0; i < 70; i++) clumps.push([r() * 1024, r() * 1024, 70 + r() * 55]);
  const wrap = (x: number, y: number, fn: (X: number, Y: number) => void) => { for (const dx of [-1024, 0, 1024]) for (const dy of [-1024, 0, 1024]) { const X = x + dx, Y = y + dy; if (X > -120 && X < 1144 && Y > -120 && Y < 1144) fn(X, Y); } };
  for (const [cx, cy, R] of clumps) wrap(cx, cy + R * 0.15, (X, Y) => { const sg = g.createRadialGradient(X, Y, R * 0.3, X, Y, R * 1.25); sg.addColorStop(0, "rgba(30,22,12,0.45)"); sg.addColorStop(1, "rgba(20,14,8,0)"); g.fillStyle = sg; g.fillRect(X - R * 1.3, Y - R * 1.3, R * 2.6, R * 2.6); });
  for (const [cx, cy, R] of clumps) { const n = Math.round(R / 2.2), v0 = 135 + (r() * 30 | 0);
    for (let k = 0; k < n; k++) { const ang = r() * Math.PI * 2, d = R * Math.sqrt(r()) * 0.75, w = 18 + r() * 8, x = cx + Math.cos(ang) * d, y = cy + Math.sin(ang) * d;
      const a = r() * Math.PI * 2, v = v0 + (r() * 30 | 0) - 15;
      for (const dx of [-1024, 0, 1024]) for (const dy of [-1024, 0, 1024]) { const X = x + dx, Y = y + dy; if (X > -40 && X < 1064 && Y > -40 && Y < 1064) shell(X, Y, w, a, v); } } }
});
const discTex = () => ctex("lmPropDisc", 256, 256, (g) => { g.clearRect(0, 0, 256, 256); const gr = g.createRadialGradient(128, 128, 18, 128, 128, 126); gr.addColorStop(0, "rgba(40,40,40,0.0)"); gr.addColorStop(0.6, "rgba(40,40,40,0.2)"); gr.addColorStop(0.93, "rgba(230,200,60,0.32)"); gr.addColorStop(1, "rgba(40,40,40,0)"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); });

/** triplanar sampling of the material's map in the mesh's own frame (shells never smeared along a tube), with a sharp blend
 *  between the planes (Lake Mead review 2: a soft one laid two shell patterns over each other, doubled and see-through) */
const triMap = (m: THREE.MeshLambertMaterial, tile: number, key: string) => { const tag = m as unknown as { _tri?: boolean }; if (tag._tri) return m; tag._tri = true; const prev = m.onBeforeCompile; // the material is shared by both planes: patch it once
  m.onBeforeCompile = (sh, r) => { prev.call(m, sh, r);
    // declarations prepended once (the shared tone patch may repeat <common>)
    sh.vertexShader = "varying vec3 vB29P; varying vec3 vB29N;\n" + sh.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\nvB29P = position; vB29N = normal;");
    sh.fragmentShader = "varying vec3 vB29P; varying vec3 vB29N; uniform float uMus;\n" + sh.fragmentShader.replace("#include <map_fragment>", `#ifdef USE_MAP
  vec3 tb = pow(abs(normalize(vB29N)), vec3(10.0)); tb /= (tb.x + tb.y + tb.z); float s = ${(1 / tile).toFixed(4)};
  vec4 tt = texture2D(map, vB29P.zy * s) * tb.x + texture2D(map, vB29P.xz * s) * tb.y + texture2D(map, vB29P.xy * s) * tb.z;
  // far off, where one shell would be a few pixels, the crust is drawn as soft lumps (clumps of shells) on its average colour,
  // never as a sandpaper of sub-pixel shells (Lake Mead review 4: the crust read as sandpaper or gravel in the wide shots)
  { float px = length(fwidth(vB29P)) * s; float far = smoothstep(0.010, 0.03, px);
    vec3 avg = vec3(0.13, 0.105, 0.08); // (Lake Mead fix 11: the mip-sampled average of the clumped crust drew the far wreck dark teal) the crust's warm mid-brown
    vec3 lp = vB29P * 1.7; vec3 li = floor(lp), lf = fract(lp); lf = lf * lf * (3.0 - 2.0 * lf);
    #define LH(o) fract(sin(dot(li + o, vec3(12.9898, 78.233, 37.719))) * 43758.5453)
    float ln = mix(mix(mix(LH(vec3(0,0,0)), LH(vec3(1,0,0)), lf.x), mix(LH(vec3(0,1,0)), LH(vec3(1,1,0)), lf.x), lf.y),
                   mix(mix(LH(vec3(0,0,1)), LH(vec3(1,0,1)), lf.x), mix(LH(vec3(0,1,1)), LH(vec3(1,1,1)), lf.x), lf.y), lf.z);
    tt.rgb = mix(tt.rgb, avg * (0.72 + 0.56 * ln), far); }
  diffuseColor.rgb *= mix(vec3(1.0), tt.rgb * 2.7, uMus); // (Lake Mead fix 11: the darker shells and dark gaps between the clumps) brightened to the old crust's average (linear)
#endif`).replace("#include <opaque_fragment>", `{ float lo = dot(outgoingLight, vec3(0.3, 0.59, 0.11)), ld = max(dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11)), 1e-3);
  outgoingLight = mix(outgoingLight, max(diffuseColor.rgb * (lo / ld), diffuseColor.rgb * 0.55), uMus * 0.8); } // the crust's own colour in the shade too (Lake Mead review 2: shaded sides read as bare blue-grey metal)
#include <opaque_fragment>`);
    sh.uniforms.uMus = U_MUS;
  };
  m.customProgramCacheKey = () => key; return m;
};
const U_MUS = { value: 0 };
/** the crust on the small engine parts (no vertex colours): the same shells, the same triplanar mapping */
const CRUST_M = () => triMap(lam("lmCrustM", () => ({ color: "#9a8670", flatShading: true, map: musselTex(), side: THREE.DoubleSide })) as THREE.MeshLambertMaterial, 1.5, "lmCrustTri2");
/** the glazing under the crust: shells packed over the panes, the dark frame lines still showing through (Lake Mead review 4:
 *  the crusted wreck read as a cigar with no glazed nose) */
const glazeCrustTex = () => ctex("lmGlazeCrust2", 512, 256, (g, r) => {
  // (Lake Mead fix 8: thick dark hoops round a shell-covered cone read as a wooden barrel, and shells squeezed toward the tip read
  // as a pinecone) a glazed nose under a patchy crust: many small panes of dark murky glass in thin frames, the crust clumped
  // over the frames and spilling over some panes, the tip a plain crusted cap
  g.fillStyle = "#24302e"; g.fillRect(0, 0, 512, 256);
  const m = musselTex().image as HTMLCanvasElement, cols = 6, rows = 5, pw = 512 / cols, ph = 200 / rows;
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) { const x = i * pw, y = 56 + j * ph, gl = 0.55 + 0.25 * r();
    const gr = g.createLinearGradient(0, y, 0, y + ph); gr.addColorStop(0, `rgba(70,96,96,${gl})`); gr.addColorStop(1, `rgba(20,30,30,${gl})`); g.fillStyle = gr; g.fillRect(x + 3, y + 3, pw - 6, ph - 6);
    if (r() < 0.45) { g.save(); g.beginPath(); g.ellipse(x + pw * (0.2 + 0.6 * r()), y + ph * (0.2 + 0.6 * r()), pw * (0.3 + 0.3 * r()), ph * (0.3 + 0.3 * r()), 0, 0, Math.PI * 2); g.clip(); g.drawImage(m, (i * 83) % 600, (j * 131) % 600, 320, 320, x - 20, y - 20, pw + 40, ph + 40); g.restore(); } }
  // the frames: crust along every bar (a band of shells), a thin dark line in its middle
  g.save(); g.beginPath(); for (let i = 0; i <= cols; i++) g.rect(i * pw - 6, 50, 12, 210); for (let j = 0; j <= rows; j++) g.rect(0, 56 + j * ph - 6, 512, 12); g.clip(); g.drawImage(m, 0, 0, 1024, 512, 0, 0, 512, 256); g.restore();
  g.strokeStyle = "rgba(23,19,15,0.7)"; g.lineWidth = 2.5; for (let i = 0; i <= cols; i++) { g.beginPath(); g.moveTo(i * pw, 56); g.lineTo(i * pw, 256); g.stroke(); }
  for (let j = 0; j <= rows; j++) { g.beginPath(); g.moveTo(0, 56 + j * ph); g.lineTo(512, 56 + j * ph); g.stroke(); }
  // the tip (v near 1: the canvas top): a plain crusted cap, its colour the crust's average, no shells squeezed to a point
  g.fillStyle = "#6e604e"; g.fillRect(0, 0, 512, 50); const tg = g.createLinearGradient(0, 40, 0, 62); tg.addColorStop(0, "rgba(110,96,78,1)"); tg.addColorStop(1, "rgba(110,96,78,0)"); g.fillStyle = tg; g.fillRect(0, 40, 512, 22);
});
const GLAZE_CRUST_M = () => lam("lmGlazeCrustM2", () => ({ map: glazeCrustTex(), color: "#d8ccb8", side: THREE.DoubleSide }));
const blank = () => ctex("lmBlank", 4, 4, (g) => { g.fillStyle = "#808080"; g.fillRect(0, 0, 4, 4); });

/** a prop blade's piece: a flat paddle (thickness along x), w0 wide at its root, w1 at its end, its end rounded when tip; drawn
 *  as a real blade outline (Lake Mead review 3: box blades drew a rectangular frame round the engine and read as a road roller) */
const bladeGeo = (len: number, w0: number, w1: number, tip: boolean) => { const sh = new THREE.Shape(); sh.moveTo(-w0 / 2, 0); sh.lineTo(w0 / 2, 0);
  sh.quadraticCurveTo(w1 * 0.75, len * 0.5, w1 / 2, len * (tip ? 0.86 : 1)); if (tip) sh.quadraticCurveTo(w1 * 0.3, len * 1.02, -w1 * 0.2, len); else sh.lineTo(-w1 / 2, len);
  sh.quadraticCurveTo(-w1 * 0.7, len * 0.45, -w0 / 2, 0); const g = new THREE.ExtrudeGeometry(sh, { depth: 0.07, bevelEnabled: false, curveSegments: 6 }); g.translate(0, 0, -0.035); g.rotateY(Math.PI / 2); return g.toNonIndexed(); };
/** a stopped, bent blade: five short pieces, each turned a little further back and twisted, so the blade curls in an arc */
// (Lake Mead fix 7: black blades curled hard round in a circle read as black spiders or bats on the engines) long grey metal
// blades with yellow tips, each bent back gently over its outer half only, so the four still read as a propeller
const curl = (par: THREE.Object3D, j: number, M: () => THREE.Material = BENT_M) => {
  const L = [0.52, 0.5, 0.48, 0.46, 0.42], W = [0.26, 0.32, 0.34, 0.31, 0.26], B = [0, 0, 0.1, 0.16, 0.22]; let x = 0, y = 0, a = 0.04;
  L.forEach((l, i) => { const tip = i === L.length - 1, m = new THREE.Mesh(bladeGeo(l + 0.04, W[i], W[i + 1] ?? 0.2, tip), tip && M === BENT_M ? TIP_M() : M()); m.position.set(x, y, 0); m.rotation.set(0, 0.06 * i, a); par.add(m);
    x -= Math.sin(a) * l; y += Math.cos(a) * l; a += B[i] * (1 + 0.4 * j); }); };
type Part = { mesh: THREE.Mesh; sets: ReturnType<typeof paintSets> };
const DARK_M = () => lam("lmDarkM", () => ({ color: "#1c2228", flatShading: true }));
const GLAZE_M = () => lam("lmGlazeM", () => ({ map: glazeTex(), color: "#ffffff", emissive: "#1a2a36" }));
const METAL_M = () => lam("lmMetalM", () => ({ color: "#5a5c60", flatShading: true }));
const BLADE_M = () => lam("lmBladeM", () => ({ color: "#1a1a1c", flatShading: true }));
const TIP_M = () => lam("lmTipM", () => ({ color: "#e8c23a" }));
const BENT_M = () => lam("lmBentM", () => ({ color: "#8a9098", flatShading: true }));

/** fuselage stations [x, half height, half width, centre y]: a long round tube, a bullet nose, a tapering tail */
const FUSE: [number, number, number, number][] = [
  [-15.0, 0.42, 0.42, 0.55], [-14.2, 0.62, 0.6, 0.45], [-12.0, 0.98, 0.95, 0.28], [-9.0, 1.3, 1.28, 0.08], [-6.0, 1.45, 1.45, 0.0],
  [9.0, 1.45, 1.45, 0.0], [11.0, 1.4, 1.4, 0.0]];
const NOSE: [number, number, number, number][] = [[11.0, 1.4, 1.4, 0.0], [12.6, 1.28, 1.28, -0.05], [13.8, 0.98, 0.98, -0.12], [14.7, 0.55, 0.55, -0.2], [15.15, 0.06, 0.06, -0.24]];
/** the fuselage's cross-section at body x: [radius, centre y] (for the splash collar that hugs the belly at the waterline) */
export const hullAt = (x: number): [number, number] => { const T = [...FUSE, ...NOSE.slice(1)];
  if (x <= T[0][0]) return [T[0][2], T[0][3]]; for (let i = 1; i < T.length; i++) if (x <= T[i][0]) { const a = T[i - 1], b = T[i], u = (x - a[0]) / (b[0] - a[0]); return [a[2] + (b[2] - a[2]) * u, a[3] + (b[3] - a[3]) * u]; }
  return [0, T[T.length - 1][3]]; };
/** engine spans (z); the wing's leading edge x and height at a span */
export const ENG_Z = [-13.2, -6.8, 6.8, 13.2];
const leX = (z: number) => 3.0 - Math.max(0, Math.abs(z) - 1.4) * 0.06;
const teX = (z: number) => -2.6 + Math.max(0, Math.abs(z) - 1.4) * 0.085;
const wingY = (z: number) => -0.55 + Math.max(0, Math.abs(z) - 1.4) * 0.045;
export const FIN_BASE: [number, number, number] = [-10.5, 1.1, 0];
/** the fallen fin's tilt off the flat (radians) */
export const FIN_TILT = 0.4; // (Lake Mead fix 11: 0.28) propped up a little more on its torn foot, so its face and serial show to the low cameras
/** where the fin tore off (fin frame, leading edge to rudder post): the top of the stub and the foot of the fallen piece;
 *  uneven nicks, a few runs of small steps, no regular teeth */
const FIN_TEAR: [number, number][] = [[0.93, 2.1], [0.7, 1.86], [0.58, 1.92], [0.2, 1.55], [-0.05, 1.58], [-0.18, 1.42], [-0.7, 1.3], [-0.85, 1.4], [-1.35, 1.08],
  [-1.95, 1.12], [-2.1, 0.96], [-2.7, 0.98], [-2.95, 0.8], [-3.2, 0.9], [-3.85, 0.7], [-4.34, 0.8]];

export type PlanePose = { p: [number, number, number]; yaw: number; pitch?: number; roll?: number; prop?: number; skin?: Skin;
  /** which engines are still on (default all four) */ engines?: [boolean, boolean, boolean, boolean];
  /** today: the fin broken off and lying on the bed, beside the tail */ finDown?: boolean };

export class B29 {
  g = new THREE.Group(); body = new THREE.Group(); fin = new THREE.Group(); stub = new THREE.Group(); private finWhole: THREE.Mesh[] = []; private finTop: THREE.Mesh[] = [];
  private parts: Part[] = []; private engs: THREE.Group[] = []; private props: THREE.Group[] = []; private discs: THREE.Mesh[] = []; private decals: THREE.Mesh[] = []; private glass: THREE.Mesh[] = [];
  private mat: THREE.MeshLambertMaterial;
  constructor() {
    this.g.add(this.body);
    this.mat = triMap(lam("lmSkinM", () => ({ vertexColors: true, flatShading: true, color: "#ffffff", map: musselTex(), side: THREE.DoubleSide })) as THREE.MeshLambertMaterial, 1.5, "lmSkinTri6");
    void blank;
    const add = (geo: THREE.BufferGeometry, par: THREE.Object3D = this.body, ag = false) => { const sets = paintSets(geo, ag), m = new THREE.Mesh(geo, this.mat); m.castShadow = m.receiveShadow = true; par.add(m); this.parts.push({ mesh: m, sets }); return m; };
    add(loft(FUSE, 24, true, false), this.body, true);
    // the bullet nose: glazed all round, the frame painted on
    { const g = loft(NOSE, 24, false, true), p = g.attributes.position as THREE.BufferAttribute, uv = new Float32Array(p.count * 2);
      for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); uv[i * 2] = (Math.atan2(z, y) / Math.PI + 1) * 2; uv[i * 2 + 1] = (x - 11) / 4.2; }
      g.setAttribute("uv", new THREE.BufferAttribute(uv, 2)); const n = new THREE.Mesh(g, GLAZE_M()); this.body.add(n); this.glass.push(n); }
    // the tail gunner's glazing, small dark side windows, the blisters
    { const tg = new THREE.Mesh(new THREE.SphereGeometry(0.42, 12, 8), GLAZE_M()); tg.position.set(-15.0, 0.55, 0); tg.scale.set(0.8, 1, 1); this.body.add(tg); this.glass.push(tg);
      for (const s of [-1, 1]) for (const x of [-4.5, 5.5]) { const w = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.4, 0.04), DARK_M()); w.position.set(x, 0.55, s * 1.39); this.body.add(w); this.glass.push(w); } }
    // wings: long and slender, the tips rounded off by a last narrow section
    for (const s of [-1, 1]) {
      add(slab([leX(1.4), teX(1.4), s * 1.4, wingY(1.4), 0.75], [leX(19.8), teX(19.8), s * 19.8, wingY(19.8), 0.22]));
      add(slab([leX(19.8), teX(19.8), s * 19.8, wingY(19.8), 0.22], [leX(21.5) - 0.5, teX(21.5) + 0.3, s * 21.5, wingY(21.5), 0.1]));
      // the horizontal stabiliser
      add(slab([-11.2, -14.0, s * 0.6, 0.35, 0.34], [-12.8, -14.3, s * 5.3, 0.35, 0.12]));
    }
    // the tall fin (its own group, so the wreck can lose it), the serial on both sides
    { const F = this.fin; F.position.set(...FIN_BASE); this.body.add(F);
      const pts: [number, number][] = [[4.5, -0.3], [2.6, 0.6], [-1.4, 4.2], [-2.2, 5.2], [-3.2, 5.6], [-3.9, 5.2], [-4.2, 3.6], [-4.4, -0.4]];
      { const fm = add(plate(pts, 0.26), F); const pt = this.parts[this.parts.length - 1]; pt.sets.mussel = pt.sets.mussel.map((v) => v * 0.6) as typeof pt.sets.mussel; this.finWhole.push(fm); } // (Lake Mead fix 10: the fallen fin's crust was the silt's own beige) a darker, thicker crust
      // (Lake Mead fix 11: lying whole on the bed, its long low dorsal fillet made it a broad sharp triangle that read as a board or a
      // wedge, not the tall fin seen sinking) the fallen fin is the fin above the tear: the dorsal fillet and a ragged strip stay on
      // the fuselage as the stub, the piece on the bed has the same sloped leading edge, flat top and straight rudder edge as the fin
      // seen sinking, and the matching torn edge along its foot
      { const top: [number, number][] = [...FIN_TEAR.map(([x, y], i) => [x, y + (i % 3 === 1 ? 0.12 : 0.05)] as [number, number]).reverse(), [-1.4, 4.2], [-2.2, 5.2], [-3.2, 5.6], [-3.9, 5.2], [-4.2, 3.6]];
        const tm = add(plate(top, 0.26), F); const pt = this.parts[this.parts.length - 1]; pt.sets.mussel = pt.sets.mussel.map((v) => v * 0.85) as typeof pt.sets.mussel; tm.visible = false; this.finTop.push(tm); }
      // the rudder: its hinge line and its trim tab, dark lines on both sides, so the plate reads as a tail fin (Lake Mead fix 10)
      for (const s of [-1, 1]) { const hl = new THREE.Mesh(new THREE.BoxGeometry(0.09, 4.6, 0.02), DARK_M()); hl.position.set(-2.13, 2.55, s * 0.14); /* (Lake Mead fix 11: its top poked out past the leading edge) */ hl.rotation.z = -0.1; F.add(hl);
        const tb = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.08, 0.02), DARK_M()); tb.position.set(-3.2, 1.0, s * 0.14); F.add(tb); this.finWhole.push(hl, tb);
        // the fallen piece's own hinge line and tab, above its torn foot
        const hl2 = new THREE.Mesh(new THREE.BoxGeometry(0.09, 3.35, 0.02), DARK_M()); hl2.position.set(-2.1, 3.15, s * 0.14); hl2.rotation.z = -0.1; F.add(hl2);
        const tb2 = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.08, 0.02), DARK_M()); tb2.position.set(-3.3, 1.6, s * 0.14); F.add(tb2); hl2.visible = tb2.visible = false; this.finTop.push(hl2, tb2); }
      for (const s of [-1, 1]) { const d = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 0.68), new THREE.MeshBasicMaterial({ map: serialTex(), transparent: true, alphaTest: 0.3, fog: true })); d.position.set(-2.4, 2.6, s * 0.14); d.rotation.y = s > 0 ? 0 : Math.PI; F.add(d); this.decals.push(d); } }
    // (Lake Mead fix 9: with the fin lying on the bed the rear fuselage ended in a smooth point, so "broken off" did not show) the
    // fin's broken root: a low jagged stub left standing on the fuselage where the fin tore away
    { const S = this.stub; S.position.set(...FIN_BASE); this.body.add(S); S.visible = false;
      // (Lake Mead fix 11: an even row of teeth read as fingers, a battlement or a crown) the dorsal fillet's sloped front and a
      // ragged tear running back and down to the rudder post, uneven nicks of every size, two torn flaps of skin bent outward
      // (the stub's tear sits half a metre under the fallen piece's foot: torn-out metal lost between them, so the stub stays low and
      // never reads as the fin still standing)
      add(plate([[4.5, -0.3], [2.6, 0.6], [1.54, 1.55], ...FIN_TEAR.slice(1).map(([x, y]) => [x, y - 0.55] as [number, number]), [-4.4, -0.4]], 0.3), S);
      for (const [x, y, w, h, a, s] of [[0.35, 1.07, 0.5, 0.42, 0.62, 1], [-2.45, 0.43, 0.6, 0.36, 0.5, -1]] as const) {
        const fl = add(plate([[-w / 2, 0], [w / 2, 0], [w * 0.15, h], [-w * 0.3, h * 0.7]], 0.06), S); fl.position.set(x, y - 0.06, s * 0.13); fl.rotation.x = s * a; } }
    // insignia on both sides of the rear fuselage, the left upper wing, the right lower wing
    { const mk = (w: number, h: number) => new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: starTex(), transparent: true, alphaTest: 0.3, fog: true, polygonOffset: true, polygonOffsetFactor: -2 }));
      for (const s of [-1, 1]) { const d = mk(3.4, 1.7); d.position.set(-7.0, 0.15, s * 1.47); d.rotation.y = s > 0 ? 0 : Math.PI; this.body.add(d); this.decals.push(d); }
      const up = mk(3.6, 1.8); up.rotation.set(-Math.PI / 2, 0, Math.PI / 2); up.position.set(-0.2, wingY(16) + 0.16, -16); this.body.add(up); this.decals.push(up);
      const dn = mk(3.6, 1.8); dn.rotation.set(Math.PI / 2, 0, -Math.PI / 2); dn.position.set(-0.2, wingY(16) - 0.12, 16); this.body.add(dn); this.decals.push(dn); }
    // nacelles: the rear part stays in the wing; the engine (cowling, face, prop) is its own group and can be torn off
    ENG_Z.forEach((z) => {
      const x0 = leX(z) + 3.0, y = wingY(z) - 0.1;
      add(loft([[leX(z) + 0.2, 0.72, 0.7, y], [leX(z) - 1.2, 0.78, 0.66, y + 0.06], [teX(z) + 0.3, 0.6, 0.5, y + 0.1], [teX(z) - 1.6, 0.2, 0.24, y + 0.18]], 14, true, true).translate(0, 0, z)); // (Lake Mead fix 11: seen from ahead and above, the cowling stood in front of a flat wing with water under it, so the engine read as hanging loose: this rear nacelle was built at z = 0, hidden in the fuselage) at its engine's span, a hump over the wing running on past its trailing edge
      const E = new THREE.Group(); E.position.set(0, 0, z); this.body.add(E); this.engs.push(E);
      add(loft([[x0, 0.66, 0.66, y], [x0 - 0.5, 0.76, 0.76, y], [leX(z) + 0.2, 0.7, 0.68, y]], 16, true, false), E);
      const face = new THREE.Mesh(new THREE.CircleGeometry(0.6, 16), METAL_M()); face.rotation.y = Math.PI / 2; face.position.set(x0 + 0.01, y, 0); E.add(face);
      { const lip = new THREE.Mesh(new THREE.TorusGeometry(0.64, 0.09, 8, 24), METAL_M()); lip.rotation.y = Math.PI / 2; lip.position.set(x0 + 0.02, y, 0); E.add(lip); } // the cowling's round lip: a radial engine's face
      const pg = new THREE.Group(); pg.position.set(x0 + 0.1, y, 0); E.add(pg); this.props.push(pg); // (Lake Mead fix 8: a prop 0.25 m ahead of the cowling read as floating in front of it)
      const hub = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.75, 14), METAL_M()); hub.rotation.z = -Math.PI / 2; hub.position.x = 0.22; pg.add(hub);
      for (let k = 0; k < 4; k++) { const bg = new THREE.Group(); bg.rotation.x = (k * Math.PI) / 2 + 0.4; pg.add(bg);
        // straight (turning, or caught by the blur) and bent: after the hit each blade is a short root and an outer part curled
        // hard back along the nacelle (Lake Mead review 2: stopped props read as straight crosses)
        const b = new THREE.Mesh(new THREE.BoxGeometry(0.07, 2.4, 0.28).translate(0, 1.2, 0), BLADE_M()); bg.add(b);
        const tip = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.2, 0.29), TIP_M()); tip.position.y = 2.32; b.add(tip);
        const bent = new THREE.Group(); bent.name = "bent"; bg.add(bent);
        curl(bent, 0.25 * Math.sin(k * 2.3 + z)); // curled back in a smooth arc (Lake Mead review 4: two straight pieces read as flat rocket fins)
        }
      const disc = new THREE.Mesh(new THREE.CircleGeometry(2.5, 32), new THREE.MeshBasicMaterial({ map: discTex(), transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: true })); disc.rotation.y = Math.PI / 2; disc.position.set(x0 + 0.13, y, 0); disc.layers.set(NOINK); E.add(disc); this.discs.push(disc);
    });
  }
  /** the points that must stay inside the frame (body frame): nose, tail, both wingtips, the stabilizer tips, every prop disc's
   *  rim on an engine still on (Lake Mead review 2: wingtips, a prop and the stabilizer cut by the frame edge). The fin is
   *  measured from its own group (it can lie on the bed) */
  static keyPoints(engines: [boolean, boolean, boolean, boolean] = [true, true, true, true]): [string, [number, number, number]][] {
    const out: [string, [number, number, number]][] = [["nose", [15.15, -0.24, 0]], ["tail", [-15.4, 0.55, 0]], ["left wingtip", [-0.4, wingY(21.5), -21.5]], ["right wingtip", [-0.4, wingY(21.5), 21.5]],
      ["left stabilizer tip", [-13.5, 0.35, -5.3]], ["right stabilizer tip", [-13.5, 0.35, 5.3]]];
    ENG_Z.forEach((z, i) => { if (!engines[i]) return; const x = leX(z) + 3.28, y = wingY(z) - 0.1;
      for (const [dy, dz] of [[2.3, 0], [-2.3, 0], [0, 2.3], [0, -2.3]]) out.push([`engine ${i + 1}'s prop`, [x, y + dy, z + dz]]); });
    return out; }
  /** the fin's outline points (fin frame) */
  static FIN_PTS: [number, number, number][] = [[4.5, -0.3, 0], [-3.2, 5.6, 0], [-4.4, -0.4, 0], [-1.4, 4.2, 0]];
  /** the four engine groups (body frame), for the loose engines thrown off at the crash */
  static engineAt(i: number): [number, number, number] { const z = ENG_Z[i]; return [leX(z) + 1.6, wingY(z) - 0.1, z]; }
  skin(k: Skin) { for (const pt of this.parts) { const a = pt.mesh.geometry.attributes.color as THREE.BufferAttribute; (a.array as Float32Array).set(pt.sets[k]); a.needsUpdate = true; }
    for (const d of this.decals) { const onFin = d.parent === this.fin && d.position.z > 0; d.visible = k !== "mussel" || onFin; (d.material as THREE.MeshBasicMaterial).color.setScalar(k === "silt" ? 0.55 : k === "mussel" ? 0.7 : 1); }
    U_MUS.value = k === "mussel" ? 1 : 0;
    // the props, hubs and engine faces crusted too (Lake Mead review 2: clean black blades with yellow tips on a 70-year wreck)
    // the glazing crusted over like the rest (Lake Mead review 2: its pale panes showed through the crust as a see-through hole)
    for (const m of this.glass) { if (!m.userData.own) m.userData.own = m.material; m.material = k === "mussel" ? (m.userData.own === GLAZE_M() && m.geometry.type !== "SphereGeometry" ? GLAZE_CRUST_M() : CRUST_M()) : m.userData.own; } // the side windows crusted too (Lake Mead review 4: a clean blue window square)
    for (const E of this.engs) E.traverse((o) => { const m = o as THREE.Mesh; if (!m.isMesh || m.material === this.mat || (m.material as THREE.Material).transparent) return;
      if (!m.userData.own) m.userData.own = m.material; m.material = k === "mussel" ? CRUST_M() : m.userData.own; });
    // the glazing: clear in 1948, murky under silt in 2001, crusted over today
    const gm = GLAZE_M() as THREE.MeshLambertMaterial; gm.color.set(k === "metal" ? "#ffffff" : k === "silt" ? "#7a7a6a" : "#4a4038"); gm.emissive.set(k === "metal" ? "#1a2a36" : "#000000"); }
  pose(q: PlanePose, t: number) {
    this.g.position.set(...q.p); this.g.rotation.set(0, q.yaw, 0); this.body.rotation.order = "ZXY"; this.body.rotation.set(q.roll ?? 0, 0, q.pitch ?? 0);
    const sp = q.prop ?? 0;
    const bent = sp < 0.5;
    this.props.forEach((pg, i) => { pg.rotation.x = bent ? Math.PI / 4 + 0.2 * i : (t * 40 + i * 1.3) % (Math.PI * 2);
      pg.children.forEach((c, k) => { if (k > 0) { c.visible = sp < 0.85; const [straight, bb] = c.children; straight.visible = !bent; bb.visible = bent;
        // (Lake Mead fix 8: on the wreck the one engine's four long curled blades, spread out with one standing up, read as a toy
        // airplane lying beside the wing) on the wreck the blades are broken off short: crusted stubs round the hub
        bb.children.forEach((piece, j) => (piece.visible = (q.skin ?? "metal") !== "metal" && j < (q.skin === "mussel" ? 1 : 2))); /* (Lake Mead fix 10: close up, two-piece crusted stubs read as a big crossed paddle) one short stub each */ } }); }); // (Lake Mead fix 9: after the hit, the curled blades seen from above read as little planes or birds) on the crashing plane the blades are gone, the hub only
    this.discs.forEach((d) => { d.visible = sp > 0.4; (d.material as THREE.MeshBasicMaterial).opacity = Math.min(1, (sp - 0.4) * 2.5); });
    const en = q.engines ?? [true, true, true, true]; this.engs.forEach((e, i) => (e.visible = en[i]));
    this.stub.visible = !!q.finDown; for (const m of this.finWhole) m.visible = !q.finDown; for (const m of this.finTop) m.visible = !!q.finDown;
    if (q.finDown) { // lying flat on the bed beside the tail, its root broken off a metre from the stub
      this.fin.position.set(-17.6, -1.6, -1.6); /* (Lake Mead fix 11: the fallen piece's foot is its torn edge, 1 m above the old root) lowered onto the bed */ this.fin.rotation.set(-(Math.PI / 2 - FIN_TILT), 0, 0.45); /* (Lake Mead fix 10: lying dead flat it read as a beige slab, a pyramid or a board) its tip propped up off the bed a little, so its edge and shadow show */ /* its serial side up, so it reads as the fin (Lake Mead review 4: seen edge-on it read as a tent) */ /* behind the tail on its right, root toward the stub, tip out (Lake Mead review 3: lying just past the tail it read as standing on it from high off the nose) */ /* clear of the stabilizer's tip (seen from above it read as crossing it) */ }
    else { this.fin.position.set(...FIN_BASE); this.fin.rotation.set(0, 0, 0); }
    this.skin(q.skin ?? "metal");
  }
}

/** one engine torn off at the crash: the cowling and the stopped prop, tumbling */
export class LooseEngine {
  g = new THREE.Group();
  constructor() {
    const m = lam("lmLooseM", () => ({ color: "#9aa0a8", flatShading: true }));
    const c = new THREE.Mesh(loft([[0.5, 0.66, 0.66, 0], [0, 0.76, 0.76, 0], [-2.4, 0.66, 0.62, 0], [-2.9, 0.4, 0.4, 0]], 14), m); c.castShadow = true; this.g.add(c);
    const face = new THREE.Mesh(new THREE.CircleGeometry(0.6, 16), METAL_M()); face.rotation.y = Math.PI / 2; face.position.x = 0.51; this.g.add(face);
    // the stopped prop, its blades curled back over the cowling (a straight cross read as a tiny "x" at phone size)
    // (Lake Mead fix 7: its curled black blades read as a black spider in the air) torn off with its prop broken away: the
    // cowling, its round face and the hub only
    void curl;
    const hub = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.6, 10), METAL_M()); hub.rotation.z = -Math.PI / 2; hub.position.x = 0.85; this.g.add(hub);
    this.g.scale.setScalar(1.3); // a touch over size so a torn-off engine reads as one at phone size
  }
}
