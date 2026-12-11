// "Would 4 AIs have crossed the Delaware?" (AIRunsEverything, Washington's Crossing episode): where things stand.
// One set, a winter river and the country on both sides of it. Scaled down so each place fits one picture.
//   The river runs along x, RW metres to each side of z = 0. Pennsylvania is the bank at z < 0, New Jersey at z > 0.
//   Pennsylvania bank: the ferry house (headquarters for these pictures), a camp table in front of it, the army drawn
//   up at the landing.
//   New Jersey bank: the landing, then a road that runs along x at z = ROAD_Z: the night march. The town (Trenton)
//   stands on that road from x = TOWN_X0 to TOWN_X1; the outpost house stands before it at x = POST_X.
export type V3 = [number, number, number];
export const FPS = 30;
/** half the river's width, the water's height, how far the banks run each way along x */
export const RW = 13, WATER_Y = -0.9, LEN = 420;
export const sstep = (a: number, b: number, x: number) => { const u = Math.max(0, Math.min(1, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
/** the ground a figure stands on: the river bed, the banks rising out of the water, level snow, low hills far back */
export const groundY = (x: number, z: number) => { const d = Math.abs(z) - RW;
  return -1.7 + 1.7 * sstep(0, 4.6, d) + 3.2 * sstep(150, 330, Math.abs(z)) * (0.55 + 0.45 * Math.sin(x * 0.011 + z * 0.006 + 1.3)); };
/** where the water meets a bank (|z|) */
export const SHORE = RW + 2.3;
export const ROAD_Z = 46, TOWN_X0 = 150, TOWN_X1 = 214, POST_X = 112;
/** Pennsylvania: the ferry house, the table in front of it, the middle of the landing where the army waits */
export const HOUSE: V3 = [-30, 0, -33], TABLE: V3 = [-30, 0, -25.5], CAMP: V3 = [0, 0, -21];
/** New Jersey: the landing */
export const LAND: V3 = [0, 0, 20];
/** the boats' deck (where men stand in them) */
export const DECK_Y = WATER_Y + 0.22;
export const SUN: V3 = [-0.32, 0.66, -0.68];
