'use client';

import { Check, CheckCheck } from 'lucide-react';
import * as m from 'motion/react-m';
import { useReducedMotion } from 'motion/react';
import { useTranslations } from 'next-intl';

import { SPRING } from '@/lib/config/motion';
import { cn } from '@/lib/utils/cn';

import type { LiveMessage } from '../lib/portal-context';

interface MessageBubbleProps {
  message: LiveMessage;
  time: string;
  /** Messages sent during the demo spring in. */
  animate: boolean;
}

/** Student = brand bubble at the end, advisor = white bubble at the start. */
export function MessageBubble({ message, time, animate }: MessageBubbleProps) {
  const t = useTranslations('portal.messages');
  const reduce = useReducedMotion();
  const mine = message.from === 'student';
  const text = message.textKey ? t(`thread.${message.textKey}` as never) : message.text;

  return (
    <m.li
      className={cn(
        'flex max-w-[82%] flex-col gap-1',
        mine ? 'items-end self-end' : 'items-start self-start',
      )}
      initial={animate && !reduce ? { opacity: 0, y: 16, scale: 0.92 } : false}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={SPRING.snappy}
      style={{ transformOrigin: mine ? 'bottom right' : 'bottom left' }}
    >
      <p
        className={cn(
          'rounded-card px-4 py-3 text-body',
          mine
            ? 'rounded-ee-input bg-brand text-surface'
            : 'rounded-es-input bg-surface text-ink-900 shadow-soft',
        )}
      >
        {text}
      </p>
      <span className="flex items-center gap-1 px-1 text-caption text-ink-600 tabular-nums">
        {time}
        {mine && message.state ? (
          message.state === 'read' ? (
            <span className="inline-flex items-center gap-0.5 text-brand">
              <CheckCheck className="size-3.5" strokeWidth={2} aria-hidden="true" />
              {t('read')}
            </span>
          ) : (
            <span className="inline-flex items-center gap-0.5">
              <Check className="size-3.5" strokeWidth={2} aria-hidden="true" />
              {t('sent')}
            </span>
          )
        ) : null}
      </span>
    </m.li>
  );
}
