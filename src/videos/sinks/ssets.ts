// The Sinks Canyon sets (place.ts says where). Built to the background rules and the production checklist: rocks warm,
// never blue; water never flat or blocky and always moving (the river toward the cave, the Rise only stirring); skies
// closed; trees clear of the cameras' working spots; the cave mouth a real hole with rock walls going in, not a painted spot.
import * as THREE from "three";
import { Batch, boxGeo, V, lam } from "../bridge/build";
import { planksHD } from "../bridge/paint";
import { mergeFacets, pineGeo, bushGeo, rockGeo } from "../bridge/scenery";
import { M, noInk, shadowAll, sheet } from "../frozen/fsets";
import { NOINK } from "../bridge/ink";
import { wySkyTex } from "../dubois/dpaint";
import { flowTex } from "../peigneur/ppaint";
import { SET, canyonY, riverX, RIVER_HW, RIB, CAVE, FLOOD_Y, RISE, RISE_R, RISE_Y, DECK, OVER, OVER_HW, ROOM, MAP } from "./place";
import { rep, troutTex, limeTex, boardTex, plaqueTex, gritTex, PageKind } from "./spaint";

const M4 = (x: number, y: number, z: number, ry = 0, s = 1) => new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)), V(s, s, s));
type Fol = { g: THREE.BufferGeometry; m: THREE.Matrix4; tint?: number }[];
const B = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, tile = 0) => boxGeo(V(Math.min(x0, x1), Math.min(y0, y1), Math.min(z0, z1)), V(Math.max(x0, x1), Math.max(y0, y1), Math.max(z0, z1)), tile);
const rr = (k: number) => { const s = Math.sin(k * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const sstep = (a: number, b: number, x: number) => { const u = clamp01((x - a) / (b - a)); return u * u * (3 - 2 * u); };
/** distance from the overflow channel's line */
const overD = (x: number, z: number) => { let d = 1e9; for (let k = 0; k < OVER.length - 1; k++) { const [ax, az] = OVER[k], [bx, bz] = OVER[k + 1], vx = bx - ax, vz = bz - az, u = clamp01(((x - ax) * vx + (z - az) * vz) / (vx * vx + vz * vz)); d = Math.min(d, Math.hypot(x - ax - u * vx, z - az - u * vz)); } return d; };
const facets = (G: THREE.Object3D, l: Fol, key: string, col: string, cast = true) => { if (!l.length) return; const a = new THREE.Mesh(mergeFacets(l), lam(key, () => ({ color: col, vertexColors: true, flatShading: true }))); shadowAll(a); if (!cast) a.castShadow = false; G.add(a); };
/** ground detail sampled three ways in world space (triplanar), blended by the surface normal: steep walls, the rib's face and
 *  the floor all get the same scale of speckle, never a texture smeared down a slope into long straight streaks */
const triplanar = (m: THREE.MeshLambertMaterial, tile: number) => { const prev = m.onBeforeCompile, key = m.customProgramCacheKey.bind(m);
  m.onBeforeCompile = (sh, r) => { prev.call(m, sh, r);
    sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vTpP; varying vec3 vTpN;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvTpP = (modelMatrix * vec4(transformed, 1.0)).xyz; vTpN = normalize(mat3(modelMatrix) * objectNormal);");
    sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vTpP; varying vec3 vTpN;")
      .replace("#include <map_fragment>", `#ifdef USE_MAP
  vec3 tpB = pow(abs(normalize(vTpN)), vec3(4.0)); tpB /= (tpB.x + tpB.y + tpB.z);
  vec4 tpT = texture2D(map, vTpP.zy * ${(1 / tile).toFixed(4)}) * tpB.x + texture2D(map, vTpP.xz * ${(1 / tile).toFixed(4)}) * tpB.y + texture2D(map, vTpP.xy * ${(1 / tile).toFixed(4)}) * tpB.z;
  // on the steep walls, seen edge-on down the canyon, the speckle still smeared into fine streaks: there only its average
  tpT = mix(tpT, vec4(vec3(0.84), 1.0), 0.75 * smoothstep(0.8, 0.55, abs(normalize(vTpN).y)));
  diffuseColor *= tpT;
#endif`); };
  m.customProgramCacheKey = () => "skTri_" + key(); return m; };
/** a sky all the way round with a lid in its top colour (checklist: skies are closed) */
const skyPl = (G: THREE.Object3D, kind: "day" | "dusk", top: string, x: number, z: number, r: number, h: number, y0: number) => {
  // mirrored, an even number of times round: a cloud running off the painted canvas's edge was cut into a flat card with a
  // straight edge at the seam; mirrored, every edge meets its own reflection
  const tx = wySkyTex(kind, false).clone(); tx.wrapS = THREE.MirroredRepeatWrapping; tx.repeat.set(4, 1); tx.needsUpdate = true;
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 64, 1, true), new THREE.MeshBasicMaterial({ map: tx, side: THREE.BackSide, fog: false, depthWrite: false }));
  m.position.set(x, y0 + h / 2, z); m.layers.set(NOINK); m.renderOrder = -6;
  const lid = new THREE.Mesh(new THREE.CircleGeometry(r, 64), new THREE.MeshBasicMaterial({ color: new THREE.Color(top), fog: false, depthWrite: false, side: THREE.DoubleSide }));
  lid.rotation.x = Math.PI / 2; lid.position.y = h / 2 - 0.5; lid.renderOrder = -5; lid.layers.set(NOINK); m.add(lid); G.add(m); return m; };

// ---------------- water ----------------
/** running or welling water: waves, glints, fresnel to the sky, flecks that drift with the flow (+z at `uFlow` m/s).
 *  uDye: a band of red dye along the river (z from .x to the front .y, strength .z); uDyeR: a round bloom (x, z, radius,
 *  strength); uMud: spring-flood colour (0..1). */
