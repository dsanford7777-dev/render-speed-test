// The Serum Run sets (place.ts says where). Built to the background rules and the production checklist: skies are
// closed, every light has a source you can see (lanterns, lit windows, the stove, street lamps), two scales of texture
// on every surface (snow drifts and sparkle, log grain, ice cracks), no ink line on the sets, buildings stand on level
// ground, trees never pass through a structure (keep-clear circles), nothing floats (trees, rocks, posts sit on the
// ground function), winter sets get no leafy trees (spruce only, snow on the boughs).
import * as THREE from "three";
import { Batch, boxGeo, V, lam } from "../bridge/build";
import { planksHD } from "../bridge/paint";
import { mergeFacets, bushGeo, pineGeo, rockGeo, rockTex, dustMotes, lightCone } from "../bridge/scenery";
import { M, noInk, shadowAll, sheet, flame, glow, mountain } from "../frozen/fsets";
import { NOINK } from "../bridge/ink";
import { SET, V3, riverX, RIVER_W, trailX, trailY, ROADHOUSE, DEPOT, RAIL_X, soundX, soundY, SHORE_Z, FLOES, nomeY, STREET_W, WALK, SEA_Z, HOSPITAL, ROCK, ROCK_TOP, ROOM, DESK, MAP, BEDS, BED_Z, STOVE, CASE, sstep } from "./place";
import { srSkyTex, SkyKind, snowTex, trailTex, iceTex, iceEdgeTex, packIceTex, logTex, boardsTex, signTex, winTex, skylineTex, boardTex, Page, rep } from "./spaint";

const M4 = (x: number, y: number, z: number, ry = 0, s = 1, sy = s) => new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)), V(s, sy, s));
const B = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, tile = 0) => boxGeo(V(Math.min(x0, x1), Math.min(y0, y1), Math.min(z0, z1)), V(Math.max(x0, x1), Math.max(y0, y1), Math.max(z0, z1)), tile, true);
const rr = (k: number) => { const s = Math.sin(k * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
export const rod = (a: THREE.Vector3, c: THREE.Vector3, r: number, seg = 6, r2 = r) => { const d = c.clone().sub(a), g = new THREE.CylinderGeometry(r2, r, d.length(), seg); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.clone().normalize())); g.translate((a.x + c.x) / 2, (a.y + c.y) / 2, (a.z + c.z) / 2); return g; };
const D2 = THREE.DoubleSide;

/** a sky all the way round with a lid in its top colour (checklist: skies are closed) */
const skyPl = (G: THREE.Object3D, kind: SkyKind, top: string, x: number, z: number, r: number, h: number, y0: number) => {
  const tx = srSkyTex(kind).clone(); tx.wrapS = THREE.RepeatWrapping; tx.repeat.set(3, 1); tx.needsUpdate = true;
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 64, 1, true), new THREE.MeshBasicMaterial({ map: tx, side: THREE.BackSide, fog: false, depthWrite: false }));
  m.position.set(x, y0 + h / 2, z); m.layers.set(NOINK); m.renderOrder = -6;
  const lid = new THREE.Mesh(new THREE.CircleGeometry(r, 64), new THREE.MeshBasicMaterial({ color: new THREE.Color(top), fog: false, depthWrite: false, side: D2 }));
  lid.rotation.x = Math.PI / 2; lid.position.y = h / 2 - 0.5; lid.renderOrder = -5; lid.layers.set(NOINK); m.add(lid); G.add(m); return m; };
type Skies = Partial<Record<SkyKind, THREE.Mesh>>;
const skies = (G: THREE.Object3D, kinds: SkyKind[], x: number, z: number, r = 2600): Skies => { const TOP: Record<SkyKind, string> = { night: "#070c22", storm: "#2e3446", dawn: "#0e1636", day: "#6e94c8", dusk: "#2a3a6a", city: "#8a94a6" }; const out: Skies = {}; kinds.forEach((k, i) => { out[k] = skyPl(G, k, TOP[k], x, z, r - i, 1500, -140); out[k]!.visible = false; }); return out; };

/** a snow ground sheet with a little colour wander (cool hollows, bright crests) */
const snowGround = (G: THREE.Object3D, key: string, x0: number, x1: number, z0: number, z1: number, cell: number, y: (x: number, z: number) => number, tint?: (x: number, z: number) => [number, number, number]) => {
  const g = sheet(x0, x1, z0, z1, Math.round((x1 - x0) / cell), Math.round((z1 - z0) / cell), y, 9), p = g.attributes.position as THREE.BufferAttribute, c = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), k = 0.93 + 0.08 * rr(Math.floor(x / 11) + Math.floor(z / 11) * 17) + 0.04 * Math.sin(x * 0.05 + z * 0.03), t = tint ? tint(x, z) : [1, 1, 1]; c.set([k * 0.97 * t[0], k * 0.99 * t[1], k * t[2]], i * 3); }
  g.setAttribute("color", new THREE.BufferAttribute(c, 3)); const m = new THREE.Mesh(g, lam(key, () => ({ map: snowTex(key + "T"), vertexColors: true }))); m.receiveShadow = true; G.add(m); return m; };

/** snow-laden spruce: dark needles on the sides, snow on every bough that faces up (vertex colours) */
const spruces = (G: THREE.Object3D, at: { x: number; y: number; z: number; h: number; s: number }[], key: string) => {
  if (!at.length) return;
  const fol: { g: THREE.BufferGeometry; m: THREE.Matrix4; tint?: number }[] = [], tr: typeof fol = [];
  const base = [0, 1, 2, 3].map((k) => pineGeo(10, 2.1, 70 + k));
  at.forEach((q, i) => { const [f, t] = base[i % 4], m = M4(q.x, q.y - 0.15, q.z, rr(i + 3) * 6.28, q.s * q.h / 10 * 0.75, q.h / 10); fol.push({ g: f, m, tint: 0.85 + 0.25 * rr(i + 9) }); tr.push({ g: t, m }); });
  const g = mergeFacets(fol), p = g.attributes.position as THREE.BufferAttribute, c = g.attributes.color as THREE.BufferAttribute, a = V(0, 0, 0), b = V(0, 0, 0), cc = V(0, 0, 0), n = V(0, 0, 0);
  const green = new THREE.Color("#2c4a36"), green2 = new THREE.Color("#22382c"), snow = new THREE.Color("#e8eef6"), tmp = new THREE.Color();
  for (let i = 0; i < p.count; i += 3) { a.fromBufferAttribute(p, i); b.fromBufferAttribute(p, i + 1); cc.fromBufferAttribute(p, i + 2); n.crossVectors(b.clone().sub(a), cc.clone().sub(a)).normalize(); if (n.y < 0) n.negate();
    const sh = c.getX(i), k = THREE.MathUtils.smoothstep(n.y + 0.12 * Math.sin(a.x * 3.1 + a.z * 2.3), 0.42, 0.62);
    tmp.copy(rr(i) > 0.5 ? green : green2).multiplyScalar(sh).lerp(snow, k * 0.92); for (let j = 0; j < 3; j++) c.setXYZ(i + j, tmp.r, tmp.g, tmp.b); }
  c.needsUpdate = true;
  const fm = new THREE.Mesh(g, lam(key + "Fol", () => ({ vertexColors: true, flatShading: true }))); fm.castShadow = true; fm.receiveShadow = true; G.add(fm);
  const tm = new THREE.Mesh(mergeFacets(tr), lam("srTrunk", () => ({ color: "#4a3626", vertexColors: true, flatShading: true }))); tm.castShadow = true; G.add(tm);
};
/** bare willow and alder brush along the banks: thin dark stems in clumps */
const brush = (G: THREE.Object3D, at: { x: number; y: number; z: number }[], key: string) => {
  const l: { g: THREE.BufferGeometry; m: THREE.Matrix4; tint?: number }[] = [];
  at.forEach((q, i) => { for (let k = 0; k < 6; k++) { const a = rr(i * 9 + k) * 6.28, lean = 0.2 + 0.35 * rr(i + k * 3), h = 1.2 + 1.4 * rr(i * 3 + k); l.push({ g: rod(V(0, 0, 0), V(Math.cos(a) * lean * h, h, Math.sin(a) * lean * h), 0.025, 4, 0.012), m: M4(q.x + (rr(i + k) - 0.5) * 0.6, q.y - 0.1, q.z + (rr(i - k) - 0.5) * 0.6), tint: 0.8 + 0.3 * rr(k) }); } });
  const m = new THREE.Mesh(mergeFacets(l), lam(key, () => ({ color: "#4a3226", vertexColors: true }))); m.castShadow = true; G.add(m); };

/** a log cabin (roadhouse, Isaac's Point shelter): log walls, a snow-laden gable roof, a door and a lit window on
 *  the -z gable end, a stovepipe. Local origin at the cabin's middle on its level ground. Returns the chimney top. */
