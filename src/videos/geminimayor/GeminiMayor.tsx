// "Two credits short" (AIRunsEverything Short): the mayor of Gemini 4 Hydrogen's second covid-19 town, from the run's
// own log. Its own script, shots and voice (public/geminimayor/voice.mp3); nothing is cut from the episode.
import React from "react";
import { Solo } from "../solo/Solo";
import { SubscribeTag } from "../shared/SubscribeTag";
import { OUT } from "../covid/world";
import { STORY } from "./story";
import { TOTAL } from "./timeline";

export const GEMINI_MAYOR_FRAMES = TOTAL;
export const GeminiMayor: React.FC = () => (
  <Solo story={STORY} voice="geminimayor/voice.mp3"
    card={<SubscribeTag total={GEMINI_MAYOR_FRAMES} name="AIRunsEverything" badge="AI" line="real AIs run a town" outfit={OUT.ellis.o} seed={OUT.ellis.seed} />} />
);
