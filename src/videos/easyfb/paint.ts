// The easy-wins episode's (kit copied from secfb) board faces (copied from the dream matchup's paint.ts; the brackets and pages are in bracket.ts) (880 x 1100, the kits' board: the sideline board, the big screen and the war room's
// board all show it). Three kinds: a page (a title bar and a few big lines), a score (the two teams, who coached each,
// the points), a tally (rows of label and value). Plain type on team colours; no logos.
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
  tex: () => ctex("secPage_" + key + hi.join("."), 880, 1100, (g) => { frame(g, title, col, fg);
    const n = lines.length, dy = Math.min(200, 880 / n), y0 = 170 + (930 - dy * n) / 2 + dy / 2;
    let z = 120; for (const s of lines) z = Math.min(z, fit(g, s, 120, 760));
    lines.forEach((s, i) => { const y = y0 + i * dy; g.font = `900 ${z}px ${SANS}`; const w = g.measureText(s).width;
      if (hi.includes(i)) { g.fillStyle = HI; g.fillRect(440 - w / 2 - 22, y - z * 0.62, w + 44, z * 1.24); }
      g.fillStyle = INK; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(s, 440, y + 4); }); }) });

/** a tally: a title and rows of [label, value, colour of the label's chip]; `hi`: rows (from 0) marked */
export const tally = (key: string, title: string, rows: [string, string, string][], hi: number[] = [], col = INK): Board => ({ key: "ta" + key + hi.join("."),
  tex: () => ctex("secTally_" + key + hi.join("."), 880, 1100, (g) => { frame(g, title, col);
    const n = rows.length, dy = Math.min(210, 900 / n), y0 = 175 + (920 - dy * n) / 2;
    rows.forEach(([l, v, c], i) => { const y = y0 + i * dy, h = dy - 26;
      if (hi.includes(i)) { g.fillStyle = HI; g.fillRect(24, y + 2, 832, h + 22); }
      g.fillStyle = c; g.fillRect(44, y + 13, 330, h); g.fillStyle = "#ffffff"; g.textAlign = "center"; g.textBaseline = "middle"; fit(g, l, Math.min(84, h * 0.62), 300); g.fillText(l, 209, y + 13 + h / 2 + 3);
      g.fillStyle = INK; fit(g, v, Math.min(104, h * 0.8), 450); g.fillText(v, 615, y + 13 + h / 2 + 3); }); }) });

/** the analyst desk's front plate: plain (its own words would sit right under the captions) */
export const DESK_PLATE: Board = { key: "deskplain", tex: () => ctex("secDeskPlate", 1024, 144, (g) => { g.fillStyle = INK; g.fillRect(0, 0, 1024, 144); g.fillStyle = "#c9a227"; g.fillRect(0, 118, 1024, 26); }) };
