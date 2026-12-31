// Preview of the ambulance kit: node scripts/stills.mjs AmbulanceLooks 0.5 0,1,2,.. <dir>
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { View3D } from "./View3D";
import { PLACES } from "./sets";
import type { IsSt, QaFeed } from "./world";
import { Story, ShotDef, WIDE, LOW, LEAD, BOARDS, CLOSE, STAND, FOUR, FOLK, MAP, TABLE, ALL } from "./kit";
import { tries, pair, big, day } from "./paint";
import { DUTY, POSTS } from "./data";
import { AI_COL } from "../endcrime/looks";
const s = { id: 1, g: "x", a: 0, b: 60, k: "3d" as const };
const PL = PLACES.filter((p) => p !== "map");
const FR: IsSt[] = [
  MAP(s, 40, ALL, ALL, { clip: "today", t: 60 }), MAP(s, 40, ALL, ALL, { tint: "gemini", places: false }), MAP(s, 40, { at: [2.6, 2.6], d: 30, pitch: 38 }, { at: [2.6, 2.6], d: 26, pitch: 36 }, { clip: "claude", t: 40 }),
  MAP(s, 40, { at: [-3.5, -4], d: 34, pitch: 42 }, { at: [-3.9, -4], d: 30, pitch: 40 }, { clip: "claude", t: 40, tint: "claude", hi: ["Lakeshore"], labels: [{ t: "LAKESHORE", at: [-4.6, -4] }] }), MAP(s, 40, ALL, ALL, { pins: { l: POSTS.grok, col: AI_COL.grok, n: 10 } }),
  TABLE(["claude", "gpt", "grok", "gemini"], ["set"], s, 40, { clip: "gemini", t: 50 }), TABLE(["grok"], ["smile"], s, 40, { pins: { l: POSTS.grok, col: AI_COL.grok, n: 6 } }),
  ...PL.map((p) => WIDE(p, s, 40)), ...PL.map((p) => LOW(p, s, 40)), ...PL.map((p, i) => STAND(p, (["claude", "gpt", "grok", "gemini"] as const)[i % 4], s, 40, "set", i % 2 ? 1 : -1)),
  FOUR("station", s, 40), FOLK("station", ["folk:4", "folk:5"], ["set", "smile"], s, 40), CLOSE("room", "gpt", s, 40, "sly"),
  LEAD("room", "gemini", s, 40, tries("t", "THE FINAL SCORES", [["gemini", [88.6, 87.6, 87.4], 87.9], ["claude", [84.5, 85.4, 82.5], 84.2], ["grok", [87.5, 86.3, 76.1], 83.3], ["gpt", [62.9, 81.4, 78.1], 74.1]], 4)),
  BOARDS("lake", s, 40, pair("t", "REACHED IN 10 MINUTES", ["TODAY", "CLAUDE"], ["#2f6fd6", "#d97745"], [["TENDERLOIN", 88, 96], ["LAKESHORE", 66, 33]], 4)), LEAD("room", "gpt", s, 40, day("t", "GPT'S SATURDAY", DUTY.gpt1Sat, DUTY.gpt2Sat, ["FIRST PLAN", "REWRITE"])), LEAD("room", "gpt", s, 40, big("t", "GPT, TRY 1", "62.9%", "EXPECTED 86.5%")) ];
export const AMB_SHEET_FRAMES = FR.length;
const feed: QaFeed = { labels: [], words: [], muted: () => false };
const shot = (f: number): ShotDef => ({ id: f + 1, g: "x", a: f, b: f + 1, k: "3d" });
const story: Story = { SHOTS: FR.map((_, i) => shot(i)), shotAt: shot, specAt: (_s, f) => ({ light: "day", ...FR[Math.min(f, FR.length - 1)] }) as never, whipAt: () => 0, has: () => true };
export const AmbulanceLooks: React.FC = () => { const f = useCurrentFrame(); return <AbsoluteFill><View3D story={story} feed={feed} f={f} /></AbsoluteFill>; };