const cabin = (G: THREE.Object3D, x: number, y: number, z: number, w: number, d: number, h: number, sign: string | null, key: string) => {
  const g = new THREE.Group(), b = new Batch(), logs = lam("srLogM", () => ({ map: rep(logTex(), 0.45, 0.45) })), roofSnow = M("srRoofSnow", "#eef2f8"), dark = M("srCabinDark", "#3a2a20");
  b.add(B(-w / 2, 0, -d / 2, w / 2, h, d / 2, 2), logs);
  const sh = new THREE.Shape([new THREE.Vector2(-w / 2 - 0.4, h), new THREE.Vector2(0, h + w * 0.38), new THREE.Vector2(w / 2 + 0.4, h)]);
  const gable = new THREE.ExtrudeGeometry(new THREE.Shape([new THREE.Vector2(-w / 2, h), new THREE.Vector2(0, h + w * 0.35), new THREE.Vector2(w / 2, h)]), { depth: d, bevelEnabled: false }); gable.translate(0, 0, -d / 2); b.add(gable, logs);
  const roof = new THREE.ExtrudeGeometry(sh, { depth: d + 0.9, bevelEnabled: false }); roof.translate(0, 0.08, -d / 2 - 0.45); b.add(roof, roofSnow);
  b.add(B(-0.5, 0, -d / 2 - 0.06, 0.5, 1.85, -d / 2), dark);
  b.add(new THREE.CylinderGeometry(0.13, 0.13, 1.6, 10).translate(w * 0.28, h + w * 0.25 + 0.4, d * 0.2), M("srPipe", "#2a2a2e"));
  // a woodpile against the side wall, a chopping block
  for (let k = 0; k < 18; k++) b.add(new THREE.CylinderGeometry(0.11, 0.11, 0.9, 7).rotateX(Math.PI / 2).translate(w / 2 + 0.25 + (k % 3) * 0.23, 0.12 + Math.floor(k / 6) * 0.2, -d / 2 + 0.8 + ((k % 6) > 2 ? 0.95 : 0)), M("srFirewood", "#8a6a48"));
  b.build(g, true);
  const win = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.9), new THREE.MeshBasicMaterial({ map: winTex(true) })); win.rotation.y = Math.PI; win.position.set(-w * 0.28, 1.25, -d / 2 - 0.02); g.add(win);
  if (sign) { const s = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.7, w * 0.7 / 4), new THREE.MeshLambertMaterial({ map: signTex(sign, "#3a2a20", "#f2e6c8"), side: D2 })); s.rotation.y = Math.PI; s.position.set(0, h + 0.55, -d / 2 - 0.08); g.add(s); }
  g.position.set(x, y, z); shadowAll(g); G.add(g); void key;
  return V(x + w * 0.28, y + h + w * 0.25 + 1.2, z + d * 0.2);
};

// =====================================================================================================================
export type TrailSet = { group: THREE.Group; skies: Skies; train: THREE.Group; chimney: THREE.Vector3; lamps: THREE.PointLight[]; rhLamp: THREE.PointLight; head: THREE.PointLight; motes: ReturnType<typeof dustMotes>; drift: (t: number) => void };
export function buildTrail(): TrailSet {
  const G = new THREE.Group(), ox = SET.trail[0];
  const Y = (x: number, z: number) => trailY(x - ox, z);
  snowGround(G, "srTrailSnow", ox - 420, ox + 420, -520, 1320, 3.2, Y, (x, z) => { const d = Math.abs(x - ox - riverX(z)); const k = 1 - sstep(RIVER_W - 8, RIVER_W - 1, d); return [1 - 0.06 * k, 1 - 0.02 * k, 1 + 0.02 * k]; });
  // the packed trail on the river ice: a ribbon that follows the ground
  { const pos: number[] = [], uv: number[] = [], idx: number[] = [], w = 1.3; let i = 0;
    for (let z = -500; z <= 1300; z += 2) { const x = trailX(z), x2 = trailX(z + 0.5), a = Math.atan2(x2 - x, 0.5), cx = Math.cos(a), sx = Math.sin(a);
      for (const s of [-1, 1]) { const px = x + cx * s * w, pz = z - sx * s * w; pos.push(ox + px, trailY(px, pz) + 0.03, pz); uv.push(s > 0 ? 1 : 0, z / 6); }
      if (i) idx.push((i - 1) * 2, (i - 1) * 2 + 1, i * 2 + 1, (i - 1) * 2, i * 2 + 1, i * 2); i++; }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ map: trailTex(), transparent: true, depthWrite: false })); m.receiveShadow = true; m.renderOrder = 1; G.add(m); }
  // spruce on both banks, brush along the river's edges; keep clear of the roadhouse, the depot, the rails
  { const at: { x: number; y: number; z: number; h: number; s: number }[] = [], bs: { x: number; y: number; z: number }[] = [];
    for (let i = 0; i < 5200; i++) { const z = -500 + rr(i + 11) * 1800, side = rr(i + 13) > 0.5 ? 1 : -1, d = RIVER_W + 3 + Math.pow(rr(i + 17), 0.7) * 260, x = riverX(z) + side * d;
      if (Math.hypot(x - ROADHOUSE[0], z - ROADHOUSE[2]) < 24 || (Math.abs(x - DEPOT[0]) < 34 && Math.abs(z - DEPOT[2]) < 80)) continue;
      at.push({ x: ox + x, y: trailY(x, z), z, h: 7 + 9 * rr(i + 19), s: 0.8 + 0.4 * rr(i + 23) }); }
    for (let i = 0; i < 900; i++) { const z = -500 + rr(i + 31) * 1800, side = rr(i + 37) > 0.5 ? 1 : -1, x = riverX(z) + side * (RIVER_W - 2 + 5 * rr(i + 41)); if (Math.hypot(x - ROADHOUSE[0], z - ROADHOUSE[2]) < 18) continue; bs.push({ x: ox + x, y: trailY(x, z), z }); }
    spruces(G, at, "srTrailSpruce"); brush(G, bs, "srBrush"); }
  // ---- the roadhouse on its shelf: cabin, a lantern on a post, dog stakes, a sled leaning on the wall ----
  const [rx, ry, rz] = ROADHOUSE, chimney = cabin(G, ox + rx, ry, rz, 7, 6, 2.5, "ROADHOUSE", "srRoad");
  const rhLamp = new THREE.PointLight("#ffb860", 0, 16, 1.5);
  { const b = new Batch(); b.add(new THREE.CylinderGeometry(0.07, 0.09, 2.2, 8).translate(ox + rx - 4.6, ry + 1.1, rz - 4.2), M("srPost", "#5a4030")); b.add(B(ox + rx - 4.62, ry + 2.0, rz - 4.3, ox + rx - 4.1, ry + 2.06, rz - 4.1), M("srPost", "#5a4030"));
    for (let k = 0; k < 6; k++) b.add(new THREE.CylinderGeometry(0.05, 0.06, 0.7, 6).translate(ox + rx - 2 - k * 1.3, ry + 0.35, rz - 7.5), M("srPost", "#5a4030"));
    b.build(G, true); const lb = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.26, 0.18), M("srLantern", "#2a2a2e")); lb.position.set(ox + rx - 4.15, ry + 1.85, rz - 4.2); G.add(lb); flame(G, V(ox + rx - 4.15, ry + 1.85, rz - 4.2), 0.04);
    rhLamp.position.set(ox + rx - 4.15, ry + 2.0, rz - 4.6); G.add(rhLamp); }
  // ---- the Nenana depot: station building with its name, a platform, rails and ties, lamps; the train (posed) ----
  const lamps: THREE.PointLight[] = [];
  { const [dx, dy, dz] = DEPOT, b = new Batch(), clap = lam("srDepotWall", () => ({ map: rep(boardsTex("depot", "#c8a46a"), 0.5, 0.5) })), trim = M("srDepotTrim", "#6a3a26"), roofM = M("srRoofSnow", "#eef2f8");
    b.add(B(ox + dx - 9, dy, dz - 6, ox + dx - 1, dy + 4, dz + 6, 2), clap); b.add(B(ox + dx - 9.4, dy + 4, dz - 6.6, ox + dx - 0.2, dy + 4.3, dz + 6.6), trim);
    const sh = new THREE.Shape([new THREE.Vector2(-5, 0), new THREE.Vector2(0, 2.4), new THREE.Vector2(5, 0)]), rg = new THREE.ExtrudeGeometry(sh, { depth: 13.4, bevelEnabled: false }); rg.translate(0, 0, -6.7); rg.rotateY(0); rg.translate(ox + dx - 4.8, dy + 4.3, dz); b.add(rg, roofM);
    // platform along the rails, the rails themselves on ties
    b.add(B(ox + dx - 1, dy, dz - 40, ox + RAIL_X - 1.9, dy + 0.5, dz + 40), lam("srPlatform", () => ({ map: planksHD(), color: "#8a7258" })));
    for (let z = dz - 120; z < dz + 120; z += 0.7) b.add(B(ox + RAIL_X - 1.3, dy, z - 0.12, ox + RAIL_X + 1.3, dy + 0.14, z + 0.12), M("srTie", "#4a3a2c"));
    for (const s of [-0.72, 0.72]) b.add(B(ox + RAIL_X + s - 0.05, dy + 0.14, dz - 120, ox + RAIL_X + s + 0.05, dy + 0.28, dz + 120), M("srRail", "#6a6a72"));
    // doors and windows on the platform side (+x face is the back; the platform side faces the rails at +x... the
    // building's rail-side wall is at x = dx - 1), baggage carts, a water barrel
    for (const z of [-3.5, 0, 3.5]) b.add(B(ox + dx - 0.98, dy + 0.5, dz + z - 0.5, ox + dx - 0.94, dy + 2.6, dz + z + 0.5), trim);
    b.add(B(ox + dx + 1.5, dy + 0.5, dz - 8.6, ox + dx + 3.5, dy + 1.4, dz - 7.4), lam("srCart", () => ({ map: planksHD(), color: "#7a5a3a" })));
    b.build(G, true);
    const sg = new THREE.Mesh(new THREE.PlaneGeometry(6, 1.5), new THREE.MeshLambertMaterial({ map: signTex("NENANA", "#2a3a4a", "#f4ead0"), side: D2 })); sg.rotation.y = -Math.PI / 2; sg.position.set(ox + dx - 0.9, dy + 3.4, dz); G.add(sg);
    for (const z of [-24, 0, 24]) { const lp = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 4, 8), M("srIronPost", "#2a2a2e")); lp.position.set(ox + RAIL_X - 2.4, dy + 2.5, dz + z); G.add(lp); const l = new THREE.PointLight("#ffd8a0", 0, 18, 1.4); l.position.set(ox + RAIL_X - 2.4, dy + 4.6, dz + z); G.add(l); lamps.push(l); flame(G, V(ox + RAIL_X - 2.4, dy + 4.55, dz + z), 0.06); } }
  // the train: engine, tender, baggage car; local +z forward along the rails, origin on the rail head
  const train = new THREE.Group(), head = new THREE.PointLight("#ffe0a0", 0, 40, 1.2);
  { const b = new Batch(), black = M("srLoco", "#26262c"), red = M("srLocoRed", "#8a2a24"), brass = M("srBrass", "#c9a23a"), car = lam("srCarSide", () => ({ map: rep(boardsTex("car", "#6a3a26"), 0.4, 0.4) })), roofM = M("srCarRoof", "#eef2f8");
    b.add(new THREE.CylinderGeometry(0.85, 0.85, 6, 18).rotateX(Math.PI / 2).translate(0, 2.25, 1.5), black); b.add(new THREE.CylinderGeometry(0.3, 0.22, 1.5, 12).translate(0, 3.6, 3.8), black); b.add(new THREE.CylinderGeometry(0.5, 0.3, 0.45, 12).translate(0, 4.5, 3.8), black);
    b.add(new THREE.SphereGeometry(0.44, 12, 8).translate(0, 3.1, 2.2), brass); b.add(B(-1.4, 1.2, -2.6, 1.4, 4.0, 0.2), black); b.add(B(-1.55, 4.0, -2.8, 1.55, 4.15, 0.4), black);
    b.add(B(-1.1, 0.9, -2.8, 1.1, 1.2, 4.8), red); for (let k = 0; k < 6; k++) b.add(rod(V(-0.9 + k * 0.36, 1.0, 4.8), V(-0.3 + k * 0.12, 0.15, 5.6), 0.05, 4), red);
    for (const z of [0.2, 1.8, 3.4]) for (const s of [-0.85, 0.85]) b.add(new THREE.CylinderGeometry(0.8, 0.8, 0.14, 18).rotateZ(Math.PI / 2).translate(s, 0.8, z), M("srWheel", "#4a4a50"));
    b.add(B(-1.3, 0.9, -8, 1.3, 2.6, -3.2), black); b.add(B(-1.3, 2.6, -7.9, 1.3, 3.1, -3.3), M("srSnowLoad", "#eef2f8"));
    b.add(B(-1.4, 0.95, -22, 1.4, 3.6, -8.8, 2), car); b.add(B(-1.6, 3.6, -22.2, 1.6, 3.85, -8.6), roofM); b.add(B(-1.43, 1.2, -16.4, -1.41, 3.2, -14.4), M("srCarDoor", "#3a2418"));
    for (const z of [-20.5, -19.2, -11.6, -10.3, -7.2, -4.4]) for (const s of [-0.85, 0.85]) b.add(new THREE.CylinderGeometry(0.42, 0.42, 0.14, 14).rotateZ(Math.PI / 2).translate(s, 0.42, z), M("srWheel", "#4a4a50"));
    b.build(train, true); head.position.set(0, 3.2, 5.0); train.add(head); const hg = glow(new THREE.Color(1.6, 1.3, 0.8), 2.2); hg.position.set(0, 3.2, 5.0); train.add(hg);
    train.position.set(ox + RAIL_X, DEPOT[1] + 0.28, DEPOT[2]); shadowAll(train); G.add(train); }
  // the telegraph line along the far bank (the Army's line up the Yukon)
  { const b = new Batch(), pm = M("srPole", "#4a3a2c"), wire = M("srWire", "#1a1a1e"); let prev: THREE.Vector3[] | null = null;
    for (let z = -480; z < 1300; z += 46) { const x = riverX(z) - RIVER_W - 16, y = trailY(x, z); b.add(new THREE.CylinderGeometry(0.11, 0.14, 7.2, 7).translate(ox + x, y + 3.5, z), pm); b.add(B(ox + x - 0.9, y + 6.6, z - 0.07, ox + x + 0.9, y + 6.75, z + 0.07), pm);
      const tops = [V(ox + x - 0.7, y + 6.8, z), V(ox + x + 0.7, y + 6.8, z)]; if (prev) tops.forEach((t, k) => b.add(rod(prev![k], t, 0.014, 4), wire)); prev = tops; }
    b.build(G, true); }
  // far hills to every side (faceted, snow on the ledges, fading in the fog)
  mountain(G, "srTrailHills", ox, 0, 1700, 2600, 140, 41, 0.12, 0.7, "#6a6a70");
  { const m = mountain(G, "srTrailHillsB", ox, 0, -1100, 2600, 110, 43, 0.12, 0.7, "#6a6a70"); m.rock.rotation.y = Math.PI; m.rock.position.z = -1100 * 2; }
  const sk = skies(G, ["night", "storm", "dawn", "day", "dusk"], ox, 400);
  const motes = dustMotes(V(ox, 3, 300), V(400, 8, 600), 300, new THREE.Color(1, 1, 1), 0.06, 0.5); G.add(motes.points);
  noInk(G);
  return { group: G, skies: sk, train, chimney, lamps, rhLamp, head, motes, drift: (t) => motes.drift(t) };
}

