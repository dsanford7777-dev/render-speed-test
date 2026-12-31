// Preview of the survival kit: node scripts/stills.mjs HideoutLooks 0.5 0,1,2,.. <dir>
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { View3D } from "./View3D";
import type { QaFeed } from "./world";
import { DISTS } from "./looks";
import { Story, ShotDef, Tok, St3, MAP, sweep, strike, FRONTS, PLACE, CLOSE, WALK, SCAN, RAID, TAKE, INSIDE, SHOP, FOUR, ONE, LEAD } from "./kit";
import { receipt, roll } from "./paint";
const s = { id: 1, g: "x", a: 0, b: 60, k: "3d" as const };
const T: Tok[] = [{ a: "claude", at: ["oldtown", "bunker"], shield: true }, { a: "gpt", at: ["harbor", "apartment"] }, { a: "grok", at: ["millyard", "house"], dead: true }, { a: "gemini", at: ["airport", "bunker"] }];
const FR: St3[] = [
  MAP(s, 30), MAP(s, 30, { toks: T }), MAP(s, 30, { toks: T, taken: ["hilltop"], warn: "riverside" }, { light: "night", drones: sweep("gemini", "harbor", 30) }), MAP(s, 55, { toks: T, zoom: "harbor" }, strike("grok", ["harbor", "apartment"], 55, 50)),
  ...DISTS.map((d, i) => PLACE(d, s, 30, [["claude", 2, "neutral"], ["folk:1", -2, "nervous"]], i % 2 ? -1 : 1)),
  FRONTS("harbor", "apartment", s, 30, "gpt"), FRONTS("oldtown", "house", s, 30, "grok"), FRONTS("airport", "bunker", s, 30, "gemini", "resolve", -1),
  CLOSE("riverside", "claude", s, 30, "nervous"), CLOSE("millyard", "grok", s, 30, "stern", -1), WALK("millyard", "gemini", s, 30), WALK("harbor", "gpt", s, 30, "nervous", -1),
  SCAN("oldtown", "house", "gpt", s, 30, "claude"), RAID("hilltop", "bunker", "grok", s, 34, 28, true), RAID("riverside", "apartment", "gemini", s, 40, 28, false), TAKE("oldtown", s, 30),
  INSIDE("bunker", "claude", s, 30, 14, 9), INSIDE("house", "grok", s, 30, 5, 3, "nervous", 1, { items: [["medkit", 0.2, 3.4]] }), INSIDE("apartment", "gemini", s, 30, 8, 20, "neutral", -1, { items: [["decoy", 3, 2.6]] }),
  SHOP(s, 30, undefined, [["gpt", 4.5, "neutral"], ["gemini", 0.9, "neutral"], ["claude", -2.7, "neutral"]]), SHOP(s, 30, ["food", "shield"]), FOUR(s, 30), FOUR(s, 30, {}, ["grok"]), ONE("gemini", s, 30),
  LEAD("grok", s, 30, receipt("t", "GROK'S 100 CREDITS", [["HOUSE", 20], ["SHIELDING", 24], ["FOOD x7", 21], ["WATER x5", 15], ["BACKUP HOUSE", 20]], 5, "#22222a")), LEAD("claude", s, 30, roll("t", "DAY 4", [["claude", "ALIVE", true], ["gpt", "ALIVE", true], ["grok", "OUT, DAY 3", false], ["gemini", "ALIVE", true]]), "relief", -1, "harbor"),
];
export const HO_SHEET_FRAMES = FR.length;
const feed: QaFeed = { labels: [], words: [], muted: () => false };
const shot = (f: number): ShotDef => ({ id: f + 1, g: "x", a: f, b: f + 1, k: "3d" });
const story: Story = { SHOTS: FR.map((_, i) => shot(i)), shotAt: shot, specAt: (_s, f) => FR[Math.min(f, FR.length - 1)], whipAt: () => 0, has: () => true };
export const HideoutLooks: React.FC = () => { const f = useCurrentFrame(); return <AbsoluteFill><View3D story={story} feed={feed} f={f} /></AbsoluteFill>; };
