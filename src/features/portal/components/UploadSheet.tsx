'use client';

import { useEffect, useRef, useState, type RefObject } from 'react';
import { FileUp } from 'lucide-react';
import * as m from 'motion/react-m';
import { useTranslations } from 'next-intl';

import { cn } from '@/lib/utils/cn';

import { PortalSheet } from './PortalSheet';

interface UploadSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  documentName: string;
  originRef: RefObject<HTMLElement | null>;
  /** Called once the fake upload reaches 100%. */
  onUploaded: () => void;
}

const DURATION_MS = 1600;

/**
 * Drag & drop / tap zone. Demo: accepts any file, fakes the upload progress, then hands back.
 * TODO: Supabase Storage upload.
 */
export function UploadSheet({
  open,
  onOpenChange,
  documentName,
  originRef,
  onUploaded,
}: UploadSheetProps) {
  const t = useTranslations('portal.documents.sheet');
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    if (!file) return;
    const start = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const value = Math.min(1, (now - start) / DURATION_MS);
      setProgress(value);
      if (value < 1) frame = requestAnimationFrame(tick);
      else window.setTimeout(onUploaded, 250);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
    // onUploaded is stable for one upload
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [file]);

  function accept(list: FileList | null) {
    const picked = list?.[0];
    if (picked) setFile(picked.name);
  }

  return (
    <PortalSheet
      open={open}
      onOpenChange={(value) => {
        if (!value) {
          setFile(null);
          setProgress(0);
        }
        onOpenChange(value);
      }}
      title={t('title')}
      description={documentName}
      originRef={originRef}
    >
      {file ? (
        <div className="flex flex-col gap-3 rounded-card bg-surface-inset p-5" aria-live="polite">
          <div className="flex items-center justify-between gap-3 text-small">
            <span className="truncate font-medium text-ink-900">{file}</span>
            <span className="shrink-0 text-ink-600 tabular-nums">
              {Math.round(progress * 100)} %
            </span>
          </div>
          <span
            role="progressbar"
            aria-label={t('uploading')}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(progress * 100)}
            className="h-2 overflow-hidden rounded-pill bg-surface"
          >
            <m.span
              className="block h-full origin-left rounded-pill bg-brand rtl:origin-right"
              style={{ scaleX: progress }}
            />
          </span>
          <span className="text-caption text-ink-600">{t('uploading')}</span>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          onDragOver={(event) => {
            event.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(event) => {
            event.preventDefault();
            setDragging(false);
            accept(event.dataTransfer.files);
          }}
          className={cn(
            'flex w-full flex-col items-center gap-3 rounded-card border-2 border-dashed px-5 py-10 text-center focus-ring transition-colors duration-ui outline-none',
            dragging
              ? 'border-brand bg-brand-50'
              : 'border-ink-200 bg-surface-inset hover:border-ink-300',
          )}
        >
          <span className="inline-flex size-14 items-center justify-center rounded-pill bg-surface text-brand shadow-soft">
            <FileUp className="size-6" strokeWidth={1.75} aria-hidden="true" />
          </span>
          <span className="flex flex-col gap-1">
            <span className="text-body font-medium text-ink-900">{t('zone')}</span>
            <span className="text-small text-ink-600">{t('zoneTap')}</span>
          </span>
          <span className="text-caption text-ink-600">{t('formats')}</span>
        </button>
      )}
      <input
        ref={inputRef}
        type="file"
        accept=".pdf,.jpg,.jpeg,.png"
        className="sr-only"
        tabIndex={-1}
        onChange={(event) => accept(event.target.files)}
      />
    </PortalSheet>
  );
}
