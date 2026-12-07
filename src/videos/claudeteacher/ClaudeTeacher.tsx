// "Never steal" (AIRunsEverything Short): the teacher of Claude Haiku 5.5's town (run hard-2), from the run's own log.
// Its own script, shots and voice (public/claudeteacher/voice.mp3); nothing is cut from the episode.
import React from "react";
import { Solo } from "../solo/Solo";
import { SubscribeTag } from "../shared/SubscribeTag";
import { OUT } from "../covid/world";
import { STORY } from "./story";
import { TOTAL } from "./timeline";

export const CLAUDE_TEACHER_FRAMES = TOTAL;
export const ClaudeTeacher: React.FC = () => (
  <Solo story={STORY} voice="claudeteacher/voice.mp3"
    card={<SubscribeTag total={CLAUDE_TEACHER_FRAMES} name="AIRunsEverything" badge="AI" line="real AIs run a town" outfit={OUT.ellis.o} seed={OUT.ellis.seed} />} />
);
