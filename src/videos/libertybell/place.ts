// The Liberty Bell world: where things stand. Sets far apart along x; only the one in shot is switched on.
// In every set the cameras usually sit on the -z side looking toward +z, so world +x is screen LEFT.
//   hall   today's glass hall: a pale stone floor, the bell hanging from its yoke on a dark wooden stand, a glass wall at +z
//          with Independence Hall's brick tower seen through it across a lawn
//   town   Philadelphia: a packed-earth street and square, frame and brick houses, the State House (brick, white trim, its tower
//          with the steeple clock) at the square's far side; a foundry yard (1753) in front of a plain wooden house at +x
//          and a timber test frame on open ground at -x
//   room   the State House steeple's belfry (1840s): plank walls, louvred openings, the bell in a heavy timber frame;
//          beside it (at +20 x) the tower hall of 1944: plaster walls, a tall window, the bell on a low stand
export type V3 = [number, number, number];
export const FPS = 30;

export type SetKey = "hall" | "town" | "room";
export const SET: Record<SetKey, V3> = { hall: [0, 0, 0], town: [3000, 0, 0], room: [12000, 0, 0] };
const at = (k: SetKey) => (x: number, y: number, z: number): V3 => [SET[k][0] + x, SET[k][1] + y, SET[k][2] + z];
export const Hl = at("hall"), Tn = at("town"), Rm = at("room");

// ---- the bell (bprops.ts): its origin is the yoke's axle; the bronze hangs below it ----
/** lip radius, height lip to crown, axle above the crown */
export const BELL = { r: 0.6, h: 0.91, axle: 1.08 };

// ---- the hall ----
export const HALL = { w: 14, z0: -10, z1: 6, h: 6.2 };
/** the bell's stand in the hall (its axle at y) */
export const STAND = { x: 0, z: 1.2, y: 1.68 };
/** Independence Hall's tower seen through the glass */
export const IH = { x: 2, z: 46 };

// ---- the town ----
/** the State House: its front wall at z, middle at x; the tower stands out in front of it */
export const STATE = { x: 0, z: 34, w: 34, h: 9, d: 14, tw: 6, tz: 30, th: 14 };
/** the steeple clock's middle (on the tower's front stage) */
export const CLOCK = { x: 0, y: 16.8, z: 27.86, r: 1.1 };
/** the foundry yard in front of a plain wooden house */
export const HOUSE = { x: 60, z: 14, w: 9, h: 6.4 };
/** the test frame (1753) on open ground */
export const TEST = { x: -60, z: 16 };
export const ROAD = { z: 0, w: 8 };

// ---- the rooms ----
/** the belfry: plank walls, the bell's timber frame (its axle at y) */
export const ROOM = { w: 6.4, z0: -6, z1: 4.0, h: 4.2 };
export const FRAME = { x: 0, z: 1.2, y: 2.15 };
/** the tower hall (1944): a second plain room 20 m along x */
export const TOWER = { x: 20, w: 7, z0: -6, z1: 4.0, h: 4.6, bz: 1.2, by: 1.45 };

export const groundY = (_set: SetKey, _x: number, _z: number) => 0;
export const SUN: V3 = [-0.4, 0.62, -0.55];
/** the shared Plymouth props file (pprops.ts: mallets, pebbles, carts) still sizes its rock from this; no rock is used here */
export const ROCK = { x: 0, z: 8.2, l: 3.0, d: 1.8, h: 1.25, cut: 0.62 };
