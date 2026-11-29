// The Lost Dutchman Short (and the long-form, which reuses it in 16:9): where things stand. Four sets far apart along x.
// In every set the cameras sit on the -z side looking toward +z, so world +x is screen LEFT.
//   desert  the Sonoran desert in front of Superstition Mountain's west face: the plain with saguaros, palo verde and
//           creosote, the talus and the ribbed cliff rising to the crown; at the foot (screen left) the Mammoth Mine at
//           Goldfield: headframe, hoist house, ore dump, rails and ore cart; tents (1893) or the ghost town (today);
//           the road along the foot (dirt in 1893, paved with cars today); a trail up the talus for the searchers.
//   town    Phoenix, 1880s-91: a dirt street with adobe houses and stores, Julia Thomas's place; Waltz's adobe by the
//           Salt River with cottonwoods (the 1891 flood rises round it); the Superstitions far off on the horizon.
//   room    one adobe room, several dressings: the sickroom (bed, lamp, the candle box under the bed), the store
//           (counter, the maps), the newspaper office (desk, the wall board), the geologist's office (the wall board).
//   canyon  inside the range: a canyon floor with Weaver's Needle standing over it; Ruth's camp (1931); hikers today.
export type V3 = [number, number, number];
export const FPS = 30;

export type SetKey = "desert" | "town" | "room" | "canyon";
export const SET: Record<SetKey, V3> = { desert: [0, 0, 0], town: [3000, 0, 0], room: [5000, 0, 0], canyon: [7000, 0, 0] };
const at = (k: SetKey) => (x: number, y: number, z: number): V3 => [SET[k][0] + x, SET[k][1] + y, SET[k][2] + z];
export const Ds = at("desert"), Tn = at("town"), Rm = at("room"), Cn = at("canyon");

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const sstep = (a: number, b: number, x: number) => { const u = clamp01((x - a) / (b - a)); return u * u * (3 - 2 * u); };

// ---- the desert and the mountain ----
/** the cliff: the talus starts at TALUS_Z, the face rises from FACE_Z to the crown at CROWN_Z (height crownY) */
export const TALUS_Z = 150, FACE_Z = 205, CROWN_Z = 262;
/** buttresses and gullies: the face line moves in and out along x */
export const faceDz = (x: number) => 9 * Math.sin(x * 0.055 + 0.4) + 4 * Math.sin(x * 0.17 + 1.2) + 2.2 * Math.sin(x * 0.41);
export const crownY = (x: number) => 162 + 22 * Math.sin(x * 0.011 + 0.9) + 12 * Math.pow(Math.abs(Math.sin(x * 0.023 + 0.3)), 3) + 6 * Math.sin(x * 0.07 + 2.1) + 3 * Math.sin(x * 0.19)
  // spires and notches along the crown
  + 20 * Math.pow(Math.abs(Math.sin(x * 0.061 + 0.8 * Math.sin(x * 0.017))), 9) + 11 * Math.pow(Math.abs(Math.sin(x * 0.17 + 1.1)), 7) - 6 * Math.pow(Math.abs(Math.sin(x * 0.047 + 2.2)), 12);
