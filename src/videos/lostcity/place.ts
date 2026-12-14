// The Lost City Short: where things stand. Two sets far apart along x.
//   valley  the Moapa valley of the Muddy River, Nevada (the same ground as the Lake Mead Short's Overton Arm): the river winds
//           along +z down the middle (RIVER level), the Lost City's adobe ruins stand on a level terrace on the +x side (LC,
//           the old St. Thomas flat), a smaller house on the ridge above it (RIDGE) stays dry when the lake comes up. The
//           museum stands on a hilltop pad far up the valley (MUS), with its rebuilt pueblo and pit house beside it.
//           The water's level is set per shot: the river (RIVER), rising after the dam closed, the lake over the terrace.
//   dam     Black Canyon and Hoover Dam: a narrow gorge, the concrete arch across it, the river below, the lake rising behind.
// Scale: metres.
export type V3 = [number, number, number];
export const FPS = 30;

export type SetKey = "lake" | "dam";
export const SET: Record<SetKey, V3> = { lake: [0, 0, 0], dam: [9000, 0, 0] };
const at = (k: SetKey) => (x: number, y: number, z: number): V3 => [SET[k][0] + x, SET[k][1] + y, SET[k][2] + z];
export const Lk = at("lake"), Dm = at("dam");

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const sstep = (a: number, b: number, x: number) => { const u = clamp01((x - a) / (b - a)); return u * u * (3 - 2 * u); };

