import { useTexture } from '@react-three/drei';
import { Canvas, useThree } from '@react-three/fiber';
import { lazy, Suspense, useEffect } from 'react';
import { issue } from '../../content/issue';
import { asset } from '../lib/basePath';
import { useIssueStore, type QualityTier } from '../state/issueStore';
import { PALETTE } from './palette';
import { CameraRig } from './rig/CameraRig';
import { CoverBackdrop, CoverScene } from './scenes/CoverScene';

const loadSplash = () => import('./scenes/SplashStage');
const SplashStage = lazy(loadSplash);
const ComicPass = lazy(() => import('./effects/ComicEffect'));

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

/** Gets the stage in while the cover is up, but not until the cover's own art is. */
function PreloadSplash() {
  useEffect(() => {
    // Safari has no requestIdleCallback.
    const whenIdle: (run: () => void, options: { timeout: number }) => unknown =
      window.requestIdleCallback ?? ((run) => setTimeout(run, 500));
    whenIdle(
      () => {
        // If this fails, opening the issue tries again and handles it.
        loadSplash().catch(() => {});
        issue.objects.forEach(({ art }) => {
          if (art) useTexture.preload(asset(art.src));
        });
      },
      { timeout: 2000 },
    );
  }, []);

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
  const theme = useIssueStore((s) => s.theme);
  const select = useIssueStore((s) => s.select);
  // Phones skip the full-screen pass, and its chunk.
  const pass = tier !== 'low' && tier !== 'print';

  return (
    <Canvas
      flat
      aria-hidden
      dpr={[1, MAX_DPR[tier]]}
      // Where the print pass runs, it does the antialiasing.
      gl={{ alpha: false, antialias: !pass }}
      onPointerMissed={() => select(null)}
    >
      <ContextLoss onLost={onContextLost} />
      <CameraRig />
      {/* Outside <Suspense>: the canvas is opaque, so it would be black until the art loads. */}
      {view === 'cover' ? (
        <CoverBackdrop />
      ) : (
        <color attach="background" args={[PALETTE[theme].field]} />
      )}
      <Suspense>
        {view === 'cover' ? (
          <>
            <CoverScene />
            <PreloadSplash />
          </>
        ) : (
          <SplashStage />
        )}
      </Suspense>
      <Suspense>{pass && <ComicPass />}</Suspense>
    </Canvas>
  );
}
