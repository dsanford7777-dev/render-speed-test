// Crater of Diamonds: where things stand. Two sets far apart along x.
// In every set the cameras usually sit on the -z side looking toward +z, so world +x is screen LEFT.
//   farm    Pike County, Arkansas, one outdoor set used from 1906 to today: Huddleston's bare field (the diamond field) with
//           his farmhouse behind it and a rail fence, a dirt road in front (z = ROAD.z); far along -x the promoters' town of
//           Kimberley (a three-storey hotel, a bank, a store, the town sign); along +x the two rival washing plants (PLANT1
//           near, PLANT2 across the field). Today's dressing (the park sign and the fee booth) is switched on in "today" light.
//   room    one room, two dressings: an office (a desk, a window, a bookcase) and a wall board.
export type V3 = [number, number, number];
export const FPS = 30;

export type SetKey = "farm" | "room";
export const SET: Record<SetKey, V3> = { farm: [0, 0, 0], room: [5000, 0, 0] };
const at = (k: SetKey) => (x: number, y: number, z: number): V3 => [SET[k][0] + x, SET[k][1] + y, SET[k][2] + z];
export const Fm = at("farm"), Rm = at("room");

// ---- the farm ----
/** the diamond field (bare, worked soil): a box in set-local x/z */
export const FIELD = { x0: -34, x1: 34, z0: -6, z1: 40 };
/** Huddleston's farmhouse: the middle of its front wall (x, z), half-width, depth, wall height */
export const HOUSE = { x: 16, z: 52, hw: 5, d: 7, h: 3.2 };
/** the dirt road in front of the field, running along x */
export const ROAD = { z: -13, hw: 2.6, x0: -330, x1: 420 };
/** the town of Kimberley: the street's middle (x), the hotel's front wall (z) */
export const TOWN = { x: -250, z: 6 };
/** the hotel: three storeys, its front wall facing -z */
export const HOTEL = { x: TOWN.x, z: TOWN.z, hw: 7, d: 9, h: 10.2 };
/** the general store: across the road in front of the hotel, its front wall's middle (Crater review 3: side by side along the
 *  street, store and hotel could not both be whole in a 9:16 frame without the town going small) */
export const STORE = { x: TOWN.x + 7.6, z: -15, hw: 4.2 };
/** two more of the town's buildings (Crater review 4: two buildings did not read as a town): a small brick bank in front of the
 *  hotel's right side and a plank house behind the store, each its front wall's middle, half-width, depth, wall height */
export const BANK = { x: TOWN.x - 5.2, z: -8.0, hw: 2.8, d: 6, h: 4.2 };
export const HOUSE2 = { x: TOWN.x + 13.0, z: -1.0, hw: 2.6, d: 6, h: 3.4 };
/** the town sign on two posts, beside the road at the town's edge */
/** (Crater review 2: moved out from in front of the general store, which it hid, to the town's east edge) */
/** (Crater review 3: moved out onto the town's dirt square, in front of the street, so the town's wide shot holds the
 *  sign big and readable below the whole street of buildings) */
export const TSIGN = { x: TOWN.x + 4.0, z: -32.0, w: 5.0, h: 1.3, y: 2.2, yaw: 0 };
/** the two rival washing plants: the front wall's middle (x, z), half-width, depth, wall height; yaw (radians) */
export const PLANT1 = { x: 190, z: 20, hw: 8, d: 10, h: 7.5, yaw: 0 };
/** (Crater review 2: plant 2 moved straight behind plant 1 across the yard, so one high shot holds both, one above the other) */
export const PLANT2 = { x: PLANT1.x + 6, z: PLANT1.z + 45, hw: 7, d: 9, h: 7.6, yaw: 0 };
/** the boiler house beside plant 1 (its engine and flywheel inside, seen through its open side), screen right of the plant */
export const ENGINE = { x: PLANT1.x - PLANT1.hw - 6.5, z: PLANT1.z - 4.5 };
/** today's park: the sign at the field's edge, the fee booth by the road */
export const PSIGN = { x: 6, z: -8.5, w: 4.6, h: 1.5, y: 2.2 };
export const BOOTH = { x: -9, z: -8 };
/** 1906: a road sign on a post at the field's front edge, pointing the way to Murfreesboro (Crater review 3: "near Murfreesboro"
 *  is shown by the sign, which stands in for that caption) */
