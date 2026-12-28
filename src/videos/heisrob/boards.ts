// The Heisman re-vote's boards: ballots out of 12 before the bowls and with them, and pages of big lines.
// Every number is in experiments/runs/heisrob-1 or the sheet (experiments/cfp/heisman-robbed); claims.md says which.
import { ctex } from "../bridge/paint";
import { fitText } from "../sacagawea/dpaint";
import { page, aiPage, NAVY } from "../mascotfb/boards";
import { asBoard } from "../mascotfb/bracket";
import type { Board } from "../mascotfb/paint";

const SANS = "'DejaVu Sans', 'Liberation Sans', Arial, sans-serif", INK = "#16121a";
/** a race's 12 ballots a round: how many gave `name` the trophy, before the bowls and (once `b` is not null) with them */
export const ballots = (name: string, col: string, a: number | null, b: number | null): Board => ({ key: `hrb${name}${a}.${b}`,
  tex: () => ctex(`hrBallots_${name}_${a}_${b}`, 880, 1100, (g) => {
    g.fillStyle = "#fdf6e0"; g.fillRect(0, 0, 880, 1100); g.fillStyle = col; g.fillRect(0, 0, 880, 140);
    fitText(g, `BALLOTS FOR ${name}`, 440, 74, 80, 810, "#ffffff", SANS, "700");
    ([["BEFORE THE BOWLS", a, 160], ["BOWLS COUNT", b, 635]] as [string, number | null, number][]).forEach(([lab, n, y], k) => {
      const now = n !== null && (k === 1 || b === null);
      g.fillStyle = now ? "#ffd84a" : "#efe5c9"; g.fillRect(16, y, 848, 450);
      fitText(g, lab, 440, y + 50, 60, 800, INK, SANS, "700");
      if (n === null) return;
      fitText(g, `${n} OF 12`, 440, y + 155, 130, 780, INK, SANS, "900");
      for (let i = 0; i < 12; i++) { const x = 60 + (i % 6) * 130, yy = y + 240 + Math.floor(i / 6) * 100;
        g.fillStyle = i < n ? col : "#fffdf4"; g.fillRect(x, yy, 110, 84); g.strokeStyle = INK; g.lineWidth = 6; g.strokeRect(x, yy, 110, 84); }
    });
  }) });
const P = (...a: Parameters<typeof page>) => asBoard(page(...a));
const upTo = (ls: string[], n: number) => ls.map((l, i) => (i < n ? l : ""));
const ROSE = "#a3123a";
export const ORANGE = "#bf5700", RED = "#c8102e", VOL = "#d96f00", CARD = "#8c1515", BLUE = "#003594";

export const RACES = (n: number) => P("races" + n, "8 REAL RACES", upTo(["THE WINNER", "v", "ONE PLAYER", "WHO LOST"], n), [n - 1], NAVY);
export const ROUND1 = P("r1", "ROUND 1", ["VOTE BEFORE", "THE BOWLS"], [0, 1], NAVY);
export const ROUND2 = P("r2", "ROUND 2", ["THE BOWLS", "COUNT"], [0, 1], ROSE);
export const THREE = P("three", "EACH AI", ["3 BALLOTS", "ROUND 1", "3 BALLOTS", "ROUND 2"], [0, 2], NAVY);
export const ROSEB = (n: number) => P("rose" + n, "YOUNG, ROSE BOWL", upTo(["467 YARDS", "3 TDs", "BEAT USC", "41-38"], n), [n - 1], ORANGE);
export const GROKQ = asBoard(aiPage("grok", "hrq", "WHY YOUNG", ["\"...ON THE", "BIGGEST STAGE", "AND OUTPLAYED", "HIM\""], [], true));
export const FOURTH = P("fourth", "2009 HEISMAN", ["1 INGRAM", "2 GERHART", "3 McCOY", "4 SUH"], [3], RED);
export const SUHS = (n: number) => P("suhs" + n, "SUH IN 2009", upTo(["23 TACKLES", "FOR LOSS", "12 SACKS"], n), n > 2 ? [2] : [0, 1], RED);
export const GEMQ = asBoard(aiPage("gemini", "hrq", "ON 4TH PLACE", ["\"A GLARING", "OVERSIGHT\""], [], true));
export const FIRST = P("first", "1ST BALLOTS: 1997", ["CLAUDE: MANNING", "GPT: WOODSON", "GROK: WOODSON", "GEMINI: WOODSON"], [0], NAVY, true);
export const HENRYB = (n: number) => P("henry" + n, "HENRY, PLAYOFF", upTo(["5 TDs", "2 WINS", "NATIONAL", "TITLE"], n), n > 2 ? [2, 3] : [0], "#9e1b32");
export const WHITEB = P("white", "WHITE, TITLE GAME", ["13 OF 37", "0 TDs", "2 INTs"], [0], "#841617");
export const SIX = (n: number) => P("six" + n, "NEW WINNERS", upTo(["YOUNG", "FITZGERALD", "FRAZIER", "SUH", "FAULK, GROSSMAN"], n), [n - 1], NAVY);
export const KEEP = P("keep", "KEPT THEIRS", ["WOODSON", "HENRY"], [], NAVY);