export const riverMat = (deep: string, shallow: string, sky: string, key: string, flow: number, clear = false) => {
  const U = { uTime: { value: 0 }, uSun: { value: new THREE.Vector3(0.5, 0.6, -0.6) }, uDeep: { value: new THREE.Color(deep) }, uShal: { value: new THREE.Color(shallow) }, uSky: { value: new THREE.Color(sky) }, uAmp: { value: 1 },
    uFlow: { value: flow }, uDye: { value: new THREE.Vector4(0, 0, 0, 0) }, uDyeR: { value: new THREE.Vector4(0, 0, 1, 0) }, uMud: { value: 0 }, uBoil: { value: new THREE.Vector4(0, 0, 0, 0) },
    // uCave: the cave mouth (x, the face's z, half width, strength): water going in darkens with the tunnel round it, so a
    // bright flood or dye surface never climbs up into the black (Sinks review 5); uSpec: the sun glint's strength
    uCave: { value: new THREE.Vector4(0, 0, 1, 0) }, uSpec: { value: 1 },
    // uCaveH: the opening's arch (its springing height, its height, the face's z, on): the water mirrors the dark opening
    uCaveH: { value: new THREE.Vector4(0, 1, 0, 0) },
    // uDyeP: where the dye is poured into the river (x, z, on): the dye spreads downstream from there as a plume;
    // uFleck: how many moving flecks (0 on the calm Rise: long white streaks on still water read as rain or scratches)
    uDyeP: { value: new THREE.Vector4(0, 0, 0, 0) }, uFleck: { value: 1 } };
  const m = new THREE.MeshLambertMaterial({ color: 0xffffff, transparent: clear, opacity: clear ? 0.5 : 1, depthWrite: !clear });
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nuniform float uTime, uAmp, uFlow; uniform vec4 uCave;\nvarying vec3 vWP; varying vec3 vWN;\nfloat wv(vec2 p){ float s = p.y - uTime * uFlow; return 0.06*sin(p.x*1.1+s*0.9+uTime*0.8)+0.05*sin(s*1.7-p.x*0.5)+0.03*sin((p.x+s)*3.1+uTime*1.9)+0.02*sin(p.x*5.3-s*4.1); }")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvec4 wp0 = modelMatrix * vec4(position, 1.0);\n// the waves die away into calm water at the cave mouth: no crest stands against the dark\n// (Sinks review 9: from a low camera far off the water's mirror of the opening runs tens of metres out and the crests there cut it into bands: the calm reaches further out the lower and further off the camera is; a high camera sees over the crests and keeps its waves)\nfloat calmL = 16.0 + 0.8 * max(0.0, uCave.y - cameraPosition.z) * (1.0 - smoothstep(3.0, 8.0, cameraPosition.y - wp0.y));\nfloat calm = 1.0 - uCave.w * smoothstep(-calmL, -1.5, wp0.z - uCave.y) * (1.0 - smoothstep(1.1, 1.9, abs(wp0.x - uCave.x) / uCave.z));\nfloat uA = uAmp * calm;\nfloat hh = wv(wp0.xz) * uA;\ntransformed.y += hh;\nfloat ex = (wv(wp0.xz + vec2(0.15, 0.0)) - wv(wp0.xz - vec2(0.15, 0.0))) * uA / 0.3, ez = (wv(wp0.xz + vec2(0.0, 0.15)) - wv(wp0.xz - vec2(0.0, 0.15))) * uA / 0.3;\nvWN = normalize(vec3(-ex, 1.0, -ez));\nvWP = (modelMatrix * vec4(transformed, 1.0)).xyz;");
    sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nuniform float uTime, uFlow, uMud, uSpec, uFleck; uniform vec3 uSun, uDeep, uShal, uSky; uniform vec4 uDye, uDyeR, uBoil, uCave, uCaveH, uDyeP; varying vec3 vWP; varying vec3 vWN;\nfloat hs(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }\nfloat vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hs(i), hs(i + vec2(1.0, 0.0)), f.x), mix(hs(i + vec2(0.0, 1.0)), hs(i + vec2(1.0, 1.0)), f.x), f.y); }\nfloat vfbm(vec2 p){ return 0.55 * vn(p) + 0.3 * vn(p * 2.03 + 7.7) + 0.15 * vn(p * 4.01 + 3.1); }")
      .replace("#include <map_fragment>", `
  vec3 Vd = normalize(cameraPosition - vWP); vec3 N = normalize(vWN);
  float fr = pow(1.0 - max(dot(N, Vd), 0.0), 3.0);
  vec3 wc = mix(uShal, uDeep, clamp(0.4 + 0.5 * N.x + 0.25 * sin(vWP.x * 0.37 + vWP.z * 0.11), 0.0, 1.0));
  // a spring flood: the same green-grey river, clouded olive-brown with silt (never sand-coloured)
  wc = mix(wc, vec3(0.33, 0.31, 0.22), uMud * 0.55);
  // ---- red dye: tinted water, never paint (Sinks review 8: one flat red with a straight edge read as a red sheet laid on
  // the river). The dye's amount is a cloud of soft value noise; the red keeps the water's own ripples, light and glints.
  // In the river it is a plume: from the pour point by the bank it spreads downstream across the river, its edges frayed
  float dzA = 0.0;
  { vec2 fq2 = vec2(vWP.x * 0.55, (vWP.z - uTime * uFlow) * 0.22);
    float n1 = vfbm(fq2 + 3.7), n2 = vfbm(fq2 * 1.7 + 11.2);
    float tail = smoothstep(uDye.x - 1.5, uDye.x + 3.0, vWP.z + 3.0 * (n1 - 0.5));
    float head = 1.0 - smoothstep(uDye.y - 5.0, uDye.y, vWP.z + 3.0 * (n2 - 0.5));
    float pl = 1.0;
    // (Sinks review 9: it widened 0.6 m per metre and swung out toward the mouth's middle within metres, and it started on a
    // straight line across the river at the pour point: a blunt block as wide there as anywhere. Now it is a thin thread where
    // the stream lands, rounded at its upstream end, widening slowly as it is carried down, and only far down drawn to the
    // mouth's middle)
    if (uDyeP.z > 0.5) { float dzr = vWP.z - uDyeP.y, dzp = max(0.0, dzr), w = 0.25 + 0.16 * dzp + 0.008 * dzp * dzp, c = mix(uDyeP.x, uCave.x, smoothstep(3.0, 16.0, dzp));
      float dd = length(vec2((vWP.x - c) / w, min(dzr, 0.0) / 0.35));
      pl = 1.0 - smoothstep(0.5, 1.15, dd + 0.5 * (n2 - 0.5) * smoothstep(0.0, 2.0, dzp)); }
    dzA = tail * head * pl; }
  // the bloom in the Rise: a soft cloud of dye welling up (Sinks review 8: lobes from sines round its middle made a star
  // with sharp notches). Its shape is value noise measured in units of its own radius, its edge feathered over half of it
  vec2 dq = vWP.xz - uDyeR.xy; vec2 dn = dq / max(uDyeR.z, 0.5);
  float bil = vfbm(dn * 1.4 + vec2(0.02, 0.015) * uTime + 5.3), bil2 = vfbm(vWP.xz * 0.35 + 17.1);
  float dr = 1.0 - smoothstep(0.2, 1.15, length(dn) + 0.55 * (bil - 0.5) + 0.15 * (bil2 - 0.5));
  float dye = clamp(dzA * uDye.z + dr * uDyeR.w, 0.0, 1.0);
  // how much dye: denser and thinner streaks along the current in the river, billows in the Rise
  float dens = mix(vfbm(vec2(vWP.x * 0.9, (vWP.z - uTime * uFlow) * 0.3) + 7.1), bil, step(0.5, uDyeR.w));
  float dS = smoothstep(0.0, 0.75, dye);
  // the water's own light and shade, carried into the red: its brightness against the mean water colour
  float wl = clamp(dot(wc, vec3(0.3, 0.55, 0.15)) / max(0.05, dot(mix(uShal, uDeep, 0.5), vec3(0.3, 0.55, 0.15))), 0.6, 1.3);
  // (and fine ripples of light running over it, so even a pool full of dye is never one flat field)
  float drip = sin(vWP.x * 1.7 + vWP.z * 0.9 + uTime * 0.6) * sin(vWP.z * 1.3 - vWP.x * 0.6 - uTime * 0.45) + 0.5 * sin(vWP.x * 3.3 - vWP.z * 2.1 + uTime * 0.9);
  vec3 RED = mix(vec3(0.5, 0.02, 0.04), vec3(0.88, 0.05, 0.05), clamp(0.55 + 2.0 * (dens - 0.5), 0.0, 1.0)) * (0.55 + 0.45 * wl) * (0.92 + 0.09 * drip);
  // (Sinks review 9: in shots 13 and 15 the red was still one flat field. The wave's own light on it, lit and shaded faces of
  // every ripple, a fine moving ripple of light and dark, and thin irregular glints of light on the ripples' backs, as on
  // the water round it; never a wash of sky over it, which went pink)
  float wlitG = 0.5;
  { vec3 sN = normalize(uSun); float wlit = clamp(1.0 + 3.2 * (dot(N, sN) - sN.y), 0.5, 1.55);
    float rp = vfbm(vec2(vWP.x * 1.3, (vWP.z - uTime * uFlow * 0.8) * 0.9) + vec2(0.13, 0.07) * uTime + 21.0);
    // (and small ripples, a few tenths of a metre across, carried with the flow: lit on one side and shaded on the other,
    // the way the water's own surface breaks up the light)
    vec2 rq = vec2(vWP.x * 2.1, (vWP.z - uTime * uFlow) * 1.5) + vec2(0.0, 0.2 * uTime);
    float r0 = vfbm(rq + 31.0), emb = clamp(9.0 * ((vfbm(rq + vec2(0.07, 0.0) + 31.0) - r0) * 0.7 - (vfbm(rq + vec2(0.0, 0.07) + 31.0) - r0)), -1.0, 1.0);
    wlit *= 1.0 + 0.32 * emb;
    RED *= wlit * (0.8 + 0.9 * (rp - 0.5)); wlitG = (wlit - 0.5) / 1.05; }
  wc = mix(wc, RED, dS * (0.6 + 0.38 * dens));
  { float rg = 1.0 - abs(2.0 * vn(vec2(vWP.x * 1.5 + 0.15 * uTime, (vWP.z - uTime * uFlow * 0.8) * 1.05) + 4.4) - 1.0);
    float glD = smoothstep(0.93, 0.99, rg) * smoothstep(0.4, 0.75, vn(vWP.xz * 0.45 + 9.0)) * smoothstep(0.3, 0.6, wlitG);
    wc = mix(wc, vec3(1.0, 0.72, 0.66), 0.35 * glD * dS); }
  // (a little sky sheen stays on the dye: a dab of it on the crests, never enough to turn the red pink)
  wc = mix(wc, uSky, (0.22 + 0.55 * fr) * (1.0 - 0.85 * dS) * (1.0 - 0.6 * uMud));
  // ---- into the cave (Sinks review 8, the fourth round). Why the water met the black on a line: the river's surface is
  // displaced by waves, and from a low camera each crest hides the water just behind it, so the dark laid along z inside
  // the mouth was cut into bands whose edges were the crests' silhouettes, the last of them a lit crest against the black.
  // Now the waves die away into calm water at the mouth (vertex shader), and the dark comes from two smooth terms with no
  // threshold: the water mirroring the dark opening in front of it (view dependent: from a low camera it covers metres of
  // water and fades in over a wide band on screen; from high up it vanishes), and depth into the tunnel past the face's foot,
  // reaching the recess's own black a few metres in, the same black the rock reaches
  float cxn = (vWP.x - uCave.x) / uCave.z;
  float dIn = vWP.z - (uCave.y - 1.3) + 1.6 * cxn * cxn + 0.5 * sin(vWP.x * 1.3 + 0.6) + 0.3 * sin(vWP.x * 2.9 - 1.2);
  float cv = uCave.w * smoothstep(-1.0, 3.2, dIn) * (1.0 - smoothstep(1.1, 1.45, abs(cxn)));
  float refl = 0.0;
  if (uCaveH.w > 0.0) {
    // (fine ripples bend the mirrored opening's edges, so the reflection breaks up softly)
    vec2 rn = 0.06 * vec2(sin(vWP.x * 2.7 + vWP.z * 0.8 - uTime * 1.3) + 0.6 * sin(vWP.z * 3.9 - uTime * uFlow * 2.0), sin(vWP.z * 2.3 - vWP.x * 1.1 - uTime * uFlow * 1.7) + 0.6 * sin(vWP.x * 4.3 + 1.0));
    // Sinks review 9: from a low camera far off (shots 1, 2, 4, 5: 30-80 m out) the lit water still met the black on a line.
    // Why: a fixed fade 3-22 m out from the face cut the mirrored opening off, and from that far all of those metres squeeze
    // into a few pixels under the black; the mirror was also capped at 0.8, and the shading is linear while the screen is
    // not, so the darkest mirrored water still showed at about half the water's brightness on screen. Seen from far off, the
    // mirror now runs out as far as the reflected ray meets the opening (a band on screen as tall as the arch itself), black
    // at the waterline and lightening with the height it shows (in screen terms: the 2.2 power), as wide as the black is.
    // From close in (shots 6, 7, 14, 23, 27, which passed) the eighth round's weaker, broader mirror stays: there the full
    // mirror filled the frame past the near-black limit. far: how far off the camera is, along the river
    float far = smoothstep(23.0, 32.0, uCaveH.z - cameraPosition.z);
    // (the ripples that bend the mirror are scaled, far off, by how steeply the water is seen: at a grazing slope of 0.02,
    // ripples tipping the mirror by 0.1 threw the reflected rays all over the face, breaking it into dark blots down the river)
    float pk = mix(1.0, clamp(Vd.y * 0.8, 0.01, 1.0), far);
    vec3 Rr = reflect(-Vd, normalize(vec3((N.x * 0.2 + rn.x) * pk, 1.0, (N.z * 0.2 + rn.y) * pk)));
    // (past the face's plane the water is under the arch: there the point itself stands for where the ray meets the opening,
    // so the term runs on without a step; a cut-off at the plane drew a dead straight line across the river)
    if (Rr.z > 0.01) { float tR = max(0.0, (uCaveH.z - vWP.z) / Rr.z);
      vec3 Ph = vWP + Rr * tR; float hx = (Ph.x - uCave.x) / uCave.z, hy = max(0.0, Ph.y - uCaveH.x) / uCaveH.y;
      float fresK = 0.55 + 0.45 * smoothstep(0.0, 0.5, fr + 0.15);
      float rNear = 0.8 * (1.0 - smoothstep(0.55, 1.15, length(vec2(hx, hy)))) * (1.0 - smoothstep(3.0, 22.0, uCaveH.z - vWP.z)) * fresK;
      // (far off, where on the face the mirror looks is worked out from the pixel's own view ray, mirrored in the water's
      // level plane, not from the displaced point it lands on: from a low camera each crest hides metres of water behind it,
      // and a mirror read off the hit points jumped at every crest's silhouette; the view ray runs on smoothly across it.
      // Nothing read off the hit point bends it either: ripples measured there broke it into streaks the same way)
      float wl = 0.27 * uMud; vec3 dv = -Vd; float tF = max(0.0, uCaveH.z - cameraPosition.z) / max(dv.z, 0.001);
      vec3 Pm = vec3(cameraPosition.x, 2.0 * wl - cameraPosition.y, cameraPosition.z) + tF * vec3(dv.x, -dv.y, dv.z);
      float hxF = (Pm.x - uCave.x) / uCave.z, hyF = max(0.0, Pm.y - uCaveH.x) / uCaveH.y;
      // (Lb: the mirrored water's brightness on screen as a share of the lit water's: 0 at the waterline, rising evenly with
      // the height the mirror shows and with the opening's edge, so no part of it ends on a step)
      float core = 1.0 - smoothstep(0.6, 1.25, length(vec2(hxF, hyF))), q = clamp(max(0.0, Pm.y - wl) / uCaveH.y, 0.0, 1.0);
      float Lb = 1.0 - core * (1.0 - q) * (1.0 - smoothstep(0.7, 0.98, (uCaveH.z - vWP.z) / max(1.0, uCaveH.z - cameraPosition.z)));
      float rFar = (1.0 - pow(Lb, 2.2)) * mix(1.0, fresK, Lb);
      refl = mix(rNear, rFar, far); }
    else refl = mix(0.8, 1.0, far) * smoothstep(uCaveH.z - 1.0, uCaveH.z + 1.0, vWP.z) * (1.0 - smoothstep(1.1, 1.45, abs(cxn)));
    refl *= 1.0 - 0.75 * uMud; }
  float shade = 1.0 - (1.0 - cv) * (1.0 - refl);
  // flecks: few, thin and drawn out along the current, each its own length and place in its cell, fading off with distance
  // (Sinks review 6: evenly spaced round white dots read as a polka-dot print on a flat sheet); none in the dark
  vec2 fq = vec2(vWP.x * 2.2, (vWP.z - uTime * uFlow) * 0.32); vec2 cg = floor(fq); vec2 lc = fract(fq) - 0.5;
  float fx = lc.x - 0.6 * (hs(cg + 3.1) - 0.5), fln = 0.05 + 0.09 * hs(cg + 7.7), fy = lc.y - 0.3 * (hs(cg + 5.3) - 0.5);
  // (Sinks review 9: up to 2.5 m long, seen from 3 m up beside the river in shot 13 they ran 400-800 px down the frame as
  // long white slashes, rain or scratches. Now each is 0.3-0.9 m, and none within a few metres of the camera)
  float fl = step(0.9, hs(cg)) * smoothstep(5.0, 11.0, length(cameraPosition - vWP)) * (1.0 - smoothstep(0.03, 0.08, abs(fx))) * (1.0 - smoothstep(fln * 0.6, fln, abs(fy))) * (1.0 - smoothstep(14.0, 45.0, length(cameraPosition - vWP)));
  wc = mix(wc, vec3(0.92, 0.95, 0.96), uFleck * fl * 0.45 * (1.0 - smoothstep(0.0, 0.3, dye)) * (1.0 - uMud) * (1.0 - shade));
  // a flood's surface is never one flat plane: broad light and dark swirls, all carried down with the flow, and foam in
  // short streaks along the current, each its own length, width and place (Sinks review 7: foam lines from a sine across the
  // river were evenly spaced, parallel stripes, broken into dashes in rows like lane markings), none in the dark
  { float zs = vWP.z - uTime * uFlow, sw = sin(zs * 0.45 + 1.6 * sin(vWP.x * 0.55 + zs * 0.12)) * sin(vWP.x * 0.8 + 0.9 * sin(zs * 0.3));
    float fo = 0.0;
    for (int L = 0; L < 2; L++) { float fL = float(L); vec2 sc = fL < 0.5 ? vec2(0.85, 0.17) : vec2(0.6, 0.11);
      vec2 q = vec2((vWP.x + 0.7 * sin(zs * 0.09 + fL * 2.1)) * sc.x, zs * sc.y + fL * 0.37); vec2 c2 = floor(q), l2 = fract(q) - 0.5;
      float on = step(0.76 + 0.08 * fL, hs(c2 + 11.3 + fL * 5.0)), ox2 = l2.x - 0.55 * (hs(c2 + 2.7 + fL) - 0.5) + 0.06 * sin(l2.y * 5.0 + c2.x * 1.7);
      float oy2 = l2.y - 0.4 * (hs(c2 + 4.9 + fL) - 0.5), len2 = 0.04 + 0.1 * hs(c2 + 8.1 + fL), w2 = 0.025 + 0.05 * hs(c2 + 6.6 + fL);
      fo = max(fo, on * (1.0 - smoothstep(w2 * 0.4, w2, abs(ox2))) * (1.0 - smoothstep(len2 * 0.4, len2, abs(oy2))) * (0.55 + 0.45 * hs(c2 + 9.9 + fL))); }
    // (shorter, and none right under the camera: long white streaks near the lens read as rain, Sinks review 9)
    fo *= smoothstep(6.0, 14.0, length(cameraPosition - vWP));
    wc *= 1.0 + uMud * 0.14 * sw; wc = mix(wc, vec3(0.84, 0.86, 0.8), uMud * 0.45 * fo * (1.0 - shade)); }
  // the Rise welling up from below: a smooth lighter dome over the spring, rings running out from it (not over the dye)
  float br = length(vWP.xz - uBoil.xy), bm = uBoil.z * (1.0 - smoothstep(0.0, 0.3, dye)) * (1.0 - 0.85 * uDyeR.w);
  float ring = smoothstep(0.55, 1.0, sin(br * 2.6 - uTime * 2.4)) * (1.0 - smoothstep(1.0, 9.5, br)) * smoothstep(0.6, 1.6, br);
  float dome = 1.0 - smoothstep(0.0, 2.2, br + 0.35 * sin(uTime * 1.7 + vWP.x * 1.3));
  wc = mix(wc, uSky * 1.05, bm * (0.5 * ring + 0.16 * dome));
  vec3 Hh = normalize(normalize(uSun) + Vd); float sp = pow(max(dot(N, Hh), 0.0), 120.0) * uSpec;
  float rip = 0.5 + 0.5 * sin((vWP.z - uTime * uFlow) * 2.3 + 1.5 * sin(vWP.x * 1.1));
  wc = mix(wc, vec3(0.0009, 0.0003, 0.0018), shade); // (the recess rock's own black, no blue cast at the meeting)
  // (Sinks review 9: this line sat inside the comment above, so sun glints still lit the black water under the arch)
  sp *= (1.0 - shade);
  diffuseColor.rgb = wc + vec3(1.0, 0.92, 0.78) * sp * 2.0;
  // the bloom hides the Rise's bed: the dyed water is nearly opaque
  // the bloom hides most of the Rise's bed but stays see-through at its feathered edge and thin billows: the trout show
  // through it as dim shapes (Sinks review 8: fish sliding under an opaque splat read as paint on the water)
  diffuseColor.a = mix(diffuseColor.a, 0.72 + 0.22 * dens, smoothstep(0.0, 0.8, dye));`)
      .replace("#include <lights_fragment_end>", "#include <lights_fragment_end>\n  reflectedLight.directDiffuse = diffuseColor.rgb * 0.62; reflectedLight.indirectDiffuse = diffuseColor.rgb * 0.38;");
  };
  m.customProgramCacheKey = () => "skWater_" + key;
  return { mat: m, U };
};

