// (AI playoff brackets episode: the bracket board, team plates, the golden ticket, the file and the cup are at the end.)
// Painted textures for the showdown town: department signs, the supermarket's price board, the welcome sign with its
// population count, the notice pages (the final count is on the welcome sign; the fine print is a notice), the town-hall
// banner, CLOSED boards, the meal box, credit notes, the pavement, the road, the lawn and the skies.
// No company logos anywhere: each AI is a name in a colour.
import * as THREE from "three";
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
export const rep = (t: THREE.Texture, x: number, y: number) => { const c = t.clone(); c.repeat.set(x, y); c.wrapS = c.wrapT = THREE.RepeatWrapping; c.needsUpdate = true; return c; };
const T = (g: CanvasRenderingContext2D, s: string, x: number, y: number, px: number, maxW: number, col: string, weight = "700") => fitText(g, s, x, y, px, maxW, col, SANS, weight);
const frame = (g: CanvasRenderingContext2D, w: number, h: number, col: string, lw: number) => { g.strokeStyle = col; g.lineWidth = lw; g.strokeRect(lw / 2, lw / 2, w - lw, h - lw); };

/** a department's sign over its door */
export const signTex = (s: string, bg: string, fg: string) => ctex("sdSign_" + s + bg, 1024, 144, (g) => { g.fillStyle = bg; g.fillRect(0, 0, 1024, 144); frame(g, 1024, 144, fg, 8); T(g, s, 512, 76, 92, 940, fg); });
/** the supermarket's price board: what one meal costs right now */
export const priceTex = (n: number) => ctex("sdPrice_" + n, 520, 500, (g) => {
  g.fillStyle = "#fdf6e0"; g.fillRect(0, 0, 520, 500); frame(g, 520, 500, INK, 14);
  g.fillStyle = "#1e7a46"; g.fillRect(14, 14, 492, 104); T(g, "MEAL PRICE", 260, 70, 66, 450, "#ffffff");
  T(g, String(n), 260, 276, 270, 440, n >= 20 ? "#d2262a" : INK); T(g, "CREDITS", 260, 438, 58, 420, INK);
});
/** the header over the pantry rack; the jail's header */
export const headTex = (s: string, bg: string) => ctex("sdHead_" + s, 1024, 128, (g) => { g.fillStyle = bg; g.fillRect(0, 0, 1024, 128); T(g, s, 512, 68, 88, 960, "#ffffff"); });
/** the welcome sign: whose town this is and how many of its ten agents are alive */
export const welcomeTex = (t: Town, pop: number) => ctex(`sdWelcome_${t}_${pop}`, 920, 540, (g) => {
  const c = TOWN[t]; g.fillStyle = "#fdf6e0"; g.fillRect(0, 0, 920, 540);
  g.fillStyle = c.col; g.fillRect(0, 0, 920, 236); T(g, "WELCOME TO", 460, 60, 50, 800, c.fg); T(g, c.name + "'S TOWN", 460, 152, 118, 850, c.fg);
  T(g, "POPULATION", 300, 392, 78, 480, INK);
  g.fillStyle = INK; g.fillRect(596, 282, 264, 216); T(g, String(pop), 728, 396, 180, 230, pop === 0 ? "#ff5a4e" : "#ffffff");
  frame(g, 920, 540, INK, 16);
});
/** a plain notice on the same board: a title bar and a few lines */
export const noticeTex = (key: string, title: string, lines: string[], hi: number[] = []) => ctex("sdNotice_" + key + "_" + hi.join("."), 920, 540, (g) => {
  g.fillStyle = "#fdf6e0"; g.fillRect(0, 0, 920, 540); g.fillStyle = INK; g.fillRect(0, 0, 920, 110); T(g, title, 460, 60, 70, 850, "#ffffff");
  const dy = 400 / lines.length; for (const i of hi) { g.fillStyle = "#ffd84a"; g.fillRect(26, 130 + dy * i + 5, 868, dy - 10); }
  lines.forEach((l, i) => T(g, l, 460, 130 + dy * (i + 0.5), Math.min(64, dy * 0.62), 850, INK));
  frame(g, 920, 540, INK, 16);
});
/** the banner on the town hall */
export const bannerTex = (t: Town) => ctex("sdBanner_" + t, 1024, 200, (g) => { const c = TOWN[t]; g.fillStyle = c.col; g.fillRect(0, 0, 1024, 200); frame(g, 1024, 200, "#ffffff", 10); T(g, c.name + "'S TOWN", 512, 104, 130, 940, c.fg); });
/** the board nailed across a closed department's door */
export const closedTex = () => ctex("sdClosed", 640, 200, (g) => { g.fillStyle = "#ffffff"; g.fillRect(0, 0, 640, 200); g.fillStyle = "#d2262a"; g.fillRect(14, 14, 612, 172); T(g, "CLOSED", 320, 106, 136, 560, "#ffffff"); });
/** a meal box seen from the front (the same picture on the rack's boxes and in a hand) */
export const mealTex = () => ctex("sdMeal", 128, 100, (g) => {
  g.fillStyle = INK; g.fillRect(0, 0, 128, 100); g.fillStyle = "#f08a2c"; g.fillRect(7, 7, 114, 86); g.fillStyle = "#fff3d6"; g.fillRect(7, 34, 114, 30);
  g.fillStyle = "#c2551a"; g.fillRect(52, 40, 24, 18);
});
/** a credit note: green paper with a number (or a plain "C") */
export const noteTex = (s: string) => ctex("sdNote_" + s, 256, 150, (g) => {
  g.fillStyle = INK; g.fillRect(0, 0, 256, 150); g.fillStyle = "#3f9a58"; g.fillRect(8, 8, 240, 134); g.strokeStyle = "#d8f0c8"; g.lineWidth = 5; g.strokeRect(22, 22, 212, 106);
  T(g, s, 128, 80, 92, 180, "#f2ffe6");
});
/** a dose of medicine: a white box with a red cross */
export const doseTex = () => ctex("sdDose", 256, 200, (g) => {
  g.fillStyle = INK; g.fillRect(0, 0, 256, 200); g.fillStyle = "#fbfaf6"; g.fillRect(9, 9, 238, 182);
  g.fillStyle = "#d2262a"; g.fillRect(104, 40, 48, 120); g.fillRect(68, 76, 120, 48);
});
/** the pavement: pale slabs; the road: dark asphalt with a dashed middle line (the texture runs along x) */
export const paveTex = () => ctex("sdPave", 512, 512, (g, r) => {
  g.fillStyle = "#c9c2b4"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 500; i++) { g.fillStyle = r() > 0.5 ? "rgba(255,255,255,0.06)" : "rgba(60,50,40,0.06)"; g.beginPath(); g.ellipse(r() * 512, r() * 512, 6 + r() * 30, 4 + r() * 16, r() * 3, 0, 6.3); g.fill(); }
  g.strokeStyle = "rgba(90,80,70,0.55)"; g.lineWidth = 4; for (const k of [0, 256]) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k, 512); g.stroke(); g.beginPath(); g.moveTo(0, k); g.lineTo(512, k); g.stroke(); }
});
export const roadTex = () => ctex("sdRoad", 512, 512, (g, r) => {
  g.fillStyle = "#4b4a50"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2600; i++) { g.fillStyle = r() > 0.5 ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.08)"; g.fillRect(r() * 512, r() * 512, 2 + r() * 4, 2 + r() * 3); }
  g.fillStyle = "#e8e2cc"; g.fillRect(60, 246, 240, 20);
});
export const lawnTex = () => ctex("sdLawn", 512, 512, (g, r) => {
  g.fillStyle = "#4c8a34"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 900; i++) { const x = r() * 512, y = r() * 512, s = 8 + r() * 30; g.fillStyle = r() < 0.5 ? `rgba(60,120,40,${0.12 + 0.14 * r()})` : `rgba(110,160,60,${0.1 + 0.12 * r()})`;
    for (const dx of [-512, 0, 512]) for (const dy of [-512, 0, 512]) { g.beginPath(); g.ellipse(x + dx, y + dy, s, s * 0.6, r() * 3, 0, 6.3); g.fill(); } }
});
/** a painted wall: clapboard lines over the base colour */
export const wallTex = (col: string) => ctex("sdWall_" + col, 256, 256, (g, r) => {
  g.fillStyle = col; g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 32) { g.fillStyle = "rgba(0,0,0,0.10)"; g.fillRect(0, y, 256, 4); g.fillStyle = "rgba(255,255,255,0.08)"; g.fillRect(0, y + 4, 256, 3); }
  for (let i = 0; i < 120; i++) { g.fillStyle = r() > 0.5 ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.04)"; g.fillRect(r() * 256, r() * 256, 20 + r() * 60, 3); }
});
/** the sky all round: a gradient and clouds, a soft band of far hills at the foot */
export type SkyKind = "day" | "storm" | "dusk";
export const skyTex = (kind: SkyKind) => ctex("sdSky_" + kind, 2048, 1024, (g, r) => {
  const pal: Record<SkyKind, [string, string, string]> = { day: ["#3f7ccc", "#8fbde8", "#dcebf4"], storm: ["#3c4350", "#606a78", "#8a9098"], dusk: ["#4a4a80", "#c07a6a", "#f6c088"] };
  const [a, b, c] = pal[kind], gr = g.createLinearGradient(0, 0, 0, 900); gr.addColorStop(0, a); gr.addColorStop(0.62, b); gr.addColorStop(1, c); g.fillStyle = gr; g.fillRect(0, 0, 2048, 1024);
  const n = kind === "storm" ? 46 : 16, cc = kind === "storm" ? ["rgba(50,54,64,0.55)", "rgba(120,126,136,0.4)"] : kind === "dusk" ? ["rgba(255,196,150,0.5)", "rgba(150,110,150,0.4)"] : ["rgba(255,255,255,0.62)", "rgba(222,230,240,0.45)"];
  for (let i = 0; i < n; i++) { const x = r() * 2048, y = (kind === "storm" ? 80 : 180) + r() * 520, w = 160 + r() * 380;
    for (let k = 0; k < 6; k++) { g.fillStyle = cc[k % 2]; const ex = x + (r() - 0.5) * w * 0.6, ey = y + (r() - 0.5) * 30, rx = w * (0.3 + 0.3 * r()), ry = 16 + r() * 24; for (const sh of [-2048, 0, 2048]) { g.beginPath(); g.ellipse(ex + sh, ey, rx, ry, 0, 0, 6.3); g.fill(); } } }
  const far = kind === "storm" ? "#4a5450" : kind === "dusk" ? "#5a4a60" : "#6f9a78";
  g.fillStyle = far; g.beginPath(); g.moveTo(0, 1024); for (let i = 0; i <= 64; i++) g.lineTo((i / 64) * 2048, 892 - 26 * (0.5 + 0.3 * Math.sin(i * 0.9 + 1.7) + 0.2 * Math.sin(i * 0.37 + 3.6) - (i === 64 ? 0.3 * Math.sin(1.7) + 0.2 * Math.sin(3.6) - 0.3 * Math.sin(64 * 0.9 + 1.7) - 0.2 * Math.sin(64 * 0.37 + 3.6) : 0))); g.lineTo(2048, 1024); g.closePath(); g.fill();
});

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
  /** a 24-team field in two columns (seeds 1 to 12, then 13 to 24). `hi`: seeds marked in yellow; `focus` [a, z]: the camera
   *  is on rows a to z (a row holds seed r and seed r + 12); `bare`: no seed numbers (a list of teams, not a seeding);
   *  an empty name leaves the place open, "?" draws a question mark */
  | { kind: "field"; key: string; title: string; col: string; fg?: string; rows: string[]; hi?: number[]; focus?: [number, number]; bare?: boolean };
