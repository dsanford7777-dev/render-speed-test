// Why school buses are yellow: where things stand. Two sets far apart along x.
// In every set the cameras usually sit on the -z side looking toward +z, so world +x is screen LEFT.
//   road    a flat Kansas prairie in the 1930s: a dirt road along x, grass and wheat stubble to a low horizon, a white
//           one-room schoolhouse beside the road (screen right of the middle), a sod house far off along x (SOD), a
//           farmstead with a windmill far back. Buses, a farm truck and a horse-drawn wheat wagon are posed per shot.
//           The same road at dawn, and today (the bus depot: a paved lot with rows of yellow buses, DEPOT).
//   room    one room, four dressings: the Teachers College conference room (a long table), Cyr's office (a desk), the
//           wall of paint strips (fifty shades, lemon yellow to deep orange-red), and a plain wall with the board.
export type V3 = [number, number, number];
export const FPS = 30;

export type SetKey = "road" | "room";
export const SET: Record<SetKey, V3> = { road: [0, 0, 0], room: [5000, 0, 0] };
const at = (k: SetKey) => (x: number, y: number, z: number): V3 => [SET[k][0] + x, SET[k][1] + y, SET[k][2] + z];
export const Rd = at("road"), Rm = at("room");

// ---- the road ----
/** ground height (set-local): dead flat where the story plays, the faintest long swells further out */
export const roadY = (x: number, z: number) => 0.06 * Math.sin(x * 0.03 + z * 0.02) * Math.min(1, Math.max(0, (Math.abs(z - ROAD.z) - 6) / 20));
/** the dirt road: its middle line (z) and half-width; it runs the whole way along x */
export const ROAD = { z: 6, hw: 2.8 };
/** the schoolhouse: its front wall's middle (x), the front wall (z), half-width, depth, wall height; the stop in front of it */
export const SCHOOL = { x: -16, z: 14, hw: 4, d: 8, h: 3.4 };
export const STOP: V3 = [-14.2, 0, 10.2];
/** the sod house, far along the road (set-local middle) */
export const SOD: V3 = [260, 0, 16];
/** the bus depot today, far the other way along x: rows of buses parked nose toward the camera (-z) */
export const DEPOT = { x: -300, z: 14, rows: 3, cols: 7, dx: 3.6, dz: 13 };
/** Stamford, N.Y. (Cyr's last years): a small village on the same road far along x, wooded hills behind it (VX: its middle) */
export const VX = 340;
export const ROAD_SUN: V3 = [-0.46, 0.6, -0.65];
export const DAWN_SUN: V3 = [-0.9, 0.16, -0.4];

// ---- the room ----
export const ROOM = { w: 5.0, z0: -6, z1: 4.0, h: 3.3 };
/** the desk (Cyr's office) */
export const DESK: V3 = [0.7, 0, 2.3];
/** the conference table: its middle, half-length along x, half-depth, top */
export const TABLE = { x: 0.2, z: 2.1, hx: 2.0, hz: 0.5, y: 0.78 };
/** the paint strips on the back wall: two rows of 25, each strip w x h, the rows' middles (room-local) */
export const STRIPS = { n: 50, cols: 25, w: 0.15, h: 0.62, gap: 0.03, x: 0, y0: 1.98, y1: 1.24, z: 3.96 };
/** the board on the back wall */
export const MAP = { x: 0, y: 1.95, w: 2.7, h: 1.8 };
/** the strip they picked (index into the 50): the 16th of the top row, an orange-yellow */
export const PICK = 15;
/** a strip's middle (room-local) */
export const stripAt = (k: number): V3 => { const row = Math.floor(k / STRIPS.cols), c = k % STRIPS.cols, span = STRIPS.cols * (STRIPS.w + STRIPS.gap) - STRIPS.gap;
  // the first strip of each row is at screen LEFT (+x), so the row reads lemon (left) to red (right)
  return [STRIPS.x + span / 2 - STRIPS.w / 2 - c * (STRIPS.w + STRIPS.gap), row ? STRIPS.y1 : STRIPS.y0, STRIPS.z]; };
/** each strip's colour: lemon yellow through orange to a deep orange-red, in order */
export const stripCol = (k: number) => { const u = k / (STRIPS.n - 1), lerp = (a: number, b: number, v: number) => Math.round(a + (b - a) * v);
  const A = [250, 236, 90], Bm = [246, 168, 26], C = [196, 62, 34];
  const [p, q, v] = u < 0.38 ? [A, Bm, u / 0.38] : [Bm, C, (u - 0.38) / 0.62];
  return `rgb(${lerp(p[0], q[0], v)},${lerp(p[1], q[1], v)},${lerp(p[2], q[2], v)})`; };

/** the inside of a bus with tall seats (vehicles.ts Cabin): the seat backs' z, front to back (riders sit just behind each
 *  but the last), and their top */
export const CABIN = { rows: [-0.3, 0.55, 1.4, 2.25], top: 1.2 };
