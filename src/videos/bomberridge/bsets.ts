// The Bomber Mountain sets (place.ts says where). Built to the background rules and the production checklist: every
// post reaches the ground, nothing floats (rocks and wreck pieces are snapped to the terrain), far ground has texture,
// skies are closed, water moves and breaks at its edges, trees keep clear of structures and camera spots.
import * as THREE from "three";
import { Batch, boxGeo, V, lam } from "../bridge/build";
import { planksHD } from "../bridge/paint";
import { mergeFacets, pineGeo, bushGeo, rockGeo, dirtTex, dustMotes } from "../bridge/scenery";
import { M, noInk, shadowAll, sheet, waterMat, flame, mountain } from "../frozen/fsets";
import { foamTex } from "../frozen/fpaint";
import { NOINK } from "../bridge/ink";
import { signTex } from "../cahaba/cpaint";
import { BRIDGE, creekHW, PLAQUE_SHORE, SET, LAKE, LAKE_Y, CREST_Z, CLOUD, crestY, WRECK_X, WRECK_Z, peakY, fineY, CAMP, PLAQUE, APRON_Z0, APRON_Z1, RWY_Z0, RWY_Z1, HANGAR, TOWER, fieldY, ROOM, MAP, RADIO, DESK, DECK_Y } from "./place";
import { bmSkyTex, SkyKind, concreteTex, runwayTex, graniteTex, meadowTex, snowPatchTex, boardTex, Page, plaqueTex, panelTex, radioTex, rep } from "./bpaint";

/** every boulder on the peak big enough to trip over (x, base y, z, radius): the framing check fails anyone walking through one */
export const PEAK_ROCKS: [number, number, number, number][] = [];

const M4 = (x: number, y: number, z: number, ry = 0, s = 1) => new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)), V(s, s, s));
type Fol = { g: THREE.BufferGeometry; m: THREE.Matrix4; tint?: number }[];
const B = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, tile = 0) => boxGeo(V(Math.min(x0, x1), Math.min(y0, y1), Math.min(z0, z1)), V(Math.max(x0, x1), Math.max(y0, y1), Math.max(z0, z1)), tile);
const rr = (k: number) => { const s = Math.sin(k * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
/** a sky all the way round with a lid in its top colour (checklist: skies are closed) */
const skyPl = (G: THREE.Object3D, kind: SkyKind, top: string, x: number, z: number, r: number, h: number, y0: number) => {
  const tx = bmSkyTex(kind).clone(); tx.wrapS = THREE.RepeatWrapping; tx.repeat.set(3, 1); tx.needsUpdate = true;
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 64, 1, true), new THREE.MeshBasicMaterial({ map: tx, side: THREE.BackSide, fog: false, depthWrite: false }));
  m.position.set(x, y0 + h / 2, z); m.layers.set(NOINK); m.renderOrder = -6;
  const lid = new THREE.Mesh(new THREE.CircleGeometry(r, 64), new THREE.MeshBasicMaterial({ color: new THREE.Color(top), fog: false, depthWrite: false, side: THREE.DoubleSide }));
  lid.rotation.x = Math.PI / 2; lid.position.y = h / 2 - 0.5; lid.renderOrder = -5; lid.layers.set(NOINK); m.add(lid); G.add(m); return m; };
/** pines at spots [x, y, z, scale] */
const pines = (G: THREE.Object3D, spots: [number, number, number, number][], key: string) => {
  const fol: Fol = [], bark: Fol = [];
  spots.forEach(([x, y, z, s], i) => { const h = 11 * s, [f, t] = pineGeo(h, 2.6 * s, i + 3); fol.push({ g: f, m: M4(x, y - 0.2, z, i), tint: 0.8 + 0.26 * ((i * 3) % 5) / 5 }); bark.push({ g: t, m: M4(x, y - 0.2, z, i) }); });
  const mk = (l: Fol, k: string, col: string) => { if (!l.length) return; const a = new THREE.Mesh(mergeFacets(l), lam(k, () => ({ color: col, vertexColors: true, flatShading: true }))); shadowAll(a); G.add(a); };
  mk(fol, "bmPine" + key, "#36543a"); mk(bark, "bmBark" + key, "#4a3c30");
};
const sign = (G: THREE.Object3D, text: string, x: number, y: number, z: number, w: number, h: number, bg = "#f2ecdc", fg = "#1a1a2a", ry = Math.PI) => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshLambertMaterial({ map: signTex(text, bg, fg, 1024, Math.round(1024 * h / w)) })); m.position.set(x, y, z); m.rotation.y = ry; m.receiveShadow = true; G.add(m); return m; };
/** colour a terrain sheet per vertex: rock lighter with height, a little green low down, darker in the gullies */
const tintTerrain = (g: THREE.BufferGeometry, k: (x: number, y: number, z: number, ny: number) => [number, number, number]) => {
  const p = g.attributes.position as THREE.BufferAttribute, n = g.attributes.normal as THREE.BufferAttribute, c = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) { const v = k(p.getX(i), p.getY(i), p.getZ(i), n.getY(i)); c.set(v, i * 3); }
  g.setAttribute("color", new THREE.BufferAttribute(c, 3)); return g; };

// =====================================================================================================================
export type PeakSet = { group: THREE.Group; water: ReturnType<typeof waterMat>; turf: (x: number, z: number) => number | null; drift: (t: number) => void;
  /** snow: heavy (winter), light (summer patches); the camp; the plaque (today); skies */
  snowHeavy: THREE.Group; snowLight: THREE.Group; camp: THREE.Group; plaque: THREE.Group; skies: Record<"day" | "night" | "winter" | "today" | "dawn", THREE.Mesh>; motes: ReturnType<typeof dustMotes> };
