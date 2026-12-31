// The survival city's plan in plain numbers (no three.js, so scripts/plancheck.mjs can load it): sets.ts builds it, kit.ts frames it.
import { AI, DISTS, Dist, Kind } from "./looks";
export type V3 = [number, number, number];
export const TW = 44, TD = 58;
/** a district's origin: Harbor, Old Town, Riverside in the near row, left to right on screen */
export const at = (d: Dist): V3 => { const i = DISTS.indexOf(d); return [(1 - (i % 3)) * TW, 0, Math.floor(i / 3) * TD]; };
export const KX: Record<Kind, number> = { apartment: 13, house: 0, bunker: -12.5 };
export const FRONT = 10, ROOM = 500, DEPOT = 560, CONTROL = 640;
export type Item = "shield" | "battery" | "medkit" | "decoy" | "backup" | "food" | "water";
export const SX: Record<AI, number> = { claude: 4.8, gpt: 1.6, grok: -1.6, gemini: -4.8 };