/** a ribbon of running water along a path, width w; its texture scrolls (offset.y) */
const ribbon = (pts: THREE.Vector3[], w: number, tex: THREE.Texture, n = 80, floor?: (x: number, z: number) => number) => {
  const cv = new THREE.CatmullRomCurve3(pts), pos: number[] = [], uv: number[] = [], idx: number[] = []; let len = 0, prev = cv.getPoint(0);
  const yAt = (x: number, z: number, y: number) => (floor ? Math.max(y, floor(x, z) + 0.12) : y + 0.05);
  for (let i = 0; i <= n; i++) { const u = i / n, p = cv.getPoint(u), tg = cv.getTangent(u); len += p.distanceTo(prev); prev = p;
    const side = V(-tg.z, 0, tg.x).normalize().multiplyScalar(w / 2);
    pos.push(p.x - side.x, yAt(p.x - side.x, p.z - side.z, p.y), p.z - side.z, p.x + side.x, yAt(p.x + side.x, p.z + side.z, p.y), p.z + side.z); uv.push(0, len / w, 1, len / w);
    if (i < n) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0.95, side: THREE.DoubleSide, fog: true, depthWrite: false });
  const m = new THREE.Mesh(g, mat); m.renderOrder = 2; return m;
};

// ---------------- the ground's colour ----------------
const hex = (s: string) => new THREE.Color(s);
const GRASS = [hex("#7e9a52"), hex("#93a85e"), hex("#6f8c48")], SOIL = hex("#a8957a"), SCREE = hex("#b9ab92"), LIME = [hex("#d6cab0"), hex("#c4b598"), hex("#b3a284")], SEAM = hex("#7c6a56"), RED = hex("#b86a4e"), COBBLE = hex("#b0a48e"), BED = hex("#7a7a5e"), GRAVEL = hex("#a39886");
/** ground colour at (x, z): grass on the flats, soil and scree on slopes, limestone in beds on the cliffs, red rock up high */
const groundCol = (x: number, z: number, out: THREE.Color) => {
  const y = canyonY(x, z), e = 0.6, gx = (canyonY(x + e, z) - canyonY(x - e, z)) / (2 * e), gz = (canyonY(x, z + e) - canyonY(x, z - e)) / (2 * e), s = Math.hypot(gx, gz);
  // smooth round mottling only (products of sines over the ground's own two directions): per-cell random shades drew a
  // checker on the floor, and terms that did not change along the canyon (x and y only) ran into long straight streaks
  // down the length of every wall. a runs along both the walls (z) and the rib (x); b climbs every slope.
  const a = z + 0.7 * x, b = y + 0.35 * Math.abs(x);
  const hf = 1 - sstep(0.3, 0.8, s), n = clamp01(0.5 + 0.3 * Math.sin(a * 0.31 + 1.1) * Math.sin((b * 0.37 + x * 0.21) * (0.3 + 0.7 * hf) + 0.3) + 0.2 * hf * Math.sin(a * 0.83 + 2.3) * Math.sin(b * 0.71 - x * 0.53 + 1.7));
  // the river bed and the Rise's hollow (seen through the water): wet gravel
  // (blended in over a few metres, never switched at a threshold: on the sheet's cells a hard edge drew a stair-stepped ring
  // through the clear water of the Rise, Sinks review 5)
  const rd = Math.hypot(x - RISE[0], z - RISE[2]);
  if (z < RIB.z + 3 && Math.abs(x - riverX(z)) < RIVER_HW + 0.4) return out.copy(BED).multiplyScalar(0.85 + 0.25 * n);
  const kBed = 1 - sstep(RISE_R - 1.5, RISE_R + 1.5, rd);
  if (kBed >= 1) return out.copy(BED).multiplyScalar(0.85 + 0.25 * n);
  // grass on the flats, soil and scree on the slopes, limestone on the walls: blended, never switched at a threshold
  out.copy(GRASS[0]).lerp(GRASS[1], n).lerp(GRASS[2], 0.5 * clamp01(0.5 + 0.5 * Math.sin(a * 0.19 - 0.7) * Math.sin(x * 0.23 + 1.9)));
  if (z < RIB.z + 3 && Math.abs(x - riverX(z)) < RIVER_HW + 2.5) out.lerp(COBBLE, 0.7);
  // the overflow channel's bed: dry gravel and stones the rest of the year, never a strip of lawn (Sinks review 7), blended in
  // over a metre or two at its banks
  if (z > 8) { const kc = 1 - sstep(OVER_HW - 0.2, OVER_HW + 1.6, overD(x, z)); if (kc > 0) out.lerp(GRAVEL.clone().multiplyScalar(0.84 + 0.24 * n), kc); }
  const kSoil = sstep(0.26, 0.42, s), kLime = sstep(0.75, 1.05, s);
  if (kSoil > 0) { const soil = SOIL.clone().lerp(SCREE, n).lerp(GRASS[1], 0.2 * (1 - kLime)); out.lerp(soil, kSoil); }
  if (kLime > 0) {
    // (only slow changes up the slope: a wall's sheet rows are nearly 2 m apart up it, and colour that changes fast from row to
    // row is interpolated across the long thin triangles as fine diagonal streaks)
    // and only broad changes along the canyon: a wall is seen edge-on down its length, where anything smaller than tens of
    // metres along it is squeezed into stripes running down the slope
    const n2 = clamp01(0.5 + 0.3 * Math.sin(a * 0.07 + 1.3) * Math.sin(b * 0.1 + 0.4) + 0.15 * Math.sin(a * 0.13 + 2) * Math.sin(b * 0.17 + 1.1));
    const lime = LIME[0].clone().lerp(LIME[2], n2).multiplyScalar(0.95 + 0.04 * Math.sin(a * 0.05 + 0.6) * Math.sin(b * 0.04 + 1.2) + 0.03 * Math.sin(a * 0.15 + 0.5) * Math.sin(b * 0.19 + 2.3));
    // red beds above the limestone, their lower edge wandering (a soft blend over a few metres: a hard threshold on the
    // sheet's vertices drew a sawtooth of teeth along the rim)
    lime.lerp(RED, 0.8 * sstep(41, 51, y - 6 * Math.sin(z * 0.02) - 2.5 * Math.sin(a * 0.05 + 0.8)));
    out.lerp(lime, kLime);
  }
  if (kBed > 0) out.lerp(BED.clone().multiplyScalar(0.85 + 0.25 * n), kBed);
  return out;
};
/** walls run along z and climb in x: lay the detail texture along the slope (x plus the rise), so steep walls don't smear it */
const unstretch = (g: THREE.BufferGeometry, tile: number) => { const p = g.attributes.position as THREE.BufferAttribute, uv = g.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), mid = z < RIB.z ? riverX(z) : 2; uv.setXY(i, (x + Math.sign(x - mid) * Math.max(0, y)) / tile, z / tile); } return g; };
const colourSheet = (g: THREE.BufferGeometry) => { const p = g.attributes.position as THREE.BufferAttribute, c = new Float32Array(p.count * 3), t = new THREE.Color();
  for (let i = 0; i < p.count; i++) { groundCol(p.getX(i), p.getZ(i), t); c[i * 3] = t.r; c[i * 3 + 1] = t.g; c[i * 3 + 2] = t.b; }
  g.setAttribute("color", new THREE.BufferAttribute(c, 3)); return g; };
