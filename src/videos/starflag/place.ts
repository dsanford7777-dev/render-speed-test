// Where things stand. Every set sits at the origin and only the one in shot is switched on. Cameras sit on the -z side looking
// toward +z, so world +x is screen LEFT. The ground is y = 0 everywhere.
export type V3 = [number, number, number];
export const FPS = 30;
export const SUN: V3 = [-0.4, 0.62, -0.55];
/** the big flag hung in the parlor: its middle, width and height (30 x 42 ft keeps w / h = 1.4) */
export const FLAG = { x: 0, y: 2.28, z: 1.6, w: 3.6, h: 2.57 };
/** a point on a hung flag from its texture place: u from the hoist (screen left), v from the top */
export const onFlag = (u: number, v: number, F: { x: number; y: number; z: number; w: number; h: number } = FLAG, dz = -0.07): V3 => [F.x + (0.5 - u) * F.w, F.y + (0.5 - v) * F.h, F.z + dz];
/** the cut-out square at the flag's lower edge (texture u, v of its middle; side in metres) */
export const NOTCH = { u: 0.66, v: 0.935, s: 0.33 };
/** the star that was cut out (its middle in the flag's texture) */
export const LOST = { u: 0.19, v: 0.27 };