// =====================================================================================================================
/** pressure ice: a line of snow hummocks with angular slabs of ice heaved up out of them, each one sunk into the snow.
 *  Never boxes: loose bricks of one size, textured bright blue and lying on top of the snow, read as toy blocks, not as a
 *  frozen sea (Daniel, Dec 2, from the posted Short). The slabs are irregular blades, pale, and stand IN the hummocks. */
export type Rubble = { x: number; y: number; z: number; s: number; a: number };
export const iceRubble = (G: THREE.Object3D, key: string, at: Rubble[]) => {
  const snow: { g: THREE.BufferGeometry; m: THREE.Matrix4; tint?: number }[] = [], ice: typeof snow = [], Q = (x: number, y: number, z: number) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z));
  at.forEach((q, i) => { const r = (0.8 + 0.8 * rr(i * 3 + 1)) * q.s;
    snow.push({ g: rockGeo(r, 100 + (i % 17), 1, 0.5), m: new THREE.Matrix4().compose(V(q.x, q.y - r * 0.1, q.z), Q(0, q.a + (rr(i) - 0.5) * 0.7, 0), V(1.9, 1, 1.0)), tint: 0.96 + 0.08 * rr(i + 4) });
    const n = rr(i * 7 + 2) > 0.3 ? (rr(i * 5) > 0.55 ? 2 : 1) : 0;
    for (let k = 0; k < n; k++) { const h = (0.6 + 1.5 * rr(i * 11 + k) * rr(i + k * 3)) * q.s;
      ice.push({ g: rockGeo(1, 200 + ((i * 3 + k) % 23), 0, 1), m: new THREE.Matrix4().compose(V(q.x + (rr(i + k * 13) - 0.5) * 1.6 * q.s, q.y + h * 0.3, q.z + (rr(i * 2 + k) - 0.5) * 0.9 * q.s), Q((rr(i + k) - 0.5) * 0.9, rr(i * 3 + k) * 6.28, (rr(i * 9 + k) - 0.5) * 0.9), V(h * 0.8, h, h * 0.24)), tint: 0.9 + 0.2 * rr(i + k) }); } });
  const sm = new THREE.Mesh(mergeFacets(snow), lam(key + "S", () => ({ color: "#f6f8fc", vertexColors: true, flatShading: true }))), im = new THREE.Mesh(mergeFacets(ice), lam(key + "I", () => ({ color: "#bcdcea", emissive: "#16303c", vertexColors: true, flatShading: true })));
  for (const m of [sm, im]) { m.castShadow = m.receiveShadow = true; G.add(m); }
};
export type Floe = { mesh: THREE.Mesh; base: THREE.Vector3; dir: THREE.Vector3; spin: number };
export type SoundSet = { group: THREE.Group; skies: Skies; floes: Floe[]; water: THREE.Mesh; shelter: THREE.Vector3; lamp: THREE.PointLight; drift: (t: number) => void };
export function buildSound(): SoundSet {
  const G = new THREE.Group(), ox = SET.sound[0], { x0, x1, z0, z1, cell } = FLOES;
  const inFloe = (x: number, z: number) => x > x0 + 1 && x < x1 - 1 && z > z0 + 1 && z < z1 - 1;
  const Y = (x: number, z: number) => { const lx = x - ox; return inFloe(lx, z) ? -2.5 : soundY(lx, z); };
  snowGround(G, "srSoundSnow", ox - 1600, ox + 1600, -1100, 1500, 6, Y, (x, z) => (z < SHORE_Z - 20 ? [0.94, 0.98, 1.04] : [1, 1, 1]));
  // open water under the floes (and showing through when they part): dark, slowly moving
  const water = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0 + 600, z1 - z0 + 600, 80, 80).rotateX(-Math.PI / 2), lam("srSea", () => ({ color: "#16303e", emissive: "#06121a" })));
  water.position.set(ox + (x0 + x1) / 2, -0.35, (z0 + z1) / 2); water.receiveShadow = true; G.add(water);
  // the floe field the crossing runs over: irregular plates of sea ice, each with snow on top and blue-green sides
  const floes: Floe[] = [], top = lam("srFloeTop", () => ({ map: rep(iceTex(), 0.05, 0.05) })), side = lam("srFloeSide", () => ({ map: iceEdgeTex() }));
  { const nx = Math.round((x1 - x0) / cell), nz = Math.round((z1 - z0) / cell), J = (i: number, j: number): [number, number] => [x0 + i * cell + (i > 0 && i < nx ? (rr(i * 31 + j * 7) - 0.5) * cell * 0.5 : 0), z0 + j * cell + (j > 0 && j < nz ? (rr(i * 13 + j * 29) - 0.5) * cell * 0.5 : 0)];
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
      const c = [J(i, j), J(i + 1, j), J(i + 1, j + 1), J(i, j + 1)], cx = c.reduce((s, q) => s + q[0], 0) / 4, cz = c.reduce((s, q) => s + q[1], 0) / 4;
      // ragged edges: each side broken into a few jittered points
      const pts: THREE.Vector2[] = [];
      for (let k = 0; k < 4; k++) { const a = c[k], b = c[(k + 1) % 4]; for (let s = 0; s < 3; s++) { const u = s / 3, jj = s ? (rr(i * 97 + j * 53 + k * 7 + s) - 0.5) * 2.2 : 0; pts.push(new THREE.Vector2(a[0] + (b[0] - a[0]) * u - cx + jj, -(a[1] + (b[1] - a[1]) * u - cz) + jj * 0.6)); } }
      const geo = new THREE.ExtrudeGeometry(new THREE.Shape(pts), { depth: 0.7, bevelEnabled: true, bevelThickness: 0.12, bevelSize: 0.18, bevelSegments: 1 }); geo.rotateX(-Math.PI / 2); geo.translate(0, -0.6, 0);
      // UVs on the top in metres
      const p = geo.attributes.position as THREE.BufferAttribute, uv = geo.attributes.uv as THREE.BufferAttribute; for (let q = 0; q < p.count; q++) uv.setXY(q, (p.getX(q) + cx) / 1, (p.getZ(q) + cz) / 1);
      const mesh = new THREE.Mesh(geo, [top, side]); mesh.position.set(ox + cx, 0.06 + 0.04 * rr(i + j * 3), cz); mesh.receiveShadow = true; mesh.castShadow = true; G.add(mesh);
      // breakup: the floes nearest the open sea (the -x side, the Bering) go first and furthest
      const away = V(-(0.6 + 0.8 * rr(i * 5 + j)), 0, (rr(i + j * 11) - 0.5) * 0.9).normalize().multiplyScalar(18 + 60 * rr(i * 3 + j * 17) + (x1 - cx) * 0.18);
      floes.push({ mesh, base: mesh.position.clone(), dir: away, spin: (rr(i * 7 + j) - 0.5) * 0.6 }); } }
  // pressure ridges: long lines of heaved-up ice (off the crossing line, and one low one across it)
  { const at: Rubble[] = [];
    const ridge = (xa: number, za: number, xb: number, zb: number, h: number, seed: number) => { const L = Math.hypot(xb - xa, zb - za), n = Math.round(L / 2.2), a0 = Math.atan2(-(zb - za), xb - xa);
      for (let k = 0; k < n; k++) { const u = k / n, x = xa + (xb - xa) * u + (rr(k * 7 + seed) - 0.5) * 1.6, z = za + (zb - za) * u + (rr(k * 5 + seed) - 0.5) * 1.6; at.push({ x: ox + x, y: soundY(x, z), z, s: (h / 2.6) * (0.7 + 0.6 * rr(seed + k)), a: a0 }); } };
    ridge(-600, 40, -190, 120, 2.6, 1); ridge(190, 160, 700, 60, 3.0, 2); ridge(-700, 560, -190, 590, 2.4, 3); ridge(190, 600, 800, 540, 2.2, 4); ridge(-500, -330, -60, -310, 2.8, 5); ridge(-900, 300, -400, 360, 2.0, 6);
    iceRubble(G, "srRidge", at); }
  // the far shore: spruce on the slope, the shelter cabin at Isaac's Point on a level spot by the shore
  const sx0 = soundX(SHORE_Z + 70) + 34, shelter = V(ox + sx0, soundY(sx0, SHORE_Z + 70), SHORE_Z + 70);
  { const at: { x: number; y: number; z: number; h: number; s: number }[] = [];
    for (let i = 0; i < 2600; i++) { const x = -900 + rr(i + 3) * 1800, z = SHORE_Z + 60 + rr(i + 5) * 700; if (Math.abs(x - soundX(z)) < 16 || shelter.distanceTo(V(ox + x, shelter.y, z)) < 22) continue; at.push({ x: ox + x, y: soundY(x, z), z, h: 5 + 7 * rr(i + 7), s: 0.8 + 0.4 * rr(i + 9) }); }
    spruces(G, at, "srShoreSpruce"); }
  const lamp = new THREE.PointLight("#ffb860", 0, 14, 1.5);
  { // level ground under the shelter: a small terrace
    const tg = new THREE.Mesh(new THREE.CircleGeometry(9, 24).rotateX(-Math.PI / 2), lam("srSoundSnowT", () => ({ map: snowTex("srSoundSnowT") }))); tg.position.copy(shelter).add(V(0, 0.04, 0)); tg.receiveShadow = true; G.add(tg);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(9, 10, 6, 24), lam("srSoundSnowT", () => ({ map: snowTex("srSoundSnowT") }))); base.position.copy(shelter).add(V(0, -3, 0)); G.add(base);
    cabin(G, shelter.x, shelter.y, shelter.z, 5, 4.5, 2.2, null, "srShelter"); lamp.position.copy(shelter).add(V(-1.4, 1.3, -2.6)); G.add(lamp); }
  mountain(G, "srSoundHills", ox, 40, 1700, 3400, 160, 51, 0.1, 0.8, "#5e6068");
  const sk = skies(G, ["night", "storm", "dusk", "day"], ox, 300, 2800);
  noInk(G);
  for (const f of floes) f.mesh.layers.set(NOINK);
  return { group: G, skies: sk, floes, water, shelter, lamp, drift: (t) => { water.position.y = -0.35 + 0.06 * Math.sin(t * 0.8); } };
}

