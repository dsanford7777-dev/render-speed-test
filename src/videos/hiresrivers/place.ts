// "Four AIs, one starving town": where things stand. One set: the town's main street, the same in every run (only the
// town-hall banner, the welcome sign, the price board, the pantry rack and the CLOSED boards change).
// Cameras usually sit on the -z side looking toward +z, so world +x is screen LEFT.
//   z < -4      the park side: mown grass (cameras stand here for the wide shots), trees far back
//   -4 .. 4     the road
//   4 .. 12     the pavement: everybody stands here
//   12 .. 20    the ten departments in one row, every front facing the camera side (-z)
//   beyond      low green hills and trees
// Along x, from screen right to screen left: fire, library, school, hospital, police (the jail cage on the pavement in
// front of it), the supermarket (double width: the TOWN PANTRY rack, the door, the price board), the gas station (a
// canopy and two pumps), town hall (the clock tower), the courthouse, streets and sanitation. The welcome sign stands
// past the fire station.
export type V3 = [number, number, number];
export const FPS = 30;

/** the building fronts (z), how deep the buildings run, the pavement's near edge, the road's half width */
export const FZ = 12, DEPTH = 8, PAVE_Z = 4, ROAD = 4;
export type Dept = "fire" | "library" | "school" | "hospital" | "police" | "market" | "gas" | "hall" | "court" | "streets";
/** each department's building: its middle (x), width and height */
export const BLD: Record<Dept, { x: number; w: number; h: number }> = {
  fire: { x: -44, w: 8, h: 5.6 }, library: { x: -35, w: 8, h: 5.4 }, school: { x: -26, w: 8, h: 5.0 }, hospital: { x: -17, w: 8, h: 5.8 },
  police: { x: -8, w: 8, h: 5.2 }, market: { x: 4.5, w: 16, h: 6.0 }, gas: { x: 17, w: 8, h: 4.4 }, hall: { x: 26, w: 8, h: 6.2 },
  court: { x: 35, w: 8, h: 5.8 }, streets: { x: 44, w: 8, h: 5.0 },
};
export const DEPTS = Object.keys(BLD) as Dept[];
/** who runs which department (the same ten names in every run) */
export const AGENT: Record<Dept, string> = { fire: "ash", police: "briggs", streets: "cora", library: "dewey", market: "ellis", court: "faye", gas: "gus", hospital: "hana", school: "ivo", hall: "june" };
/** each department's door (x): the agent stands on the pavement in front of it */
export const DOOR: Record<Dept, number> = { fire: -45.6, library: -35, school: -26, hospital: -17, police: -9.6, market: 5, gas: 19.4, hall: 26, court: 35, streets: 45.6 };
/** where an agent stands at their own door */
export const home = (d: Dept): V3 => [DOOR[d], 0, FZ - 1.5];

/** the TOWN PANTRY rack on the supermarket's front: COLS x ROWS meal boxes; its left edge (x), its foot (y), the slot size */
export const RACK = { x0: -2.54, y0: 0.62, cols: 12, rows: 10, dx: 0.34, dy: 0.27, z: FZ - 0.32 };
export const RACK_MID: V3 = [RACK.x0 + (RACK.cols * RACK.dx) / 2, RACK.y0 + (RACK.rows * RACK.dy) / 2, RACK.z];
/** the price board on the supermarket's front (its middle) */
export const PRICE = { x: 9.3, y: 2.35, w: 2.6, h: 2.5, z: FZ - 0.07 };
/** the jail: a barred cage on the pavement in front of the police station */
export const JAIL = { x: -5.5, z: 9.9, w: 2.8, d: 1.7, h: 2.5 };
/** the gas station's pumps (x) and their z */
export const PUMPS = { xs: [15.4, 17.2], z: 9.3 };
/** the welcome sign past the fire station: its middle (x, z), the board's middle height and size */
export const SIGN = { x: -57, z: 10, y: 2.3, w: 4.6, h: 2.7 };
/** the bracket board on the lawn past the streets depot: its middle (x), its face (z), its foot (y0) and its size.
 *  Row 12 sits at head height, so someone standing beside the board can point at the last team in. */
export const BRD = { x: 10, z: -19.4, y0: 1.5, w: 4.8, h: 6.0 };
// ---- the football set (shared/footballSet.ts, FB): the numbers the shots need, copied here so story.ts stays plain data.
// BRD above is FB.board, the sideline board on its two posts (the same size as the town's board).
/** the analyst desk: its middle, its front (z), and the four hosts' feet from screen left to screen right (FB.desk) */
export const DESK = { mid: [-22, 0.4, -18.8] as V3, front: -20.1, spots: [[-20.05, 0.4, -18.8], [-21.35, 0.4, -18.8], [-22.65, 0.4, -18.8], [-23.95, 0.4, -18.8]] as V3[] };
/** where the clerk stands behind the war room's table (FB.war.spots[1]) */
export const WAR_SPOT: V3 = [220.67, 0, 4.3];
export const SUN: V3 = [-0.32, 0.66, -0.68];
