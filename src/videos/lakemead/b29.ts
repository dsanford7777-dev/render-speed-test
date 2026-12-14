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
import { SET, bedY } from "./place";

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
export const musselTex = () => ctex("lmMussel6", 1024, 1024, (g, r) => {
  // (Lake Mead fix 12: pale flakes in blotches over bare brown read as popcorn, cereal or cork) quagga mussels as they really
  // cover a wreck: one dense mat, no bare patches, every shell thumbnail-sized (about 3-4 cm on the 1.5 m tile), D-shaped (a
  // pointed hinge end, a straight belly edge, a rounded back end), DARK brown to black with thin pale zigzag growth stripes,
  // packed and overlapping at every angle, the cracks between them near-black
  g.fillStyle = "#1c140d"; g.fillRect(0, 0, 1024, 1024);
  const shell = (x: number, y: number, w: number, a: number, v: number) => {
    g.save(); g.translate(x, y); g.rotate(a);
    const h = w * 0.62, path = () => { g.beginPath(); g.moveTo(-w, h * 0.45); g.quadraticCurveTo(-w * 0.8, -h * 0.6, -w * 0.05, -h * 0.95); g.quadraticCurveTo(w * 0.9, -h * 1.0, w, -h * 0.05);
      g.quadraticCurveTo(w * 1.0, h * 0.7, w * 0.45, h * 0.75); g.lineTo(-w, h * 0.45); g.closePath(); };
    path(); g.fillStyle = `rgb(${v},${(v * 0.78) | 0},${(v * 0.55) | 0})`; g.fill();
    g.save(); g.clip();
    // the pale zigzag growth stripes, concentric round the pointed hinge end
    for (let k = 1; k <= 6; k++) { const rr = w * 0.36 * k; g.beginPath();
      for (let t = -1.75, n = 0; t <= 1.76; t += 0.14, n++) { const q = rr * (1 + (n % 2 ? 0.07 : -0.07)); const px = -w + Math.cos(t) * q, py = h * 0.45 + Math.sin(t) * q * 0.85; if (n === 0) g.moveTo(px, py); else g.lineTo(px, py); }
      g.lineWidth = Math.max(1.2, w * 0.1); g.strokeStyle = `rgba(${215 + (r() * 25 | 0)},${190 + (r() * 20 | 0)},${140 + (r() * 20 | 0)},0.8)`; g.stroke(); }
    // the light on the domed back, the belly in shadow
    const sh = g.createLinearGradient(0, -h, 0, h); sh.addColorStop(0, "rgba(255,235,200,0.22)"); sh.addColorStop(0.55, "rgba(0,0,0,0)"); sh.addColorStop(1, "rgba(0,0,0,0.5)"); g.fillStyle = sh; g.fillRect(-w * 1.2, -h * 1.4, w * 2.4, h * 2.8);
    g.restore();
    path(); g.strokeStyle = "rgba(8,5,2,0.95)"; g.lineWidth = Math.max(1.5, w * 0.1); g.stroke();
    g.restore(); };
  // the mat: drifts of shells lying roughly the same way (as mussels settle in a bed), packed so no bare metal shows
  const N = 10000;
  for (let i = 0; i < N; i++) { const x = r() * 1024, y = r() * 1024, w = 10 + r() * 6, a = Math.sin(x * 0.011) * 1.6 + Math.cos(y * 0.009) * 1.4 + (r() - 0.5) * 1.6, v = 44 + (r() * 40 | 0);
    for (const dx of [-1024, 0, 1024]) for (const dy of [-1024, 0, 1024]) { const X = x + dx, Y = y + dy; if (X > -30 && X < 1054 && Y > -30 && Y < 1054) shell(X, Y, w, a, v); } }
  // the mat's average colour (linear), for the far-off blend in the shader
  const d = g.getImageData(0, 0, 1024, 1024).data, lin = (c: number) => { c /= 255; return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); };
  let sr = 0, sg = 0, sb = 0, n = 0; for (let i = 0; i < d.length; i += 4 * 37) { sr += lin(d[i]); sg += lin(d[i + 1]); sb += lin(d[i + 2]); n++; }
  MUS_AVG[0] = sr / n; MUS_AVG[1] = sg / n; MUS_AVG[2] = sb / n;
});
/** the crust texture's average colour (linear), measured when it is drawn */
const MUS_AVG: [number, number, number] = [0.06, 0.045, 0.03];
/** the crust's brightening: the dark mat lifted to a dark brown on average (fix 12: the mat itself is near-black; x2.7 drew the wreck black) */
const musK = () => Math.min(3.5, 0.15 / Math.max(1e-3, 0.3 * MUS_AVG[0] + 0.59 * MUS_AVG[1] + 0.11 * MUS_AVG[2]));
/** one quagga mussel's shell seen close: dark brown to black, pale zigzag growth stripes round the pointed hinge end, a dark
 *  hinge and rim (u along the shell from the hinge end, v across it, the belly edge at v = 0) */