export const MSIGN = { x: -5.3, z: -9.4, w: 2.3, h: 0.5, y: 1.75 };
export const SUN: V3 = [-0.42, 0.66, -0.62];

/** ground height (set-local): flat where the story plays, long low swells further out, a rise behind the farm */
export const farmY = (x: number, z: number) => {
  const swell = 0.6 * Math.sin(x * 0.011 + 0.7) * Math.sin(z * 0.013 + 1.3) + 0.35 * Math.sin(x * 0.023 - z * 0.017);
  // flat pads: the field and farm, the town, each plant (fading in over 30 m)
  const pads: [number, number, number][] = [[0, 20, 70], [TOWN.x, 10, 45], [PLANT1.x, PLANT1.z, 45], [PLANT2.x, PLANT2.z + 4, 30]];
  let k = 1; for (const [px, pz, r] of pads) k = Math.min(k, Math.max(0, (Math.hypot(x - px, z - pz) - r) / 30));
  const rise = z > 90 ? Math.min(1, (z - 90) / 160) * 14 : 0;
  return (swell + rise) * k;
};
/** the field's own very low relief (dug and turned soil), on top of farmY inside FIELD */
export const fieldBump = (x: number, z: number) => 0.035 * Math.sin(x * 2.3 + z * 1.1) * Math.sin(z * 1.9 - x * 0.7) + 0.02 * Math.sin(x * 5.1 + z * 4.3);
export const inField = (x: number, z: number) => x > FIELD.x0 && x < FIELD.x1 && z > FIELD.z0 && z < FIELD.z1;
export const groundY = (x: number, z: number) => farmY(x, z) + (inField(x, z) ? fieldBump(x, z) : 0);

// ---- the room ----
export const ROOM = { w: 4.6, z0: -6, z1: 4.0, h: 3.4 };
/** the office desk: the middle of its top (room-local) */
export const DESK = { x: 0, z: 1.4, y: 0.78, w: 1.8, d: 0.8 };
/** the wall board */
export const BOARD = { x: 0, y: 1.85, w: 2.1, h: 1.42 };

