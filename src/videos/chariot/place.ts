// The Plymouth world: where things stand. Sets far apart along x; only the one in shot is switched on.
// In every set the cameras usually sit on the -z side looking toward +z, so world +x is screen LEFT.
//   shore  Plymouth's beach: sand sloping down to the harbour at +z, the Rock at the waterline, the far shore across the bay;
//          the 1867 granite canopy over the Rock (switched on for 1880)
//   town   the town square (frame houses, the liberty pole), the road to Pilgrim Hall (a granite front with columns), and the
//          Harlow house's front door with its stone doorstep
//   room   one plain room (plaster, plank floor): Bradford's and Winslow's study (1620s), a desk by the window
export type V3 = [number, number, number];
export const FPS = 30;

export type SetKey = "shore" | "town" | "room";
export const SET: Record<SetKey, V3> = { shore: [0, 0, 0], town: [3000, 0, 0], room: [12000, 0, 0] };
const at = (k: SetKey) => (x: number, y: number, z: number): V3 => [SET[k][0] + x, SET[k][1] + y, SET[k][2] + z];
export const Sh = at("shore"), Tn = at("town"), Rm = at("room");

// ---- the shore: the sand falls gently toward +z into the water; the Rock sits at the waterline ----
export const WATER_Y = -0.42;
/** the beach's height (shore-local x, z): level behind z 0, sloping into the water past z ~10, with soft swells */
export const shoreY = (x: number, z: number) => { const s = z < 0 ? 0 : -0.03 * z - 0.0012 * z * z; return Math.max(-3, s + 0.05 * Math.sin(x * 0.21 + z * 0.13) * Math.min(1, Math.max(0, -z + 30) / 30)); };
/** the Rock: its middle on the sand at (x, z); about 3.0 m long (along x), 1.8 m deep, 1.25 m high; split at CUT above its foot */
export const ROCK = { x: 0, z: 8.2, l: 3.0, d: 1.8, h: 1.25, cut: 0.62 };
export const rockY = () => shoreY(ROCK.x, ROCK.z) - 0.12;
/** the 1867 canopy round the Rock: four granite piers on a square, a cornice and a hipped stone roof */
export const CANOPY = { x: 0, z: 8.2, w: 5.6, h: 4.6, pier: 0.62 };

// ---- the town ----
/** the liberty pole in the square, the top half of the Rock at its foot */
export const POLE = { x: 0, z: 10, h: 4.9 };
/** Pilgrim Hall: its front (with columns) at z, middle at x, along the road; the Rock's top half on its lawn in front */
export const HALL = { x: -60, z: 22, w: 15, h: 10.5, d: 14 };
/** the Harlow house's door (its sill at y 0.3 on the doorstep), the front wall at z */
export const HOUSE = { x: 60, z: 14, w: 9, h: 6.4 };
export const ROAD = { z: 0, w: 8 };

// ---- the room ----
export const ROOM = { w: 6.4, z0: -6, z1: 4.0, h: 3.4 };
export const DESK = { x: 0.0, z: 2.0, y: 0.78, w: 1.6, d: 0.8 };

export const groundY = (set: SetKey, x: number, z: number) => set === "shore" ? shoreY(x - SET.shore[0], z - SET.shore[2]) : 0;
export const SUN: V3 = [-0.4, 0.62, -0.55];
