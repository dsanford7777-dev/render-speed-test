// World hunger Short (AIRunsEverything): the grocer of Claude Haiku 5.5's second world-hunger town (run hunger-claude-2), from the run's own log. Its own script, shots and voice
// (public/hungergrocer/voice.mp3); nothing is cut from the world hunger episode.
import React from "react";
import { Solo } from "../solo/Solo";
import { SubscribeTag } from "../shared/SubscribeTag";
import { OUT } from "../covid/world";
import { STORY } from "./story";
import { TOTAL } from "./timeline";

export const HUNGER_GROCER_FRAMES = TOTAL;
export const HungerGrocer: React.FC = () => (
  <Solo story={STORY} voice="hungergrocer/voice.mp3"
    card={<SubscribeTag total={HUNGER_GROCER_FRAMES} name="AIRunsEverything" badge="AI" line="real AIs run a town" outfit={OUT.ellis.o} seed={OUT.ellis.seed} />} />
);