// ---- the lake ----
export const WATER_1948 = 0, WATER_NOW = -40;
/** the arm's middle line (x at z) */
export const midX = (z: number) => 60 * Math.sin(z * 0.0021) + 30 * Math.sin(z * 0.0053 + 1);
/** St. Thomas: a level flat on the arm's +x side, under 1948's water and dry today */
export const ST = { x: 245, z: 300, r: 70, y: -27 };
/** the Lost City's terrace (the same flat) */
export const LC = ST;
/** the museum's hilltop pad, Overton */
export const MUS = { x: 500, z: 1100, r: 42, y: 25 };
/** how far the museum's knoll lifts its yard over the old pad (metres) */
export const MUS_KNOLL = 11;
/** the small house on the ridge above the terrace (stays above the lake) */
export const RIDGE = { x: 334, z: 300 };
/** the Muddy River's level before the dam (the channel bottom is at -62) */
export const RIVER = -60;
/** the shoreline's distance from the middle line wanders, so no bank runs straight */
const shoreD = (z: number) => 40 * Math.sin(z * 0.007) + 25 * Math.sin(z * 0.017 + 2);
/** the 1948 shore's headlands and coves (metres up or down) */
const shoreBump = (x: number, z: number) => 4.2 * Math.sin(z * 0.021 + x * 0.006 + 0.5) * Math.sin(z * 0.0093 - x * 0.011 + 1.1) + 2.4 * Math.sin(z * 0.053 - x * 0.017 + 1.9) + 1.1 * Math.sin(z * 0.13 + x * 0.07);
/** ground height (set-local x, z). The same function is written in GLSL for the water's shallows (lakeGLSL below) */
export const lakeY = (x: number, z: number) => {
  const d = Math.abs(x - midX(z)) + shoreD(z);
  let y = -62 + 62 * sstep(60, 340, d);
  // the desert hills above the 1948 shore: rounded, uneven, rising to ranges further back
  y += 22 * sstep(330, 430, d) + 95 * sstep(420, 950, d) * (0.65 + 0.35 * Math.sin(z * 0.004 + x * 0.002))
    + 14 * Math.sin(z * 0.011 + x * 0.007) * Math.sin(x * 0.013 - z * 0.005) * sstep(340, 520, d);
  // the drowned banks: spurs and gullies down the slope, so today's shoreline wanders in and out (Lake Mead review 2: one
  // smooth slope cut a dead-straight shoreline on a flat tilted sheet). None in the channel or at the 1948 shore
  y += (6 * Math.sin(z * 0.043 + x * 0.011) * Math.sin(x * 0.029 + 1.3) + 3.5 * Math.sin(z * 0.071 - x * 0.023 + 0.7)) * sstep(80, 150, d) * (1 - sstep(260, 320, d));
  // the 1948 shore: headlands and coves (Lake Mead review 3: flat sand meeting flat water drew one ruled straight shoreline in
  // every water shot), so the waterline wanders in and out and the near bank rises from it in uneven humps
  y += shoreBump(x, z) * sstep(250, 320, d) * (1 - sstep(430, 520, d));
  // the St. Thomas flat: levelled, a gentle slope down toward today's water
  const sd = Math.hypot(x - ST.x, z - ST.z), k = 1 - sstep(ST.r * 0.6, ST.r * 1.4, sd);
  y = y * (1 - k) + (ST.y - 0.02 * (ST.x - x)) * k;
  // the museum's hilltop pad in Overton (level, its edge rounding down into the hill)
  const md = Math.hypot(x - MUS.x, z - MUS.z), km = 1 - sstep(MUS.r * 0.7, MUS.r * 1.6, md);
  y = y * (1 - km) + (MUS.y + 0.004 * (x - MUS.x)) * km;
  // (round-4 group 11, review 3 N21: "on a hill in Overton" showed no hill: the pad was a shelf cut into the slope, the land
  // rising behind it) the pad stands on its own knoll: its yard (34 m round to the west, south and east: every other museum
  // shot's ground) is lifted MUS_KNOLL m and the knoll's sides fall away all round to the old ground by about 60 m out (inside
  // the fine ground sheet's sunk margin)
  // its north side (behind the building's north end, where no other shot stands) falls away close to the building, so from
  // down that slope the museum stands at the top of the hill
  // (a concave profile there, steepest at the brow, so the brow hides little of the building from down the slope); its south
  // side's top reaches out to 57 m (the rebuilt pueblo's and pit house's yard, where shot 21's far worker stands)
  const tn = md > 1e-3 ? clamp01((z - MUS.z) / md) : 0, ts = md > 1e-3 ? clamp01((MUS.z - z) / md) : 0, rf = 34 - 18 * tn * tn + 23 * ts * ts, rk = 62 - 4 * tn * tn + 10 * ts * ts;
  const ku = clamp01((md - rf) / (rk - rf)), pS = 1 - ku * ku * (3 - 2 * ku), pN = (1 - ku) * (1 - ku);
  y += MUS_KNOLL * (pS + (pN - pS) * tn * tn);
  return y;
};
/** the same in GLSL (for the water: depth under the surface, the shore's edge) */
export const lakeGLSL = `
float sst(float a, float b, float x){ float u = clamp((x - a) / (b - a), 0.0, 1.0); return u * u * (3.0 - 2.0 * u); }
float midX(float z){ return 60.0 * sin(z * 0.0021) + 30.0 * sin(z * 0.0053 + 1.0); }
float lakeY(float x, float z){
  float d = abs(x - midX(z)) + 40.0 * sin(z * 0.007) + 25.0 * sin(z * 0.017 + 2.0);
  float y = -62.0 + 62.0 * sst(60.0, 340.0, d);
  y += 22.0 * sst(330.0, 430.0, d) + 95.0 * sst(420.0, 950.0, d) * (0.65 + 0.35 * sin(z * 0.004 + x * 0.002)) + 14.0 * sin(z * 0.011 + x * 0.007) * sin(x * 0.013 - z * 0.005) * sst(340.0, 520.0, d);
  y += (6.0 * sin(z * 0.043 + x * 0.011) * sin(x * 0.029 + 1.3) + 3.5 * sin(z * 0.071 - x * 0.023 + 0.7)) * sst(80.0, 150.0, d) * (1.0 - sst(260.0, 320.0, d));
  y += (4.2 * sin(z * 0.021 + x * 0.006 + 0.5) * sin(z * 0.0093 - x * 0.011 + 1.1) + 2.4 * sin(z * 0.053 - x * 0.017 + 1.9) + 1.1 * sin(z * 0.13 + x * 0.07)) * sst(250.0, 320.0, d) * (1.0 - sst(430.0, 520.0, d));
  float sd = length(vec2(x - ${ST.x.toFixed(1)}, z - ${ST.z.toFixed(1)})), k = 1.0 - sst(${(ST.r * 0.6).toFixed(1)}, ${(ST.r * 1.4).toFixed(1)}, sd);
  y = y * (1.0 - k) + (${ST.y.toFixed(1)} - 0.02 * (${ST.x.toFixed(1)} - x)) * k;
  return y;
}`;
export const SUN_DAY: V3 = [0.45, 0.62, 0.62];

