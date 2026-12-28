// The 16 players of the "most electrifying" bracket: college team, college number, skin tone. Plain players in team colors
// with their numbers, no logos, no likeness (Daniel, Dec 10 2026). The table: experiments/cfp/electric-16/electrifying.csv.
import { teamKit } from "../shared/teams";
type Man = { full: string; label: string; team: string; num: number; skin?: string };
const m = (full: string, label: string, team: string, num: number, skin?: string): Man => ({ full, label, team, num, skin });
export const MEN = {
  bush: m("Reggie Bush", "BUSH", "USC", 5, "brown"), barry: m("Barry Sanders", "BARRY", "Oklahoma State", 21, "dark"), bo: m("Bo Jackson", "BO", "Auburn", 34, "dark"), mcf: m("Darren McFadden", "McFADDEN", "Arkansas", 5, "dark"),
  manziel: m("Johnny Manziel", "MANZIEL", "Texas A&M", 2), lamar: m("Lamar Jackson", "LAMAR", "Louisville", 8, "brown"), vick: m("Michael Vick", "VICK", "Virginia Tech", 7, "brown"), young: m("Vince Young", "YOUNG", "Texas", 10, "dark"),
  austin: m("Tavon Austin", "AUSTIN", "West Virginia", 1, "brown"), rocket: m("Rocket Ismail", "ROCKET", "Notre Dame", 25, "dark"), moss: m("Randy Moss", "MOSS", "Marshall", 88, "brown"), smith: m("DeVonta Smith", "SMITH", "Alabama", 6, "dark"),
  deion: m("Deion Sanders", "DEION", "Florida State", 2, "dark"), hester: m("Devin Hester", "HESTER", "Miami", 4, "dark"), badger: m("Tyrann Mathieu", "MATHIEU", "LSU", 7, "brown"), hunter: m("Travis Hunter", "HUNTER", "Colorado", 12, "brown"),
} as const;
export type Name = keyof typeof MEN;
export const who = (n: Name) => { const p: Man = MEN[n]; return `player@${p.team}:${p.num}${p.skin ? ":" + p.skin : ""}`; };
export const colOf = (n: Name) => teamKit(MEN[n].team).col;