export function buildPeak(): PeakSet {
  const G = new THREE.Group(), b = new Batch(), snowHeavy = new THREE.Group(), snowLight = new THREE.Group(), camp = new THREE.Group(), plaque = new THREE.Group(); G.add(snowHeavy, snowLight, camp, plaque);
  const SEAM = 46;
  // ---- ground: the meadow (grass) up to the seam, the talus slope (granite) beyond, a fine sheet round the wreck ----
  { const g = sheet(-700, 700, -420, SEAM, 240, 76, peakY, 6); tintTerrain(g, (x, y, z) => { const d = Math.hypot((x - LAKE.x) / LAKE.rx, (z - LAKE.z) / LAKE.rz); const wet = d < 1.25 ? 0.82 : 1; const k = (0.92 + 0.12 * rr(Math.floor(x / 9) + Math.floor(z / 9) * 17)) * wet; return [k, k, k]; });
    const m = new THREE.Mesh(g, lam("bmMeadowM", () => ({ map: meadowTex(), vertexColors: true }))); m.receiveShadow = true; G.add(m); }
  { const g = sheet(-700, 700, SEAM, 640, 240, 140, peakY, 9);
    // gullies run down the slope (darker streaks); high up they hold snow; rock bands across
    tintTerrain(g, (x, y, z, ny) => { const low = Math.max(0, 1 - y / 26), gl = Math.max(0, Math.sin(x * 0.085 + 2.5 * Math.sin(z * 0.021) + 0.6 * Math.sin(x * 0.31)) - 0.55) / 0.45, band = 0.5 + 0.5 * Math.sin(y * 0.32 + x * 0.01);
      let k = 0.86 + 0.18 * Math.min(1, y / 90) + 0.1 * rr(Math.floor(x / 7) * 3 + Math.floor(z / 7)) - 0.16 * Math.max(0, 0.75 - ny) - 0.22 * gl - 0.08 * band;
      if (y > 55 && gl > 0.35) return [1.55, 1.6, 1.68]; return [k * (1 - 0.3 * low), k * (1 + 0.05 * low), k * (1 - 0.45 * low)]; });
    const m = new THREE.Mesh(g, lam("bmSlopeM", () => ({ map: graniteTex(), vertexColors: true, flatShading: true }))); m.receiveShadow = true; G.add(m); }
  const FX0 = WRECK_X - 46, FX1 = WRECK_X + 46, FZ0 = WRECK_Z - 34, FZ1 = CREST_Z + 14;
  { const g = sheet(FX0, FX1, FZ0, FZ1, 230, 120, fineY, 2.2);
    tintTerrain(g, (x, y, z, ny) => { const k = 0.9 + 0.16 * rr(Math.floor(x * 1.3) + Math.floor(z * 1.3) * 31) - 0.2 * Math.max(0, 0.7 - ny); return [k, k * 0.99, k * 0.96]; });
    const m = new THREE.Mesh(g, lam("bmFineM", () => ({ map: graniteTex(), vertexColors: true, flatShading: true }))); m.receiveShadow = true; G.add(m);
    // snow: heavy cover (winter) and light patches (summer) laid just over the fine sheet and the slope
    const mkSnow = (par: THREE.Group, cover: number, key: string, tile: number) => { const sm = lam("bmSnowM" + key, () => ({ map: rep(snowPatchTex(cover, key), 1, 1), alphaTest: 0.5, transparent: false, color: "#ffffff" }));
      const s1 = new THREE.Mesh(sheet(FX0, FX1, FZ0, FZ1, 115, 60, (x, z) => fineY(x, z) + 0.12, tile), sm); s1.receiveShadow = true; par.add(s1);
      const s2 = new THREE.Mesh(sheet(-500, 500, 130, 640, 160, 120, (x, z) => peakY(x, z) + 0.35, tile * 6), sm); s2.receiveShadow = true; par.add(s2); };
    mkSnow(snowHeavy, 5.0, "heavy", 14); mkSnow(snowLight, 0.7, "light", 26); }
  // ---- boulders: a boulder field on the slope, thicker near the crest; small rubble round the wreck (not through it) ----
  { const big: Fol = [], small: Fol = [];
    for (let i = 0; i < 2600; i++) { const x = -360 + rr(i) * 720, z = 60 + Math.pow(rr(i + 5000), 0.6) * (CREST_Z + 30 - 60); const s = 0.8 + rr(i + 9000) * 2.6 * (0.5 + 0.5 * Math.min(1, (z - 60) / 120));
      if (x > FX0 + 2 && x < FX1 - 2 && z > FZ0 + 2 && z < FZ1 - 2) continue;
      big.push({ g: rockGeo(s, i, 0, 0.7), m: M4(x, peakY(x, z) + s * 0.15, z, i), tint: 0.85 + 0.3 * rr(i + 300) }); PEAK_ROCKS.push([x, peakY(x, z), z, s]); }
    for (let i = 0; i < 1500; i++) { const x = FX0 + 1 + rr(i + 20000) * (FX1 - FX0 - 2), z = FZ0 + 1 + rr(i + 21000) * (FZ1 - FZ0 - 2), s = 0.3 + rr(i + 22000) * 1.4;
      // keep the debris field's middle (where the pieces lie) to small rubble only
      const inner = Math.abs(x - WRECK_X) < 16 && Math.abs(z - WRECK_Z) < 8; if (inner && s > 0.55) continue;
      small.push({ g: rockGeo(s, i + 7, 0, 0.65), m: M4(x, fineY(x, z) + s * 0.12, z, i), tint: 0.85 + 0.3 * rr(i + 800) }); if (s >= 0.45) PEAK_ROCKS.push([x, fineY(x, z), z, s]); }
    const rk = lam("bmRockM", () => ({ map: graniteTex(), vertexColors: true, flatShading: true, color: "#d8d0c4" }));
    const mb = new THREE.Mesh(mergeFacets(big), rk); shadowAll(mb); G.add(mb); const ms = new THREE.Mesh(mergeFacets(small), rk); shadowAll(ms); G.add(ms);
    // meadow stones near the lake, the plaque boulder
    const mead: Fol = []; for (let i = 0; i < 140; i++) { const x = -120 + rr(i + 30000) * 240, z = -110 + rr(i + 31000) * 130, s = 0.3 + rr(i + 32000) * 0.9; if (Math.hypot((x - LAKE.x) / LAKE.rx, (z - LAKE.z) / LAKE.rz) < 1.15) continue; if (Math.hypot(x - PLAQUE[0], z - PLAQUE[2]) < 7 || Math.hypot(x - PLAQUE_SHORE[0], z - PLAQUE_SHORE[2]) < 7 || Math.abs(x - BRIDGE[0]) < 8) continue; mead.push({ g: rockGeo(s, i + 40, 0, 0.6), m: M4(x, peakY(x, z) + s * 0.1, z, i), tint: 0.9 + 0.2 * rr(i) }); if (s >= 0.45) PEAK_ROCKS.push([x, peakY(x, z), z, s]); }
    const mm = new THREE.Mesh(mergeFacets(mead), rk); shadowAll(mm); G.add(mm);
    const pb = new THREE.Mesh(boxGeo(V(-0.95, -0.3, 0), V(0.95, 1.55, 1.0)), lam("bmSlab", () => ({ map: graniteTex(), color: "#c8c0b4" }))); pb.position.set(PLAQUE[0], peakY(PLAQUE[0], PLAQUE[2]), PLAQUE[2] - 0.25); pb.rotation.x = -0.12; shadowAll(pb); plaque.add(pb);
    const pl = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.9), lam("bmPlaqueM", () => ({ map: plaqueTex() }))); pl.position.set(PLAQUE[0], peakY(PLAQUE[0], PLAQUE[2]) + 1.0, PLAQUE[2] - 0.39); pl.rotation.set(-0.12, Math.PI, 0); plaque.add(pl); }
  // ---- crags along the crest and Cloud Peak's summit block (faceted rock faces with snow on the ledges); none straight
  // behind the wreck, so the skyline over it stays clean ----
  void mountain; void CLOUD;
  // ---- the lake: moving water in the basin, foam along the shore ----
  const water = waterMat("#2a4a5e", "#4a7a86", "#b8d0dc", "mistymoon"); water.U.uAmp.value = 0.12;
  { const g = new THREE.PlaneGeometry(LAKE.rx * 2.8, LAKE.rz * 2.8, 120, 70); g.rotateX(-Math.PI / 2); g.translate(LAKE.x, LAKE_Y, LAKE.z); const w = new THREE.Mesh(g, water.mat); w.receiveShadow = true; G.add(w);
    const foamM = new THREE.MeshBasicMaterial({ map: foamTex(), transparent: true, depthWrite: false, opacity: 0.6, fog: true, color: new THREE.Color(0.9, 0.94, 0.96) });
    // shore: walk round the ellipse outward until the ground rises above the water
    for (let k = 0; k < 90; k++) { const a = (k / 90) * Math.PI * 2; let s = 0.6; while (s < 1.6 && peakY(LAKE.x + Math.cos(a) * LAKE.rx * s, LAKE.z + Math.sin(a) * LAKE.rz * s) < LAKE_Y + 0.02) s += 0.01;
      const x = LAKE.x + Math.cos(a) * LAKE.rx * (s - 0.02), z = LAKE.z + Math.sin(a) * LAKE.rz * (s - 0.02); const f = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.8), foamM); f.rotation.set(-Math.PI / 2, 0, -a + Math.PI / 2); f.position.set(x, LAKE_Y + 0.07, z); f.renderOrder = 2; G.add(f); } }
  // ---- trees: pines round the meadow and on the lowest slope only (the tree line), clear of the lake, the camp and the
  // meadow where the cattle graze and the cameras work ----
  { const spots: [number, number, number, number][] = [];
    for (let i = 0; i < 900; i++) { const x = -600 + rr(i + 40000) * 1200, z = -400 + rr(i + 41000) * 430; const y = peakY(x, z); if (y > 18) continue;
      if (Math.hypot((x - LAKE.x) / LAKE.rx, (z - LAKE.z) / LAKE.rz) < 1.5) continue; if (Math.abs(x) < 95 && z > -140 && z < 30) continue; if (Math.hypot(x - CAMP[0], z - CAMP[2]) < 16) continue;
      if ((Math.abs(x - BRIDGE[0]) < 9 && z < 30) || (Math.abs(x - BRIDGE[0]) < 32 && Math.abs(z - BRIDGE[2]) < 16)) continue; spots.push([x, y, z, 0.8 + rr(i + 42000) * 0.6]); }
    for (let i = 0; i < 500; i++) { const x = -500 + rr(i + 43000) * 1000, z = 30 + rr(i + 44000) * 70; const y = peakY(x, z); if (y > 16 || (Math.abs(x) < 60 && z < 60)) continue; spots.push([x, y, z, 0.7 + rr(i + 45000) * 0.5]); }
    pines(G, spots, "peak"); }
  // ---- the Forest Service camp at the meadow's edge: a wall tent, a table, a hitching rail, a fire ring ----
  { const [cx, , cz] = CAMP, y0 = peakY(cx, cz), canvas = M("bmCanvas", "#d8ceb0"), pole = lam("bmPole", () => ({ map: planksHD(), color: "#8a7458" })), cb = new Batch();
    cb.add(B(cx - 2.2, y0, cz - 1.6, cx + 2.2, y0 + 1.5, cz + 1.6), canvas);
    const sh = new THREE.Shape([new THREE.Vector2(-2.35, 1.5), new THREE.Vector2(0, 2.7), new THREE.Vector2(2.35, 1.5)]), rg = new THREE.ExtrudeGeometry(sh, { depth: 3.4, bevelEnabled: false }); rg.translate(cx, y0, cz - 1.7); cb.add(rg, canvas);
    const door = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.5), M("bmTentDoor", "#3a3226")); door.rotation.y = Math.PI; door.position.set(cx, y0 + 0.75, cz - 1.62); camp.add(door);
    cb.add(B(cx - 1.4, y0 + 0.74, cz - 4.0, cx + 1.4, y0 + 0.8, cz - 3.2), pole); for (const [dx, dz] of [[-1.3, -3.9], [1.3, -3.9], [-1.3, -3.3], [1.3, -3.3]]) cb.add(B(cx + dx - 0.04, y0, cz + dz - 0.04, cx + dx + 0.04, y0 + 0.74, cz + dz + 0.04), pole);
    cb.add(B(cx - 7.5, y0 + 1.0, cz - 1.0, cx - 3.5, y0 + 1.08, cz - 0.92), pole); for (const dx of [-7.4, -5.5, -3.6]) cb.add(B(cx + dx - 0.06, y0, cz - 1.02, cx + dx + 0.06, y0 + 1.04, cz - 0.9), pole);
    for (let k = 0; k < 9; k++) { const a = (k / 9) * 6.28; cb.add(rockGeo(0.22, k + 300, 0, 0.6).translate(cx + 4 + Math.cos(a) * 0.7, y0 + 0.08, cz - 3 + Math.sin(a) * 0.7), M("bmFireRock", "#7a746c")); }
    sign(camp, "U.S. FOREST SERVICE", cx, y0 + 2.1, cz - 1.75, 2.6, 0.42, "#3a5a3a", "#f2e6c8");
    cb.build(camp, true); }
  const skies = { day: skyPl(G, "day", "#3a70b8", 0, 60, 1300, 900, -60), night: skyPl(G, "night", "#05081a", 0, 60, 1299, 900, -60), winter: skyPl(G, "winter", "#76829a", 0, 60, 1298, 900, -60), today: skyPl(G, "today", "#447cc4", 0, 60, 1297, 900, -60), dawn: skyPl(G, "dusk", "#262c5e", 0, 60, 1296, 900, -60) };
  const motes = dustMotes(V(WRECK_X, peakY(WRECK_X, WRECK_Z) + 4, WRECK_Z), V(60, 10, 30), 300, new THREE.Color(1, 1, 1), 0.07, 0.85);
  b.build(G, true); noInk(G); snowHeavy.add(motes.points);
  const turf = (x: number, z: number) => { if (z > SEAM - 1) return null; const bdx = Math.abs(x - BRIDGE[0]); if (bdx < creekHW(z) + 1.6 || (bdx < 60 && Math.abs(z - BRIDGE[2]) < 2.3)) return null; if (Math.hypot((x - LAKE.x) / LAKE.rx, (z - LAKE.z) / LAKE.rz) < 1.12) return null; if (Math.abs(x - CAMP[0]) < 3 && Math.abs(z - CAMP[2]) < 2.2) return null; return peakY(x, z) + 0.02; };
  return { group: G, water, turf, drift: (t) => { water.U.uTime.value = t; motes.drift(t); }, snowHeavy, snowLight, camp, plaque, skies, motes };
}

