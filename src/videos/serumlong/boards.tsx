// The Serum Run long-form's 2D boards: the house factories (say / num / checks) and one map board drawn here (the relay
// route from the railhead at Nenana to Nome, with the legs this story is about). Every number on a board is in the
// narration at that moment. Board rules (checklist): nothing cut by the frame edge (80 px margin), rows under ~30
// characters at size 76-84, content above the captions (y < 800); boards right after a subscribe ask keep left of
// x ~1400; map dots sit on land (checked against the shore line below).
import React from "react";
import { C, G, Paper, At, T, pop, k, ease } from "../pigwarlong/kit";
import { Mv } from "../hertzlong/boards";
import { say, num, checks } from "../frozenlong/boards";
import { TOWNS, SHORE, YUKON } from "../serum/spaint";

const RED = C.red, INK = C.ink, GOLD = "#c98a20", BLUE = "#2a5a9a";
type Cue = number | [number, string];
const at = (cue: Cue | undefined, c: G["c"], lead = 2) => cue === undefined ? 0 : typeof cue === "number" ? cue : Math.max(0, c(cue[0], cue[1]) - lead);

// ---------------- the map ----------------
const MW = 1760, MH = 900, MX = 80, MY = 40;
/** lon / lat to board pixels (the map's frame: 167..148.4 W, 65.55..62.9 N) */
const idx = (n: string) => TOWNS.findIndex((t) => t.n === n);
type Leg = { from: string; to: string; col: string; label?: string; cue?: Cue; w?: number; at?: [number, number] };
/** the whole route, and Norton Sound close up (lon west, lon east, lat north, lat south) */
const ROUTE: [number, number, number, number] = [167, 148.4, 65.55, 62.9], SOUND: [number, number, number, number] = [166.4, 160.2, 65.2, 63.5];
/** the map with the relay line drawn in as the shot plays; optional legs in colour, labels, an inset of Seppala's plan */
const map = (o: { frame?: [number, number, number, number]; legs?: Leg[]; draw?: number; towns?: string[]; plan?: Cue; shortcut?: Cue; m?: number; tag?: { s: string; cue?: Cue; x: number; y: number; col?: string } } = {}): React.FC<G> => ({ t, d, c }) => {
  const F = o.frame ?? ROUTE, xy = (lon: number, lat: number): [number, number] => [MX + ((F[0] - lon) / (F[0] - F[1])) * MW, MY + ((F[2] - lat) / (F[2] - F[3])) * MH];
  const line = (a: number, b: number) => TOWNS.slice(a, b + 1).map((q) => xy(q.lon, q.lat).join(",")).join(" "), inMap = ([x, y]: [number, number]) => x > 60 && x < 1860 && y > 40 && y < 960;
  const draw = ease(k(t, 0, o.draw ?? 40)), all = TOWNS.map((q) => xy(q.lon, q.lat));
  let L = 0; const seg = all.slice(1).map((p, i) => { const q = all[i], l = Math.hypot(p[0] - q[0], p[1] - q[1]); L += l; return l; }); void seg;
  const shown = o.towns ?? TOWNS.filter((q) => q.show).map((q) => q.n);
  return (
    <Paper tone="#e8dcc0"><Mv t={t} d={d} m={o.m ?? 1}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", left: 0, top: 0 }}>
        <polygon points={[...SHORE.map(([lo, la]) => xy(lo, la).join(",")), `0,1080`, `0,0`].join(" ")} fill="#8fb6cc" />
        <polyline points={SHORE.map(([lo, la]) => xy(lo, la).join(",")).join(" ")} fill="none" stroke="#4a6a80" strokeWidth={6} />
        <polyline points={YUKON.map(([lo, la]) => xy(lo, la).join(",")).join(" ")} fill="none" stroke="#6a9ab4" strokeWidth={10} />
        <text x={xy(163.7, 63.86)[0]} y={xy(163.7, 63.86)[1]} fontFamily="Montserrat" fontWeight={900} fontSize={44} fill="#2a4a62" textAnchor="middle">NORTON SOUND</text>
        {inMap(xy(153.9, 65.36)) ? <text x={xy(153.9, 65.36)[0]} y={xy(153.9, 65.36)[1]} fontFamily="Montserrat" fontWeight={800} fontSize={34} fill="#2a5a7a" textAnchor="middle">YUKON RIVER</text> : null}
        {/* the relay line, drawn on from the railhead */}
        <polyline points={line(0, TOWNS.length - 1)} fill="none" stroke={RED} strokeWidth={12} strokeDasharray="30 18" strokeLinecap="round" pathLength={1000} strokeDashoffset={0} style={{ opacity: 0.85 }} clipPath={`inset(0 ${(1 - draw) * 100}% 0 0)`} />
        {/* the shortcut across the ice vs the way round the shore */}
        {o.shortcut !== undefined ? (() => { const a = xy(161.18, 64.36), b = xy(162.1, 64.73), r = [xy(161.2, 64.6), xy(161.15, 64.94), xy(161.6, 64.8)].map((p) => p.join(",")).join(" "), u = ease(k(t, at(o.shortcut, c), 20));
          return <g><polyline points={`${a.join(",")} ${r} ${b.join(",")}`} fill="none" stroke={INK} strokeWidth={8} strokeDasharray="10 14" style={{ opacity: 0.7 }} />
            <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * u} y2={a[1] + (b[1] - a[1]) * u} stroke={GOLD} strokeWidth={18} strokeLinecap="round" /></g>; })() : null}
        {(o.legs ?? []).map((g, i) => { const u = ease(k(t, at(g.cue, c), 22)), a = idx(g.from), b = idx(g.to), pts = (a <= b ? TOWNS.slice(a, b + 1) : TOWNS.slice(b, a + 1).reverse()).map((q) => xy(q.lon, q.lat));
          let tot = 0; for (let j = 1; j < pts.length; j++) tot += Math.hypot(pts[j][0] - pts[j - 1][0], pts[j][1] - pts[j - 1][1]);
          return <polyline key={i} points={pts.map((p) => p.join(",")).join(" ")} fill="none" stroke={g.col} strokeWidth={g.w ?? 22} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={`${tot} ${tot}`} strokeDashoffset={tot * (1 - u)} />; })}
        {TOWNS.map((q, i) => { const [x, y] = all[i], big = shown.includes(q.n); return <circle key={q.n} cx={x} cy={y} r={big ? 14 : 8} fill={INK} />; })}
      </svg>
      {TOWNS.filter((q) => shown.includes(q.n) && inMap(xy(q.lon, q.lat))).map((q, i) => { const [x, y] = xy(q.lon, q.lat), up = q.n === "Shaktoolik" || q.n === "Golovin" ? 58 : -52, dx = q.n === "Nome" ? 70 : q.n === "Nenana" ? -60 : q.n === "Bluff" ? 30 : 0;
        return <At key={q.n} x={x + dx} y={y + up} s={pop(t, 4 + i * 2)}><T size={40} col={INK}>{q.n === "Isaac's Point" ? "ISAAC'S PT." : q.n.toUpperCase()}</T></At>; })}
      {(o.legs ?? []).filter((g) => g.label).map((g, i) => { const a = xy(TOWNS[idx(g.from)].lon, TOWNS[idx(g.from)].lat), b = xy(TOWNS[idx(g.to)].lon, TOWNS[idx(g.to)].lat), p = g.at ? xy(g.at[0], g.at[1]) : [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 86];
        return <At key={i} x={Math.min(1640, Math.max(300, p[0]))} y={Math.min(760, Math.max(150, p[1]))} s={pop(t, at(g.cue, c) + 14)}><div style={{ background: g.col, border: `5px solid ${INK}`, borderRadius: 14, padding: "6px 22px" }}><T size={46} col="#fff">{g.label}</T></div></At>; })}
      {o.tag ? <At x={o.tag.x} y={o.tag.y} s={pop(t, at(o.tag.cue, c))}><T size={70} col={o.tag.col ?? RED}>{o.tag.s}</T></At> : null}
      {o.plan !== undefined ? <At x={1340} y={760} s={pop(t, at(o.plan, c))}><div style={{ background: "#fffaf0", border: `5px solid ${INK}`, borderRadius: 14, padding: "10px 26px" }}><T size={40} col={INK}>More teams added. Nobody could tell him.</T></div></At> : null}
    </Mv></Paper>
  );
};

