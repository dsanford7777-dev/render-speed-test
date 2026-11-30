// "Damn the torpedoes" (Mobile Bay, Aug 5, 1864): where things stand. Two sets far apart along x.
// In both, cameras mostly sit on the -z side looking toward +z, so world +x is screen LEFT.
//   bay   the mouth of Mobile Bay seen from the Gulf. North (into the bay) is +z. EAST is -x (screen right): Mobile
//         Point, a low sand spit with Fort Morgan (a brick star fort) at its tip. WEST is +x (screen left): open water,
//         the torpedo field in three rows from the black buoy westward, and far off the line of pilings.
//         The fleet steams toward +z in two columns: the four monitors nearest the fort (x = MON_X), the wooden ships
//         lashed in pairs to their left (x = WOOD_X). The Confederate ram Tennessee waits beyond the field.
//         Below the water there is a sandy bed, the torpedoes' moorings, and the hulls from underneath.
//   room  one room, several dressings: the Hartford's berth deck (lantern, hull planking, hammocks), a newspaper office
//         (1864, the wall board), a study (1878, the wall board), a museum wall (today, the wall board).
export type V3 = [number, number, number];
export const FPS = 30;

export type SetKey = "bay" | "room";
export const SET: Record<SetKey, V3> = { bay: [0, 0, 0], room: [5000, 0, 0] };
const at = (k: SetKey) => (x: number, y: number, z: number): V3 => [SET[k][0] + x, SET[k][1] + y, SET[k][2] + z];
export const By = at("bay"), Rm = at("room");

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const sstep = (a: number, b: number, x: number) => { const u = clamp01((x - a) / (b - a)); return u * u * (3 - 2 * u); };

// ---- the bay ----
/** the two columns, the buoy that marks the east end of the torpedo field, the field's three rows */
export const MON_X = -46, WOOD_X = 6;
export const BUOY: V3 = [34, 0, 300];
export const FIELD = { x0: 50, x1: 430, zs: [286, 302, 318], dx: 13 };
/** the fort: its middle, the radius of its pentagon, the height of its wall top over the sand */
export const FORT: V3 = [-300, 0, 330], FORT_R = 82, FORT_H = 9.5, FORT_Y = 3.2;
/** the shore of Mobile Point: sand east of this line (the point ends near z = 470) */
export const shoreX = (z: number) => -150 - 0.00042 * (z - 300) ** 2 * (z > 300 ? 2.4 : 0.5) + 6 * Math.sin(z * 0.021) + 3 * Math.sin(z * 0.07 + 1);
export const BED_Y = -9;
/** ground height on the bay set (set-local x, z): the sandy bed under the water, the beach and low dunes of the point */
export const bayY = (x: number, z: number) => {
  const d = shoreX(z) - x;                                   // metres inland (positive on the sand)
  const beach = sstep(-70, 14, d);                           // the bed shelves up to the beach
  let y = BED_Y + (BED_Y * -1 + 1.1) * beach;
  y += 2.4 * sstep(10, 60, d) + 0.5 * Math.sin(x * 0.07 + z * 0.05) * sstep(6, 40, d) + 0.35 * Math.sin(x * 0.19 - z * 0.13) * sstep(6, 40, d);
  // the bed's own ripples
  y += (1 - beach) * (0.25 * Math.sin(x * 0.11 + z * 0.07) + 0.15 * Math.sin(x * 0.31 - z * 0.23));
  // the fort's parade: level sand under and round the walls
  const fd = Math.hypot(x - FORT[0], z - FORT[2]); y += (FORT_Y - y) * (1 - sstep(FORT_R + 18, FORT_R + 60, fd)) * sstep(20, 50, d);
  return y;
};
/** the sun stands south-west of where it really was that morning, so the sides the cameras see are lit */
export const BAY_SUN: V3 = [0.4, 0.52, -0.75];
/** where the Tennessee waits, where the Tecumseh goes down */
export const RAM0: V3 = [150, 0, 640], SINK: V3 = [58, 0, 300];

// ---- ships (local coordinates: +x toward the bow, +y up from the waterline, +z to starboard) ----
/** the Hartford (and her sister sloops): deck height, rail height, half beam, the three masts' x, the main top's height */
export const SLOOP = { L: 66, hb: 6.2, deck: 4.3, rail: 5.6, masts: [17, -2, -21] as number[], top: 19.5, funnel: 7.5, wheel: -27 };
/** the consort lashed to her port side: its centre line's local z, deck height */
export const CONSORT = { z: -11.4, deck: 2.6, L: 52 };
/** the monitor: deck height, turret centre x, turret radius and height */
export const MONITOR = { L: 62, hb: 6.4, deck: 0.55, tx: 8, tr: 3.3, th: 2.8 };
/** Farragut's perch in the port main rigging: local point under his feet */
export const PERCH: V3 = [SLOOP.masts[1] - 0.5, SLOOP.deck + 9.6, -3.05];
/** a ship's pose: where its origin is (waterline), its heading a (0 = toward +z; forward = (sin a, 0, cos a)) */
export type Ship = { p: V3; a: number; roll?: number; pitch?: number; sink?: number };
/** a ship-local point in the world (bob only; roll and pitch are for hulls going down) */
export const onShip = (s: Ship, l: V3): V3 => { const sa = Math.sin(s.a), ca = Math.cos(s.a); return [s.p[0] + l[0] * sa - l[2] * ca, s.p[1] + l[1], s.p[2] + l[0] * ca + l[2] * sa]; };
/** a big hull's slow heave */
export const bob = (t: number, k = 0) => 0.14 * Math.sin(t * 0.9 + k * 1.7) + 0.06 * Math.sin(t * 1.7 + k);

// ---- the room ----
export const ROOM = { w: 4.2, z0: -5, z1: 3.6, h: 2.6 };
export const DESK: V3 = [1.3, 0, 2.2];
export const MAP = { x: -0.5, y: 1.5, w: 2.5, h: 1.6 };
