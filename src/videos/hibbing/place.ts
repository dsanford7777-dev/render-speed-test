// Hibbing: where things stand. Sets far apart along x; only the one in shot is switched on.
// In every set the cameras usually sit on the -z side looking toward +z, so world +x is screen LEFT.
//   town   old North Hibbing in the 1910s: a plateau of frame houses on dirt streets, the Oliver Iron Mining Company's open
//          pit stepping down round it on three sides (east, north, west); the road leaves it to the south
//   road   the move: a dirt road south through fields and pines, houses rolling on logs behind horses, a tractor, a crawler
//   south  the new downtown (1920s): brick blocks along a paved street and the grand new hotel
//   today  the Hull-Rust pit today: the town gone, the benches stepping down where it stood, the Mine View's railing at the rim
//   room   one room, three dressings: the company's office, the village hall, the historical society's reading room
export type V3 = [number, number, number];
export const FPS = 30;

export type SetKey = "town" | "road" | "south" | "today" | "room";
export const SET: Record<SetKey, V3> = { town: [0, 0, 0], road: [3000, 0, 0], south: [6000, 0, 0], today: [9000, 0, 0], room: [12000, 0, 0] };
const at = (k: SetKey) => (x: number, y: number, z: number): V3 => [SET[k][0] + x, SET[k][1] + y, SET[k][2] + z];
export const Tw = at("town"), Rd = at("road"), So = at("south"), Td = at("today"), Rm = at("room");

/** the open pit round a plateau: the plateau is the box |x| < hx, z < hz (open to the south); outside it the ground steps down
 *  in benches (BENCH.h high, BENCH.w wide, the wall over the first BENCH.wall metres of each), to a floor, then back up to the
 *  far rim */
export const BENCH = { h: 12, w: 15, wall: 4, n: 7, floor: 60 };
export type Plateau = { hx: number; hz: number };
export const TOWN_P: Plateau = { hx: 130, hz: 70 };
/** today the town is gone: only a narrow tongue of the old ground's south end is left, the Mine View on its tip */
export const TODAY_P: Plateau = { hx: 42, hz: -150 };
const sm = (e0: number, e1: number, x: number) => { const u = Math.max(0, Math.min(1, (x - e0) / (e1 - e0))); return u * u * (3 - 2 * u); };
/** how far a point is outside the plateau (metres; <= 0 on it), measured on its east, north and west sides */
export const outside = (P: Plateau, x: number, z: number) => Math.max(Math.abs(x) - P.hx, z - P.hz);
/** the ground height at a set-local point (the steps' walls are steep slopes, their tops nearly flat, a gentle wobble) */
export const pitY = (P: Plateau, x: number, z: number) => {
  const d = outside(P, x, z); if (d <= 0) return 0;
  const span = BENCH.n * BENCH.w, far = span + BENCH.floor;
  // down the benches, across the floor, then back up the far side's benches
  const dd = d < span + BENCH.floor / 2 ? d : Math.max(0, span - (d - far));
  const k = Math.min(BENCH.n - 1, Math.floor(dd / BENCH.w)), u = dd - k * BENCH.w;
  let y = -(k * BENCH.h + BENCH.h * sm(0, BENCH.wall, u));
  if (dd >= span) y = -BENCH.n * BENCH.h;
  if (d > far + span) y = 0;
  return y + 0.25 * Math.sin(x * 0.07 + z * 0.05) * sm(0, 6, d);
};
export const PIT_DEEP = BENCH.n * BENCH.h;

// ---- the town: streets run along x (avenues) and z (streets); house lots on both sides ----
/** the main street the north end's houses line, running north-south at x = 0; cross streets every 40 m */
export const TOWN = { streetW: 12, lot: 13, rows: [-90, -50, -10, 30] as number[] };
/** the house that rolls in the hook (on its lot at the old address, the north end) and the family's spot */
export const OLDLOT: V3 = [24, 0, 44];

// ---- the road south: along z, x = 0; fields both sides, a pine belt far off ----
export const ROAD = { w: 9 };

// ---- the new downtown: a paved street along x at z = 0, brick blocks on its far side (z > 8), the hotel in the middle ----
export const DT = { z: 9, hotelX: 0, hotelW: 34, hotelH: 21, hotelD: 22, blockH: 11 };

// ---- today: the Mine View at the tongue's tip (x 0, z -150), its railing along the rim ----
export const VIEW = { z: -152, railY: 1.05 };

// ---- the room ----
export const ROOM = { w: 6.4, z0: -6, z1: 4.0, h: 3.8 };
export const DESK = { x: 0.0, z: 1.6, y: 0.78, w: 2.0, d: 0.9 };
export const BOARD = { x: -1.6, y: 1.75, z: 3.92, w: 2.2, h: 1.5 };

export const groundY = (set: SetKey, x: number, z: number) => set === "town" ? pitY(TOWN_P, x - SET.town[0], z) : set === "today" ? pitY(TODAY_P, x - SET.today[0], z) : 0;
export const SUN: V3 = [-0.4, 0.78, -0.5];
