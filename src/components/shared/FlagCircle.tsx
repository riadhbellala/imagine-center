import CA from 'country-flag-icons/react/1x1/CA';
import DE from 'country-flag-icons/react/1x1/DE';
import ES from 'country-flag-icons/react/1x1/ES';
import FR from 'country-flag-icons/react/1x1/FR';
import GB from 'country-flag-icons/react/1x1/GB';
import TR from 'country-flag-icons/react/1x1/TR';
import US from 'country-flag-icons/react/1x1/US';

import type { FlagCode } from '@/lib/types';
import { cn } from '@/lib/utils/cn';

const FLAGS = { CA, DE, ES, FR, GB, TR, US } satisfies Record<FlagCode, unknown>;

interface FlagCircleProps {
  code: FlagCode;
  className?: string;
}

/** Decorative round flag chip with a white ring (country-flag-icons, 1×1 artwork). */
export function FlagCircle({ code, className }: FlagCircleProps) {
  const Flag = FLAGS[code];
  return (
    <span
      aria-hidden="true"
      className={cn(
        'inline-flex size-6 shrink-0 overflow-hidden rounded-pill ring-2 ring-surface',
        className,
      )}
    >
      <Flag className="size-full" />
    </span>
  );
}
