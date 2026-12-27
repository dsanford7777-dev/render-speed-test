// The dream matchup's board faces (880 x 1100, the kits' board: the sideline board, the big screen and the war room's
// board all show it). Three kinds: a page (a title bar and a few big lines), a score (the two teams, who coached each,
// the points), a tally (rows of label and value). Plain type on team colours; no logos.
import * as THREE from "three";
import { ctex } from "../bridge/paint";
import { teamKit } from "../shared/teams";

const SANS = "'DejaVu Sans', 'Liberation Sans', Arial, sans-serif";
const INK = "#16121a", PAPER = "#fdf6e0", HI = "#ffd23a";
export type Board = { key: string; tex: () => THREE.Texture };
export const AI_COL: Record<string, string> = { claude: "#d97745", gpt: "#12a37f", grok: "#22222a", gemini: "#3f7fe8" };
export const AI_NAME: Record<string, string> = { claude: "CLAUDE", gpt: "GPT", grok: "GROK", gemini: "GEMINI" };

const fit = (g: CanvasRenderingContext2D, s: string, px: number, maxW: number, weight = 900) => { let z = px; g.font = `${weight} ${z}px ${SANS}`; while (g.measureText(s).width > maxW && z > 18) { z -= 2; g.font = `${weight} ${z}px ${SANS}`; } return z; };
const frame = (g: CanvasRenderingContext2D, title: string, col: string, fg = "#ffffff") => {
  g.fillStyle = PAPER; g.fillRect(0, 0, 880, 1100); g.fillStyle = col; g.fillRect(0, 0, 880, 170);
  g.fillStyle = fg; g.textAlign = "center"; g.textBaseline = "middle"; fit(g, title, 84, 800); g.fillText(title, 440, 90);
  g.strokeStyle = INK; g.lineWidth = 16; g.strokeRect(8, 8, 864, 1084); };

/** a page: a title bar and up to 5 lines, every line sized to the longest so the page reads evenly; `hi`: lines (from 0) marked */
export const page = (key: string, title: string, lines: string[], hi: number[] = [], col = INK, fg = "#ffffff"): Board => ({ key: "pg" + key + hi.join("."),
  tex: () => ctex("dreamPage_" + key + hi.join("."), 880, 1100, (g) => { frame(g, title, col, fg);
    const n = lines.length, dy = Math.min(200, 880 / n), y0 = 170 + (930 - dy * n) / 2 + dy / 2;
    let z = 120; for (const s of lines) z = Math.min(z, fit(g, s, 120, 760));
    lines.forEach((s, i) => { const y = y0 + i * dy; g.font = `900 ${z}px ${SANS}`; const w = g.measureText(s).width;
      if (hi.includes(i)) { g.fillStyle = HI; g.fillRect(440 - w / 2 - 22, y - z * 0.62, w + 44, z * 1.24); }
      g.fillStyle = INK; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(s, 440, y + 4); }); }) });

/** the score: Alabama's row and the Browns' row, the AI coaching each, the points (null = not shown yet); `hi`: the row
 *  (0 Alabama, 1 Browns) marked; `note`: a line under the rows (the quarter or "FINAL") */
export const score = (bama: { ai: string; pts: number | null }, browns: { ai: string; pts: number | null }, note: string, hi = -1, title = "DREAM MATCHUP"): Board => {
  const key = `${bama.ai}${bama.pts}-${browns.ai}${browns.pts}-${note}-${hi}-${title}`;
  return { key: "sc" + key, tex: () => ctex("dreamScore_" + key, 880, 1100, (g) => { frame(g, title, INK);
    const rows: [string, string, { ai: string; pts: number | null }][] = [["Alabama", "2017 ALABAMA", bama], ["Cleveland Browns", "2017 BROWNS", browns]];
    rows.forEach(([tm, label, r], i) => { const t = teamKit(tm), y = 215 + i * 345;
      if (i === hi) { g.fillStyle = HI; g.fillRect(22, y - 14, 836, 330); }
      g.fillStyle = t.col; g.fillRect(40, y, 800, 300); g.fillStyle = t.alt === t.col ? t.fg : t.alt; g.fillRect(40, y + 272, 800, 28);
      // the score first, so the team's name is fitted to the room left of it (Dec 22: "2017 ALABAMA" ran under "15")
      let scoreW = 0;
      if (r.pts !== null) { g.font = `900 170px ${SANS}`; scoreW = g.measureText(String(r.pts)).width;
        g.fillStyle = t.fg; g.textAlign = "right"; g.textBaseline = "middle"; g.fillText(String(r.pts), 815, y + 150); }
      g.fillStyle = t.fg; g.textAlign = "left"; g.textBaseline = "middle"; fit(g, label, 76, scoreW ? 815 - scoreW - 40 - 70 : 740); g.fillText(label, 70, y + 80);
      // the coach: "COACH" then the AI's name on its own colour, each placed by its measured width (Dec 22: they ran together)
      const ai = AI_NAME[r.ai] ?? r.ai.toUpperCase(), roomW = (scoreW ? 815 - scoreW - 40 : 800) - 70;
      g.font = `700 34px ${SANS}`; const cw = g.measureText("COACH").width;
      const az = fit(g, ai, 52, Math.max(80, roomW - cw - 18 - 18 - 24)), w = g.measureText(ai).width, boxW = 18 + cw + 18 + w + 24;
      g.fillStyle = AI_COL[r.ai] ?? INK; g.fillRect(70, y + 150, boxW, 84); g.strokeStyle = "#ffffff"; g.lineWidth = 5; g.strokeRect(70, y + 150, boxW, 84);
      g.fillStyle = "#ffffff"; g.textAlign = "left"; g.font = `700 34px ${SANS}`; g.fillText("COACH", 88, y + 193);
      g.font = `900 ${az}px ${SANS}`; g.fillText(ai, 88 + cw + 18, y + 193); });
    g.fillStyle = INK; g.textAlign = "center"; g.textBaseline = "middle"; fit(g, note, 96, 780); g.fillText(note, 440, 1000); }) };
};

/** a tally: a title and rows of [label, value, colour of the label's chip]; `hi`: rows (from 0) marked */
export const tally = (key: string, title: string, rows: [string, string, string][], hi: number[] = [], col = INK): Board => ({ key: "ta" + key + hi.join("."),
  tex: () => ctex("dreamTally_" + key + hi.join("."), 880, 1100, (g) => { frame(g, title, col);
    const n = rows.length, dy = Math.min(210, 900 / n), y0 = 175 + (920 - dy * n) / 2;
    rows.forEach(([l, v, c], i) => { const y = y0 + i * dy, h = dy - 26;
      if (hi.includes(i)) { g.fillStyle = HI; g.fillRect(24, y + 2, 832, h + 22); }
      g.fillStyle = c; g.fillRect(44, y + 13, 330, h); g.fillStyle = "#ffffff"; g.textAlign = "center"; g.textBaseline = "middle"; fit(g, l, Math.min(84, h * 0.62), 300); g.fillText(l, 209, y + 13 + h / 2 + 3);
      g.fillStyle = INK; fit(g, v, Math.min(104, h * 0.8), 450); g.fillText(v, 615, y + 13 + h / 2 + 3); }); }) });

/** the analyst desk's front plate: plain (its own words would sit right under the captions) */
export const DESK_PLATE: Board = { key: "deskplain", tex: () => ctex("dreamDeskPlate", 1024, 144, (g) => { g.fillStyle = INK; g.fillRect(0, 0, 1024, 144); g.fillStyle = "#9e1b32"; g.fillRect(0, 118, 1024, 26); }) };