// ---- fire anchors (world points), shared by the set builder and the story ----
const rr = (k: number) => { const s = Math.sin(k * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
/** plant k's flame anchors: its windows (just outside the front wall) and the roof's ridge */
export const plantFire = (k: number): V3[] => {
  const P = k === 0 ? PLANT1 : PLANT2, { hw, d, h, yaw } = P, loc: V3[] = [];
  for (const wx of [-5.4, -2.2, 2.2, 5.4].filter((v) => Math.abs(v) < hw - 0.8)) for (const wy of [2.0, 5.2]) loc.push([wx, wy - 0.4, -0.3]);
  for (let q = 0; q < 7; q++) loc.push([-hw + 1 + (q * (2 * hw - 2)) / 6, h + 1.2 + 1.2 * Math.sin((q / 6) * Math.PI), d / 2 - 1.5 + rr(q) * 3]);
  const c = Math.cos(yaw), s = Math.sin(yaw), y0 = farmY(P.x, P.z);
  return loc.map(([x, y, z]) => [SET.farm[0] + P.x + x * c + z * s, SET.farm[1] + y0 + y, SET.farm[2] + P.z - x * s + z * c]);
};
/** the boiler house's flame anchors (world points) */
export const engineFire = (): V3[] => {
  const ex = ENGINE.x, ez = ENGINE.z, fx = ex - 1.6, fz = ez - 0.3, fy = 1.35;
  return ([[fx + 0.2, fy + 0.4, fz + 0.9], [ex + 1.3, 2.5, ez + 1.2], [ex - 2.6, 1.6, ez + 1.6], [ex + 2.6, 2.0, ez + 1.8]] as V3[]).map(([x, y, z]) => [SET.farm[0] + x, SET.farm[1] + y, SET.farm[2] + z]);
};
/** the hook's diamond: lying on the field's soil, the farmhouse straight behind it from the camera */
export const HOOKGEM = { x: 10, z: 24 };

/** every building and sign on the farm set as a box (set-local x0, x1, y0, y1 above its ground, z0, z1) and the dressing it
 *  belongs to ("old" = 1906-1924, "park" = today, "all" = always). The framing check fails any box that is part in, part out
 *  of the frame at a side edge (Crater review 3: farmhouses, chimneys, plants and signs cut by the left or right edge; a
 *  building is whole or fully out of frame) */
export type Building = { name: string; x0: number; x1: number; y0: number; y1: number; z0: number; z1: number; era: "old" | "park" | "all"; /** shown only with this goods group */ goods?: string; plant?: number; engine?: boolean; house?: boolean };
export const BUILDINGS: Building[] = [
  { name: "the farmhouse", x0: HOUSE.x - HOUSE.hw - 0.1, x1: HOUSE.x + HOUSE.hw + 0.1, y0: 0, y1: HOUSE.h + 3.4, z0: HOUSE.z - 2.2, z1: HOUSE.z + HOUSE.d + 0.1, era: "all", house: true },
  { name: "the hotel", x0: HOTEL.x - HOTEL.hw - 0.1, x1: HOTEL.x + HOTEL.hw + 0.1, y0: 0, y1: HOTEL.h + 2.4, z0: HOTEL.z - 2.5, z1: HOTEL.z + HOTEL.d + 0.1, era: "old" },
  { name: "the bank", x0: BANK.x - BANK.hw - 0.1, x1: BANK.x + BANK.hw + 0.1, y0: 0, y1: BANK.h + 1.4, z0: BANK.z - 0.2, z1: BANK.z + BANK.d + 0.1, era: "old", goods: "town2" },
  { name: "the town house", x0: HOUSE2.x - HOUSE2.hw - 0.4, x1: HOUSE2.x + HOUSE2.hw + 0.4, y0: 0, y1: HOUSE2.h + 1.9, z0: HOUSE2.z - 0.2, z1: HOUSE2.z + HOUSE2.d + 0.4, era: "old", goods: "town2" },
  { name: "the general store", x0: STORE.x - STORE.hw - 0.1, x1: STORE.x + STORE.hw + 0.1, y0: 0, y1: 5.8, z0: STORE.z - 0.15, z1: STORE.z + 8.1, era: "old" },
  { name: "the town sign", x0: TSIGN.x - 2.65 * Math.abs(Math.cos(TSIGN.yaw)) - 0.12, x1: TSIGN.x + 2.65 * Math.abs(Math.cos(TSIGN.yaw)) + 0.12, y0: 0, y1: TSIGN.y + TSIGN.h / 2 + 0.15, z0: TSIGN.z - 2.65 * Math.abs(Math.sin(TSIGN.yaw)) - 0.12, z1: TSIGN.z + 2.65 * Math.abs(Math.sin(TSIGN.yaw)) + 0.12, era: "old" },
  { name: "plant 1", x0: PLANT1.x - PLANT1.hw - 0.15, x1: PLANT1.x + PLANT1.hw + 2.95, y0: 0, y1: 14.9, z0: PLANT1.z - 0.2, z1: PLANT1.z + PLANT1.d + 0.2, era: "old", plant: 0 },
  { name: "plant 2", x0: PLANT2.x - PLANT2.hw - 0.15, x1: PLANT2.x + PLANT2.hw + 2.95, y0: 0, y1: 14.9, z0: PLANT2.z - 0.2, z1: PLANT2.z + PLANT2.d + 0.2, era: "old", plant: 1 },
  { name: "the boiler house", x0: ENGINE.x - 3.35, x1: ENGINE.x + 3.35, y0: 0, y1: 4.4, z0: ENGINE.z - 2.35, z1: ENGINE.z + 2.8, era: "old", engine: true },
  { name: "the park sign", x0: PSIGN.x - PSIGN.w / 2 - 0.1, x1: PSIGN.x + PSIGN.w / 2 + 0.1, y0: 0, y1: PSIGN.y + PSIGN.h / 2 + 0.2, z0: PSIGN.z - 0.14, z1: PSIGN.z + 0.14, era: "park" },
  { name: "the fee booth", x0: BOOTH.x - 1.4, x1: BOOTH.x + 1.4, y0: 0, y1: 3.4, z0: BOOTH.z - 0.5, z1: BOOTH.z + 2.6, era: "park" },
];
