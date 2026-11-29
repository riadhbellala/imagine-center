'use client';

import { useTranslations } from 'next-intl';

import { Reveal } from '@/components/motion/Reveal';

import { usePortal } from '../lib/portal-context';
import { AdvisorCard } from './AdvisorCard';
import { BoardingPassHero } from './BoardingPassHero';
import { GreetingHeader } from './GreetingHeader';
import { NextStepCard } from './NextStepCard';

/** Karim's home: greeting, boarding-pass hero, next step, advisor. */
export function AbroadHome() {
  const t = useTranslations('portal.home');
  const { data, documents, href } = usePortal();
  const file = data.abroad;
  const missing = documents.filter((d) => d.status === 'missing').length;

  return (
    <div className="flex flex-col gap-3">
      <GreetingHeader
        firstName={file.firstName}
        lastName={file.lastName}
        greeting={t('greeting', { name: file.firstName })}
        line={t('abroadLine')}
      />
      <div className="grid gap-3 px-4 pt-2 lg:grid-cols-12 lg:items-start lg:gap-5 lg:pt-4">
        <Reveal delay={0.05} blur={6} className="lg:col-span-7 lg:row-span-2">
          <BoardingPassHero file={file} />
        </Reveal>
        {missing > 0 ? (
          <Reveal delay={0.12} blur={6} className="lg:col-span-5 lg:col-start-8">
            <NextStepCard missing={missing} href={href('/portal/documents')} />
          </Reveal>
        ) : null}
        <Reveal delay={0.18} blur={6} className="lg:col-span-5 lg:col-start-8">
          <AdvisorCard
            advisor={file.advisor}
            appointment={file.nextAppointment}
            phone={data.abroadPhone}
          />
        </Reveal>
      </div>
    </div>
  );
}
