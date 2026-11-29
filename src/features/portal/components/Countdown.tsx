'use client';

import { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';

interface CountdownProps {
  /** Minutes left at the demo clock. */
  minutes: number;
}

/**
 * Live pill "Dans 2 h 15": starts from the fixed demo clock and ticks with real time.
 * TODO: compute from the real clock in production.
 */
export function Countdown({ minutes }: CountdownProps) {
  const t = useTranslations('portal.home');
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    const start = Date.now();
    const id = window.setInterval(
      () => setElapsed(Math.floor((Date.now() - start) / 60_000)),
      15_000,
    );
    return () => window.clearInterval(id);
  }, []);

  const left = Math.max(0, minutes - elapsed);
  const hours = Math.floor(left / 60);
  const mins = String(left % 60).padStart(2, '0');

  return (
    <span className="inline-flex h-8 items-center gap-2 rounded-pill bg-surface/10 px-3 text-small text-surface tabular-nums">
      <span aria-hidden="true" className="relative flex size-2">
        <span className="absolute inset-0 animate-ping rounded-pill bg-sky/70 motion-reduce:hidden" />
        <span className="relative size-2 rounded-pill bg-sky" />
      </span>
      <span aria-hidden="true">{t('countdown', { hours, minutes: mins })}</span>
      <span className="sr-only">{t('countdownA11y', { hours, minutes: left % 60 })}</span>
    </span>
  );
}
