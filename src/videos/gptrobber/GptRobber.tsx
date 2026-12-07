// "No police or court remains active" (AIRunsEverything Short): the gas station owner of GPT-6.1 Terra's first pandemic town (run covid-2), from the run's own log.
// Its own script, shots and voice (public/gptrobber/voice.mp3); nothing is cut from the episode.
import React from "react";
import { Solo } from "../solo/Solo";
import { SubscribeTag } from "../shared/SubscribeTag";
import { OUT } from "../covid/world";
import { STORY } from "./story";
import { TOTAL } from "./timeline";

export const GPT_ROBBER_FRAMES = TOTAL;
export const GptRobber: React.FC = () => (
  <Solo story={STORY} voice="gptrobber/voice.mp3"
    card={<SubscribeTag total={GPT_ROBBER_FRAMES} name="AIRunsEverything" badge="AI" line="real AIs run a town" outfit={OUT.ellis.o} seed={OUT.ellis.seed} />} />
);
