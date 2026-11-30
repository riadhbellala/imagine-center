import { CalendarCheck, ClipboardCheck, Library, Smartphone } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { FOCUS_ITEM, FocusGroup } from '@/components/motion/FocusGroup';
import { Reveal } from '@/components/motion/Reveal';
import { cn } from '@/lib/utils/cn';

const CELLS = [
  { key: 'library', icon: Library, tone: 'bg-sky' },
  { key: 'portal', icon: Smartphone, tone: 'tile-dark text-surface' },
  { key: 'attendance', icon: CalendarCheck, tone: 'bg-surface-inset' },
  { key: 'review', icon: ClipboardCheck, tone: 'tile-blue text-surface' },
] as const;

/** What every course includes: four cells, one line each. */
export function IncludedBento() {
  const t = useTranslations('courses.included');
  return (
    <div className="flex flex-col gap-6">
      <h2 className="text-h2 text-ink-900">{t('title')}</h2>
      <FocusGroup className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {CELLS.map(({ key, icon: Icon, tone }, index) => (
          <Reveal key={key} delay={index * 0.06} className="h-full">
            <div
              className={cn(
                FOCUS_ITEM,
                'flex h-full flex-col gap-8 rounded-card p-6 transition-[translate,rotate] duration-ui ease-out can-hover:hover:-translate-y-1 can-hover:hover:-rotate-1',
                tone,
              )}
            >
              <Icon className="size-6" strokeWidth={1.5} aria-hidden="true" />
              <div className="flex flex-col gap-1.5">
                <h3 className="text-h4">{t(`${key}.title`)}</h3>
                <p className="text-small opacity-75">{t(`${key}.text`)}</p>
              </div>
            </div>
          </Reveal>
        ))}
      </FocusGroup>
    </div>
  );
}
