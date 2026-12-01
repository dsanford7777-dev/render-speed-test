// The 1925 Serum Run (Nenana to Nome): where things stand. Five sets far apart along x.
// In every set the cameras mostly sit on the -z side looking toward +z, so world +x is screen LEFT.
//   trail  the Interior: a frozen river winding north between spruce banks, the packed sled trail on its ice, a log
//          roadhouse on a low shelf of the bank (z = ROADHOUSE), the Nenana depot on the bank by the rails (z = DEPOT).
//          Teams run toward +z.
//   sound  Norton Sound: flat sea ice to every side, pressure ridges, a crack that opens; the crossing zone in the middle
//          is cut into floes that can break up and drift off; the far shore rises into a snowy ridge (the "mountain").
//          Teams run toward +z.
//   nome   Front Street, 1925: false-front wooden buildings both sides of a packed-snow street running along z, board
//          walks, snowbanks, telegraph poles, the frozen Bering Sea at the street's +z end. Teams run toward -z (at the lens).
//   park   Central Park, December 1925: the bronze sled dog on its rock, paths, bare trees, lamp posts, the skyline.
//   room   one room, six dressings: the hospital ward, the telegraph office, a newspaper office, a roadhouse inside,
//          a museum, the sideshow; a wall board for pages.
export type V3 = [number, number, number];
export const FPS = 30;

export type SetKey = "trail" | "sound" | "nome" | "park" | "room";
export const SET: Record<SetKey, V3> = { trail: [0, 0, 0], sound: [4000, 0, 0], nome: [8000, 0, 0], park: [12000, 0, 0], room: [16000, 0, 0] };
const at = (k: SetKey) => (x: number, y: number, z: number): V3 => [SET[k][0] + x, SET[k][1] + y, SET[k][2] + z];
export const Tr = at("trail"), Sd = at("sound"), Nm = at("nome"), Pk = at("park"), Rm = at("room");

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const sstep = (a: number, b: number, x: number) => { const u = clamp01((x - a) / (b - a)); return u * u * (3 - 2 * u); };
const wob = (x: number, z: number) => 0.05 * Math.sin(x * 0.9 + z * 0.6) + 0.035 * Math.sin(x * 2.3 - z * 1.7) + 0.02 * Math.sin(x * 5.1 + z * 4.3);

// ---------------- the trail (set-local) ----------------
/** the river's centre line and half width */
export const riverX = (z: number) => 18 * Math.sin(z * 0.004) + 8 * Math.sin(z * 0.011 + 1);
export const RIVER_W = 34;
/** the sled trail on the ice: a gentle line a little off the river's middle */
export const trailX = (z: number) => riverX(z) + 5 * Math.sin(z * 0.017 + 0.6);
/** the roadhouse on a low shelf of the left (+x) bank; the depot yard on the left bank further back */
export const ROADHOUSE: V3 = [0, 0.6, 300];
ROADHOUSE[0] = riverX(300) + RIVER_W + 10;
export const DEPOT: V3 = [0, 4.0, -220];
DEPOT[0] = riverX(-220) + RIVER_W + 30;
/** ground height on the trail set: snow on the river ice, banks rising to rolling ground with spruce */
export const trailY = (x: number, z: number) => {
  const d = Math.abs(x - riverX(z));
  let y = 0.03 + 0.6 * wob(x * 0.3, z * 0.3) * sstep(RIVER_W - 6, RIVER_W, d) + wob(x, z) * 0.4;
  y += 6.5 * sstep(RIVER_W - 2, RIVER_W + 22, d) + 0.06 * Math.max(0, d - RIVER_W - 22) + 2.5 * Math.sin(x * 0.012 + z * 0.009) * sstep(RIVER_W + 20, RIVER_W + 80, d);
  // the roadhouse shelf: level ground under the cabin and its yard
  const rd = Math.hypot(x - ROADHOUSE[0], z - ROADHOUSE[2]); y += (ROADHOUSE[1] - y) * (1 - sstep(14, 30, rd));
  // the depot yard: level, by the rails
  const dd = Math.max(Math.abs(x - DEPOT[0]) - 10, Math.abs(z - DEPOT[2]) - 60, 0); y += (DEPOT[1] - y) * (1 - sstep(0, 18, dd));
  return y;
};
/** the rails at the depot run along z at this x (on the yard's level ground) */
export const RAIL_X = DEPOT[0] + 7;

// ---------------- the sound (set-local) ----------------
/** the crossing line on the ice; the far shore starts rising at SHORE_Z; the floe field the team crosses */
export const soundX = (z: number) => 14 * Math.sin(z * 0.006) + 6 * Math.sin(z * 0.017 + 2);
export const SHORE_Z = 620;
export const FLOES = { x0: -170, x1: 170, z0: -60, z1: 520, cell: 26 };
export const soundY = (x: number, z: number) => {
  let y = 0.02 + wob(x, z) * 0.35;
  y += 64 * sstep(SHORE_Z, SHORE_Z + 380, z) + 6 * Math.sin(x * 0.02 + z * 0.01) * sstep(SHORE_Z + 40, SHORE_Z + 200, z);
  return y;
};
/** where feet and runners stand on the sound: on the floe tops inside the floe field (they sit up to ~0.3 m over the
 *  snow under them), on the snow elsewhere */
export const soundStand = (x: number, z: number) => { const y = soundY(x, z); return x > FLOES.x0 && x < FLOES.x1 && z > FLOES.z0 && z < FLOES.z1 ? Math.max(y, 0.33) : y; };
/** the crest of the far-shore ridge the trail climbs over */
export const RIDGE_Z = SHORE_Z + 380;

// ---------------- Nome (set-local) ----------------
/** Front Street: centre x = 0, half width of the packed street; board walks to STREET_W + 1.6; buildings from there */
export const STREET_W = 7.5, WALK = 1.6, SEA_Z = 150;
export const nomeY = (x: number, z: number) => {
  const ax = Math.abs(x);
  let y = 0.02 + wob(x, z) * 0.25;
  if (ax > STREET_W && ax < STREET_W + WALK) y = 0.38;          // board walk
  if (z > SEA_Z) y = -1.2 + 0.03 * wob(x, z) - 0.6 * sstep(SEA_Z, SEA_Z + 12, z) + 0.6;
  return y;
};
/** the finish: the spot on Front Street where the team pulls up, the hospital's door */
export const FINISH: V3 = [0, 0, -40];
export const HOSPITAL: V3 = [-(STREET_W + WALK + 6), 0, -40];

// ---------------- the park (set-local) ----------------
/** the statue's rock: centre, top height, where the dog stands on it */
export const ROCK: V3 = [0, 0, 6], ROCK_TOP = 1.75;

// ---------------- the room ----------------
export const ROOM = { w: 4.4, z0: -5, z1: 3.6, h: 2.8 };
export const DESK: V3 = [1.3, 0, 2.2];
export const MAP = { x: -0.5, y: 1.55, w: 2.5, h: 1.6 };
/** the ward's two beds (x), their head at z = BED_Z */
export const BEDS = [-2.4, 0.6];
export const BED_Z = 2.4;
/** the roadhouse stove; the museum's glass case */
export const STOVE: V3 = [-2.6, 0, 2.2];
export const CASE: V3 = [0.4, 0, 1.6];
