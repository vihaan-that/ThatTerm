import { useLayoutEffect, useRef, type ReactNode } from 'react';

/**
 * A native modal dialog behind a halftone scrim, open while mounted. The browser traps focus,
 * closes on Esc and gives focus back afterwards.
 */
export function Modal({
  onClose,
  children,
  ...label
}: {
  onClose: () => void;
  children: ReactNode;
  'aria-label'?: string;
  'aria-labelledby'?: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  // A layout effect, so it closes before the node is removed. Otherwise focus isn't given back.
  useLayoutEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  return (
    <dialog
      ref={ref}
      role="dialog"
      aria-modal="true"
      {...label}
      className="halftone fixed inset-0 flex h-dvh max-h-none w-screen max-w-none overflow-x-hidden overflow-y-auto overscroll-contain bg-line/60"
      onClose={({ currentTarget }) => {
        // This event comes late: by then the dialog may be gone, or open again.
        if (currentTarget.isConnected && !currentTarget.open) onClose();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      {children}
    </dialog>
  );
}
