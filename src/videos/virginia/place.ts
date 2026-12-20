// "Yes, Virginia": where things stand. One room, dressed seven ways (only the dressing in shot is switched on).
// Cameras usually sit on the -z side looking toward +z, so world +x is screen LEFT.
//   parlor  the O'Hanlons' parlor, New York, 1897: wallpaper, a mantel, an armchair, a round table, a rug
//   news    The Sun's editorial room, 1897: two desks heaped with papers, a pigeonhole case, a hat stand
//   school  a New York schoolroom: a blackboard, the teacher's desk, small pupils' desks
//   home    the family's living room today, at Christmas: a sofa, a decorated tree, a garland
//   hall    the appraisal hall (1997): blue drapes, an appraisal table with a white cloth, light stands
//   back    backstage: dark drapes, road cases, a work light
export type V3 = [number, number, number];
export const FPS = 30;

export type SetKey = "room";
export const SET: Record<SetKey, V3> = { room: [12000, 0, 0] };
const at = (k: SetKey) => (x: number, y: number, z: number): V3 => [SET[k][0] + x, SET[k][1] + y, SET[k][2] + z];
export const Rm = at("room");

// ---- the room ----
export const ROOM = { w: 6.4, z0: -6, z1: 4.0, h: 3.8 };
export const DESK = { x: 0.0, z: 1.6, y: 0.78, w: 2.0, d: 0.9 };

export const groundY = (_set: SetKey, _x: number, _z: number) => 0;
export const SUN: V3 = [-0.4, 0.62, -0.55];
