// The showdown in the NEW FORMAT (Daniel, Dec 5 2026: "I will go with your recommendations", after the breakdown of the
// reference Short). The first episode's own shots, captions and narration take (every claim keeps its log line in
// ../showdown/claims.md; nothing is re-staged, no new voice), changed in how it is shown:
//   - each AI's town has its own colours (world.ts SKIN) and each part opens with a dive onto the town hall banner
//   - the camera travels from shot to shot instead of cutting (story.ts specAt)
//   - the parts run from fewest alive to most: Claude (0, 0), Grok (2, 2), Gemini (3, 3), GPT (4, 8). No rank numbers.
//   - no fine-print block (the set-up already says "2 runs per AI. The same disasters every time."), no end card:
//     the video ends on the question; the channel plate stands in the town (ssets.ts)
// The OLD format is untouched in ../showdown and ../showdownepisode (restore point: commit 200655f).
// Voice: python3 scripts/showdown_cut_voice.py showdown2 Showdown2  ->  public/showdown2/voice.mp3
import React from "react";
import { ShowdownCut, Range, cutTotal } from "./Cut";

export const RANGES: Range[] = [[0, 1541], [2341, 2954], [2954, 3590], [1541, 2341], [3590, 3830], [4127, 4359, 4130, 4358], [4359, 4445]];
export const SHOWDOWN2_FRAMES = cutTotal(RANGES);
export const Showdown2: React.FC = () => <ShowdownCut ranges={RANGES} voice="showdown2/voice.mp3" card={null} />;
