// John J. Clark: where things stand. Two sets far apart along x.
// In every set the cameras usually sit on the -z side looking toward +z, so world +x is screen LEFT.
//   desert  what is now Valley of Fire, Nevada (one outdoor set, 1915 and today): a sandy valley floor, the road running
//           along x through it (a rough dirt track in 1915, the paved park road today), rounded red sandstone domes on both
//           sides of the valley, set well back from every camera spot; the spot where Clark stopped (WAG) beside the road,
//           where today the memorial (MEM) and the park's marker (MARK) stand; the park's entrance sign (PSIGN) far up the road.
//   room    one room, two dressings: an army office (recruiting in 1862, the discharge in 1863) and a hospital ward.
export type V3 = [number, number, number];
export const FPS = 30;

export type SetKey = "desert" | "room";
export const SET: Record<SetKey, V3> = { desert: [0, 0, 0], room: [5000, 0, 0] };
const at = (k: SetKey) => (x: number, y: number, z: number): V3 => [SET[k][0] + x, SET[k][1] + y, SET[k][2] + z];
export const Ds = at("desert"), Rm = at("room");

const sstep = (a: number, b: number, x: number) => { const u = Math.max(0, Math.min(1, (x - a) / (b - a))); return u * u * (3 - 2 * u); };

// ---- the desert ----
/** the road through the valley, running along x (z = ROAD.z), half-width hw */
export const ROAD = { z: 0, hw: 2.4, x0: -900, x1: 900 };
/** the road's centre line wanders gently (the road shader draws it there): z at x. Wheels run in its ruts, 0.8 m either side */
export const roadZ = (x: number) => ROAD.z + 0.6 * Math.sin(x * 0.013);
/** where Clark stopped: the buckboard's middle (on the +z side of the road, well off it, so the cameras on the wagon stand on
 *  open sand, not across the road: Clark review 2 read the road's ruts across a foreground as ruled lines) */
export const WAG = { x: 0, z: 18 };
/** the memorial today (a brick column with a cross) and the park's marker (a routed board on two posts) at the same spot */
export const MEM = { x: 0.8, z: 6.6 };
export const MARK = { x: -3.0, z: 5.5, w: 1.5, h: 0.95, y: 1.05 };
/** the park's entrance sign, far along the road */
export const PSIGN = { x: -200, z: 9.5, w: 3.6, h: 1.0, y: 1.3 };
/** the red sandstone domes: centre (x, z), radius, height. All well back from the road and every camera's spot */
export const DOMES: [number, number, number, number][] = [
  // behind the spot (+z), the backdrop of most shots
  [-40, 75, 34, 26], [10, 92, 40, 34], [62, 80, 30, 22], [110, 95, 42, 38], [-95, 100, 44, 40], [-150, 80, 30, 20], [160, 70, 26, 18],
  [-15, 150, 60, 52], [80, 160, 55, 46], [-120, 170, 60, 50], [200, 140, 50, 40], [-220, 120, 48, 38], [260, 90, 34, 24],
  // across the road (-z), seen in the reverse shots
  [-30, -80, 36, 28], [40, -95, 44, 36], [-100, -90, 40, 30], [110, -75, 30, 20], [0, -150, 60, 50], [-170, -140, 55, 44], [170, -140, 55, 42],
  // up the road toward the park sign (-x), the entrance's backdrop
  [-280, 60, 40, 30], [-330, 50, 36, 26], [-300, -70, 44, 32], [-240, -60, 30, 22],
  // down the road (+x)
  [320, 60, 44, 34], [360, -60, 44, 30],
  // close beside the road down it (+x): the "road ran through the red rocks" shot drives between these
  [300, 25, 13, 11], [272, -23, 11, 8], [334, -28, 15, 12], [248, 29, 12, 9],
];
const DOMES_FAR = (() => { const out: [number, number, number, number][] = []; let s = 7; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  for (let i = 0; i < 70; i++) { const a = r() * Math.PI * 2, d = 260 + r() * 700, x = Math.cos(a) * d, z = Math.sin(a) * d; const rr = 40 + r() * 70, hh = 25 + r() * 60; if ((Math.abs(z) < 120 && Math.abs(x) < 450) || Math.abs(z - ROAD.z) < rr * 1.3 + 20) continue; out.push([x, z, rr, hh]); }
  return out; })();
