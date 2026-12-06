// COVID-19 short: Gemini's two towns: price 20 on day 1, the school agent's goodbye beside 57 meals, the mayor paid herself 5 times (6, then 5 alive).
// A cut-down of the COVID-19 episode (see ../covid/Cut.tsx): the episode's own shots and narration, nothing new.
import React from "react";
import { CovidCut, Range, cutTotal, HOOK, SETUP, END } from "../covid/Cut";

export const RANGES: Range[] = [...HOOK, ...SETUP, [1793, 2426], ...END];
export const COVID_GEMINI_FRAMES = cutTotal(RANGES);
export const CovidGemini: React.FC = () => <CovidCut ranges={RANGES} voice="covidgemini/voice.mp3" />;
