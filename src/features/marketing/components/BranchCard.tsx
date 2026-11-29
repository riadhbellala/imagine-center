import { Clock, MapPin, Navigation, Phone } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { UnderlineBar, underlineLink } from '@/components/motion/AnimatedUnderline';
import { SpotlightCard } from '@/components/motion/SpotlightCard';
import type { Branch } from '@/lib/types';
import { cn } from '@/lib/utils/cn';

interface BranchCardProps {
  branch: Branch;
}

/** One pole: name, tap-to-call number, address and hours (placeholders until confirmed). */
export function BranchCard({ branch }: BranchCardProps) {
  const t = useTranslations('home.booking.branch');
  const tb = useTranslations('common.branches');

  return (
    <SpotlightCard
      tone="light"
      className="flex flex-col gap-5 rounded-card bg-surface p-6 shadow-soft"
    >
      <div className="relative z-[2] flex flex-wrap items-start justify-between gap-3">
        <h3 className="text-h4">{tb(branch.id)}</h3>
        <a
          href={`tel:${branch.phone.e164}`}
          dir="ltr"
          className={cn(underlineLink, 'rounded-pill text-h3 tabular-nums focus-ring outline-none')}
        >
          <Phone className="size-5" strokeWidth={1.75} aria-hidden="true" />
          {branch.phone.display}
          <span className="sr-only"> — {t('call')}</span>
          <UnderlineBar />
        </a>
      </div>

      <dl className="relative z-[2] grid gap-3 text-small sm:grid-cols-2">
        <div className="flex items-start gap-2">
          <MapPin
            className="mt-0.5 size-4 shrink-0 text-ink-600"
            strokeWidth={1.75}
            aria-hidden="true"
          />
          <div>
            <dt className="sr-only">{t('address')}</dt>
            <dd className={branch.address ? 'text-ink-900' : 'text-ink-600 italic'}>
              {branch.address ?? t('addressPending')}
            </dd>
          </div>
        </div>
        <div className="flex items-start gap-2">
          <Clock
            className="mt-0.5 size-4 shrink-0 text-ink-600"
            strokeWidth={1.75}
            aria-hidden="true"
          />
          <div>
            <dt className="sr-only">{t('hours')}</dt>
            <dd className={branch.hours ? 'text-ink-900' : 'text-ink-600 italic'}>
              {branch.hours ?? t('hoursPending')}
            </dd>
          </div>
        </div>
      </dl>

      {branch.mapsUrl ? (
        <a
          href={branch.mapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={cn(
            underlineLink,
            'relative z-[2] w-fit text-small font-medium focus-ring outline-none',
          )}
        >
          <Navigation className="size-4 rtl:-scale-x-100" strokeWidth={1.75} aria-hidden="true" />
          {t('directions')}
          <UnderlineBar />
        </a>
      ) : (
        <span
          aria-disabled="true"
          className="relative z-[2] inline-flex w-fit items-center gap-2 text-small text-ink-600"
        >
          <Navigation className="size-4 rtl:-scale-x-100" strokeWidth={1.75} aria-hidden="true" />
          {t('directions')}
        </span>
      )}
    </SpotlightCard>
  );
}
