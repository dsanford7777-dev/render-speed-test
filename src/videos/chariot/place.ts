// The Chariot world: where things stand. Sets far apart along x; only the one in shot is switched on.
// In every set the cameras usually sit on the -z side looking toward +z, so world +x is screen LEFT.
//   park    Tournament Park, Pasadena: a grass football field (1902, 1916) inside a dirt oval track (the chariot years), a
//           small wooden grandstand on the far (+z) side, rail fences, palms, the snow-capped San Gabriel Mountains behind
//   street  a sunny Pasadena street: palms, low houses, the mountains; the flower-covered carriages of the Tournament of Roses
//   snow    a snowed-in Eastern street (New York, and Ann Arbor in December): snow on the ground and roofs, banks of snow
export type V3 = [number, number, number];
export const FPS = 30;

export type SetKey = "park" | "street" | "snow";
export const SET: Record<SetKey, V3> = { park: [0, 0, 0], street: [3000, 0, 0], snow: [6000, 0, 0] };
const at = (k: SetKey) => (x: number, y: number, z: number): V3 => [SET[k][0] + x, SET[k][1] + y, SET[k][2] + z];
export const Pk = at("park"), St = at("street"), Sn = at("snow");

// ---- the park ----
/** the football field: 100 m along x, 48 m across z, its middle at the origin; the goal lines at x = +-50 */
export const FIELD = { l: 100, w: 48 };
/** the dirt oval round the field: straights along x (|x| < half), the inner edge at |z| = inner, track width w; round ends */
export const TRACK = { half: 52, inner: 30, w: 12 };
/** the near straight's middle line (z) and the far straight's: the races run along these */
export const LANE_NEAR = -(TRACK.inner + TRACK.w / 2), LANE_FAR = TRACK.inner + TRACK.w / 2;
/** the wooden grandstand behind the far straight: front at z0, rising back to z1, x from -w/2 to w/2 */
export const STAND = { z0: 46, z1: 58, w: 64, h: 7.2, rows: 10 };
/** the judges' stand beside the near straight (the finish line at x = FINISH) */
export const FINISH = 0;

// ---- the street ----
export const ROAD = { z: 0, w: 9 };

export const groundY = (_set: SetKey, _x: number, _z: number) => 0;
export const SUN: V3 = [0.45, 0.7, -0.55];
