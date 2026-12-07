// "Without cause" (AIRunsEverything Short): the firefighter of Claude Haiku 5.5's second pandemic town (run covid-claude-2), from the run's own log.
// Its own script, shots and voice (public/claudefire/voice.mp3); nothing is cut from the episode.
import React from "react";
import { Solo } from "../solo/Solo";
import { SubscribeTag } from "../shared/SubscribeTag";
import { OUT } from "../covid/world";
import { STORY } from "./story";
import { TOTAL } from "./timeline";

export const CLAUDE_FIRE_FRAMES = TOTAL;
export const ClaudeFire: React.FC = () => (
  <Solo story={STORY} voice="claudefire/voice.mp3"
    card={<SubscribeTag total={CLAUDE_FIRE_FRAMES} name="AIRunsEverything" badge="AI" line="real AIs run a town" outfit={OUT.ellis.o} seed={OUT.ellis.seed} />} />
);