const wob = (x: number, z: number) => 0.05 * Math.sin(x * 1.7 + z * 0.9) + 0.04 * Math.sin(x * 3.1 - z * 2.3);
/** the same ripple only on flat ground: on a steep wall it shades into long straight parallel streaks down the slope */
const wobFlat = (x: number, z: number) => { const e = 0.6, gx = canyonY(x + e, z) - canyonY(x - e, z), gz = canyonY(x, z + e) - canyonY(x, z - e); return wob(x, z) * (1 - sstep(0.25, 0.6, Math.hypot(gx, gz) / (2 * e))); };

// =====================================================================================================================
export type CanyonSet = { group: THREE.Group; skies: Record<"day" | "dusk", THREE.Mesh>; turf: (x: number, z: number) => number | null;
  river: THREE.Mesh; water: ReturnType<typeof riverMat>; rise: ReturnType<typeof riverMat>; flowT: THREE.Texture[]; over: THREE.Mesh; outlet: THREE.Mesh; spill: THREE.Mesh;
  trout: THREE.Mesh[]; jug: THREE.Group; pour: THREE.Mesh };
export function buildCanyon(): CanyonSet {
  const G = new THREE.Group(), b = new Batch(), ox = SET.canyon[0];
  // ---- the ground: a fine sheet over the canyon floor and the lower walls, a coarse one out to the rims ----
  const gT = rep(gritTex(), 1, 1), gm = triplanar(lam("skGround", () => ({ map: gT, vertexColors: true })), 5);
  const Y = (x: number, z: number) => canyonY(x, z) + wobFlat(x, z);
  { const m = new THREE.Mesh(colourSheet(unstretch(sheet(-75, 75, -170, 500, 300, 800, Y, 5), 5)), gm); m.receiveShadow = true; G.add(m); }
  { const m = new THREE.Mesh(colourSheet(unstretch(sheet(-520, 520, -700, 1100, 220, 380, (x, z) => canyonY(x, z) - ((Math.abs(x) < 60 && z > -150 && z < 482) ? 40 : (Math.abs(x) < 74.5 && z > -169.5 && z < 499.5) ? 1.5 : 0), 5), 5)), gm); m.receiveShadow = true; G.add(m); }
  // ---- the cliff over the cave mouth: a bulging, leaning limestone face (no ruled beds, no flat facets) with a ragged
  // natural opening at the waterline; inside, rough walls that darken to black as they go back ----
  { const xl = -64, xr = RIB.gap, y0 = canyonY(CAVE.x, CAVE.z - 2) - 1.5, z0 = CAVE.z - 0.6, nX = 420, nY = 150;
    // past x = -34 the face turns back and runs into the canyon wall and the ridge (no flat square end standing on the grass)
    const RECEDE = (x: number) => 18 * sstep(-32, -62, x);
    // its top meets the ridge just behind it (no sawtooth edge against the sky): the last metres curl back into the hill
    const top = (x: number) => Math.max(y0 + 1.5, Math.min(RIB.h + 2, canyonY(x, RIB.z + 4.2, true) - 0.25)), CURL = 4.2;
    // the opening: an irregular rounded hole, its floor the water
    const cw = CAVE.w / 2 + 0.3, chh = CAVE.h + 0.4;
    // (gentle lobes only: carved into a deep recess, the sharper ones stood as square steps along the black's top, a battlement)
    const hw = (th: number) => 1 + 0.05 * Math.sin(th * 3 + 1.3) + 0.025 * Math.sin(th * 5 + 0.4);
    const holeR = (x: number, y: number) => { const dx = (x - CAVE.x) / cw, dy = Math.max(0, y - y0 - 1.0) / chh, th = Math.atan2(dy, dx); return Math.hypot(dx, dy) / hw(th); };
    // the face only ever bulges out toward the river (it never leans back into the rib's slope behind it)
    const fz = (x: number, y: number) => z0 - 0.7 * (Math.abs(bulge(x, y)) + 0.25) * Math.min(1, (y - y0 + 1) / 3) * sstep(xl, xl + 6, x) * sstep(xr, xr - 4, x) + CURL * sstep(top(x) - 3.5, top(x), y) + RECEDE(x);
    const bulge = (x: number, y: number) => (0.9 * Math.sin(x * 0.31 + y * 0.17) + 0.6 * Math.sin(x * 0.83 - y * 0.41 + 1.7) + 0.5 * Math.sin(x * 0.57 + 0.4) * Math.sin(y * 0.49 + 1.1) + 0.18 * Math.sin(x * 1.3 + 0.7) * Math.sin(y * 1.15 + 2.1)) * sstep(xl, xl + 6, x) * sstep(xr, xr - 4, x);
    const pos: number[] = [], uvs: number[] = [], col: number[] = [], idx: number[] = [], tc = new THREE.Color();
    /** the rock's colour at (x, y) on the face; the tunnel's lining starts in the same colour, so the lip is one piece of rock */
    const faceCol = (x: number, y: number, out: THREE.Color) => { const n = 0.5 + 0.22 * Math.sin(x * 0.21 + 1) + 0.16 * Math.sin(y * 0.33 + x * 0.04) + 0.08 * Math.sin(x * 0.7 - y * 0.5 + 2) + 0.06 * Math.sin(x * 1.3 + y * 1.1);
      out.setRGB(0.84, 0.79, 0.69).lerp(new THREE.Color(0.72, 0.64, 0.52), 0.5 * n); if (y < y0 + 2.2) out.lerp(new THREE.Color(0.42, 0.38, 0.32), 0.5 * clamp01(1 - (y - y0) / 2.2)); return out; };
    // the opening is carved out of the face itself (Sinks review 7: a separate tunnel lining behind a hole in the face still
    // read as a grey shell with flaps and curled edges at the lip, a different colour from the face, after two rounds of
    // fixes). The face's own grid is pressed back into a deep recess inside the opening's outline: one continuous surface,
    // the same rock and colour at the lip, turning in over a rounded edge, its walls closing in and shading to black a few
    // metres back. No second mesh, so no shell edge can show anywhere.
    // (Sinks review 8: turning in gently over most of the opening's radius, the recess was a wide shallow funnel; its far
    // wall, seen nearly face-on, shaded brown-black over a broad band round the hole and read as soot on the face. Now the
    // rock turns in over a rounded lip and runs back as a tunnel, so the dark begins inside the opening)
    const DEEP = 8, recess = (h: number) => DEEP * (1 - sstep(0.72, 1.02, h)) ** 1.3;
    const dms: number[] = [], rims: number[] = [];
    for (let j = 0; j <= nY; j++) for (let i = 0; i <= nX; i++) {
      const x = xl + ((xr - xl) * i) / nX, ht = top(x), y = y0 + ((ht - y0) * j) / nY, h = holeR(x, y), dm = recess(h);
      const z = fz(x, y) + dm;
      // (the texture unrolled outward from the opening's middle by the depth: laid flat over the face, the recess's walls,
      // turned edge-on to it, smeared it into streaks)
      const rx = x - CAVE.x, ry = (Math.max(y, y0 + 1.0) - y0 - 1.0) * (cw / chh), rl = Math.hypot(rx, ry) || 1;
      pos.push(x, y, z); uvs.push((x + (rx / rl) * dm) / 7, (y + (ry / rl) * dm * (chh / cw)) / 7 + (z - dm - z0) / 7);
      // the rock's colour at the lip, darker as the recess goes back: black by about 4.5 m in
      // (the darkening with depth is worked out per pixel in the shader from the true depth behind the face, aFz: from the
      // vertex colours, interpolated across the tunnel wall's long thin triangles, it drew a sawtooth of dark teeth, fur)
      faceCol(x, y, tc); col.push(tc.r, tc.g, tc.b);
      dms.push(fz(x, y)); rims.push(1 - sstep(0.98, 1.1, h)); }
    const at = (i: number, j: number) => j * (nX + 1) + i;
    for (let j = 0; j < nY; j++) for (let i = 0; i < nX; i++) { const a = at(i, j), b2 = at(i + 1, j), c = at(i, j + 1), d = at(i + 1, j + 1); idx.push(a, c, b2, b2, c, d); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2)); geo.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
    geo.setAttribute("aFz", new THREE.Float32BufferAttribute(dms, 1)); geo.setAttribute("aRim", new THREE.Float32BufferAttribute(rims, 1)); geo.setIndex(idx); geo.computeVertexNormals();
    const lime = lam("skLimeRock", () => ({ map: rep(limeTex(), 1, 1), vertexColors: true, side: THREE.DoubleSide })), prevL = lime.onBeforeCompile;
    // the light in the recess: at the lip the rock takes the light much as the face beside it does (a shaded lip against the
    // sunlit face reads as the edge of a separate sheet); a metre or two in, no sun; and the shade lift (a flat bluish grey
    // added on the shadow side) fades with the rock's own colour, so the dark far in stays black, not purple grey
    lime.onBeforeCompile = (sh, r) => { prevL.call(lime, sh, r);
      sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nattribute float aFz; attribute float aRim; varying float vDm; varying float vRim; varying vec3 vFP; varying vec3 vFN;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvDm = aFz; vRim = aRim; vFP = (modelMatrix * vec4(transformed, 1.0)).xyz; vFN = normalize(mat3(modelMatrix) * objectNormal);");
      sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nvarying float vDm; varying float vRim; varying vec3 vFP; varying vec3 vFN;")
        // the rock's texture sampled three ways in world space by the surface's facing (Sinks review 8: unrolled outward from
        // the opening, it ran in radiating streaks round the hole that read as brush strokes or fur)
        .replace("#include <map_fragment>", `#ifdef USE_MAP
  vec3 fb = pow(abs(normalize(vFN)), vec3(4.0)); fb /= (fb.x + fb.y + fb.z);
  diffuseColor *= texture2D(map, vFP.zy / 7.0) * fb.x + texture2D(map, vFP.xz / 7.0) * fb.y + texture2D(map, vFP.xy / 7.0) * fb.z;
#endif
  float dmF = max(0.0, vFP.z - vDm); float Lf = 0.012 + 0.988 * pow(1.0 - smoothstep(1.0, 7.0, dmF), 1.6); diffuseColor.rgb *= Lf;`)
        .replace("float sunTerm = sunVis * smoothstep( 0.0, uTerm, ndl );", "float lipK = vRim * (1.0 - smoothstep(0.5, 2.0, dmF)); float sunTerm = mix(sunVis * smoothstep( 0.0, uTerm, ndl ), 1.0, lipK) * (1.0 - vRim * smoothstep(1.2, 3.2, dmF));")
        .replace("vec3 lit = uLitCol * mix( 1.0, ndl, uLambert );", "vec3 lit = uLitCol * mix( 1.0, mix(ndl, 0.8, lipK), uLambert );")
        .replace("+ uShadeLift * LIFT_K * ( 1.0 - sunTerm )", "+ uShadeLift * LIFT_K * ( 1.0 - sunTerm ) * min(1.0, vColor.g * Lf / 0.62)"); };
    lime.customProgramCacheKey = () => "skLimeRecess4";
    const face = new THREE.Mesh(geo, lime); face.position.x = ox; G.add(face);
    // boulders heaped in the mouth and either side of it, the river breaking on them
    const rocks: Fol = [];
    for (let i = 0; i < 26; i++) { const a = rr(i + 40), x = CAVE.x + (a - 0.5) * (CAVE.w + 10), z = CAVE.z - 1.5 + rr(i + 41) * 4.5 - (Math.abs(x) < CAVE.w / 2 ? 0 : 2), s = 0.5 + rr(i + 42) * (Math.abs(x) < CAVE.w / 2 ? 0.7 : 1.6);
      if (Math.abs(x - CAVE.x) < 1.6 && z < CAVE.z + 1) continue;
      // nothing inside the opening: a sunlit boulder in there read as a pale wedge sticking up out of the black
      if (Math.abs(x - CAVE.x) < cw + 0.8 && z > z0 - 0.6 - s) continue; rocks.push({ g: rockGeo(s, i + 300, 1, 0.65), m: M4(x, canyonY(x, z) - s * 0.25, z, i), tint: 0.85 + 0.25 * rr(i + 43) }); }
    for (let i = 0; i < 40; i++) { const x = -30 + rr(i + 60) * 42, s = 0.8 + rr(i + 61) * 1.8, z = CAVE.z + 5 + rr(i + 62) * 6; if (Math.abs(x - CAVE.x) < cw + 2.5 + s) continue; rocks.push({ g: rockGeo(s, i + 400, 1, 0.6), m: M4(x, canyonY(x, z) - s * 0.3, z, i), tint: 0.85 + 0.25 * rr(i + 63) }); }
    facets(G, rocks, "skMouthRock", "#c2b296"); }
  // ---- the river above the Sinks: a moving sheet bent along the river's line, into the cave ----
  const water = riverMat("#2c4a46", "#5f8a7a", "#bccfd8", "river", 1.6); water.U.uCave.value.set(ox + CAVE.x, CAVE.z, CAVE.w / 2 + 0.3, 1);
  water.U.uCaveH.value.set(canyonY(CAVE.x, CAVE.z - 2) - 0.5, CAVE.h + 0.4, CAVE.z - 0.9, 1);
  const river = (() => { const g = new THREE.PlaneGeometry((RIVER_HW + 2.2) * 2, CAVE.z + 8 + 300, 40, 610); g.rotateX(-Math.PI / 2); g.translate(0, 0, (CAVE.z + 8 - 300) / 2);
    // its edges dip under the banks: risen in a flood, the water meets the bank along the bank's own contour, not a straight sheet edge
    const p = g.attributes.position as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) { const d = Math.abs(p.getX(i)); p.setY(i, p.getY(i) - 1.4 * sstep(RIVER_HW + 0.4, RIVER_HW + 2.2, d)); p.setX(i, p.getX(i) + riverX(p.getZ(i)) + ox); }
    g.computeVertexNormals(); const m = new THREE.Mesh(g, water.mat); m.receiveShadow = true; G.add(m); return m; })();
  // the water dropping into the dark: a short steep ribbon just inside the mouth
  const flowA = flowTex("skSpill", "#6a8a80", "rgba(236,242,240,0.85)"), flowB = flowTex("skOver", "#8a9e98", "rgba(236,242,240,0.85)"); // (the flood river's own silty green-grey: one body of water)
  const spill = ribbon([V(ox + CAVE.x, -0.22, CAVE.z - 0.2), V(ox + CAVE.x, -0.3, CAVE.z + 1.5), V(ox + CAVE.x, -1.6, CAVE.z + 4.6)], CAVE.w - 1.2, flowA, 24); G.add(spill);
  // (hidden: it lay just under the river's surface and its pale undyed streaks showed through the wave troughs at the lip,
  // a blue sliver beside the dye; the river itself now runs on into the dark)
  spill.visible = false;
  // ---- the overflow channel: dry cobbles; in a spring flood, the river itself running out along it ----
  // One river at flood (Sinks review 4): the flood is the river's own material (one colour family, the same moving surface),
  // laid over the ground at the water's level wherever the ground is lower, and sunk under it everywhere else, so the edge is
  // the bank's own contour (never a sheet edge lying over the grass). The river's level holds above the Sinks; the channel
  // leaves the river where its cut opens through the +x bank and runs on down its own bed at the same depth.
  const over = (() => { const pos: number[] = [], idx: number[] = [], wetA: boolean[] = [];
    const ter = (x: number, z: number) => canyonY(x, z) + wobFlat(x, z);
    const inRiver = (x: number, z: number) => z < RIB.z + 9 && Math.abs(x - riverX(z)) < RIVER_HW + 3;
    // (a dry point just past the edge sits a little under the water's level, not half a metre under the ground: the water then
    // meets the bank close to the bank's own contour; dropped steeply, the cut through each cell drew a sawtooth, Sinks review 7)
    const put = (x: number, z: number, L: number) => { const g = ter(x, z), wet = g < L - 0.03; pos.push(ox + x, wet ? L : L < -100 ? g - 0.45 : Math.min(g - 0.02, L - 0.03 - 0.3 * (g - L)), z); wetA.push(wet); };
    const tri = (a: number, b: number, c: number) => { if (wetA[a] || wetA[b] || wetA[c]) idx.push(a, b, c); };
    // the river from far upstream to the Sinks
    { const X0 = -12, X1 = 15, Z0 = -170, Z1 = RIB.z + 9, nx = Math.round((X1 - X0) / 0.25), nz = Math.round((Z1 - Z0) / 0.3);
      // (piled up against the cliff at the mouth: at the river's level the bank's soil between the boulders at the face's foot
      // stood up out of the flood as a khaki patch, Sinks review 8)
      const pile = (x: number, z: number) => 0.45 * sstep(RIB.z - 10, RIB.z - 3, z) * (1 - sstep(8, 13, Math.abs(x - CAVE.x)));
      for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const x = X0 + ((X1 - X0) * i) / nx, z = Z0 + ((Z1 - Z0) * j) / nz; put(x, z, inRiver(x, z) ? FLOOD_Y + pile(x, z) : -1e3); }
      for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + 1, c = a + nx + 1, d = c + 1; tri(a, c, b); tri(b, c, d); } }
    // the channel: a strip along its line, the water the same depth over its bed all the way down
    { const cv = new THREE.CatmullRomCurve3(OVER.map(([x, z]) => V(x, 0, z))), n = 1100, nk = 28, half = OVER_HW + 2.2, base = pos.length / 3;
      for (let i = 0; i <= n; i++) { const p = cv.getPoint(i / n), tg = cv.getTangent(i / n), sx = -tg.z, sz = tg.x, sl = Math.hypot(sx, sz) || 1;
        let bed = 1e9; for (let t = -1.6; t <= 1.6; t += 0.4) bed = Math.min(bed, canyonY(p.x + (sx / sl) * t, p.z + (sz / sl) * t));
        for (let k = 0; k <= nk; k++) { const t = -half + (2 * half * k) / nk, x = p.x + (sx / sl) * t, z = p.z + (sz / sl) * t; put(x, z, Math.max(bed + 0.72, inRiver(x, z) ? FLOOD_Y : -1e3)); } }
      for (let i = 0; i < n; i++) for (let k = 0; k < nk; k++) { const a = base + i * (nk + 1) + k, b = a + 1, c = a + nk + 1, d = c + 1; tri(a, b, c); tri(b, d, c); } }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    const m = new THREE.Mesh(g, water.mat); m.receiveShadow = true; m.visible = false; G.add(m); return m; })(); void flowB;
  { const cob: Fol = []; for (let i = 0; i < 700; i++) { const k = Math.floor(rr(i + 900) * (OVER.length - 1)), u = rr(i + 901), [ax, az] = OVER[k], [bx, bz] = OVER[k + 1], s = 0.12 + 0.25 * rr(i + 902);
      const x = ax + (bx - ax) * u + (rr(i + 903) - 0.5) * OVER_HW * 1.6, z = az + (bz - az) * u + (rr(i + 904) - 0.5) * 2; cob.push({ g: rockGeo(s, i + 700, 0, 0.55), m: M4(x, canyonY(x, z) - s * 0.2, z, i), tint: 0.85 + 0.3 * rr(i + 905) }); }
    facets(G, cob, "skCobble", "#c4b8a0"); }
  // ---- the Rise: clear, still water welling up, trout under it; the outlet running on down the canyon ----
  const rise = riverMat("#1f4a48", "#6a9e8e", "#c6d6dc", "rise", 0.12, true); rise.U.uAmp.value = 0.55; rise.U.uBoil.value.set(ox + RISE[0], RISE[2], 1, 0);
  // (a weak sun glint: looking up the canyon toward the sun from low down, the full glint and its bloom laid a milky haze over
  // the near water and washed out a trout, Sinks review 5)
  rise.U.uSpec.value = 0.18; rise.U.uFleck.value = 0;
  { const g = new THREE.CircleGeometry(RISE_R + 1.6, 96); g.rotateX(-Math.PI / 2); const m = new THREE.Mesh(g, rise.mat); m.position.set(ox + RISE[0], RISE_Y, RISE[2]); m.renderOrder = 3; G.add(m); }
  const outPts: THREE.Vector3[] = []; for (let i = 0; i <= 10; i++) { const z = RISE[2] + RISE_R + 1.2 + i * 14, x = RISE[0] + 0.03 * Math.max(0, z - RISE[2]) ** 1.2; outPts.push(V(ox + x, canyonY(x, z) + 0.45, z)); }
  // (it starts at the pool's rim, not inside it: begun 2 m inside, its brighter water and white streaks showed through the
  // clear pool as a turquoise strip cut off by a straight line, Sinks review 5; shots looking up the canyon over the pool's
  // downstream rim hide it altogether)
  const outlet = ribbon(outPts, 6.5, flowA, 140, (x, z) => canyonY(x - ox, z) + 0.3); G.add(outlet);
  // (opaque cut-outs in the ordinary draw order: drawn see-through and late (renderOrder 2), the fish showed through the deck's
  // rails and posts in shot 11 as if hung on the railing, Sinks review 6)
  const tT = troutTex(), tm = new THREE.MeshBasicMaterial({ map: tT, transparent: false, alphaTest: 0.3, fog: true, side: THREE.DoubleSide, color: new THREE.Color(0.95, 0.97, 0.9) });
  const trout: THREE.Mesh[] = []; for (let i = 0; i < 11; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.75, 0.24), tm); m.rotation.x = -Math.PI / 2; m.renderOrder = 0; G.add(m); trout.push(m); }
  // the viewing deck on the near side: planks on posts, a rail along its three open sides
  { const plank = lam("skDeck", () => ({ map: planksHD(), color: "#9a7a58" })), post = M("skPost", "#6a5038"), { x, z0, z1, w, y } = DECK;
    b.add(B(ox + x - w / 2, y - 0.12, z0, ox + x + w / 2, y, z1), plank);
    for (const px of [-w / 2 + 0.1, 0, w / 2 - 0.1]) for (const pz of [z0 + 0.1, z1 - 0.1]) b.add(B(ox + x + px - 0.08, Math.min(canyonY(x + px, pz), RISE_Y) - 1.5, pz - 0.08, ox + x + px + 0.08, y + 1.05, pz + 0.08), post);
    b.add(B(ox + x - w / 2, y + 0.98, z1 - 0.14, ox + x + w / 2, y + 1.06, z1 - 0.02), post); b.add(B(ox + x - w / 2, y + 0.5, z1 - 0.12, ox + x + w / 2, y + 0.56, z1 - 0.04), post);
    for (const sx of [-1, 1]) { b.add(B(ox + x + sx * (w / 2 - 0.12), y + 0.98, z0, ox + x + sx * (w / 2 - 0.02), y + 1.06, z1), post); b.add(B(ox + x + sx * (w / 2 - 0.12), y + 0.5, z0, ox + x + sx * (w / 2 - 0.04), y + 0.56, z1), post); } }
  // ---- the dye jug the scientist pours from, and its red stream (posed per shot) ----
  const jug = new THREE.Group(); { const body = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.14, 0.34, 16), lam("skJug", () => ({ color: "#ece8dc" }))); jug.add(body);
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.06, 0.1, 10), lam("skJug", () => ({ color: "#ece8dc" }))); neck.position.y = 0.21; jug.add(neck);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.132, 0.142, 0.1, 16), lam("skJugRed", () => ({ color: "#c0242e" }))); band.position.y = -0.04; jug.add(band); } jug.visible = false; G.add(jug);
  const pour = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.05, 1, 10, 1, true), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.82, 0.02, 0.03) })); pour.visible = false; G.add(pour);
  // ---- boulders: along the river's banks, scattered on the floor, talus at the foot of the walls ----
  const clear = (x: number, z: number) => { if (z < RIB.z + 3 && Math.abs(x - riverX(z)) < RIVER_HW + 0.8) return true; if (Math.hypot(x - RISE[0], z - RISE[2]) < RISE_R + 6) return true; if (Math.abs(x - DECK.x) < 8 && z > DECK.z0 - 12 && z < DECK.z1 + 2) return true;
    // the bank where the visitor and the local stand (and the end card's camera on them): open grass, nothing in front of them
    if (Math.hypot(x - (riverX(6) - RIVER_HW - 2.6), z - 9) < 8 && x < riverX(z) - RIVER_HW) return true;
    // the overflow channel's bed and the edge its flood water reaches: no bushes or boulders standing in the running water
    if (z > 8 && overD(x, z) < OVER_HW + 1.8) return true; return false; };
  { const rocks: Fol = [];
    for (let i = 0; i < 900; i++) { const z = -160 + rr(i + 1) * 650, side = rr(i + 2) > 0.5 ? 1 : -1, mid = z < RIB.z ? riverX(z) : 2, dx = rr(i + 3) < 0.45 ? RIVER_HW + 0.6 + rr(i + 4) * 3 : 8 + rr(i + 5) * 30, x = mid + side * dx, s = 0.25 + Math.pow(rr(i + 6), 2) * (dx > 16 ? 2.6 : 1.1);
      // (no boulders stuck on the steep walls: they cast long dark wedges down the slope)
      if (clear(x, z) || Math.hypot(canyonY(x + 1, z) - canyonY(x - 1, z), canyonY(x, z + 1) - canyonY(x, z - 1)) / 2 > 0.75) continue; rocks.push({ g: rockGeo(s, i + 11, 0, 0.62), m: M4(x, canyonY(x, z) - s * 0.2, z, i), tint: 0.82 + 0.3 * rr(i + 7) }); }
    facets(G, rocks, "skRock", "#bcae94", false); }
  // ---- sagebrush and low shrubs on the floor; pines and firs up the walls (never right over a camera's spot) ----
  { const sage: Fol = [], fol: Fol = [], bark: Fol = [];
    for (let i = 0; i < 2400; i++) { const z = -170 + rr(i + 100) * 680, mid = z < RIB.z ? riverX(z) : 2, side = rr(i + 101) > 0.5 ? 1 : -1, x = mid + side * (RIVER_HW + 3 + rr(i + 102) * 26), s = 0.3 + rr(i + 103) * 0.5;
      if (clear(x, z) || Math.abs(canyonY(x + 0.5, z) - canyonY(x - 0.5, z)) > 0.5) continue; sage.push({ g: bushGeo(s, i + 3, 4), m: M4(x, canyonY(x, z) - 0.08, z, i), tint: 0.8 + 0.4 * rr(i + 104) }); }
    for (let i = 0; i < 1500; i++) { const z = -400 + rr(i + 1000) * 1100, side = rr(i + 1001) > 0.5 ? 1 : -1, x = 2 + side * (20 + rr(i + 1002) * 140), y = canyonY(x, z), sl = Math.abs(canyonY(x + 1, z) - canyonY(x - 1, z)) / 2;
      if (sl > 1.1 || (y > 44 && rr(i + 1003) > 0.3)) continue; if (z > RIB.z - 9 && z < RIB.z + 8 && x < RIB.gap + 4) continue; if (x > 12 && x < 33 && z > 14 && z < 72) continue; /* the overflow shots' cameras */ if (x > -24 && x < 12 && z > RIB.z && z < RIB.z + 54) continue; /* shot 8's first frames (below) */ const s = 0.7 + rr(i + 1004) * 0.8, h = 10 * s, [f, t] = pineGeo(h, 2.3 * s, i + 3);
      fol.push({ g: f, m: M4(x, y - 0.3, z, i), tint: 0.78 + 0.28 * ((i * 3) % 5) / 5 }); bark.push({ g: t, m: M4(x, y - 0.3, z, i) }); }
    // pines along the ridge's crest and down its back (well behind the cliff's top, so none stands cut off on the face)
    for (let i = 0; i < 160; i++) { const x = -36 + rr(i + 1500) * 46, z = RIB.z + 8 + rr(i + 1501) * 46, y = canyonY(x, z), sl = Math.hypot(canyonY(x + 1, z) - canyonY(x - 1, z), canyonY(x, z + 1) - canyonY(x, z - 1)) / 2;
      if (sl > 0.9 || x > RIB.gap - 3 || y < 3) continue;
      // (clear of the low run down the canyon in shot 17: its camera starts over the ridge's back)
      if (Math.abs(x - 6 - 2 * Math.sin(z * 0.02)) < 8) continue;
      // (nor in the first frames of shot 8, which opens high over the ridge looking down the canyon: the crest pines just
      // below its lens filled the lower right of the frame as a big blurred tree, Sinks review 6)
      if (x > -24 && z < RIB.z + 54) continue; const s = 0.6 + rr(i + 1504) * 0.7, h = 10 * s, [f, t] = pineGeo(h, 2.3 * s, i + 77);
      fol.push({ g: f, m: M4(x, y - 0.3, z, i), tint: 0.78 + 0.28 * ((i * 3) % 5) / 5 }); bark.push({ g: t, m: M4(x, y - 0.3, z, i) }); }
    facets(G, sage, "skSage", "#8a9870"); // (the pines cast no shadows: low-poly cones laid long, jagged dark slashes across the floor and down the walls that read as
    // cracks and gashes in the rock, Sinks review 5)
    facets(G, fol, "skPine", "#3a5a3c", false); facets(G, bark, "skBark", "#4a3c30", false); }
  const skies = { day: skyPl(G, "day", "#5a8ec8", 0, 150, 1700, 1300, -300), dusk: skyPl(G, "dusk", "#4a5a8a", 0, 150, 1699, 1300, -300) };
  // (the deck casts no shadows: its rails and posts laid long straight dark lines on the bank and an X on the pool's bed,
  // which read as cracks, Sinks review 7)
  b.build(G, false); noInk(G);
  // ---- where grass grows: a lookup grid over the floor (flat ground, out of the water, the channel and the deck) ----
  const GX0 = -60, GZ0 = -160, STEP = 0.5, NX = 240, NZ = 1320, grid = new Float32Array(NX * NZ);
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const x = GX0 + i * STEP, z = GZ0 + j * STEP, y = canyonY(x, z), s = Math.hypot(canyonY(x + 0.5, z) - canyonY(x - 0.5, z), canyonY(x, z + 0.5) - canyonY(x, z - 0.5));
    let ok = s < 0.32; if (z < RIB.z + 3 && Math.abs(x - riverX(z)) < RIVER_HW + 1.6) ok = false;
    // no grass under the rib's arch (its blades stood up out of the water inside the black mouth)
    if (z > RIB.z - 3 && z < RIB.z + 12 && Math.abs(x - CAVE.x) < CAVE.w / 2 + 3) ok = false; if (Math.hypot(x - RISE[0], z - RISE[2]) < RISE_R + 1.5) ok = false;
    if (Math.abs(x - DECK.x) < DECK.w / 2 + 0.2 && z > DECK.z0 - 0.2 && z < DECK.z1 + 0.2) ok = false;
    // (out to where the channel's flood water reaches, so no blade stands in it)
    if (ok && z > 8 && overD(x, z) < OVER_HW + 1.3) ok = false;
    if (z > RISE[2]) { const oxx = RISE[0] + 0.03 * (z - RISE[2]) ** 1.2; if (Math.abs(x - oxx) < 4.5) ok = false; }
    grid[j * NX + i] = ok ? y + 0.02 : NaN; }
  const turf = (x: number, z: number) => { const i = Math.round((x - ox - GX0) / STEP), j = Math.round((z - GZ0) / STEP); if (i < 0 || j < 0 || i >= NX || j >= NZ) return null; const v = grid[j * NX + i]; return Number.isNaN(v) ? null : v + wob(x, z); };
  void sstep;
  return { group: G, skies, turf, river, water, rise, flowT: [flowA, flowB], over, outlet, spill, trout, jug, pour };
}

