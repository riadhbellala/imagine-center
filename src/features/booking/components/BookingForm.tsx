'use client';

import { useId, useRef, useState, type FormEvent } from 'react';
import { Check } from 'lucide-react';
import * as m from 'motion/react-m';
import { AnimatePresence, useReducedMotion, type Variants } from 'motion/react';
import { useLocale, useTranslations } from 'next-intl';

import { RollingLabel } from '@/components/motion/RollingLabel';
import { Input } from '@/components/ui/input';
import { getDirection } from '@/i18n/routing';
import { DURATION, EASE_OUT, SPRING, SPRING_SETTLE, VIEWPORT } from '@/lib/config/motion';
import type { PoleKey } from '@/lib/types';
import { cn } from '@/lib/utils/cn';

import { FormField } from './FormField';

interface BookingFormProps {
  /** Pre-selected pôle (e.g. "languages" after the placement test). */
  defaultPole?: PoleKey;
  /** Pre-filled "language or destination" field (e.g. "Anglais B1"). */
  defaultInterest?: string;
}

type FieldErrors = Partial<Record<'name' | 'phone', string>>;
type Status = 'idle' | 'sending' | 'sent';

/** Algerian mobile: 05 / 06 / 07 + 8 digits. Accepts spaces, dots, dashes and +213 / 00213. */
function normalizePhone(raw: string): string {
  let value = raw.replace(/[\s.\-()]/g, '');
  if (value.startsWith('+213')) value = `0${value.slice(4)}`;
  else if (value.startsWith('00213')) value = `0${value.slice(5)}`;
  return value;
}
const PHONE_PATTERN = /^0[567]\d{8}$/;

/** Deterministic scattered starting points (px, deg); x/rotate mirrored in RTL. */
const SCATTER = [
  { x: -70, y: 90, r: -6 },
  { x: 80, y: 120, r: 5 },
  { x: -50, y: 60, r: 8 },
  { x: 60, y: 100, r: -8 },
  { x: -20, y: 110, r: 3 },
] as const;

/**
 * Reusable demo pre-registration form (homepage booking + placement-test result). Fields assemble on enter; validation is client-side only;
 * submit morphs idle → sending → success. TODO: connect to Supabase (no network call yet).
 */
