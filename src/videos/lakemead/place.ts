// The Lake Mead B-29 Short: where things stand. Three sets far apart along x.
//   lake   the Overton Arm of Lake Mead, Nevada: a long arm of calm water running along +z between bare desert hills.
//          In 1948 the water stands at y = 0 (WATER_1948). Today it stands far lower (WATER_NOW): the slopes between the two
//          levels are the pale "bathtub ring", and the drowned town of St. Thomas lies dry on a flat between them (ST).
//          The plane flies up the arm (+z) a few metres over the water; the rafts and the boats sit on it.
//          The cabin (the B-29's nose, from inside) hangs over the water at CAB: its windows show the lake and the sky.
//   deep   the lake bed today, about 30 m (100 ft) under the surface, and in 2001 at 85 m (280 ft): the wreck on the silt.
// Scale: metres. Cameras mostly look toward +z (world +x is screen LEFT then).
export type V3 = [number, number, number];
export const FPS = 30;

export type SetKey = "lake" | "deep";
export const SET: Record<SetKey, V3> = { lake: [0, 0, 0], deep: [9000, 0, 0] };
const at = (k: SetKey) => (x: number, y: number, z: number): V3 => [SET[k][0] + x, SET[k][1] + y, SET[k][2] + z];
export const Lk = at("lake"), Dp = at("deep");

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const sstep = (a: number, b: number, x: number) => { const u = clamp01((x - a) / (b - a)); return u * u * (3 - 2 * u); };

// ---- the lake ----
export const WATER_1948 = 0, WATER_NOW = -40;
/** the arm's middle line (x at z) */
export const midX = (z: number) => 60 * Math.sin(z * 0.0021) + 30 * Math.sin(z * 0.0053 + 1);
/** St. Thomas: a level flat on the arm's +x side, under 1948's water and dry today */
export const ST = { x: 245, z: 300, r: 70, y: -27 };
/** the shoreline's distance from the middle line wanders, so no bank runs straight */
const shoreD = (z: number) => 40 * Math.sin(z * 0.007) + 25 * Math.sin(z * 0.017 + 2);
/** the 1948 shore's headlands and coves (metres up or down) */
const shoreBump = (x: number, z: number) => 9.0 * Math.sin(z * 0.021 + x * 0.006 + 0.5) * Math.sin(z * 0.0093 - x * 0.011 + 1.1) + 5.0 * Math.sin(z * 0.053 - x * 0.017 + 1.9) + (2.5 * Math.sin(z * 0.13 + x * 0.07) + 3.0 * Math.sin(z * 0.29 + x * 0.11 + 0.4)) * sstep(-820, -660, z) /* (Lake Mead fix 11: seen from above in the drop, the small points hung into the water as drips) none below z -820, where only the high drop and fly shots look */; // (Lake Mead fix 10: from the rafts the far shore still met the water on one ruled line) bigger headlands, coves and small points
/** the glass shot's headlands (Lake Mead fix 12): [z, half-width, tip distance, crest height] */
const HEADS: [number, number, number, number][] = [[-480, 60, 170, 52], [-700, 60, 130, 46], [-300, 45, 60, 38], [-395, 40, 55, 34], [-190, 45, 45, 42]];
const headlands = (x: number, z: number, d: number, y: number) => { if (x > midX(z)) return y;
  for (const [z0, w, dt, h] of HEADS) { const g = Math.exp(-(((z - z0) / w) ** 2)) * sstep(dt - 45, dt + 15, d);
    const crest = -8 + h * sstep(dt - 20, dt + 110, d) + 5 * Math.sin(d * 0.07 + z0) * sstep(dt, dt + 60, d);
    y = y + (Math.max(y, crest) - y) * g; }
  return y; };
/** how much of the ground here is a glass-shot headland (0-1): their slopes carry no pale ring colour in the vertex colours,
 *  which bled up their steep flanks above the 1948 water as a white glow */
