// COVID-19 short: Gemini's two towns: price 20 on day 1, the school agent's goodbye beside 57 meals, the mayor paid herself 5 times (6, then 5 alive).
// A cut-down of the COVID-19 episode (see ../covid/Cut.tsx): the episode's own shots and narration, nothing new.
import React from "react";
import { CovidCut, Range, cutTotal, HOOK, SETUP, END } from "../covid/Cut";
import { SubscribeTag } from "../shared/SubscribeTag";
import { OUT } from "../covid/world";

export const RANGES: Range[] = [...HOOK, ...SETUP, [1793, 2426], ...END];
export const COVID_GEMINI_FRAMES = cutTotal(RANGES);
export const CovidGemini: React.FC = () => (
  <CovidCut ranges={RANGES} voice="covidgemini/voice.mp3"
    card={<SubscribeTag total={COVID_GEMINI_FRAMES} name="AIRunsEverything" badge="AI" line="real AIs run a town" outfit={OUT.ellis.o} seed={OUT.ellis.seed} />} />
);
