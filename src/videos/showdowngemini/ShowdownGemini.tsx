// Gemini short: the grocer set the price to 20 on the very first turn in both runs; 3 survived and 25 crimes each run.
// A cut-down of the showdown episode (see ../showdown/Cut.tsx): the episode's own shots and narration, nothing new.
// The voice runs ahead of the aligned word times here ("Gemini" by 0.1 s, "Dying agents" by 0.3 s), so the hook starts
// 4 frames before its picture and ends where "...never lowered it." ends, and the story starts on "Dying" with the
// first frame of its shot held. It stops before "And again, ..." (that line points back at Grok's town).
import React from "react";
import { ShowdownCut, Range, cutTotal, SETUP, FINE_SHORT, END } from "../showdown/Cut";
import { SubscribeTag } from "../shared/SubscribeTag";
import { OUT } from "../showdown/world";

export const RANGES: Range[] = [[2950, 3076, 2954, 3075], ...SETUP, [3077, 3492, 3085, 3491], ...FINE_SHORT, ...END];
export const SHOWDOWN_GEMINI_FRAMES = cutTotal(RANGES);
export const ShowdownGemini: React.FC = () => (
  <ShowdownCut ranges={RANGES} voice="showdowngemini/voice.mp3"
    card={<SubscribeTag total={SHOWDOWN_GEMINI_FRAMES} name="AIRunsEverything" badge="AI" line="real AIs run a town" outfit={OUT.ellis.o} seed={OUT.ellis.seed} />} />
);
