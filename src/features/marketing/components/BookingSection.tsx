import { MessageCircle } from 'lucide-react';

import { useTranslations } from 'next-intl';

import { FillButton } from '@/components/motion/FillButton';
import { Reveal } from '@/components/motion/Reveal';
import { RevealHeading } from '@/components/motion/RevealHeading';
import { Container } from '@/components/shared/Container';
import { PageSheet } from '@/components/shared/PageSheet';
import { sectionIds, siteConfig } from '@/lib/config/site';
import type { Branch } from '@/lib/types';

import { BookingForm } from '@/features/booking/components/BookingForm';
import { BranchCard } from './BranchCard';

interface BookingSectionProps {
  branches: Branch[];
}

/** 07 — Sky sheet: self-assembling pre-registration form + both branches + WhatsApp. */
export function BookingSection({ branches }: BookingSectionProps) {
  const t = useTranslations('home.booking');
  const id = sectionIds.contact;

  return (
    <PageSheet
      id={id}
      tone="sky"
      aria-labelledby={`${id}-title`}
      curve={{ variant: 'a', className: '-start-[12%] top-[2%] h-[36%] w-[78%]' }}
    >
      <Container className="grid gap-10 xl:grid-cols-12 xl:gap-6">
        <div className="flex flex-col gap-8 xl:col-span-6">
          <div className="flex flex-col items-start gap-5">
            <RevealHeading id={`${id}-title`} muted={t('muted')} strong={t('strong')} />
            <Reveal delay={0.2}>
              <p className="max-w-[44ch] text-body-lg text-ink-600">{t('text')}</p>
            </Reveal>
          </div>
          <BookingForm />
        </div>

        <div className="flex flex-col gap-3 xl:col-span-5 xl:col-start-8 xl:pt-40">
          {branches.map((branch, index) => (
            <Reveal key={branch.id} from="end" delay={0.1 + index * 0.08}>
              <BranchCard branch={branch} />
            </Reveal>
          ))}
          <Reveal delay={0.3}>
            <FillButton
              href={siteConfig.whatsappUrl}
              external
              variant="dark"
              icon={<MessageCircle className="size-5" strokeWidth={1.75} aria-hidden="true" />}
            >
              {t('whatsapp')}
            </FillButton>
          </Reveal>
        </div>
      </Container>
    </PageSheet>
  );
}
