// The Old Man of the Mountain: where things stand. Two sets far apart along x; only the one in shot is switched on.
// In every set the cameras usually sit on the -z side looking toward +z, so world +x is screen LEFT.
//   notch  Franconia Notch, N.H.: the valley floor at y ~ 0 with Profile Lake in it (its middle at LAKE), Cannon Mountain
//          rising on the +x side (screen left) to the cliff top 366 m (1,200 ft) up, where the five ledges of the Old Man
//          stick out from the cliff's edge toward -x (he looks screen right), seen in profile from the lake (from -z).
//          The highway runs along the valley on the -x side; Profile Plaza and its seven steel profilers stand on the
//          lake's north shore (-z).
//   room   the state legislature's chamber (1945): the FDNY Short's room set, reused (fdny/fsets.ts buildRoom).
export type V3 = [number, number, number];
export const FPS = 30;

export type SetKey = "notch" | "room";
export const SET: Record<SetKey, V3> = { notch: [0, 0, 0], room: [5000, 0, 0] };
const at = (k: SetKey) => (x: number, y: number, z: number): V3 => [SET[k][0] + x, SET[k][1] + y, SET[k][2] + z];
export const Nt = at("notch"), Rm = at("room");

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const sst = (a: number, b: number, x: number) => { const u = clamp01((x - a) / (b - a)); return u * u * (3 - 2 * u); };

/** the top of the forehead, where the face meets the cliff's edge (the face looks toward -x) */
export const FACE = { x: 0, y: 366, z: 820, depth: 7.5 };
/** the profile's outline, face-local (x toward the face's front is negative, y down from the forehead's top), from the
 *  forehead's top to the neck; five ledges: forehead, nose, upper lip, mouth / lower lip, chin. [x, y] metres */
export const PROFILE: [number, number][] = [
  [0.6, 0], [-1.2, 0.0], [-2.8, -0.5], [-4.0, -1.4], [-4.8, -2.5], [-4.9, -3.1], [-4.0, -3.5], [-3.4, -3.9], [-3.8, -4.5], [-4.9, -5.2], [-6.1, -5.9],
  [-7.4, -6.5], [-6.6, -6.75], [-5.0, -6.95], [-4.6, -7.2], [-5.3, -7.7], [-5.2, -8.2], [-4.0, -8.5], [-3.8, -8.9], [-4.8, -9.3], [-5.2, -9.9],
  [-5.9, -10.6], [-6.0, -11.2], [-5.2, -11.9], [-3.6, -12.4], [-2.2, -12.7], [-1.0, -13.0]];
/** where each ledge ends (y, face-local, top down): the joints between the five blocks */
export const LEDGE_Y = [0, -3.65, -7.0, -8.55, -9.75, -13.1];
/** the forehead's top, where the 1916 tie rods are anchored (face-local x on the forehead; the U-bolts back on the cliff) */
export const RODS = { fx: [-2.6, -1.9, -2.8], fz: [-1.6, 0.2, 1.9], bx: 4.2, tx: 3.55 };

/** Profile Lake (its middle, its half sizes) at y = 0, and Profile Plaza on its north shore */
export const LAKE = { x: -6, z: 0, rx: 70, rz: 150 };
/** the lake's shore wobble (contact review 3: from the brow the lake read as a puddle in a hard ring): coves and points round its
 *  south, east and west sides; none north of z -40, so the north shore (the plaza, the quarter, David, the trail crew) stays put */
export const lakeWob = (x: number, z: number) => { const a = Math.atan2((z - LAKE.z) / LAKE.rz, (x - LAKE.x) / LAKE.rx), w = sst(-40, 20, z);
  // (contact review 4, #16 cloudsb: seen from the north shore the lake lay between two ruler-straight shores; the north end now
  // has its own finer wobble, coves and points a few metres deep along x, fading in as the south's bigger one fades out)
  return 1 + w * (0.11 * Math.sin(3 * a + 1.0) + 0.06 * Math.sin(5 * a + 2.3) + 0.035 * Math.sin(11 * a + 0.4))
    + (1 - w) * (0.042 * Math.sin(7 * a + 0.7) + 0.03 * Math.sin(13 * a + 1.9) + 0.02 * Math.sin(23 * a + 0.3) + 0.012 * Math.sin(37 * a + 2.1)); };