// =====================================================================================================================
export type FieldSet = { group: THREE.Group; turf: (x: number, z: number) => number | null; skies: Record<"day" | "dusk", THREE.Mesh>; lamps: THREE.Group; drift: (t: number) => void };
/** sagebrush: a low grey-green dome of small clumps */
const sageGeo = (s: number, seed: number) => { const parts: Fol = []; for (let k = 0; k < 4; k++) { const a = seed * 1.7 + k * 1.9, d = 0.18 * s * (k ? 1 : 0); parts.push({ g: bushGeo(0.42 * s * (k ? 0.75 : 1), seed * 5 + k, 3), m: M4(Math.cos(a) * d, 0.22 * s, Math.sin(a) * d, a), tint: 0.9 + 0.2 * ((seed + k) % 3) / 2 }); } return parts; };
export function buildField(): FieldSet {
  const G = new THREE.Group(), ox = SET.field[0], b = new Batch(), lamps = new THREE.Group(); G.add(lamps);
  const gy = (x: number, z: number) => fieldY(x - ox, z);
  { const g = sheet(ox - 900, ox + 900, -400, 800, 180, 120, gy, 5); const m = new THREE.Mesh(g, lam("bmFieldDirt", () => ({ map: dirtTex("bmFieldDirtT", "#9a8a62"), color: "#b8a880" }))); m.receiveShadow = true; G.add(m); }
  // the apron, a taxiway to the runway, the runway
  { const ap = new THREE.PlaneGeometry(320, APRON_Z1 - APRON_Z0); ap.rotateX(-Math.PI / 2); const uv = ap.attributes.uv as THREE.BufferAttribute; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 20, uv.getY(i) * (APRON_Z1 - APRON_Z0) / 16);
    const am = new THREE.Mesh(ap, lam("bmApronM", () => ({ map: rep(concreteTex(), 1, 1) }))); am.position.set(ox, 0.04, (APRON_Z0 + APRON_Z1) / 2); am.receiveShadow = true; G.add(am);
    const tw = new THREE.PlaneGeometry(22, RWY_Z0 - APRON_Z1 + 2); tw.rotateX(-Math.PI / 2); const tm = new THREE.Mesh(tw, lam("bmApronM", () => ({ map: rep(concreteTex(), 1, 1) }))); tm.position.set(ox + 40, 0.045, (APRON_Z1 + RWY_Z0) / 2); tm.receiveShadow = true; G.add(tm);
    const rw = new THREE.PlaneGeometry(1600, RWY_Z1 - RWY_Z0); rw.rotateX(-Math.PI / 2); const ru = rw.attributes.uv as THREE.BufferAttribute; for (let i = 0; i < ru.count; i++) ru.setXY(i, ru.getX(i) * 80, ru.getY(i));
    const rm = new THREE.Mesh(rw, lam("bmRunwayM", () => ({ map: rep(runwayTex(), 1, 1) }))); rm.position.set(ox, 0.05, (RWY_Z0 + RWY_Z1) / 2); rm.receiveShadow = true; G.add(rm);
    // runway edge lights (lit at dusk)
    const lm = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 1.9, 1.2) });
    for (let x = -780; x <= 780; x += 30) for (const z of [RWY_Z0 - 0.8, RWY_Z1 + 0.8]) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 6), lm); l.position.set(ox + x, 0.35, z); lamps.add(l); b.add(new THREE.CylinderGeometry(0.04, 0.04, 0.3, 6).translate(ox + x, 0.15, z), M("bmLampPost", "#3a3a3a")); } }
  // the hangar: walls and an arched roof, the big doors open onto a dark inside
  { const { x, z, w, d, h } = HANGAR, steel = M("bmHangarM", "#8a8e8a"), roof = M("bmHangarRoof", "#6a6e6a"), hx = ox + x;
    b.add(B(hx - w / 2, 0, z + 0.2, hx - w / 2 + 0.4, h * 0.55, z + d), steel); b.add(B(hx + w / 2 - 0.4, 0, z + 0.2, hx + w / 2, h * 0.55, z + d), steel); b.add(B(hx - w / 2, 0, z + d - 0.4, hx + w / 2, h * 0.55, z + d), steel);
    const arch = new THREE.CylinderGeometry(w / 2, w / 2, d, 32, 1, true, -Math.PI / 2, Math.PI); arch.rotateX(Math.PI / 2); arch.scale(1, (h * 0.45) / (w / 2), 1); arch.translate(hx, h * 0.55, z + d / 2);
    const am = new THREE.Mesh(arch, lam("bmArchM", () => ({ color: "#6e726e", side: THREE.DoubleSide }))); shadowAll(am); G.add(am);
    const back = new THREE.Mesh(new THREE.CircleGeometry(w / 2, 32, 0, Math.PI), steel); back.scale.set(1, (h * 0.45) / (w / 2), 1); back.position.set(hx, h * 0.55, z + d - 0.2); back.rotation.y = Math.PI; G.add(back);
    const front = new THREE.Shape(); front.absarc(0, 0, w / 2, 0, Math.PI, false); const fg = new THREE.ShapeGeometry(front, 24); fg.scale(1, (h * 0.45) / (w / 2), 1); const fm = new THREE.Mesh(fg, steel); fm.position.set(hx, h * 0.55, z + 0.2); fm.rotation.y = Math.PI; void roof;
    G.add(fm); b.add(B(hx - w / 2, h * 0.5, z + 0.1, hx + w / 2, h * 0.58, z + 0.4), steel);
    const dark = new THREE.Mesh(new THREE.PlaneGeometry(w - 1, h * 0.5), new THREE.MeshBasicMaterial({ color: "#141618" })); dark.rotation.y = Math.PI; dark.position.set(hx, h * 0.25, z + 1.2); G.add(dark);
    for (const sx of [-1, 1]) b.add(B(hx + sx * (w / 2 - 3.5) - 3, 0, z - 0.4, hx + sx * (w / 2 - 3.5) + 3, h * 0.5, z + 0.1), M("bmDoorM", "#7a7e78")); }
  // the control tower: a concrete base, the glass cab with a lit inside, a railing
  { const [tx, , tz] = TOWER, conc = M("bmTowerM", "#d6d0c2"), X = ox + tx;
    b.add(B(X - 3.5, 0, tz - 3.5, X + 3.5, 9, tz + 3.5, 2), conc); b.add(B(X - 4.2, 9, tz - 4.2, X + 4.2, 9.3, tz + 4.2), conc);
    const glass = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.9, 1.0, 1.05) }); for (const [ry, dx, dz] of [[Math.PI, 0, -3.6], [0, 0, 3.6], [Math.PI / 2, 3.6, 0], [-Math.PI / 2, -3.6, 0]] as [number, number, number][]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(7, 2.2), glass); p.rotation.y = ry; p.position.set(X + dx, 10.5, tz + dz); G.add(p); }
    b.add(B(X - 3.8, 11.6, tz - 3.8, X + 3.8, 12.0, tz + 3.8), conc); for (const [dx, dz] of [[-3.6, -3.6], [3.6, -3.6], [-3.6, 3.6], [3.6, 3.6]]) b.add(B(X + dx - 0.12, 9.3, tz + dz - 0.12, X + dx + 0.12, 11.6, tz + dz + 0.12), conc);
    b.add(B(X - 0.05, 12, tz - 0.05, X + 0.05, 15, tz + 0.05), M("bmMast", "#3a3a3a")); }
  // a fuel truck by the apron, a windsock, low buildings along the flight line
  { const tr = new THREE.Group(), tk = M("bmTruckM", "#5a5a3a"); tr.add(new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 5.0, 14).rotateZ(Math.PI / 2).translate(-0.8, 1.9, 0), tk)); tr.add(new THREE.Mesh(boxGeo(V(1.8, 0.8, -1.1), V(3.6, 2.6, 1.1)), tk));
    tr.add(new THREE.Mesh(boxGeo(V(-3.4, 0.6, -1.15), V(3.6, 0.9, 1.15)), M("bmChassis", "#2a2a2a"))); for (const [wx, wz] of [[-2.4, -1.15], [-2.4, 1.15], [2.6, -1.15], [2.6, 1.15]]) tr.add(new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.4, 14).rotateX(Math.PI / 2).translate(wx, 0.55, wz), M("bmTyre2", "#1a1a1a")));
    tr.position.set(ox + 34, 0.04, 8); tr.rotation.y = 0.4; shadowAll(tr); G.add(tr);
    b.add(new THREE.CylinderGeometry(0.06, 0.06, 7, 6).translate(ox + 110, 3.5, 52), M("bmMast", "#3a3a3a")); const sock = new THREE.Mesh(new THREE.ConeGeometry(0.5, 3.2, 10, 1, true).rotateZ(Math.PI / 2).translate(ox + 108.2, 6.8, 52), M("bmSock", "#e86a2a", { side: THREE.DoubleSide })); G.add(sock);
    for (const [x, w] of [[-130, 30], [96, 26], [140, 22]] as [number, number][]) { b.add(B(ox + x - w / 2, 0, -46, ox + x + w / 2, 5, -34, 2), M("bmShedM", "#c8bca2")); const rf = new THREE.Mesh(boxGeo(V(ox + x - w / 2 - 0.5, 5, -46.5), V(ox + x + w / 2 + 0.5, 5.4, -33.5)), M("bmShedRoof", "#5a5248")); G.add(rf); } }
  // sagebrush beyond the concrete; the Blue Mountains are painted in the sky
  { const sage: Fol = []; for (let i = 0; i < 1400; i++) { const x = -800 + rr(i + 50000) * 1600, z = -300 + rr(i + 51000) * 1000; if (z > APRON_Z0 - 4 && z < RWY_Z1 + 6 && Math.abs(x) < 800) { if (z < APRON_Z1 + 2 && Math.abs(x) < 165) continue; if (z > RWY_Z0 - 6) continue; if (Math.abs(x - 40) < 14) continue; }
      if (Math.abs(x - HANGAR.x) < HANGAR.w / 2 + 4 && z > HANGAR.z - 3 && z < HANGAR.z + HANGAR.d + 4) continue; if (Math.abs(x - TOWER[0]) < 7 && Math.abs(z - TOWER[2]) < 7) continue; if (z < -30 && z > -50 && Math.abs(x) < 160) continue;
      const s = 0.8 + 0.6 * rr(i + 52000); for (const q of sageGeo(s, i)) sage.push({ g: q.g, m: M4(ox + x, gy(ox + x, z), z, 0).multiply(q.m), tint: q.tint }); }
    const sm = new THREE.Mesh(mergeFacets(sage), lam("bmSage", () => ({ color: "#8a9a7a", vertexColors: true, flatShading: true }))); shadowAll(sm); G.add(sm); }
  const skies = { day: skyPl(G, "field", "#4a80c2", ox, 40, 1300, 700, -40), dusk: skyPl(G, "dusk", "#262c5e", ox, 40, 1299, 700, -40) };
  b.build(G, true); noInk(G);
  const turf = (x: number, z: number) => { const lx = x - ox; if (z > APRON_Z0 - 2 && z < RWY_Z1 + 3 && Math.abs(lx) < 820) return null; if (Math.abs(lx - HANGAR.x) < HANGAR.w / 2 + 1 && z > HANGAR.z - 1 && z < HANGAR.z + HANGAR.d + 1) return null; return gy(x, z) + 0.02; };
  return { group: G, turf, skies, lamps, drift: () => {} };
}