const shellTex = () => ctex("lmQuagga4", 256, 256, (g) => {
  // (Lake Mead fix 13: sharp cream zigzag stripes on every shell read as a chevron print or snakeskin) a real quagga's look in
  // soft paint: a pale cream hinge end, then broad brown growth bands, darker toward the rounded back, gently wavy, low contrast
  const cx = -6, cy = 222;
  for (let k = 11; k >= 0; k--) { const rr = 14 + k * 26; g.beginPath(); g.moveTo(cx, cy);
    for (let t = -1.9; t <= 0.35; t += 0.05) { const q = rr * (1 + 0.035 * Math.sin(t * 9 + k * 1.7)); g.lineTo(cx + Math.cos(t) * q, cy + Math.sin(t) * q); }
    g.closePath(); const v = k === 0 ? [214, 196, 160] : k === 1 ? [170, 140, 98] : k % 2 ? [92 - k * 3, 66 - k * 2, 40 - k] : [122 - k * 3, 92 - k * 2, 58 - k]; g.fillStyle = `rgb(${v[0]},${v[1]},${v[2]})`; g.fill(); }
  // the domed back's sheen, the rim and the belly edge dark
  const sh = g.createLinearGradient(0, 0, 0, 256); sh.addColorStop(0, "rgba(255,240,210,0.16)"); sh.addColorStop(0.45, "rgba(0,0,0,0)"); sh.addColorStop(1, "rgba(0,0,0,0.35)"); g.fillStyle = sh; g.fillRect(0, 0, 256, 256);
  const rim = g.createRadialGradient(128, 128, 96, 128, 128, 150); rim.addColorStop(0, "rgba(0,0,0,0)"); rim.addColorStop(1, "rgba(16,10,5,0.75)"); g.fillStyle = rim; g.fillRect(0, 0, 256, 256);
  g.fillStyle = "rgba(14,9,5,0.95)"; g.fillRect(0, 240, 256, 16); // the dark belly edge where the two valves meet (v = 0: the canvas bottom)
});
/** the shell: a low D-shaped dome 3.4 cm long (x from the pointed hinge end to the rounded back, y up off the surface, z across) */
const shellGeo = (ws = 14, hs = 6) => { const g = new THREE.SphereGeometry(1, ws, hs, 0, Math.PI * 2, 0, Math.PI / 2), p = g.attributes.position as THREE.BufferAttribute, uv = g.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) { const px = p.getX(i), py = p.getY(i), pz = p.getZ(i), f = 0.3 + 0.7 * Math.sqrt((px + 1) / 2), zz = pz < 0 ? pz * 0.55 : pz;
    uv.setXY(i, (px + 1) / 2, (pz + 0.55) / 1.55); p.setXYZ(i, px * 0.017, py * 0.011 * (0.55 + 0.45 * f), zz * 0.011 * f); } // (Lake Mead fix 13) a fatter dome: two valves, not a flake
  g.computeVertexNormals(); return g; };
/** (Lake Mead fix 13) a heap of shells on a surface: about two layers of shells piled in a low dome of radius R round p (n the
 *  surface's outward normal), each at its own angle, s their size (x the 3.4 cm shell); the matrices (in p's frame) and a
 *  shade for each appended to out */
const heap = (out: { m: THREE.Matrix4; c: number }[], p: THREE.Vector3, nrm: THREE.Vector3, R: number, s: number, seed: number, hk = 0.5) => {
  const n = nrm.clone().normalize(), t1 = Math.abs(n.x) > 0.9 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0); t1.addScaledVector(n, -t1.dot(n)).normalize(); const t2 = n.clone().cross(t1);
  const N = Math.max(4, Math.round((1.6 * Math.PI * R * R) / (0.00045 * s * s)));
  for (let k = 0; k < N; k++) { const q = (j: number) => h3(seed * 1.37 + j * 0.71, k * 0.113 + j, seed * 0.29 + 3.1);
    const a = q(1) * Math.PI * 2, d = Math.sqrt(q(2)) * R, ca = Math.cos(a), sa = Math.sin(a), h = hk * R * (1 - (d / R) ** 2) * (0.5 + 0.5 * q(3));
    const pos = p.clone().addScaledVector(t1, ca * d).addScaledVector(t2, sa * d).addScaledVector(n, h);
    const up = n.clone().addScaledVector(t1, ca * (d / R) * 0.8 + (q(4) - 0.5) * 0.9).addScaledVector(t2, sa * (d / R) * 0.8 + (q(5) - 0.5) * 0.9).normalize();
    const b = q(6) * Math.PI * 2, ax = t1.clone().multiplyScalar(Math.cos(b)).addScaledVector(t2, Math.sin(b)); ax.addScaledVector(up, -ax.dot(up)).normalize();
    const az = ax.clone().cross(up), sc = s * (0.75 + 0.5 * q(7));
    out.push({ m: new THREE.Matrix4().makeBasis(ax, up, az).scale(new THREE.Vector3(sc, sc, sc)).setPosition(pos), c: q(8) }); } };
/** the shells of a list of heaps as one instanced mesh: dark brown to tan, a few near black */
const shellMesh = (list: { m: THREE.Matrix4; c: number }[], geo: THREE.BufferGeometry, k = 1) => { const im = new THREE.InstancedMesh(geo, lam("lmQuaggaM4", () => ({ map: shellTex(), color: "#fff0dc" })), list.length), c = new THREE.Color();
  list.forEach((e, j) => { im.setMatrixAt(j, e.m); const v = e.c; im.setColorAt(j, (v < 0.15 ? c.setRGB(0.5, 0.4, 0.32) : v > 0.85 ? c.setRGB(1.25, 1.12, 0.95) : c.setScalar(0.7 + 0.45 * v)).multiplyScalar(k)); });
  im.visible = false; im.castShadow = false; im.receiveShadow = true; return im; };
const discTex = () => ctex("lmPropDisc", 256, 256, (g) => { g.clearRect(0, 0, 256, 256); const gr = g.createRadialGradient(128, 128, 18, 128, 128, 126); gr.addColorStop(0, "rgba(40,40,40,0.0)"); gr.addColorStop(0.6, "rgba(40,40,40,0.2)"); gr.addColorStop(0.93, "rgba(230,200,60,0.32)"); gr.addColorStop(1, "rgba(40,40,40,0)"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); });

/** triplanar sampling of the material's map in the mesh's own frame (shells never smeared along a tube), with a sharp blend
 *  between the planes (Lake Mead review 2: a soft one laid two shell patterns over each other, doubled and see-through) */
