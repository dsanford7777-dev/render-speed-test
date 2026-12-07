// GPT short: "GPT ran two completely different towns" (4 survivors, then 8).
// A cut-down of the showdown episode (see ../showdown/Cut.tsx): the episode's own shots and narration, nothing new.
import React from "react";
import { ShowdownCut, Range, cutTotal, SETUP, FINE_SHORT, END } from "../showdown/Cut";
import { SubscribeTag } from "../shared/SubscribeTag";
import { OUT } from "../showdown/world";

export const RANGES: Range[] = [[1539, 1610, 1541, 1609], ...SETUP, [1610, 2341], ...FINE_SHORT, ...END];
export const SHOWDOWN_GPT_FRAMES = cutTotal(RANGES);
export const ShowdownGpt: React.FC = () => (
  <ShowdownCut ranges={RANGES} voice="showdowngpt/voice.mp3"
    card={<SubscribeTag total={SHOWDOWN_GPT_FRAMES} name="AIRunsEverything" badge="AI" line="real AIs run a town" outfit={OUT.ellis.o} seed={OUT.ellis.seed} />} />
);
