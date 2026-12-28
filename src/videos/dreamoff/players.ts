// The dream offenses' players: the team each one plays for in this video, his college number, skin tone. Plain players in team
// colors with their numbers, no logos, no likeness (Daniel, Dec 10 2026). USC's rows are gold on the boards, because its red and
// Alabama's are nearly the same.
import { teamKit } from "../shared/teams";
type Man = { full: string; label: string; team: string; num: number; skin?: string; col?: string };
const m = (full: string, label: string, team: string, num: number, skin?: string): Man => ({ full, label, team, num, skin });
const GOLD = "#ffc72c";
export const MEN = {
  lamarU: { ...m("Lamar Jackson", "LAMAR, USC", "USC", 8, "brown"), col: GOLD }, vickA: m("Michael Vick", "VICK, BAMA", "Alabama", 7, "brown"),
  vickU: { ...m("Michael Vick", "VICK, USC", "USC", 7, "brown"), col: GOLD }, lamarA: m("Lamar Jackson", "LAMAR, BAMA", "Alabama", 8, "brown"),
  leinart: { ...m("Matt Leinart", "LEINART, USC", "USC", 11), col: GOLD }, jones: m("Mac Jones", "JONES, BAMA", "Alabama", 10),
  bush: { ...m("Reggie Bush", "BUSH", "USC", 5, "brown"), col: GOLD }, white: { ...m("LenDale White", "WHITE", "USC", 21, "brown"), col: GOLD },
  smith: m("DeVonta Smith", "SMITH", "Alabama", 6, "dark"), najee: m("Najee Harris", "HARRIS", "Alabama", 22, "dark"),
  dawg: m("a Georgia defender", "GEORGIA", "Georgia", 99, "dark"), dawg2: m("a Georgia defender", "GEORGIA", "Georgia", 17, "brown"),
} as const;
export type Name = keyof typeof MEN;
export const who = (n: Name) => { const p: Man = MEN[n]; return `player@${p.team}:${p.num}${p.skin ? ":" + p.skin : ""}`; };
export const colOf = (n: Name): string => { const p: Man = MEN[n]; return p.col ?? teamKit(p.team).col; };
