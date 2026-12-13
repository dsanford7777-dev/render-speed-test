// The football draft's board faces (880 x 1100, the kits' board: the sideline board, the big screen and the war room's
// board all show it). Three kinds: a page (a title bar and a few big lines), a score (the two AIs' teams, their offense
// and defense, the points), a tally (rows of label and value). Plain type on team and AI colours; no logos.
import * as THREE from "three";
import { ctex } from "../bridge/paint";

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
  tex: () => ctex("draftPage_" + key + hi.join("."), 880, 1100, (g) => { frame(g, title, col, fg);
    const n = lines.length, dy = Math.min(200, 880 / n), y0 = 170 + (930 - dy * n) / 2 + dy / 2;
    let z = 120; for (const s of lines) z = Math.min(z, fit(g, s, 120, 760));
    lines.forEach((s, i) => { const y = y0 + i * dy; g.font = `900 ${z}px ${SANS}`; const w = g.measureText(s).width;
      if (hi.includes(i)) { g.fillStyle = HI; g.fillRect(440 - w / 2 - 22, y - z * 0.62, w + 44, z * 1.24); }
      g.fillStyle = INK; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(s, 440, y + 4); }); }) });

/** one side of a game: the AI, its offense and defense as the board names them, its points (null = not shown yet) */
export type Side = { ai: string; off: string; def: string; pts: number | null };
/** the score: one row per AI's team in the AI's colour, its offense and defense under the name, the points; `hi`: the
 *  row (0 or 1) marked; `note`: a line under the rows (the clock or "FINAL") */
export const score = (a: Side, b: Side, note: string, hi = -1, title = "THE FINAL"): Board => {
  const key = `${a.ai}${a.pts}-${b.ai}${b.pts}-${note}-${hi}-${title}`;
  return { key: "sc" + key, tex: () => ctex("draftScore_" + key, 880, 1100, (g) => { frame(g, title, INK);
    [a, b].forEach((r, i) => { const y = 215 + i * 345, col = AI_COL[r.ai] ?? INK;
      if (i === hi) { g.fillStyle = HI; g.fillRect(22, y - 14, 836, 330); }
      g.fillStyle = col; g.fillRect(40, y, 800, 300); g.fillStyle = "#ffffff"; g.fillRect(40, y + 272, 800, 28);
      g.fillStyle = "#ffffff"; g.textAlign = "left"; g.textBaseline = "middle"; fit(g, AI_NAME[r.ai] ?? r.ai.toUpperCase(), 96, 520); g.fillText(AI_NAME[r.ai] ?? r.ai.toUpperCase(), 70, y + 74);
      [["OFF", r.off], ["DEF", r.def]].forEach(([k, v], j) => { const yy = y + 160 + j * 62; g.font = `700 30px ${SANS}`; g.fillStyle = "rgba(255,255,255,0.75)"; g.fillText(k, 72, yy); g.fillStyle = "#ffffff"; fit(g, v, 42, 430, 900); g.fillText(v, 150, yy); });
      if (r.pts !== null) { g.fillStyle = "#ffffff"; g.textAlign = "right"; g.font = `900 190px ${SANS}`; g.fillText(String(r.pts), 815, y + 140); } });
    g.fillStyle = INK; g.textAlign = "center"; g.textBaseline = "middle"; fit(g, note, 96, 780); g.fillText(note, 440, 1000); }) };
};

/** a tally: a title and rows of [label, value, colour of the label's chip]; `hi`: rows (from 0) marked */
export const tally = (key: string, title: string, rows: [string, string, string][], hi: number[] = [], col = INK): Board => ({ key: "ta" + key + hi.join("."),
  tex: () => ctex("draftTally_" + key + hi.join("."), 880, 1100, (g) => { frame(g, title, col);
    const n = rows.length, dy = Math.min(210, 900 / n), y0 = 175 + (920 - dy * n) / 2;
    rows.forEach(([l, v, c], i) => { const y = y0 + i * dy, h = dy - 26;
      if (hi.includes(i)) { g.fillStyle = HI; g.fillRect(24, y + 2, 832, h + 22); }
      g.fillStyle = c; g.fillRect(44, y + 13, 270, h); g.fillStyle = "#ffffff"; g.textAlign = "center"; g.textBaseline = "middle"; fit(g, l, Math.min(84, h * 0.62), 246); g.fillText(l, 179, y + 13 + h / 2 + 3);
      g.fillStyle = INK; fit(g, v, Math.min(104, h * 0.8), 500); g.fillText(v, 580, y + 13 + h / 2 + 3); }); }) });

/** the analyst desk's front plate: plain (its own words would sit right under the captions) */
export const DESK_PLATE: Board = { key: "deskplain", tex: () => ctex("draftDeskPlate", 1024, 144, (g) => { g.fillStyle = INK; g.fillRect(0, 0, 1024, 144); g.fillStyle = "#ffd23a"; g.fillRect(0, 118, 1024, 26); }) };
