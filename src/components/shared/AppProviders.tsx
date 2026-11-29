'use client';

import type { ReactNode } from 'react';
import { LazyMotion, MotionConfig } from 'motion/react';
import { Direction } from 'radix-ui';

import { TooltipProvider } from '@/components/ui/tooltip';
import type { TextDirection } from '@/i18n/routing';

interface AppProvidersProps {
  dir: TextDirection;
  children: ReactNode;
}

const loadFeatures = () => import('@/lib/motion/features').then((module) => module.default);

/**
 * Client providers: Radix reading direction, tooltips, and motion.
 * LazyMotion + `m` components keep the motion runtime out of the initial bundle;
 * `reducedMotion="user"` drops transform animations for users who ask for less motion.
 */
export function AppProviders({ dir, children }: AppProvidersProps) {
  return (
    <Direction.Provider dir={dir}>
      <LazyMotion features={loadFeatures} strict>
        <MotionConfig reducedMotion="user">
          <TooltipProvider delayDuration={200}>{children}</TooltipProvider>
        </MotionConfig>
      </LazyMotion>
    </Direction.Provider>
  );
}
