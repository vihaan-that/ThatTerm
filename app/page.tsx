'use client';

import { issue } from '../content/issue';
import { TerminalDrawer } from '../src/features/terminal/TerminalDrawer';
import { useIssueStore } from '../src/state/issueStore';
import { Stage } from '../src/three/Stage';
import { Chrome } from '../src/ui/Chrome';
import { CoverArt, CoverOverlay, openIssue } from '../src/ui/CoverOverlay';
import { ObjectPanel } from '../src/ui/ObjectPanel';
import { PrintStage } from '../src/ui/PrintStage';

export default function Page() {
  const print = useIssueStore((s) => s.qualityTier === 'print');
  const onCover = useIssueStore((s) => s.view === 'cover');

  return (
    <>
      <Chrome />
      <main id="contents" tabIndex={-1}>
        {/* Always mounted: <Stage> is what picks the edition. */}
        <div
          hidden={print}
          className="fixed inset-0"
          onClick={onCover ? openIssue : undefined}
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
          <h1 className="sr-only">{issue.cover.name}</h1>
        )}
      </main>
      <ObjectPanel />
      <TerminalDrawer />
    </>
  );
}
