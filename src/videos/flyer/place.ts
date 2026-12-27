// The Wright Flyer in London: where things stand. Sets far apart along x; only the one in shot is switched on.
// In every set the cameras usually sit on the -z side looking toward +z, so world +x is screen LEFT.
//   river   the Potomac at Washington, Dec 8 1903: grey winter water, the far bank with bare woods, Langley's houseboat with the
//           catapult track on its roof (the Aerodrome launches toward -x, screen right)
//   lake    Keuka Lake at Hammondsport, N.Y., 1914: green hills round blue water, a plank slipway, the rebuilt Aerodrome on floats
//   hall    one museum hall, four dressings: the Smithsonian (1914-1942, the Aerodrome on show), the Science Museum in London
//           (1928-1948, the Flyer), Washington on Dec 17 1948 (the Flyer unveiled), and the museum today
//   vault   the underground store near Corsham in the war: a rough stone tunnel, lamps on brackets, crates
//   room    one office (desk, flag): Langley's, the Smithsonian's in 1914 and 1942, Orville's in Dayton, the 1948 contract
export type V3 = [number, number, number];
export const FPS = 30;

export type SetKey = "river" | "lake" | "hall" | "vault" | "room";
export const SET: Record<SetKey, V3> = { river: [0, 0, 0], lake: [3000, 0, 0], hall: [6000, 0, 0], vault: [9000, 0, 0], room: [12000, 0, 0] };
const at = (k: SetKey) => (x: number, y: number, z: number): V3 => [SET[k][0] + x, SET[k][1] + y, SET[k][2] + z];
export const Rv = at("river"), Lk = at("lake"), Hl = at("hall"), Vt = at("vault"), Rm = at("room");

// ---- the river: the houseboat's middle at the set origin, long side along x; its roof (the launch deck) is DECK_Y up ----
export const BOAT = { x: 0, z: 0, l: 18, w: 7.5, hull: 1.4, cabin: 3.0 };
export const DECK_Y = BOAT.hull + BOAT.cabin; // 4.4 m: the roof the catapult stands on
/** the catapult's track along x on the roof; the Aerodrome sits on it facing -x, its wing pairs at x +4 and -3 */
export const TRACK = { y: DECK_Y + 0.6 };
/** Kitty Hawk, Dec 17 1903 (in the river's set, far off to +x so no shot sees both): the Flyer on its launching rail at (x, z), nose toward +x */
export const KITTY = { x: 500, z: -200, sand: 0.5 };
/** the far bank (Virginia side) runs along z = FAR_Z */
export const FAR_Z = 150;

// ---- the lake: the slipway runs from the shore (z -8) out into the water (+z) at x 0; the water from z 0 on ----
export const SLIP = { x: 0, z0: -10, z1: 6, w: 4 };

// ---- the hall: 26 m wide (x), 40 m deep (z), 11 m high; the display plinth in the middle at z PLINTH.z ----
export const HALL = { w: 26, z0: -22, z1: 18, h: 11 };
export const PLINTH = { x: 0, z: 3, w: 15, d: 13.5, h: 0.45 };

// ---- the vault: a tunnel along z, 7 m wide, 4.2 m to its crown ----
export const VAULT = { w: 7, h: 4.2, z0: -30, z1: 40 };

// ---- the room ----
export const ROOM = { w: 6.4, z0: -6, z1: 4.0, h: 3.8 };
export const DESK = { x: 0.0, z: 1.6, y: 0.78, w: 2.0, d: 0.9 };

/** the lake's shore: ground rises out of the water toward -z (and the hills all round) */
export const lakeY = (x: number, z: number) => {
  const shore = z < -2 ? Math.min(2.2, (-2 - z) * 0.12) : -0.6 - Math.min(4, (z + 2) * 0.15);
  return shore + Math.max(0, Math.abs(x) - 60) * 0.02 * (z < 0 ? 1 : 0);
};
export const groundY = (set: SetKey, x: number, z: number) => set === "lake" ? lakeY(x - SET.lake[0], z - SET.lake[2]) : 0;
export const SUN: V3 = [-0.4, 0.62, -0.55];
