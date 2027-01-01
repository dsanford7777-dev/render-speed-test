// The undefeated-champions video's board faces (880 x 1100, the football set's board): a score (two teams, who coached each, the
// points) and a table of teams (a plate in the team's colour, a value at the right). Plain type on team colours; no logos.
import { ctex } from "../bridge/paint";
import { teamKit } from "../shared/teams";
import { AI_COL, AI_NAME, Board } from "../seclongfb/paint";

const SANS = "'DejaVu Sans', 'Liberation Sans', Arial, sans-serif";
const INK = "#16121a", PAPER = "#fdf6e0", HI = "#ffd23a";
type G = CanvasRenderingContext2D;
const fit = (g: G, s: string, px: number, maxW: number, weight = 900) => { let z = px; g.font = `${weight} ${z}px ${SANS}`; while (g.measureText(s).width > maxW && z > 18) { z -= 2; g.font = `${weight} ${z}px ${SANS}`; } return z; };
const frame = (g: G, title: string, col: string) => {
  g.fillStyle = PAPER; g.fillRect(0, 0, 880, 1100); g.fillStyle = col; g.fillRect(0, 0, 880, 170);
  g.fillStyle = "#ffffff"; g.textAlign = "center"; g.textBaseline = "middle"; fit(g, title, 84, 800); g.fillText(title, 440, 90);
  g.strokeStyle = INK; g.lineWidth = 16; g.strokeRect(8, 8, 864, 1084); };

export type Side = { /** with its year: "2018 Clemson" */ team: string; ai: string };
/** the score: a row a team (null points = not played yet); `hi`: the row marked; `note`: the line under the rows */
export const score = (a: Side, b: Side, pts: [number, number] | null, note: string, hi: number, title: string): Board => {
  const key = `${a.team}${b.team}${pts}-${note}-${hi}-${title}`;
  return { key: "usc" + key, tex: () => ctex("undefScore_" + key, 880, 1100, (g) => { frame(g, title, INK);
    [a, b].forEach((r, i) => { const t = teamKit(r.team), y = 215 + i * 345, [yr, ...nm] = r.team.split(" "), label = nm.join(" ").toUpperCase(), p = pts ? String(pts[i]) : "";
      if (i === hi) { g.fillStyle = HI; g.fillRect(22, y - 14, 836, 330); }
      g.fillStyle = t.col; g.fillRect(40, y, 800, 300); g.fillStyle = t.alt === t.col ? t.fg : t.alt; g.fillRect(40, y + 272, 800, 28);
      let w = 0; g.fillStyle = t.fg; g.textBaseline = "middle";
      if (p) { g.font = `900 190px ${SANS}`; w = g.measureText(p).width; g.textAlign = "right"; g.fillText(p, 815, y + 145); }
      const room = (w ? 815 - w - 40 : 810) - 70;
      g.textAlign = "left"; g.font = `900 50px ${SANS}`; g.fillText(yr, 70, y + 44); fit(g, label, 92, room); g.fillText(label, 70, y + 116);
      const ai = AI_NAME[r.ai], z = fit(g, ai, 50, room - 50), aw = g.measureText(ai).width; g.fillStyle = AI_COL[r.ai]; g.fillRect(70, y + 172, aw + 44, 80); g.strokeStyle = "#ffffff"; g.lineWidth = 5; g.strokeRect(70, y + 172, aw + 44, 80);
      g.fillStyle = "#ffffff"; g.font = `900 ${z}px ${SANS}`; g.fillText(ai, 92, y + 214); });
    g.fillStyle = INK; g.textAlign = "center"; g.textBaseline = "middle"; fit(g, note, 96, 780); g.fillText(note, 440, 1000); }) };
};

/** a row of a table: the team, its value; `ai`: the value is an AI's name on its colour; `x`: that many red crosses (losses) */
export type Row = { team: string; v?: string; ai?: string; x?: number; dim?: boolean };
export const table = (title: string, rows: Row[], hi: string[] = [], col = INK): Board => {
  const key = title + "-" + rows.map((r) => `${r.team}${r.v ?? ""}${r.ai ?? ""}${r.x ?? ""}${r.dim ? "d" : ""}`).join(".") + "-" + hi.join(".");
  return { key: "utb" + key, tex: () => ctex("undefTable_" + key, 880, 1100, (g) => { frame(g, title, col);
    const n = rows.length, dy = Math.min(n < 4 ? 250 : 170, 900 / n), y0 = 182 + (904 - dy * n) / 2, h = dy - 14;
    rows.forEach((r, i) => { if (!r.team) return; const t = teamKit(r.team), y = y0 + i * dy, m = y + dy / 2 + 3;
      if (hi.includes(r.team)) { g.fillStyle = HI; g.fillRect(20, y, 840, dy); }
      g.globalAlpha = r.dim ? 0.35 : 1;
      const label = r.team.toUpperCase(); g.fillStyle = t.col; g.fillRect(34, y + 7, 530, h); g.fillStyle = t.alt === t.col ? t.fg : t.alt; g.fillRect(34, y + 7, 14, h);
      g.fillStyle = t.fg; g.textAlign = "left"; g.textBaseline = "middle"; fit(g, label, Math.min(66, h * 0.6), 484); g.fillText(label, 64, m);
      g.textAlign = "center";
      if (r.ai) { g.fillStyle = AI_COL[r.ai]; g.fillRect(580, y + 7, 266, h); g.fillStyle = "#ffffff"; fit(g, AI_NAME[r.ai], Math.min(60, h * 0.56), 236); g.fillText(AI_NAME[r.ai], 713, m); }
      else if (r.x) { const s = Math.min(26, h * 0.27); g.strokeStyle = "#d2262a"; g.lineWidth = 15; for (let k = 0; k < r.x; k++) { const cx = 713 + (k - (r.x - 1) / 2) * 84; g.beginPath(); g.moveTo(cx - s, m - s); g.lineTo(cx + s, m + s); g.moveTo(cx + s, m - s); g.lineTo(cx - s, m + s); g.stroke(); } }
      else if (r.v) { g.fillStyle = INK; fit(g, r.v, Math.min(96, h * 0.74), 262); g.fillText(r.v, 713, m); }
      g.globalAlpha = 1; }); }) };
};
