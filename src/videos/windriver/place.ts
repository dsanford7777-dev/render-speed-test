// The Wind River Short: where things stand. Two sets far apart along x.
// In every set the cameras usually sit on the -z side looking toward +z, so world +x is screen LEFT.
//   valley  the Wind River valley, Wyoming Territory: sage and grass flats under the snowy Wind River Range. The Shoshone
//           camp (lodges) on screen right, the place the Arapaho camp goes up on screen left, the agency log house far
//           back between them, the leaders' meeting spot in front. Far off along x (PLAIN) is open plain with no camp:
//           the Arapaho's ten years without a home, the buffalo.
//   room    one room, four dressings: an office in Washington (1868 and 1877), the agency office on the reservation,
//           the Supreme Court bench (1937-38), and a plain wall with the map board.
export type V3 = [number, number, number];
export const FPS = 30;

export type SetKey = "valley" | "room";
export const SET: Record<SetKey, V3> = { valley: [0, 0, 0], room: [5000, 0, 0] };
const at = (k: SetKey) => (x: number, y: number, z: number): V3 => [SET[k][0] + x, SET[k][1] + y, SET[k][2] + z];
export const Vl = at("valley"), Rm = at("room");

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const sstep = (a: number, b: number, x: number) => { const u = clamp01((x - a) / (b - a)); return u * u * (3 - 2 * u); };

// ---- the valley ----
/** ground height (set-local x, z): near-flat where the story plays, long low swells, a bench rising toward the range */
export const valleyY = (x: number, z: number) => 0.1 * Math.sin(x * 0.045 + z * 0.03) + 0.07 * Math.sin(x * 0.11 - z * 0.08) + 14 * sstep(170, 520, z) + 0.6 * sstep(60, 170, z) * Math.sin(x * 0.02 + 1.1);
/** the two camps (their middles) and the lodges of each: [x, z, radius, yaw of the door] */
export const SHO: V3 = [-27, 0, 30], ARA: V3 = [27, 0, 31];
const ring = (c: V3, n: number, r: number, a0: number, a1: number, seed: number): [number, number, number, number][] =>
  Array.from({ length: n }, (_, k) => { const a = a0 + ((a1 - a0) * k) / (n - 1), rr = r * (0.9 + 0.2 * Math.abs(Math.sin(k * 2.3 + seed))); return [c[0] + rr * Math.sin(a), c[2] + rr * Math.cos(a), 2.15 + 0.3 * Math.abs(Math.sin(k * 1.7 + seed)), 0]; });
/** lodges: an arc open toward the camera, a second row behind */
export const SHO_TIPIS = [...ring(SHO, 6, 11, -1.25, 1.25, 1), ...ring([SHO[0], 0, SHO[2] + 12], 5, 15, -1.0, 1.0, 2)];
export const ARA_TIPIS = [...ring(ARA, 6, 11, -1.25, 1.25, 3), ...ring([ARA[0], 0, ARA[2] + 12], 5, 15, -1.0, 1.0, 4)];
/** the agency: a long log house far back between the camps */
export const AGENCY = { x: -74, z: 66, w: 16, d: 8, h: 3.6 };
/** where the two leaders meet, in front of both camps */
export const MEET: V3 = [0, 0, 5];
/** the reservation sign (its middle, the board's height) */
export const SIGN = { x: -1.6, z: 10.5, w: 3.6, h: 1.5, y: 2.15 };
/** the open plain, far from the camps (set-local x offset) */
export const PLAIN = 420;
/** the rise the buffalo stand on (set-local) */
export const RISE: V3 = [PLAIN + 3, 0, 26];
export const VALLEY_SUN: V3 = [-0.45, 0.62, -0.64];

// ---- the room ----
export const ROOM = { w: 5.0, z0: -6, z1: 4.0, h: 3.3 };
/** the desk (Washington and the agency share its place) */
export const DESK: V3 = [0.7, 0, 2.3];
/** the Supreme Court bench: its front face (z), its top, the dais behind it */
export const BENCH = { z0: 1.9, z1: 2.6, y: 1.32, x: 3.6, dais: 0.42 };
/** the map board on the back wall */
export const MAP = { x: 0, y: 1.95, w: 2.7, h: 1.8 };
