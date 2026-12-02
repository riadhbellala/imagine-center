import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { locale as rootLocale } from 'next/root-params';
import { hasLocale, NextIntlClientProvider } from 'next-intl';
import { getTranslations } from 'next-intl/server';

import { AppProviders } from '@/components/shared/AppProviders';
import { SectionTransitionController } from '@/components/layout/SectionTransitionController';
import { DemoSwitcher } from '@/components/shared/DemoSwitcher';
import { getDirection, routing } from '@/i18n/routing';
import { fontVariables } from '@/lib/config/fonts';
import { siteConfig } from '@/lib/config/site';

import '../globals.css';

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('common.metadata');
  return {
    title: { default: t('title'), template: `%s — ${siteConfig.name}` },
    description: t('description'),
  };
}

export default async function LocaleLayout({ children }: LayoutProps<'/[locale]'>) {
  const locale = await rootLocale();
  if (!hasLocale(routing.locales, locale)) notFound();

  const dir = getDirection(locale);

  return (
    <html lang={locale} dir={dir} className={fontVariables}>
      <body className="min-h-dvh">
        <NextIntlClientProvider>
          <AppProviders dir={dir}>
            {children}
            <DemoSwitcher />
            <SectionTransitionController />
          </AppProviders>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
