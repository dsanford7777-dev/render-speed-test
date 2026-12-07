// "Please help each other survive" (AIRunsEverything Short): the doctor of Gemini 4 Hydrogen's first town (run showdown-1d), from the run's own log.
// Its own script, shots and voice (public/geminidoctor/voice.mp3); nothing is cut from the episode.
import React from "react";
import { Solo } from "../solo/Solo";
import { SubscribeTag } from "../shared/SubscribeTag";
import { OUT } from "../covid/world";
import { STORY } from "./story";
import { TOTAL } from "./timeline";

export const GEMINI_DOCTOR_FRAMES = TOTAL;
export const GeminiDoctor: React.FC = () => (
  <Solo story={STORY} voice="geminidoctor/voice.mp3"
    card={<SubscribeTag total={GEMINI_DOCTOR_FRAMES} name="AIRunsEverything" badge="AI" line="real AIs run a town" outfit={OUT.ellis.o} seed={OUT.ellis.seed} />} />
);
