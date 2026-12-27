// The mascot episodes' boards: pages of up to five big lines (880 x 1100, the set's board face). Every number and word on
// them comes from experiments/runs/mascots-*; each video's claims.md says which line comes from where.
import { TOWN, Town, BoardSpec } from "./bracket";
export type { Town };
export const NAVY = "#1c2a4a", DARKB = "#16121a", RED = "#be1e2d", GREEN = "#1d7a46";
export const page = (key: string, title: string, lines: string[], hi: number[] = [], col = DARKB, small = false): BoardSpec => ({ kind: "page", key, title, col, lines, hi, small });
/** a page in one AI's colour, titled with its name */
export const aiPage = (t: Town, key: string, sub: string, lines: string[], hi: number[] = [], small = false): BoardSpec => page(t + key, `${TOWN[t].name}: ${sub}`, lines, hi, TOWN[t].col, small);
