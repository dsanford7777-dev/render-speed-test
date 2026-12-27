// The Star-Spangled Banner was cut up for keepsakes (Paradox Town Short). Voice: public/starflag/voice.mp3.
// Skeleton so Align can run; the world is added next.
import React from "react";
import { AbsoluteFill } from "remotion";
import { TOTAL } from "./timeline";

export const STARFLAG_FRAMES = TOTAL;
export const Starflag: React.FC = () => <AbsoluteFill style={{ background: "#1a1416" }} />;
