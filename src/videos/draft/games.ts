// The four drafted teams and the three games of run draft-2 as the board shows them (experiments/runs/draft-2:
// draft.json "teams" and "order", semifinal-1.json, semifinal-2.json, final.json "models" and "score").
// experiments/cfp/check_video_draft.py reads this table back.
import { score, Side } from "./paint";
// __GAMES__
export const TEAM = { grok: { off: "2008 OKLAHOMA", def: "2013 FLORIDA ST", st: "2016 ALABAMA", staff: "2020 ALABAMA" }, gemini: { off: "2005 TEXAS", def: "2021 GEORGIA", st: "2021 GEORGIA", staff: "2025 INDIANA" }, claude: { off: "2005 USC", def: "2012 ALABAMA", st: "2022 GEORGIA", staff: "2005 USC" }, gpt: { off: "2013 FLORIDA ST", def: "2011 ALABAMA", st: "2008 FLORIDA", staff: "2013 FLORIDA ST" } } as const;
export const G = { s1: { a: "grok", b: "gpt", fin: [24, 34], title: "SEMIFINAL 1" }, s2: { a: "gemini", b: "claude", fin: [31, 14], title: "SEMIFINAL 2" }, f: { a: "gpt", b: "gemini", fin: [21, 13], title: "THE FINAL" } } as const;
// __END_GAMES__
export type Ai = keyof typeof TEAM;
export type GameId = keyof typeof G;
/** the school whose colours a team's offense and defense wear on the field (teams.ts names) */
export const SCHOOL: Record<Ai, { off: string; def: string }> = { grok: { off: "Oklahoma", def: "Florida State" }, gemini: { off: "Texas", def: "Georgia" }, claude: { off: "USC", def: "Alabama" }, gpt: { off: "Florida State", def: "Alabama" } };
const side = (ai: Ai, pts: number | null): Side => ({ ai, off: TEAM[ai].off, def: TEAM[ai].def, pts });
/** a game's score board: pts = [first row, second row] or null (not shown yet); hi = the row marked */
export const SC = (g: GameId, pts: [number, number] | null, note: string, hi = -1) => score(side(G[g].a, pts ? pts[0] : null), side(G[g].b, pts ? pts[1] : null), note, hi, G[g].title);
export const FIN = (g: GameId) => SC(g, [G[g].fin[0], G[g].fin[1]], "FINAL", G[g].fin[0] > G[g].fin[1] ? 0 : 1);