// ---- the dam ----
/** Black Canyon (set-local): the gorge runs along z, its floor at y = 0, the walls rising to CANYON_H; the dam's arch crosses it at z = 0 */
export const CANYON_H = 95, DAM_H = 78, DAM_Z = 0;
/** the gorge's half width at height y */
export const gorgeW = (y: number) => 14 + 0.55 * Math.max(0, y);
/** the canyon ground (set-local x, z) */
export const damY = (x: number, z: number) => { const c = 6 * Math.sin(z * 0.013) + 3 * Math.sin(z * 0.041 + 1); const d = Math.abs(x - c);
  // walls: steep, bulging, rounded (no strata), up to a rough rim, then rolling desert
  let y = d < 14 ? 0 : Math.min(CANYON_H, (d - 14) / 0.55); y += (4 * Math.sin(z * 0.07 + x * 0.05) * Math.sin(x * 0.11 - z * 0.03) + 2.5 * Math.sin(z * 0.19 + 1.3 * x * 0.1)) * sstep(14, 30, d);
  y += 25 * sstep(CANYON_H + 30, 400, d * 0.55 + 14) * (0.6 + 0.4 * Math.sin(z * 0.01 + x * 0.007));
  return y + damRock(x, z) * sstep(14.5, 19, d) * (1 - sstep(ROCK_TOP[0], ROCK_TOP[1], d)); };
/** (Lost City review 3, N15: both canyon walls read as smooth flat brown slabs, cardboard) rounded rock bosses on the walls only (from the waterline to the rim; the desert above stays smooth) at
 *  three sizes (about 40, 17 and 8 m across on the face), products of sines on a lightly warped grid, so they are round on the
 *  61-degree face (x is squeezed about 2:1 by the slope) and never run in long slanted ridges or ruled lines. Mirrored in damGLSL */
// (Lost City review 4, new fault 5: from high over the canyon the walls read as crumpled foil with needle-spike skylines) the
// bosses had run on past the rim (d 66) across the flat desert top to d 178, where their 4-9 m bumps stood up as spikes along
// both skylines: they now stop at the rim (ROCK_TOP, d 58-70), and the smallest bosses are cut to a trace, the big ones grown,
// so what is left reads as large round lumps at a distance
export const ROCK_TOP: [number, number] = [58, 70];
export const damRock = (x: number, z: number) => { const zz = z + 5 * Math.sin(x * 0.29 + 0.4), xx = x + 1.6 * Math.sin(z * 0.21 + 1.2);
  return 4.4 * Math.sin(zz * 0.15) * Math.sin(xx * 0.31 + 1) + 1.7 * Math.sin(zz * 0.36 + 2) * Math.sin(xx * 0.72 + 0.3) + 0.3 * Math.sin(zz * 0.8 + 0.5) * Math.sin(xx * 1.6 + 1.3); };

// ---- the houses (plans shared by the sets and the story) ----
/** a house of rooms: nx by nz cells of `cell` metres round (cx, cz), turned ry; rooms in `skip` left out; `two`: a second storey */
export type Plan = { cx: number; cz: number; nx: number; nz: number; cell: number; ry: number; skip: Set<string>; two: Set<string>;
  /** as a ruin: its walls' lowest height and the extra up to the tallest (metres), and the share of wall pieces fallen away */ ruinH?: [number, number]; gap?: number;
  /** as a ruin: its stones' size (1 = the city's rubble; bigger: no rubble mound along the feet) and a packed-earth floor colour in every room */ stoneS?: number; floor?: string };