/** the plain: gentle swells and a dry wash running along x at about z = 40 */
const plainY = (x: number, z: number) => 0.45 * Math.sin(x * 0.031 + z * 0.023) + 0.3 * Math.sin(x * 0.083 - z * 0.061) - 0.8 * Math.exp(-(((z - 44 - 6 * Math.sin(x * 0.02)) / 4) ** 2));
/** ground height on the desert set (set-local x, z) */
export const desertY = (x: number, z: number) => {
  const zf = z - faceDz(x);
  let y = plainY(x, z);
  // the bajada: the plain rises gently toward the mountain, then the talus steepens
  y += 10 * sstep(60, TALUS_Z + 40, zf) + 34 * Math.pow(sstep(TALUS_Z, FACE_Z, zf), 1.6);
  // the face: steep, ribbed
  const cy = crownY(x), u = sstep(FACE_Z - 4, CROWN_Z, zf);
  const mid = u > 0.02 && u < 0.99 ? u * (1 - u) * 4 : 0;
  y += (cy - 44) * Math.pow(u, 1.15) + mid * (7 * Math.pow(Math.abs(Math.sin(x * 0.13 + 1.7 * Math.sin(x * 0.031) + 0.5 * Math.sin(zf * 0.06))), 0.7) + 4 * Math.abs(Math.sin(x * 0.37 + 0.6 * Math.sin(x * 0.09) + zf * 0.02)) + 2.5 * Math.sin(x * 0.9 + zf * 0.25) + 1.5 * Math.sin(x * 2.3 - zf * 0.4));
  // behind the crown: the top falls away slowly
  if (zf > CROWN_Z) y -= 30 * sstep(CROWN_Z, CROWN_Z + 140, zf);
  return y;
};
/** Goldfield and the Mammoth Mine at the foot of the mountain (screen left of the middle): the headframe over the shaft */
export const MINE: V3 = [70, 0, 128], HOIST: V3 = [84, 0, 124], DUMP: V3 = [58, 0, 140], MILL: V3 = [100, 0, 112];
/** the mine's pad: levelled ground under the headframe, the hoist house and the rails (checklist: buildings sit on level ground) */
export const PAD = { x0: 48, x1: 112, z0: 104, z1: 138 };
export const PAD_Y = 6.2;
/** ground with the mine's pad flattened in */
export const groundY = (x: number, z: number) => {
  const raw = desertY(x, z);
  const dx = Math.max(PAD.x0 - x, 0, x - PAD.x1), dz = Math.max(PAD.z0 - z, 0, z - PAD.z1), d = Math.hypot(dx, dz);
  return d <= 0 ? PAD_Y : raw + (PAD_Y - raw) * (1 - sstep(0, 14, d));
};
/** the road along the foot (along x at ROAD_Z), Goldfield's street front (today: the ghost town) just behind it */
export const ROAD_Z = 74, ROAD_W = 9, FRONT_Z = 92;
/** the trail up the talus (searchers and hikers): from TRAIL0 zig-zagging up to TRAIL1 */
export const TRAIL: V3[] = [[-30, 0, 120], [-42, 0, 140], [-26, 0, 158], [-44, 0, 176], [-30, 0, 192], [-46, 0, 206]];
/** spots the cameras use and the cast stands: kept clear of saguaros and bushes */
export const CLEAR: [number, number, number][] = [[0, -60, 30], [-38, 160, 22], [70, 100, 44], [0, 74, 10], [-80, 40, 16], [-70, 128, 14], [-74, 125, 11], [-31, 103, 9], [-74, 22, 14], [-64, 20, 13], [88, 43, 11]];
export const DESERT_SUN: V3 = [-0.55, 0.62, -0.56];
export const DUSK_SUN: V3 = [-0.86, 0.16, -0.48];

// ---- Phoenix ----
/** the street along x (z between STREET_Z0 and STREET_Z1); adobes on its far side; Julia's place; Waltz's adobe by the river */
export const STREET_Z0 = -4, STREET_Z1 = 6, ROW_Z = 9;
export const JULIA: V3 = [-6, 0, ROW_Z], WALTZ_HOUSE: V3 = [150, 0, 24];
/** the Salt River: the channel along x behind Waltz's adobe; the water's normal height and the flood's */
export const RIVER_Z = 62, RIVER_Y = -1.6, FLOOD_Y = 0.55;
export const townY = (x: number, z: number) => {
  let y = 0.12 * Math.sin(x * 0.07 + z * 0.05) + 0.08 * Math.sin(x * 0.19 - z * 0.13);
  // the river bed: a broad shallow channel
  y -= 3.2 * Math.exp(-(((z - RIVER_Z) / 18) ** 2));
  return y;
};
export const TOWN_SUN: V3 = [-0.5, 0.64, -0.58];

// ---- the room ----
export const ROOM = { w: 4.0, z0: -5, z1: 3.6, h: 3.0 };
/** the bed (sickroom), the store counter, the editor's desk, the wall board */
export const BED: V3 = [-1.2, 0, 2.3], COUNTER: V3 = [0.4, 0, 2.0], DESK: V3 = [1.2, 0, 2.2];
export const MAP = { x: -0.6, y: 1.75, w: 2.6, h: 1.66 };

// ---- the canyon ----
/** the canyon floor runs along z toward Weaver's Needle; walls either side */
export const NEEDLE: V3 = [10, 0, 330], NEEDLE_H = 150;
export const CAMP: V3 = [6, 0, 40];
export const canyonY = (x: number, z: number) => {
  let y = 0.4 * Math.sin(x * 0.09 + z * 0.05) + 0.3 * Math.sin(x * 0.21 - z * 0.11) + 0.06 * z;
  const w = 44 + 14 * Math.sin(z * 0.013), ax = Math.abs(x - 6 * Math.sin(z * 0.02));
  y += 70 * Math.pow(sstep(w * 0.55, w * 1.6, ax), 1.3) + 40 * sstep(w * 1.6, w * 4, ax);
  // the Needle's base: a rocky mound under the spire
  const nd = Math.hypot(x - NEEDLE[0], z - NEEDLE[2]); y += 60 * Math.max(0, 1 - nd / 90) ** 1.6;
  return y;
};
export const CANYON_SUN: V3 = [0.5, 0.66, -0.56];
