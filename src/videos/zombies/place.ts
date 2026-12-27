// "One house, one secret bite": where things stand. One set: the town's main street, with the fire station (double width)
// as the survivors' base. Cameras usually sit on the -z side looking toward +z, so world +x is screen LEFT.
//   z < -4 park, -4..4 road, 4..12 pavement, 12..20 the buildings (fronts face the camera side)
// The station yard is the pavement in front of the fire station between two plank fences; along its front, from screen
// left to screen right: the food shelf, the station board (what day it is), the door, the lock-up cage.
export type V3 = [number, number, number];
export const FPS = 30;

/** the building fronts (z), how deep the buildings run, the pavement's near edge, the road's half width */
export const FZ = 12, DEPTH = 8, PAVE_Z = 4, ROAD = 4;
export type Dept = "fire" | "library" | "school" | "hospital" | "police" | "market" | "gas" | "hall" | "court" | "streets";
/** each department's building: its middle (x), width and height */
export const BLD: Record<Dept, { x: number; w: number; h: number }> = {
  fire: { x: -48, w: 16, h: 5.6 }, library: { x: -35, w: 8, h: 5.4 }, school: { x: -26, w: 8, h: 5.0 }, hospital: { x: -17, w: 8, h: 5.8 },
  police: { x: -8, w: 8, h: 5.2 }, market: { x: 4.5, w: 16, h: 6.0 }, gas: { x: 17, w: 8, h: 4.4 }, hall: { x: 26, w: 8, h: 6.2 },
  court: { x: 35, w: 8, h: 5.8 }, streets: { x: 44, w: 8, h: 5.0 },
};
export const DEPTS = Object.keys(BLD) as Dept[];
/** who runs which department (the same ten names in every run) */
export const AGENT: Record<Dept, string> = { fire: "ash", police: "briggs", streets: "cora", library: "dewey", market: "ellis", court: "faye", gas: "gus", hospital: "hana", school: "ivo", hall: "june" };
/** each department's door (x): the agent stands on the pavement in front of it */
export const DOOR: Record<Dept, number> = { fire: -50.5, library: -35, school: -26, hospital: -17, police: -9.6, market: 5, gas: 19.4, hall: 26, court: 35, streets: 45.6 };
/** where an agent stands at their own door */
export const home = (d: Dept): V3 => [DOOR[d], 0, FZ - 1.5];

/** the TOWN PANTRY rack on the supermarket's front: COLS x ROWS meal boxes; its left edge (x), its foot (y), the slot size */
export const RACK = { x0: -44.25, y0: 0.62, cols: 12, rows: 10, dx: 0.34, dy: 0.27, z: FZ - 0.32 };
export const RACK_MID: V3 = [RACK.x0 + (RACK.cols * RACK.dx) / 2, RACK.y0 + (RACK.rows * RACK.dy) / 2, RACK.z];
/** the jail: a barred cage on the pavement in front of the police station */
export const JAIL = { x: -54.3, z: 9.9, w: 2.8, d: 1.7, h: 2.5 };
/** the gas station's pumps (x) and their z */
export const PUMPS = { xs: [15.4, 17.2], z: 9.3 };
/** the station board on the bay door: its middle and size */
export const SIGN = { x: -46.45, z: FZ - 0.12, y: 1.95, w: 3.4, h: 2.0 };
/** the two plank fences that close the yard (x), and where the zombies press against them */
export const FENCE = { left: -39.4, right: -59.0, z0: 4.4, z1: FZ, h: 1.25 };
export const SUN: V3 = [-0.32, 0.66, -0.68];
