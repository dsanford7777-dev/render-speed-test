// Episode 1 as published: the showdown episode without the line about how the models were called
// (see EPISODE in ../showdown/Cut.tsx). The episode's own shots and narration take, nothing new.
import React from "react";
import { ShowdownCut, Range, cutTotal, EPISODE } from "../showdown/Cut";
import { SubscribeTag } from "../shared/SubscribeTag";
import { OUT } from "../showdown/world";

export const RANGES: Range[] = [...EPISODE];
export const SHOWDOWN_EPISODE_FRAMES = cutTotal(RANGES);
export const ShowdownEpisode: React.FC = () => (
  <ShowdownCut ranges={RANGES} voice="showdownepisode/voice.mp3"
    card={<SubscribeTag total={SHOWDOWN_EPISODE_FRAMES} name="AIRunsEverything" badge="AI" line="real AIs run a town" outfit={OUT.ellis.o} seed={OUT.ellis.seed} />} />
);
