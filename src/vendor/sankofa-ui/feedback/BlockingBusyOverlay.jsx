import React, { useEffect } from 'react';
import { syncInertTarget } from '../native/overlayInert.js';

/**
 * BlockingBusyOverlay — Full-screen blocking loader with automatic `inert`
 * management on the underlying application shell to prevent keyboard focus
 * traps and accidental clicks during large-dataset operations.
 */
export function BlockingBusyOverlay({
  isBusy = false,
  title = 'Working…',
  subtitle = 'Please wait a moment',
  inertTargetRef = null,
  inertSelector = '',
  inline = false,
  className = '',
}) {
  useEffect(() => {
    const target = inertTargetRef?.current || (inertSelector && typeof document !== 'undefined' ? document.querySelector(inertSelector) : null);
    syncInertTarget(target, isBusy);
    return () => {
      syncInertTarget(target, false);
    };
  }, [isBusy, inertTargetRef, inertSelector]);

  if (!isBusy) return null;

  const positionClass = inline
    ? 'relative min-h-44 w-full rounded-2xl'
    : 'fixed inset-0 z-[9500]';

  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className={`${positionClass} pointer-events-auto flex items-center justify-center bg-slate-950/75 p-5 backdrop-blur-md ${className}`}
    >
      <div className="flex w-full max-w-xs flex-col items-center gap-3 rounded-2xl border border-slate-700/70 bg-slate-900/95 px-6 py-5 text-center shadow-2xl">
        <div
          aria-hidden="true"
          className="h-9 w-9 animate-spin rounded-full border-[3px] border-amber-400/20 border-r-sky-400 border-t-amber-400"
        />
        <div className="sankofa-heading-balance text-sm font-semibold text-white">
          {title}
        </div>
        {subtitle && (
          <div className="sankofa-copy-pretty text-xs text-slate-400">
            {subtitle}
          </div>
        )}
      </div>
    </div>
  );
}

export default BlockingBusyOverlay;
