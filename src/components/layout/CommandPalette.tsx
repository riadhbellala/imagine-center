'use client';

import { useEffect, useState, useSyncExternalStore } from 'react';
import { Command } from 'cmdk';
import {
  CalendarCheck,
  ClipboardCheck,
  LayoutDashboard,
  Search,
  Users,
  Wallet,
  WalletCards,
  type LucideIcon,
} from 'lucide-react';
import * as m from 'motion/react-m';
import { AnimatePresence } from 'motion/react';
import { useTranslations } from 'next-intl';
import { Dialog } from 'radix-ui';

import { useDemoStore } from '@/features/dashboard/lib/demo-store';
import { useRouter } from '@/i18n/navigation';
import { DURATION, EASE_OUT } from '@/lib/config/motion';

/**
 * ⌘K / Ctrl+K command palette: pages, actions, students (name or phone) and groups.
 * The topbar trigger opens the same palette.
 */
export function CommandPalette() {
  const t = useTranslations('dashboard.command');
  const tn = useTranslations('nav.dashboard');
  const tl = useTranslations('home.languageNames');
  const router = useRouter();
  const { state } = useDemoStore();
  const [open, setOpen] = useState(false);
  const isMac = useSyncExternalStore(
    () => () => {},
    () => /Mac|iPhone|iPad/.test(navigator.platform),
    () => true,
  );

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setOpen((value) => !value);
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const groupLabel = (groupId: string) => {
    const group = state.groups.find((g) => g.id === groupId);
    return group ? `${tl(group.languageId)} ${group.level}` : '';
  };

  function go(href: string) {
    setOpen(false);
    router.push(href);
  }

  const item =
    'flex h-11 cursor-pointer items-center gap-3 rounded-input px-3 text-small text-ink-900 data-[selected=true]:bg-surface-inset';
  const heading =
    '[&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:pt-3 [&_[cmdk-group-heading]]:pb-1.5 [&_[cmdk-group-heading]]:text-caption [&_[cmdk-group-heading]]:text-ink-600';

  const pages: Array<{ href: string; label: string; icon: LucideIcon }> = [
    { href: '/dashboard', label: tn('overview'), icon: LayoutDashboard },
    { href: '/dashboard/payments', label: tn('payments'), icon: Wallet },
    { href: '/dashboard/attendance', label: tn('attendance'), icon: CalendarCheck },
  ];
  const actions: Array<{ href: string; label: string; icon: LucideIcon }> = [
    { href: '/dashboard/payments?record=1', label: t('actions.recordPayment'), icon: WalletCards },
    {
      href: '/dashboard/attendance?rollcall=1',
      label: t('actions.rollCall'),
      icon: ClipboardCheck,
    },
    { href: '/dashboard/payments?status=unpaid', label: t('actions.unpaid'), icon: Wallet },
  ];

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="hidden h-10 w-full max-w-xs items-center gap-3 rounded-pill bg-surface ps-4 pe-2 text-small text-ink-600 shadow-soft focus-ring transition-colors outline-none hover:text-ink-900 md:flex"
      >
        <Search className="size-4" strokeWidth={1.75} aria-hidden="true" />
        <span className="flex-1 text-start">{t('trigger')}</span>
        <kbd
          className="rounded-input bg-surface-inset px-2 py-0.5 text-caption text-ink-600"
          dir="ltr"
        >
          {isMac ? '⌘K' : 'Ctrl K'}
        </kbd>
      </button>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={t('trigger')}
        className="inline-flex size-10 items-center justify-center rounded-pill bg-surface text-ink-900 shadow-soft focus-ring outline-none md:hidden"
      >
        <Search className="size-4" strokeWidth={1.75} aria-hidden="true" />
      </button>

      <Dialog.Root open={open} onOpenChange={setOpen}>
        <AnimatePresence>
          {open ? (
            <Dialog.Portal forceMount>
              <Dialog.Overlay asChild forceMount>
                <m.div
                  className="fixed inset-0 z-50 bg-overlay"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: DURATION.micro }}
                />
              </Dialog.Overlay>
              <Dialog.Content asChild forceMount aria-describedby={undefined}>
                <m.div
                  className="fixed start-1/2 top-[12vh] z-50 w-[min(36rem,calc(100%-1.5rem))] -translate-x-1/2 overflow-hidden rounded-tile bg-surface shadow-float outline-none rtl:translate-x-1/2"
                  initial={{ opacity: 0, scale: 0.96, y: -8 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.98, transition: { duration: DURATION.micro } }}
                  transition={{ duration: DURATION.ui, ease: EASE_OUT }}
                >
                  <Dialog.Title className="sr-only">{t('label')}</Dialog.Title>
                  <Command label={t('label')} className="flex flex-col">
                    <div className="flex items-center gap-3 border-b border-line px-4">
                      <Search
                        className="size-4 text-ink-600"
                        strokeWidth={1.75}
                        aria-hidden="true"
                      />
                      <Command.Input
                        autoFocus
                        placeholder={t('placeholder')}
                        className="h-14 flex-1 bg-transparent text-body text-ink-900 outline-none placeholder:text-ink-600"
                      />
                    </div>
                    <Command.List
                      className="max-h-[min(60vh,26rem)] overflow-y-auto p-2"
                      data-lenis-prevent
                    >
                      <Command.Empty className="px-3 py-8 text-center text-small text-ink-600">
                        {t('empty')}
                      </Command.Empty>
                      <Command.Group heading={t('groups.actions')} className={heading}>
                        {actions.map(({ href, label, icon: Icon }) => (
                          <Command.Item
                            key={href}
                            value={label}
                            onSelect={() => go(href)}
                            className={item}
                          >
                            <Icon
                              className="size-4 text-brand"
                              strokeWidth={1.75}
                              aria-hidden="true"
                            />
                            {label}
                          </Command.Item>
                        ))}
                      </Command.Group>
                      <Command.Group heading={t('groups.pages')} className={heading}>
                        {pages.map(({ href, label, icon: Icon }) => (
                          <Command.Item
                            key={href}
                            value={label}
                            onSelect={() => go(href)}
                            className={item}
                          >
                            <Icon
                              className="size-4 text-ink-600"
                              strokeWidth={1.75}
                              aria-hidden="true"
                            />
                            {label}
                          </Command.Item>
                        ))}
                      </Command.Group>
                      <Command.Group heading={t('groups.students')} className={heading}>
                        {state.students.map((student) => {
                          const name = `${student.firstName} ${student.lastName}`;
                          return (
                            <Command.Item
                              key={student.id}
                              value={`${name} ${student.phone}`}
                              onSelect={() => go(`/dashboard/payments?student=${student.id}`)}
                              className={item}
                            >
                              <span className="inline-flex size-7 items-center justify-center rounded-pill bg-sky text-caption text-brand">
                                {student.firstName[0]}
                                {student.lastName[0]}
                              </span>
                              <span className="flex-1 truncate">{name}</span>
                              <span className="text-caption text-ink-600 tabular-nums" dir="ltr">
                                {student.phone}
                              </span>
                              <span className="text-caption text-ink-600">
                                {groupLabel(student.groupId)}
                              </span>
                            </Command.Item>
                          );
                        })}
                      </Command.Group>
                      <Command.Group heading={t('groups.classGroups')} className={heading}>
                        {state.groups.map((group) => (
                          <Command.Item
                            key={group.id}
                            value={`${tl(group.languageId)} ${group.level} ${group.room}`}
                            onSelect={() => go(`/dashboard/attendance?group=${group.id}`)}
                            className={item}
                          >
                            <Users
                              className="size-4 text-ink-600"
                              strokeWidth={1.75}
                              aria-hidden="true"
                            />
                            {tl(group.languageId)} {group.level}
                            <span className="ms-auto text-caption text-ink-600">{group.room}</span>
                          </Command.Item>
                        ))}
                      </Command.Group>
                    </Command.List>
                    <div className="border-t border-line px-4 py-2.5 text-caption text-ink-600">
                      {t('hint')}
                    </div>
                  </Command>
                </m.div>
              </Dialog.Content>
            </Dialog.Portal>
          ) : null}
        </AnimatePresence>
      </Dialog.Root>
    </>
  );
}
