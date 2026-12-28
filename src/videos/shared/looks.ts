// Real people and real teams in our own cartoon style (Daniel, Dec 10 2026): "When we are talking about a person can we
// make the character that is shown somewhat look like the person and the colors of the team? Maybe even the logo not an
// exact logo but similar?" The rule he approved:
//   - TEAM COLOURS on shirts, caps, flags and signs (teams.ts: ESPN's own colours).
//   - A LOOSE RESEMBLANCE of the person in the town's toon style: skin tone, hair (colour, full / short / balding / bald),
//     facial hair, glasses, build, and one signature item (a visor, a cap, a headset). Never a close likeness: no photo,
//     no traced face, no caricature of a feature. Each look is written in words in people.ts, checked against public photos.
//   - NO LOGOS and nothing close to one: a team is its plain initials in our own type on its colours (teams.ts `letters`).
// Any episode's world can use these: `cast("coach:Scalley")`, `cast("coach@Utah")`, `cast("player:Dampier")`,
// `cast("fan:Utah:3")` each return { o, seed, key } in the shape the kits' OUT tables use, so a kit needs one line:
//     const w = OUT[q0.who] ?? cast(q0.who) ?? OUT.man;
// Preview: composition "LooksSheet" (src/videos/looks/LooksSheet.tsx).
import type { Outfit } from "../bridge/toon";
import { teamKit, TeamKit } from "./teams";
import { PEOPLE, Person } from "./people";

/** skin tones, light to dark (the toon's own flat colours, not sampled from anyone's photo) */
export const SKIN_TONE = { light: "#f4d8ba", fair: "#f0d2b0", tan: "#e2b48c", olive: "#c99a6c", brown: "#a87048", dark: "#7c5034" } as const;
export const HAIR_COL = { black: "#1a1414", dark: "#3a2a20", brown: "#5a3a24", sandy: "#a8834a", blond: "#c9a050", red: "#a8522a", grey: "#8a8480", silver: "#c8c4bc", white: "#e8e4dc" } as const;
export type Look = {
  skin: keyof typeof SKIN_TONE;
  /** full = a full head of hair; short = cropped close, a high hairline; balding = hair at the sides only; bald = none */
  hair: "full" | "short" | "balding" | "bald"; hairCol: keyof typeof HAIR_COL;
  face?: "moustache" | "goatee" | "beard"; faceCol?: keyof typeof HAIR_COL;
  glasses?: boolean; build?: "stout";
  /** what he is usually seen in on the sideline: a team cap, a visor, or bare-headed */
  wears?: "cap" | "visor" | "none" | "felt";
  /** wears "felt": the color of a plain brimmed felt hat (no pattern, no team mark) */
  felt?: string;
};
const DEFAULT_LOOK: Look = { skin: "fair", hair: "short", hairCol: "brown", wears: "cap" };

