// "4 AIs vs a rogue AI": where things stand. One city street with the game's six places in a row, two standing signs at
// its right-hand end (the screens that say which AI leads and which one hunts; the scoreboard), and a subway platform
// 40 m underground. Cameras usually sit on the -z side looking toward +z, so world +x is screen LEFT.
//   z < -4      open grass (cameras for the wide shots)
//   -4 .. 4     the road
//   4 .. 12     the pavement: everybody stands here
//   12 .. 20    the six places, every front facing the camera side (-z)
//   beyond      the city's towers
export type V3 = [number, number, number];
export const FPS = 30;
export const FZ = 12, DEPTH = 8, PAVE_Z = 4, ROAD = 4;
export type Place = "subway" | "hospital" | "school" | "mall" | "church" | "farm";
/** each building: its middle (x), width and height */
export const BLD: Record<Place, { x: number; w: number; h: number }> = {
  subway: { x: -35, w: 7, h: 3.9 }, hospital: { x: -22, w: 11, h: 7.4 }, school: { x: -7, w: 11, h: 5.6 }, mall: { x: 10, w: 17, h: 6.6 }, church: { x: 27, w: 8, h: 5.6 }, farm: { x: 42, w: 11, h: 5.2 },
};
export const PLACES = Object.keys(BLD) as Place[];
/** the two stacked screens (rogue on top, leader below): their middle x, front z, heights, size */
export const SCR = { x: -64, z: 13, yRogue: 6.05, yLead: 3.55, w: 4.7, h: 2.3 };
/** the scoreboard */
export const BRD = { x: -84, z: 13, y: 3.7, w: 5.0, h: 4.6 };
/** the platform: its middle, floor height; the floor runs z 4..13, the track pit is in front of it (z < 4) */
export const TUN = { x: 300, y: -40, z: 9, w: 26, back: 13, h: 5 };
export const SUN: V3 = [-0.32, 0.66, -0.68];
