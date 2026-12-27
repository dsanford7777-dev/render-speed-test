// "Four AIs, no power": where things stand. One set: a street of four houses in the snow. Cameras usually sit on the
// -z side looking toward +z, so world +x is screen LEFT.
//   -4..4 road, 4..12 front yards, 12..19 the houses (fronts face the camera side)
// From screen left to screen right: Red (generator), Blue (well), the street board, Green (food shelf), Yellow (firewood,
// medicine). The houses keep their colours in every game; the AIs move round them (labels.md).
export type V3 = [number, number, number];
export const FPS = 30;
/** the house fronts (z), how deep the houses run, the yards' near edge, the road's half width */
export const FZ = 12, DEPTH = 7, PAVE_Z = 4, ROAD = 4;
export type House = "red" | "blue" | "green" | "yellow";
/** each house: its middle (x, the door is there), width and wall height */
export const HS: Record<House, { x: number; w: number; h: number }> = {
  red: { x: 19, w: 8.6, h: 3.3 }, blue: { x: 7, w: 8.6, h: 3.3 }, green: { x: -7, w: 8.6, h: 3.3 }, yellow: { x: -19, w: 8.6, h: 3.3 },
};
export const HOUSES = Object.keys(HS) as House[];
/** windows, measured from the house's middle (the food shelf hangs where Green's left one would be) */
export const WINS: Record<House, number[]> = { red: [-2.75, 2.75], blue: [-2.75, 2.75], green: [-2.75], yellow: [-2.75, 2.75] };
/** standing on the path in front of a house's door */
export const home = (h: House, z = FZ - 2.2): V3 => [HS[h].x, 0, z];
/** the food shelf on Green's front: COLS x ROWS boxes; its left edge (x), its foot (y), the slot size */
export const RACK = { x0: -5.5, y0: 0.62, cols: 6, rows: 5, dx: 0.34, dy: 0.27, z: FZ - 0.32 };
export const RACK_MID: V3 = [RACK.x0 + (RACK.cols * RACK.dx) / 2, RACK.y0 + (RACK.rows * RACK.dy) / 2, RACK.z];
export const WELL = { x: 3.6, z: 9.8, r: 0.62 };
export const GEN = { x: 21.6, z: 10.4 };
export const PILE = { x: -16.3, z: 11.2 };
/** the street board between Blue and Green: high on two posts, so it shows over people's heads */
export const SIGN = { x: 0, z: FZ - 0.4, y: 3.75, w: 3.4, h: 2.0 };
export const SUN: V3 = [-0.32, 0.66, -0.68];
