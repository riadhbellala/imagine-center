'use client';

import { Menu } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { useState, type ReactNode } from 'react';

import { Logo } from '@/components/shared/Logo';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { getDirection } from '@/i18n/routing';

import { DashboardNav } from './DashboardNav';

interface DashboardMobileNavProps {
  /** Server-rendered sidebar footer (admin card). */
  footer: ReactNode;
  className?: string;
}

/** The floating sidebar as a Sheet below lg. Enters from the inline-start edge. */
export function DashboardMobileNav({ footer, className }: DashboardMobileNavProps) {
  const [open, setOpen] = useState(false);
  const t = useTranslations('nav.dashboard');
  const tc = useTranslations('common');
  const side = getDirection(useLocale()) === 'rtl' ? 'right' : 'left';

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="secondary" size="icon" className={className} aria-label={tc('openMenu')}>
          <Menu strokeWidth={1.75} aria-hidden="true" />
        </Button>
      </SheetTrigger>
      <SheetContent
        side={side}
        closeLabel={tc('close')}
        className="w-(--sidebar-width) gap-8 bg-sidebar p-4"
      >
        <SheetHeader className="h-12 justify-center p-0 px-4">
          <SheetTitle className="sr-only">{t('label')}</SheetTitle>
          <Logo />
        </SheetHeader>
        <div className="flex-1">
          <DashboardNav onNavigate={() => setOpen(false)} />
        </div>
        {footer}
      </SheetContent>
    </Sheet>
  );
}