/** how far out from the lake's middle (1 = about its shore), wobble included */
export const lakeQ = (x: number, z: number) => Math.hypot((x - LAKE.x) / LAKE.rx, (z - LAKE.z) / LAKE.rz) / lakeWob(x, z);
/** the plaza: a paved pad (its middle, half sizes, its top); the seven profilers stand in a row along x at z = PLAZA.rowZ,
 *  each with its marker 1.5 m behind it (toward -z) */
export const PLAZA = { x: -8, z: -192, hx: 18, hz: 9, y: 1.6, rowZ: -190, markD: 1.5 };
export const PROFILERS: number[] = [-12.8, -11.2, -9.6, -8, -6.4, -4.8, -3.2];
/** the highway along the valley (its middle line x), a car in its lane (on the asphalt: contact review 3 saw it on the lawn), the route sign beside it */
export const ROAD = { x: -118, w: 9, carX: -116.75, carZ: -70, signX: -108.5, signZ: -56 };
/** a steel truss bridge across the lake's south outlet (along x; its deck's top at y): the state bridge man's work */
export const BRIDGE = { x: -6, z: 158, L: 40, y: 4.2, w: 3.4 };
/** the bolted splice plates on the bridge's truss posts: their nut's height above the deck (Niels's wrench is on one) */
export const BOLT_Y = 0.84;
/** the 1805 surveyors' spot on the valley floor, looking up at the cliff */
export const SURVEY = { x: -60, z: 300 };
/** the knob the surveyors stand on (its middle at SURVEY; h its height, flat inside r0, down to the valley floor at r1) */
export const KNOB = { x: SURVEY.x, z: SURVEY.z, h: 14, r0: 9, r1: 16.5 };

/** the crest of Cannon Mountain's ridge along z (its height on the cliff's edge, x = 0): the face's promontory at z ~ 806-834,
 *  a steep north end falling toward the lake, rising slowly to the summit behind */
const crest = (z: number) => z >= 806 ? 366 + 70 * sst(840, 1700, z) : 150 * sst(120, 700, z) + 216 * sst(700, 806, z) * (0.35 + 0.65 * sst(700, 806, z));
/** a little round unevenness (products of sines: no long ridges) */
const bump = (x: number, z: number, a: number) => a * (0.55 * Math.sin(x * 0.043 + 1.3) * Math.sin(z * 0.037 + 0.4) + 0.3 * Math.sin(x * 0.11 + z * 0.07) * Math.sin(z * 0.13 - x * 0.05 + 2.1) + 0.15 * Math.sin(x * 0.29 + 0.7) * Math.sin(z * 0.31 + 1.9));
/** the valley floor: about 1.5 m above the lake, Profile Lake's bed sunk under it, the east wall (Eagle Cliff, Lafayette)
 *  rising on the far -x side */
