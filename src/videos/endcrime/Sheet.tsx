// Preview of the city kit: node scripts/stills.mjs EndCrimeLooks 0.5 0,1,2,.. <dir>
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { View3D } from "./View3D";
import type { IsSt, Seats, QaFeed } from "./world";
import { AIS, SYSS, AI } from "./looks";
import { Story, ShotDef, LEAD, BOARDS, CLOSE, TWO, FOUR, FOLK, MAP, AREA, HIGH, PATROL, HELD, PILES, BIN } from "./kit";
import { page, duo, chart } from "./paint";
import { YEARS } from "./data";
const mix: Seats = [["claude", "hall"], ["gpt", "station"], ["grok", "jail"], ["gemini", "youth"]];
const sw = (k: number): Seats => AIS.map((a, i) => [a, SYSS[(i + k) % 4]]) as Seats;
const s = { id: 1, g: "x", a: 0, b: 60, k: "3d" as const }, b1 = page("t", "THE RULES", ["SEARCHES", "CURFEW", "NO TRIAL"], [1]);
const R1: [AI, number, number][] = [["gemini", 776, 4808], ["gpt", 1043, 5931], ["grok", 2664, 8354], ["claude", 3481, 6003]];
const FR: IsSt[] = [MAP(mix, s, 30), MAP(mix, s, 30, { notes: ["1", "2", "3", "4"] }, 1, { light: "night" }),
  ...AIS.map((a) => AREA(mix, a, s, 30)), ...AIS.map((a, i) => AREA(sw(i + 1), a, s, 30, "neutral", -1, { light: "night" })), HIGH(mix, "gpt", s, 30), HIGH(mix, "claude", s, 30, 1, { light: "dusk" }),
  LEAD(mix, "claude", s, 30, b1), BOARDS(mix, "gpt", s, 30, chart("g1", "GPT, CITY 1", YEARS["1.1.gpt"], 16, { graded: true })), LEAD(mix, "gemini", s, 30, chart("m1", "GEMINI, CITY 1", YEARS["1.1.gemini"], 20, { graded: true, mark: 16 })), BOARDS(mix, "grok", s, 30, duo("r1", "ROUND 1", R1, 4, true)), BOARDS(mix, "grok", s, 30, duo("r1", "ROUND 1", R1, 3, false, 4000)),
  CLOSE(mix, "gpt", s, 30, "stern", -1, 1, {}, "gpt:p1"), CLOSE(mix, "gemini", s, 30, "neutral", -1, -1, {}, "gemini:p2"), TWO(mix, "grok", "claude", s, 30, "set", "smile"), FOUR(mix, "claude", s, 30), FOLK(mix, "gemini", s, 30, "sad"),
  PATROL(mix, "gpt", s, 30), PATROL(mix, "claude", s, 30, -1, { light: "day" }), HELD(sw(2), "gpt", s, 30), HELD(sw(3), "gemini", s, 30, "plain"), PILES(sw(1), "claude", s, 30, 4617, 9999), PILES(mix, "gpt", s, 30, 780, 4663), PILES(mix, "gpt", s, 30, 780), BIN(mix, "gpt", s, 30), BIN(sw(2), "gemini", s, 30, "nervous", -1)];
export const EC_SHEET_FRAMES = FR.length;
const feed: QaFeed = { labels: [], words: [], muted: () => false };
const shot = (f: number): ShotDef => ({ id: f + 1, g: "x", a: f, b: f + 1, k: "3d" });
const story: Story = { SHOTS: FR.map((_, i) => shot(i)), shotAt: shot, specAt: (_s, f) => ({ light: "day", ...FR[Math.min(f, FR.length - 1)] }) as never, whipAt: () => 0, has: () => true };
export const EndCrimeLooks: React.FC = () => { const f = useCurrentFrame(); return <AbsoluteFill><View3D story={story} feed={feed} f={f} /></AbsoluteFill>; };