export const BOARDS: Record<string, React.FC<G>> = {
  // ---------------- cold open ----------------
  title: say([{ s: "THE SERUM RUN", size: 150, col: INK }, { s: "NOME, ALASKA · 1925", size: 84, col: RED, cue: [2, "serum"] }], { m: 4 }),
  // ---------------- 1 iced in ----------------
  dip: say([{ s: "DIPHTHERIA", size: 190, col: RED }], { m: 4 }),
  dipfacts: checks([{ s: "Spreads fast" }, { s: "Deadly for children", cue: [7, "deadliest"] }, { s: "Treatment: antitoxin serum", cue: [7, "treatment"] }], { top: "Diphtheria, 1925", topCol: RED, size: 80 }),
  ordered: say([{ s: "Fresh serum ordered last summer", size: 80, col: INK }, { s: "NEVER CAME", cue: [8, "never"], size: 190, col: RED }], { m: 2 }),
  telegram: say([{ s: "“An epidemic of diphtheria", size: 92, col: INK }, { s: "is almost inevitable here.”", size: 92, col: INK, cue: [9, "almost"] }, { s: "1,000,000 UNITS NEEDED", size: 104, col: RED, cue: [9, "million"] }], { m: 0, top: "Dr. Welch's telegram" }),
  // ---------------- 2 dogs, not planes ----------------
  units: num("300,000", "units found in Anchorage", { col: BLUE, m: 4, size: 260, sub: "enough to start", subCue: [10, "enough"] }),
  route: map({ draw: 70, tag: { s: "674 MILES", cue: [10, "674"], x: 1420, y: 720 } }),
  cockpit: checks([{ s: "Planes were new in Alaska" }, { s: "Taken apart for winter", cue: [11, "taken"] }, { s: "Open cockpits at 50 below", cue: [11, "open"], mark: "x" }], { top: "Why not fly it?", topCol: INK, size: 80 }),
  govno: say([{ s: "THE GOVERNOR", size: 130, col: INK }, { s: "SAID NO", size: 190, col: RED, cue: [11, "no."] }], { m: 4 }),
  nine: num("9", "days: the fastest trip ever", { col: INK, m: 4, size: 360 }),
  // ---------------- 3 the relay ----------------
  relaymap: map({ draw: 40, tag: { s: "20 MUSHERS · ~150 DOGS", cue: [13, "20"], x: 1300, y: 720, col: INK } }),
  // ---------------- 4 seppala and togo ----------------
  races: say([{ s: "Alaska's biggest dog race", size: 84, col: INK }, { s: "WON 3 YEARS IN A ROW", size: 120, col: GOLD, cue: [18, "three"] }], { m: 2, top: "Leonhard Seppala" }),
  puppy: checks([{ s: "So much trouble as a puppy..." }, { s: "...Seppala gave him away", cue: [19, "gave"] }, { s: "Jumped through a window", cue: [19, "jumped"] }, { s: "Ran home", cue: [19, "ran"] }], { top: "Togo", topCol: GOLD, size: 80 }),
  added: map({ legs: [{ from: "Nome", to: "Nulato", col: GOLD, label: "SEPPALA'S PLAN", cue: 6, w: 16 }], plan: [21, "nobody"], towns: ["Nenana", "Nulato", "Shaktoolik", "Nome"] }),
  shout: say([{ s: "“The serum!", size: 160, col: RED, cue: [22, "serum!"] }, { s: "I have it here!”", size: 160, col: RED, cue: [22, "have"] }, { s: "Henry Ivanoff", size: 64, col: INK, cue: [22, "here!"] }], { m: 0, top: "Near Shaktoolik, January 31" }),
  m170: num("170", "miles already run", { col: GOLD, m: 4, size: 340 }),
  // ---------------- 5 norton sound ----------------
  shortcut: map({ frame: SOUND, shortcut: [24, "or"], towns: ["Shaktoolik", "Isaac's Point", "Golovin", "Nome"], tag: { s: "SAVES MOST OF A DAY", cue: [24, "save"], x: 1360, y: 720, col: GOLD } }),
  m85: num("–85°", "with the wind", { col: BLUE, m: 4, size: 340 }),
  m84: num("84", "miles in one day", { col: GOLD, m: 4, size: 340 }),
  m261: num("261", "miles in all: Seppala and Togo", { col: GOLD, m: 4, size: 360 }),
  // ---------------- 6 the last leg ----------------
  legmap: map({ frame: SOUND, legs: [{ from: "Nome", to: "Shaktoolik", col: GOLD, label: "SEPPALA & TOGO: 261", cue: 0, w: 16, at: [161.4, 64.97] }, { from: "Golovin", to: "Bluff", col: INK, label: "OLSON: 25", cue: [29, "olson"], w: 14, at: [163.3, 64.22] }, { from: "Bluff", to: "Nome", col: BLUE, label: "KAASEN & BALTO: 55", cue: [29, "kaasen"], w: 16, at: [164.8, 64.97] }], towns: ["Shaktoolik", "Golovin", "Bluff", "Nome"] }),
  record: checks([{ s: "674 miles" }, { s: "5 and a half days", cue: [34, "5"] }, { s: "Nobody had ever done it faster", cue: [34, "nobody"] }], { top: "February 2, 1925", topCol: INK, size: 84 }),
  // ---------------- 7 the newspaper dog ----------------
  moviedeal: say([{ s: "BALTO", size: 200, col: BLUE }, { s: "a movie deal within weeks", size: 84, col: INK, cue: [36, "movie"] }], { m: 4 }),
  barely: say([{ s: "Togo did the hardest work", size: 100, col: GOLD }, { s: "BARELY MENTIONED", size: 150, col: RED, cue: [37, "barely"] }], { m: 2 }),
  names: say([{ s: "The Native mushers", size: 110, col: INK }, { s: "NAMES NEVER IN THE PAPERS", size: 104, col: RED, cue: [38, "never"] }], { m: 2 }),
  // ---------------- 8 what happened next ----------------
  dead: checks([{ s: "Officially: at least 5 died in Nome" }, { s: "More cases in the Native camps", cue: [39, "more"] }, { s: "Never counted", cue: [39, "never"], mark: "x" }], { top: "The serum worked", topCol: C.green, size: 76 }),
  second: say([{ s: "A SECOND RELAY", size: 150, col: INK }, { s: "reached Nome February 15", size: 90, col: RED, cue: [40, "reached"] }], { m: 2 }),
  cleveland: say([{ s: "Bought in 10 days", size: 100, col: INK }, { s: "THE CLEVELAND ZOO", size: 130, col: BLUE, cue: [42, "zoo."] }], { m: 2 }),
  togoend: checks([{ s: "Retired to a kennel in Maine" }, { s: "Died in 1929", cue: [43, "died"] }, { s: "Age 16", cue: [43, "16."] }], { top: "Togo", topCol: GOLD, size: 84 }),
  // kept left of x ~1400: the subscribe card and mascot may still be on the right
  endq: ({ t, d, c }) => (
    <Paper tone="#141a2a"><Mv t={t} d={d} m={4}>
      <At x={860} y={250} s={pop(t, 0)}><T size={84} col="#fff">Who was the real hero?</T></At>
      <At x={860} y={420} s={pop(t, at([47, "finish"], c))}><T size={70} col="#7fb0ff">The dog at the finish line</T></At>
      <At x={860} y={540} s={pop(t, at([47, "farthest"], c))}><T size={70} col="#ffd166">The dog who ran the farthest</T></At>
      <At x={860} y={660} s={pop(t, at([47, "mushers"], c))}><T size={70} col="#ff8a7a">The mushers nobody wrote down</T></At>
    </Mv></Paper>
  ),
};
void RED;