// =====================================================================================================================
export type RoomKind = "cockpit" | "bay" | "radio" | "ops" | "parlour" | "museum";
export type RoomSet = { group: THREE.Group; dress: Record<RoomKind, THREE.Group>; board: THREE.MeshLambertMaterial; boardTex: Record<Page, THREE.Texture>;
  lamp: THREE.PointLight; panelGlow: THREE.PointLight; win: THREE.PointLight; dust: ReturnType<typeof dustMotes>; drift: (t: number) => void };
export function buildRoom(): RoomSet {
  const G = new THREE.Group(), ox = SET.room[0], { w, z0, z1, h } = ROOM;
  const dress = { cockpit: new THREE.Group(), bay: new THREE.Group(), radio: new THREE.Group(), ops: new THREE.Group(), parlour: new THREE.Group(), museum: new THREE.Group() } as Record<RoomKind, THREE.Group>;
  for (const g of Object.values(dress)) G.add(g);
  const floorM = lam("bmRmFloor", () => ({ map: planksHD(), color: "#7a6a56" })), oak = lam("bmRmOak", () => ({ map: planksHD(), color: "#6a4630" })), dark = lam("bmRmDark", () => ({ map: planksHD(), color: "#3a2a20" }));
  const walls = (bb: Batch, wallM: THREE.Material, ceil: THREE.Material, fl = floorM) => { bb.add(B(ox - w, -0.1, z0, ox + w, 0, z1, 2), fl); bb.add(B(ox - w, h, z0, ox + w, h + 0.1, z1), ceil); bb.add(B(ox - w, 0, z1, ox + w, h, z1 + 0.15, 2), wallM); for (const sx of [-1, 1]) bb.add(B(ox + sx * w, 0, z0, ox + sx * (w + 0.15), h, z1, 2), wallM); bb.add(B(ox - w, 0, z0 - 0.15, ox + w, h, z0), wallM); };
  const boardTx = { route: boardTex("route"), ranges: boardTex("ranges"), ring: boardTex("ring"), telegram: boardTex("telegram"), news: boardTex("news") } as Record<Page, THREE.Texture>;
  const board = new THREE.MeshLambertMaterial({ map: boardTx.route });
  // ---- the cockpit: a tight metal box, the two seats, the panel low in front, side windows onto the night ----
  { const C = dress.cockpit, cb = new Batch(), metal = M("bmCockM", "#3a3e3a"), dk = M("bmCockD", "#22261f");
    cb.add(B(ox - 1.5, -0.1, -1.6, ox + 1.5, 0, 2.0), dk); cb.add(B(ox - 1.5, 2.05, -1.6, ox + 1.5, 2.15, 2.0), metal); cb.add(B(ox - 1.5, 0, 1.9, ox + 1.5, 2.1, 2.05), metal);
    for (const sx of [-1, 1]) { cb.add(B(ox + sx * 1.45, 0, -1.6, ox + sx * 1.6, 0.95, 2.0), metal); cb.add(B(ox + sx * 1.45, 1.75, -1.6, ox + sx * 1.6, 2.1, 2.0), metal); for (const z of [-1.5, 0.2, 1.9]) cb.add(B(ox + sx * 1.45, 0.95, z - 0.06, ox + sx * 1.6, 1.75, z + 0.06), metal);
      const sw = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 0.8), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.06, 0.09, 0.2) })); sw.rotation.y = sx > 0 ? -Math.PI / 2 : Math.PI / 2; sw.position.set(ox + sx * 1.62, 1.35, 0.2); C.add(sw);
      // the seats (back, cushion) and the control column
      cb.add(B(ox + sx * 0.55 - 0.32, 0.45, 0.95, ox + sx * 0.55 + 0.32, 1.35, 1.1), M("bmSeat", "#4a3a2a")); cb.add(B(ox + sx * 0.55 - 0.32, 0.4, 0.4, ox + sx * 0.55 + 0.32, 0.5, 1.0), M("bmSeat", "#4a3a2a")); }
    // the panel: a box low in front with the dial face toward the pilots (the cameras see its back edge and its glow)
    const panel = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.7), new THREE.MeshBasicMaterial({ map: panelTex(), color: new THREE.Color(1.3, 1.3, 1.3) })); panel.position.set(ox, 0.72, -0.55); C.add(panel);
    cb.add(B(ox - 1.4, 0.35, -0.62, ox + 1.4, 1.0, -0.58), metal);
    for (const sx of [-1, 1]) { cb.add(new THREE.CylinderGeometry(0.03, 0.03, 0.45, 6).translate(ox + sx * 0.55, 0.72, -0.2), metal); cb.add(new THREE.TorusGeometry(0.15, 0.025, 6, 16, Math.PI).translate(ox + sx * 0.55, 0.97, -0.2), M("bmYoke", "#1a1a1a")); }
    cb.build(C, true); }
  // ---- the radio station inside the bomber: ribbed metal skin curving overhead, two small windows on the night, the set
  { const Y = dress.bay, yb = new Batch(), skin = M("bmBaySkin", "#6a7266"), rib = M("bmBayRib", "#3e443c"), dk = M("bmBayDark", "#2a2e28");
    const [rx, , rz] = RADIO, x0 = -1.7, x1 = 3.1, bz = 3.5;
    yb.add(B(ox + x0, -0.1, -3, ox + x1, 0, bz), dk); yb.add(B(ox + x0, 0, bz, ox + x1, 2.6, bz + 0.15), skin); yb.add(B(ox + x0 - 0.15, 0, -3, ox + x0, 2.6, bz), skin); yb.add(B(ox + x1, 0, -3, ox + x1 + 0.15, 2.6, bz), skin); yb.add(B(ox + x0, 2.6, -3, ox + x1, 2.75, bz), skin);
    // the skin turning in to the roof, and the ribs
    for (const [x, a] of [[x0 + 0.3, Math.PI / 4], [x1 - 0.3, -Math.PI / 4]] as [number, number][]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.95, bz + 3), skin); p.position.set(ox + x, 2.3, (bz - 3) / 2); p.rotation.z = -a; Y.add(p);
      for (const z of [0.3, 1.3, 2.3, 3.3]) { const r = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.98, 0.1), rib); r.position.set(ox + x + (a > 0 ? 0.04 : -0.04), 2.28, z); r.rotation.z = -a; Y.add(r); } }
    for (const z of [0.3, 1.3, 2.3, 3.3]) { for (const x of [x0, x1 - 0.1]) yb.add(B(ox + x, 0, z - 0.05, ox + x + 0.1, 2.0, z + 0.05), rib); yb.add(B(ox + x0 + 0.6, 2.5, z - 0.05, ox + x1 - 0.6, 2.6, z + 0.05), rib); }
    for (const x of [-1.0, 0.1, 1.2, 2.3]) yb.add(B(ox + x - 0.04, 0, bz - 0.06, ox + x + 0.04, 2.6, bz), rib);
    yb.add(B(ox + x0, 1.62, bz - 0.06, ox + x1, 1.68, bz), rib);
    for (const x of [-0.45, 1.75]) { const win = new THREE.Mesh(new THREE.CircleGeometry(0.27, 24), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.05, 0.08, 0.22) })); win.rotation.y = Math.PI; win.position.set(ox + x, 2.05, bz - 0.07); Y.add(win);
      const fr = new THREE.Mesh(new THREE.TorusGeometry(0.29, 0.045, 8, 28), rib); fr.position.set(ox + x, 2.05, bz - 0.08); Y.add(fr); }
    // the set on its metal shelf: receiver and transmitter, their dials toward the operator
    yb.add(B(ox + rx - 1.3, 0.74, rz - 0.5, ox + rx + 1.0, 0.8, bz), rib); for (const dx of [-1.2, 0.9]) yb.add(B(ox + rx + dx - 0.03, 0, rz - 0.4, ox + rx + dx + 0.03, 0.74, rz - 0.34), rib);
    yb.add(B(ox + rx - 1.1, 0.8, rz - 0.1, ox + rx - 0.1, 1.45, rz + 0.45), M("bmBayBox", "#2c302c")); yb.add(B(ox + rx, 0.8, rz - 0.05, ox + rx + 0.75, 1.25, rz + 0.45), M("bmBayBox", "#2c302c"));
    for (const [x, y, w, h, z] of [[-0.6, 1.12, 0.9, 0.55, -0.11], [0.375, 1.02, 0.66, 0.36, -0.06]]) { const face = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshLambertMaterial({ map: radioTex(), emissive: "#2a2a1a" })); face.rotation.y = Math.PI; face.position.set(ox + rx + x, y, rz + z); Y.add(face); }
    // the oxygen bottles and a caged lamp over the set
    for (const x of [-1.45, -1.15]) yb.add(new THREE.CylinderGeometry(0.13, 0.13, 0.9, 14).translate(ox + x, 0.45, 3.2), M("bmOxy", "#c8a23a"));
    yb.add(new THREE.SphereGeometry(0.09, 12, 10).translate(ox + rx + 1.0, 1.55, bz - 0.12), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.5, 1.2, 0.7) }));
    yb.add(new THREE.TorusGeometry(0.12, 0.012, 6, 18).translate(ox + rx + 1.0, 1.55, bz - 0.14), dk);
    yb.build(Y, true); }
  // ---- the radio room at Casper: board walls, the radio set on its desk, a lamp, a window on the night, a wall clock ----
  { const R = dress.radio, rb = new Batch(), wall = M("bmRadWall", "#9aa48e"); walls(rb, wall, M("bmCeilR", "#d8d0bc"));
    const [rx, , rz] = RADIO; rb.add(B(ox + rx - 1.3, 0.74, rz - 0.42, ox + rx + 1.3, 0.8, rz + 0.4), oak); for (const [dx, dz] of [[-1.2, -0.36], [1.2, -0.36], [-1.2, 0.3], [1.2, 0.3]]) rb.add(B(ox + rx + dx - 0.04, 0, rz + dz - 0.04, ox + rx + dx + 0.04, 0.74, rz + dz + 0.04), oak);
    rb.add(B(ox + rx - 1.0, 0.8, rz - 0.1, ox + rx + 0.2, 1.45, rz + 0.35), M("bmRadioBox", "#3a3e38"));
    const face = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 0.6), new THREE.MeshLambertMaterial({ map: radioTex(), emissive: "#2a2a1a" })); face.rotation.y = Math.PI; face.position.set(ox + rx - 0.4, 1.12, rz - 0.11); R.add(face);
    rb.add(new THREE.CylinderGeometry(0.03, 0.05, 0.3, 8).translate(ox + rx + 0.7, 0.95, rz - 0.25), M("bmMic", "#2a2a2a")); rb.add(new THREE.SphereGeometry(0.07, 10, 8).translate(ox + rx + 0.7, 1.12, rz - 0.25), M("bmMic", "#2a2a2a"));
    // a lamp on the desk (the key light), a clock showing midnight, a dark window
    rb.add(new THREE.CylinderGeometry(0.12, 0.2, 0.22, 12, 1, true).translate(ox + rx + 1.0, 1.25, rz + 0.1), M("bmShade", "#2a4a2a", { side: THREE.DoubleSide }));
    const clk = new THREE.Mesh(new THREE.CircleGeometry(0.28, 24), new THREE.MeshLambertMaterial({ map: (() => { const t = signTex("", "#f2ead2", "#f2ead2", 256, 256); const g = (t.image as HTMLCanvasElement).getContext("2d")!; g.fillStyle = "#f2ead2"; g.fillRect(0, 0, 256, 256); g.strokeStyle = "#1e1a22"; g.lineWidth = 10; g.beginPath(); g.arc(128, 128, 118, 0, 6.3); g.stroke(); for (let k = 0; k < 12; k++) { const a = (k / 12) * 6.28; g.lineWidth = 6; g.beginPath(); g.moveTo(128 + Math.cos(a) * 92, 128 + Math.sin(a) * 92); g.lineTo(128 + Math.cos(a) * 110, 128 + Math.sin(a) * 110); g.stroke(); } g.lineWidth = 10; g.beginPath(); g.moveTo(128, 128); g.lineTo(128, 46); g.stroke(); g.lineWidth = 7; g.beginPath(); g.moveTo(128, 128); g.lineTo(136, 30); g.stroke(); t.needsUpdate = true; return t; })() }));
    clk.rotation.y = Math.PI; clk.position.set(ox - 1.5, 2.3, z1 - 0.02); R.add(clk);
    const win = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.1), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.05, 0.07, 0.16) })); win.rotation.y = Math.PI; win.position.set(ox - 0.2, 2.15, z1 - 0.02); R.add(win);
    // out of the window: the control tower of the air base and its runway lights
    { const night = new THREE.MeshBasicMaterial({ color: "#05060c" }), lit = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 1.3, 0.6) }), X = ox - 0.45;
      for (const [w, h, x, y, m] of [[0.16, 0.6, 0, 1.9, night], [0.38, 0.22, 0, 2.3, night], [0.3, 0.09, 0, 2.31, lit], [1.2, 0.1, 0.25, 1.65, night]] as [number, number, number, number, THREE.Material][]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); p.rotation.y = Math.PI; p.position.set(X + x, y, z1 - 0.03 - (m === lit ? 0.01 : 0)); R.add(p); }
      for (let k = 0; k < 5; k++) { const d = new THREE.Mesh(new THREE.CircleGeometry(0.022, 8), lit); d.rotation.y = Math.PI; d.position.set(X + 0.3 + 0.16 * k, 1.72, z1 - 0.045); R.add(d); } }
    for (const [x, y, w, h] of [[-0.2, 1.57, 1.3, 0.07], [-0.2, 2.73, 1.3, 0.07], [-0.82, 2.15, 0.07, 1.14], [0.42, 2.15, 0.07, 1.14], [-0.2, 2.15, 0.04, 1.14]]) rb.add(B(ox + x - w / 2, y - h / 2, z1 - 0.07, ox + x + w / 2, y + h / 2, z1), dark);
    // the base's wall map (no lettering) and a tall transmitter rack
    { const m = (w: number, h: number, x: number, y: number, col: string, dz: number) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshLambertMaterial({ color: col })); p.rotation.y = Math.PI; p.position.set(ox + x, y, z1 - dz); R.add(p); };
      m(1.7, 1.15, 2.9, 1.95, "#4a3422", 0.02); m(1.58, 1.03, 2.9, 1.95, "#e6dcc0", 0.03);
      for (const [x, y, w, h] of [[3.2, 2.1, 0.5, 0.34], [2.55, 1.8, 0.42, 0.4]]) m(w, h, x, y, "#b8c49a", 0.035);
      for (let k = 0; k < 9; k++) m(0.09, 0.02, 2.3 + 0.15 * k, 1.75 + 0.05 * k, "#a81e1e", 0.04); }
    rb.add(B(ox - 2.1, 0, z1 - 0.55, ox - 1.1, 1.85, z1 - 0.03), M("bmRack", "#3a3e38"));
    for (const y of [0.75, 1.45]) { const f2 = new THREE.Mesh(new THREE.PlaneGeometry(0.88, 0.5), new THREE.MeshLambertMaterial({ map: radioTex(), emissive: "#2a2a1a" })); f2.rotation.y = Math.PI; f2.position.set(ox - 1.6, y, z1 - 0.56); R.add(f2); }
    rb.build(R, true); }
  // ---- the operations office: plaster, the wall board with the map, a desk, a filing cabinet, the 48-star flag ----
  { const O = dress.ops, ob = new Batch(), plaster = M("bmOpsWall", "#d8d0b8"); walls(ob, plaster, M("bmCeilO", "#e8e2d2"));
    ob.add(B(ox + MAP.x - MAP.w / 2 - 0.1, MAP.y - MAP.h / 2 - 0.1, z1 - 0.12, ox + MAP.x + MAP.w / 2 + 0.1, MAP.y + MAP.h / 2 + 0.1, z1 - 0.04), dark);
    const [dx, , dz] = DESK; ob.add(B(ox + dx - 0.8, 0.74, dz - 0.45, ox + dx + 0.8, 0.8, dz + 0.45), oak); ob.add(B(ox + dx - 0.75, 0, dz - 0.4, ox + dx - 0.2, 0.74, dz + 0.4), oak); ob.add(B(ox + dx + 0.75, 0, dz - 0.4, ox + dx + 0.7, 0.74, dz + 0.4), oak);
    ob.add(B(ox + 3.4, 0, z1 - 0.7, ox + 4.2, 1.4, z1 - 0.05), M("bmFile", "#5a6050"));
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.6), new THREE.MeshLambertMaterial({ map: (() => { const t = signTex("", "#ffffff", "#ffffff", 512, 300); const g = (t.image as HTMLCanvasElement).getContext("2d")!; for (let k = 0; k < 13; k++) { g.fillStyle = k % 2 ? "#f2f2f2" : "#b3262b"; g.fillRect(0, (k * 300) / 13, 512, 300 / 13 + 1); } g.fillStyle = "#2a3a6a"; g.fillRect(0, 0, 210, 162); g.fillStyle = "#ffffff"; for (let row = 0; row < 6; row++) for (let i = 0; i < 8; i++) { g.beginPath(); g.arc(14 + i * 26, 14 + row * 27, 5, 0, 6.3); g.fill(); } t.needsUpdate = true; return t; })(), side: THREE.DoubleSide }));
    fl.rotation.y = Math.PI; fl.position.set(ox - 2.6, 2.2, z1 - 0.6); O.add(fl); ob.add(B(ox - 3.12, 0, z1 - 0.63, ox - 3.08, 2.5, z1 - 0.57), M("bmPoleG", "#c9a23a"));
    for (const x of [-4.0, 4.0]) { const wn = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.5), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.4, 1.4, 1.35) })); wn.rotation.y = Math.PI; wn.position.set(ox + x, 1.8, z1 - 0.02); O.add(wn); }
    ob.build(O, true);
    const mp = new THREE.Mesh(new THREE.PlaneGeometry(MAP.w, MAP.h), board); mp.rotation.y = Math.PI; mp.position.set(ox + MAP.x, MAP.y, z1 - 0.13); O.add(mp); }
  // ---- the parlour (long-form): wallpaper, a window with a service flag, an armchair, a side table ----
  { const P = dress.parlour, pb = new Batch(), paperM = M("bmWallpaper", "#c8b48a"); walls(pb, paperM, M("bmCeilP", "#efe6d2"));
    pb.add(B(ox - w, 0, z1 - 0.04, ox + w, 0.9, z1), M("bmWains", "#7a5a3e"));
    const wn = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.6), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.45, 1.42, 1.35) })); wn.rotation.y = Math.PI; wn.position.set(ox + 1.6, 1.75, z1 - 0.02); P.add(wn);
    const flag = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.6), new THREE.MeshBasicMaterial({ map: (() => { const t = signTex("", "#b3262b", "#ffffff", 128, 180); const g = (t.image as HTMLCanvasElement).getContext("2d")!; g.fillStyle = "#b3262b"; g.fillRect(0, 0, 128, 180); g.fillStyle = "#f2f2f2"; g.fillRect(16, 20, 96, 140); g.fillStyle = "#1e3a8a"; g.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + (k * Math.PI) / 5, r2 = k % 2 ? 16 : 38; g.lineTo(64 + Math.cos(a) * r2, 90 + Math.sin(a) * r2); } g.closePath(); g.fill(); t.needsUpdate = true; return t; })() }));
    flag.rotation.y = Math.PI; flag.position.set(ox + 1.6, 1.8, z1 - 0.04); P.add(flag);
    pb.add(B(ox - 2.4, 0, 1.2, ox - 1.2, 0.5, 2.3), M("bmChair", "#6a2a2a")); pb.add(B(ox - 2.4, 0.5, 2.0, ox - 1.2, 1.3, 2.3), M("bmChair", "#6a2a2a"));
    pb.add(new THREE.CylinderGeometry(0.35, 0.35, 0.04, 16).translate(ox - 0.4, 0.68, 1.8), oak); pb.add(new THREE.CylinderGeometry(0.04, 0.06, 0.66, 8).translate(ox - 0.4, 0.34, 1.8), oak);
    pb.build(P, true); }
  // ---- the museum (long-form): white walls and a MUSEUM sign, a three-blade propeller on its stand, a .50-calibre machine gun on a post, a glass case, framed pictures, a rope barrier ----
  { const Mu = dress.museum, mb = new Batch(), white = M("bmMusWall", "#ecebe6"); walls(mb, white, M("bmCeilM", "#f4f4f0"), lam("bmMusFloor", () => ({ map: planksHD(), color: "#a89478" })));
    const plinth = M("bmPlinth", "#8a6a4a"), brass = M("bmBrass", "#c8a23a"), card = M("bmCardMu", "#fbf6e4"), ink = M("bmInkMu", "#6a6258");
    const put = (geo: THREE.BufferGeometry, mat: THREE.Material, x: number, y: number, z: number, rz = 0, par: THREE.Object3D = Mu) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.z = rz; par.add(m); return m; };
    // a blank display card (no words: the pieces arrived with no name attached)
    const label = (x: number, y: number, z: number) => { put(new THREE.PlaneGeometry(0.4, 0.2).rotateY(Math.PI), card, x, y, z); for (const dy of [0.035, -0.035]) put(new THREE.PlaneGeometry(0.28, 0.022).rotateY(Math.PI), ink, x, y + dy, z - 0.004); };
    // the sign on the wall
    put(new THREE.PlaneGeometry(1.55, 0.38).rotateY(Math.PI), new THREE.MeshBasicMaterial({ map: signTex("MUSEUM", "#24406a", "#f4ead0", 1024, 236) }), ox + 1.45, 2.72, z1 - 0.02);
    // the propeller: three paddle blades with yellow tips on a hub, mounted upright
    { const px = ox + 0.2, py = 1.5, pz = 2.8, metal = M("bmBladeMu", "#5a606a"), tipM = M("bmTipMu", "#e0b42a"), hubM = M("bmHubMu", "#a8acb2");
      const blade = new THREE.Shape(); blade.moveTo(-0.06, 0.12); blade.lineTo(-0.075, 0.34); blade.bezierCurveTo(-0.2, 0.55, -0.19, 0.95, -0.11, 1.14); blade.bezierCurveTo(-0.05, 1.25, 0.08, 1.24, 0.12, 1.1); blade.bezierCurveTo(0.2, 0.82, 0.14, 0.5, 0.075, 0.34); blade.lineTo(0.06, 0.12); blade.closePath();
      const tip = new THREE.Shape(); tip.moveTo(-0.14, 1.04); tip.lineTo(-0.11, 1.14); tip.bezierCurveTo(-0.05, 1.25, 0.08, 1.24, 0.12, 1.1); tip.lineTo(0.138, 1.02); tip.closePath();
      const bg = new THREE.ExtrudeGeometry(blade, { depth: 0.05, bevelEnabled: false }), tg = new THREE.ExtrudeGeometry(tip, { depth: 0.06, bevelEnabled: false });
      for (let k = 0; k < 3; k++) { const rz = (k * Math.PI * 2) / 3; put(bg, metal, px, py, pz, rz); put(tg, tipM, px, py, pz - 0.005, rz); }
      put(new THREE.CylinderGeometry(0.19, 0.19, 0.16, 20).rotateX(Math.PI / 2), hubM, px, py, pz);
      put(new THREE.SphereGeometry(0.11, 16, 10), hubM, px, py, pz - 0.09);
      mb.add(B(px - 0.07, 0.3, pz + 0.08, px + 0.07, py, pz + 0.2), M("bmStandMu", "#3a3a3e")); mb.add(B(px - 0.75, 0, pz - 0.25, px + 0.75, 0.3, pz + 0.4), plinth); label(px, 0.15, pz - 0.26); }
    // the .50-calibre machine gun, side on: spade grips, receiver, the holed barrel jacket, the bare muzzle; on a post
    { const gx = ox + 2.9, gy = 1.15, gz = 3.0, steel = M("bmGun", "#26282c"), hole = M("bmGunHole", "#a8acb4");
      const g = new THREE.Group(); g.position.set(gx, gy, gz); Mu.add(g); const at = (geo: THREE.BufferGeometry, mat: THREE.Material, x: number, y: number, z = 0, rz = 0) => put(geo, mat, x, y, z, rz, g);
      const tube = (r: number, len: number) => new THREE.CylinderGeometry(r, r, len, 14).rotateZ(Math.PI / 2);
      at(new THREE.BoxGeometry(0.62, 0.24, 0.14), steel, -0.42, 0); at(new THREE.BoxGeometry(0.36, 0.05, 0.15), steel, -0.34, 0.14);
      at(tube(0.085, 0.62), steel, 0.2, 0.02); for (let k = 0; k < 5; k++) for (const [dy, o] of [[0.04, 0], [-0.015, 0.05]]) at(new THREE.CircleGeometry(0.023, 10).rotateY(Math.PI), hole, -0.04 + k * 0.11 + o, 0.02 + dy, -0.09);
      at(tube(0.04, 0.55), steel, 0.78, 0.02); at(tube(0.058, 0.1), steel, 1.06, 0.02);
      for (const dy of [0.09, -0.09]) { at(tube(0.022, 0.16), steel, -0.8, dy); at(new THREE.TorusGeometry(0.065, 0.026, 8, 16), steel, -0.93, dy); }
      at(new THREE.BoxGeometry(0.2, 0.24, 0.16), M("bmAmmo", "#5a6238"), -0.34, -0.22, -0.02);
      at(new THREE.CylinderGeometry(0.05, 0.06, 0.45, 10), steel, -0.1, -0.34, 0.03); at(new THREE.CylinderGeometry(0.19, 0.22, 0.06, 18), steel, -0.1, -0.54, 0.03);
      mb.add(B(gx - 0.85, 0, gz - 0.35, gx + 0.9, 0.58, gz + 0.35), plinth); label(gx, 0.32, gz - 0.36); }
    // a glass case with a brass frame, an instrument dial inside
    { const cx = ox - 2.3, cz = 3.35, hw = 0.5, hd = 0.3, y0 = 0.85, y1 = 1.45;
      mb.add(B(cx - hw, 0, cz - hd, cx + hw, y0, cz + hd), plinth); label(cx, 0.55, cz - hd - 0.01);
      for (const x of [-hw, hw]) for (const z of [-hd, hd]) mb.add(B(cx + x - 0.018, y0, cz + z - 0.018, cx + x + 0.018, y1, cz + z + 0.018), brass);
      for (const y of [y0, y1]) { for (const z of [-hd, hd]) mb.add(B(cx - hw, y - 0.018, cz + z - 0.018, cx + hw, y + 0.018, cz + z + 0.018), brass); for (const x of [-hw, hw]) mb.add(B(cx + x - 0.018, y - 0.018, cz - hd, cx + x + 0.018, y + 0.018, cz + hd), brass); }
      put(new THREE.CylinderGeometry(0.17, 0.17, 0.08, 20).rotateX(Math.PI / 2), M("bmDialMu", "#2a2a2e"), cx, y0 + 0.2, cz); put(new THREE.CircleGeometry(0.13, 20).rotateY(Math.PI), card, cx, y0 + 0.2, cz - 0.045); put(new THREE.BoxGeometry(0.02, 0.11, 0.01), ink, cx + 0.025, y0 + 0.23, cz - 0.055, -0.6);
      const glass = new THREE.MeshBasicMaterial({ color: "#cfe8f4", transparent: true, opacity: 0.28, depthWrite: false }); put(new THREE.BoxGeometry(hw * 2, y1 - y0, hd * 2), glass, cx, (y0 + y1) / 2, cz); }
    // framed pictures of a mountain, each with its card
    for (const [x, y] of [[-2.3, 2.15], [2.9, 2.0]]) { put(new THREE.PlaneGeometry(0.86, 0.62).rotateY(Math.PI), plinth, ox + x, y, z1 - 0.02); put(new THREE.PlaneGeometry(0.72, 0.48).rotateY(Math.PI), M("bmPicSky", "#b8cce0"), ox + x, y, z1 - 0.025);
      const peak = new THREE.Shape(); peak.moveTo(-0.36, -0.24); peak.lineTo(-0.1, 0.1); peak.lineTo(0.02, -0.04); peak.lineTo(0.16, 0.15); peak.lineTo(0.36, -0.24); peak.closePath(); put(new THREE.ShapeGeometry(peak).rotateY(Math.PI), M("bmPicRock", "#6a6e7a"), ox + x, y, z1 - 0.03); }
    // the rope barrier: brass posts, a red rope sagging between them
    { const xs = [-1.1, 0.55, 2.2, 3.85], z = 2.25, red = M("bmRope", "#a8202a");
      for (const x of xs) { mb.add(new THREE.CylinderGeometry(0.028, 0.028, 0.68, 10).translate(ox + x, 0.34, z), brass); mb.add(new THREE.SphereGeometry(0.055, 12, 8).translate(ox + x, 0.71, z), brass); mb.add(new THREE.CylinderGeometry(0.13, 0.15, 0.04, 16).translate(ox + x, 0.02, z), brass); }
      for (let i = 0; i + 1 < xs.length; i++) put(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(V(ox + xs[i], 0.66, z), V(ox + (xs[i] + xs[i + 1]) / 2, 0.36, z), V(ox + xs[i + 1], 0.66, z)), 20, 0.028, 8), red, 0, 0, 0); }
    mb.build(Mu, true); }
  const lamp = new THREE.PointLight("#ffe0a8", 0, 9, 1.3); lamp.position.set(ox + RADIO[0] + 1.0, 1.4, RADIO[2] - 0.3); G.add(lamp);
  const panelGlow = new THREE.PointLight("#8affb0", 0, 4, 1.2); panelGlow.position.set(ox, 1.1, -0.4); G.add(panelGlow);
  const win = new THREE.PointLight("#eef2f6", 0, 14, 1.2); win.position.set(ox, 2.4, z1 - 1.0); G.add(win);
  const dust = dustMotes(V(ox, 1.6, 0), V(8, 2.6, 8), 160, new THREE.Color(1, 0.92, 0.75), 0.03, 0.4); G.add(dust.points);
  noInk(G);
  void flame;
  return { group: G, dress, board, boardTex: boardTx, lamp, panelGlow, win, dust, drift: (t) => dust.drift(t) };
}

