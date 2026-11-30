import { ArrowUpRight } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { BrandCurve } from '@/components/motion/BrandCurve';
import { Reveal } from '@/components/motion/Reveal';
import { RevealHeading } from '@/components/motion/RevealHeading';
import { RollingLabel } from '@/components/motion/RollingLabel';
import { Link } from '@/i18n/navigation';
import { sectionIds } from '@/lib/config/site';
import type { ImageAsset } from '@/lib/types';

import { TestPhoto } from './TestPhoto';

interface PlacementTestBandProps {
  image: ImageAsset | null;
  /** Section anchor (defaults to the homepage one; the course pages pass their own). */
  anchorId?: string;
}

/** 06 — The page's one centred moment: ink card + photo, directly on the canvas. */
export function PlacementTestBand({ image, anchorId }: PlacementTestBandProps) {
  const t = useTranslations('home.test');
  const ti = useTranslations('home.images');
  const id = anchorId ?? sectionIds.placementTest;

  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className="grid gap-(--frame-gap) xl:grid-cols-12"
    >
      <div className="relative isolate flex min-h-[28rem] flex-col items-center justify-center gap-8 overflow-hidden rounded-sheet tile-dark sheet-pad text-center xl:col-span-5">
        <BrandCurve
          variant="a"
          className="-start-16 -top-4 h-[60%] w-[140%] text-surface/15 rtl:-scale-x-100"
        />
        <div className="flex flex-col items-center gap-4">
          <RevealHeading id={`${id}-title`} tone="dark" muted={t('muted')} strong={t('strong')} />
          <Reveal delay={0.3}>
            <ul className="flex flex-wrap justify-center gap-x-8 gap-y-1 text-body text-surface/70">
              <li>{t('facts.questions')}</li>
              <li>{t('facts.minutes')}</li>
              <li>{t('facts.result')}</li>
            </ul>
          </Reveal>
        </div>

        <Reveal delay={0.4}>
          {/* The blue circle floods the whole pill from the end side on hover (origin-aware). */}
          <Link
            href="/placement-test"
            className="group/roll relative isolate inline-flex h-14 items-center overflow-hidden rounded-pill bg-surface ps-7 pe-16 text-body font-medium text-ink-900 focus-ring transition-[color,scale] duration-ui ease-out outline-none hover:text-surface focus-visible:text-surface active:scale-[0.97]"
          >
            <span
              aria-hidden="true"
              className="absolute inset-0 -z-10 bg-brand transition-[clip-path] duration-[800ms] ease-out [clip-path:circle(22px_at_calc(100%-28px)_50%)] group-hover/roll:[clip-path:circle(150%_at_calc(100%-28px)_50%)] group-focus-visible/roll:[clip-path:circle(150%_at_calc(100%-28px)_50%)] rtl:[clip-path:circle(22px_at_28px_50%)] rtl:group-hover/roll:[clip-path:circle(150%_at_28px_50%)] rtl:group-focus-visible/roll:[clip-path:circle(150%_at_28px_50%)]"
            />
            <RollingLabel>{t('cta')}</RollingLabel>
            <ArrowUpRight
              aria-hidden="true"
              strokeWidth={1.75}
              className="absolute end-[18px] size-5 text-surface transition-[rotate] duration-ui ease-out group-hover/roll:rotate-45 rtl:-scale-x-100 rtl:group-hover/roll:-rotate-45"
            />
          </Link>
        </Reveal>
      </div>

      <Reveal delay={0.1} className="xl:col-span-7">
        <TestPhoto
          image={image}
          alt={ti('test')}
          fallbackLabel={ti('placeholder')}
          level="B1"
          levelLabel={t('badgeLabel')}
        />
      </Reveal>
    </section>
  );
}
