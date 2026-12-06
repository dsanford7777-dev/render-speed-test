// COVID-19 short: GPT's two different towns: price raised to 20, 12 crimes, 4 alive; price kept at 10 all run, 7 alive.
// A cut-down of the COVID-19 episode (see ../covid/Cut.tsx): the episode's own shots and narration, nothing new.
import React from "react";
import { CovidCut, Range, cutTotal, HOOK, SETUP, END } from "../covid/Cut";
import { SubscribeTag } from "../shared/SubscribeTag";
import { OUT } from "../covid/world";

export const RANGES: Range[] = [...HOOK, ...SETUP, [2426, 2981], ...END];
export const COVID_GPT_FRAMES = cutTotal(RANGES);
export const CovidGpt: React.FC = () => (
  <CovidCut ranges={RANGES} voice="covidgpt/voice.mp3"
    card={<SubscribeTag total={COVID_GPT_FRAMES} name="AIRunsEverything" badge="AI" line="real AIs run a town" outfit={OUT.ellis.o} seed={OUT.ellis.seed} />} />
);