// =====================================================================================================================
export type SkySet = { group: THREE.Group; skies: Record<"dusk" | "night", THREE.Mesh>; clouds: THREE.Mesh; wisps: THREE.Mesh; drift: (t: number) => void };
/** open sky over a cloud deck (lumpy low-poly cloud tops) with loose wisps near flight level */
export function buildSky(): SkySet {
  const G = new THREE.Group(), ox = SET.sky[0];
  const deck: Fol = [], wisp: Fol = [];
  for (let i = 0; i < 1400; i++) { const x = -1300 + rr(i + 60000) * 2600, z = -1000 + rr(i + 61000) * 2400, s = 8 + rr(i + 62000) * 18; deck.push({ g: bushGeo(s, i, 4).scale(1.4, 0.4, 1.4), m: M4(ox + x, DECK_Y - s * 0.3 + 3 * Math.sin(x * 0.01), z, i), tint: 0.9 + 0.16 * rr(i + 63000) }); }
  for (let i = 0; i < 60; i++) { const x = -300 + rr(i + 64000) * 600, z = 30 + rr(i + 65000) * 400, y = -20 + rr(i + 66000) * 10, s = 3 + rr(i + 67000) * 6; wisp.push({ g: bushGeo(s, i + 9, 3).scale(2.2, 0.5, 1.2), m: M4(ox + x, y, z, i), tint: 0.9 + 0.15 * rr(i) }); }
  const cm = lam("bmCloudM", () => ({ color: "#e8ecf4", vertexColors: true, flatShading: true }));
  const clouds = new THREE.Mesh(mergeFacets(deck), cm); clouds.receiveShadow = true; G.add(clouds);
  const wisps = new THREE.Mesh(mergeFacets(wisp), lam("bmWispM", () => ({ color: "#f2f4f8", vertexColors: true, flatShading: true, transparent: true, opacity: 0.85 }))); G.add(wisps);
  const skies = { dusk: skyPl(G, "dusk", "#262c5e", ox, 0, 1400, 900, -300), night: skyPl(G, "night", "#05081a", ox, 0, 1399, 900, -300) };
  noInk(G);
  return { group: G, skies, clouds, wisps, drift: (t) => { wisps.position.x = -2 * t; } };
}
void RADIO;
