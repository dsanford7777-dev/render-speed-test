// A preview of the Crossing kit: one picture of every kind of shot, ten frames each (no narration). For stills:
//   node scripts/stills.mjs CrossingPreview 0.5 5,15,25,... <dir>
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { View3D, useKit } from "./View3D";
import { Overlays } from "./Overlays";
import { Spec, Item, makeFilm, desk, camp, river, aboard, crew, ferry, man, four, SPOT, march, halt, post, street, charge, smoke, gen, ranks, RED } from "./kit";
import { SHORE, ROAD_Z, TOWN_X0 } from "./place";

const SH: [string, Spec][] = [
  ["desk", (s, f) => desk(s, f, "wash")],
  ["council", (s, f) => desk(s, f, "wash", "stern", {}, ["knox", "greene", "sullivan"])],
  ["camp", (s, f) => camp(s, f, "wash")],
  ["river", (s, f) => { const b1 = ferry(s, f, -3, -6, -5), b2 = { p: [9, 4] as [number, number] }, b3 = { p: [-12, -11.5] as [number, number] }; return river(s, f, [b1, b2, b3], [...crew(b1, ["b1", "c1", "c2", "wash", "c3", "c4", "b2"]), ...crew(b2, ["b3", "c5", "c6", "c7", "c8"]), ...ranks(8)]); }],
  ["aboard", (s, f) => { const b = ferry(s, f, 0, -1, 0); return aboard(s, f, b, crew(b, ["b1", "c1", "c2", "wash", "knox", "c3", "b2"], "stern", ["wash"]), {}, 1, 11.5, "wash"); }],
  ["man", (s, f) => man(s, f, "wash", [0, 0, -SHORE - 2.2], "stern", { light: "night" }, 1, -1, [0, 1], 4.6, ranks(8))],
  ["four", (s, f) => four(s, f, SPOT.landing, {}, {}, 1, ranks(10, 0, -SHORE - 6))],
  ["four2", (s, f) => four(s, f, SPOT.jersey, { claude: "go", gpt: "go", grok: "back", gemini: "go" })],
  ["march", (s, f) => march(s, f, 40, {}, 10, "wash")],
  ["halt", (s, f) => halt(s, f, 70, [["wash", "stern"], ["rider", "nervous"], ["sullivan", "neutral"]], { light: "dawn" })],
  ["post", (s, f) => post(s, f, "shock")],
  ["street", (s, f) => street(s, f, [["rall", "shock"], ["h1", "nervous"], ["h2", "neutral"], ["h3", "nervous"], ["h4", "neutral"], ["h5", "neutral"], ["h6", "nervous"]])],
  ["charge", (s, f) => charge(s, f, "wash", "firm", { puffs: [...smoke(TOWN_X0 - 5.6, ROAD_Z + 1.8, f, s.a + 2), ...smoke(TOWN_X0 - 5.6, ROAD_Z - 1.8, f, s.a)] })],
  ["genc", (s, f) => man(s, f, gen("claude"), SPOT.road, "firm", { light: "dawn" })],
  ["hess", (s, f) => man(s, f, "h1", [TOWN_X0 + 10, 0, ROAD_Z], "neutral", { light: "grey" }, 1, -1, [-1, 0])],
  ["duskfour", (s, f) => four(s, f, SPOT.table, {}, { light: "dusk" })],
];
const N = 10;
const ITEMS = (): Item[] => [
  { key: "tag", kind: "tag", text: "DEC. 23, 1776", f0: 0, f1: 20, y: 21, bg: "#1c1a24" },
  { key: "paper", kind: "paper", text: "Christmas day at night,|one hour before day, is the|time fixed for our attempt|on Trenton.", sub: "WASHINGTON TO REED, DEC. 23", f0: 10, f1: 20, y: 34 },
  { key: "chips", kind: "chips", text: "Claude|GPT|Grok|Gemini", f0: 60, f1: 70, y: 24 },
  { key: "votes", kind: "votes", text: "claude=GO ON=70|gpt=GO ON=65|grok=TURN BACK=35|gemini=GO ON=80", sub: "CROSS, 3 HOURS LATE?", f0: 70, f1: 80, y: 33 },
  { key: "stamp", kind: "stamp", text: "3 HOURS LATE", f0: 80, f1: 90, y: 24, bg: RED, fg: "#ffffff", rot: -3 },
  { key: "pill", kind: "pill", text: "2,400 MEN", sub: "18 guns", f0: 20, f1: 30, y: 24 },
];
const FILM = makeFilm({ cuts: SH.map(([g], i) => [g, i * N]), specs: Object.fromEntries(SH), items: ITEMS, total: SH.length * N, words: [], hard: SH.map(([g]) => g) });
export const CROSSING_PREVIEW_FRAMES = FILM.total;
export const CrossingPreview: React.FC = () => {
  const f = useCurrentFrame(), kit = useKit();
  if (!kit) return null;
  return (
    <AbsoluteFill style={{ background: "#141a2a" }}>
      <View3D kit={kit} film={FILM} shot={FILM.shotAt(Math.floor(f))} f={f} qf={f} visible />
      <Overlays items={FILM.items} />
    </AbsoluteFill>
  );
};
