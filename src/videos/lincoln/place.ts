// The Lincoln world: where things stand. Sets far apart along x; only the one in shot is switched on.
// In every set the cameras usually sit on the -z side looking toward +z, so world +x is screen LEFT.
//   tomb     Oak Ridge Cemetery, Springfield: a lawn, the granite tomb (a square base with its entrance on the -z face and the
//            obelisk on top), headstones and trees round it; by night (1876) or by day
//   village  a street of frame houses (1963, the end card)
//   room     one room, dressed six ways: the Chicago saloon, a cell, the courtroom, the tomb's burial room (1876 by lantern,
//            the visitors' years by day, 1901 with the vault dug in its floor), and a 1963 parlour
export type V3 = [number, number, number];
export const FPS = 30;

export type SetKey = "tomb" | "village" | "room";
export const SET: Record<SetKey, V3> = { tomb: [0, 0, 0], village: [3000, 0, 0], room: [12000, 0, 0] };
const at = (k: SetKey) => (x: number, y: number, z: number): V3 => [SET[k][0] + x, SET[k][1] + y, SET[k][2] + z];
export const Tb = at("tomb"), Vg = at("village"), Rm = at("room");

// ---- the tomb: the base's front face at z TOMB.z0, its door in the middle of it ----
export const TOMB = { w: 16, d: 16, h: 6.5, z0: 10, doorW: 2.2, doorH: 3.0, stepD: 1.6, plinth: 4.4, plinthH: 1.6, shaft: 10, shaftB: 2.3, shaftT: 1.35, cap: 1.2 };
/** the lawn: a gentle rise behind the tomb, flat in front */
export const tombY = (x: number, z: number) => { const r = Math.hypot(x, z - 18); return r < 40 ? 0 : (r - 40) * 0.035 * (0.6 + 0.4 * Math.sin(x * 0.03 + z * 0.02)); };

// ---- the village: the street along x at z 0 ----
export const PO = { x: 0, z: 12, w: 7.6, d: 8.0, h: 3.6 };
export const STREET = { z: 0, w: 9 };

// ---- the room ----
export const ROOM = { w: 6.4, z0: -6, z1: 4.0, h: 3.8 };
export const DESK = { x: 0.0, z: 1.6, y: 0.78, w: 2.0, d: 0.9 };
/** the saloon's bar counter: across the room in front of the back bar, its front face at z, top at y */
export const COUNTER = { z: 2.3, y: 1.08, w: 5.4, d: 0.6 };
/** the marble sarcophagus in the burial room: long axis along x (its +x end toward screen left) */
export const SARC = { x: 0, z: 1.6, w: 2.4, d: 1.0, base: 0.3, h: 0.78, lid: 0.12 };
/** the vault dug in the burial room's floor in 1901 (same place as the sarcophagus): 10 feet deep */
export const PIT = { x: 0, z: 1.6, w: 2.7, d: 1.3, depth: 3.05 };
/** the judge's bench in the courtroom */
export const BENCH = { x: 0, z: 2.4, w: 2.6, d: 0.8, y: 1.25 };

export const groundY = (set: SetKey, x: number, z: number) => set === "tomb" ? tombY(x - SET.tomb[0], z - SET.tomb[2]) : 0;
export const SUN: V3 = [-0.4, 0.62, -0.55];