const lum = (h: string) => { const n = parseInt(h.slice(1), 16), c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => { const x = v / 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
const contrast = (a: string, b: string) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
/** the trim colour that shows on the team's main colour: its second colour when it reads, else its text colour */
const trim = (t: TeamKit) => (contrast(t.col, t.alt) >= 1.8 ? t.alt : t.fg);

/** the head: hair or no hair, what is worn on it, the face */
const head = (lk: Look, t: TeamKit, hat: "cap" | "visor" | "none" | "felt"): Partial<Outfit> => {
  const hair = HAIR_COL[lk.hairCol], fc = HAIR_COL[lk.faceCol ?? lk.hairCol], o: Partial<Outfit> = { skin: SKIN_TONE[lk.skin], hair, noDrop: true };
  if (hat === "cap") { o.hat = "cap"; o.cap = t.col; o.capMark = t.letters; o.markCol = t.fg; o.browLow = true; }
  else if (hat === "felt") { o.hat = "fedora"; o.cap = lk.felt ?? "#8d8a86"; o.browLow = true; }
  else if (hat === "visor" && lk.hair !== "bald" && lk.hair !== "balding") { o.hat = "sunvisor"; o.cap = lum(t.col) > 0.6 ? t.col : "#f6f3ec"; o.browLow = true; o.noParting = true; }
  else if (lk.hair === "bald") o.hat = null;
  else if (lk.hair === "balding") o.hat = "balding";
  else { o.hat = "hair"; if (lk.hair === "short") { o.hairTop = 0.3; o.noParting = true; o.browY = 17; } }
  if (lk.face === "moustache") o.moustache = fc; else if (lk.face === "goatee") { o.goatee = fc; o.moustache = fc; } else if (lk.face === "beard") { o.beard = fc; o.beardNoPatch = true; o.beardShort = true; }
  if (lk.glasses) o.glasses = true;
  if (lk.build) o.build = lk.build;
  return o;
};

export type CoachOpts = { /** on the sideline: the headset on (default off: at a desk, a podium, a press conference) */ headset?: boolean; /** override what is on his head */ wears?: "cap" | "visor" | "none"; /** a whistle round the neck (practice) */ whistle?: boolean };
/** a coach: a polo in the team's colour with a collar in its second colour, the team's initials on the chest and the cap */
export const coachOutfit = (team: string, look: Look = DEFAULT_LOOK, opts: CoachOpts = {}): Outfit => {
  const t = teamKit(team), tr = trim(t);
  return { jacket: t.col, pants: "#b9a57e", boots: "#f4f1ea", collar: tr, chest: t.letters, markCol: t.fg, sleeve: undefined, buttons: tr,
    ...head(look, t, opts.wears ?? look.wears ?? "cap"), ...(opts.headset ? { headset: "#2c2c34" } : {}), ...(opts.whistle ? { whistle: tr } : {}) };
};
/** a player: the team's jersey with his number across the chest and the back; `helmet` puts the helmet on (the face shows through the mask) */
export const playerOutfit = (team: string, num: string | number, look: Look = { ...DEFAULT_LOOK, wears: "none" }, helmet = false): Outfit => {
  const t = teamKit(team), tr = trim(t), h = head(look, t, "none");
  return { jacket: t.col, pants: lum(t.col) > 0.5 ? "#3a3f52" : "#e8e4dc", boots: "#2a2420", chest: String(num), chestBig: true, markCol: t.fg, buttons: tr,
    ...h, ...(helmet ? { hat: "helmet", cap: t.col, band: tr, mask: "#9aa0a8", markCol: t.fg, browLow: true } : {}) };
};
/** a fan: the team's colour, its initials on a cap; `v` varies skin, hair and build so a crowd is not one person */
export const fanOutfit = (team: string, v = 0): Outfit => {
  const skins = Object.keys(SKIN_TONE) as (keyof typeof SKIN_TONE)[], hairs = ["dark", "brown", "black", "blond", "grey", "red"] as (keyof typeof HAIR_COL)[];
  const lk: Look = { skin: skins[(v * 5 + 1) % skins.length], hair: v % 4 === 3 ? "short" : "full", hairCol: hairs[(v * 3) % hairs.length], build: v % 5 === 2 ? "stout" : undefined, face: v % 6 === 4 ? "beard" : undefined };
  const t = teamKit(team), cap = v % 3 !== 1;
  return { jacket: t.col, pants: "#3a3f52", boots: "#4a3426", chest: cap ? undefined : t.letters, markCol: t.fg, collar: v % 2 ? trim(t) : undefined, buttons: trim(t), ...head(lk, t, cap ? "cap" : "none") };
};

const seedOf = (s: string) => { let h = 7; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 9973; return 1000 + h; };
/** a person in people.ts by key (last name, or "First Last" where two share one) */
export const person = (key: string): Person | undefined => PEOPLE[key] ?? Object.values(PEOPLE).find((p) => p.full === key);
export type Cast = { o: Outfit; seed: number; key: string };
/** who -> outfit, for a kit's world. Forms:
 *    "coach:Scalley"            the person in people.ts, in his team's colours (add ":headset" on the sideline)
 *    "coach:Rivers@NC State"    the same person in another team's colours (a hire: his new school)
 *    "coach@Utah"               the team's head coach if people.ts has him, else a plain coach in the team's colours
 *    "player:Dampier"           the player in his jersey (add ":helmet" for the helmet)
 *    "player@Utah:7"            a plain player of the team with that number (add a skin tone: "player@Utah:7:brown")
 *    "fan@Utah:3"               a fan of the team (the number varies the person)
 *  Returns null for anything else, so a kit can fall back to its own table. */
export const cast = (who: string): Cast | null => {
  const m = /^(coach|player|fan)(?::([^@:]+))?(?:@([^:]+))?((?::[\w-]+)*)$/.exec(who); if (!m) return null;
  const [, role, name, at, tail] = m, flags = tail.split(":").filter(Boolean);
  if (role === "fan") { if (!at) return null; const v = Number(flags[0] ?? 0) || 0; return { o: fanOutfit(at, v), seed: seedOf(who), key: who }; }
  // "coach@Utah" finds the team's coach; "player@Utah:22" is always a plain player with that number
  const p = name ? person(name) : role === "coach" ? Object.values(PEOPLE).find((q) => q.role === "coach" && q.team === at) : undefined;
  if (name && !p) return null;
  const team = at ?? p?.team; if (!team) return null;
  const seed = seedOf(p ? p.full : who);
  if (role === "coach") return { o: coachOutfit(team, p?.look, { headset: flags.includes("headset"), whistle: flags.includes("whistle"), wears: flags.includes("nohat") ? "none" : undefined }), seed, key: who };
  const num = p?.num ?? flags.find((f) => /^\d+$/.test(f)) ?? "1";
  // a plain player can carry a skin tone (":tan", ":olive", ":brown", ":dark"), so a team is not one face three times
  const skin = p ? undefined : (flags.find((f) => f in SKIN_TONE) as Look["skin"] | undefined);
  return { o: playerOutfit(team, num, skin ? { skin, hair: "short", hairCol: "black" } : p?.look, flags.includes("helmet")), seed, key: who };
};