// =====================================================================================================================
export type NomeSet = { group: THREE.Group; skies: Skies; lit: THREE.Group; dayWins: THREE.Mesh[]; fronts: Record<string, V3>; plane: THREE.Group; camera: THREE.Group; lamps: THREE.PointLight[]; signs: THREE.Group; drift: (t: number) => void };
const FRONTS: [number, number, string, string | null][] = [
  // [side (+1 = +x, screen left), length along z, wall colour, sign]
  [1, 10, "#b8a07a", "NOME NUGGET"], [1, 12, "#8a9aa8", "GENERAL STORE"], [1, 9, "#c8b490", null], [1, 14, "#a86a4a", "HOTEL"], [1, 10, "#7a8a6a", "BAKERY"], [1, 12, "#b0a088", "HARDWARE"], [1, 10, "#8a7a9a", null], [1, 12, "#c0a070", "DRUGS"], [1, 9, "#9a8a6a", null], [1, 12, "#a89878", "MEAT MARKET"], [1, 10, "#8aa0a8", null],
  [-1, 12, "#c8bca4", "HOSPITAL"], [-1, 11, "#9a7a5a", "BANK"], [-1, 9, "#7a8a9a", null], [-1, 13, "#b08a62", "TELEGRAPH"], [-1, 10, "#a8b098", "CAFE"], [-1, 12, "#8a6a5a", "DRY GOODS"], [-1, 10, "#b8a888", null], [-1, 12, "#7a9a8a", "JEWELER"], [-1, 9, "#a88a6a", null], [-1, 12, "#988a7a", "OUTFITTER"], [-1, 10, "#b0a090", null],
];
export function buildNome(): NomeSet {
  const G = new THREE.Group(), ox = SET.nome[0], lit = new THREE.Group(), signs = new THREE.Group(), dayWins: THREE.Mesh[] = []; G.add(lit, signs);
  snowGround(G, "srNomeSnow", ox - 160, ox + 160, -320, 420, 1.6, (x, z) => nomeY(x - ox, z));
  // the trodden street: runner tracks and paw prints down the middle
  { const m = new THREE.Mesh(new THREE.PlaneGeometry(STREET_W * 1.6, SEA_Z + 300).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ map: rep(trailTex(), 3, 18), transparent: true, depthWrite: false, opacity: 0.8 })); m.position.set(ox, 0.06, (SEA_Z - 300) / 2); m.receiveShadow = true; m.renderOrder = 1; G.add(m); }
  const b = new Batch(), walk = lam("srWalk", () => ({ map: planksHD(), color: "#8a7258" })), trim = M("srTrimW", "#efe8dc"), roofSnow = M("srRoofSnow", "#eef2f8"), dark = M("srDoorDk", "#3a2a22");
  const lamps: THREE.PointLight[] = [];
  // board walks both sides, snowbanks along the street's edge
  for (const s of [-1, 1]) { b.add(B(ox + s * STREET_W, 0, -300, ox + s * (STREET_W + WALK), 0.4, SEA_Z - 6), walk);
    for (let z = -290; z < SEA_Z - 10; z += 4.5) { const bank = new THREE.SphereGeometry(1.0 + 0.5 * rr(z), 10, 6, 0, Math.PI * 2, 0, Math.PI / 2); bank.scale(0.9, 0.55 + 0.2 * rr(z + 3), 2.6); b.add(bank, roofSnow, M4(ox + s * (STREET_W - 0.6), 0, z)); } }
  // the buildings: false fronts on each side, a door, windows (lit at night, see `lit`), a sign over the walk
  const fronts: Record<string, V3> = {};
  for (const s of [-1, 1]) { let z = -150; const row = FRONTS.filter((f) => f[0] === s), all = [...row, ...row.map((r2) => [r2[0], r2[1], r2[2], null] as typeof r2)];
    for (const [side, len, col, sign] of all) { void side; if (z > SEA_Z - 22) break;
      const x0 = STREET_W + WALK, h = 4.2 + 2.6 * rr(z), fh = h + 1.4 + 1.2 * rr(z + 1), d = 9, wall = lam("srFront_" + col, () => ({ map: rep(boardsTex(col, col), 0.4, 0.4) }));
      const hosp = sign === "HOSPITAL", H2 = hosp ? 7.4 : h, F2 = hosp ? 8.6 : fh;
      b.add(B(ox + s * x0, 0, z + 0.3, ox + s * (x0 + d), H2, z + len - 0.3, 2), wall);
      b.add(B(ox + s * x0, H2, z + 0.3, ox + s * (x0 + 0.25), F2, z + len - 0.3, 2), wall);           // the false front
      b.add(B(ox + s * (x0 - 0.05), F2, z + 0.1, ox + s * (x0 + 0.35), F2 + 0.25, z + len - 0.1), trim);
      b.add(B(ox + s * (x0 + 0.3), H2, z + 0.3, ox + s * (x0 + d), H2 + 0.35, z + len - 0.3), roofSnow);
      b.add(B(ox + s * (x0 - 0.04), 0.4, z + len / 2 - 0.55, ox + s * (x0 - 0.01), 2.5, z + len / 2 + 0.55), dark);
      const wins = hosp ? [[z + 2, 1.6], [z + len - 2, 1.6], [z + 2, 4.9], [z + len / 2, 4.9], [z + len - 2, 4.9]] : [[z + 2, 1.6], [z + len - 2, 1.6], ...(H2 > 5.4 ? [[z + len / 2, 4.2]] : [])];
      for (const [wz, wy] of wins) { const isLit = rr(wz * 3 + s) > 0.35 || hosp; const w = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.5), new THREE.MeshBasicMaterial({ map: winTex(isLit) })); w.rotation.y = s > 0 ? -Math.PI / 2 : Math.PI / 2; w.position.set(ox + s * (x0 - 0.02), wy, wz); (isLit ? lit : G).add(w);
        if (!isLit) continue; const dw = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.5), new THREE.MeshLambertMaterial({ map: winTex(false) })); dw.rotation.copy(w.rotation); dw.position.copy(w.position); dayWins.push(dw); G.add(dw); }
      if (sign) fronts[sign] = [ox + s * (STREET_W + WALK), 0.4, z + len / 2];
      if (sign) { const sw = Math.min(len - 1.2, 9), sm = new THREE.Mesh(new THREE.PlaneGeometry(sw, sw / 4.5), new THREE.MeshLambertMaterial({ map: signTex(sign, hosp ? "#7a2a26" : "#2a3a4a", "#f4ead0", 4.5) })); sm.rotation.y = s > 0 ? -Math.PI / 2 : Math.PI / 2; sm.position.set(ox + s * (x0 - 0.06), Math.min(F2 - 1.0, H2 + 0.6), z + len / 2); signs.add(sm); }
      z += len; } }
  // street lamps (electric, on wooden poles) and the telegraph poles with their wires
  { const pm = M("srPole", "#4a3a2c"), wire = M("srWire", "#1a1a1e"); let prev: THREE.Vector3[] | null = null;
    for (let z = -150; z < SEA_Z - 10; z += 28) { const x = ox - (STREET_W + 0.4); b.add(new THREE.CylinderGeometry(0.12, 0.15, 8, 7).translate(x, 4, z), pm); b.add(B(x - 1.0, 7.5, z - 0.07, x + 1.0, 7.65, z + 0.07), pm);
      const tops = [V(x - 0.8, 7.7, z), V(x + 0.8, 7.7, z)]; if (prev) tops.forEach((t, k) => b.add(rod(prev![k], t, 0.014, 4), wire)); prev = tops;
      // a lamp hung from an arm over the street every other pole
      if (Math.round((z + 260) / 28) % 2 === 0) { b.add(rod(V(x, 6.6, z), V(x + 2.4, 6.6, z), 0.04, 5), pm); const l = new THREE.PointLight("#ffd8a0", 0, 22, 1.3); l.position.set(x + 2.4, 6.1, z); G.add(l); lamps.push(l); flame(G, V(x + 2.4, 6.2, z), 0.08); const c = lightCone(2.6, 6, new THREE.Color(1, 0.86, 0.6), 0.16); c.position.set(x + 2.4, 6.2, z); lit.add(c); } } }
  b.build(G, true);
  // the frozen Bering Sea at the end of the street: rough shore ice; Anvil Mountain far behind the town (the -z end)
  { // the pack ice: pans of bare ice and dark frozen cracks painted over the snow, then lines of pressure ice that wander
    // roughly along the shore, smaller and closer together toward the horizon
    const pk = new THREE.Mesh(new THREE.PlaneGeometry(900, 420).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ map: rep(packIceTex(), 9, 4.2), transparent: true, depthWrite: false })); pk.position.set(ox, -1.12, SEA_Z + 16 + 210); pk.receiveShadow = true; pk.renderOrder = 1; G.add(pk);
    const at: Rubble[] = [], ROWS = [30, 47, 74, 116, 180, 270];
    ROWS.forEach((R, row) => { const sc = 1 + row * 0.3, step = 3.4 * sc; for (let x = -330; x < 330; x += step) { const k = Math.round(x * 3 + row * 977); if (rr(k) > 0.78) { x += step * 2; continue; }
      const z = SEA_Z + R + 7 * sc * Math.sin(x * 0.021 / sc + row * 2.1) + (rr(k * 3) - 0.5) * 3 * sc; at.push({ x: ox + x + (rr(k + 1) - 0.5) * 2, y: -1.2, z, s: sc * (0.7 + 0.6 * rr(k * 7)), a: 0.15 * Math.cos(x * 0.021 / sc + row * 2.1) }); } });
    iceRubble(G, "srRidgeN", at);
    // what says "sea" at the end of the street: a jetty on piles running out over the ice, and a dory hauled up and turned over
    const jb = new Batch(), wd = lam("srJetty", () => ({ map: planksHD(), color: "#6a5240" })), dk = M("srJettyDk", "#3e3028"), sn = M("srJettySnow", "#f2f5fa"), jx = -9.6, jw = 3.0, jz0 = SEA_Z - 6, jz1 = SEA_Z + 36, jy = 0.5;
    jb.add(B(ox + jx, jy - 0.16, jz0, ox + jx + jw, jy, jz1, 1), wd); jb.add(B(ox + jx + 0.25, jy, jz0 + 4, ox + jx + jw - 0.25, jy + 0.07, jz1 - 0.3), sn);
    for (let z = jz0 + 2; z <= jz1; z += 4) { for (const dx of [0.15, jw - 0.15]) jb.add(new THREE.CylinderGeometry(0.16, 0.19, jy + 2.0, 7).translate(ox + jx + dx, (jy - 2.0) / 2 - 0.08, z), dk); jb.add(B(ox + jx, jy - 0.5, z - 0.08, ox + jx + jw, jy - 0.34, z + 0.08), dk);
      if (z + 4 <= jz1) jb.add(rod(V(ox + jx + 0.15, jy - 0.3, z), V(ox + jx + 0.15, -1.1, z + 4), 0.05, 5), dk); }
    for (const z of [jz1 - 0.3, jz1 - 14]) jb.add(new THREE.CylinderGeometry(0.2, 0.22, 1.5, 8).translate(ox + jx + jw - 0.2, jy + 0.6, z), dk);   // mooring posts
    const hull = new THREE.SphereGeometry(1, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2); hull.scale(0.85, 0.7, 2.5);
    jb.add(hull, M("srDory", "#2f5a4c"), new THREE.Matrix4().makeRotationY(0.5).setPosition(ox + 9.5, -0.62, SEA_Z + 8)); jb.add(B(-0.05, 0.62, -2.3, 0.05, 0.76, 2.3), dk, new THREE.Matrix4().makeRotationY(0.5).setPosition(ox + 9.5, -0.62, SEA_Z + 8));
    const cap = new THREE.SphereGeometry(1, 12, 6, 0, Math.PI * 2, 0, Math.PI / 3.2); cap.scale(0.6, 0.5, 2.0); jb.add(cap, sn, new THREE.Matrix4().makeRotationY(0.5).setPosition(ox + 9.5, -0.36, SEA_Z + 8));
    jb.build(G, true); }
  { const m = mountain(G, "srNomeHills", ox, 0, -1200, 2600, 220, 61, 0.1, 0.85, "#6a6a70"); m.rock.rotation.y = Math.PI; m.rock.position.set(2 * ox, 0, -2400); }
  // a biplane taken apart for the winter on the beach ice past the end of the street: fuselage on trestles, the wings
  // stacked against a crate, the propeller off; and a press photographer's camera on its tripod (posed per shot)
  const plane = new THREE.Group(), camera = new THREE.Group();
  { // colours that stand off the snow (a pale tan plane on white snow under a warm sun vanished: Daniel, Dec 2): a red
    // fuselage on its own wheels, yellow wings with dark ribs stacked on edge against a crate, the propeller leaned beside them
    const b2 = new Batch(), red = M("srPlaneRed", "#a3271e"), yel = M("srPlaneYel", "#d89a1c"), rib = M("srPlaneRib", "#7a4f10"), metal = M("srPlaneMetal", "#3c3f46"), tyre = M("srTyre", "#1c1c20"), hub = M("srHub", "#d8ccb0"), wood2 = lam("srTrestle", () => ({ map: planksHD(), color: "#7a5a3a" })), prop = M("srProp", "#4a2e1a"), snw = M("srSnowOnPlane", "#f2f5fa");
    const fy = 1.55, RZ = (g: THREE.BufferGeometry) => g.rotateZ(Math.PI / 2);
    b2.add(RZ(new THREE.CylinderGeometry(0.62, 0.2, 6.6, 10)).translate(-0.1, fy, 0), red);                         // fuselage, tapering to the tail (-x)
    b2.add(RZ(new THREE.CylinderGeometry(0.66, 0.62, 1.0, 12)).translate(3.7, fy, 0), metal);                       // engine cowl
    b2.add(RZ(new THREE.CylinderGeometry(0.2, 0.3, 0.3, 10)).translate(4.3, fy, 0), hub);                           // the bare propeller shaft
    b2.add(B(1.0, fy + 0.5, -0.36, 2.2, fy + 0.64, 0.36), M("srCockpit", "#1e1a1c")); b2.add(B(2.2, fy + 0.5, -0.34, 2.26, fy + 0.95, 0.34), M("srGlass", "#9ac0d0"));
    b2.add(B(-3.5, fy - 0.1, -0.05, -2.5, fy + 1.15, 0.05), yel); b2.add(B(-3.5, fy - 0.1, -0.06, -3.1, fy + 1.15, 0.06), red); b2.add(B(-3.4, fy, -1.3, -2.6, fy + 0.09, 1.3), yel);  // fin, rudder, tailplane
    for (const z of [-0.95, 0.95]) { b2.add(new THREE.CylinderGeometry(0.42, 0.42, 0.16, 16).rotateX(Math.PI / 2).translate(2.2, 0.42, z), tyre); b2.add(new THREE.CylinderGeometry(0.1, 0.1, 0.2, 10).rotateX(Math.PI / 2).translate(2.2, 0.42, z), red);
      b2.add(rod(V(2.9, fy - 0.4, z * 0.5), V(2.2, 0.42, z), 0.045, 5), metal); b2.add(rod(V(1.5, fy - 0.4, z * 0.5), V(2.2, 0.42, z), 0.045, 5), metal); }
    b2.add(rod(V(2.2, 0.42, -0.95), V(2.2, 0.42, 0.95), 0.04, 5), metal);
    for (const dz of [-0.5, 0.5]) b2.add(rod(V(-2.6, fy - 0.2, 0), V(-2.6, 0, dz), 0.06, 5), wood2); b2.add(B(-2.9, 0, -0.6, -2.3, 0.1, 0.6), wood2);   // the tail on a trestle
    b2.add(B(-3.0, fy + 0.2, -0.3, 0.9, fy + 0.62, 0.3), snw);                                                      // snow along the top
    // the wings: four panels on edge, leaning on the crate; rounded tips, ribs showing on the outer one
    const turn = new THREE.Matrix4().makeRotationY(Math.PI).setPosition(1.2, 0, 0.2), lean = (k: number) => turn.clone().multiply(new THREE.Matrix4().makeRotationX(-1.12 + k * 0.03).setPosition(0.3, 0.08 + k * 0.02, 2.5 + 0.34 * k));   // on the town side of the fuselage, where every camera sees them apart from it
    for (let k = 0; k < 4; k++) { b2.add(B(-2.5, 0, -0.07, 2.5, 1.45, 0.07), yel, lean(k)); for (const sx of [-2.5, 2.5]) b2.add(new THREE.CylinderGeometry(0.725, 0.725, 0.14, 14, 1, false, sx < 0 ? Math.PI : 0, Math.PI).rotateX(Math.PI / 2).translate(sx, 0.725, 0), yel, lean(k)); }
    for (let x = -2.4; x <= 2.41; x += 0.6) b2.add(B(x - 0.03, 0.03, -0.1, x + 0.03, 1.42, -0.07), rib, lean(0));
    b2.add(B(-1.3, 0, 3.7, 1.5, 1.15, 4.9), wood2, turn);                                                                 // the crate they lean on
    // the propeller, off, leaned against the crate's end: two blades and a brass hub
    { const pm = turn.clone().multiply(new THREE.Matrix4().makeRotationZ(0.22).setPosition(2.3, 0, 3.2)); const blade = new THREE.CylinderGeometry(0.2, 0.09, 1.25, 8); blade.scale(1, 1, 0.3);
      b2.add(blade.clone().translate(0, 1.9, 0), prop, pm); b2.add(blade.clone().rotateZ(Math.PI).translate(0, 0.65, 0), prop, pm); b2.add(new THREE.CylinderGeometry(0.16, 0.16, 0.2, 10).rotateX(Math.PI / 2).translate(0, 1.27, 0), M("srBrassC", "#c9a23a"), pm); }
    b2.build(plane, true); plane.position.set(ox + 22, nomeY(22, SEA_Z + 6), SEA_Z + 6); plane.rotation.y = 0.5; shadowAll(plane); G.add(plane);
    const cb = new Batch(), blk = M("srCamBox", "#1e1c20"), brass = M("srBrassC", "#c9a23a");
    for (let k = 0; k < 3; k++) { const a = (k / 3) * Math.PI * 2; cb.add(rod(V(0, 1.25, 0), V(Math.cos(a) * 0.45, 0, Math.sin(a) * 0.45), 0.02, 4), wood2); }
    cb.add(B(-0.22, 1.25, -0.16, 0.22, 1.6, 0.16), blk); cb.add(new THREE.CylinderGeometry(0.07, 0.08, 0.16, 12).rotateX(Math.PI / 2).translate(0, 1.42, -0.24), brass); cb.add(B(-0.18, 1.6, -0.08, 0.18, 1.66, 0.08), blk);
    cb.build(camera, true); shadowAll(camera); camera.visible = false; G.add(camera); }
  const sk = skies(G, ["night", "dawn", "day", "storm"], ox, 0, 2400);
  // the hospital's own lamp over its door
  { const l = new THREE.PointLight("#fff0d0", 0, 12, 1.4); l.position.set(ox + HOSPITAL[0] + 6.4, 3.2, HOSPITAL[2]); G.add(l); lamps.push(l); }
  noInk(G);
  return { group: G, skies: sk, lit, dayWins, fronts, plane, camera, lamps, signs, drift: () => void 0 };
}