const valley = (x: number, z: number) => {
  let y = 1.5 + bump(x, z, 1.2) + 0.004 * Math.abs(z);
  const q = lakeQ(x, z); if (q < 1.15) y -= 5.5 * sst(1.15, 0.55, q) + 0.3 * (1 - sst(0.9, 1.15, q));
  // the east wall: a ridge of peaks and saddles along z, never one flat crest line (contact review 2: it read as a curtain)
  y += (440 + 120 * Math.sin(z * 0.0045 + 0.6) + 80 * Math.sin(z * 0.013 + 2.1) + 35 * Math.sin(z * 0.031)) * sst(-330, -1000, x) + bump(x, z, 30) * sst(-330, -600, x);
  // the surveyors' knob (1805): a granite knob about 14 m high on the valley floor south of the lake, its sides dropping steeply from a sharp brink and easing out
  // to a gentle apron at its foot, its top a low grassy dome
  // enough for two men to stand on; from its foot the two stand against the cliff with the face above them (contact review
  // 3: from level ground the men and the face 366 m up could never share one picture)
  { const dx = x - KNOB.x, dz = z - KNOB.z, a = Math.atan2(dz, dx), r = Math.hypot(dx, dz) / (1 + 0.12 * Math.sin(3 * a + 1) + 0.06 * Math.sin(5 * a + 2)); const u = Math.max(0, Math.min(1, (r - KNOB.r0) / (KNOB.r1 - KNOB.r0))); y += KNOB.h * (1 - u) * (1 - u) + 1.2 * sst(KNOB.r0, 2, r); }
  // the plaza's pad
  if (Math.abs(x - PLAZA.x) < PLAZA.hx + 6 && Math.abs(z - PLAZA.z) < PLAZA.hz + 6) { const k = sst(PLAZA.hx + 6, PLAZA.hx, Math.abs(x - PLAZA.x)) * sst(PLAZA.hz + 6, PLAZA.hz, Math.abs(z - PLAZA.z)); y = y * (1 - k) + PLAZA.y * k; }
  // the road's bed
  { const k = sst(ROAD.w / 2 + 5, ROAD.w / 2, Math.abs(x - ROAD.x)); y = y * (1 - k) + (1.8 + 0.002 * z) * k; }
  // the notch's two far ends closed by ridges of peaks and saddles (contact review 4: seen from the brow the valley ended in
  // one ruler-straight hazy shelf, the ground sheet's own far edge, like the end of a table): to the north beyond the lake,
  // and to the south beyond the cliff; each crest wanders along z, its peaks of uneven height and width along x, and it drops
  // a little behind (added after the road's and the plaza's beds, so the road runs in under the ridge's foot, not through it)
  if (z < -490 || z > 1395) { const pk = (x: number, P: number[][]) => 30 + P.reduce((m, [c, h, w]) => m + h * Math.exp(-((x - c) / w) * ((x - c) / w)), 0) + 12 * Math.sin(x * 0.021 + 0.7);
    const PN = [[-700, 150, 120], [-520, 190, 110], [-330, 100, 100], [-170, 170, 115], [-10, 120, 95], [150, 185, 120], [340, 130, 105], [520, 170, 125]];
    const PS = [[-640, 160, 115], [-450, 110, 100], [-280, 190, 120], [-90, 130, 105], [80, 175, 115], [260, 115, 100], [450, 185, 125]];
    const zn = -640 - 60 * Math.sin(x * 0.006 + 0.8) - 25 * Math.sin(x * 0.017 + 2.4), zs = 1650 + 90 * Math.sin(x * 0.005 + 2.2) + 40 * Math.sin(x * 0.015 + 0.9);
    // (faded out under the east wall, which closes those corners already: stacked on it they made a taller, spiky crest)
    const ew = 1 - sst(-300, -620, x);
    y += ew * pk(x, PN) * sst(zn + 60, zn - 260, z) * (1 - 0.25 * sst(zn - 280, zn - 360, z)) + bump(x, z, 14) * sst(zn + 60, zn - 220, z);
    y += ew * pk(x, PS) * sst(zs - 120, zs + 480, z) * (1 - 0.25 * sst(zs + 520, zs + 760, z)) + bump(x, z, 18) * sst(zs - 120, zs + 400, z); }
  return y;
};
/** where the cliff's edge runs (x, metres): straight through the face's promontory (z 800-842), then curling away west (+x)
 *  behind it, ragged, so that from the lake the cliff behind the face is a shoulder rising to the upper left (contact review
 *  1: an edge straight along z, seen end-on from the lake, read as a flat-topped concrete pillar) */
export const edgeX = (z: number) => z > 842 ? 0.42 * (z - 842) + 5 * Math.sin(z * 0.031) * sst(842, 900, z) + 3 * Math.sin(z * 0.087 + 1.3) * sst(842, 900, z)
  : z < 800 ? -0.05 * (800 - z) + 3 * Math.sin(z * 0.07) * sst(800, 760, z) : 0;
