'use client';

import { useId, useRef, useState, type FormEvent } from 'react';
import { Plus } from 'lucide-react';
import * as m from 'motion/react-m';
import { AnimatePresence } from 'motion/react';
import { useTranslations } from 'next-intl';
import { Dialog } from 'radix-ui';
import { toast } from 'sonner';

import { FillButton } from '@/components/motion/FillButton';
import { Input } from '@/components/ui/input';
import { DURATION, EASE_OUT } from '@/lib/config/motion';

interface NewStudentDialogProps {
  groups: Array<{ id: string; label: string }>;
}

/** "Nouvel étudiant": a short demo form in a dialog that scales out of its button. */
export function NewStudentDialog({ groups }: NewStudentDialogProps) {
  const t = useTranslations('dashboard.overview.newStudent');
  const uid = useId();
  const triggerRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [origin, setOrigin] = useState('50% 50%');
  const [error, setError] = useState<string | null>(null);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const first = String(data.get('firstName') ?? '').trim();
    const last = String(data.get('lastName') ?? '').trim();
    if (!first || !last) {
      setError(t('required'));
      return;
    }
    const group = groups.find((option) => option.id === data.get('group'))?.label ?? '';
    setOpen(false);
    setError(null);
    // TODO: connect to Supabase (insert into students).
    toast(t('toast', { name: `${first} ${last}`, group }));
  }

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <div ref={triggerRef}>
        <FillButton
          variant="dark"
          size="md"
          onClick={() => setOpen(true)}
          icon={<Plus className="size-4" strokeWidth={2} aria-hidden="true" />}
        >
          {t('cta')}
        </FillButton>
      </div>
      <AnimatePresence>
        {open ? (
          <Dialog.Portal forceMount>
            <Dialog.Overlay asChild forceMount>
              <m.div
                className="fixed inset-0 z-50 bg-overlay"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: DURATION.ui }}
              />
            </Dialog.Overlay>
            <Dialog.Content asChild forceMount>
              <m.div
                ref={(node: HTMLDivElement | null) => {
                  const button = triggerRef.current;
                  if (!node || !button) return;
                  const b = button.getBoundingClientRect();
                  const left = (window.innerWidth - node.offsetWidth) / 2;
                  const top = (window.innerHeight - node.offsetHeight) / 2;
                  const next = `${Math.round(b.left + b.width / 2 - left)}px ${Math.round(b.top + b.height / 2 - top)}px`;
                  if (next !== origin) setOrigin(next);
                }}
                style={{ transformOrigin: origin }}
                className="fixed start-1/2 top-1/2 z-50 flex w-[min(28rem,calc(100%-2rem))] -translate-x-1/2 -translate-y-1/2 flex-col gap-6 rounded-tile bg-surface p-6 shadow-float outline-none rtl:translate-x-1/2"
                initial={{ opacity: 0, scale: 0.6, filter: 'blur(6px)' }}
                animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
                exit={{ opacity: 0, scale: 0.9, transition: { duration: DURATION.micro } }}
                transition={{ duration: DURATION.ui + 0.08, ease: EASE_OUT }}
              >
                <div className="flex flex-col gap-1">
                  <Dialog.Title className="text-h3">{t('title')}</Dialog.Title>
                  <Dialog.Description className="text-small text-ink-600">
                    {t('description')}
                  </Dialog.Description>
                </div>
                <form onSubmit={submit} noValidate className="flex flex-col gap-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <label
                      className="flex flex-col gap-2 text-small font-medium"
                      htmlFor={`${uid}-first`}
                    >
                      {t('firstName')}
                      <Input id={`${uid}-first`} name="firstName" autoComplete="given-name" />
                    </label>
                    <label
                      className="flex flex-col gap-2 text-small font-medium"
                      htmlFor={`${uid}-last`}
                    >
                      {t('lastName')}
                      <Input id={`${uid}-last`} name="lastName" autoComplete="family-name" />
                    </label>
                  </div>
                  <label
                    className="flex flex-col gap-2 text-small font-medium"
                    htmlFor={`${uid}-phone`}
                  >
                    {t('phone')}
                    <Input
                      id={`${uid}-phone`}
                      name="phone"
                      type="tel"
                      inputMode="tel"
                      dir="ltr"
                      className="rtl:text-end"
                    />
                  </label>
                  <label
                    className="flex flex-col gap-2 text-small font-medium"
                    htmlFor={`${uid}-group`}
                  >
                    {t('group')}
                    <select
                      id={`${uid}-group`}
                      name="group"
                      className="h-12 rounded-input bg-surface-inset px-4 text-body focus-ring outline-none"
                    >
                      {groups.map((group) => (
                        <option key={group.id} value={group.id}>
                          {group.label}
                        </option>
                      ))}
                    </select>
                  </label>
                  {error ? <p className="text-small text-danger-ink">{error}</p> : null}
                  <div className="flex flex-wrap justify-end gap-2 pt-2">
                    <Dialog.Close asChild>
                      <FillButton variant="ghost" size="md">
                        {t('cancel')}
                      </FillButton>
                    </Dialog.Close>
                    <FillButton type="submit" size="md">
                      {t('submit')}
                    </FillButton>
                  </div>
                </form>
              </m.div>
            </Dialog.Content>
          </Dialog.Portal>
        ) : null}
      </AnimatePresence>
    </Dialog.Root>
  );
}
