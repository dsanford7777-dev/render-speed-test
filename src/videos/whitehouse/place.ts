// The White House world: where things stand. Sets far apart along x; only the one in shot is switched on. Cameras sit on the -z
// side looking toward +z, so world +x is screen LEFT.
//   house  the White House front (center facade at z = 0): closed, cut open, or with a third floor being added
//   room   plain interiors 20 m apart: 0 Blue Room, 20 bathroom, 40 sagging hall, 60 joists, 80 study, 100 souvenir room
//   shell  the emptied house: only the outer walls (x ±5.5, z 0..10)
//   street Blair House across the street
export type V3 = [number, number, number];
export const FPS = 30;
export type SetKey = "house" | "room" | "shell" | "street";
export const SET: Record<SetKey, V3> = { house: [0, 0, 0], room: [6000, 0, 0], shell: [12000, 0, 0], street: [18000, 0, 0] };
const at = (k: SetKey) => (x: number, y: number, z: number): V3 => [SET[k][0] + x, SET[k][1] + y, SET[k][2] + z];
export const Hs = at("house"), Rm = at("room"), Sh = at("shell"), Sx = at("street");
export const SUN: V3 = [-0.4, 0.65, -0.55];
/** heights of the cut-open center: lower floor, the floor slab between the rooms, the top of the upper room */
export const F1 = 0.4, SLAB0 = 2.75, F2 = 3.3, TOP = 5.8;
/** where the piano's sinking leg goes into the upstairs floor */
export const HOLE_X = -1.05;