/** Cannon Mountain: its cliff top level near the face (where people stand), rising behind toward the summit to the west (+x),
 *  the east face (-x) dropping almost sheer for the first few metres under the edge, then steeply (buttresses and gullies,
 *  round bumps, never one straight plane) down to the talus */
/** how much the cliff's rim is rounded at z: none on the face's promontory (the ledges sit on a sheer edge there), full
 *  along the rest of the edge (contact review 3: a sharp rim, diagonal to the ground mesh, read as a staircase on the sky) */
const rimW = (z: number) => Math.max(sst(836, 852, z), sst(806, 790, z));
/** the rounded rim: the top dips toward the edge over RIM_T metres (curling back into the hill) and the wall starts gently,
 *  its slope growing to full over RIM_R metres, both matching at the edge (no corner for the mesh to step on) */
const RIM_T = 5, RIM_R = 7;
/** rock bands (contact review 3: the cliff read as one smooth sheet with a ruler-straight edge): a drop v (metres under the
 *  top) is pulled toward a terrace of 26 m steps (steep rock, then a narrower sloping ledge), the steps wandering up and down
 *  along z so they never make level lines; none in the top 14 m (the face's own wall) and only over the fine cliff sheet */
const TERR_H = 26;
const terr = (v: number, z: number) => { const ph = 0.55 * Math.sin(z * 0.029 + 0.7) + 0.4 * Math.sin(z * 0.083 + 2.3), u = v / TERR_H + ph, fl = Math.floor(u), fr = u - fl;
  // patchy: the bands fade in and out along the wall and down it, so they break into short steps instead of running as stripes
  const patch = sst(-0.2, 0.6, Math.sin(z * 0.047 + v * 0.031 + 1.7) * Math.sin(z * 0.019 - v * 0.013 + 0.4) + 0.25 * Math.sin(z * 0.11 + v * 0.07));
  return v + 0.5 * TERR_H * (sst(0.3, 1.0, fr) - fr) * patch * 0.4 * sst(14, 30, v) * sst(690, 730, z) * sst(1145, 1105, z); };
const cannon = (x: number, z: number) => {
  const t0 = crest(z), t = 366 - terr(366 - t0, z), xr = x - edgeX(z), w = rimW(z), sharp = cannonSharp(x, z, t, xr);
  if (w <= 0) return sharp;
  // the top: lowered by a parabola, RIM_T*0.6 at the edge, rising inland at 1.2 m per metre at the edge
  if (xr >= 0) return sharp - w * (xr < RIM_T ? (0.6 * (RIM_T - xr) * (RIM_T - xr)) / RIM_T : 0);
  // the wall: starts at the same height and the same slope (5 x 0.24 = 1.2), steepening to the sheer wall over RIM_R metres
  const d = -xr, dr = d < RIM_R ? 0.24 * d + (0.76 * d * d) / (2 * RIM_R) : d - 0.38 * RIM_R;
  return (1 - w) * sharp + w * (cannonSharp(x, z, t, -dr) - 0.6 * RIM_T);
};
const cannonSharp = (x: number, z: number, t: number, xr: number) => {
  if (xr >= 0) return t + 0.22 * Math.max(0, xr - 3) * sst(3, 14, xr) * sst(740, 806, z) + 150 * sst(18, 420, xr) * sst(700, 860, z) + bump(x, z, 3) * sst(10, 40, xr);
  const d = -xr, k = 2.75 + 0.7 * Math.sin(z * 0.045 + 0.8) * sst(4, 30, d), drop = terr(5 * Math.min(d, 3) + (d > 3 ? k * (d - 3) : 0) - (d > 90 ? 1.2 * (d - 90) : 0), z + 0.6 * d);
  // buttresses and ribs down the wall (contact review 2: the edge seen from the lake ran ruler-straight from top to foot)
  const rib = (3.2 * Math.sin(d * 0.19 + z * 0.045) + 1.6 * Math.sin(d * 0.47 + z * 0.11 + 1.7) + 0.8 * Math.sin(d * 1.1 + z * 0.23)) * sst(5, 14, d);
  // the sheer top wall (its first ~15 m, the face's own height): lumps and shallow grooves so, seen edge-on, it is not one flat
  // ruler-straight plane (contact review 4: the opener's wall read as concrete); none on the rock right round the ledges
  const lump = (2.6 * Math.sin(z * 0.41 + d * 1.3 + 0.7) * Math.sin(d * 2.1 - z * 0.17) + 1.6 * Math.sin(z * 0.93 + d * 0.6 + 2.2) + 0.9 * Math.sin(z * 1.7 - d * 2.7)) * sst(0.2, 1.4, d) * sst(6, 1, d) * sst(5.2, 8.5, Math.abs(z - 820.5));
  // round bosses and hollows over the wall's own two directions (along it and down it: functions of z and the depth under the top,
  // never of d alone), as a horizontal give of the wall turned into height by its slope. (Contact review 4, new 3: the old
  // z-heavy terms, a 100 m fold and a bump in x, gave the cliff seen from the valley fine vertical striations like a curtain.)
  return t - drop + rib + lump + k * wallBoss(z, drop) * sst(5, 30, d);
};
const wallBoss = (z: number, v: number) => 1.8 * Math.sin(z * 0.071 + v * 0.043 + 0.8) * Math.sin(z * 0.052 - v * 0.061 + 2.1)
  + 0.8 * Math.sin(z * 0.13 + v * 0.097 + 1.9) * Math.sin(z * 0.109 - v * 0.12 + 0.3) + 0.35 * Math.sin(z * 0.27 + v * 0.24) * Math.sin(z * 0.23 - v * 0.31 + 1.7);