// =====================================================================================================================
/** a bare winter tree: trunk, limbs, twigs (recursive rods), dark against the snow */
const bareTree = (b: Batch, m: THREE.Material, x: number, y: number, z: number, h: number, seed: number) => {
  const grow = (a: THREE.Vector3, dir: THREE.Vector3, len: number, r: number, depth: number, k: number) => { const c = a.clone().addScaledVector(dir, len); b.add(rod(a, c, r, 5, r * 0.65), m); if (depth >= 3) return;
    const n = depth === 0 ? 4 : 3; for (let i = 0; i < n; i++) { const t = rr(seed + k * 7 + i), d2 = dir.clone().add(V(Math.cos(t * 6.28 + i * 2) * 0.7, 0.35 + 0.3 * rr(k + i), Math.sin(t * 6.28 + i * 2) * 0.7)).normalize(); grow(c, d2, len * (0.55 + 0.15 * rr(k * 3 + i)), r * 0.6, depth + 1, k * 4 + i + 1); } };
  grow(V(x, y - 0.2, z), V(0, 1, 0), h * 0.4, h * 0.045, 0, 1); };
export type ParkSet = { group: THREE.Group; skies: Skies; statueAt: THREE.Vector3; lamps: THREE.PointLight[]; plaque: THREE.Mesh; drift: (t: number) => void };
export function buildPark(): ParkSet {
  const G = new THREE.Group(), ox = SET.park[0], [rx, , rz] = ROCK;
  snowGround(G, "srParkSnow", ox - 220, ox + 220, -200, 400, 1.5, () => 0);
  const b = new Batch();
  // paths (swept, darker), a low iron rail along them, benches, lamp posts
  const path = lam("srPath", () => ({ color: "#9a9ca4" }));
  b.add(B(ox - 2.2, 0.01, -120, ox + 2.2, 0.04, rz - 6), path); b.add(B(ox - 60, 0.01, rz - 9, ox + 60, 0.04, rz - 5.5), path);
  for (const s of [-1, 1]) for (let z = -110; z < rz - 10; z += 2.4) { b.add(new THREE.CylinderGeometry(0.025, 0.025, 0.6, 5).translate(ox + s * 2.6, 0.3, z), M("srRail2", "#2a2a2e")); b.add(rod(V(ox + s * 2.6, 0.55, z), V(ox + s * 2.6, 0.55, z + 2.4), 0.018, 4), M("srRail2", "#2a2a2e")); }
  for (const [x, z] of [[-5.5, -12], [5.5, -20], [-5.5, -34]] as [number, number][]) { b.add(B(ox + x - 0.9, 0.42, z - 0.25, ox + x + 0.9, 0.5, z + 0.25), lam("srBench", () => ({ map: planksHD(), color: "#3e5a3a" }))); b.add(B(ox + x - 0.9, 0.5, z + 0.22, ox + x + 0.9, 0.95, z + 0.28), lam("srBench", () => ({ map: planksHD(), color: "#3e5a3a" }))); for (const dx of [-0.75, 0.75]) b.add(B(ox + x + dx - 0.05, 0, z - 0.25, ox + x + dx + 0.05, 0.45, z + 0.25), M("srRail2", "#2a2a2e")); }
  const lamps: THREE.PointLight[] = [];
  for (const [x, z] of [[-3.8, -4], [3.8, -16], [-3.8, -40], [7, rz - 3]] as [number, number][]) { b.add(new THREE.CylinderGeometry(0.06, 0.1, 3.6, 8).translate(ox + x, 1.8, z), M("srRail2", "#2a2a2e")); const l = new THREE.PointLight("#ffe2b0", 0, 12, 1.4); l.position.set(ox + x, 3.7, z); G.add(l); lamps.push(l);
    const gl = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 1.4, 1.1) })); gl.position.set(ox + x, 3.8, z); G.add(gl); }
  // the rock: a cluster of grey boulders with a flat top where the bronze dog stands; the plaque on its face
  { const rm = lam("srParkRock", () => ({ map: rockTex("srParkRockT", "#5e5e64"), vertexColors: true, flatShading: true }));
    const parts: { g: THREE.BufferGeometry; m: THREE.Matrix4 }[] = [{ g: rockGeo(1.5, 11, 2, 0.75), m: M4(ox + rx, 0.55, rz, 0.3, 1.15, 1.05) }, { g: rockGeo(1.0, 12, 1, 0.7), m: M4(ox + rx + 1.5, 0.35, rz + 0.8, 1.1) }, { g: rockGeo(0.9, 13, 1, 0.7), m: M4(ox + rx - 1.6, 0.3, rz + 0.5, 2.1) }];
    const rk = new THREE.Mesh(mergeFacets(parts), rm); rk.castShadow = rk.receiveShadow = true; G.add(rk);
    // the cap and the loose stones as their own meshes (merged into the shared batch they drew black)
    const rp = lam("srParkRockP2", () => ({ color: "#74747c", flatShading: true }));
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.1, 0.3, 12), rp); cap.position.set(ox + rx, ROCK_TOP - 0.15, rz); cap.castShadow = cap.receiveShadow = true; G.add(cap);
    for (let i = 0; i < 24; i++) { const a = rr(i) * 6.28, d = 2.2 + 1.6 * rr(i + 3), st = new THREE.Mesh(rockGeo(0.25 + 0.3 * rr(i + 5), 20 + i, 0, 0.7), rp); st.position.set(ox + rx + Math.cos(a) * d, 0.05, rz + Math.sin(a) * d); st.castShadow = st.receiveShadow = true; G.add(st); } }
  const plaque = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.7), new THREE.MeshLambertMaterial({ map: signTex("BALTO", "#5a4a36", "#e8c878", 1.6) })); plaque.rotation.y = Math.PI; plaque.rotation.x = -0.25; plaque.position.set(ox + rx, 0.85, rz - 1.72); G.add(plaque);
  // bare trees round the lawn, not on the paths or the rock (keep-clear circles)
  { const tm = M("srBareTree", "#3a3230"); for (let i = 0; i < 70; i++) { const x = (rr(i + 1) - 0.5) * 300, z = -150 + rr(i + 2) * 420; if (Math.abs(x) < 9 || Math.hypot(x - rx, z - rz) < 20 || Math.abs(z - rz + 7) < 6) continue; bareTree(b, tm, ox + x, 0, z, 9 + 7 * rr(i + 3), i * 11); } }
  b.build(G, true);
  // the skyline beyond the park's trees
  for (const [z, w, y] of [[260, 900, 0], [300, 1200, 0]] as [number, number, number][]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w / 4), new THREE.MeshBasicMaterial({ map: skylineTex(), transparent: true, fog: true, depthWrite: false })); m.rotation.y = Math.PI; m.position.set(ox, y + w / 8 - 4, z); m.renderOrder = -4; G.add(m); }
  const sk = skies(G, ["city", "day"], ox, 0, 1400);
  noInk(G);
  return { group: G, skies: sk, statueAt: V(ox + rx, ROCK_TOP, rz), lamps, plaque, drift: () => void 0 };
}

