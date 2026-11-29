'use client';

import { FileWarning } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { FillButton } from '@/components/motion/FillButton';

interface NextStepCardProps {
  missing: number;
  href: string;
}

/** What to do now: the missing documents, with the screen's one primary action. */
export function NextStepCard({ missing, href }: NextStepCardProps) {
  const t = useTranslations('portal.home');
  return (
    <section className="flex flex-col gap-4 rounded-card bg-surface p-5 shadow-soft">
      <div className="flex items-start gap-3">
        <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-pill bg-danger-tint text-danger-ink">
          <FileWarning className="size-5" strokeWidth={1.75} aria-hidden="true" />
        </span>
        <div className="flex flex-col gap-0.5">
          <h2 className="text-caption text-ink-600">{t('nextStep')}</h2>
          <p className="text-h4 text-ink-900">{t('nextStepTitle')}</p>
          <p className="text-small text-danger-ink">{t('missing', { count: missing })}</p>
        </div>
      </div>
      <FillButton href={href} size="lg" arrow className="w-full">
        {t('seeDocuments')}
      </FillButton>
    </section>
  );
}
