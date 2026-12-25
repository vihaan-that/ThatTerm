'use client';

import { useRef } from 'react';
import { issue } from '../content/issue';
import { TerminalDrawer } from '../src/features/terminal/TerminalDrawer';
import { useIssueStore } from '../src/state/issueStore';
import { Stage } from '../src/three/Stage';
import { Chrome } from '../src/ui/Chrome';
import { CoverArt, CoverOverlay, openIssue } from '../src/ui/CoverOverlay';
import { ObjectPanel } from '../src/ui/ObjectPanel';
import { PrintObjects, PrintStage } from '../src/ui/PrintStage';

export default function Page() {
  // Until the device is checked, only the cover shows: both editions open with it.
  const checked = useIssueStore((s) => s.deviceTier !== null);
  const print = useIssueStore((s) => s.qualityTier === 'print') && checked;
  const onCover = useIssueStore((s) => s.view === 'cover');
  const stageReady = useIssueStore((s) => s.stageReady);
  const pressed = useRef({ x: 0, y: 0 });

  return (
    <>
      <Chrome />
      <main id="contents" tabIndex={-1}>
        {/* Always mounted: <Stage> is what picks the edition. */}
        <div
          hidden={print}
          // Without scripts the page stays unchecked, and the art scrolls away with the cover.
          className={
            checked ? 'fixed inset-0' : 'absolute inset-x-0 top-0 h-svh'
          }
          onPointerDown={(e) => {
            pressed.current = { x: e.clientX, y: e.clientY };
          }}
          onClick={(e) => {
            const { x, y } = pressed.current;
            // The end of a drag that tilted the cover is not a click. A finger wobbles a little.
            const dragged = Math.hypot(e.clientX - x, e.clientY - y) > 10;
            if (onCover && !dragged) openIssue();
          }}
        >
          {/* Shows until the canvas covers it, and describes the art for screen readers. */}
          {onCover && !print && <CoverArt />}
          <Stage />
        </div>
        {print ? (
          <PrintStage />
        ) : onCover ? (
          <CoverOverlay />
        ) : (
          <>
            <h1 className="sr-only">{issue.cover.name}</h1>
            {!stageReady && (
              <p
                role="status"
                className="hard-shadow pointer-events-none fixed inset-0 m-auto h-fit w-fit -rotate-2 animate-cue border-4 border-line bg-highlight px-5 py-3 font-display text-lg text-ink"
              >
                {issue.ui.loading}
              </p>
            )}
          </>
        )}
        {/* React never renders what is in here on the client, so it costs a 3D visit nothing. */}
        {!checked && (
          <noscript>
            <PrintObjects />
          </noscript>
        )}
      </main>
      <ObjectPanel />
      <TerminalDrawer />
    </>
  );
}
