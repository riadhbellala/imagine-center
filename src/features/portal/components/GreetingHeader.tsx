import type { ReactNode } from 'react';

import { SplitText } from '@/components/motion/SplitText';
import { Reveal } from '@/components/motion/Reveal';

import { StudentAvatar } from '@/components/shared/StudentAvatar';

import { PersonaSwitch } from './PersonaSwitch';

interface GreetingHeaderProps {
  firstName: string;
  lastName: string;
  greeting: string;
  /** Instrument Serif italic line under the greeting. */
  line: string;
  /** End-side action (notifications). */
  action?: ReactNode;
}

/** Phone-greeting header: persona toggle, avatar, "Salut, Name", serif italic line, round action. */
export function GreetingHeader({
  firstName,
  lastName,
  greeting,
  line,
  action,
}: GreetingHeaderProps) {
  return (
    <header className="flex flex-col gap-4 px-5 pt-5 pb-1">
      <PersonaSwitch className="w-full lg:hidden" />
      <div className="flex items-center gap-3">
        <StudentAvatar firstName={firstName} lastName={lastName} size="md" />
        <div className="flex min-w-0 flex-1 flex-col">
          <h1 className="text-h4 text-ink-900">
            <SplitText text={greeting} />
          </h1>
          <Reveal delay={0.2} blur={4}>
            <p className="font-accent-italic text-h4 leading-tight text-ink-600">{line}</p>
          </Reveal>
        </div>
        <PersonaSwitch className="hidden lg:inline-flex" />
        {action}
      </div>
    </header>
  );
}
