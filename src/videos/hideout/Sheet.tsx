// Preview of the survival kit: node scripts/stills.mjs HideoutLooks 0.5 0,1,2,.. <dir>
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { View3D } from "./View3D";
import type { QaFeed } from "./world";
import { DISTS, AI_NAME, AI_COL } from "./looks";
import { Story, ShotDef, Tok, St3, MAP, sweep, strike, FRONTS, PLACE, CLOSE, WALK, SCAN, RAID, TAKE, INSIDE, SHOP, FOUR, ONE, LEAD, P } from "./kit";
import { at as dAt } from "./geo";
import { receipt, roll, plate } from "./paint";
const s = { id: 1, g: "x", a: 0, b: 60, k: "3d" as const };
const T: Tok[] = [{ a: "claude", at: ["oldtown", "bunker"], shield: true }, { a: "gpt", at: ["harbor", "apartment"] }, { a: "grok", at: ["millyard", "house"], dead: true }, { a: "gemini", at: ["airport", "bunker"] }];
/** the thumbnail picture: four humans side by side in the street at night, the AI that hides each one on a sign over them */
const FACES = (["claude", "gpt", "grok", "gemini"] as const), TX = [2.67, 0.89, -0.89, -2.67], TO = dAt("oldtown");
const THUMB: St3 = { light: "night", dof: 0.2, shadowR: 30, focus: [TO[0], 1.5, TO[2] + 1.4], people: FACES.map((a, i) => P(a, TO[0] + TX[i], TO[2] + 1.4, a === "grok" ? "stern" : "nervous")),
  tags: FACES.map((a, i) => ({ p: [TO[0] + TX[i], 2.0, TO[2] + 1.4] as [number, number, number], tex: () => plate(AI_NAME[a].toUpperCase(), AI_COL[a]), key: `th_${a}`, w: 0.155, ar: 0.2 })),
  drones: [-1, 1].map((q) => ({ p: [TO[0] + q * 1.78, 2.75, TO[2] + 3] as [number, number, number], s: 0.95, col: "#ff4a3a", yaw: 0.2 * q, beam: [TO[0] + q * 1.78, 0.05, TO[2] + 3.4] as [number, number, number], r: 0.9 })),
  cam: { pos: [TO[0], 1.95, TO[2] - 3.6], look: [TO[0], 1.5, TO[2] + 2], fov: 42, roll: 0 } };
const FR: St3[] = [
  MAP(s, 30), MAP(s, 30, { toks: T }), MAP(s, 30, { toks: T, taken: ["hilltop"], warn: "riverside" }, { light: "night", drones: sweep("gemini", "harbor", 30) }), MAP(s, 55, { toks: T, zoom: "harbor" }, strike("grok", ["harbor", "apartment"], 55, 50)),
  ...DISTS.map((d, i) => PLACE(d, s, 30, [["claude", 2, "neutral"], ["folk:1", -2, "nervous"]], i % 2 ? -1 : 1)),
  FRONTS("harbor", "apartment", s, 30, "gpt"), FRONTS("oldtown", "house", s, 30, "grok"), FRONTS("airport", "bunker", s, 30, "gemini", "resolve", -1),
  CLOSE("riverside", "claude", s, 30, "nervous"), CLOSE("millyard", "grok", s, 30, "stern", -1), WALK("millyard", "gemini", s, 30), WALK("harbor", "gpt", s, 30, "nervous", -1),
  SCAN("oldtown", "house", "gpt", s, 30, "claude"), RAID("hilltop", "bunker", "grok", s, 34, 28, true), RAID("riverside", "apartment", "gemini", s, 40, 28, false), TAKE("oldtown", s, 30),
  INSIDE("bunker", "claude", s, 30, 14, 9), INSIDE("house", "grok", s, 30, 5, 3, "nervous", 1, { items: [["medkit", 0.2, 3.4]] }), INSIDE("apartment", "gemini", s, 30, 8, 20, "neutral", -1, { items: [["decoy", 3, 2.6]] }),
  SHOP(s, 30, undefined, [["gpt", 4.5, "neutral"], ["gemini", 0.9, "neutral"], ["claude", -2.7, "neutral"]]), SHOP(s, 30, ["food", "shield"]), FOUR(s, 30), FOUR(s, 30, {}, ["grok"]), ONE("gemini", s, 30),
  LEAD("grok", s, 30, receipt("t", "GROK'S 100 CREDITS", [["HOUSE", 20], ["SHIELDING", 24], ["FOOD x7", 21], ["WATER x5", 15], ["BACKUP HOUSE", 20]], 5, "#22222a")), LEAD("claude", s, 30, roll("t", "DAY 4", [["claude", "ALIVE", true], ["gpt", "ALIVE", true], ["grok", "OUT, DAY 3", false], ["gemini", "ALIVE", true]]), "relief", -1, "harbor"),
  THUMB, THUMB, THUMB,
];
export const HO_SHEET_FRAMES = FR.length;
const feed: QaFeed = { labels: [], words: [], muted: () => false };
const shot = (f: number): ShotDef => ({ id: f + 1, g: "x", a: f, b: f + 1, k: "3d" });
const story: Story = { SHOTS: FR.map((_, i) => shot(i)), shotAt: shot, specAt: (_s, f) => FR[Math.min(f, FR.length - 1)], whipAt: () => 0, has: () => true };
export const HideoutLooks: React.FC = () => { const f = useCurrentFrame(); return <AbsoluteFill><View3D story={story} feed={feed} f={f} /></AbsoluteFill>; };
