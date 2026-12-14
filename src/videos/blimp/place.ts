// The ghost blimp L-8 Short: where things stand. Five sets far apart along x (only the one in shot is switched on).
//   coast   the Pacific off San Francisco and the beach it drifted onto: open sea toward +z, the beach along x at z ~ 0 rising
//           to soft sand bluffs (z ~ -55) and dry golden hills behind. The water stands at y = 0.
//   island  Treasure Island at dawn: a flat field on the bay (y = 1.6), the mooring mast and a hangar; bay water all round.
//   street  Bellevue Avenue, Daly City: a street running along x, rising gently, stucco houses on both sides, hills behind.
//   room    a Navy room (radio room / board's office): walls, a window, a desk.
//   museum  the National Naval Aviation Museum's hall today: the control car on a low stand.
// Scale: metres. The blimp's own frame (bmodel.ts): +x is its nose.
export type V3 = [number, number, number];
export const FPS = 30;

export type SetKey = "coast" | "island" | "street" | "room" | "museum";
export const SET: Record<SetKey, V3> = { coast: [0, 0, 0], island: [6000, 0, 0], street: [12000, 0, 0], room: [18000, 0, 0], museum: [24000, 0, 0] };
const at = (k: SetKey) => (x: number, y: number, z: number): V3 => [SET[k][0] + x, SET[k][1] + y, SET[k][2] + z];
export const Co = at("coast"), Is = at("island"), St = at("street"), Rm = at("room"), Mu = at("museum");

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const sstep = (a: number, b: number, x: number) => { const u = clamp01((x - a) / (b - a)); return u * u * (3 - 2 * u); };

// ---------------- the coast ----------------
/** the shoreline's z (it wanders a little, so the waterline never runs ruler straight) */
export const shoreZ = (x: number) => 4 * Math.sin(x * 0.021) + 2.2 * Math.sin(x * 0.057 + 1.3);
/** the foot of the sand bluffs (z) */
export const bluffZ = (x: number) => -58 + 6 * Math.sin(x * 0.013 + 0.4) + 3 * Math.sin(x * 0.041 + 2.0);
/** ground height on the coast (set-local x, z): sea bed, beach, the bluffs, the hills behind */
export const coastY = (x: number, z: number) => {
  const d = shoreZ(x) - z; // metres inland from the waterline (negative: out at sea)
  let y = d < 0 ? Math.max(-18, d * 0.06) : d * 0.045; // the sea bed shelving away; the beach rising gently
  const b = bluffZ(x) - z; // metres in from the bluff's foot
  y += 26 * sstep(0, 16, b) + 6 * sstep(14, 40, b); // a steep sand bluff, rounding over at the top
  y += 1.4 * Math.sin(x * 0.11 + z * 0.07) * Math.sin(x * 0.05 - z * 0.13) * sstep(-4, 10, b); // its face is not one flat plane
  y += (8 * Math.sin(x * 0.006 + z * 0.004) * Math.sin(z * 0.009 - x * 0.003) + 30 * sstep(60, 400, b)) * sstep(30, 80, b); // the hills behind
  return y;
};
export const coastGLSL = `
float sstp(float a, float b, float x){ float u = clamp((x - a) / (b - a), 0.0, 1.0); return u * u * (3.0 - 2.0 * u); }
float shoreZ(float x){ return 4.0 * sin(x * 0.021) + 2.2 * sin(x * 0.057 + 1.3); }
float groundY(float x, float z){ float d = shoreZ(x) - z; return d < 0.0 ? max(-18.0, d * 0.06) : d * 0.045; }`;
/** where the blimp is first seen off the coast, and the oil slick under it */
export const SLICK: V3 = Co(-120, 0, 620);
/** the beach where it bumped down; the two fishermen there */
export const BEACH: V3 = Co(0, 0, -16);

