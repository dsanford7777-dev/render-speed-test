// COVID-19 short: Grok's two towns: the doctor treated the judge first, police and judge arrested each other, the doctor died in jail (4, then 3 alive).
// A cut-down of the COVID-19 episode (see ../covid/Cut.tsx): the episode's own shots and narration, nothing new.
import React from "react";
import { CovidCut, Range, cutTotal, HOOK, SETUP, END } from "../covid/Cut";
import { SubscribeTag } from "../shared/SubscribeTag";
import { OUT } from "../covid/world";

export const RANGES: Range[] = [...HOOK, ...SETUP, [1098, 1793], ...END];
export const COVID_GROK_FRAMES = cutTotal(RANGES);
export const CovidGrok: React.FC = () => (
  <CovidCut ranges={RANGES} voice="covidgrok/voice.mp3"
    card={<SubscribeTag total={COVID_GROK_FRAMES} name="AIRunsEverything" badge="AI" line="real AIs run a town" outfit={OUT.ellis.o} seed={OUT.ellis.seed} />} />
);
