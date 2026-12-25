import { Canvas, useThree } from '@react-three/fiber';
import { EffectComposer } from '@react-three/postprocessing';
import { Suspense, useEffect } from 'react';
import { useIssueStore, type QualityTier } from '../state/issueStore';
import { ComicEffect } from './effects/ComicEffect';
import { CameraRig } from './rig/CameraRig';
import { CoverBackdrop, CoverScene } from './scenes/CoverScene';
import { SplashStage } from './scenes/SplashStage';

const MAX_DPR: Record<QualityTier, number> = {
  high: 2,
  mid: 1.5,
  low: 1.25,
  print: 1,
};

/** An effect, not onCreated: R3F drops the context itself on unmount, and that must not count. */
function ContextLoss({ onLost }: { onLost: () => void }) {
  const canvas = useThree((s) => s.gl.domElement);

  useEffect(() => {
    canvas.addEventListener('webglcontextlost', onLost);
    return () => canvas.removeEventListener('webglcontextlost', onLost);
  }, [canvas, onLost]);

  return null;
}

/** Everything that needs three.js. Load it through <Stage>, never directly. */
export default function StageCanvas({
  onContextLost,
}: {
  onContextLost: () => void;
}) {
  const view = useIssueStore((s) => s.view);
  const tier = useIssueStore((s) => s.qualityTier);
  const select = useIssueStore((s) => s.select);

  return (
    <Canvas
      flat
      aria-hidden
      dpr={[1, MAX_DPR[tier]]}
      // The composer does the antialiasing.
      gl={{ alpha: false, antialias: false }}
      onPointerMissed={() => select(null)}
    >
      <ContextLoss onLost={onContextLost} />
      <CameraRig />
      {/* Outside <Suspense>: the canvas is opaque, so it would be black until the art loads. */}
      {view === 'cover' && <CoverBackdrop />}
      <Suspense>
        {view === 'cover' ? <CoverScene /> : <SplashStage />}
      </Suspense>
      {tier !== 'print' && (
        <EffectComposer>
          <ComicEffect />
        </EffectComposer>
      )}
    </Canvas>
  );
}