export function BookingForm({ defaultPole = 'languages', defaultInterest = '' }: BookingFormProps) {
  const tf = useTranslations('home.booking.form');
  const labels = {
    name: tf('name'),
    phone: tf('phone'),
    phoneHelp: tf('phoneHelp'),
    phoneValid: tf('phoneValid'),
    pole: tf('pole'),
    poleLanguages: tf('poleLanguages'),
    poleAbroad: tf('poleAbroad'),
    interest: tf('interest'),
    submit: tf('submit'),
    sending: tf('sending'),
    success: tf('success'),
    sendAnother: tf('sendAnother'),
    nameRequired: tf('errors.nameRequired'),
    phoneRequired: tf('errors.phoneRequired'),
    phoneInvalid: tf('errors.phoneInvalid'),
  };
  const reduce = useReducedMotion();
  const rtl = getDirection(useLocale()) === 'rtl';
  const uid = useId();
  const [errors, setErrors] = useState<FieldErrors>({});
  const [pole, setPole] = useState<PoleKey>(defaultPole);
  const [phone, setPhone] = useState('');
  const [status, setStatus] = useState<Status>('idle');
  const nameRef = useRef<HTMLInputElement>(null);
  const phoneRef = useRef<HTMLInputElement>(null);

  const phoneValid = PHONE_PATTERN.test(normalizePhone(phone));
  const mirror = rtl ? -1 : 1;

  const piece: Variants = {
    scattered: (index: number) => {
      const p = SCATTER[index % SCATTER.length];
      return reduce
        ? { opacity: 0 }
        : { opacity: 0, x: p.x * mirror, y: p.y, rotate: p.r * mirror, filter: 'blur(6px)' };
    },
    assembled: (index: number) => ({
      opacity: 1,
      x: 0,
      y: 0,
      rotate: 0,
      scale: 1,
      filter: 'blur(0px)',
      transition: reduce
        ? { duration: DURATION.ui, delay: index * 0.07 }
        : { ...SPRING_SETTLE, delay: index * 0.07 },
    }),
  };
  const submitPiece: Variants = {
    scattered: reduce ? { opacity: 0 } : { opacity: 0, y: 40, scale: 0.92, filter: 'blur(6px)' },
    assembled: {
      opacity: 1,
      y: 0,
      scale: 1,
      filter: 'blur(0px)',
      transition: reduce ? { duration: DURATION.ui } : { ...SPRING_SETTLE, delay: 4 * 0.07 + 0.08 },
    },
  };

  function validateName(value: string): string | undefined {
    return value.trim().length < 2 ? labels.nameRequired : undefined;
  }
  function validatePhone(value: string): string | undefined {
    const normalized = normalizePhone(value);
    if (!normalized) return labels.phoneRequired;
    return PHONE_PATTERN.test(normalized) ? undefined : labels.phoneInvalid;
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status !== 'idle') return;
    const data = new FormData(event.currentTarget);
    const next: FieldErrors = {
      name: validateName(String(data.get('name') ?? '')),
      phone: validatePhone(String(data.get('phone') ?? '')),
    };
    setErrors(next);
    if (next.name) return nameRef.current?.focus();
    if (next.phone) return phoneRef.current?.focus();

    // TODO: connect to Supabase — persist { name, phone, pole, interest }.
    setStatus('sending');
    window.setTimeout(() => setStatus('sent'), 900);
  }

  function reset() {
    setStatus('idle');
    setPhone('');
    setErrors({});
  }

  const ids = {
    name: `${uid}-name`,
    nameError: `${uid}-name-error`,
    phone: `${uid}-phone`,
    phoneHelp: `${uid}-phone-help`,
    phoneError: `${uid}-phone-error`,
    interest: `${uid}-interest`,
  };

  return (
    <div className="overflow-hidden rounded-tile bg-surface p-6 shadow-soft md:p-8">
      <AnimatePresence mode="wait" initial={false}>
        {status === 'sent' ? (
          <m.div
            key="success"
            role="status"
            initial={{ opacity: 0, scale: 0.96, filter: 'blur(6px)' }}
            animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
            exit={{ opacity: 0, filter: 'blur(4px)', transition: { duration: DURATION.micro } }}
            transition={{ duration: DURATION.reveal, ease: EASE_OUT }}
            className="flex min-h-[28rem] flex-col items-start justify-center gap-6"
          >
            <m.span
              initial={reduce ? false : { scale: 0.4, rotate: -20 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ ...SPRING.snappy, delay: 0.1 }}
              className="inline-flex size-16 items-center justify-center rounded-pill bg-brand text-surface"
            >
              <Check className="size-8" strokeWidth={2} aria-hidden="true" />
            </m.span>
            <p className="max-w-[22ch] text-h2">{labels.success}</p>
            <button
              type="button"
              onClick={reset}
              className="group/roll -ms-1 rounded-pill px-1 text-small font-medium text-ink-600 focus-ring outline-none hover:text-ink-900"
            >
              <RollingLabel>{labels.sendAnother}</RollingLabel>
            </button>
          </m.div>
        ) : (
          <m.form
            key="form"
            noValidate
            onSubmit={handleSubmit}
            initial="scattered"
            whileInView="assembled"
            viewport={VIEWPORT}
            exit={{ opacity: 0, filter: 'blur(4px)', transition: { duration: DURATION.micro } }}
            className="flex flex-col gap-5"
          >
            <m.div custom={0} variants={piece}>
              <FormField
                id={ids.name}
                label={labels.name}
                error={errors.name}
                errorId={ids.nameError}
              >
                <Input
                  ref={nameRef}
                  id={ids.name}
                  name="name"
                  autoComplete="name"
                  required
                  onBlur={(event) => {
                    if (event.currentTarget.value)
                      setErrors((prev) => ({
                        ...prev,
                        name: validateName(event.currentTarget.value),
                      }));
                  }}
                  aria-invalid={errors.name ? true : undefined}
                  aria-describedby={errors.name ? ids.nameError : undefined}
                />
              </FormField>
            </m.div>

            <m.div custom={1} variants={piece}>
              <FormField
                id={ids.phone}
                label={labels.phone}
                error={errors.phone}
                errorId={ids.phoneError}
                help={labels.phoneHelp}
                helpId={ids.phoneHelp}
              >
                <Input
                  ref={phoneRef}
                  id={ids.phone}
                  name="phone"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  dir="ltr"
                  required
                  value={phone}
                  onChange={(event) => {
                    setPhone(event.target.value);
                    if (errors.phone) setErrors((prev) => ({ ...prev, phone: undefined }));
                  }}
                  onBlur={(event) => {
                    if (event.currentTarget.value)
                      setErrors((prev) => ({
                        ...prev,
                        phone: validatePhone(event.currentTarget.value),
                      }));
                  }}
                  className="pe-11 tabular-nums rtl:text-end"
                  aria-invalid={errors.phone ? true : undefined}
                  aria-describedby={errors.phone ? ids.phoneError : ids.phoneHelp}
                />
                <AnimatePresence>
                  {phoneValid ? (
                    <m.span
                      key="valid"
                      initial={{ scale: 0, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0.6, opacity: 0, transition: { duration: DURATION.micro } }}
                      transition={SPRING.snappy}
                      className="pointer-events-none absolute end-3 top-1/2 -mt-3 inline-flex size-6 items-center justify-center rounded-pill bg-success-tint text-success-ink"
                    >
                      <Check className="size-3.5" strokeWidth={2.25} aria-hidden="true" />
                      <span className="sr-only">{labels.phoneValid}</span>
                    </m.span>
                  ) : null}
                </AnimatePresence>
              </FormField>
            </m.div>

            <m.fieldset custom={2} variants={piece} className="flex flex-col gap-2">
              <legend className="mb-2 text-small font-medium text-ink-900">{labels.pole}</legend>
              <div className="grid h-12 grid-cols-2 gap-1 rounded-pill bg-surface-inset p-1">
                {(
                  [
                    ['languages', labels.poleLanguages],
                    ['studyAbroad', labels.poleAbroad],
                  ] as const
                ).map(([value, label]) => {
                  const selected = pole === value;
                  return (
                    <label
                      key={value}
                      className={cn(
                        'relative isolate flex cursor-pointer items-center justify-center rounded-pill px-3 text-small font-medium transition-[color,scale] duration-ui active:scale-[0.98] has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ring',
                        selected ? 'text-surface' : 'text-ink-600 hover:text-ink-900',
                      )}
                    >
                      {selected ? (
                        <m.span
                          layoutId={`${uid}-pole`}
                          transition={SPRING.snappy}
                          aria-hidden="true"
                          className="absolute inset-0 -z-10 rounded-pill bg-ink-900"
                        />
                      ) : null}
                      <input
                        type="radio"
                        name="pole"
                        value={value}
                        checked={selected}
                        onChange={() => setPole(value)}
                        className="sr-only"
                      />
                      <span className="relative truncate">{label}</span>
                    </label>
                  );
                })}
              </div>
            </m.fieldset>

            <m.div custom={3} variants={piece}>
              <FormField id={ids.interest} label={labels.interest}>
                <Input
                  id={ids.interest}
                  name="interest"
                  autoComplete="off"
                  defaultValue={defaultInterest}
                />
              </FormField>
            </m.div>

            <m.div variants={submitPiece} className="flex justify-center">
              <m.button
                layout
                type="submit"
                transition={SPRING.smooth}
                aria-busy={status === 'sending'}
                aria-label={status === 'sending' ? labels.sending : undefined}
                className={cn(
                  'group/roll relative inline-flex h-12 items-center justify-center overflow-hidden rounded-pill bg-brand font-medium text-surface focus-ring transition-[background-color,scale] duration-ui outline-none hover:bg-brand-hover active:scale-[0.97]',
                  status === 'sending' ? 'w-12' : 'w-full',
                )}
              >
                <AnimatePresence mode="popLayout" initial={false}>
                  {status === 'sending' ? (
                    <m.span
                      key="dots"
                      className="flex gap-1"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                    >
                      {[0, 1, 2].map((dot) => (
                        <m.span
                          key={dot}
                          className="size-1.5 rounded-pill bg-surface"
                          animate={reduce ? undefined : { opacity: [0.3, 1, 0.3] }}
                          transition={{ duration: 0.9, repeat: Infinity, delay: dot * 0.15 }}
                        />
                      ))}
                    </m.span>
                  ) : (
                    <m.span
                      key="label"
                      initial={{ opacity: 0, filter: 'blur(4px)' }}
                      animate={{ opacity: 1, filter: 'blur(0px)' }}
                      exit={{ opacity: 0, filter: 'blur(4px)' }}
                      transition={{ duration: DURATION.micro }}
                    >
                      <RollingLabel>{labels.submit}</RollingLabel>
                    </m.span>
                  )}
                </AnimatePresence>
              </m.button>
            </m.div>
          </m.form>
        )}
      </AnimatePresence>
    </div>
  );
}
