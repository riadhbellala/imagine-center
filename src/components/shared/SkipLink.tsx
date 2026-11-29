import { useTranslations } from 'next-intl';

/** Keyboard users jump straight past the navigation to `#main`. */
export function SkipLink() {
  const t = useTranslations('common');

  return (
    <a
      href="#main"
      className="sr-only rounded-pill bg-ink-900 px-5 py-3 text-small text-surface focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-[60]"
    >
      {t('skipToContent')}
    </a>
  );
}
