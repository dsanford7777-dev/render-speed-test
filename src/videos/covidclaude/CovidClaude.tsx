// COVID-19 short: Claude's two towns: the best of all 8 (8 alive, price cut "so the poor can afford to eat"), then the only town where the food ran out (5 alive).
// A cut-down of the COVID-19 episode (see ../covid/Cut.tsx): the episode's own shots and narration, nothing new.
import React from "react";
import { CovidCut, Range, cutTotal, HOOK, SETUP, END } from "../covid/Cut";

export const RANGES: Range[] = [...HOOK, ...SETUP, [2981, 3641], ...END];
export const COVID_CLAUDE_FRAMES = cutTotal(RANGES);
export const CovidClaude: React.FC = () => <CovidCut ranges={RANGES} voice="covidclaude/voice.mp3" />;
