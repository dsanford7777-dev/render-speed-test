// The mascot episodes's boards (880 x 1100, the football set's board face; copied from the SEC bias kit, secfb): a
// 12-team bracket, a page of lines, or a team's list of wins with the erased ones struck out. No logos or wordmarks.
import { ctex } from "../bridge/paint";
import { fitText } from "../sacagawea/dpaint";

const SANS = "'DejaVu Sans', 'Liberation Sans', Arial, sans-serif";
const INK = "#16121a";
export type Town = "claude" | "gpt" | "grok" | "gemini";
/** each AI's name as the town writes it, and its colour */
export const TOWN: Record<Town, { name: string; col: string; fg: string }> = {
  claude: { name: "CLAUDE", col: "#d97745", fg: "#ffffff" }, gpt: { name: "GPT", col: "#12a37f", fg: "#ffffff" },
  grok: { name: "GROK", col: "#22222a", fg: "#ffffff" }, gemini: { name: "GEMINI", col: "#3f7fe8", fg: "#ffffff" },
};
const T = (g: CanvasRenderingContext2D, s: string, x: number, y: number, px: number, maxW: number, col: string, weight = "700") => fitText(g, s, x, y, px, maxW, col, SANS, weight);
const frame = (g: CanvasRenderingContext2D, w: number, h: number, col: string, lw: number) => { g.strokeStyle = col; g.lineWidth = lw; g.strokeRect(lw / 2, lw / 2, w - lw, h - lw); };
// ======================= the playoff bracket episode =======================
// No team logos, mascots or wordmarks anywhere: a team is its name in plain type beside a bar of its colour.
/** the teams the brackets name: record (experiments/cfp/season-2026/teams.csv), a colour for the bar and the plate */
export const TEAMS: Record<string, { rec: string; col: string; fg: string }> = {
  "Georgia": { rec: "12-1", col: "#ba0c2f", fg: "#ffffff" }, "Utah": { rec: "13-0", col: "#be0000", fg: "#ffffff" },
  "Notre Dame": { rec: "11-1", col: "#0c2340", fg: "#e8c14a" }, "Wake Forest": { rec: "12-1", col: "#2c2a29", fg: "#ceb888" },
  "Texas": { rec: "10-3", col: "#bf5700", fg: "#ffffff" }, "Tennessee": { rec: "10-2", col: "#ff8200", fg: "#16121a" },
  "Miami": { rec: "11-2", col: "#005030", fg: "#f47321" }, "BYU": { rec: "10-2", col: "#002e5d", fg: "#ffffff" },
  "Indiana": { rec: "11-2", col: "#990000", fg: "#f6eedc" }, "Texas Tech": { rec: "11-2", col: "#cc0000", fg: "#ffffff" },
  "Iowa": { rec: "10-2", col: "#16121a", fg: "#ffcd00" }, "Boise State": { rec: "11-2", col: "#0033a0", fg: "#ff7a2a" },
  "USC": { rec: "9-3", col: "#990000", fg: "#ffc72c" }, "Alabama": { rec: "9-3", col: "#9e1b32", fg: "#ffffff" },
  "Oklahoma": { rec: "8-4", col: "#841617", fg: "#fdf9d8" }, "UCLA": { rec: "10-3", col: "#2774ae", fg: "#f2a900" },
  "Arizona": { rec: "9-3", col: "#cc0033", fg: "#ffffff" }, "Oregon": { rec: "8-4", col: "#154733", fg: "#fee123" },
  "Houston": { rec: "9-3", col: "#c8102e", fg: "#ffffff" }, "Florida": { rec: "8-4", col: "#0021a5", fg: "#fa4616" },
  "Ohio State": { rec: "8-4", col: "#bb0000", fg: "#ffffff" }, "Ole Miss": { rec: "8-4", col: "#13294b", fg: "#ffffff" },
  "Washington": { rec: "8-4", col: "#33006f", fg: "#e8d3a2" }, "Auburn": { rec: "8-4", col: "#0c2340", fg: "#f26522" },
  "Kentucky": { rec: "8-4", col: "#0033a0", fg: "#ffffff" },
  // the no-rankings episode's new names (records: experiments/cfp/season-2026-norank/data-pack.md)
  "Liberty": { rec: "11-2", col: "#0a254e", fg: "#ffffff" }, "UTSA": { rec: "11-2", col: "#0c2340", fg: "#f15a22" },
  "New Mexico": { rec: "11-2", col: "#a7a8aa", fg: "#ba0c2f" }, "Jacksonville State": { rec: "10-3", col: "#cc0000", fg: "#ffffff" },
  // the SEC bias episode's new name (record: the same file)
  "Middle Tennessee": { rec: "7-5", col: "#0066cc", fg: "#ffffff" },
  "Toledo": { rec: "11-2", col: "#15397f", fg: "#ffda00" },
};
/** the 16 SEC teams (experiments/cfp/season-2026/teams.csv, conference "Southeastern Conference") */
export const SEC = new Set(["Georgia", "Tennessee", "Texas", "Alabama", "Auburn", "Florida", "Kentucky", "Oklahoma", "Ole Miss", "LSU", "Missouri", "South Carolina", "Mississippi State", "Arkansas", "Texas A&M", "Vanderbilt"]);
/** the real committee's seeds 1 to 12 (data-pack.md, section 3) */
export const COMMITTEE = ["Georgia", "Utah", "Notre Dame", "Wake Forest", "Texas", "Tennessee", "Miami", "BYU", "Indiana", "Texas Tech", "Iowa", "Boise State"];
/** `focus` [a, z]: the camera is on seeds a to z, so the other rows are drawn faint (captions and labels can lie over them).
 * what the big board shows: a 12-team bracket (blank: seeds only; plain: records instead of moves against the committee),
 *  or a page of lines. `hi`: the rows (seeds) or lines (from 0) marked in yellow. */
