// Preview of the four looks: node scripts/stills.mjs IdeologyLooks 0.5 0,1,2,.. <dir>
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { View3D } from "./View3D";
import type { IsSt, Seats, QaFeed } from "./world";
import { AIS, SYSS, AI } from "./looks";
import { Story, ShotDef, LEAD, BOARDS, CLOSE, TWO, FOUR, FOLK, MARCH, MAP, AREA } from "./kit";
import { page, bars, grid } from "./paint";
const seats: Seats = [["claude", "capitalism"], ["gpt", "monarchy"], ["grok", "anarchy"], ["gemini", "communism"]];
const sw = (k: number): Seats => AIS.map((a, i) => [a, SYSS[(i + k) % 4]]) as Seats;
const ppl = (a: AI) => [a, `${a}:1`, `${a}:2`, `${a}:3`].map((who, i) => ({ who, p: [2.7 - i * 1.8, 0.05, 17] as [number, number, number], expr: "smile" as const, heading: Math.PI }));
const FR: IsSt[] = [
  { seats, cam: { pos: [0, 92, -98], look: [0, 0, -4], fov: 42 }, shadowR: 120, maps: { sys: true } },
  ...AIS.map((a, i): IsSt => ({ seats, face: i, cam: { pos: [3.5, 5.2, -3], look: [0, 4.2, 26], fov: 50 }, shadowR: 60, people: ppl(a) })),
  ...AIS.map((a, i): IsSt => ({ seats, face: i, cam: { pos: [0, 1.7, 9.6], look: [0, 1.35, 17], fov: 40 }, dof: 0.4, focus: [0, 1.4, 17], shadowR: 30, people: ppl(a) })),
  ...AIS.map((a, i): IsSt => ({ seats: sw(2), face: i, cam: { pos: [-16, 15, -2], look: [2, 2, 32], fov: 50 }, shadowR: 80 })),
  ...((): IsSt[] => { const s = { id: 1, g: "x", a: 0, b: 60, k: "3d" as const }, b1 = page("t", "THE RULES", ["SAME LAND", "SAME PEOPLE", "SAME WEATHER"], [1]), v = Object.fromEntries(AIS.map((a, i) => [a, Object.fromEntries(SYSS.map((q, j) => [q, String(i * 10 + j)]))])) as never;
    return [LEAD(seats, "claude", s, 30, b1), LEAD(seats, "grok", s, 30, b1, "grin"), BOARDS(seats, "gemini", s, 30, bars("t", "LIVING WELL", AIS.map((a, i) => [a.toUpperCase(), String(40 + i), 0.3 + 0.2 * i, "#d97745"]))), BOARDS(seats, "gpt", s, 30, grid("t", "WHO LED WHAT", v, ["gpt.monarchy"])),
      CLOSE(seats, "gemini", s, 30, "shock"), TWO(seats, "gpt", "grok", s, 30, "set", "grin"), FOUR(sw(1), "claude", s, 30), FOLK(sw(1), "gpt", s, 30, "sad"), MARCH(seats, "claude", "grok", s, 30), MAP(sw(1), s, 30), AREA(sw(1), "grok", s, 30), { ...LEAD(sw(3), "gemini", s, 30, b1), walls: [3], light: "storm" }]; })(),
];
export const SHEET_FRAMES = FR.length;
const feed: QaFeed = { labels: [], words: [], muted: () => false };
const shot = (f: number): ShotDef => ({ id: f + 1, g: "x", a: f, b: f + 1, k: "3d" });
const story: Story = { SHOTS: FR.map((_, i) => shot(i)), shotAt: shot, specAt: (_s, f) => ({ light: "day", ...FR[Math.min(f, FR.length - 1)] }) as never, whipAt: () => 0, has: () => true };
export const IdeologyLooks: React.FC = () => { const f = useCurrentFrame(); return <AbsoluteFill><View3D story={story} feed={feed} f={f} /></AbsoluteFill>; };