/** rock relief on Cannon's steep faces: bosses and hollows a few metres across (products of sines: no long ridges), none on
 *  the face's own wall round the ledges, faded in with the slope so the cliff top and the forest stay as they are */
const relief = (x: number, z: number, y: number) => {
  const e = 1.5, sl = Math.abs(cannon(x + e, z) - cannon(x - e, z)) / (2 * e) + Math.abs(cannon(x, z + e) - cannon(x, z - e)) / (2 * e);
  const w = sst(0.9, 1.8, sl) * sst(690, 730, z) * sst(1145, 1105, z) * sst(1.5, 6, Math.hypot(Math.max(0, Math.abs(z - 820.5) - 4.5), Math.max(0, 352.5 - y)));
  if (w <= 0) return 0;
  // (contact review 4, new 3: the old terms ran x through the wall's depth, so they stretched down the wall into fine vertical
  // striations like a curtain: now products of sines of z and the height y only, so the bosses are as tall as they are wide)
  return w * (1.5 * Math.sin(z * 0.21 + y * 0.17 + 1.3) * Math.sin(z * 0.17 - y * 0.23 + 0.4) + 0.9 * Math.sin(z * 0.43 + y * 0.37 + 0.5) * Math.sin(z * 0.37 - y * 0.41 + 2.2) + 0.45 * Math.sin(z * 0.9 + y * 0.83 + 1.1) * Math.sin(z * 0.77 - y * 0.91 + 0.3));
};
/** ground height anywhere in the notch set (set-local x, z) */
export const groundY = (x: number, z: number) => { const qL = lakeQ(x, z), c = cannon(x, z) - (qL < 0.97 ? 40 * sst(0.97, 0.8, qL) : 0), v = valley(x, z);
  // (the mountain's foot is kept out of the lake's bed: its bumps made a green island in the water)
  return c > v ? Math.max(v, c + relief(x, z, c)) : v; };
/** the cliff-top ground near the face (people stand here: x 0.5 .. 14 behind the forehead) */
export const topY = (x: number, z: number) => groundY(x, z);

export const SUN: V3 = [-0.5, 0.72, -0.48];

// ---- the room (room-local): the FDNY room's layout ----
export { ROOM, DESK } from "../fdny/place";
