// The Sinks Canyon Short: where things stand. Two sets far apart along x.
// In every set the cameras usually sit on the -z side looking toward +z, so world +x is screen LEFT.
//   canyon  Sinks Canyon outside Lander, Wyoming: the Middle Fork of the Popo Agie runs down the canyon floor (toward +z)
//           and into the cave mouth at the foot of a limestone rib (the Sinks, at CAVE). Past the rib the canyon goes on
//           down (+z) with a dry overflow channel on its floor (the +x side, screen left), to the Rise: a calm round pool
//           a quarter mile (400 m) on, welling up out of the ground, full of big trout, a viewing deck on its near side.
//           Its outlet runs on down the canyon.
//   room    one room with the map board on its back wall (three pages: the map, in and out, the rock).
// Scale: metres.
export type V3 = [number, number, number];
export const FPS = 30;

export type SetKey = "canyon" | "room";
export const SET: Record<SetKey, V3> = { canyon: [0, 0, 0], room: [5000, 0, 0] };
const at = (k: SetKey) => (x: number, y: number, z: number): V3 => [SET[k][0] + x, SET[k][1] + y, SET[k][2] + z];
export const Cn = at("canyon"), Rm = at("room");

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const sstep = (a: number, b: number, x: number) => { const u = clamp01((x - a) / (b - a)); return u * u * (3 - 2 * u); };

// ---- the canyon ----
/** the limestone rib across the canyon: its face (z), how high it stands, how far it reaches toward +x before the gap the
 *  overflow channel runs through */
export const RIB = { z: 30, h: 26, gap: 13 };
/** the cave mouth at the foot of the rib (its middle on the water), its width and height */
export const CAVE = { x: 0, z: RIB.z, w: 9, h: 5.2 };
/** the river above the Sinks: its middle line (x at z), half width; the water's surface height (normal and in flood) */
export const RIVER_HW = 4.6;
export const riverX = (z: number) => 2.2 * Math.sin(z * 0.028) * sstep(-10, -60, z) + 1.2 * Math.sin(z * 0.011) * sstep(0, -40, z);
// (in flood the river stands just under the floor's height (0.45): risen to the brim of its banks, not one sheet over the floor)
export const WATER_Y = 0, FLOOD_Y = 0.27;
/** the Rise: the pool's middle, its radius; the deck on its near (-z) side */
export const RISE: V3 = [-4, 0, 430];
export const RISE_R = 13;
export const DECK = { x: RISE[0], z0: RISE[2] - RISE_R - 3.2, z1: RISE[2] - RISE_R + 0.6, w: 8, y: 0 };
/** the floor below the rib slopes down toward the Rise */
const fall = (z: number) => -6 * sstep(RIB.z, RISE[2], z);
/** the dry overflow channel: from the river's +x bank above the cave, through the gap past the rib's end, down the
 *  canyon floor to the Rise. Its bed sits above the river's normal level. */
export const OVER: [number, number][] = [[3.5, 14], [9, 24], [16.5, 33], [19, 48], [15, 80], [9, 140], [12, 210], [6, 290], [2, 360], [-2, 410]];
const overD = (x: number, z: number) => { let d = 1e9; for (let i = 0; i < OVER.length - 1; i++) { const [ax, az] = OVER[i], [bx, bz] = OVER[i + 1], vx = bx - ax, vz = bz - az, u = clamp01(((x - ax) * vx + (z - az) * vz) / (vx * vx + vz * vz)); d = Math.min(d, Math.hypot(x - ax - u * vx, z - az - u * vz)); } return d; };
export const OVER_HW = 2.6;
/** ground height (set-local x, z), before the small noise the set adds */
export const canyonY = (x: number, z: number, noNotch = false) => {
  // the canyon floor and its walls: steep sides rising from about 16 m off the middle
  const mid = z < RIB.z ? riverX(z) : 2, dx = Math.max(0, Math.abs(x - mid) - 7 * sstep(-30, 10, z) * (1 - sstep(70, 120, z)));
  const wall = 6 + 54 * sstep(15, 48, dx) + 30 * sstep(45, 130, dx) + 3 * Math.sin(z * 0.05 + x * 0.03) * sstep(14, 30, dx);
  let y = 0.45 + wall * sstep(13, 22, dx) + 0.4 * sstep(8, 13, dx);
  // the river's bed above the Sinks
  if (z < RIB.z + 9) { const rd = Math.abs(x - riverX(z)); y = Math.min(y, -0.7 + 1.15 * sstep(RIVER_HW - 0.6, RIVER_HW + 1.4, rd)); }
  // the rib: a wall across the canyon, from the far (-x) wall to its end short of the gap
  // (a notch is left where the cave's plug of rock stands: the set fills it with the arched mouth)
  // it is a ridge, not a block: highest where it joins the far wall, falling in a rounded spur toward the gap, its crest
  // uneven, its back a long lumpy slope down the canyon
  const notch = noNotch ? 0 : (1 - sstep(CAVE.w / 2 + 0.8, CAVE.w / 2 + 1.6, Math.abs(x - CAVE.x))) * (1 - sstep(RIB.z + 7.5, RIB.z + 9, z));
  const ribK = sstep(RIB.z - 0.5, RIB.z + 3.5, z) * (1 - sstep(RIB.z + 10, RIB.z + 58, z)) * (1 - sstep(RIB.gap - 12, RIB.gap + 2, x)) * (1 - notch);
  const ribH = RIB.h * (0.62 + 0.38 * sstep(RIB.gap, -28, x)) + 2.2 * Math.sin(x * 0.19 + 0.5) + 1.3 * Math.sin(x * 0.47 + 2)
    + sstep(RIB.z + 5, RIB.z + 12, z) * (1.8 * Math.sin(x * 0.13 + z * 0.21) + 1.1 * Math.sin(x * 0.31 - z * 0.17 + 1));
  y = Math.max(y, y + ribH * ribK);
  // below the rib the floor falls away toward the Rise
  if (z > RIB.z) y += fall(z) * sstep(30, 8, dx) + fall(z) * (1 - sstep(30, 8, dx)) * 0.4;
  // the overflow channel's bed: a shallow cut
  const od = overD(x, z); if (z > 10) y -= 0.9 * (1 - sstep(OVER_HW - 0.4, OVER_HW + 1.6, od));
  // the Rise: a round hollow
  const rd = Math.hypot(x - RISE[0], z - RISE[2]); if (rd < RISE_R + 1.2) y = Math.min(y, fall(RISE[2]) - 2.6 + 3.2 * sstep(RISE_R - 2.5, RISE_R + 1.2, rd));
  // the outlet below the Rise
  if (z > RISE[2]) { const ox = RISE[0] + 0.03 * (z - RISE[2]) ** 1.2, od2 = Math.abs(x - ox); if (od2 < 5.5) y = Math.min(y, fall(RISE[2]) - 0.6 - 0.02 * (z - RISE[2]) + 1.2 * sstep(3, 5.5, od2)); }
  return y;
};
/** the water surface of the Rise and its outlet (it sits in the hollow) */
export const RISE_Y = fall(RISE[2]) - 0.15;
/** the deck's top: a step above the rim */
DECK.y = canyonY(DECK.x, DECK.z0 + 0.5) + 0.35;
export const CANYON_SUN: V3 = [0.5, 0.62, -0.6];

// ---- the room ----
export const ROOM = { w: 5.0, z0: -6, z1: 4.0, h: 3.3 };
/** the map board on the back wall */
export const MAP = { x: 0, y: 1.95, w: 2.7, h: 1.8 };
