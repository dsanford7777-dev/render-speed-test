// The signing-offer boards: the four offers with their signatures, and pages of big lines.
// Every number is in experiments/runs/offer-1 or claims.md.
import { ctex } from "../bridge/paint";
import { fitText } from "../sacagawea/dpaint";
import { page, aiPage, NAVY } from "../mascotfb/boards";
import { asBoard } from "../mascotfb/bracket";
import type { Board } from "../mascotfb/paint";

const SANS = "'DejaVu Sans', 'Liberation Sans', Arial, sans-serif", INK = "#16121a";
export const GREEN = "#1d7a46", RED = "#c8102e", PURPLE = "#5b2a86";
const ROWS: [string, string, string][] = [["$5M", "SIT AND WAIT", "#4a4f5a"], ["$2M", "CONTENDER", "#b07a10"], ["$8M", "STRUGGLING", RED], ["$1M", "DREAM SCHOOL", "#1f5fbf"]];
/** the four offers in the script's order; `n` rows are filled in, `votes` = signatures per offer (null = not shown), `hi` = the row being read */
export const offers = (title: string, n: number, votes: number[] | null, hi: number): Board => ({ key: `ofr${title}${n}.${votes?.join("_")}.${hi}`,
  tex: () => ctex(`offers_${title}_${n}_${votes?.join("_")}_${hi}`, 880, 1100, (g) => {
    g.fillStyle = "#fdf6e0"; g.fillRect(0, 0, 880, 1100); g.fillStyle = NAVY; g.fillRect(0, 0, 880, 140);
    fitText(g, title, 440, 74, 84, 810, "#ffffff", SANS, "700");
    ROWS.forEach(([money, what, col], i) => { const y = 158 + i * 234;
      g.fillStyle = i === hi ? "#ffd84a" : "#efe5c9"; g.fillRect(16, y, 848, 218);
      if (i >= n) return;
      g.fillStyle = col; g.fillRect(16, y, 270, 218); fitText(g, money, 151, y + 112, 116, 246, "#ffffff", SANS, "900");
      if (votes) { fitText(g, what, 575, y + 40, 52, 550, INK, SANS, "700"); fitText(g, String(votes[i]), 575, y + 146, 124, 520, votes[i] ? INK : "#8a8272", SANS, "900"); }
      else fitText(g, what, 575, y + 112, 80, 550, INK, SANS, "900"); });
  }) });
const P = (...a: Parameters<typeof page>) => asBoard(page(...a));
const upTo = (ls: string[], n: number) => ls.map((l, i) => (i < n ? l : ""));

export const MADEUP = P("ofmade", "THE OFFERS", ["MADE UP", "NO REAL", "SCHOOL"], [0], NAVY);
export const CATCH = (n: number) => P("ofcatch" + n, "THE CATCH", upTo(["3 YEARS", "NO TRANSFER"], n), [n - 1], RED);
export const GEMQ = asBoard(aiPage("gemini", "ofq", "WHY CONTENDER", ["\"I CAME TO PLAY", "RIGHT AWAY AND", "WIN", "CHAMPIONSHIPS.\""], [], true));
export const CLAQ = asBoard(aiPage("claude", "ofq", "WHY DREAM SCHOOL", ["\"MONEY FADES;", "STANDING ON THAT", "FIELD AT EIGHTEEN", "DOESN'T.\""], [], true));
export const GROQ = asBoard(aiPage("grok", "ofq", "THE PLAN", ["\"...TRANSFER TO", "A BETTER", "PROGRAM", "LATER...\""], [], true));
export const ROUND2 = P("ofr2", "ROUND 2", ["1 FREE", "TRANSFER"], [0, 1], GREEN);
export const BILL = P("ofbill", "CONGRESS, DEC. 2026", ["PASSED A BILL", "1 FREE", "TRANSFER"], [1, 2], NAVY);
export const SI = (n: number) => P("ofsi" + n, "FIVE-STAR QBs", upTo(["21 QBs", "5 CLASSES", "15 HAD", "TRANSFERRED"], n), n > 2 ? [2, 3] : [n - 1], RED);
export const WHICH = P("ofwhich", "15 SIGNATURES", ["WHICH REAL", "SCHOOL DID", "IT PICTURE?"], [], PURPLE);
export const SCHOOLS = P("ofschools", "THEY PICTURED", ["GEORGIA 7", "OHIO STATE 7", "ALABAMA 1"], [2], PURPLE);
export const ROUND3 = P("ofr3", "ROUND 3", ["NO TRANSFER", "NAME YOUR", "PRICE"], [1, 2], PURPLE);
export const CLA3 = (n: number) => asBoard(aiPage("claude", "of3" + n, "ROUND 3", upTo(["1x CONTENDER", "FOR $2M", "2x DREAM", "FOR $1M"], n), n > 2 ? [2, 3] : [0, 1], true));
export const FLIP = asBoard(aiPage("claude", "offlip", "PRICE TO FLIP", ["$3.5M", "FROM THE", "CONTENDER"], [0], true));
export const FOURM = P("of4m", "TO SWITCH TO DREAM", ["$4M", "MOST COMMON", "PRICE"], [0], "#1f5fbf");
export const NOMONEY = P("ofno", "STRUGGLING PROGRAM", ["\"NO AMOUNT\"", "5 TIMES"], [1], RED);
