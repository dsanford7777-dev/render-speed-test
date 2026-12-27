// Santa Claus, Indiana: where things stand. Sets far apart along x; only the one in shot is switched on.
// In every set the cameras usually sit on the -z side looking toward +z, so world +x is screen LEFT.
//   woods    southern Indiana in the 1850s, winter: a clearing in the pines, two log cabins and a log church, snow
//   village  Santa Claus, Indiana (1910s-today): a snowy street, the little frame post office with its porch, houses
//   room     one room, four dressings: the post office inside (counter, pigeonholes), a Washington office (desk, flag),
//            the log church inside (benches, a lectern, candles), and today's elves' room (tables of letters, a tree)
export type V3 = [number, number, number];
export const FPS = 30;

export type SetKey = "woods" | "village" | "room";
export const SET: Record<SetKey, V3> = { woods: [0, 0, 0], village: [3000, 0, 0], room: [12000, 0, 0] };
const at = (k: SetKey) => (x: number, y: number, z: number): V3 => [SET[k][0] + x, SET[k][1] + y, SET[k][2] + z];
export const Wd = at("woods"), Vg = at("village"), Rm = at("room");

// ---- the woods: the church at the clearing's far side, the cabins either side; a trodden path between them ----
/** a log building: origin on the ground under the middle, front (door) toward -z */
export type LogSpec = { w: number; d: number; h: number; door?: number; church?: boolean };
export const CHURCH = { x: 0, z: 26, yaw: 0, w: 7.2, d: 10, h: 3.3 };
export const CABIN_A = { x: -13, z: 9, yaw: 0.35, w: 6.4, d: 5.4, h: 2.7 };
export const CABIN_B = { x: 15, z: 15, yaw: -0.3, w: 6.0, d: 5.2, h: 2.6 };
/** the woods' ground: a gentle swell away from the clearing (flat within 30 m) */
export const woodsY = (x: number, z: number) => { const r = Math.hypot(x, z - 12); return r < 30 ? 0 : (r - 30) * 0.04 * (0.6 + 0.4 * Math.sin(x * 0.03 + z * 0.02)); };

// ---- the village: the street along x at z 0; the post office on its far side (front at z PO.z - PO.d / 2) ----
export const PO = { x: 0, z: 12, w: 7.6, d: 8.0, h: 3.6 };
export const STREET = { z: 0, w: 9 };

// ---- the room ----
export const ROOM = { w: 6.4, z0: -6, z1: 4.0, h: 3.8 };
export const DESK = { x: 0.0, z: 1.6, y: 0.78, w: 2.0, d: 0.9 };
/** the post office's counter: across the room, its front face at z, top at y */
export const COUNTER = { z: 0.9, y: 1.05, w: 4.6, d: 0.6 };

export const groundY = (set: SetKey, x: number, z: number) => set === "woods" ? woodsY(x - SET.woods[0], z - SET.woods[2]) : 0;
export const SUN: V3 = [-0.4, 0.62, -0.55];