const triMap = (m: THREE.MeshLambertMaterial, tile: number, key: string) => { const tag = m as unknown as { _tri?: boolean }; if (tag._tri) return m; tag._tri = true; const prev = m.onBeforeCompile; // the material is shared by both planes: patch it once
  m.onBeforeCompile = (sh, r) => { prev.call(m, sh, r);
    // declarations prepended once (the shared tone patch may repeat <common>)
    sh.vertexShader = "varying vec3 vB29P; varying vec3 vB29N;\n" + sh.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\nvB29P = position; vB29N = normal;");
    sh.fragmentShader = "varying vec3 vB29P; varying vec3 vB29N; uniform float uMus; uniform float uMac;\n" + sh.fragmentShader.replace("#include <map_fragment>", `#ifdef USE_MAP
  vec3 tb = pow(abs(normalize(vB29N)), vec3(10.0)); tb /= (tb.x + tb.y + tb.z); float s = ${(1 / tile).toFixed(4)};
  vec4 tt = texture2D(map, vB29P.zy * s) * tb.x + texture2D(map, vB29P.xz * s) * tb.y + texture2D(map, vB29P.xy * s) * tb.z;
  // (Lake Mead fix 14: in the close-up on the engine the striped shell mat, a few pixels a shell, read as a zigzag chevron or seed
  // print, three rounds running) close up, the crust under the shell clusters is drawn as packed round lumps 4-6 cm across, overlapping,
  // each domed and lit on top, dark in the hollows between them, in brown and tan: crusty lumps, no stripes at all
  if (uMac > 0.5) { vec3 cp = vB29P * 15.0, ci = floor(cp), cf = fract(cp); float best = 0.0; vec3 bn = vec3(0.0), bh = vec3(0.5);
    for (int a = -1; a <= 1; a++) for (int b = -1; b <= 1; b++) for (int c = -1; c <= 1; c++) { vec3 o = vec3(float(a), float(b), float(c));
      vec3 h = fract(sin(vec3(dot(ci + o, vec3(127.1, 311.7, 74.7)), dot(ci + o, vec3(269.5, 183.3, 246.1)), dot(ci + o, vec3(113.5, 271.9, 124.6)))) * 43758.5453);
      float rad = 0.5 + 0.3 * h.z; vec3 rr = (cf - (o + 0.2 + 0.6 * h)) / rad; float dm = 1.0 - dot(rr, rr);
      if (dm > best) { best = dm; bn = rr; bh = h; } }
    float dome = sqrt(max(best, 0.0)), lit = clamp(0.8 + 0.75 * bn.y, 0.35, 1.5), edge = smoothstep(0.0, 0.12, best);
    vec3 avgM = vec3(${MUS_AVG.map((v) => v.toFixed(4)).join(", ")}) * vec3(1.0 + 0.35 * bh.y, 1.0 + 0.1 * bh.y, 1.0 - 0.15 * bh.y);
    tt.rgb = avgM * mix(0.22, (0.55 + 0.9 * dome) * lit * (0.7 + 0.6 * bh.x), edge); }
  // far off, where one shell would be a few pixels, the crust is drawn as soft lumps (clumps of shells) on its average colour,
  // never as a sandpaper of sub-pixel shells (Lake Mead review 4: the crust read as sandpaper or gravel in the wide shots)
  { float px = length(fwidth(vB29P)) * s; float far = smoothstep(0.010, 0.03, px);
    vec3 avg = vec3(${MUS_AVG.map((v) => v.toFixed(4)).join(", ")}); // (Lake Mead fix 11: the mip-sampled average of the clumped crust drew the far wreck dark teal; fix 12: measured from the drawn mat) the crust's own average
    vec3 lp = vB29P * 1.7; vec3 li = floor(lp), lf = fract(lp); lf = lf * lf * (3.0 - 2.0 * lf);
    #define LH(o) fract(sin(dot(li + o, vec3(12.9898, 78.233, 37.719))) * 43758.5453)
    float ln = mix(mix(mix(LH(vec3(0,0,0)), LH(vec3(1,0,0)), lf.x), mix(LH(vec3(0,1,0)), LH(vec3(1,1,0)), lf.x), lf.y),
                   mix(mix(LH(vec3(0,0,1)), LH(vec3(1,0,1)), lf.x), mix(LH(vec3(0,1,1)), LH(vec3(1,1,1)), lf.x), lf.y), lf.z);
    tt.rgb = mix(tt.rgb, avg * (0.72 + 0.56 * ln), far); }
  diffuseColor.rgb *= mix(vec3(1.0), tt.rgb * ${musK().toFixed(3)}, uMus); // (Lake Mead fix 11: the darker shells and dark gaps between the clumps) brightened to the old crust's average (linear)
#endif`).replace("#include <opaque_fragment>", `{ float lo = dot(outgoingLight, vec3(0.3, 0.59, 0.11)), ld = max(dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11)), 1e-3);
  outgoingLight = mix(outgoingLight, max(diffuseColor.rgb * (lo / ld), diffuseColor.rgb * 0.55), uMus * 0.8); } // the crust's own colour in the shade too (Lake Mead review 2: shaded sides read as bare blue-grey metal)
#include <opaque_fragment>`);
    sh.uniforms.uMus = U_MUS; sh.uniforms.uMac = U_MAC;
  };
  m.customProgramCacheKey = () => key; return m;
};
const U_MUS = { value: 0 };
/** (Lake Mead fix 14) 1 in the close-up on the engine (macro): the crust drawn as rounded lumps, not the striped shell mat */
const U_MAC = { value: 0 };
/** the crust on the small engine parts (no vertex colours): the same shells, the same triplanar mapping */
const CRUST_M = () => triMap(lam("lmCrustM", () => ({ color: "#9a8670", flatShading: true, map: musselTex(), side: THREE.DoubleSide })) as THREE.MeshLambertMaterial, 1.5, "lmCrustTri2");
/** (Lake Mead fix 13: a glazed nose of green panes in a crust lattice read as a pineapple or a barrel, then as a glass globe)
 *  on the wreck the nose is crusted like the fuselage, one with it, and a few panes of its glazing still show through the crust
 *  as dark murky glass on its upper front (Lake Mead review 4: a cigar with no glazed nose) */