// =====================================================================================================================
export type RoomSet = { group: THREE.Group; map: THREE.MeshLambertMaterial; pages: Record<PageKind, THREE.Texture>; win: THREE.PointLight };
/** a plain room with the map board: plastered walls, a dark wainscot, the framed board */
export function buildRoom(): RoomSet {
  const G = new THREE.Group(), ox = SET.room[0], { w, z0, z1, h } = ROOM, rb = new Batch();
  const floorM = lam("skRmFloor", () => ({ map: planksHD(), color: "#8a7458" })), darkOak = lam("skRmDark", () => ({ map: planksHD(), color: "#4a3224" })), wall = M("skBdWall", "#dcd4bc"), ceil = M("skBdCeil", "#efe8d8");
  rb.add(B(ox - w, -0.1, z0, ox + w, 0, z1, 2), floorM); rb.add(boxGeo(V(ox - w, h, z0), V(ox + w, h + 0.1, z1), 0, true), ceil);
  rb.add(B(ox - w, 0, z1, ox + w, h, z1 + 0.15, 2), wall); for (const sx of [-1, 1]) rb.add(B(ox + sx * w, 0, z0, ox + sx * (w + 0.15), h, z1, 2), wall); rb.add(B(ox - w, 0, z0 - 0.15, ox + w, h, z0), wall);
  rb.add(B(ox - w, 0, z1 - 0.04, ox + w, 0.85, z1), darkOak);
  rb.add(B(ox + MAP.x - MAP.w / 2 - 0.1, MAP.y - MAP.h / 2 - 0.1, z1 - 0.12, ox + MAP.x + MAP.w / 2 + 0.1, MAP.y + MAP.h / 2 + 0.1, z1 - 0.04), darkOak);
  const pages = { map: boardTex("map"), inout: boardTex("inout"), rock: boardTex("rock") }, map = new THREE.MeshLambertMaterial({ map: pages.map });
  const mp = new THREE.Mesh(new THREE.PlaneGeometry(MAP.w, MAP.h), map); mp.rotation.y = Math.PI; mp.position.set(ox + MAP.x, MAP.y, z1 - 0.13); G.add(mp);
  // the sign over the board, so the room reads as the park's visitor centre
  const pq = new THREE.Mesh(new THREE.PlaneGeometry(MAP.w + 0.3, (MAP.w + 0.3) * 170 / 1400), new THREE.MeshLambertMaterial({ map: plaqueTex() })); pq.rotation.y = Math.PI; pq.position.set(ox + MAP.x, MAP.y + MAP.h / 2 + 0.27, z1 - 0.06); G.add(pq);
  rb.build(G, true);
  // (well back from the board: close in, it washed the board's dark ink out to grey on its right side)
  const win = new THREE.PointLight("#fff6e0", 7, 16, 1.1); win.position.set(ox + 0.5, 2.6, -3.5); G.add(win);
  noInk(G);
  return { group: G, map, pages, win };
}
