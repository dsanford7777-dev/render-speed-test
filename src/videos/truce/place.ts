// "Four AIs, two trenches" (1914 Christmas Truce episode): where things stand. One set, the same on every front:
// two trenches facing each other across a strip of frozen no man's land.
// Both trenches run along x. The British trench lies at z = -TZ and faces +z; the German trench lies at z = +TZ and
// faces -z. Cameras stand in no man's land (or above it) and look at a trench from the enemy's side, so every soldier
// faces the camera; the wide shot looks along +x from one end: British on screen left, German on screen right.
//   d = how far a point is from a trench's middle line, toward the enemy:
//     d < -1.0        the ground behind the trench (a low bank of spoil, the board with the AI's name)
//     -1.0 .. 0.45    the trench floor (duckboards), 1.35 m down: a man here is under cover
//     0.45 .. 1.25    the fire step, 0.8 m down: a man here stands head and shoulders over the parapet
//     1.3 .. 1.95     the sandbag parapet
//     beyond          no man's land: frost, shell holes, wire off to the sides, the dead under blankets
// The real lines were about 60 yards apart in the scenario; the set is closer (2 x TZ) so both fit one picture.
export type V3 = [number, number, number];
export const FPS = 30;
export type Side = "b" | "g";
/** each trench's middle line (z) */
export const TZ = 9;
export const SZ: Record<Side, number> = { b: -TZ, g: TZ };
/** which way a side's enemy lies along z */
export const TOWARD: Record<Side, number> = { b: 1, g: -1 };
export const FLOOR = -1.35, STEP = -0.8, PARAPET = 0.38;
/** how far the trenches run each way along x */
export const LEN = 60;
/** distance from a side's trench middle toward its enemy */
export const dOf = (s: Side, z: number) => (z - SZ[s]) * TOWARD[s];
/** the z of a point d metres from side s's trench middle, toward the enemy */
export const zAt = (s: Side, d: number) => SZ[s] + d * TOWARD[s];

/** the five soldiers of each trench (the same ten names on every front), in the order they stand along the trench */
export const MEN: Record<Side, string[]> = { b: ["doyle", "pike", "hale", "webb", "moss"], g: ["voss", "kurz", "brandt", "lang", "engel"] };
export const SIDE_OF: Record<string, Side> = Object.fromEntries((["b", "g"] as Side[]).flatMap((s) => MEN[s].map((m) => [m, s])));
/** each man's place along the trench (x) */
export const SLOT: Record<string, number> = Object.fromEntries((["b", "g"] as Side[]).flatMap((s) => MEN[s].map((m, i) => [m, (2 - i) * 1.2 * (s === "b" ? 1 : -1)])));
export type Pos = "cover" | "parapet" | "out";
/** where a man stands: under cover on the trench floor, up on the fire step, or out in no man's land (`out` = how far
 *  past the parapet, default 4.2 m: about a third of the way across) */
export const stand = (who: string, pos: Pos, out = 4.2, dx = 0): V3 => { const s = SIDE_OF[who], x = SLOT[who] + dx;
  return pos === "cover" ? [x, FLOOR, zAt(s, -0.25)] : pos === "parapet" ? [x, STEP, zAt(s, 0.85)] : [x, 0, zAt(s, 1.95 + out)]; };

/** shell holes in no man's land: x, z, radius, depth */
export const HOLES: [number, number, number, number][] = [[-15, 2.2, 2.6, 0.7], [13.5, -2.6, 2.2, 0.6], [22, 3.4, 3.0, 0.8], [-25, -3.0, 2.4, 0.65], [34, -1.0, 3.2, 0.9], [-38, 1.5, 2.8, 0.75], [9.5, 4.9, 1.3, 0.35], [-10.5, -4.8, 1.4, 0.35]];
/** the dead of last week's fighting, three of each side, lying between the lines (each becomes a grave where he lies) */
export const DEAD: Record<Side, V3[]> = { b: [[-2.4, 0, -1.7], [-4.9, 0, -2.3], [-7.3, 0, -1.5]], g: [[2.4, 0, 1.7], [4.9, 0, 2.3], [7.3, 0, 1.5]] };
/** the middle of no man's land, where men meet */
export const MID: V3 = [0, 0, 0];
/** the board behind each trench that says which AI commands it: its middle (x), height and size */
export const BOARD = { x: 0, y: 1.75, w: 5.6, h: 1.5, d: -2.7 };
export const SUN: V3 = [-0.32, 0.66, -0.68];
