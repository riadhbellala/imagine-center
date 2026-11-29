import { useTranslations } from 'next-intl';

import { Container } from '@/components/shared/Container';
import { PageSheet } from '@/components/shared/PageSheet';
import { RevealHeading } from '@/components/motion/RevealHeading';
import { FillButton } from '@/components/motion/FillButton';

export default function NotFound() {
  const t = useTranslations('common.notFound');

  return (
    <div className="page-frame min-h-dvh">
      <PageSheet
        as="main"
        id="main"
        className="flex flex-1 items-center"
        curve={{
          variant: 'c',
          mode: 'mount',
          className: '-start-[10%] top-[18%] h-[45%] w-[120%]',
        }}
      >
        <Container className="flex flex-col items-start gap-6">
          <RevealHeading as="h1" muted={t('muted')} strong={t('strong')} />
          <p className="measure text-body-lg text-ink-600">{t('description')}</p>
          <FillButton href="/" variant="dark">
            {t('backHome')}
          </FillButton>
        </Container>
      </PageSheet>
    </div>
  );
}