const PANE_M = () => lam("lmPaneM", () => ({ color: "#1e2a2a", emissive: "#050a0a", side: THREE.DoubleSide }));
/** the nose's section at body x: [half height, half width, centre y] */
const noseAt = (x: number): [number, number, number] => { for (let i = 1; i < NOSE.length; i++) if (x <= NOSE[i][0]) { const a = NOSE[i - 1], b = NOSE[i], u = (x - a[0]) / (b[0] - a[0]); return [a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u, a[3] + (b[3] - a[3]) * u]; } return [0.06, 0.06, -0.24]; };
/** one pane: the nose's skin between x0..x1 and the angles a0..a1 (from the top, + toward +z), lifted 2 cm off it */
const paneGeo = (x0: number, x1: number, a0: number, a1: number) => { const P: number[] = [], n = 5, at = (u: number, v: number) => { const x = x0 + (x1 - x0) * u, a = a0 + (a1 - a0) * v, [rh, rw, cy] = noseAt(x); return [x, cy + (rh + 0.02) * Math.cos(a), (rw + 0.02) * Math.sin(a)]; };
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const A = at(i / n, j / n), B = at((i + 1) / n, j / n), C = at((i + 1) / n, (j + 1) / n), D = at(i / n, (j + 1) / n); P.push(...A, ...B, ...C, ...A, ...C, ...D); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); return g; };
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
export const FIN_TILT = 1.13; // (Lake Mead fix 12) the fallen fin's lean back from upright (65 degrees): its top propped on a boulder, its face toward the cameras behind the tail
/** where the fallen fin lies (body x, z of its frame's origin), its turn, how deep its sunk edge is in the silt */
const FIN_AT: [number, number] = [-20.6, 1.4], FIN_YAW = 0.5, FIN_SINK = 0.25;
// (Lake Mead fix 12: the fallen piece was a flat plate cut on a long diagonal tear: a broad sharp-pointed triangle with a
// cork-textured edge, a board or a wedge of cake, that did not match the tall fin seen sinking) the fallen fin is now built as
// the real thing: the fin above a ragged, roughly level tear, its leading edge sloped, its top flat, its trailing edge straight,
// an airfoil in section (a thick rounded leading edge thinning to the rudder's edge), the rudder its own surface behind a hinge
// gap, turned a little, with its trim tab, rib lines across, the serial on its face
/** the fin's outline as functions of the height y (fin frame): leading edge, rudder hinge, trailing edge; the top flat */
const FIN_TOPY = 5.5;
const FIN_LE = (y: number) => (y <= 4.4 ? 2.6 - (y - 0.6) * 1.111 : -1.62 - 0.85 * Math.pow(Math.min(1, (y - 4.4) / 1.1), 0.6));
const FIN_TE = (y: number) => (y <= 4.8 ? -4.4 + (y + 0.4) * 0.05 : -4.14 + 0.25 * Math.pow(Math.min(1, (y - 4.8) / 0.7), 2));
const FIN_H = (y: number) => -2.0 - 0.12 * y;
/** the fin's half thickness: a NACA-like section, thick and round at the leading edge, thin at the rudder's edge */
const finHT = (x: number, y: number) => { const u = Math.min(1, Math.max(0, (FIN_LE(y) - x) / (FIN_LE(y) - FIN_TE(y))));
  const n = (0.2969 * Math.sqrt(u) - 0.126 * u - 0.3516 * u * u + 0.2843 * u ** 3 - 0.1015 * u ** 4) / 0.1; return (0.24 - 0.08 * Math.min(1, y / FIN_TOPY)) * n + 0.012; };
/** the fallen piece's torn foot: a ragged, roughly level line (uneven, no regular teeth) */
const FIN_FOOT = (x: number) => 1.72 + 0.22 * Math.sin(x * 1.9 + 1.0) + 0.13 * Math.sin(x * 4.7 + 0.3) + 0.07 * Math.sin(x * 10.3 + 2.0) + 0.05 * Math.sin(x * 17.9);
/** the rudder turned on its hinge */
const RUDDER_TURN = 0.12;
const rudderT = (() => { const a = new THREE.Vector3(FIN_H(1.5), 1.5, 0), b = new THREE.Vector3(FIN_H(FIN_TOPY), FIN_TOPY, 0), ax = b.clone().sub(a).normalize(), q = new THREE.Quaternion().setFromAxisAngle(ax, RUDDER_TURN);
  return (p: THREE.Vector3) => p.sub(a).applyQuaternion(q).add(a); })();
/** one surface of the fallen fin (between the edges xa(y) and xb(y), from the torn foot to the top), both faces, as triangles;
 *  the edges round it closed by a cap (returned apart, so the torn foot can be drawn dark) */
const finSurf = (xa: (y: number) => number, xb: (y: number) => number, yb: (x: number) => number, yt: (x: number) => number, nu: number, nv: number, warp: (u: number) => number, T: (p: THREE.Vector3) => THREE.Vector3) => {
  const P = (u: number, v: number, s: number) => { let y0 = 1.8, y1 = 5; for (let k = 0; k < 6; k++) { y0 = yb(xa(y0) + warp(u) * (xb(y0) - xa(y0))); y1 = yt(xa(y1) + warp(u) * (xb(y1) - xa(y1))); }
    const y = y0 + v * (y1 - y0), x = xa(y) + warp(u) * (xb(y) - xa(y)); return T(new THREE.Vector3(x, y, s * finHT(x, y))); };
  const skin: number[] = [], cap: number[] = [], quad = (o: number[], a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3, d: THREE.Vector3) => o.push(...a.toArray(), ...b.toArray(), ...c.toArray(), ...a.toArray(), ...c.toArray(), ...d.toArray());
  for (const s of [1, -1]) for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) quad(skin, P(i / nu, j / nv, s), P((i + 1) / nu, j / nv, s), P((i + 1) / nu, (j + 1) / nv, s), P(i / nu, (j + 1) / nv, s));
  for (let i = 0; i < nu; i++) for (const v of [0, 1]) quad(cap, P(i / nu, v, 1), P((i + 1) / nu, v, 1), P((i + 1) / nu, v, -1), P(i / nu, v, -1));
  for (let j = 0; j < nv; j++) for (const u of [0, 1]) quad(cap, P(u, j / nv, 1), P(u, (j + 1) / nv, 1), P(u, (j + 1) / nv, -1), P(u, j / nv, -1));
  const geo = (a: number[]) => { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(a, 3)); g.computeVertexNormals(); return g; };
  return { skin: geo(skin), cap: geo(cap) }; };
