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
export const TOWN_P: Plateau = { hx: 72, hz: 70 };
/** today the town is gone: only a narrow tongue of the old ground's south end is left, the Mine View on its tip */
export const TODAY_P: Plateau = { hx: 42, hz: -153.5 };
const sm = (e0: number, e1: number, x: number) => { const u = Math.max(0, Math.min(1, (x - e0) / (e1 - e0))); return u * u * (3 - 2 * u); };
/** how far a point is outside the plateau (metres; <= 0 on it), measured on its east, north and west sides */
export const outside = (P: Plateau, x: number, z: number) => Math.max(Math.abs(x) - P.hx, z - P.hz);
/** smooth wobble (0..1) from a few sines, deterministic: the pit's rim and benches wander instead of running ruler-straight */
const wob = (x: number, z: number) => 0.5 + 0.22 * Math.sin(x * 0.031 + z * 0.017) + 0.16 * Math.sin(z * 0.043 - x * 0.012 + 1.7) + 0.12 * Math.sin((x + z) * 0.071 + 0.4);
/** the ground height at a set-local point: benches whose edges wander (each bench its own width along the rim), rough rock on
 *  the cut walls, nearly flat tops with a gentle wobble */
export const pitY = (P: Plateau, x: number, z: number) => {
  // the rim wanders up to 7 m outward (never inward: the town's houses stay on solid ground)
  const d = outside(P, x, z) - 7 * wob(x, z); if (d <= 0) return 0;
  const span = BENCH.n * BENCH.w, far = span + BENCH.floor;
  // down the benches, across the floor, then back up the far side's benches
  let dd = d < span + BENCH.floor / 2 ? d : Math.max(0, span - (d - far));
  // the benches' widths wander along the pit (a bench narrows to a slope in places, widens elsewhere)
  dd = dd * (0.82 + 0.36 * wob(z * 1.3 + 40, x * 1.3 - 20));
  // broken bench edges: the walls jog in and out every 10-30 m (spurs, slumps, notches), so no bench runs ruler-straight
  dd += Math.min(1, d / 5) * (2.6 * Math.sin(x * 0.23 + z * 0.11 + 0.7 * Math.sin(z * 0.09)) * Math.sin(z * 0.19 - x * 0.07 + 1.3) + 1.4 * Math.sin((x - z) * 0.41 + 2.2));
  if (dd < 0) dd = 0;
  const k = Math.min(BENCH.n - 1, Math.floor(dd / BENCH.w)), u = dd - k * BENCH.w;
  // each wall its own height and steepness: the walls take 3-7 m of the bench
  const wl = BENCH.wall * (0.8 + 0.9 * wob(x * 0.7 + k * 31, z * 0.7 - k * 17));
  let y = -(k * BENCH.h + BENCH.h * sm(0, wl, u));
  if (dd >= span) y = -BENCH.n * BENCH.h;
  if (d > far + span) y = 0;
  // rough rock: bumps on the walls (where the slope is), a little on the tops
  const onWall = u < wl ? Math.sin((u / wl) * Math.PI) : 0;
  const rough = (Math.sin(x * 0.53 + z * 0.29) * Math.sin(z * 0.61 - x * 0.37) + 0.5 * Math.sin(x * 1.3 + z * 1.1)) * (0.25 + 1.4 * onWall);
  return y + (0.25 * Math.sin(x * 0.07 + z * 0.05) + rough) * sm(0, 6, d);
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
export const VIEW = { z: -150.6, railY: 1.05 };

// ---- the room ----
export const ROOM = { w: 6.4, z0: -6, z1: 4.0, h: 3.8 };
export const DESK = { x: 0.0, z: 1.6, y: 0.78, w: 2.0, d: 0.9 };
export const BOARD = { x: -1.6, y: 1.75, z: 3.92, w: 1.76, h: 1.2 }; // (round 7: 2.2 x 1.5 -> 1.76 x 1.2, so y1918 can come close with the map whole and the agent big beside it)

export const groundY = (set: SetKey, x: number, z: number) => set === "town" ? pitY(TOWN_P, x - SET.town[0], z) : set === "today" ? pitY(TODAY_P, x - SET.today[0], z) : 0;
export const SUN: V3 = [-0.4, 0.78, -0.5];