// ---------------- Treasure Island ----------------
export const ISLAND_Y = 1.6;
/** the island's ground (set-local): a flat field ending in a low seawall, bay water beyond */
export const islandY = (x: number, z: number) => { const r = Math.hypot(x * 0.8, z); return r < 260 ? ISLAND_Y : r < 268 ? ISLAND_Y - (r - 260) * 0.5 : -6; };
export const islandGLSL = `
float groundY(float x, float z){ float r = length(vec2(x * 0.8, z)); return r < 260.0 ? ${ISLAND_Y.toFixed(2)} : r < 268.0 ? ${ISLAND_Y.toFixed(2)} - (r - 260.0) * 0.5 : -6.0; }`;
/** the mooring mast (set-local, its foot) and its height; the blimp's nose is made fast to its top */
export const MAST: V3 = [0, ISLAND_Y, 0];
export const MAST_H = 8.95; // the cup at the nose with the car on its wheel (floor 0.62 + ENV_Y 8.3)

// ---------------- Bellevue Avenue, Daly City ----------------
/** the street runs along x, rising toward +x; houses face it from both sides (fronts at z = +-HOUSE_Z) */
export const HOUSE_Z = 13.5;
export const streetY = (x: number, z: number) => 0.045 * x + (Math.abs(z) > HOUSE_Z - 1 ? 0 : 0) + 0.0 * z;
/** where the blimp came to rest: its control car on the street at x = REST_X */
export const REST_X = 0;

// ---------------- the room and the museum ----------------
export const ROOM = { w: 6.4, d: 5.2, h: 3.0 };
export const HALL = { w: 40, d: 50, h: 14 };
/** the control car on its stand in the hall (its floor's middle) */
export const CAR_MU: V3 = [0, 0.5, 0];
/** how far the museum car stands up off its plinth on its two cradles, so its boat-shaped belly shows (Contact review 3, round 4) */
export const MU_LIFT = 0.35;
/** (round 4 group 12) the visitors' bench near museum A's lens: x, z on the hall floor and its yaw */
/** (round 4 group 12) the hanging model of the L-8 in the hall: x, y, z, yaw, scale. Lower and smaller than before so it sits
 *  whole between the frame top and the car in museum A, and whole under the PENSACOLA pill in museum B (Contact review 3, #25) */
export const MU_MODEL: [number, number, number, number, number] = [-3, 5.8, -4, 0.6, 0.12];
export const MU_BENCH: [number, number, number] = [9.5, 4.5, 1.84];
/** (round 5 group 3) a second bench near museum B's lens (bottom right of that frame): x, z, yaw */
export const MU_BENCH2: [number, number, number] = [13.2, 18.1, 0.69];

export const SUN_DAY: V3 = [0.5, 0.7, 0.45];

// ---------------- the blimp's pose (pure maths, shared by the model and the story) ----------------
/** Goodyear L-class: envelope 45 m long, 11.5 m across. Its frame: +x the nose, +y up; origin at the control car's floor,
 *  under the middle of the car. The envelope's axis runs ENV_Y above the car floor, its middle ENV_X behind the car. */
