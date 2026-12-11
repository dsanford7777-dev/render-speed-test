// FDNY, not NYFD: where things stand. Two sets far apart along x; only the one in shot is switched on.
// In every set the cameras usually sit on the -z side looking toward +z, so world +x is screen LEFT.
//   street  one flat outdoor ground (y = 0) with three blocks along x, each far from the others:
//           TODAY  a New York street today: the firehouse's brick front with its open bay, the FDNY engine parked in front
//           AMST   New Amsterdam, 1648: a dirt lane, Dutch gabled houses with thatched roofs and wooden chimneys, the town's
//                  name board on a post, a windmill far off
//           OLD    a New York street of the 1850s-1870: brick row fronts, the firehouse with its arched door, cobbles
//   room    one room, two dressings: the state legislature's chamber (1798, 1870) and Tammany Hall's clubroom
export type V3 = [number, number, number];
export const FPS = 30;

export type SetKey = "street" | "room";
export const SET: Record<SetKey, V3> = { street: [0, 0, 0], room: [5000, 0, 0] };
const at = (k: SetKey) => (x: number, y: number, z: number): V3 => [SET[k][0] + x, SET[k][1] + y, SET[k][2] + z];
export const St = at("street"), Rm = at("room");

// ---- the street blocks (x of each block's middle) ----
export const BLK = { TODAY: 0, AMST: 400, OLD: 800 };
/** today's firehouse: its front at z = FH.z, the bay door (w x h) in the middle; the engine parked on the apron in front of it,
 *  its middle at (FH.truckX, FH.truckZ), running along x with its cab at -x (screen right) */
export const FH = { z: 16, w: 12, h: 11, doorW: 4.6, doorH: 4.8, truckX: 0, truckZ: 8.5 };
/** the modern engine: half length, half width, body height */
export const TRUCK = { hl: 4.8, hw: 1.25, h: 3.05 };
/** New Amsterdam: the lane along x at z 0, the houses' fronts (gable ends) at z = AM.z; the name board's post at (AM.postX, AM.postZ),
 *  the board's middle at AM.boardY */
export const AM = { z: 8, postX: -3.2, postZ: 3.2, boardY: 1.3, boardW: 1.2, boardH: 0.36 };
/** the 1850s street: the row's fronts at z = OLD.z; the firehouse in the middle (its arched door w x h) */
export const OLD = { z: 15, doorW: 3.6, doorH: 4.2, houseW: 9, houseH: 12 };
/** the company's name board on the firehouse front, beside the door at head height (its middle x and y, its width) */
export const OLDSIGN = { x: 3.35, y: 2.9, w: 2.0, h: 2.0 * 430 / 1536 };
/** the steam engine's lettering panel (engine-local: its middle on the -z side) */
export const PANEL = { x: 0.95, y: 1.22, w: 1.2, h: 0.5 };
/** the street ground: flat (y 0) everywhere */
export const groundY = (_x: number, _z: number) => 0;

// ---- the room (room-local) ----
export const ROOM = { w: 4.6, z0: -6, z1: 4.0, h: 3.8 };
/** the legislature's clerk's desk across the back (its middle, its top) */
export const DESK = { x: 0.0, z: 2.7, y: 0.8, w: 2.2, d: 0.7 };
/** the clubroom's table (its middle, its top) */
export const TABLE = { x: 0.2, z: 2.2, y: 0.78, w: 1.8, d: 0.9 };

export const SUN: V3 = [-0.35, 0.82, -0.45];
