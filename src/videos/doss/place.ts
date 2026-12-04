// The Desmond Doss Short: where things stand. Four sets far apart along x.
// In every set the cameras usually sit on the -z side looking toward +z, so world +x is screen LEFT.
//   ridge  the Maeda Escarpment ("Hacksaw Ridge"), Okinawa, May 1945: a blasted plateau on top (z > 0), the last sheer
//          face (CLIFF metres, at z = 0) with a cargo net, a ledge at its foot and the hill falling away to the plain.
//          Doss's rope runs from a stump on the rim down the face.
//   camp   an Army training camp, 1942: a dirt parade ground, white barracks, pines, the flag.
//   room   one room, two dressings: the barracks at night (bunks) and an orderly office (desk, flag).
//   lawn   the White House lawn, October 12, 1945.
export type V3 = [number, number, number];
export const FPS = 30;

export type SetKey = "ridge" | "camp" | "room" | "lawn";
export const SET: Record<SetKey, V3> = { ridge: [0, 0, 0], camp: [3000, 0, 0], room: [5000, 0, 0], lawn: [7000, 0, 0] };
const at = (k: SetKey) => (x: number, y: number, z: number): V3 => [SET[k][0] + x, SET[k][1] + y, SET[k][2] + z];
export const Rg = at("ridge"), Cp = at("camp"), Rm = at("room"), Lw = at("lawn");

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const sstep = (a: number, b: number, x: number) => { const u = clamp01((x - a) / (b - a)); return u * u * (3 - 2 * u); };

// ---- the ridge ----
/** the last sheer face: about 35 feet */
export const CLIFF = 11;
/** shell craters on the plateau [x, z, radius, depth] (none where the cast works: x -7..7, z 0..9) */
export const CRATERS: [number, number, number, number][] = [[-16, 9, 3.2, 0.9], [13, 14, 3.8, 1.1], [-9, 22, 4.2, 1.2], [22, 6, 2.6, 0.7], [-27, 16, 3.4, 1.0], [4, 30, 4.6, 1.3], [31, 24, 3.6, 1.0], [-40, 8, 3.0, 0.8]];
/** the rim's height along x: a saw-tooth skyline (flat where the rope goes over, x -7..7) */
export const rimY = (x: number) => { const k = sstep(7, 16, Math.abs(x)); return k * (0.9 * Math.abs(Math.sin(x * 0.19 + 0.4)) + 0.5 * Math.abs(Math.sin(x * 0.47 + 1.7))); };
/** ground height on the ridge set (set-local x, z) */
export const ridgeY = (x: number, z: number) => {
  if (z >= 0) {
    let y = rimY(x) * (1 - sstep(0, 7, z)) + 0.1 * Math.sin(x * 0.9 + z * 0.7) + 0.08 * Math.sin(x * 0.37 - z * 1.1) + 2.2 * sstep(18, 70, z);
    for (const [cx, cz, r, d] of CRATERS) { const q = Math.hypot(x - cx, z - cz) / r; if (q < 1.25) y += q < 1 ? -d * (1 - q * q) : 0.18 * d * (1 - (q - 1) / 0.25); }
    return y;
  }
  // the ledge at the foot of the face, then the hill falling away to the plain 400 feet down
  // (three rock bands step it down: low cliffs across the slope, wandering a little along x)
  const u = clamp01((-z - 13) / 177), w = 0.012 * Math.sin(x * 0.045) + 0.008 * Math.sin(x * 0.11 + 1.3);
  let y = -CLIFF + 0.08 * Math.sin(x * 0.8 + z * 0.6) - 96 * Math.pow(u, 0.72) + 0.5 * sstep(-13, -60, z) * Math.sin(x * 0.07 + z * 0.05);
  for (const ub of BANDS) y -= 5 * sstep(ub - 0.013, ub + 0.013, u + w);
  return y;
};
/** the rock bands across the hill below the face (as fractions of the way down) */
export const BANDS = [0.3, 0.52, 0.8];
/** the stump Doss ties off to, and where the rope goes over the rim */
export const STUMP: V3 = [-0.9, 0, 2.3], OVER: V3 = [1.5, 0, 0];
/** where he works at the rim */
export const DOSS_AT: V3 = [0.5, 0, 1.0];
/** the cargo net up the face (its middle x, half width) */
export const NET = { x: -11, w: 3 };
export const RIDGE_SUN: V3 = [0.55, 0.62, -0.56];

// ---- the camp ----
/** the parade ground (packed dirt) */
export const PARADE = { x0: -34, x1: 34, z0: -14, z1: 24 };
/** barracks: [x, z] of each block's middle (22 m long along x, 9 m deep) */
export const BARRACKS: [number, number][] = [[-39, 40], [-13, 40], [13, 40], [39, 40]];
export const FLAGPOLE: V3 = [24, 0, 26];
export const campY = (x: number, z: number) => 0.12 * Math.sin(x * 0.06 + z * 0.05) + 0.08 * Math.sin(x * 0.13 - z * 0.09) + 6 * sstep(90, 300, z);
export const CAMP_SUN: V3 = [-0.5, 0.6, -0.62];

// ---- the room ----
export const ROOM = { w: 5.0, z0: -6, z1: 4.0, h: 3.0 };
/** the office desk; the bunk Doss kneels beside */
export const DESK: V3 = [1.0, 0, 2.3], BUNK: V3 = [-1.6, 0, 3.0];

// ---- the lawn ----
/** the White House's front wall (z) and the portico's columns (z) */
export const WH = { z: 46, w: 52, h: 14, colZ: 39, colH: 10.5 };
export const lawnY = (x: number, z: number) => 0.1 * Math.sin(x * 0.07 + z * 0.06) + 0.06 * Math.sin(x * 0.15 - z * 0.11);
export const LAWN_SUN: V3 = [0.45, 0.62, -0.64];

/** someone lying on their back: how far above the ground their feet point is carried (half the body's thickness) */
export const LIE_UP = 0.17;
