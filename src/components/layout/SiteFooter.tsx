import { Mail } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { UnderlineBar, underlineLink } from '@/components/motion/AnimatedUnderline';
import { BrandCurve } from '@/components/motion/BrandCurve';
import { FillButton } from '@/components/motion/FillButton';
import { HighlightWord } from '@/components/shared/HighlightWord';
import { SocialIcon } from '@/components/shared/SocialIcon';
import { publicNav, siteConfig } from '@/lib/config/site';
import { cn } from '@/lib/utils/cn';

import { GiantWordmark } from './GiantWordmark';

/** Ink tile sheet: closing headline, pill nav, socials, contacts, giant wordmark. */
export function SiteFooter() {
  const t = useTranslations('common.footer');
  const tb = useTranslations('common.branches');
  const tn = useTranslations('nav');
  const tbr = useTranslations('common.brand');

  const socials = [
    { network: 'instagram', href: siteConfig.instagram.url },
    { network: 'facebook', href: siteConfig.facebookUrl },
  ] as const;

  return (
    <footer className="relative isolate overflow-hidden rounded-sheet tile-dark sheet-pad pb-0!">
      <BrandCurve variant="c" className="-start-[10%] top-[3%] h-[40%] w-[120%] text-surface/10" />
      <div className="container-content flex flex-col gap-16">
        <div className="flex flex-col gap-10 xl:flex-row xl:items-start xl:justify-between">
          <div className="flex flex-col gap-5">
            <p
              className="text-h1 text-surface rtl:text-right"
              lang="en"
              dir="ltr"
              aria-label={tbr('sloganLabel')}
            >
              <span aria-hidden="true" className="block text-surface/55">
                {siteConfig.slogan.lead}
              </span>
              <span aria-hidden="true" className="block">
                {siteConfig.slogan.tail}{' '}
                <HighlightWord>{siteConfig.slogan.highlight}</HighlightWord>
                {siteConfig.slogan.end}
              </span>
            </p>
            <p className="max-w-[34ch] text-body-lg text-surface/60">{tbr('tagline')}</p>
          </div>

          <div className="flex flex-col gap-6 xl:items-end">
            <nav aria-label={t('navTitle')}>
              <ul className="flex flex-wrap gap-2 xl:justify-end">
                {publicNav.map((item) => (
                  <li key={item.key}>
                    <FillButton href={item.href} variant="outlineLight" size="md">
                      {tn(item.key)}
                    </FillButton>
                  </li>
                ))}
              </ul>
            </nav>
            <div className="flex flex-wrap items-center gap-4">
              <ul aria-label={t('socialTitle')} className="flex gap-2">
                {socials.map((social) => (
                  <li key={social.network}>
                    <a
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={t(`social.${social.network}`)}
                      className="group/social inline-flex size-11 items-center justify-center rounded-pill bg-surface/10 text-surface focus-ring transition-[background-color,color,scale] duration-ui ease-out outline-none hover:bg-surface hover:text-ink-900 active:scale-[0.94]"
                    >
                      <SocialIcon
                        network={social.network}
                        className="size-5 transition-[rotate,scale] duration-ui ease-out group-hover/social:scale-110 group-hover/social:-rotate-6"
                      />
                    </a>
                  </li>
                ))}
              </ul>
              <a
                href={`mailto:${siteConfig.hrEmail}`}
                className={cn(underlineLink, 'rounded-pill text-small focus-ring outline-none')}
              >
                <Mail className="size-4" strokeWidth={1.75} aria-hidden="true" />
                {t('hrTitle')}
                <UnderlineBar />
              </a>
            </div>
          </div>
        </div>

        <dl className="grid gap-8 border-t border-surface/10 pt-10 sm:grid-cols-2 xl:grid-cols-4">
          {siteConfig.phones.map((phone) => (
            <div key={phone.key} className="flex flex-col gap-2">
              <dt className="text-caption text-surface/50">{tb(phone.key)}</dt>
              <dd>
                <a
                  href={`tel:${phone.e164}`}
                  dir="ltr"
                  className={cn(
                    underlineLink,
                    'rounded-pill text-h4 tabular-nums focus-ring outline-none',
                  )}
                >
                  {phone.display}
                  <UnderlineBar />
                </a>
              </dd>
            </div>
          ))}
          <div className="flex flex-col gap-2">
            <dt className="text-caption text-surface/50">{t('contactTitle')}</dt>
            <dd>
              <a
                href={`mailto:${siteConfig.email}`}
                dir="ltr"
                className={cn(
                  underlineLink,
                  'rounded-pill text-h4 break-all focus-ring outline-none',
                )}
              >
                {siteConfig.email}
                <UnderlineBar />
              </a>
            </dd>
          </div>
          <div className="flex flex-col gap-2">
            <dt className="text-caption text-surface/50">{t('emailTitle')}</dt>
            <dd>
              <a
                href={`mailto:${siteConfig.hrEmail}`}
                dir="ltr"
                className={cn(
                  underlineLink,
                  'rounded-pill text-h4 break-all focus-ring outline-none',
                )}
              >
                {siteConfig.hrEmail}
                <UnderlineBar />
              </a>
            </dd>
          </div>
        </dl>
      </div>

      <div className="-mx-6 mt-12 md:-mx-10 xl:-mx-16">
        <GiantWordmark text="IMAGINE" />
      </div>
      <div className="container-content flex flex-wrap items-center justify-between gap-3 border-t border-surface/10 py-6 text-caption text-surface/50">
        <span>{t('copyright')}</span>
        <a
          href={siteConfig.websiteUrl}
          dir="ltr"
          aria-label={`${t('websiteTitle')} : ${siteConfig.website}`}
          className="rounded-pill focus-ring outline-none hover:text-surface"
        >
          {siteConfig.website}
        </a>
      </div>
    </footer>
  );
}
