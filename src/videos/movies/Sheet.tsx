// Preview of the movie kit: node scripts/stills.mjs MoviesLooks 0.5 0,1,2,.. <dir>
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { View3D } from "./View3D";
import { PLACES } from "./sets";
import type { IsSt, QaFeed } from "./world";
import { Story, ShotDef, WIDE, LOW, LEAD, BOARDS, CLOSE, STAND, FOUR, FOLK, P } from "./kit";
import { verdicts, blame, page } from "./paint";
const s = { id: 1, g: "x", a: 0, b: 60, k: "3d" as const };
const FR: IsSt[] = [...PLACES.map((p) => WIDE(p, s, 40)), ...PLACES.map((p) => LOW(p, s, 40)), ...PLACES.map((p, i) => STAND(p, (["claude", "gpt", "grok", "gemini"] as const)[i % 4], s, 40, "set", i % 2 ? 1 : -1)),
  FOUR("studio", s, 40), LEAD("minority", "gpt", s, 40, verdicts("t", "ADS THAT KNOW YOU", [["claude", "HERE"], ["gpt", "HERE"], ["grok", "2031"], ["gemini", "NEVER"]], 4)), BOARDS("court", s, 40, blame("t", "BLAME ON THE VILLAIN", [["claude", 70, 60], ["gpt", 70, 60], ["grok", 80, 60], ["gemini", 90, 70]], 4)), CLOSE("termi", "grok", s, 40, "stern"), BOARDS("termi", s, 40, page("t", "TEST", ["ONE", "TWO"], [0])), BOARDS("her", s, 40, page("t", "TEST", ["ONE", "TWO"], [0])),
  // the thumbnail picture: the man and the talking screen
  FOLK("her", ["claude:2"], ["tender"], s, 40, 1, { people: [P("claude:2", -2.1, 17, "tender", 1)], cam: { pos: [-2.8, 1.9, 9], look: [-4.2, 2.0, 20], fov: 28 } as never })];
export const MV_SHEET_FRAMES = FR.length;
const feed: QaFeed = { labels: [], words: [], muted: () => false };
const shot = (f: number): ShotDef => ({ id: f + 1, g: "x", a: f, b: f + 1, k: "3d" });
const story: Story = { SHOTS: FR.map((_, i) => shot(i)), shotAt: shot, specAt: (_s, f) => ({ light: "day", ...FR[Math.min(f, FR.length - 1)] }) as never, whipAt: () => 0, has: () => true };
export const MoviesLooks: React.FC = () => { const f = useCurrentFrame(); return <AbsoluteFill><View3D story={story} feed={feed} f={f} /></AbsoluteFill>; };
