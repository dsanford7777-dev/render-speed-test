// Crater of Diamonds long-form: where the long-form's new things stand (plain numbers, no three.js: the plan check loads it).
// The farm and the office are the Short's (../crater/place.ts). New sets each sit far out along x, every one switched on alone:
//   rooms    one room, many dressings: the jeweller's shop, the Justice Department office, the archive, the London dealers'
//            office, the park commission's hearing room, the county office, Reyburn's bank
//   boom     Murfreesboro in 1906: a dirt main street of false-front stores, tents at its end, a brick courthouse block
//   city     five street fronts 400 m apart: New York 1906, Fifth Avenue, London, the Justice Department (Washington),
//            the Arkansas State Capitol
//   pipe     the farm's ground cut open: the field and farmhouse on top, the volcanic pipe going down
//   hole     the Big Hole at Kimberley, South Africa
//   factory  a factory floor: Ford's line of cars, or the wartime line
//   ball     an inaugural ballroom
//   grave    a country cemetery
// In every set the cameras usually sit on the -z side looking toward +z, so world +x is screen LEFT.
import { V3, SET as SET0, PLANT1, ROAD, FIELD } from "../crater/place";
export type { V3 };

export type SetKey = "farm" | "room" | "rooms" | "boom" | "city" | "pipe" | "hole" | "factory" | "ball" | "grave";
export const SET: Record<SetKey, V3> = { ...SET0, rooms: [7000, 0, 0], boom: [9000, 0, 0], city: [12000, 0, 0], pipe: [15000, 0, 0], hole: [18000, 0, 0], factory: [21000, 0, 0], ball: [24000, 0, 0], grave: [27000, 0, 0] } as Record<SetKey, V3>;
const at = (k: SetKey) => (x: number, y: number, z: number): V3 => [SET[k][0] + x, SET[k][1] + y, SET[k][2] + z];
export const Rs = at("rooms"), Bt = at("boom"), Cy = at("city"), Pp = at("pipe"), Bh = at("hole"), Fa = at("factory"), Bl = at("ball"), Gv = at("grave");

// ---- rooms (the same box as the Short's office) ----
export const RM2 = { w: 4.6, z0: -6, z1: 4.0, h: 3.4 };
export type Dress = "jeweler" | "justice" | "archive" | "dealers" | "hearing" | "county" | "bank";
/** the jeweller's counter (its top's middle), the dealers' table, the hearing table, the county counter, the archive table */
export const COUNTER = { x: 0, z: 1.3, y: 1.0, w: 3.2, d: 0.6 };
export const TABLE = { x: 0, z: 1.4, y: 0.8, w: 3.4, d: 1.0 };

// ---- boom (Murfreesboro): the street runs along z, x in [-STREET, STREET]; stores face it from both sides ----
export const STREET = 6.5;
/** store fronts: side (+1 = screen left, x > 0), z of the front's middle, width along z, front height */
export const STORES: { s: 1 | -1; z: number; w: number; h: number; col: string; trim: string }[] = [
  { s: 1, z: 4, w: 8, h: 7.2, col: "#c9a46e", trim: "#f0e6d0" }, { s: 1, z: 13, w: 7, h: 6.2, col: "#8fa6a8", trim: "#efe8d8" }, { s: 1, z: 22, w: 8, h: 7.6, col: "#b8705a", trim: "#f2e8d2" }, { s: 1, z: 31, w: 7, h: 6.4, col: "#d8c49a", trim: "#5a4a3a" },
  { s: -1, z: 5, w: 7, h: 6.6, col: "#a8b48a", trim: "#f0e8d8" }, { s: -1, z: 14, w: 8, h: 7.8, col: "#d4b480", trim: "#6a4a30" }, { s: -1, z: 23, w: 7, h: 6.2, col: "#9a7a9a", trim: "#efe6d6" }, { s: -1, z: 32, w: 8, h: 7.0, col: "#c08a5a", trim: "#f2eadc" },
];
/** the porch of the first left store (the hailed and story shots): its front edge x, middle z */
export const PORCH = { x: STREET + 0.2, z: 4, d: 2.2 };
/** tents at the street's end; the brick courthouse block across its far end */
export const TENTS: [number, number, number][] = [[-4, 44, 0.3], [3.5, 47, -0.2], [-1, 52, 0.1], [5, 55, 0.5], [-6, 58, -0.4]];
export const COURT = { z: 68, hw: 11, h: 9 };

// ---- city: five fronts along x, 400 m apart; each front's wall is at z = 0 facing -z, the street in front (z < 0) ----
export const CITY = { ny: 0, fifth: 400, london: 800, dc: 1200, capitol: 1600 };
export const KERB = -2.6;

// ---- pipe cutaway: the cut face is the plane z = 0 (facing -z), the ground's top at y = 0 behind it (z > 0) ----
/** the cut-open ground (review: the first cut, 140 m wide and 150 m deep, floated on the sky like a diorama; now it fills the frame) */
export const CUT = { w: 200, depth: 240, back: 90 };
/** the pipe's half-width at height y (y <= 0): a carrot, widest at the top */
export const pipeR = (y: number) => 9 + 34 * Math.pow(Math.max(0, 1 + y / 150), 1.6);
/** the farmhouse and the field on top */
export const PHOUSE = { x: -22, z: 26 };

// ---- hole: the Big Hole's rim radius, its depth, the water's level ----
export const HOLE = { r: 95, d: 70, water: -58, steps: 7 };

// ---- factory: the hall's half-width, length, height; the line runs along z at x = 0 ----
export const HALL = { hw: 13, z0: -12, z1: 70, h: 9 };

// ---- ball: the room's half-width, depth, height ----
export const BALL = { hw: 16, z0: -14, z1: 18, h: 8.5 };

// ---- grave: Huddleston's stone (its foot's middle) ----
export const STONE = { x: 0, z: 6 };

// ---- farm extras (farm-local, the Short's farm at the origin) ----
/** the waste heap beside plant 1 (its middle, radius, height) and the chute that feeds it */
export const HEAP = { x: PLANT1.x + 25, z: PLANT1.z + 10, r: 9, h: 5.2 };
/** the company office shed on stone piers (front wall's middle, half-width, depth, floor height) */
export const SHED = { x: PLANT1.x + 17, z: PLANT1.z - 9, hw: 2.6, d: 3.4, floor: 0.75 };
/** the crusher and its conveyor in front of plant 1 */
export const CRUSH = { x: PLANT1.x - 4.5, z: PLANT1.z - 7 };
/** the fence and gate across plant 1's yard (z, x0..x1), the gate's middle x */
export const GATE = { z: ROAD.z + 5.5, x0: PLANT1.x - 26, x1: PLANT1.x + 30, gx: PLANT1.x + 2, gw: 3.6 };
/** the 1950s ticket stand by the field's front edge */
export const STAND = { x: -15, z: -9.2 };
/** the 1990s drill rigs on the field and the steel test plant beside it */
export const RIGS: [number, number, number][] = [[-10, 20, 0.4], [12, 30, -0.3]];
export const TPLANT = { x: 48, z: 12 };
/** the dry cracked patch (the Depression) on the field */
export const DRY = { x: -18, z: 14, r: 13 };
/** the lane where the second stone lay: a wheel rut of the dirt road */
export const LANE = { x: -70, z: ROAD.z - 0.9 };
/** Kimberley's town site (before and after the town): stakes in rows on the town square */
export const KIMB = { x: -250, z: -22 };
export { FIELD };
