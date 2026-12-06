'use client';
import { useEffect, useRef } from 'react';

/** Native <dialog> opened modally on mount. Without onDismiss, Escape can't close it. */
export function Modal({ children, labelledBy, onDismiss }: {
  children: React.ReactNode; labelledBy: string; onDismiss?: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) d.showModal();
    return () => d?.close();
  }, []);
  return (
    <dialog
      ref={ref}
      className="modal"
      aria-labelledby={labelledBy}
      onCancel={(e) => { e.preventDefault(); onDismiss?.(); }}
    >
      {children}
    </dialog>
  );
}
