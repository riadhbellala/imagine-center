'use client';

import { useEffect, useRef, useState } from 'react';
import { SendHorizontal } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';

import { Reveal } from '@/components/motion/Reveal';
import { StudentAvatar } from '@/components/shared/StudentAvatar';
import type { AppLocale } from '@/i18n/routing';
import { INTL_LOCALE } from '@/lib/utils/format';

import { usePortal } from '../lib/portal-context';
import { AdvisorCard } from './AdvisorCard';
import { MessageBubble } from './MessageBubble';
import { ScreenTitle } from './ScreenTitle';

/** Thread with the advisor; sending appends with a spring and a fake "lu" a second later. */
export function MessagesScreen() {
  const t = useTranslations('portal.messages');
  const locale = useLocale() as AppLocale;
  const { data, messages, sendMessage } = usePortal();
  const advisor = data.abroad.advisor;
  const [draft, setDraft] = useState('');
  const endRef = useRef<HTMLDivElement>(null);
  const [initialCount] = useState(messages.length);
  const timeFormat = new Intl.DateTimeFormat(INTL_LOCALE[locale], {
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });

  useEffect(() => {
    if (messages.length > initialCount)
      endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages.length, initialCount]);

  return (
    <div className="flex flex-col gap-3">
      <ScreenTitle muted={t('titleMuted')} strong={t('titleStrong')} />
      {/* Desktop: the thread beside the advisor card (appointment, WhatsApp). */}
      <div className="grid gap-3 lg:grid-cols-12 lg:items-start lg:gap-5 lg:px-4 lg:pt-3">
        <div className="flex min-w-0 flex-col gap-3 lg:col-span-8">
          <Reveal delay={0.05} blur={6} className="px-4 pt-3 lg:hidden">
            <div className="flex items-center gap-3 rounded-card bg-surface p-3 shadow-soft">
              <StudentAvatar firstName={advisor.firstName} lastName={advisor.lastName} size="md" />
              <div className="flex flex-col">
                <span className="text-body font-medium text-ink-900">{`${advisor.firstName} ${advisor.lastName}`}</span>
                <span className="text-small text-ink-600">{t('role')}</span>
              </div>
            </div>
          </Reveal>
          <Reveal delay={0.1} blur={6} className="px-4 lg:px-0">
            <ol className="flex flex-col gap-3 pt-2" aria-live="polite">
              {messages.map((message, index) => (
                <MessageBubble
                  key={message.id}
                  message={message}
                  time={timeFormat.format(new Date(message.at))}
                  animate={index >= initialCount}
                />
              ))}
            </ol>
            <div ref={endRef} className="h-2" />
          </Reveal>
          <form
            onSubmit={(event) => {
              event.preventDefault();
              const text = draft.trim();
              if (!text) return;
              sendMessage(text);
              setDraft('');
            }}
            className="sticky bottom-24 z-10 mx-4 mt-2 flex items-center gap-2 rounded-pill bg-surface p-1.5 ps-5 shadow-float has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-2 has-[input:focus-visible]:outline-ring lg:mx-0"
          >
            <label className="flex-1">
              <span className="sr-only">{t('placeholder')}</span>
              <input
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                placeholder={t('placeholder')}
                className="h-11 w-full bg-transparent text-body text-ink-900 outline-none placeholder:text-ink-400"
              />
            </label>
            <button
              type="submit"
              disabled={!draft.trim()}
              aria-label={t('send')}
              className="inline-flex size-11 shrink-0 items-center justify-center rounded-pill bg-brand text-surface focus-ring transition-[scale,opacity] duration-ui outline-none active:scale-95 disabled:opacity-40"
            >
              <SendHorizontal
                className="size-5 rtl:-scale-x-100"
                strokeWidth={1.75}
                aria-hidden="true"
              />
            </button>
          </form>
        </div>
        <Reveal delay={0.1} blur={6} className="hidden lg:sticky lg:top-4 lg:col-span-4 lg:block">
          <AdvisorCard
            advisor={advisor}
            appointment={data.abroad.nextAppointment}
            phone={data.abroadPhone}
          />
        </Reveal>
      </div>
    </div>
  );
}
