'use client';

import type { ReactNode } from 'react';
import { CircleAlert } from 'lucide-react';
import * as m from 'motion/react-m';
import { AnimatePresence } from 'motion/react';

import { DURATION, EASE_OUT } from '@/lib/config/motion';

interface FormFieldProps {
  id: string;
  label: string;
  error?: string;
  errorId?: string;
  help?: string;
  helpId?: string;
  children: ReactNode;
}

/**
 * Label above (turns brand on focus), a 2px focus line growing from the centre under the input,
 * helper below, error sliding down with an icon.
 */
export function FormField({ id, label, error, errorId, help, helpId, children }: FormFieldProps) {
  return (
    <div className="group/field flex flex-col gap-2">
      <label
        htmlFor={id}
        className="text-small font-medium text-ink-900 transition-colors duration-ui group-focus-within/field:text-brand"
      >
        {label}
      </label>
      <div className="relative">
        {children}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-3 bottom-0 h-0.5 scale-x-0 rounded-pill bg-brand transition-[scale] duration-ui ease-out group-focus-within/field:scale-x-100"
        />
      </div>
      <AnimatePresence initial={false} mode="popLayout">
        {error ? (
          <m.p
            key="error"
            id={errorId}
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4, transition: { duration: DURATION.micro } }}
            transition={{ duration: DURATION.ui, ease: EASE_OUT }}
            className="flex items-center gap-1.5 text-small text-danger-ink"
          >
            <CircleAlert className="size-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
            {error}
          </m.p>
        ) : help ? (
          <m.p
            key="help"
            id={helpId}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: DURATION.micro } }}
            className="text-small text-ink-600"
          >
            {help}
          </m.p>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
