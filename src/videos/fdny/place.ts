// Charles Tyson Yerkes: where things stand. Three sets far apart along x; only the one in shot is switched on.
// In every set the cameras usually sit on the -z side looking toward +z, so world +x is screen LEFT.
//   street  one flat outdoor ground (y = 0) with five blocks along x, each far from the others:
//           PRISON   Eastern State Penitentiary's front (Philadelphia): a long stone wall, a gatehouse with towers, the gate
//           CHI      a Chicago street: brick blocks along the back, the elevated Loop's steel trestle along the street, a
//                    street-railway car on its rails in the roadway
//           QUAY     a stone quay, the river beyond it, a steamship moored alongside
//           LOTS     the Thames at Chelsea: the near embankment, the river, Lots Road power station on its own bank with four
//                    chimneys (the camera's side is the station's yard for the close shots)
//           WALDORF  the Waldorf-Astoria's front in New York, at night
//   room    one room, several dressings: the broker's office, the courtroom, the prison cell, the London office, the auction
//   tube    a tube tunnel under construction (the shield at its face) and a station tunnel with its platform and a train
export type V3 = [number, number, number];
export const FPS = 30;

export type SetKey = "street" | "room" | "tube";
export const SET: Record<SetKey, V3> = { street: [0, 0, 0], room: [5000, 0, 0], tube: [8000, 0, 0] };
const at = (k: SetKey) => (x: number, y: number, z: number): V3 => [SET[k][0] + x, SET[k][1] + y, SET[k][2] + z];
export const St = at("street"), Rm = at("room"), Tb = at("tube");

// ---- the street blocks (x of each block's middle) ----
export const BLK = { PRISON: 0, CHI: 400, QUAY: 800, LOTS: 1200, WALDORF: 1600 };
/** the prison's front wall: along x at z = PRISON.z, the gatehouse in the middle (its gate 4 m wide, 6 m tall) */
export const PRISON = { z: 24, len: 90, h: 9, gateW: 4.2, gateH: 6.2, houseW: 18, houseH: 14, towerW: 5, towerH: 18 };
/** Chicago: the brick blocks' fronts at z = CHI.backZ; the elevated's centre line at z = CHI.elZ, its deck at CHI.elY;
 *  the street railway's track at z = CHI.carZ */
export const CHI = { backZ: 26, elZ: 14, elY: 7.2, carZ: 4.5, span: 9 };
/** the street-railway car (shot 10): body half-length hb, platforms out to hl; it stands on its own far track at z = farZ
 *  (between the elevated's back columns and the kerb), seen whole over the two men's hats */
export const SCAR = { hb: 2.2, hl: 2.85, farZ: 19.2 };
/** the quay: its edge along x at z = QUAY.edge, the water beyond; the ship's hull side at z = QUAY.ship */
export const QUAY = { edge: 6, ship: 9, shipL: 96, waterY: -1.6 };
/** the Thames at Lots Road: the near embankment's edge at z = LOTS.near, the far bank at LOTS.far; the station's front
 *  stands back from the far bank at LOTS.st (its width w, height h); its four chimneys */
export const LOTS = { near: 6, far: 120, waterY: -2.2, st: 196, w: 72, h: 26, d: 34, chimH: 62 };
/** a raised river terrace on the near bank (street-local x0..x1, z0..z1, its top at y), for the view across to the station */
export const TERRACE = { x0: 22, x1: 64, z0: -40, z1: -4, y: 8.5 };
/** the Waldorf-Astoria's front at z = WAL.z */
export const WAL = { z: 18, w: 44, h: 22 };
/** the street ground: flat (y 0) everywhere except the water, which only cameras look at */
export const groundY = (_x: number, _z: number) => 0;

// ---- the room (room-local) ----
export const ROOM = { w: 4.6, z0: -6, z1: 4.0, h: 3.6 };
/** the auction's easel with the framed painting (room-local middle on the floor) */
export const EASEL = { x: 1.1, z: 2.6 };
/** the London office's table with the stack of papers (room-local middle of its top) */
export const TABLE = { x: 0.0, z: 2.3, y: 0.78, w: 1.6, d: 0.8 };
/** the cell's iron bed along the back wall (its middle) */
export const CELLBED = { x: 0.95, z: 3.35, l: 1.6, w: 0.75, y: 0.45 };
/** the cell's barred door in the back wall (its middle x, width, height) and its small barred window (middle) */
export const CELL_DOOR = { x: -0.55, w: 0.84, h: 2.05 };
export const CELL_WIN = { x: 0.95, y: 2.35 };
/** the hotel room's things (room-local): the bed's middle x (head at the back wall), the window, the armchair, the hat stand */
export const HOTEL = { bedX: -0.9, winX: 0.55, chairX: 0.75, chairZ: 2.55, standX: 1.45, standZ: 3.55 };
/** the judge's bench: a raised desk across the back (its front face at z, its top at y) */
export const BENCH = { x: 0.0, z: 2.6, y: 1.3, w: 2.0 };

// ---- the tube (tube-local) ----
/** the running tunnel under construction: along +z, radius r, its floor at y 0 (axis at r - 0.25), the shield at z = face */
export const TUN = { r: 1.85, face: 40, x: 0 };
/** the station tunnel: along +z at x = STA.x, radius r; the platform along its +x side (top at y = STA.py) */
export const STA = { x: 400, r: 3.6, py: 1.0, edge: 0.6, len: 110 };

export const SUN: V3 = [-0.35, 0.82, -0.45];