export const headK = (x: number, z: number) => x > midX(z) ? 0 : Math.max(0, ...HEADS.map(([z0, w]) => Math.exp(-(((z - z0) / (w * 1.5)) ** 2))));
/** ground height (set-local x, z). The same function is written in GLSL for the water's shallows (lakeGLSL below) */
export const lakeY = (x: number, z: number) => {
  const d = Math.abs(x - midX(z)) + shoreD(z);
  let y = -62 + 62 * sstep(60, 340, d);
  // the desert hills above the 1948 shore: rounded, uneven, rising to ranges further back
  y += 22 * sstep(330, 430, d) + 95 * sstep(420, 950, d) * (0.65 + 0.35 * Math.sin(z * 0.004 + x * 0.002))
    + 14 * Math.sin(z * 0.011 + x * 0.007) * Math.sin(x * 0.013 - z * 0.005) * sstep(340, 520, d);
  // the drowned banks: spurs and gullies down the slope, so today's shoreline wanders in and out (Lake Mead review 2: one
  // smooth slope cut a dead-straight shoreline on a flat tilted sheet). None in the channel or at the 1948 shore
  y += (6 * Math.sin(z * 0.043 + x * 0.011) * Math.sin(x * 0.029 + 1.3) + 3.5 * Math.sin(z * 0.071 - x * 0.023 + 0.7)) * sstep(80, 150, d) * (1 - sstep(260, 320, d));
  // the 1948 shore: headlands and coves (Lake Mead review 3: flat sand meeting flat water drew one ruled straight shoreline in
  // every water shot), so the waterline wanders in and out and the near bank rises from it in uneven humps
  y += shoreBump(x, z) * sstep(250, 320, d) * (1 - sstep(430, 520, d));
  // (Lake Mead fix 12: the glass shot's far shore was still one ruled line under a flat band) three rocky headlands of the far
  // (-x) bank running out into the water across from the glass shot, their ridges rising from the water: they stand in front of
  // the far waterline and break it, and the water mirrors their shapes
  y = headlands(x, z, d, y);
  // the St. Thomas flat: levelled, a gentle slope down toward today's water
  const sd = Math.hypot(x - ST.x, z - ST.z), k = 1 - sstep(ST.r * 0.6, ST.r * 1.4, sd);
  y = y * (1 - k) + (ST.y - 0.02 * (ST.x - x)) * k;
  return y;
};
/** the same in GLSL (for the water: depth under the surface, the shore's edge) */
export const lakeGLSL = `
float sst(float a, float b, float x){ float u = clamp((x - a) / (b - a), 0.0, 1.0); return u * u * (3.0 - 2.0 * u); }
float midX(float z){ return 60.0 * sin(z * 0.0021) + 30.0 * sin(z * 0.0053 + 1.0); }
float lakeY(float x, float z){
  float d = abs(x - midX(z)) + 40.0 * sin(z * 0.007) + 25.0 * sin(z * 0.017 + 2.0);
  float y = -62.0 + 62.0 * sst(60.0, 340.0, d);
  y += 22.0 * sst(330.0, 430.0, d) + 95.0 * sst(420.0, 950.0, d) * (0.65 + 0.35 * sin(z * 0.004 + x * 0.002)) + 14.0 * sin(z * 0.011 + x * 0.007) * sin(x * 0.013 - z * 0.005) * sst(340.0, 520.0, d);
  y += (6.0 * sin(z * 0.043 + x * 0.011) * sin(x * 0.029 + 1.3) + 3.5 * sin(z * 0.071 - x * 0.023 + 0.7)) * sst(80.0, 150.0, d) * (1.0 - sst(260.0, 320.0, d));
  y += (9.0 * sin(z * 0.021 + x * 0.006 + 0.5) * sin(z * 0.0093 - x * 0.011 + 1.1) + 5.0 * sin(z * 0.053 - x * 0.017 + 1.9) + (2.5 * sin(z * 0.13 + x * 0.07) + 3.0 * sin(z * 0.29 + x * 0.11 + 0.4)) * sst(-820.0, -660.0, z)) * sst(250.0, 320.0, d) * (1.0 - sst(430.0, 520.0, d));
  if (x < midX(z)) { ${HEADS.map(([z0, w, dt, h]) => `{ vec4 H = vec4(${z0.toFixed(1)}, ${w.toFixed(1)}, ${dt.toFixed(1)}, ${h.toFixed(1)});
    float g = exp(-pow((z - H.x) / H.y, 2.0)) * sst(H.z - 45.0, H.z + 15.0, d);
    float crest = -8.0 + H.w * sst(H.z - 20.0, H.z + 110.0, d) + 5.0 * sin(d * 0.07 + H.x) * sst(H.z, H.z + 60.0, d);
    y = y + (max(y, crest) - y) * g; }`).join("\n  ")} }
  float sd = length(vec2(x - ${ST.x.toFixed(1)}, z - ${ST.z.toFixed(1)})), k = 1.0 - sst(${(ST.r * 0.6).toFixed(1)}, ${(ST.r * 1.4).toFixed(1)}, sd);
  y = y * (1.0 - k) + (${ST.y.toFixed(1)} - 0.02 * (${ST.x.toFixed(1)} - x)) * k;
  return y;
}`;
/** the cabin (the B-29's nose seen from inside): where it hangs over the 1948 water, facing +z */
export const CAB: V3 = [midX(-900), 520, -900]; // high over the lake: the windows show sky at eye level, the lake and desert far below (Lake Mead review 4: dunes at eye level read as parked)
/** the cockpit's instrument panel: pivot (its bottom front edge, cabin-local) and rake (about x; its face tilts up toward the
 *  pilots). panelPt maps a point on the panel (panel-local, z = its face side) to cabin-local */
