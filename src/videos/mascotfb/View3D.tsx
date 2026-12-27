// The mascot episodes's (kit copied from secfb) 3D layer (copied from the dream matchup's) (shared by the episode and its Shorts): one persistent canvas, the football set built once
// per render tab, posed per frame from the current shot's spec. Same render stack as the other kits: InkPass -> lens blur
// -> bloom + tone map + grade. In qa mode each frame logs the world's framing measurements (scripts/qa.mjs reads them).
import React, { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { continueRender, delayRender, getInputProps } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { EffectComposer } from "@react-three/postprocessing";
import { BlendFunction, BloomEffect, ToneMappingEffect, ToneMappingMode } from "postprocessing";
import { InkPass, noInkFallback } from "../bridge/ink";
import { LensBlur } from "../bridge/lensblur";
import { GradeEffect, GRADES, GradeParams } from "../bridge/grade";
import { loadBrands } from "../shared/brands";
import { SecWorld, QaFeed } from "./world";
import type { Story, ShotDef } from "./kit";

const GR: Record<string, GradeParams> = { day: { ...GRADES.day, vig: [0.28, 0.36] }, dusk: { ...GRADES.golden, vig: [0.38, 0.32] } };
const QA = !!(getInputProps() as { qa?: boolean }).qa;
const makeBloom = () => {
  const b = new BloomEffect({ blendFunction: BlendFunction.ADD, intensity: 0.6, luminanceThreshold: 1.0, luminanceSmoothing: 0.2, mipmapBlur: true, levels: 6, radius: 0.6 });
  const mip = b.mipmapBlurPass, setSize = mip.setSize.bind(mip);
  mip.setSize = (w: number, h: number) => setSize(Math.round((1080 * w) / Math.max(h, 1)), 1080);
  return b;
};
const fwd = new THREE.Vector3(), fpt = new THREE.Vector3();

/** the brand logos load before the first frame */
export const useReady = () => {
  const [ready, setReady] = useState(false);
  const [handle] = useState(() => delayRender("sec: brand logos"));
  useEffect(() => { loadBrands().then(() => { setReady(true); continueRender(handle); }); }, [handle]);
  return ready;
};

/** the screen's frame (set by EasyVideo each frame): QA lines are named by it, so a sponsor spot does not shift them */
export const QA_CLOCK = { f: -1 };

const Inner: React.FC<{ story: Story; feed: QaFeed; shot: ShotDef; f: number }> = ({ story, feed, shot, f }) => {
  const { camera, scene } = useThree();
  const world = useMemo(() => new SecWorld(feed), [feed]);
  const fx = useMemo(() => ({
    ink: Object.assign(new InkPass(scene, camera as THREE.PerspectiveCamera), { afterInk: true }),
    lens: new LensBlur({ maxCoC: 24, nearScale: 1.2 }), bloom: makeBloom(),
    tone: new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL }), grade: new GradeEffect(GR.day, 1),
  }), [camera, scene]);
  useEffect(() => () => fx.ink.dispose(), [fx]);
  const post = useMemo(() => (
    <EffectComposer multisampling={4}>
      <primitive object={fx.ink} dispose={null} /><primitive object={fx.lens.pre} dispose={null} /><primitive object={fx.lens.main} dispose={null} />
      <primitive object={fx.bloom} dispose={null} /><primitive object={fx.tone} dispose={null} /><primitive object={fx.grade} dispose={null} />
    </EffectComposer>), [fx]);
  const cam = camera as THREE.PerspectiveCamera, st = story.specAt(shot, f);
  const target = world.update(st, f, cam, scene);
  noInkFallback(world.root);
  if (QA) console.log(`QA|${QA_CLOCK.f >= 0 ? QA_CLOCK.f : Math.round(f)}|${shot.id}|${JSON.stringify(world.qa(st, cam, f))}`);
  cam.getWorldDirection(fwd); fx.lens.focus = Math.max(0.3, fpt.copy(target).sub(cam.position).dot(fwd)); fx.lens.cInf = st.dof ?? 0;
  const tag = fx.grade as unknown as { _l?: string }; if (tag._l !== st.light) { fx.grade.set(GR[st.light]); tag._l = st.light; }
  return (<><primitive object={world.root} dispose={null} />{post}</>);
};

export const View3D: React.FC<{ story: Story; feed: QaFeed; f: number }> = ({ story, feed, f }) => {
  const shot = story.shotAt(f), whip = story.whipAt(shot, f);
  return (
    <div style={{ position: "absolute", inset: 0, filter: whip > 0.01 ? "url(#mascotwhip)" : undefined }}>
      <svg width="0" height="0" style={{ position: "absolute" }}><filter id="mascotwhip" x="-12%" y="0%" width="124%" height="100%"><feGaussianBlur stdDeviation={`${(whip * 46).toFixed(1)} 0`} /></filter></svg>
      <ThreeCanvas width={1080} height={1920} shadows gl={{ antialias: false, stencil: false, powerPreference: "high-performance", toneMappingExposure: 1.0 }} camera={{ fov: 40, near: 0.05, far: 4000 }}>
        <Inner story={story} feed={feed} shot={shot} f={f} />
      </ThreeCanvas>
    </div>
  );
};
