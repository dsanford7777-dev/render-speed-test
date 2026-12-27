// The Vernal world: where things stand. Sets far apart along x; only the one in shot is switched on.
// In every set the cameras usually sit on the -z side looking toward +z, so world +x is screen LEFT.
//   basin  the Uinta Basin in 1916: sagebrush flats, a rutted dirt road running away along z, low bluffs far off
//   town   Vernal's Main Street (a dirt street along x), the Bank of Vernal (two storeys, a red pressed-brick front) on its
//          north side, frame stores either side of it, the post office across the street, the Uinta hills far behind
//   room   one plain room, dressed per shot: the Salt Lake brickyard's packing shed, the bank director's office, Vernal's
//          post office, an office in Washington, and today's museum gallery
export type V3 = [number, number, number];
export const FPS = 30;

export type SetKey = "basin" | "town" | "room";
export const SET: Record<SetKey, V3> = { basin: [0, 0, 0], town: [3000, 0, 0], room: [12000, 0, 0] };
const at = (k: SetKey) => (x: number, y: number, z: number): V3 => [SET[k][0] + x, SET[k][1] + y, SET[k][2] + z];
export const Bs = at("basin"), Tn = at("town"), Rm = at("room");

/** the basin's ground (local x, z): nearly flat, long soft swells; the road's ruts are painted, not cut */
export const basinY = (x: number, z: number) => 0.25 * Math.sin(x * 0.031 + 0.7) * Math.sin(z * 0.023 + 1.1) + 0.12 * Math.sin(x * 0.11 + z * 0.07);
/** the road's middle line at depth z (a gentle wander), width ROADW */
export const roadX = (z: number) => 2.2 * Math.sin(z * 0.018) + 0.8 * Math.sin(z * 0.047 + 1.3);
export const ROADW = 3.4;

// ---- the town ----
/** Main Street runs along x at z 0 (STREET.w wide). The bank's front wall is at z BANK.z (facing -z), its middle at x BANK.x */
export const STREET = { z: 0, w: 14 };
export const BANK = { x: 0, z: 9, w: 8.4, d: 16, h: 8.6, floor2: 4.3 };
/** the post office across the street (its front at z PO.z, facing +z) */
export const PO = { x: 14, z: -9.5, w: 7, h: 5.2 };

// ---- the room ----
export const ROOM = { w: 7.0, z0: -6, z1: 4.0, h: 3.4 };
export const DESK = { x: 0.0, z: 2.0, y: 0.78, w: 1.6, d: 0.8 };

export const groundY = (set: SetKey, x: number, z: number) => set === "basin" ? basinY(x - SET.basin[0], z - SET.basin[2]) : 0;
export const SUN: V3 = [-0.45, 0.66, -0.5];

/** brick sizes (m): a pressed brick 8 x 3 3/4 x 2 1/4 in; ten in a crate, two layers of five */
export const BRICK = { l: 0.203, w: 0.095, h: 0.057 };
export const CRATE = { l: 0.52, w: 0.25, h: 0.16 };
