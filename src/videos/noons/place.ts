// The Day of Two Noons: where things stand. Two sets far apart along x.
// In every set the cameras usually sit on the -z side looking toward +z, so world +x is screen LEFT.
//   town   one flat Midwestern town of 1883 under a clear November sky. Its main street (x near 0): a jeweler's shop
//          with three clocks in the window, a bank and a general store beside it, the brick clock tower behind the
//          roofs. Its depot (x near DEP): a board platform, the station house with a clock in its gable, three wall
//          clocks under the canopy (each railroad's own time), a post clock on the platform, the track in front and a
//          train standing on it up the line.
//   room   one room, five dressings: an office with a regulator clock (Allen's, the newspaper's), the same office with
//          a telegraph key on the desk, a hotel parlour with a long table (Chicago, October 1883), an office in
//          Washington, and a plain wall with the board.
export type V3 = [number, number, number];
export const FPS = 30;

export type SetKey = "town" | "room";
export const SET: Record<SetKey, V3> = { town: [0, 0, 0], room: [5000, 0, 0] };
const at = (k: SetKey) => (x: number, y: number, z: number): V3 => [SET[k][0] + x, SET[k][1] + y, SET[k][2] + z];
export const Tn = at("town"), Rm = at("room");

// ---- the town ----
/** the depot's middle along x; its platform (a board deck: x half-width, z0..z1, its top) */
export const DEP = 300;
export const PLAT = { hw: 24, z0: 5, z1: 12, y: 0.3 };
/** the station house behind the platform: half-width, z0..z1, wall height */
export const STN = { hw: 9, z0: 12, z1: 19, h: 4.2 };
/** the street's shop fronts stand on this line; the board walk in front of them */
export const FRONT = 12, WALK = { z0: 10.4, y: 0.22 };
/** ground height (set-local): the street is flat packed earth; the platform and the board walk are decks */
export const townY = (x: number, z: number) => Math.abs(x - DEP) < PLAT.hw && z > PLAT.z0 && z < PLAT.z1 ? PLAT.y : Math.abs(x) < 16 && z > WALK.z0 && z < FRONT ? WALK.y : 0;
/** the track's two rails (z) and where the train stands (the engine's front, x) */
export const RAILS = [2.3, 3.75] as const, TRAIN_X = DEP + 13;
/** the clocks (set-local middle, radius). Index = the clock's number in St3.clocks:
 *  0 the post clock at the platform's open west end (sky behind it), 1 the station gable, 2 the brick tower, 3..5 the jeweler's window, 6 the room's
 *  wall clock (room-local), 7..9 the three railroad clocks on the station wall */
export const CLOCKS: { p: V3; r: number; room?: boolean }[] = [
  { p: [DEP - 11.2, 2.35, 8.6], r: 0.52 }, { p: [DEP, 6.35, STN.z0 - 0.42], r: 0.85 }, { p: [-13, 12.2, 31.9], r: 1.5 },
  { p: [1.12, 1.76, FRONT - 0.2], r: 0.4 }, { p: [0, 1.82, FRONT - 0.2], r: 0.45 }, { p: [-1.12, 1.76, FRONT - 0.2], r: 0.4 },
  { p: [1.9, 2.25, 3.9], r: 0.42, room: true },
  { p: [DEP - 3.35, 3.0, STN.z0 - 0.12], r: 0.36 }, { p: [DEP - 4.35, 3.0, STN.z0 - 0.12], r: 0.36 }, { p: [DEP - 5.35, 3.0, STN.z0 - 0.12], r: 0.36 },
];
/** what each clock shows when a shot says nothing (hours) */
export const CLOCK_DEF = [12, 12, 12, 12 + 4 / 60, 12, 11 + 52 / 60, 12, 12 + 24 / 60, 12, 11 + 10 / 60];
export const TOWN_SUN: V3 = [-0.42, 0.66, -0.62];
/** footprints nobody may stand in (set-local boxes: x0, x1, z0, z1): the shops, the tower, the station house, the train */
export const BLOCKS: [number, number, number, number][] = [[-16, 16, FRONT, 22], [-15.5, -10.5, 32, 37], [DEP - STN.hw, DEP + STN.hw, STN.z0, STN.z1], [TRAIN_X, TRAIN_X + 40, 1.6, 4.5]];

// ---- the room ----
export const ROOM = { w: 5.0, z0: -6, z1: 4.0, h: 3.3 };
/** the desk */
export const DESK: V3 = [0.7, 0, 2.3];
/** the hotel's long table: its middle, half-length along x, half-depth */
export const TABLE = { x: 0.2, z: 2.1, hx: 1.9, hz: 0.5, y: 0.78 };
/** the board on the back wall */
export const MAP = { x: 0, y: 1.95, w: 2.7, h: 1.8 };
