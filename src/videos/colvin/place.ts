// Claudette Colvin: where things stand. Two sets far apart along x.
// In every set the cameras usually sit on the -z side looking toward +z, so world +x is screen LEFT.
//   street  downtown Montgomery, 1955: an asphalt street along x, sidewalks and two- and three-storey brick and stucco
//           shopfronts on both sides (the far row faces the cameras, the near row closes reverse angles). The city bus
//           (vehicles.ts) is posed per shot; its inside is built too, so the story inside the bus is shot in it.
//   room    one room, five dressings: a 1955 classroom (blackboard), a jail cell, a courtroom (one judge in 1955 and
//           2021, three in 1956), a meeting room, and a plain wall with the board (the record and the charges).
export type V3 = [number, number, number];
export const FPS = 30;

export type SetKey = "street" | "room";
export const SET: Record<SetKey, V3> = { street: [0, 0, 0], room: [5000, 0, 0] };
const at = (k: SetKey) => (x: number, y: number, z: number): V3 => [SET[k][0] + x, SET[k][1] + y, SET[k][2] + z];
export const St = at("street"), Rm = at("room");

// ---- the street ----
/** the street: flat. The roadway between the kerbs, the sidewalks beyond them, the shopfront lines */
export const STREET = { z0: 0, z1: 9, kerb: 0.15, walk: 3.2, x0: -120, x1: 120 };
/** the far shopfronts' faces (z) and the near row's (z) */
export const FAR = STREET.z1 + STREET.walk, NEAR = STREET.z0 - STREET.walk;
/** the bus lane: the bus drives toward +x (screen left) along this line, its door (right side, +z) toward the far kerb */
export const LANE = 6.6;
/** where the bus stands for the story inside it (its middle) */
export const STOP_X = 0;
export const STREET_SUN: V3 = [-0.42, 0.62, -0.66];

// ---- the bus (local frame: +x the nose, +z the right side with the door, y up from the street) ----
export const BUS = { xb: -5.3, xf: 5.3, hw: 1.27, floor: 0.72, roof: 3.05, seat: 1.18, pitch: 0.78, rows: 10, aisle: 0.3, seatIn: 0.33, seatOut: 1.12 };
/** row k's seat cushion middle along x (row 0 is the front pair behind the driver) */
export const rowX = (k: number) => 3.15 - k * BUS.pitch;
/** a seat's middle (bus-local) on side s (-1 left, +1 right), window (w = 1) or aisle (w = 0) */
export const seatAt = (k: number, s: -1 | 1, w: 0 | 1): V3 => [rowX(k), BUS.seat, s * (w ? 0.88 : 0.52)];
/** Claudette's seat: row 5, left side, by the window */
export const HER_ROW = 5;

// ---- the room (cameras on -z looking toward +z: +x is screen LEFT; the back wall is z1) ----
export const ROOM = { w: 5.0, z0: -6, z1: 4.0, h: 3.6 };
/** the board on the back wall (its page is portrait, 900 x 1300 px) */
export const MAP = { x: 0, y: 1.5, w: 1.246, h: 1.8 };
/** a point on the board's page from its pixel position (set-local, on the page's face) */
export const pagePt = (px: number, py: number): V3 => [MAP.x + (0.5 - px / 900) * MAP.w, MAP.y + (0.5 - py / 1300) * MAP.h, ROOM.z1 - 0.13];
/** the court: the dais (from z0 back to the wall, `dais` high), the bench's front face (z) and its top (absolute heights),
 *  half its length along x; the witness box (screen right) and its floor; the plaque over the bench */
export const COURT = { dais: 0.4, daisZ: 1.95, benchZ: 2.2, benchTop: 1.25, hx: 1.7, seatZ: 3.1, chair: 0.9, jx: 0.95 };
export const WITNESS = { x: 2.1, z: 1.3, hw: 0.6, floor: 0.25, rail: 1.25 };
/** the easel in the 1955 court, screen right of the bench: the charge sheet (the board's page, same aspect) */
export const EASEL = { x: -0.9, y: 1.6, z: 1.5, w: 0.9, h: 1.3 };
export const PLAQUE = { x: 0, y: 2.78, w: 2.2, h: 0.38 };
/** the cell: a solid wall at x = +wallX (screen left), the bars at x = -barsX (screen right), the bunk on the back wall */
export const CELL = { wallX: 1.9, barsX: 1.9, bunk: { x0: -1.5, x1: 1.4, z0: 3.2, top: 0.52 } };
/** the classroom blackboard on the back wall (its texture is 1300 x 800) */
export const BLACK = { x: 0.4, y: 2.25, w: 2.2, h: 1.35 };
/** the meeting room's table and Fred Gray's desk */
export const TABLE = { x: 0.3, z: 2.4, hx: 1.7, hz: 0.45, y: 0.76 };
export const DESK: V3 = [-1.6, 0, 2.7];
