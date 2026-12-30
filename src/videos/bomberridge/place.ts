// The Bomber Mountain Short (and the long-form, which reuses it in 16:9): where things stand. Four sets far apart along x.
// In every set the cameras sit on the -z side looking toward +z, so world +x is screen LEFT.
//   peak   the Bighorns above Misty Moon Lake: an alpine meadow and the lake in front, the boulder slope rising to the
//          ridge crest (what became Bomber Mountain), the wreck just under the crest, Cloud Peak to screen right.
//          States: 1943 night (the plane coming at the ridge), 1944 summer (the search), winter (under snow),
//          Aug 1945 (the cowboys, the glint, the recovery), today.
//   field  Pendleton Army Air Base, Oregon, June 28, 1943: the apron, the runway, a hangar and the tower, the B-17s.
//   room   one room, several dressings: the cockpit at night, the radio room at Casper, the operations office with the
//          wall map (route / search ranges / the ring round Cloud Peak), a parlour (the telegram), the museum.
//   sky    open sky over a cloud deck: the bomber in flight (dusk and night) and the search plane.
export type V3 = [number, number, number];
export const FPS = 30;

export type SetKey = "peak" | "field" | "room" | "sky";
export const SET: Record<SetKey, V3> = { peak: [0, 0, 0], field: [3000, 0, 0], room: [5000, 0, 0], sky: [7000, 0, 0] };
const at = (k: SetKey) => (x: number, y: number, z: number): V3 => [SET[k][0] + x, SET[k][1] + y, SET[k][2] + z];
export const Pk = at("peak"), Fd = at("field"), Rm = at("room"), Sk = at("sky");

// ---- the peak ----
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const sstep = (a: number, b: number, x: number) => { const u = clamp01((x - a) / (b - a)); return u * u * (3 - 2 * u); };
/** the lake (Misty Moon): an ellipse in the meadow, water at LAKE_Y */
export const LAKE = { x: 6, z: -34, rx: 30, rz: 17 }, LAKE_Y = -0.75;
/** the ridge crest runs along x at about CREST_Z; the wreck lies just below it on the face toward the cameras */
export const CREST_Z = 230, CREST_Y = 120;
export const crestY = (x: number) => CREST_Y + 5 * Math.sin(x * 0.031 + 0.6) + 3 * Math.sin(x * 0.083 + 1.9) + 7 * Math.pow(Math.abs(Math.sin(x * 0.045 + 0.3)), 6) + 3 * Math.pow(Math.abs(Math.sin(x * 0.13 + 1.1)), 4);
/** Cloud Peak: the higher summit to screen right */
export const CLOUD = { x: -150, z: 265, h: 70, r: 90 };
const lakeD = (x: number, z: number) => Math.hypot((x - LAKE.x) / LAKE.rx, (z - LAKE.z) / LAKE.rz);
/** ground height on the peak set (set-local x, z) */
export const peakY = (x: number, z: number) => {
  // meadow: gentle rolls, the lake basin
  let y = 0.35 * Math.sin(x * 0.05 + z * 0.04) + 0.25 * Math.sin(x * 0.11 - z * 0.07);
  const ld = lakeD(x, z); if (ld < 1.35) y -= 2.2 * (1 - sstep(0.55, 1.35, ld));
  // the talus slope up to the crest, and down the far side
  const cy = crestY(x), u = sstep(44, CREST_Z, z);
  if (z <= CREST_Z) y += cy * Math.pow(u, 1.35) + (z > 50 ? 1.2 * Math.sin(x * 0.21 + z * 0.17) * u : 0);
  else y += cy - (cy - 55) * sstep(CREST_Z, CREST_Z + 70, z);
  // Cloud Peak
  const cd = Math.hypot(x - CLOUD.x, z - CLOUD.z) / CLOUD.r; y += CLOUD.h * Math.max(0, 1 - cd * cd) ** 1.4;
  // the ranges either side climb a little, closing the basin
  y += 18 * sstep(140, 320, Math.abs(x)) * sstep(-80, 80, z);
  return y;
};
/** the wreck's middle (set-local) and the tail's spot: just below the crest */
export const WRECK_Z = CREST_Z - 6, WRECK_X = 6;
export const WRECK: V3 = [WRECK_X, 0, WRECK_Z];
/** fine rock bumps added near the wreck (only ever upward, so the coarse terrain never pokes through) */
export const fineY = (x: number, z: number) => peakY(x, z) + 0.25 + 0.22 * Math.abs(Math.sin(x * 1.7 + z * 0.9)) + 0.16 * Math.abs(Math.sin(x * 3.3 - z * 2.1));
/** the cowboys' meadow (where the cattle graze) and the Forest Service camp at the meadow's edge */
export const MEADOW: V3 = [-30, 0, -10], CAMP: V3 = [44, 0, -64];
/** the plaque on a boulder at the lake shore (long-form: Florence Lake) */
export const PLAQUE: V3 = [-20, 0, -15];
export const PEAK_SUN: V3 = [0.72, 0.52, -0.46];

// ---- Pendleton field ----
/** the apron (concrete) between APRON_Z0 and APRON_Z1; the runway along x between RWY_Z0 and RWY_Z1 */
export const APRON_Z0 = -30, APRON_Z1 = 48, RWY_Z0 = 58, RWY_Z1 = 88;
/** Scharazad parked on the apron, nose toward +x (screen left); the hangar and the tower behind */
export const PARK: V3 = [0, 0, 24], HANGAR = { x: -70, z: 30, w: 56, d: 40, h: 17 }, TOWER: V3 = [62, 0, 36];
export const FIELD_SUN: V3 = [-0.55, 0.3, -0.78];
export const fieldY = (x: number, z: number) => (z < RWY_Z1 + 25 ? 0 : 8 * sstep(RWY_Z1 + 25, 360, z) * (0.7 + 0.3 * Math.sin(x * 0.012))) + (z < -60 ? 3 * sstep(-60, -200, z) : 0);

// ---- the room ----
export const ROOM = { w: 5.0, z0: -6, z1: 4.0, h: 3.2 };
/** the wall board (operations office), the radio desk, the parlour window, the museum case */
export const MAP = { x: 0, y: 1.85, w: 3.0, h: 1.9 }, RADIO: V3 = [1.6, 0, 3.0], DESK: V3 = [-1.4, 0, 2.6];

// ---- the sky ----
/** the cloud deck's top */
export const DECK_Y = -26;
export const SKY_SUN: V3 = [-0.6, 0.18, 0.78];

// ---- long-form extras ----
/** the plank bridge washed out by a flooded creek (Vaughn Miller's wedding), on the peak set's meadow, away from the lake */
export const BRIDGE: V3 = [-90, 0, -70];
/** the swollen creek under it runs along z: its surface height and half-width at z (above the meadow's highest roll) */
export const CREEK_Y = 0.66, creekHW = (z: number) => 4.2 + 0.5 * Math.sin(z * 0.21) + 0.3 * Math.sin(z * 0.53 + 1);
/** where the plaque stands in its own two shots: the lake's near shore, so the water lies behind it */
export const PLAQUE_SHORE: V3 = [-14, 0, -54];