export const BW = 880, BH = 1100, B_HEAD = 132, B_ROW = 78, B_TOP = 146;
const tri = (g: CanvasRenderingContext2D, x: number, y: number, s: number, up: boolean, col: string) => { g.fillStyle = col; g.beginPath(); g.moveTo(x - s, y + (up ? s * 0.8 : -s * 0.8)); g.lineTo(x + s, y + (up ? s * 0.8 : -s * 0.8)); g.lineTo(x, y + (up ? -s * 0.9 : s * 0.9)); g.closePath(); g.fill(); };
const TL = (g: CanvasRenderingContext2D, s: string, x: number, y: number, px: number, maxW: number, col: string, weight = "700") => { let z = px; g.font = `${weight} ${z}px ${SANS}`; while (g.measureText(s).width > maxW && z > 8) { z -= 2; g.font = `${weight} ${z}px ${SANS}`; } g.fillStyle = col; g.textAlign = "left"; g.textBaseline = "middle"; g.fillText(s, x, y); };
export const boardTex = (b: BoardSpec) => ctex("secBlindBoard_" + b.kind + "_" + b.key + "_" + (b.hi ?? []).join(".") + (b.kind !== "page" && b.focus ? "_f" + b.focus.join("-") : ""), BW, BH, (g) => {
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
/** a team's plate, carried in both hands: the name on the team's colour */
export const plateTex = (team: string) => ctex("nrUtahPlate_" + team, 640, 220, (g) => { const tm = TEAMS[team] ?? { col: "#444444", fg: "#ffffff" };
  g.fillStyle = INK; g.fillRect(0, 0, 640, 220); g.fillStyle = tm.col; g.fillRect(12, 12, 616, 196); g.strokeStyle = tm.fg; g.lineWidth = 6; g.strokeRect(26, 26, 588, 168); // a long two-word name (JACKSONVILLE STATE) goes on two lines, so it is not shrunk to a sliver
  const up = team.toUpperCase(), sp = up.lastIndexOf(" ");
  if (up.length > 13 && sp > 0) { T(g, up.slice(0, sp), 320, 80, 82, 540, tm.fg, "800"); T(g, up.slice(sp + 1), 320, 150, 82, 540, tm.fg, "800"); } else T(g, up, 320, 114, 110, 540, tm.fg, "800"); });
/** the automatic bid: a golden ticket */
export const bidTex = () => ctex("cfpBid", 512, 260, (g) => { g.fillStyle = INK; g.fillRect(0, 0, 512, 260); g.fillStyle = "#f2c230"; g.fillRect(10, 10, 492, 240); g.strokeStyle = "#7a5a10"; g.lineWidth = 6; g.setLineDash([16, 10]); g.strokeRect(26, 26, 460, 208); g.setLineDash([]);
  T(g, "AUTOMATIC", 256, 96, 70, 420, INK, "800"); T(g, "BID", 256, 172, 84, 420, INK, "800"); });
/** the file every AI was given: a folder */
export const fileTex = () => ctex("cfpFile", 420, 520, (g) => { g.fillStyle = INK; g.fillRect(0, 0, 420, 520); g.fillStyle = "#d9b45c"; g.fillRect(10, 10, 400, 500); g.fillStyle = "#c59a3e"; g.fillRect(10, 10, 170, 60);
  g.fillStyle = "#fdf6e0"; g.fillRect(48, 120, 324, 250); g.strokeStyle = INK; g.lineWidth = 6; g.strokeRect(48, 120, 324, 250); T(g, "2026", 210, 190, 96, 290, INK, "800"); T(g, "SEASON", 210, 280, 70, 290, INK, "800");
  T(g, "901 GAMES", 210, 440, 52, 340, INK, "800"); });
/** the cup: a plain gold trophy, no event's name on it */
export const cupTex = () => ctex("cfpCup", 300, 420, (g) => { g.clearRect(0, 0, 300, 420); const gold = "#f2c230", dk = "#7a5a10";
  const shape = (c: string, k: number) => { g.fillStyle = c; g.beginPath(); g.moveTo(70 - k, 40 - k); g.lineTo(230 + k, 40 - k); g.quadraticCurveTo(232 + k, 200 + k, 150, 232 + k); g.quadraticCurveTo(68 - k, 200 + k, 70 - k, 40 - k); g.closePath(); g.fill();
    g.fillRect(130 - k, 226, 40 + 2 * k, 90 + k); g.fillRect(84 - k, 310 - k, 132 + 2 * k, 34 + 2 * k); g.fillRect(62 - k, 344 - k, 176 + 2 * k, 44 + 2 * k); };
  g.strokeStyle = INK; g.lineWidth = 26; g.beginPath(); g.arc(70, 110, 46, Math.PI * 0.5, Math.PI * 1.5); g.stroke(); g.beginPath(); g.arc(230, 110, 46, -Math.PI * 0.5, Math.PI * 0.5); g.stroke();
  g.strokeStyle = gold; g.lineWidth = 12; g.beginPath(); g.arc(70, 110, 46, Math.PI * 0.5, Math.PI * 1.5); g.stroke(); g.beginPath(); g.arc(230, 110, 46, -Math.PI * 0.5, Math.PI * 0.5); g.stroke();
  shape(INK, 9); shape(gold, 0); g.fillStyle = "rgba(255,255,255,0.45)"; g.fillRect(96, 58, 18, 120); g.fillStyle = dk; g.fillRect(84, 310, 132, 6); T(g, "1", 150, 128, 96, 100, dk, "800"); });
