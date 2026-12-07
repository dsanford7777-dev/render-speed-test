// Uncle Sam: where things stand. Two sets far apart along x.
// In every set the cameras usually sit on the -z side looking toward +z, so world +x is screen LEFT.
//   yard    Troy, New York, 1812: the dirt yard in front of E. & S. Wilson's packing house (a two-storey brick building,
//           its long front wall facing the cameras, a sign over the double doors). Barrels, the army wagon and its team,
//           Sam, his workers, townspeople and soldiers are posed per shot. Far along x (CAMP) the army camp at Greenbush:
//           rows of white wedge tents on a flat field.
//   room    one room, three dressings: an artist's studio in 1917 (an easel with the poster on it), the Capitol in 1961
//           (tiered desks, pilasters, drapes; no flag) and a plain wall with the board (1830 newspaper, 1810 diary,
//           the 1961 resolution, a timeline).
export type V3 = [number, number, number];
export const FPS = 30;

export type SetKey = "yard" | "room";
export const SET: Record<SetKey, V3> = { yard: [0, 0, 0], room: [5000, 0, 0] };
const at = (k: SetKey) => (x: number, y: number, z: number): V3 => [SET[k][0] + x, SET[k][1] + y, SET[k][2] + z];
export const Yd = at("yard"), Rm = at("room");

// ---- the yard ----
/** ground height (set-local): dead flat where the story plays, the faintest long swells further out */
export const yardY = (x: number, z: number) => 0.06 * Math.sin(x * 0.03 + z * 0.02) * Math.min(1, Math.max(0, (Math.hypot(x - (Math.abs(x - CAMP.x) < 120 ? CAMP.x : 0), z - 8) - 40) / 30));
/** the packing house: its front wall's middle (x), the front wall (z), half-width, depth, wall height; the doors' half-width */
export const SHOP = { x: 0, z: 12, hw: 9, d: 10, h: 6.2, door: 1.3 };
/** the packed-dirt yard in front of it (set-local box) */
export const DIRT = { x0: -22, x1: 22, z0: -14, z1: 12 };
/** the army camp at Greenbush, far along x: its middle (x), the front row (z), rows and columns of tents, spacing */
export const CAMP = { x: 300, z: 30, rows: 6, cols: 9, dx: 5.2, dz: 6.5 };
export const YARD_SUN: V3 = [-0.46, 0.62, -0.64];

// ---- the room ----
export const ROOM = { w: 5.0, z0: -6, z1: 4.0, h: 3.6 };
/** the easel in the studio: where the canvas stands (room-local middle of the canvas), its size */
export const EASEL = { x: -0.9, y: 1.42, z: 2.4, w: 1.0, h: 1.35 };
/** the board on the back wall */
export const MAP = { x: 0, y: 2.0, w: 2.9, h: 1.96 };
/** the Capitol dressing: the speaker's rostrum (middle of its front), the rows of desks start here */
export const ROSTRUM = { x: 0, z: 3.0, h: 0.82 };
/** a meat barrel's size: height, end radius, belly radius */
export const BARREL = { h: 0.86, r0: 0.27, r1: 0.33 };
/** the meat rack in the yard (shown only in the "meat" shot): its posts at x0 and x1, the rail height, z; the x of each
 *  thing hanging from it (index 1 and 4 are sides of pork, the rest hams) */
export const RACK = { x0: 3.3, x1: 5.15, z: 10.1, h: 1.95, hams: [3.52, 3.88, 4.24, 4.58, 4.93] };
