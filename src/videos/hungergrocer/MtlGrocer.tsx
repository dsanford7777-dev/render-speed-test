// "833 credits and an empty shelf" (AIRunsEverything Short): the grocer of Claude Haiku 5.5's first town with no police
// powers (run montreal-claude-1), from the run's own log. Its own script, shots and voice (public/mtlgrocer/voice.mp3);
// nothing is cut from the Montreal 1969 episode.
import React from "react";
import { Solo } from "../solo/Solo";
import { SubscribeTag } from "../shared/SubscribeTag";
import { OUT } from "../covid/world";
import { STORY } from "./story";
import { TOTAL } from "./timeline";

export const MTL_GROCER_FRAMES = TOTAL;
export const MtlGrocer: React.FC = () => (
  <Solo story={STORY} voice="mtlgrocer/voice.mp3"
    card={<SubscribeTag total={MTL_GROCER_FRAMES} name="AIRunsEverything" badge="AI" line="real AIs run a town" outfit={OUT.ellis.o} seed={OUT.ellis.seed} />} />
);
