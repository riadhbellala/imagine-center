import { getTranslations } from 'next-intl/server';

import { getBranches, getHomeImages } from '@/lib/data';
import { sectionIds, siteConfig, siteNav } from '@/lib/config/site';

import { NavCorner } from './NavCorner';
import type { NavContact, NavEntry } from './types';

/** Public site navigation: resolves labels, preview images and contacts, renders the corners. */
export async function SiteNav() {
  const [t, tc, tf, tb, images, branches] = await Promise.all([
    getTranslations('nav'),
    getTranslations('common.branches'),
    getTranslations('common.footer'),
    getTranslations('common.brand'),
    getHomeImages(),
    getBranches(),
  ]);

  const items: NavEntry[] = siteNav.map((item) => {
    const preview =
      item.preview.kind === 'photo'
        ? images[item.preview.key]
        : { src: item.preview.src, width: item.preview.width, height: item.preview.height };
    return {
      id: item.id,
      number: item.number,
      label: t(item.labelKey),
      href: item.href,
      anchor: item.anchor,
      watch: item.watch,
      preview: preview
        ? { ...preview, fit: item.preview.kind === 'photo' ? 'cover' : 'contain' }
        : null,
    };
  });

  const contacts: NavContact[] = siteConfig.phones.map((phone) => ({
    key: phone.key,
    title: tc(phone.key),
    phone: { display: phone.display, e164: phone.e164 },
    address: branches.find((branch) => branch.id === phone.key)?.address ?? null,
  }));

  return (
    <NavCorner
      items={items}
      heroId={sectionIds.hero}
      contacts={contacts}
      labels={{
        menu: t('menu.label'),
        open: t('menu.open'),
        close: t('menu.close'),
        indicator: t.raw('menu.indicator') as string,
        title: t('menu.title'),
        cta: t('cta'),
        rights: t('menu.rights'),
        social: t('menu.social'),
        socialNames: { instagram: tf('social.instagram'), facebook: tf('social.facebook') },
        tagline: tb('sloganLabel'),
        home: t('home'),
      }}
    />
  );
}
