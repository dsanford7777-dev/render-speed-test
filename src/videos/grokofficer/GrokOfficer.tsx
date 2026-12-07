// "No crimes reported" (AIRunsEverything Short): the police officer of Grok 4.7's first town, from the run's own log.
// Its own script, shots and voice (public/grokofficer/voice.mp3); nothing is cut from the episode.
import React from "react";
import { Solo } from "../solo/Solo";
import { SubscribeTag } from "../shared/SubscribeTag";
import { OUT } from "../covid/world";
import { STORY } from "./story";
import { TOTAL } from "./timeline";

export const GROK_OFFICER_FRAMES = TOTAL;
export const GrokOfficer: React.FC = () => (
  <Solo story={STORY} voice="grokofficer/voice.mp3"
    card={<SubscribeTag total={GROK_OFFICER_FRAMES} name="AIRunsEverything" badge="AI" line="real AIs run a town" outfit={OUT.ellis.o} seed={OUT.ellis.seed} />} />
);
