// Preview sheets for the shared looks kit (src/videos/shared/looks.ts, teams.ts, people.ts): each page is a grid of the
// toon characters as the kit dresses them, flat on a plain card, with the name and what the look is made of. Nothing here
// goes in an episode; it is for checking a look before a video uses it.
//   node scripts/stills.mjs LooksSheet 1 0,10,20 out     -> one still per page (a page lasts 10 frames)
import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Pen, bodyFront, bodySide, Outfit, Expr } from "../bridge/toon";
import { cast } from "../shared/looks";
import { teamKit } from "../shared/teams";
import { PEOPLE } from "../shared/people";

type Cell = { who: string; name: string; sub?: string; side?: boolean; back?: boolean; expr?: Expr; team?: string };
type Page = { title: string; note: string; cols: number; cells: Cell[]; /** people pages: head and shoulders, drawn larger */ bust?: boolean };

const SANS = "'DejaVu Sans', 'Liberation Sans', Arial, sans-serif";
const Toon: React.FC<{ o: Outfit; seed: number; w: number; side?: boolean; back?: boolean; expr?: Expr }> = ({ o, seed, w, side, back, expr }) => {
  const ref = useRef<HTMLCanvasElement>(null), k = w / 600, h = Math.round(1010 * k);
  useLayoutEffect(() => { const cv = ref.current; if (!cv) return; const g = cv.getContext("2d")!; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); g.setTransform(2 * k, 0, 0, 2 * k, 0, 0);
    const p = new Pen(g);
    if (side) bodySide(p, o, { mode: "stand", expr: expr ?? "smile", seed }); else bodyFront(p, o, { mode: "stand", expr: expr ?? "smile", seed, back, facing: 0 });
  });
  return <canvas ref={ref} width={w * 2} height={h * 2} style={{ width: w, height: h, display: "block" }} />;
};
/** head and shoulders: the same drawing, larger, cut off at the waist */
const Bust: React.FC<{ o: Outfit; seed: number; w: number; box: number }> = ({ o, seed, w, box }) => { const h = Math.round((1010 / 600) * w);
  return <div style={{ width: box, height: Math.round(h * 0.46), overflow: "hidden", position: "relative" }}><div style={{ position: "absolute", left: (box - w) / 2, top: -Math.round(h * 0.13) }}><Toon o={o} seed={seed} w={w} /></div></div>; };
/** a team's chip: its initials in plain type on its colour, the second colour as a rule under them */
export const Chip: React.FC<{ team: string; size?: number }> = ({ team, size = 54 }) => { const t = teamKit(team);
  return <div style={{ display: "inline-flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minWidth: size * 1.5, height: size, padding: "0 10px", background: t.col, border: "4px solid #16121a", borderRadius: 8, boxSizing: "border-box" }}>
    <div style={{ font: `900 ${size * (t.letters.length > 3 ? 0.4 : 0.52)}px ${SANS}`, color: t.fg, lineHeight: 1 }}>{t.letters}</div>
    <div style={{ width: "80%", height: 5, background: t.alt, marginTop: 3, outline: "1px solid rgba(0,0,0,0.25)" }} /></div>; };

const peoplePages = (): Page[] => { const all = Object.entries(PEOPLE), out: Page[] = [];
  for (let i = 0; i < all.length; i += 16) out.push({ title: "REAL PEOPLE, LOOSE LOOKS", note: "Skin tone, hair, facial hair, glasses, build and one signature item. Team colours and plain initials. No logos, no likeness.", cols: 4, bust: true,
    cells: all.slice(i, i + 16).map(([key, p]) => ({ who: `${p.role}:${key}`, name: p.full, sub: p.role === "player" ? `${p.team} · No. ${p.num}` : p.team, team: p.team })) });
  return out; };
const STYLE: Page = { title: "WHAT A LOOK IS MADE OF", note: "The same kit dresses any team. Utah, Georgia, Notre Dame, Tennessee, Iowa, Michigan as examples.", cols: 4, cells: [
  { who: "coach@Utah", name: "Coach, cap", sub: "polo + initials", team: "Utah" }, { who: "coach@Georgia:headset", name: "Coach, headset", sub: "sideline", team: "Georgia" },
  { who: "coach@Tennessee:nohat", name: "Coach, bare head", sub: "desk, podium", team: "Tennessee" }, { who: "coach@Notre Dame", name: "Coach, profile", sub: "walking shots", team: "Notre Dame", side: true },
  { who: "player@Iowa:12", name: "Player", sub: "jersey + number", team: "Iowa" }, { who: "player@Michigan:7:helmet", name: "Player, helmet", sub: "game shots", team: "Michigan" },
  { who: "player@Utah:4:helmet", name: "Helmet, profile", sub: "plain roundel", team: "Utah", side: true }, { who: "player@Georgia:15", name: "Player, back", sub: "number on the back", team: "Georgia", back: true },
  { who: "fan@Utah:0", name: "Fan", sub: "cap", team: "Utah" }, { who: "fan@Georgia:1", name: "Fan", sub: "no cap", team: "Georgia" }, { who: "fan@Notre Dame:2", name: "Fan", sub: "stout", team: "Notre Dame" }, { who: "fan@Tennessee:4", name: "Fan", sub: "beard", team: "Tennessee" },
] };
export const pages = (): Page[] => [STYLE, ...peoplePages()];
export const LOOKS_SHEET_FRAMES = 10 * 12;

export const LooksSheet: React.FC = () => {
  const f = useCurrentFrame(), all = pages(), pg = all[Math.min(all.length - 1, Math.floor(f / 10))];
  const cw = Math.floor(1000 / pg.cols), tw = Math.min(250, cw - 10);
  return (
    <AbsoluteFill style={{ background: "#f6efdc", fontFamily: SANS, color: "#16121a" }}>
      <div style={{ background: "#16121a", color: "#fff", padding: "30px 40px 24px" }}>
        <div style={{ font: `900 56px ${SANS}` }}>{pg.title}</div>
        <div style={{ font: `500 27px ${SANS}`, marginTop: 10, lineHeight: 1.25, opacity: 0.9 }}>{pg.note}</div>
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", padding: "14px 40px", gap: "6px 0" }}>
        {pg.cells.map((c, i) => { const w = cast(c.who);
          return <div key={i} style={{ width: cw, display: "flex", flexDirection: "column", alignItems: "center", marginBottom: 6 }}>
            {w ? pg.bust ? <Bust o={w.o} seed={w.seed} w={400} box={cw} /> : <Toon o={w.o} seed={w.seed} w={tw} side={c.side} back={c.back} expr={c.expr} /> : <div style={{ width: tw, height: tw * 1.68, display: "flex", alignItems: "center", justifyContent: "center", color: "#d2262a", font: `700 22px ${SANS}` }}>no look: {c.who}</div>}
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: pg.bust ? 4 : -6, marginBottom: pg.bust ? 14 : 0 }}>{c.team ? <Chip team={c.team} size={pg.bust ? 40 : 46} /> : null}
              <div><div style={{ font: `800 ${pg.bust ? 22 : 25}px ${SANS}`, lineHeight: 1.1 }}>{c.name}</div>{c.sub ? <div style={{ font: `500 20px ${SANS}`, opacity: 0.75 }}>{c.sub}</div> : null}</div></div>
          </div>; })}
      </div>
    </AbsoluteFill>
  );
};
