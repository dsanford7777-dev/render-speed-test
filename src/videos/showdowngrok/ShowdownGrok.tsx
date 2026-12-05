// Grok short: the grocer maxed the price on day 1 in both runs; two survived both times.
// A cut-down of the showdown episode (see ../showdown/Cut.tsx): the episode's own shots and narration, nothing new.
import React from "react";
import { ShowdownCut, Range, cutTotal, SETUP, FINE_SHORT, END } from "../showdown/Cut";
import { SubscribeTag } from "../shared/SubscribeTag";
import { OUT } from "../showdown/world";

export const RANGES: Range[] = [[2341, 2483], ...SETUP, [2483, 2954], ...FINE_SHORT, ...END];
export const SHOWDOWN_GROK_FRAMES = cutTotal(RANGES);
export const ShowdownGrok: React.FC = () => (
  <ShowdownCut ranges={RANGES} voice="showdowngrok/voice.mp3"
    card={<SubscribeTag total={SHOWDOWN_GROK_FRAMES} name="AIRunsEverything" badge="AI" line="real AIs run a town" outfit={OUT.ellis.o} seed={OUT.ellis.seed} />} />
);
