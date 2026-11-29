'use client';

import { useRef, useState } from 'react';
import * as m from 'motion/react-m';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';

import { Reveal } from '@/components/motion/Reveal';
import { SPRING } from '@/lib/config/motion';
import type { AbroadDocument } from '@/lib/types';

import { usePortal } from '../lib/portal-context';
import { DocumentRow } from './DocumentRow';
import { ScreenTitle } from './ScreenTitle';
import { UploadSheet } from './UploadSheet';

/** Validated count + bar, the checklist, and the (demo) upload flow with undo. */
export function DocumentsScreen() {
  const t = useTranslations('portal.documents');
  const { documents, setDocumentStatus } = usePortal();
  const [target, setTarget] = useState<AbroadDocument | null>(null);
  const [open, setOpen] = useState(false);
  const [session, setSession] = useState(0);
  const originRef = useRef<HTMLElement | null>(null);
  const done = documents.filter((d) => d.status === 'validated').length;
  const total = documents.length;

  function uploaded() {
    if (!target) return;
    const name = t(`items.${target.id}`);
    setOpen(false);
    const undo = setDocumentStatus(target.id, 'pending');
    toast(t('sheet.sent', { name }), { action: { label: t('sheet.undo'), onClick: undo } });
  }

  return (
    <div className="flex flex-col gap-3">
      <ScreenTitle muted={t('titleMuted')} strong={t('titleStrong')} />
      <div className="flex flex-col gap-3 px-4 pt-3">
        <Reveal delay={0.05} blur={6}>
          <section className="flex flex-col gap-3 rounded-card bg-surface p-5 shadow-soft">
            <p className="text-h4 text-ink-900 tabular-nums">{t('progress', { done, total })}</p>
            <span
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={total}
              aria-valuenow={done}
              aria-label={t('progress', { done, total })}
              className="h-2 overflow-hidden rounded-pill bg-surface-inset"
            >
              <m.span
                className="block h-full origin-left rounded-pill bg-success rtl:origin-right"
                initial={{ scaleX: 0 }}
                animate={{ scaleX: done / total }}
                transition={{ ...SPRING.smooth, delay: 0.2 }}
              />
            </span>
          </section>
        </Reveal>
        <Reveal delay={0.1} blur={6}>
          <ul className="flex flex-col gap-2 lg:grid lg:grid-cols-2 lg:items-start lg:gap-3">
            {documents.map((document) => (
              <DocumentRow
                key={document.id}
                document={document}
                onUpload={(doc, origin) => {
                  originRef.current = origin;
                  setTarget(doc);
                  setSession((n) => n + 1);
                  setOpen(true);
                }}
              />
            ))}
          </ul>
        </Reveal>
      </div>
      <UploadSheet
        key={session}
        open={open}
        onOpenChange={setOpen}
        documentName={target ? t(`items.${target.id}`) : ''}
        originRef={originRef}
        onUploaded={uploaded}
      />
    </div>
  );
}