/** a dark line drawn on the fallen fin's face (rib, hinge, tab): a strip following the surface along the points (fin frame) */
const finLine = (pts: [number, number][], w: number, s: number, T: (p: THREE.Vector3) => THREE.Vector3) => { const a: number[] = [];
  const at = (x: number, y: number, ox: number, oy: number) => T(new THREE.Vector3(x + ox, y + oy, s * (finHT(x + ox, y + oy) + 0.014)));
  for (let k = 0; k + 1 < pts.length; k++) { const [x0, y0] = pts[k], [x1, y1] = pts[k + 1], L = Math.hypot(x1 - x0, y1 - y0), nx = (-(y1 - y0) / L) * w / 2, ny = ((x1 - x0) / L) * w / 2;
    const n = Math.max(1, Math.ceil(L / 0.15)); for (let i = 0; i < n; i++) { const t0 = i / n, t1 = (i + 1) / n, xa = x0 + (x1 - x0) * t0, ya = y0 + (y1 - y0) * t0, xb = x0 + (x1 - x0) * t1, yb = y0 + (y1 - y0) * t1;
      const A = at(xa, ya, nx, ny), B = at(xb, yb, nx, ny), C = at(xb, yb, -nx, -ny), D = at(xa, ya, -nx, -ny); a.push(...A.toArray(), ...B.toArray(), ...C.toArray(), ...A.toArray(), ...C.toArray(), ...D.toArray()); } }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(a, 3)); g.computeVertexNormals(); return g; };
/** the stub left on the fuselage: its torn top (fin frame), a ragged irregular line, high and low bites of every size and no
 *  regular teeth (Lake Mead fix 12: many small even steps down a slope read as a staircase or a saw blade) */
const STUB_TOP = (x: number) => 0.78 + 0.26 * Math.sin(x * 1.3 + 0.5) + 0.16 * Math.sin(x * 3.7 + 1.1) + 0.09 * Math.sin(x * 8.9) + 0.05 * Math.sin(x * 15.1 + 0.7);
/** the stub's leading edge: the dorsal fillet running down into the fuselage, then the fin's own leading edge */
const STUB_LE = (y: number) => (y < 0.6 ? 2.6 + ((0.6 - y) / 0.9) * 1.9 : FIN_LE(y));

export type PlanePose = { p: [number, number, number]; yaw: number; pitch?: number; roll?: number; prop?: number; skin?: Skin;
  /** which engines are still on (default all four) */ engines?: [boolean, boolean, boolean, boolean];
  /** today: the fin broken off and lying on the bed, beside the tail */ finDown?: boolean;
  /** the close-up on the crusted engine: its real shells (true); "a": heaps of shells over the wing and nacelle round it */ macro?: boolean | "a" };

