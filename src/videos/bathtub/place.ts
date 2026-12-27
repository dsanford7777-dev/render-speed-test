// The Bathtub world: where things stand. Sets far apart along x; only the one in shot is switched on.
//   coast   Bathtub Island's beach on Wassaw Sound: the shore runs along x at z 0, sand toward -z (dunes, then pines and marsh),
//           the sound's water toward +z with Wassaw Island's low tree line across it at z ~ 900. By day (1958 search, 2004,
//           today) or by night (Feb 5, 1958: the planes fly over it, the bomb falls into it, the fighter pilot's parachute).
//           The cockpit set sits high above it (its glazing looks out on the coast's night sky).
//   base    Hunter AFB: a runway along z with edge lights, grass, a hangar; night (the landing) or day (the medal)
//   cut     a cut-away of the sound's floor: water over silt, the bomb buried in the silt, seen through the cut face (z = 0)
//   bed     the sound's floor seen from the water: a flat murky seabed running away to haze, the surface a lit ceiling 7 m up
//   room    one office room dressed three ways: the Air Force office (1958), the Pentagon office (1966), and a briefing
//           room with a board (the Air Force's case)
// Cameras usually sit on the -z side looking toward +z, so world +x is screen LEFT.
export type V3 = [number, number, number];
export const FPS = 30;

export type SetKey = "coast" | "base" | "cut" | "room" | "bed";
export const SET: Record<SetKey, V3> = { coast: [0, 0, 0], base: [5000, 0, 0], cut: [9000, 0, 0], room: [12000, 0, 0], bed: [15000, 0, 0] };
const at = (k: SetKey) => (x: number, y: number, z: number): V3 => [SET[k][0] + x, SET[k][1] + y, SET[k][2] + z];
export const Co = at("coast"), Ba = at("base"), Cu = at("cut"), Rm = at("room"), Bd = at("bed");

// ---- the coast: sand rising gently from the waterline (z 0) to the dunes (z -40), the sound's bed falling away under the water ----
export const coastY = (x: number, z: number) => {
  if (z >= 0) return Math.max(-4, -z * 0.06);
  const beach = Math.min(1.6, -z * 0.035), dune = z < -38 ? Math.min(2.6, (-38 - z) * 0.18) * (0.75 + 0.25 * Math.sin(x * 0.07) * Math.sin(x * 0.023 + 1)) : 0;
  return beach + dune; };
/** the cockpit set's floor point (high over the coast, inside its night sky) */
export const CK: V3 = [0, 320, -260];

// ---- the base: the runway along z (centre line x 0), 46 m wide; the apron and the hangar off its +x side ----
export const RWY = { w: 46, z0: -900, z1: 1500 };
export const HANGAR = { x: 120, z: 40, w: 60, d: 50, h: 18 };

// ---- the cut-away: the cut face at z 0; the seabed at y 0; water up to y WATER; the bomb's middle ----
export const WATER = 3.6;
export const BOMB = { x: 0, y: -2.7, z: 0.0, pitch: 0.38, yaw: 0.25 };

// ---- the seabed (underwater set): the floor at y 0, the surface at y BEDW ----
export const BEDW = 7;
/** where the bomb lies on the seabed (its middle, in the bed set's local coordinates) and the way its nose points (a yaw) */
export const BEDPOSE = { x: 0, z: 0, yaw: Math.PI / 2 - 0.7, pitch: 0.2, y: 0.5 };

// ---- the room ----
export const ROOM = { w: 6.4, z0: -6, z1: 4.0, h: 3.4 };
export const DESK = { x: 0.0, z: 1.9, y: 0.76, w: 1.8, d: 0.85 };

export const groundY = (set: SetKey, x: number, z: number) => set === "coast" ? coastY(x - SET.coast[0], z - SET.coast[2]) : set === "cut" ? -99 : 0;
export const SUN: V3 = [-0.4, 0.62, -0.55];
export const TUB = { L: 2.1, W: 1.2, H: 0.78 };
