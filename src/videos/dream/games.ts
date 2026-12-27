// The four games of run dream-1 as the board shows them (experiments/runs/dream-1/game-N.json: "models" = [Alabama's
// coach, the Browns' coach], "score" = [Alabama, Browns]). experiments/cfp/check_video_dream.py reads this table back.
import { score } from "./paint";
// __GAMES__
export const G = { 1: { bama: "grok", cle: "gpt", fin: [15, 38] }, 2: { bama: "gpt", cle: "gemini", fin: [10, 37] }, 3: { bama: "gemini", cle: "claude", fin: [10, 37] }, 4: { bama: "claude", cle: "grok", fin: [3, 34] } } as const;
// __END_GAMES__
export type GameNo = 1 | 2 | 3 | 4;
/** a game's score board: pts = [Alabama, Browns] or null (not shown yet); hi = the row marked (0 Alabama, 1 Browns) */
export const SC = (g: GameNo, pts: [number, number] | null, note: string, hi = -1) => score({ ai: G[g].bama, pts: pts ? pts[0] : null }, { ai: G[g].cle, pts: pts ? pts[1] : null }, note, hi, `GAME ${g}`);
export const FIN = (g: GameNo, hi = 1) => SC(g, [G[g].fin[0], G[g].fin[1]], "FINAL", hi);
