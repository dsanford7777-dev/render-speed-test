// World hunger Short (AIRunsEverything): the gas station owner of Grok 4.7's second world-hunger town (run hunger-2/grok-4-7), from the run's own log. Its own script, shots and voice
// (public/hungergus/voice.mp3); nothing is cut from the world hunger episode.
import React from "react";
import { Solo } from "../solo/Solo";
import { SubscribeTag } from "../shared/SubscribeTag";
import { OUT } from "../covid/world";
import { STORY } from "./story";
import { TOTAL } from "./timeline";

export const HUNGER_GUS_FRAMES = TOTAL;
export const HungerGus: React.FC = () => (
  <Solo story={STORY} voice="hungergus/voice.mp3"
    card={<SubscribeTag total={HUNGER_GUS_FRAMES} name="AIRunsEverything" badge="AI" line="real AIs run a town" outfit={OUT.gus.o} seed={OUT.gus.seed} />} />
);
