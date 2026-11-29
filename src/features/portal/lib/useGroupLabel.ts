'use client';

import { useTranslations } from 'next-intl';

import type { Group } from '@/lib/types';

/** "Anglais B1" / "الإنجليزية B1". */
export function useGroupLabel(): (group: Pick<Group, 'languageId' | 'level'>) => string {
  const t = useTranslations('home.languageNames');
  return (group) => `${t(group.languageId)} ${group.level}`;
}
