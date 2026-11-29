import { SkipLink } from '@/components/shared/SkipLink';

/** Focus mode: canvas only — no floating nav, no footer. */
export default function FocusLayout({ children }: LayoutProps<'/[locale]'>) {
  return (
    <div className="min-h-dvh bg-canvas">
      <SkipLink />
      {children}
    </div>
  );
}
