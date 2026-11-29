import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';

import { TestShell } from '@/features/placement-test/components/TestShell';
import { getLanguages } from '@/lib/data';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('placementTest');
  return { title: t('metaTitle') };
}

export default async function PlacementTestPage() {
  const [languages, ta, tr] = await Promise.all([
    getLanguages(),
    getTranslations('home.audiences'),
    getTranslations('placementTest.result'),
  ]);
  const english = languages.find((language) => language.id === 'english');

  return (
    <TestShell
      courseImage={english?.image ?? null}
      courseTags={[
        english && english.audiences.length > 1 ? ta('both') : ta('adults'),
        tr('onsite'),
      ]}
    />
  );
}