export const ENV_L = 45, ENV_R = 5.75, ENV_X = -3.0, ENV_Y = 8.3;
export const CAR_L = 7.0, CAR_W = 1.9, CAR_H = 2.0;
/** the door on the car's right (+z) side, aft of the middle: x from DOOR_X0 to DOOR_X1 */
export const DOOR_X0 = -1.55, DOOR_X1 = -0.7, DOOR_H = 1.75;
export type BlimpPose = { p: V3; yaw: number; pitch?: number; roll?: number;
  /** 0 taut .. 1 deflated (sagging, then lying folded over the street) */ sag?: number;
  /** the door: 0 shut .. 1 latched open */ door?: number;
  /** props turning (0 stopped) */ prop?: number;
  /** the two depth charges on their racks (left, right) */ charges?: [boolean, boolean];
  /** the control car alone (the museum): no envelope, fins, engines */ carOnly?: boolean;
  /** (round 4 group 12) with carOnly: the car keeps its two engines on their outriggers, props stopped (no depth charges), so
   *  on its museum stand it reads as an airship's gondola, not a bus or RV body (Contact review 3, R1-31) */ withEngines?: boolean;
  /** the car's inside lit for a shot from inside it */ inside?: boolean;
  /** the instrument panel and its console left out (a camera standing where they are, looking aft at the pilot) */ noDash?: boolean;
  /** the pilot's seat left out (a camera standing just above it, looking aft at Adams at the radio) */ noPilotSeat?: boolean;
  /** the radio's headset and hand microphone hung up on their hooks (nobody using them) */ hung?: boolean;
  /** the envelope without its lettering (crumpled letters seen edge-on read as black holes or an eye: Contact review 3) */ plain?: boolean;
  /** the envelope and fins cast no shadow (Contact review 3: its shadow lay as a flat grey slab over the sand under it) */ softShadow?: boolean;
  /** close on the board by the door where the two life jackets hung (its hooks empty) */ jackets?: boolean;
  /** the life-jacket board and its hooks left out (Contact review 3: in the raft shot it was cut by the edge and gave the
   *  missing-jackets reveal away two lines early) */ noBoard?: boolean;
  /** the three parachute packs and their rack left out (round 5: seen through the open door in the firemen's shot, a pack sat
   *  right over a fireman's helmet, and it gave the next line's reveal away) */ noChutes?: boolean;
  /** Adams's seat left out (round 5: in the radio close its back, cut by the frame edge, read as a brown slab) */ noRadioSeat?: boolean;
  /** the life raft left out (Contact review 3, round 4: in the jacket-board close its corner showed cut by the right edge) */ noRaft?: boolean;
  /** the helm and its post left out (Contact review 3, round 4: a camera standing just aft of the windscreen, looking down the
   *  car, had it cut across the bottom edge) */ noHelm?: boolean;
  /** the seat cushions take no window-sun patch: one even brown (round 6: a sunlit patch on the near cushion in missing A read as an orange stain) */ seatShade?: boolean };
/** a point in the blimp's own frame to the world */
export const bw = (q: BlimpPose, l: V3): V3 => {
  const [x0, y0, z0] = l, pi = q.pitch ?? 0, ro = q.roll ?? 0, ya = q.yaw;
  // roll about x, then pitch about z, then yaw about y (three.js Euler order "YZX" applied as R = Ry * Rz * Rx)
  const y1 = y0 * Math.cos(ro) - z0 * Math.sin(ro), z1 = y0 * Math.sin(ro) + z0 * Math.cos(ro);
  const x2 = x0 * Math.cos(pi) - y1 * Math.sin(pi), y2 = x0 * Math.sin(pi) + y1 * Math.cos(pi);
  const x3 = x2 * Math.cos(ya) + z1 * Math.sin(ya), z3 = -x2 * Math.sin(ya) + z1 * Math.cos(ya);
  return [q.p[0] + x3, q.p[1] + y2, q.p[2] + z3];
};
/** the envelope's middle (a subject point on its near flank is better: use bw with a side offset) */
export const envMid = (q: BlimpPose): V3 => bw(q, [ENV_X, ENV_Y, 0]);
/** the envelope's radius along its length (x in the blimp frame) */
export const envR = (x: number) => { const u = (x - ENV_X + ENV_L / 2) / ENV_L; // 0 tail .. 1 nose
  if (u <= 0 || u >= 1) return 0;
  return u > 0.62 ? ENV_R * Math.sqrt(Math.max(0, 1 - ((u - 0.62) / 0.38) ** 2)) : ENV_R * Math.pow(Math.max(0, 1 - ((0.62 - u) / 0.62) ** 2), 0.75) * 0.97 + 0.03 * ENV_R * (u / 0.62); };
