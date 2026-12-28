// The Washington Monument world: where things stand. Sets far apart along x; only the one in shot is switched on.
// In every set the cameras sit on the -z side looking toward +z, so world +x is screen LEFT.
//   mall   the monument's grounds: the obelisk at the origin, a cattle pen in front of its foot, sheds, far trees
//   room   plain interiors 20 m apart along x: the society's office (0), Twain's study (20), Tiffany's counter (40),
//          the chemist's bench (60), the founder's workshop (80)
//   river  the Potomac at night: a timber wharf on the near bank, water, a far bank with trees
//   quarry a quarry floor with stepped ledges of white rock
export type V3 = [number, number, number];
export const FPS = 30;

export type SetKey = "mall" | "room" | "river" | "quarry";
export const SET: Record<SetKey, V3> = { mall: [0, 0, 0], room: [6000, 0, 0], river: [12000, 0, 0], quarry: [18000, 0, 0] };
const at = (k: SetKey) => (x: number, y: number, z: number): V3 => [SET[k][0] + x, SET[k][1] + y, SET[k][2] + z];
export const Ml = at("mall"), Rm = at("room"), Rv = at("river"), Qy = at("quarry");

/** the monument (metres): base and top widths of the shaft, its height, the pyramidion, where work stopped (the stump's top),
 *  and the top of the brownish band above it (made a little taller than life so it reads at phone size) */
export const MON = { base: 16.8, top: 10.5, shaft: 152.4, tip: 16.9, stop: 47.5, band: 55 };
export const monW = (y: number) => MON.base + (MON.top - MON.base) * (y / MON.shaft);

export const groundY = (_set: SetKey, _x: number, _z: number) => 0;
export const SUN: V3 = [-0.45, 0.6, -0.5];
