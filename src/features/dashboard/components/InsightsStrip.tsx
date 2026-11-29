'use client';

import { GraduationCap, UserX, Wallet, type LucideIcon } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { FillButton } from '@/components/motion/FillButton';
import { FOCUS_ITEM, FocusGroup } from '@/components/motion/FocusGroup';
import { Reveal } from '@/components/motion/Reveal';
import { SpotlightCard } from '@/components/motion/SpotlightCard';
import type { Overview } from '@/lib/data';
import { formatDA } from '@/lib/utils/format';
import { cn } from '@/lib/utils/cn';

interface InsightsStripProps {
  insights: Overview['insights'];
  onShowNextLevel: () => void;
}

interface Insight {
  key: string;
  icon: LucideIcon;
  title: string;
  text: string;
  cta: string;
  href?: string;
  onClick?: () => void;
  tone: 'blue' | 'sky';
}

/** The sales argument: what to act on today, computed from the data (never hardcoded). */
export function InsightsStrip({ insights, onShowNextLevel }: InsightsStripProps) {
  const t = useTranslations('dashboard.overview.insights');

  const items: Insight[] = [
    {
      key: 'unpaid',
      icon: Wallet,
      title: t('unpaidTitle', { count: insights.unpaid.students }),
      text: t('unpaidText', { amount: formatDA(insights.unpaid.amount) }),
      cta: t('unpaidCta'),
      href: '/dashboard/payments?status=unpaid',
      tone: 'blue',
    },
    {
      key: 'risk',
      icon: UserX,
      title: t('riskTitle', { count: insights.atRisk }),
      text: t('riskText'),
      cta: t('riskCta'),
      href: '/dashboard/attendance',
      tone: 'sky',
    },
    {
      key: 'next',
      icon: GraduationCap,
      title: t('nextTitle', { count: insights.nextLevel }),
      text: t('nextText'),
      cta: t('nextCta'),
      onClick: onShowNextLevel,
      tone: 'sky',
    },
  ];

  return (
    <FocusGroup className="grid gap-4 md:grid-cols-3">
      {items.map((item, index) => {
        const blue = item.tone === 'blue';
        const Icon = item.icon;
        return (
          <Reveal key={item.key} delay={0.1 + index * 0.07} className="h-full">
            <SpotlightCard
              tone={blue ? 'dark' : 'light'}
              className={cn(
                FOCUS_ITEM,
                'flex h-full flex-col justify-between gap-6 rounded-card p-5 md:p-6',
                blue ? 'tile-blue' : 'bg-sky text-ink-900',
              )}
            >
              <div className="relative z-[2] flex flex-col gap-3">
                <span
                  className={cn(
                    'inline-flex size-10 items-center justify-center rounded-pill',
                    blue ? 'bg-surface/15 text-surface' : 'bg-surface text-brand',
                  )}
                >
                  <Icon className="size-5" strokeWidth={1.75} aria-hidden="true" />
                </span>
                <h3 className="text-h4">{item.title}</h3>
                <p
                  className={cn(
                    'text-small tabular-nums',
                    blue ? 'text-surface/80' : 'text-ink-600',
                  )}
                >
                  {item.text}
                </p>
              </div>
              <FillButton
                href={item.href}
                onClick={item.onClick}
                variant={blue ? 'light' : 'outline'}
                size="md"
                arrow
                className="relative z-[2] self-start"
              >
                {item.cta}
              </FillButton>
            </SpotlightCard>
          </Reveal>
        );
      })}
    </FocusGroup>
  );
}
