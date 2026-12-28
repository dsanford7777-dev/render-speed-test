// This video's own board face (880 x 1100): a model's ranking of the ten conferences. Plain type, plain colours, no logos.
import { ctex } from "../bridge/paint";
import type { Board } from "../seclongfb/paint";
const SANS = "'DejaVu Sans', 'Liberation Sans', Arial, sans-serif", INK = "#16121a";
/** a colour per conference (ours, not the conferences' own) and its short name on a board */
export const CONF: Record<string, { col: string; s: string }> = {
  "SEC": { col: "#1f3f77", s: "SEC" }, "Big 12": { col: "#b3261e", s: "BIG 12" }, "Big Ten": { col: "#1779ba", s: "BIG TEN" }, "ACC": { col: "#1d7a4a", s: "ACC" },
  "Mountain West": { col: "#6a3fa0", s: "MOUNTAIN WEST" }, "Pac-12": { col: "#9a6a10", s: "PAC-12" }, "American": { col: "#0e7c86", s: "AMERICAN" },
  "Sun Belt": { col: "#b45309", s: "SUN BELT" }, "MAC": { col: "#4a5a68", s: "MAC" }, "Conference USA": { col: "#7a3b2a", s: "CONFERENCE USA" },
};
/** `list`: the conferences, 1 at the top; `hi`: places marked in yellow; `n`: how many are up (counted from the top) */
export const ranking = (key: string, title: string, col: string, list: string[], hi: number[] = [], n = 10): Board => ({ key: `cr${key}${hi.join(".")}_${n}`,
  tex: () => ctex(`confRank_${key}_${hi.join(".")}_${n}`, 880, 1100, (g) => {
    const fit = (s: string, px: number, w: number) => { let z = px; g.font = `800 ${z}px ${SANS}`; while (g.measureText(s).width > w && z > 12) { z -= 2; g.font = `800 ${z}px ${SANS}`; } };
    g.fillStyle = "#fdf6e0"; g.fillRect(0, 0, 880, 1100); g.fillStyle = col; g.fillRect(0, 0, 880, 140);
    g.fillStyle = "#ffffff"; g.textAlign = "center"; g.textBaseline = "middle"; fit(title, 84, 800); g.fillText(title, 440, 76);
    list.slice(0, n).forEach((c, i) => { const y = 154 + i * 92, m = y + 46;
      if (hi.includes(i + 1)) { g.fillStyle = "#ffd84a"; g.fillRect(18, y + 2, 844, 88); }
      g.fillStyle = INK; g.fillRect(30, y + 10, 100, 72); g.fillStyle = "#ffffff"; g.textAlign = "center"; fit(String(i + 1), 54, 84); g.fillText(String(i + 1), 80, m + 3);
      g.fillStyle = CONF[c].col; g.fillRect(146, y + 12, 26, 68);
      g.fillStyle = INK; g.textAlign = "left"; fit(CONF[c].s, 62, 660); g.fillText(CONF[c].s, 194, m + 4); });
    g.strokeStyle = INK; g.lineWidth = 16; g.strokeRect(8, 8, 864, 1084); }) });