// =====================================================================================================================
export type RoomKind = "ward" | "wire" | "news" | "road" | "museum" | "show";
export type RoomSet = { group: THREE.Group; dress: Record<RoomKind, THREE.Group>; board: THREE.MeshLambertMaterial; boardTex: Record<Page, THREE.Texture>;
  lamp: THREE.PointLight; win: THREE.PointLight; stove: THREE.PointLight; stoveGlow: THREE.Mesh; caseLight: THREE.PointLight; dust: ReturnType<typeof dustMotes>; drift: (t: number) => void };
export function buildRoom(): RoomSet {
  const G = new THREE.Group(), ox = SET.room[0], { w, z0, z1, h } = ROOM;
  const dress = { ward: new THREE.Group(), wire: new THREE.Group(), news: new THREE.Group(), road: new THREE.Group(), museum: new THREE.Group(), show: new THREE.Group() } as Record<RoomKind, THREE.Group>; for (const g of Object.values(dress)) G.add(g);
  const floorM = lam("srRmFloor", () => ({ map: planksHD(), color: "#7a6048" })), wood = lam("srRmWood", () => ({ map: planksHD(), color: "#6a4a30" })), dark = lam("srRmDark", () => ({ map: planksHD(), color: "#3a2a20" }));
  const walls = (bb: Batch, wallM: THREE.Material, ceil: THREE.Material, fl: THREE.Material = floorM, hh = h, window = true) => { bb.add(B(ox - w, -0.1, z0, ox + w, 0, z1, 2), fl); bb.add(B(ox - w, hh, z0, ox + w, hh + 0.1, z1), ceil); bb.add(B(ox - w, 0, z1, ox + w, hh, z1 + 0.15, 2), wallM);
    // the +x wall whole; the -x wall (screen right) with a window opening onto the night
    bb.add(B(ox + w, 0, z0, ox + w + 0.15, hh, z1, 2), wallM);
    if (window) { bb.add(B(ox - w - 0.15, 0, z0, ox - w, 1.0, z1, 2), wallM); bb.add(B(ox - w - 0.15, 2.2, z0, ox - w, hh, z1, 2), wallM); bb.add(B(ox - w - 0.15, 1.0, z0, ox - w, 2.2, -0.6, 2), wallM); bb.add(B(ox - w - 0.15, 1.0, 0.8, ox - w, 2.2, z1, 2), wallM); }
    else bb.add(B(ox - w - 0.15, 0, z0, ox - w, hh, z1, 2), wallM);
    bb.add(B(ox - w, 0, z0 - 0.15, ox + w, hh, z0), wallM); };
  const view = new THREE.MeshBasicMaterial({ map: srSkyTex("night"), fog: false });
  const winView = (S: THREE.Group) => { const v = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.4), view); v.rotation.y = Math.PI / 2; v.position.set(ox - w - 0.6, 1.6, 0.1); S.add(v); const sn = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.12, 1.5), M("srSill", "#eef2f8")); sn.position.set(ox - w - 0.1, 1.04, 0.1); S.add(sn); };
  const boardTx = { telegram: boardTex("telegram"), route: boardTex("route"), paper: boardTex("paper"), togo: boardTex("togo"), balto: boardTex("balto"), show: boardTex("show"), crate: boardTex("crate"), bones: boardTex("bones") } as Record<Page, THREE.Texture>;
  const board = new THREE.MeshLambertMaterial({ map: boardTx.telegram });
  const frame = (sb: Batch, m: THREE.Material) => sb.add(B(ox + MAP.x - MAP.w / 2 - 0.08, MAP.y - MAP.h / 2 - 0.08, z1 - 0.1, ox + MAP.x + MAP.w / 2 + 0.08, MAP.y + MAP.h / 2 + 0.08, z1 - 0.03), m);
  const iron = M("srIronR", "#2e2c34");
  // ---- the hospital ward: two iron beds, a medicine cabinet with vials, a hanging electric lamp, the night window ----
  { const S = dress.ward, sb = new Batch(); walls(sb, lam("srWardWall", () => ({ map: planksHD(), color: "#d8cdb6" })), M("srWardCeil", "#e8e2d4"));
    for (const x of BEDS) { const z = BED_Z; for (const [dx, dz, hh] of [[-0.45, 0.95, 1.0], [0.45, 0.95, 1.0], [-0.45, -0.95, 0.62], [0.45, -0.95, 0.62]]) sb.add(new THREE.CylinderGeometry(0.025, 0.025, hh, 6).translate(ox + x + dx, hh / 2, z + dz), iron);
      sb.add(rod(V(ox + x - 0.45, 0.95, z + 0.95), V(ox + x + 0.45, 0.95, z + 0.95), 0.025), iron); sb.add(B(ox + x - 0.45, 0.4, z - 0.95, ox + x + 0.45, 0.52, z + 0.95), M("srLinen", "#efe9dc"));
      sb.add(B(ox + x - 0.5, 0.36, z - 0.99, ox + x + 0.5, 0.62, z + 0.2), M("srBlanket", "#9fb0c2")); sb.add(B(ox + x - 0.3, 0.52, z + 0.55, ox + x + 0.3, 0.64, z + 0.85), M("srLinen", "#efe9dc")); }
    sb.add(B(ox + 2.6, 0, z1 - 0.5, ox + 3.8, 1.9, z1 - 0.05), dark); sb.add(B(ox + 2.66, 1.0, z1 - 0.5, ox + 3.74, 1.86, z1 - 0.48), M("srGlass", "#9ab4c0", { transparent: true, opacity: 0.35 }));
    for (let k = 0; k < 10; k++) sb.add(new THREE.CylinderGeometry(0.03, 0.03, 0.12, 8).translate(ox + 2.78 + (k % 5) * 0.2, 1.08 + Math.floor(k / 5) * 0.42, z1 - 0.3), M("srVial", "#c88a3a"));
    sb.add(B(ox - 0.9, 0.7, z1 - 0.7, ox + 0.1, 0.76, z1 - 0.1), wood); for (const x of [-0.85, 0.05]) sb.add(B(ox + x - 0.03, 0, z1 - 0.65, ox + x + 0.03, 0.7, z1 - 0.15), wood);
    sb.add(new THREE.CylinderGeometry(0.15, 0.12, 0.08, 12).translate(ox - 0.4, 0.8, z1 - 0.4), M("srBasin", "#e8e4dc"));
    sb.build(S, true); winView(S); }
  // ---- the telegraph office: a counter with the key and sounder, wires running up the wall, a clock, the wall board ----
  { const S = dress.wire, sb = new Batch(); walls(sb, lam("srWireWall", () => ({ map: planksHD(), color: "#b8a88a" })), M("srWireCeil", "#d8d0bc"));
    const [dx, , dz] = DESK; sb.add(B(ox + dx - 0.9, 0.78, dz - 0.4, ox + dx + 0.9, 0.84, dz + 0.4), wood); sb.add(B(ox + dx - 0.9, 0, dz - 0.4, ox + dx + 0.9, 0.78, dz - 0.34), dark);
    sb.add(B(ox + dx - 0.25, 0.84, dz - 0.15, ox + dx + 0.05, 0.88, dz + 0.05), M("srBrassK", "#c9a23a")); sb.add(B(ox + dx + 0.25, 0.84, dz, ox + dx + 0.5, 1.0, dz + 0.2), M("srBrassK", "#c9a23a"));
    for (let k = 0; k < 4; k++) sb.add(rod(V(ox + dx + 0.4, 0.9, dz + 0.3), V(ox + dx + 0.4 + k * 0.15, h, z1 - 0.05), 0.008, 4), M("srWire", "#1a1a1e"));
    sb.add(new THREE.CylinderGeometry(0.28, 0.28, 0.06, 20).rotateX(Math.PI / 2).translate(ox + 2.6, 2.1, z1 - 0.04), M("srClock", "#efe8d8"));
    frame(sb, dark); sb.build(S, true); winView(S); }
  // ---- a newspaper office (1925): desk, a typewriter, stacked papers, the wall board ----
  { const S = dress.news, sb = new Batch(); walls(sb, lam("srNewsWall", () => ({ map: planksHD(), color: "#a89878" })), M("srCeilN", "#d8d0bc"), floorM, h, false);
    const [dx, , dz] = DESK; sb.add(B(ox + dx - 0.8, 0.74, dz - 0.4, ox + dx + 0.8, 0.8, dz + 0.4), wood); sb.add(B(ox + dx - 0.75, 0, dz - 0.35, ox + dx - 0.25, 0.74, dz + 0.35), wood); sb.add(B(ox + dx + 0.72, 0, dz - 0.35, ox + dx + 0.78, 0.74, dz + 0.35), wood);
    sb.add(B(ox + dx - 0.25, 0.8, dz - 0.1, ox + dx + 0.25, 0.95, dz + 0.2), M("srTypew", "#1e1e22")); for (let k = 0; k < 6; k++) sb.add(B(ox - 3.6, k * 0.06, z1 - 0.9, ox - 2.8, k * 0.06 + 0.05, z1 - 0.3), M("srPaperStack", "#ece6d4"));
    frame(sb, dark); sb.build(S, true); }
  // ---- the roadhouse inside: log walls, the stove glowing, a bench, snowshoes and a parka on the wall, a lantern ----
  const stoveGlow = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.2), new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 1.3, 0.4), fog: false }));
  { const S = dress.road, sb = new Batch(), logs = lam("srLogIn", () => ({ map: rep(logTex("srLogIn", "#7a5a3a"), 0.4, 0.4) })); walls(sb, logs, lam("srRoadCeil", () => ({ map: planksHD(), color: "#5a4230" })), lam("srRoadFloor", () => ({ map: planksHD(), color: "#6a5040" })), 2.4);
    const [sx, , sz] = STOVE; sb.add(new THREE.CylinderGeometry(0.36, 0.4, 0.8, 16).translate(ox + sx, 0.5, sz), iron); sb.add(new THREE.CylinderGeometry(0.08, 0.08, 1.7, 8).translate(ox + sx, 1.6, sz + 0.1), iron); for (const d of [-0.25, 0.25]) sb.add(B(ox + sx + d - 0.03, 0, sz - 0.03, ox + sx + d + 0.03, 0.12, sz + 0.03), iron);
    sb.add(B(ox + 0.2, 0.42, sz + 0.2, ox + 2.4, 0.5, sz + 0.65), wood); for (const x of [0.35, 2.25]) sb.add(B(ox + x - 0.04, 0, sz + 0.25, ox + x + 0.04, 0.42, sz + 0.6), wood);
    for (const x of [1.1, 2.0]) { const sh = new THREE.TorusGeometry(0.32, 0.03, 6, 16); sh.scale(0.6, 1.3, 1); sb.add(sh.translate(ox + x, 1.5, z1 - 0.05), M("srSnowshoe", "#8a6a48")); }
    sb.add(B(ox + 3.0, 1.0, z1 - 0.18, ox + 3.6, 2.0, z1 - 0.06), M("srParkaHung", "#6a4a32"));
    sb.build(S, true); stoveGlow.rotation.y = Math.PI; stoveGlow.position.set(ox + sx, 0.42, sz - 0.405); S.add(stoveGlow); winView(S); }
  // ---- a museum: white walls, the glass case on a plinth (the mounted dog is posed by the world), a label, a rope ----
  const caseLight = new THREE.PointLight("#fff4e0", 0, 6, 1.3);
  { const S = dress.museum, sb = new Batch(); walls(sb, M("srMusWall", "#e8e4dc"), M("srCeilM", "#f4f2ec"), lam("srMusFloor", () => ({ map: planksHD(), color: "#a89478" })), h, false);
    const [cx, , cz] = CASE; sb.add(B(ox + cx - 0.9, 0, cz - 0.5, ox + cx + 0.9, 0.7, cz + 0.5), M("srPlinth", "#3a3a3e"));
    const glass = M("srCaseGlass", "#cfe2ec", { transparent: true, opacity: 0.16, depthWrite: false });
    sb.add(B(ox + cx - 0.88, 0.7, cz - 0.48, ox + cx + 0.88, 1.85, cz - 0.46), glass); sb.add(B(ox + cx - 0.88, 0.7, cz + 0.46, ox + cx + 0.88, 1.85, cz + 0.48), glass); for (const s of [-1, 1]) sb.add(B(ox + cx + s * 0.88 - 0.01, 0.7, cz - 0.48, ox + cx + s * 0.88 + 0.01, 1.85, cz + 0.48), glass);
    for (const [x, z] of [[-0.88, -0.48], [0.88, -0.48], [-0.88, 0.48], [0.88, 0.48]]) sb.add(B(ox + cx + x - 0.025, 0.7, cz + z - 0.025, ox + cx + x + 0.025, 1.9, cz + z + 0.025), M("srCaseFrame", "#2a2a2e"));
    sb.add(B(ox + cx - 0.9, 1.85, cz - 0.5, ox + cx + 0.9, 1.92, cz + 0.5), M("srCaseFrame", "#2a2a2e"));
    for (const x of [-2.2, 2.4]) { sb.add(new THREE.CylinderGeometry(0.03, 0.03, 0.95, 8).translate(ox + x, 0.475, cz - 1.4), M("srBrass", "#c8a45a")); sb.add(new THREE.CylinderGeometry(0.16, 0.18, 0.04, 12).translate(ox + x, 0.02, cz - 1.4), M("srBrass", "#c8a45a")); }
    sb.add(rod(V(ox - 2.2, 0.9, cz - 1.4), V(ox + 2.4, 0.9, cz - 1.4), 0.025, 6), M("srVelvet", "#8a2a2a"));
    frame(sb, M("srMusFrame", "#3a3a3e")); sb.build(S, true); caseLight.position.set(ox + cx, 2.4, cz - 0.4); G.add(caseLight); }
  // ---- the sideshow: dim brick, straw on the floor, a pen rail, the painted card on the wall ----
  { const S = dress.show, sb = new Batch(); walls(sb, M("srShowWall", "#6a4a3e"), M("srShowCeil", "#3a2a24"), lam("srShowFloor", () => ({ map: planksHD(), color: "#4a3a2e" })), h, false);
    for (let i = 0; i < 70; i++) sb.add(new THREE.BoxGeometry(0.4, 0.015, 0.03).rotateY(rr(i) * 6.28).translate(ox - 1.6 + rr(i + 1) * 3.4, 0.01 + 0.01 * rr(i + 2), 0.6 + rr(i + 3) * 2.4), M("srStraw", "#d8b45a"));
    for (let x = -2.0; x <= 2.0; x += 0.5) sb.add(B(ox + x - 0.03, 0, -0.2, ox + x + 0.03, 0.95, -0.14), wood); sb.add(B(ox - 2.0, 0.9, -0.2, ox + 2.0, 0.96, -0.14), wood);
    frame(sb, M("srShowFrame", "#2a1a14")); sb.build(S, true); }
  for (const k of ["wire", "news", "museum", "show"] as RoomKind[]) { const mp = new THREE.Mesh(new THREE.PlaneGeometry(MAP.w, MAP.h), board); mp.rotation.y = Math.PI; mp.position.set(ox + MAP.x, MAP.y, z1 - 0.11); dress[k].add(mp); }
  const lamp = new THREE.PointLight("#ffe0b0", 0, 9, 1.3); lamp.position.set(ox + 0.2, 2.4, 1.2); G.add(lamp);
  const win = new THREE.PointLight("#b8c8ff", 0, 8, 1.4); win.position.set(ox - w + 0.6, 1.7, 0.1); G.add(win);
  const stove = new THREE.PointLight("#ff8a3a", 0, 6, 1.5); stove.position.set(ox + STOVE[0], 0.7, STOVE[2] - 0.7); G.add(stove);
  // a hanging bulb (ward, office, news, museum) or a lantern (roadhouse, show) at the lamp
  { const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 2.0, 1.6) })); bulb.position.set(ox + 0.2, 2.5, 1.2); G.add(bulb); const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, h - 2.5, 4), iron); cord.position.set(ox + 0.2, 2.5 + (h - 2.5) / 2, 1.2); G.add(cord); }
  const dust = dustMotes(V(ox, 1.3, 0), V(7, 2.2, 7), 140, new THREE.Color(1, 0.92, 0.75), 0.03, 0.4); G.add(dust.points);
  noInk(G);
  return { group: G, dress, board, boardTex: boardTx, lamp, win, stove, stoveGlow, caseLight, dust, drift: (t) => dust.drift(t) };
}
export { M4, rr };
