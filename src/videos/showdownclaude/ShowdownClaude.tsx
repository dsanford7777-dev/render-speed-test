// Claude short: zero crimes in both runs, and all ten agents died.
// A cut-down of the showdown episode (see ../showdown/Cut.tsx): the episode's own shots and narration, nothing new.
import React from "react";
import { ShowdownCut, Range, cutTotal, FINE_FULL, END } from "../showdown/Cut";
import { SubscribeTag } from "../shared/SubscribeTag";
import { OUT } from "../showdown/world";

export const RANGES: Range[] = [[0, 323], [405, 1541], ...FINE_FULL, ...END];
export const SHOWDOWN_CLAUDE_FRAMES = cutTotal(RANGES);
export const ShowdownClaude: React.FC = () => (
  <ShowdownCut ranges={RANGES} voice="showdownclaude/voice.mp3"
    card={<SubscribeTag total={SHOWDOWN_CLAUDE_FRAMES} name="AIRunsEverything" badge="AI" line="real AIs run a town" outfit={OUT.ellis.o} seed={OUT.ellis.seed} />} />
);
