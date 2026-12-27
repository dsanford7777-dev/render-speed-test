// The Washington Monument (Paradox Town Short): why it changes color a third of the way up. Voice: public/monument/voice.mp3.
// Skeleton so Align can run; the world is added next.
import React from "react";
import { AbsoluteFill } from "remotion";
import { TOTAL } from "./timeline";

export const MONUMENT_FRAMES = TOTAL;
export const Monument: React.FC = () => <AbsoluteFill style={{ background: "#1a1416" }} />;
