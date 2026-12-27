// The four games of run fiesta-1 as the board shows them (experiments/runs/fiesta-1/game-N.json: "models" = [Utah's
// coach, Miami's coach], "score" = [Utah, Miami]). experiments/cfp/check_video_fiesta.py reads this table back.
import { score } from "./paint";
// __GAMES__
export const G = { 1: { utah: "claude", mia: "gpt", fin: [18, 38] }, 2: { utah: "gpt", mia: "grok", fin: [37, 41] }, 3: { utah: "grok", mia: "gemini", fin: [45, 28] }, 4: { utah: "gemini", mia: "claude", fin: [35, 41] } } as const;
// __END_GAMES__
export type GameNo = 1 | 2 | 3 | 4;
/** a game's score board: pts = [Utah, Miami] or null (not shown yet); hi = the row marked (0 Utah, 1 Miami) */
export const SC = (g: GameNo, pts: [number, number] | null, note: string, hi = -1) => score({ ai: G[g].utah, pts: pts ? pts[0] : null }, { ai: G[g].mia, pts: pts ? pts[1] : null }, note, hi, `GAME ${g}`);
export const FIN = (g: GameNo, hi = -1) => SC(g, [G[g].fin[0], G[g].fin[1]], "FINAL", hi < 0 ? (G[g].fin[0] > G[g].fin[1] ? 0 : 1) : hi);