/** one dome's height at (x, z): a rounded top, flaring sides, and its outline wandering in gentle lobes (no spikes) */
const dome = (x: number, z: number, cx: number, cz: number, r: number, h: number) => {
  const dx = x - cx, dz = z - cz, a = Math.atan2(dz, dx), lob = 1 + 0.16 * Math.sin(3 * a + cx * 0.07) + 0.1 * Math.sin(5 * a + cz * 0.05);
  const d = Math.hypot(dx, dz) / (r * lob); if (d >= 1) return 0;
  const k = 1 - d * d; return h * Math.pow(k, 0.85) * (1 + 0.07 * Math.sin(x * 0.11 + z * 0.07) * Math.sin(z * 0.09 - x * 0.05));
};
/** the bare valley floor's height: flat round the road and the spot, long low swells further out */
export const floorY = (x: number, z: number) => {
  const swell = 0.5 * Math.sin(x * 0.013 + 0.7) * Math.sin(z * 0.017 + 1.3) + 0.3 * Math.sin(x * 0.029 - z * 0.021);
  const flat = 1 - sstep(25, 60, Math.abs(z - ROAD.z));
  return swell * (1 - flat) + 0.04 * Math.sin(x * 0.31 + z * 0.23) * Math.sin(z * 0.41 - x * 0.17);
};
/** the rock above the floor at (x, z): the domes melted together (a soft max) */
export const rockH = (x: number, z: number) => {
  let m = 0, s = 0; for (const [cx, cz, r, h] of DOMES) { const v = dome(x, z, cx, cz, r, h); if (v > 0) { s += v * v; m = Math.max(m, v); } }
  for (const [cx, cz, r, h] of DOMES_FAR) { const v = dome(x, z, cx, cz, r, h); if (v > 0) { s += v * v; m = Math.max(m, v); } }
  return m > 0 ? Math.min(m * 1.15, Math.sqrt(s)) : 0;
};
export const groundY = (x: number, z: number) => floorY(x, z) + rockH(x, z);

// ---- the room ----
export const ROOM = { w: 4.6, z0: -6, z1: 4.0, h: 3.4 };
/** the office desk: the middle of its top (room-local) */
export const DESK = { x: -1.6, z: 2.4, y: 0.78, w: 1.6, d: 0.8 };
/** the ward's two cots (room-local middle, along x) */
/** the ward's one cot (its middle), running from the back wall toward the camera, the pillow at the wall */
export const COTS: [number, number][] = [[0.2, 3.5]];
export const COT = { l: 1.9, w: 0.8, y: 0.5 };
export const SUN: V3 = [-0.35, 0.82, -0.45];
/** late afternoon: the sun low in the west (+x, behind the camera's left shoulder) */
export const SUN_LATE: V3 = [0.62, 0.34, -0.7];
/** the farmhouse cradle (room-local middle on the floor) */
export const CRADLE = { x: 0.55, z: 2.3 };  // (Clark fix 5) in front of the snowy window
/** wall items (room-local middle x, y, width, height), measured by the framing check (whole in frame or fully out) */
export const CHART = { x: 0.75, y: 2.0, w: 0.5, h: 0.64 };  // (Clark fix 5) over the cot's middle, so the whole bed and chart fit one picture
/** the farmhouse sampler, hung well above the wainscot rail (0.9 m) so its whole border shows (Clark review 2) */
export const SAMPLER = { x: 2.2, y: 1.5 };
/** the flag in each office (middle x, top y; 1.5 x 0.8 m with a gilt pole 0.12 m wider each side) */
export const FLAGS: Record<string, { x: number; top: number }> = { office: { x: 2.6, top: 3.05 } }  // (Clark fix 5) moved left, out of the closer enlistment pictures  // the discharge office has no flag (Clark review 2: it was cut by the frame edge);
/** the windows (middle x; 1.4 x 1.8 m at y 1.95) per dressing */
export const WINDOWS: Record<string, number> = { ward: 2.9, farm: 0.6 };
/** each window's size and height: [width, height, middle y] (Clark fix 5: the log cabin has a small window full of snow) */
export const WINSZ: Record<string, [number, number, number]> = { ward: [1.4, 1.8, 1.95], farm: [0.8, 0.95, 1.6] };