export class B29 {
  g = new THREE.Group(); body = new THREE.Group(); fin = new THREE.Group(); stub = new THREE.Group(); private finWhole: THREE.Mesh[] = []; private finTop: THREE.Mesh[] = []; private finRock!: THREE.Mesh; private finHeaps: THREE.Mesh[] = []; private down = false; private macro: THREE.InstancedMesh[] = []; private panes: THREE.Mesh[] = []; private clumps: THREE.InstancedMesh[] = [];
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
      g.setAttribute("uv", new THREE.BufferAttribute(uv, 2)); const n = new THREE.Mesh(g, GLAZE_M()); this.body.add(n); this.glass.push(n); 
      // the wreck's panes showing through the crust: a broken row across the upper front, two higher, the flat bomb-aimer's pane near the tip
      for (const [x0, x1, a0, a1] of [[12.15, 12.95, -1.05, -0.5], [12.15, 12.95, -0.38, 0.12], [12.2, 12.9, 0.3, 0.85], [13.1, 13.85, -0.8, -0.18], [13.1, 13.8, 0.05, 0.7], [14.0, 14.55, -0.45, 0.4]] as const) {
        const pm = new THREE.Mesh(paneGeo(x0, x1, a0, a1), PANE_M()); pm.visible = false; this.body.add(pm); this.panes.push(pm); } }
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
      // the rudder: its hinge line and its trim tab, dark lines on both sides, so the plate reads as a tail fin (Lake Mead fix 10)
      for (const s of [-1, 1]) { const hl = new THREE.Mesh(new THREE.BoxGeometry(0.09, 4.6, 0.02), DARK_M()); hl.position.set(-2.13, 2.55, s * 0.14); /* (Lake Mead fix 11: its top poked out past the leading edge) */ hl.rotation.z = -0.1; F.add(hl);
        const tb = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.08, 0.02), DARK_M()); tb.position.set(-3.2, 1.0, s * 0.14); F.add(tb); this.finWhole.push(hl, tb); }
      for (const s of [-1, 1]) { const d = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 0.68), new THREE.MeshBasicMaterial({ map: serialTex(), transparent: true, alphaTest: 0.3, fog: true })); d.position.set(-2.4, 2.6, s * 0.14); d.rotation.y = s > 0 ? 0 : Math.PI; F.add(d); this.decals.push(d); }
      // the fallen fin (see FIN_LE): the fixed fin and the rudder as airfoil surfaces above the ragged torn foot, the torn foot's
      // edge dark (torn-open metal), rib lines and the hinge, the tab and the serial on its face
      { const I = (p: THREE.Vector3) => p, mark = (m: THREE.Mesh, k: number) => { const pt = this.parts[this.parts.length - 1]; pt.sets.mussel = pt.sets.mussel.map((v) => v * k) as typeof pt.sets.mussel; m.visible = false; this.finTop.push(m); };
        const main = finSurf(FIN_LE, (y) => FIN_H(y) + 0.035, FIN_FOOT, () => FIN_TOPY, 26, 10, (u) => Math.pow(u, 1.6), I), rud = finSurf((y) => FIN_H(y) - 0.035, FIN_TE, FIN_FOOT, () => FIN_TOPY, 12, 10, (u) => u, rudderT);
        mark(add(main.skin, F), 0.85); mark(add(rud.skin, F), 0.85); mark(add(main.cap, F), 0.4); mark(add(rud.cap, F), 0.4);
        const lines: [[number, number][], number, (p: THREE.Vector3) => THREE.Vector3][] = [];
        // the hinge, a wide dark line on the fin's side of the gap
        lines.push([[[FIN_H(2.15) + 0.09, 2.15], [FIN_H(FIN_TOPY - 0.08) + 0.09, FIN_TOPY - 0.08]], 0.12, I]);
        // ribs across the fin and the rudder
        for (const y of [2.55, 4.0, 4.75]) { lines.push([[[FIN_LE(y) - 0.12, y], [FIN_H(y) + 0.16, y]], 0.07, I]); lines.push([[[FIN_H(y) - 0.12, y], [FIN_TE(y) + 0.08, y]], 0.07, rudderT]); }
        // the front spar, along the fin a third of the way back
        lines.push([[[FIN_LE(2.3) - 0.95, 2.3], [FIN_LE(4.6) - 0.45, 4.6]], 0.07, I]);
        // the rudder's trim tab
        { const y0 = 2.25, y1 = 2.65, xa = FIN_H(y0) - 0.55, xb = FIN_TE(y0) + 0.06; lines.push([[[xa, y0], [xb, y0]], 0.08, rudderT], [[[xa, y1], [FIN_TE(y1) + 0.06, y1]], 0.08, rudderT], [[[xa, y0], [xa, y1]], 0.08, rudderT]); }
        for (const s of [-1, 1]) for (const [pts, w, T] of lines) { const m = new THREE.Mesh(finLine(pts, w, s, T), DARK_M()); F.add(m); m.visible = false; this.finTop.push(m); }
        // the serial on its face, bent to the surface
        { const g = new THREE.PlaneGeometry(1.8, 0.56, 20, 4), p = g.attributes.position as THREE.BufferAttribute, cx = -1.4, cy = 3.3;
          for (let i = 0; i < p.count; i++) { const x = p.getX(i) + cx, y = p.getY(i) + cy; p.setXYZ(i, x, y, finHT(x, y) + 0.02); }
          const d = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: serialTex(), transparent: true, alphaTest: 0.3, fog: true })); d.userData.fallen = true; d.visible = false; F.add(d); this.decals.push(d); } }
    }
    // (Lake Mead fix 9: with the fin lying on the bed the rear fuselage ended in a smooth point, so "broken off" did not show) the
    // fin's broken root: a low jagged stub left standing on the fuselage where the fin tore away
    { const S = this.stub; S.position.set(...FIN_BASE); this.body.add(S); S.visible = false;
      // (Lake Mead fix 11: an even row of teeth read as fingers, a battlement or a crown) the dorsal fillet's sloped front and a
      // ragged tear running back and down to the rudder post, uneven nicks of every size, two torn flaps of skin bent outward
      // (the stub's tear sits half a metre under the fallen piece's foot: torn-out metal lost between them, so the stub stays low and
      // never reads as the fin still standing)
      // (Lake Mead fix 12: a row of small even steps down the slope read as a staircase or a saw blade) a ragged torn stump: the
      // dorsal fillet's sloped front, then an irregular tear (two tongues of skin standing up, low bites between, nicks of every
      // size), the torn skin at the tongues peeled and bent outward in curls
      // an airfoil in section like the fin (thick at the front, thin at the rudder post), so from behind it is a tapering torn
      // blade, never a row of blocks; the torn top edge dark (torn-open metal)
      // the torn skins splayed open along the top edge and bent outward by uneven amounts, like metal ripped apart (no blocks)
      { const peel = (p: THREE.Vector3) => { const top = STUB_TOP(p.x), d = Math.max(0, (p.y - (top - 0.4)) / 0.4), k = 0.12 + 0.5 * Math.max(0, Math.sin(p.x * 2.3 + 0.8) * Math.sin(p.x * 5.1 + (p.z > 0 ? 0 : 2.1))); p.z += Math.sign(p.z) * k * d * d; return p; };
        const st = finSurf(STUB_LE, FIN_TE, () => -0.3, STUB_TOP, 48, 6, (u) => Math.pow(u, 1.3), peel); add(st.skin, S); add(st.cap, S); const pt = this.parts[this.parts.length - 1]; pt.sets.mussel = pt.sets.mussel.map((v) => v * 0.4) as typeof pt.sets.mussel; } }
    // the fallen fin's bed: a crusted boulder propping its leading edge, silt heaped along its sunk edge (Lake Mead fix 12: lying
    // on its side, partly sunk in the silt)
    { const rg = new THREE.IcosahedronGeometry(1, 1).toNonIndexed(), pa = rg.attributes.position as THREE.BufferAttribute;
      for (let k = 0; k < pa.count; k++) { const x = pa.getX(k), y = pa.getY(k), z = pa.getZ(k), n = 0.85 + 0.15 * Math.sin(x * 3.1 + 1) * Math.sin(z * 2.7 + 2); pa.setXYZ(k, x * n * 1.3, y * n * 0.8, z * n); }
      rg.computeVertexNormals(); this.finRock = new THREE.Mesh(rg, CRUST_M()); this.finRock.castShadow = this.finRock.receiveShadow = true; this.finRock.visible = false; this.body.add(this.finRock);
      const sm = lam("lmSiltHeap3", () => ({ color: "#5e5848", flatShading: true })); // lumpy, a little darker than the lit bed (smooth, it read as a pale blob)
      for (const [sx, sy, sz] of [[0.75, 0.32, 2.4], [0.6, 0.28, 1.0]]) { const hg = new THREE.SphereGeometry(1, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), hp = hg.attributes.position as THREE.BufferAttribute; for (let k = 0; k < hp.count; k++) { const x = hp.getX(k), y = hp.getY(k), z = hp.getZ(k), n = 1 + 0.16 * Math.sin(x * 7.1 + z * 3.3) * Math.sin(z * 5.3 + 1) + 0.1 * Math.sin(x * 13 - z * 11); hp.setXYZ(k, x * n, y * n, z * n); } hg.computeVertexNormals(); const h = new THREE.Mesh(hg, sm); h.scale.set(sx, sy, sz); h.receiveShadow = true; h.layers.set(NOINK); h.visible = false; this.finHeaps.push(h); /* (Lake Mead fix 14: lit by the shallow light, the silt heap at the fin's broken foot read as a pale cloth sack beside it) kept out of the scene: the foot sunk in the bed alone */ } }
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
      // (Lake Mead fix 12: at phone size the crust texture read as popcorn or cork) for the close-up on the one engine left, its real
      // shells; (Lake Mead fix 13: a frame filled edge to edge with striped shells showed nothing of what they cover) now heaps of
      // shells, each 8 cm (a big quagga, so each reads at phone size), over the cowling, round its lip, on the hub and on each broken blade stub, the crusted skin between
      // them, so the engine's round face and its stubs read under the shells
      if (z === ENG_Z[2]) { const L: { m: THREE.Matrix4; c: number }[] = [], S = 2.5, V = (a: number, b: number, c: number) => new THREE.Vector3(a, b, c);
        const r0 = (x: number) => (x > x0 - 0.5 ? 0.66 + ((x0 - x) / 0.5) * 0.1 : 0.76 - ((x0 - 0.5 - x) / (x0 - 0.5 - leX(z) - 0.2)) * 0.07);
        // the cowling: heaps of every size over its top, outboard flank and lower front (th from the top, + outboard); (Lake Mead fix 14) more
        // than twice as many, so clusters of shells cover most of it and the lumpy crust shows only between them
        for (let k = 0; k < 200; k++) { const q = (j: number) => h3(k * 0.37 + j, 7.1, j * 1.3), x = x0 - 0.06 - q(1) * (x0 - leX(z) - 0.3), th = -0.7 + q(2) * 2.9, r = r0(x);
          heap(L, V(x, y + r * Math.cos(th), r * Math.sin(th)), V(0, Math.cos(th), Math.sin(th)), 0.07 + 0.13 * q(3), S, k + 1); }
        // the lip: heaps round the cowling's round front edge, a few gaps
        for (let k = 0; k < 24; k++) { if (h3(k, 5, 1) < 0.1) continue; const th = (k / 24) * Math.PI * 2 + 0.2 * h3(k, 2, 3);
          heap(L, V(x0 + 0.05, y + 0.7 * Math.cos(th), 0.7 * Math.sin(th)), V(0.5, Math.cos(th), Math.sin(th)), 0.07 + 0.05 * h3(k, 9, 2), S, 100 + k); }
        // the hub (a cone along +x from 0.155 behind the prop's centre) and the four blade stubs, turned as pose() turns the stopped prop
        const P = V(x0 + 0.1, y, 0), A0 = Math.PI / 4 + 0.2 * 2;
        for (let k = 0; k < 5; k++) { const th = k * 1.3, xr = -0.1 + k * 0.08, rr = 0.36 * (1 - (xr + 0.155) / 0.75); heap(L, P.clone().add(V(xr, rr * Math.cos(th), rr * Math.sin(th))), V(0.45, Math.cos(th), Math.sin(th)), 0.08, S, 200 + k); }
        for (let k = 0; k < 4; k++) { const a = (k * Math.PI) / 2 + 0.4 + A0, d = V(0, Math.cos(a), Math.sin(a));
          for (const [u, R] of [[0.38, 0.1], [0.5, 0.09]]) heap(L, P.clone().addScaledVector(d, u).add(V(0.04, 0, 0)), V(1, 0, 0).addScaledVector(d, 0.2), R, S, 300 + k * 7 + u * 10);
          heap(L, P.clone().addScaledVector(d, 0.57), d, 0.07, S, 400 + k); }
        // (Lake Mead fix 14) clusters on the round face itself, between the stubs, so the face reads crusted with shells too
        for (let k = 0; k < 14; k++) { const th = k * 2.39996, rr = 0.25 + 0.3 * h3(k, 4.4, 8.8); heap(L, V(x0 + 0.03, y + rr * Math.cos(th), rr * Math.sin(th)), V(1, 0, 0), 0.06 + 0.05 * h3(k, 1.7, 2.9), S, 600 + k); }
        const im = shellMesh(L, shellGeo(), 1.35); E.add(im); this.macro.push(im); }
    });
    // (Lake Mead fix 13: in the view of the engine on the wing the crust was a fine sandy speckle, no shell to be seen) heaps of
    // shells 10 cm long over the wing, the nacelle and the fuselage round the one engine left, big enough to read in that view
    { const LB: { m: THREE.Matrix4; c: number }[] = [], LE: { m: THREE.Matrix4; c: number }[] = [], E3 = this.engs[2], T: { p: THREE.Vector3[]; n: THREE.Vector3; a: number; e: boolean }[] = [];
      const A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3();
      for (const pt of this.parts) { const par = pt.mesh.parent, e = par === E3; if (par !== this.body && !e) continue; const g = pt.mesh.geometry, pa = g.attributes.position as THREE.BufferAttribute, ix = g.index;
        g.computeBoundingBox(); const ctr = g.boundingBox!.getCenter(new THREE.Vector3()), nt = (ix ? ix.count : pa.count) / 3, oz = e ? ENG_Z[2] : 0;
        for (let t = 0; t < nt; t++) { const i0 = ix ? ix.getX(t * 3) : t * 3, i1 = ix ? ix.getX(t * 3 + 1) : t * 3 + 1, i2 = ix ? ix.getX(t * 3 + 2) : t * 3 + 2;
          A.fromBufferAttribute(pa, i0); B.fromBufferAttribute(pa, i1); C.fromBufferAttribute(pa, i2); const c = A.clone().add(B).add(C).divideScalar(3);
          if (c.x < -5 || c.x > 11.5 || c.z + oz < 0.3 || c.z + oz > 19) continue;
          const n = B.clone().sub(A).cross(C.clone().sub(A)), ar = n.length() / 2; if (ar < 1e-4) continue; n.normalize(); if (n.dot(c.clone().sub(ctr)) < 0) n.negate(); if (n.y < -0.35) continue;
          T.push({ p: [A.clone(), B.clone(), C.clone()], n, a: ar, e }); } }
      const tot = T.reduce((q, t) => q + t.a, 0);
      for (let k = 0; k < 480; k++) { let w = h3(k * 0.61, 3.3, 1.9) * tot, t = T[0]; for (const q of T) { w -= q.a; if (w <= 0) { t = q; break; } }
        let u = h3(k, 2.2, 0.3), v = h3(k, 0.7, 5.1); if (u + v > 1) { u = 1 - u; v = 1 - v; } // a point anywhere on the face (the wing is a few big triangles)
        heap(t.e ? LE : LB, t.p[0].clone().addScaledVector(t.p[1].clone().sub(t.p[0]), u).addScaledVector(t.p[2].clone().sub(t.p[0]), v), t.n, 0.1 + 0.18 * h3(k, 1.1, 4.4), 3.0, 500 + k, 0.8); }
      for (const [L, par] of [[LB, this.body], [LE, E3]] as const) if (L.length) { const im = shellMesh(L, shellGeo(8, 3), 1.4); im.layers.set(NOINK); /* an ink line round every small shell drew each heap as a black blot */ par.add(im); this.clumps.push(im); } }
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
    for (const d of this.decals) { const onFin = d.parent === this.fin && (d.userData.fallen || d.position.z > 0); d.visible = (k !== "mussel" || onFin) && (d.parent !== this.fin || !!d.userData.fallen === this.down); /* (Lake Mead fix 12) the standing fin's serial or the fallen piece's */ (d.material as THREE.MeshBasicMaterial).color.setScalar(k === "silt" ? 0.55 : k === "mussel" ? 0.7 : 1); }
    U_MUS.value = k === "mussel" ? 1 : 0;
    // the props, hubs and engine faces crusted too (Lake Mead review 2: clean black blades with yellow tips on a 70-year wreck)
    // the glazing crusted over like the rest (Lake Mead review 2: its pale panes showed through the crust as a see-through hole)
    for (const m of this.glass) { if (!m.userData.own) m.userData.own = m.material; m.material = k === "mussel" ? CRUST_M() : m.userData.own; } for (const p of this.panes) p.visible = k === "mussel"; // the side windows crusted too (Lake Mead review 4: a clean blue window square)
    for (const E of this.engs) E.traverse((o) => { const m = o as THREE.Mesh; if (!m.isMesh || m.material === this.mat || (m.material as THREE.Material).transparent || this.macro.includes(m as THREE.InstancedMesh) || this.clumps.includes(m as THREE.InstancedMesh)) return; // (the close-up's shells keep their own striped shell)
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
    this.down = !!q.finDown; this.stub.visible = this.down; for (const m of this.finWhole) m.visible = !this.down; for (const m of this.finTop) m.visible = this.down; this.finRock.visible = this.down; for (const m of this.macro) m.visible = q.macro === true && q.skin === "mussel"; U_MAC.value = q.macro === true && q.skin === "mussel" ? 1 : 0; for (const m of this.clumps) m.visible = q.macro === "a" && q.skin === "mussel"; for (const h of this.finHeaps) h.visible = this.down;
    if (q.finDown) { // (Lake Mead fix 12: lying near flat with its chord running away from the cameras behind the tail, it showed
      // as a triangle, then a plank edge-on) fallen on its side behind the tail, its chord across the view from behind, its torn
      // foot sunk in a heap of silt on the near side, the fin leaning far back toward the tail with its top propped on a crusted
      // boulder: its own outline (sloped leading edge, flat top, the rudder behind its hinge), its ribs and serial look back up
      // at the low cameras behind the tail, as the fin was seen standing and sinking
      this.g.updateMatrix(); this.body.updateMatrix(); const M = this.g.matrix.clone().multiply(this.body.matrix), Mi = M.clone().invert();
      const bedAt = (p: THREE.Vector3) => { const w = p.clone().applyMatrix4(M); w.y = bedY(w.x - SET.deep[0], w.z); return w.applyMatrix4(Mi).y; };
      const sp = new THREE.Vector3(Math.sin(FIN_TILT), Math.cos(FIN_TILT), 0), nr = new THREE.Vector3(-Math.cos(FIN_TILT), Math.sin(FIN_TILT), 0);
      this.fin.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 0, 1), sp, nr)).premultiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), FIN_YAW));
      const foot = new THREE.Vector3(FIN_AT[0], 0, FIN_AT[1]); foot.y = bedAt(foot) - FIN_SINK; this.fin.position.copy(foot.sub(sp.applyQuaternion(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), FIN_YAW)).multiplyScalar(1.75))); this.fin.updateMatrix();
      const L = (x: number, y: number, z = 0) => new THREE.Vector3(x, y, z).applyMatrix4(this.fin.matrix);
      const chord = new THREE.Vector3(1, 0, 0).applyQuaternion(this.fin.quaternion), ry = Math.atan2(chord.x, chord.z);
      { const P = L(-1.6, 4.9, -finHT(-1.6, 4.9)), b = bedAt(P), s = Math.max(0.5, (P.y + 0.06 - b) / 0.55); this.finRock.position.set(P.x, b - 0.25 * s, P.z); this.finRock.scale.set(Math.min(1.1, s), s, Math.min(1.1, s)); /* a tall boulder, never a hill */ this.finRock.rotation.set(0, ry + 0.4, 0); }
      { const P = L(-1.4, 1.5), h = this.finHeaps[0]; h.position.set(P.x, bedAt(P) - 0.06, P.z); h.rotation.set(0, ry, 0); }
      { const P = L(1.0, 1.6), h = this.finHeaps[1]; h.position.set(P.x, bedAt(P) - 0.06, P.z); h.rotation.set(0, ry + 0.6, 0); } }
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