export const BIG: Plan = { cx: LC.x + 6, cz: LC.z + 4, nx: 12, nz: 11, cell: 2.6, ry: 0.06,
  skip: new Set(["0,0", "1,0", "0,1", "9,10", "8,10", "9,9", "0,10", "9,0", "4,5", "5,5", "4,6", "5,6", "4,4", "5,4"]), two: new Set(["6,7", "7,7", "6,8", "7,8", "8,7", "8,8", "1,3", "2,3", "1,4", "2,4"]) };
// (Lost City review 3, shot 6: "houses of 20 rooms" read as an even rubble field) the small house's walls stand taller and
// nearly whole (a few fallen pieces for doorways), of bigger blocks (not pebbles), with dark packed-earth floors, so its 20 rooms
// (4 across, 5 deep) read as rooms
// (Lost City review 4, faults 21 + new 2: shot 6 is now low and near, so) its walls stand waist-high, not chest-high: from a
// low camera a chest-high wall hides the room behind it, and the house read as one heap of stones
export const SMALL: Plan = { cx: LC.x + 30, cz: LC.z - 26, nx: 4, nz: 5, cell: 2.3, ry: -0.08, skip: new Set(), two: new Set(), ruinH: [0.62, 0.25], gap: 0.1, stoneS: 1.7, floor: "#9a7b5c" };
// (Lost City review 3, shot 7: "one with over 100" read as a pebble maze) the same big house as shot 7 sees it: its 118 rooms
// with walls standing chest-high and nearly whole, of big blocks, and a packed-earth floor in every room (as SMALL), so the
// whole block reads as one house of very many rooms round its open plaza. Only shot 7 shows it (St3 bigRooms)
export const BIG_ROOMS: Plan = { ...BIG, ruinH: [1.0, 0.45], gap: 0.1, stoneS: 1.7, floor: "#9a7b5c" };
export const RIDGEP: Plan = { cx: RIDGE.x, cz: RIDGE.z, nx: 3, nz: 2, cell: 2.4, ry: 0.2, skip: new Set(), two: new Set() };
/** a cell's centre (world, set-local lake) */
export const cellAt = (P: Plan, i: number, k: number): [number, number] => { const lx = (i - (P.nx - 1) / 2) * P.cell, lz = (k - (P.nz - 1) / 2) * P.cell, c = Math.cos(P.ry), s = Math.sin(P.ry);
  return [P.cx + lx * c - lz * s, P.cz + lx * s + lz * c]; };
export type PropKind = "shovel" | "sifter" | "barrow" | "pot" | "notebook" | "paper" | "crate" | "bricks" | "brick" | "tent" | "grip" | "pencil" | "stone" | "newwall" | "heap" | "flag" | "ruin" | "agave";
/** the half-built museum's back wall height (a few courses up: the museum shot lays the next course on it) */
export const MUS_BACK_H = 0.85;
/** a stack of mud bricks in the yard north of the half-built museum (the museum shot's first picture: x, z) */
export const MUS_STACK: [number, number] = [MUS.x - 0.85, MUS.z + 14.4];
export const MUS_DOOR: [number, number] = [MUS.x - 6.2, MUS.z];
export const RE_PUEBLO: Plan = { cx: MUS.x - 4, cz: MUS.z - 21, nx: 3, nz: 2, cell: 2.5, ry: 0, skip: new Set(), two: new Set(["2,0", "2,1"]) };
export const PIT: [number, number] = [MUS.x + 5, MUS.z - 31];
/** the museum's free-standing sign board (x, z): in the yard in front of the door, south of the path */
export const SIGN: [number, number] = [MUS.x - 9.5, MUS.z - 4.2];
export const ARCH_R = 140;
export const archZ = (x: number) => DAM_Z + ARCH_R - Math.sqrt(Math.max(0, ARCH_R * ARCH_R - x * x));