export const PANEL_PIVOT: V3 = [0, 0, 0.42], PANEL_RAKE = 0.55;
export const panelPt = (x: number, y: number, z: number): V3 => { const c = Math.cos(PANEL_RAKE), s = Math.sin(PANEL_RAKE);
  return [PANEL_PIVOT[0] + x, PANEL_PIVOT[1] + y * c - z * s, PANEL_PIVOT[2] + y * s + z * c]; };
/** the panel face's normal (toward the pilots), cabin-local */
export const PANEL_N: V3 = [0, Math.sin(PANEL_RAKE), -Math.cos(PANEL_RAKE)];
/** where the plane comes down onto the water and slides to a stop (z), and where it sinks */
export const HIT_Z = 400, STOP_Z = 600;
/** the crash runs up a straight line x = PX */
export const PX = 45;
export const SINK: V3 = [PX, 0, STOP_Z];
/** the two rafts off the sinking plane's tail, on its +x side (every crash camera is on +x, so the plane always flies screen
 *  left); their long axes along x and side by side across z, so a camera on +x looking back toward the tail
 *  sees both rafts whole in a tall frame and all five faces */
export const RAFT1: V3 = [PX + 12, 0, STOP_Z - 16.4], RAFT2: V3 = [PX + 11.6, 0, STOP_Z - 14.1];
/** the sonar boat in 2001 */
export const SONAR: V3 = [midX(1400) - 20, 0, 1400];
/** the end card: Capt. Madison on the 1948 shore above the crash site, the lake behind him */
export const SHORE: V3 = [392, 0, 700];
/** the ranger today: on the dry flat at St. Thomas, near the water's edge */
export const SUN_DAY: V3 = [0.45, 0.62, 0.62];

// ---- the deep ----
/** the lake bed under the wreck (set-local); the wreck rests on it with its belly at y = 0 */
export const bedY = (x: number, z: number) => 0.35 * Math.sin(x * 0.11 + z * 0.07) + 0.25 * Math.sin(x * 0.23 - z * 0.19 + 1.3) - 0.004 * (x * x + z * z) * 0.02;
/** the fuselage axis's height above the bed when the wreck lies on its belly */
export const WRECK_AXIS = 1.42;