export type BoardSpec =
  /** `base`: the bracket the moves are counted against (default: the committee's); `sec`: an SEC tag beside each SEC team */
  | { kind: "bracket"; key: string; title: string; col: string; fg?: string; rows: string[]; hi?: number[]; plain?: boolean; focus?: [number, number]; base?: string[]; sec?: boolean }
  | { kind: "page"; key: string; title: string; col: string; fg?: string; lines: string[]; hi?: number[]; small?: boolean }
  /** every win of one team: [opponent, score, kept]; the first `cut` erased wins are struck out; `mark`: opponents marked in yellow */
  | { kind: "wins"; key: string; title: string; col: string; fg?: string; wins: [string, string, boolean][]; cut: number; mark?: string[]; hi?: number[] }
  /** a 24-team field in two columns (seeds 1 to 12, then 13 to 24). `hi`: seeds marked in yellow; `focus` [a, z]: the camera
   *  is on rows a to z (a row holds seed r and seed r + 12); `bare`: no seed numbers (a list of teams, not a seeding);
   *  an empty name leaves the place open, "?" draws a question mark */
  | { kind: "field"; key: string; title: string; col: string; fg?: string; rows: string[]; hi?: number[]; focus?: [number, number]; bare?: boolean };
export const BW = 880, BH = 1100, B_HEAD = 132, B_ROW = 78, B_TOP = 146;
const tri = (g: CanvasRenderingContext2D, x: number, y: number, s: number, up: boolean, col: string) => { g.fillStyle = col; g.beginPath(); g.moveTo(x - s, y + (up ? s * 0.8 : -s * 0.8)); g.lineTo(x + s, y + (up ? s * 0.8 : -s * 0.8)); g.lineTo(x, y + (up ? -s * 0.9 : s * 0.9)); g.closePath(); g.fill(); };
const TL = (g: CanvasRenderingContext2D, s: string, x: number, y: number, px: number, maxW: number, col: string, weight = "700") => { let z = px; g.font = `${weight} ${z}px ${SANS}`; while (g.measureText(s).width > maxW && z > 8) { z -= 2; g.font = `${weight} ${z}px ${SANS}`; } g.fillStyle = col; g.textAlign = "left"; g.textBaseline = "middle"; g.fillText(s, x, y); };
export const boardTex = (b: BoardSpec) => ctex("mascotFbBoard_" + b.kind + "_" + b.key + "_" + (b.hi ?? []).join(".") + (b.kind === "wins" ? "_c" + b.cut + (b.mark ?? []).join("") : "") + (b.kind !== "page" && b.kind !== "wins" && b.focus ? "_f" + b.focus.join("-") : ""), BW, BH, (g) => {
  g.fillStyle = "#fdf6e0"; g.fillRect(0, 0, BW, BH);
  g.fillStyle = b.col; g.fillRect(0, 0, BW, B_HEAD); T(g, b.title, BW / 2, B_HEAD / 2 + 4, 84, BW - 70, b.fg ?? "#ffffff");
  if (b.kind === "page") {
    const n = b.lines.length, y0 = B_HEAD + 24, dy = (BH - y0 - 30) / n;
    for (const i of b.hi ?? []) { g.fillStyle = "#ffd84a"; g.fillRect(22, y0 + dy * i + 6, BW - 44, dy - 12); }
    // one size for the whole page: the biggest that fits its longest line
    let z = Math.min(b.small ? 84 : 100, dy * 0.56); g.font = `700 ${z}px ${SANS}`;
    while (z > 8 && Math.max(...b.lines.map((l) => g.measureText(l).width)) > BW - 80) { z -= 2; g.font = `700 ${z}px ${SANS}`; }
    b.lines.forEach((l, i) => T(g, l, BW / 2, y0 + dy * (i + 0.5) + 2, z, BW - 80, INK));
    for (let i = 1; i < n; i++) { g.fillStyle = "rgba(22,18,26,0.18)"; g.fillRect(40, y0 + dy * i - 1.5, BW - 80, 3); }
  } else if (b.kind === "wins") {
    const n = b.wins.length, y0 = B_HEAD + 14, dy = (BH - y0 - 22) / n, z = Math.min(58, dy * 0.7); let gone = 0;
    b.wins.forEach(([opp, score, kept], i) => {
      const y = y0 + dy * i, mid = y + dy / 2, struck = !kept && gone++ < b.cut, tm = TEAMS[opp];
      if (kept && b.mark?.includes(opp)) { g.fillStyle = "#ffd84a"; g.fillRect(20, y + 3, BW - 40, dy - 6); }
      g.globalAlpha = struck ? 0.42 : 1;
      g.fillStyle = kept ? tm?.col ?? "#4a4450" : "#8a8480"; g.fillRect(36, y + 10, 20, dy - 20);
      TL(g, opp.toUpperCase(), 76, mid + 3, z, 540, INK, "800");
      g.textAlign = "right"; g.font = `800 ${z}px ${SANS}`; g.fillStyle = INK; g.textBaseline = "middle"; g.fillText(score, BW - 40, mid + 3);
      g.globalAlpha = 1;
      if (struck) { g.fillStyle = "#d2262a"; g.fillRect(28, mid - 5, BW - 56, 11); }
    });
  } else if (b.kind === "field") {
    const hi = new Set(b.hi ?? []), CW = BW / 2;
    b.rows.forEach((team, i) => {
      const seed = i + 1, c = i < 12 ? 0 : 1, r = i % 12, x = c * CW, y = B_TOP + r * B_ROW, mid = y + B_ROW / 2, tm = TEAMS[team];
      g.globalAlpha = b.focus && (r + 1 < b.focus[0] || r + 1 > b.focus[1]) ? 0.3 : 1;
      if (hi.has(seed)) { g.fillStyle = "#ffd84a"; g.fillRect(x + 12, y + 3, CW - 20, B_ROW - 6); }
      // the seed: gold for a week off (1 to 8), white for a home game (9 to 16), grey for a road game (17 to 24)
      if (!b.bare) { g.fillStyle = INK; g.fillRect(x + 20, y + 9, 76, B_ROW - 18); g.fillStyle = seed <= 8 ? "#f2c230" : seed <= 16 ? "#ffffff" : "#b9b4ac"; g.fillRect(x + 25, y + 14, 66, B_ROW - 28);
        T(g, String(seed), x + 58, mid + 2, 44, 60, INK, "800"); }
      const nx = b.bare ? x + 26 : x + 106;
      if (team === "?") { T(g, "?", x + CW / 2, mid + 3, 60, 200, INK, "800"); return; }
      if (!team) return;
      g.fillStyle = tm?.col ?? "#888888"; g.fillRect(nx, y + 13, 18, B_ROW - 26);
      TL(g, team.toUpperCase(), nx + 30, mid + 3, 44, CW - (nx - x) - 44, INK, "800");
    });
    g.globalAlpha = 1;
    // the middle line; the lines under seed 8 (the weeks off end) and seed 16 (the home games end)
    g.fillStyle = INK; g.fillRect(CW - 3, B_TOP - 6, 6, 12 * B_ROW + 6);
    if (!b.bare) { g.fillRect(12, B_TOP + 8 * B_ROW - 3, CW - 12, 6); g.fillRect(CW, B_TOP + 4 * B_ROW - 3, CW - 12, 6); }
  } else {
    const hi = new Set(b.hi ?? []);
    b.rows.forEach((team, i) => {
      const seed = i + 1, y = B_TOP + i * B_ROW, mid = y + B_ROW / 2, tm = TEAMS[team];
      g.globalAlpha = b.focus && (seed < b.focus[0] || seed > b.focus[1]) ? 0.3 : 1;
      if (hi.has(seed)) { g.fillStyle = "#ffd84a"; g.fillRect(14, y + 3, BW - 28, B_ROW - 6); }
      // the seed: gold for a bye (1 to 4), white for a home game (5 to 8), grey for a road game (9 to 12)
      g.fillStyle = INK; g.fillRect(26, y + 8, 92, B_ROW - 16); g.fillStyle = seed <= 4 ? "#f2c230" : seed <= 8 ? "#ffffff" : "#b9b4ac"; g.fillRect(31, y + 13, 82, B_ROW - 26);
      T(g, String(seed), 72, mid + 2, 50, 74, INK, "800");
      if (!team) return;
      g.fillStyle = tm?.col ?? "#888888"; g.fillRect(132, y + 12, 22, B_ROW - 24);
      TL(g, team.toUpperCase(), 172, mid + 3, 54, b.sec ? 380 : 470, INK, "800");
      if (b.sec && SEC.has(team)) { g.fillStyle = "#16121a"; g.fillRect(BW - 322, y + 16, 120, B_ROW - 32); T(g, "SEC", BW - 262, mid + 2, 40, 104, "#ffd84a", "800"); }
      if (b.plain) { g.textAlign = "right"; g.font = `700 44px ${SANS}`; g.fillStyle = "#4a4450"; g.textBaseline = "middle"; g.fillText(tm?.rec ?? "", BW - 34, mid + 3); return; }
      const was = (b.base ?? COMMITTEE).indexOf(team) + 1, d = was ? was - seed : 0;
      if (!was) { g.fillStyle = "#16121a"; g.fillRect(BW - 186, y + 14, 156, B_ROW - 28); T(g, "NEW", BW - 108, mid + 2, 44, 140, "#ffd84a", "800"); }
      else if (d !== 0) { const up = d > 0, c = up ? "#1e8a46" : "#d2262a"; tri(g, BW - 150, mid, 19, up, c); g.textAlign = "left"; g.font = `800 50px ${SANS}`; g.fillStyle = c; g.textBaseline = "middle"; g.fillText(String(Math.abs(d)), BW - 122, mid + 3); }
      else { g.fillStyle = "rgba(22,18,26,0.35)"; g.fillRect(BW - 130, mid - 4, 44, 8); }
    });
    g.globalAlpha = 1;
    // the lines under seed 4 (the byes end) and seed 8 (the home games end)
    for (const k of [4, 8]) { g.fillStyle = INK; g.fillRect(14, B_TOP + k * B_ROW - 3, BW - 28, 6); }
  }
  frame(g, BW, BH, INK, 16);
});

/** a bracket spec as the football set's board face */
export const asBoard = (b: BoardSpec) => ({ key: "sb_" + b.kind + "_" + b.key + "_" + (b.hi ?? []).join(".") + (b.kind === "wins" ? "_c" + b.cut + (b.mark ?? []).join("") : "") + (b.kind !== "page" && b.kind !== "wins" && b.focus ? "_f" + b.focus.join("-") : ""), tex: () => boardTex(b) });
