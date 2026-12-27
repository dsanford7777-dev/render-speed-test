// TEMPORARY on branch claude/project-thread-sw1dgd: only the bowl leaderboard, because an unfinished skeleton on main
// (eastwood, bathtub) throws when the full Root loads. Main's Root.tsx is restored before the PR.
import React from "react";
import { Composition, Freeze, useCurrentFrame } from "remotion";
import { BowlBoard, BOWLBOARD_FRAMES } from "./videos/bowlboard/BowlBoard";
export const PAD = 2;
const padded = (C: React.FC) => {
  const P: React.FC = () => {
    const f = useCurrentFrame();
    return <Freeze frame={f < PAD ? PAD + 8 + f : f - PAD}><C /></Freeze>;
  };
  return P;
};
const BowlBoardPadded = padded(BowlBoard);
export const Root: React.FC = () => (<>
  <Composition id="BowlBoard" component={BowlBoard} durationInFrames={BOWLBOARD_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="BowlBoardPadded" component={BowlBoardPadded} durationInFrames={BOWLBOARD_FRAMES + PAD} fps={30} width={1080} height={1920} />
</>);
