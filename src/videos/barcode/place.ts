// The barcode world: where things stand. Sets far apart along x; only the one in shot is switched on. Cameras sit on the -z
// side looking toward +z, so world +x is screen LEFT.
//   beach  Miami Beach: sand, the sea beyond, palms and pastel hotels far off
//   room   plain interiors 20 m apart along x: 0 the dean's office, 20 the school hall, 40 the lab, 60 the sale, 80 the drafting room
//   market the Troy supermarket of 1974 (0) and an old grocery checkout (20)
export type V3 = [number, number, number];
export const FPS = 30;
export type SetKey = "beach" | "room" | "market";
export const SET: Record<SetKey, V3> = { beach: [0, 0, 0], room: [6000, 0, 0], market: [12000, 0, 0] };
const at = (k: SetKey) => (x: number, y: number, z: number): V3 => [SET[k][0] + x, SET[k][1] + y, SET[k][2] + z];
export const Bc = at("beach"), Rm = at("room"), Mk = at("market");
export const groundY = (_set: SetKey, _x: number, _z: number) => 0;
export const SUN: V3 = [-0.45, 0.65, -0.5];
/** the four finger grooves: x offset from the hand's middle and width (m): wide and narrow, never a printed code */
export const GROOVES: [number, number][] = [[-0.135, 0.056], [-0.045, 0.028], [0.045, 0.066], [0.135, 0.032]];
