'use client';

import { Component, lazy, Suspense, useEffect, type ReactNode } from 'react';
import { useIssueStore, type QualityTier } from '../state/issueStore';

// This file must not import three.js: the print edition never downloads it.
const StageCanvas = lazy(() => import('./StageCanvas'));

export function detectTier(): QualityTier {
  const { connection, hardwareConcurrency } = navigator as Navigator & {
    connection?: { saveData?: boolean };
  };
  if (
    new URLSearchParams(location.search).has('print') ||
    matchMedia('(prefers-reduced-motion: reduce)').matches ||
    connection?.saveData
  ) {
    return 'print';
  }

  const gl = document.createElement('canvas').getContext('webgl2');
  if (!gl) return 'print';
  // Browsers cap live contexts, so give this one back.
  gl.getExtension('WEBGL_lose_context')?.loseContext();

  if (matchMedia('(pointer: coarse)').matches) return 'low';
  // shortcut: core count stands in for the GPU, use detect-gpu (spec 8.7) if tiers come out wrong.
  return hardwareConcurrency >= 8 ? 'high' : 'mid';
}

const fallBackToPrint = () =>
  useIssueStore.getState().setQualityTier('print');

/** A chunk or texture that fails to load must not take the page down with it. */
class PrintOnError extends Component<{ children: ReactNode }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch() {
    fallBackToPrint();
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

/** The 3D layer. Fills its parent; renders nothing in the print edition. */
export function Stage() {
  const tier = useIssueStore((s) => s.qualityTier);

  useEffect(() => {
    useIssueStore.getState().setQualityTier(detectTier());
  }, []);

  if (tier === 'print') return null;

  return (
    <PrintOnError>
      <Suspense>
        <StageCanvas onContextLost={fallBackToPrint} />
      </Suspense>
    </PrintOnError>
  );
}
