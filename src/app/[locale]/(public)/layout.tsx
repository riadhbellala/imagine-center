import { SiteFooter } from '@/components/layout/SiteFooter';
import { SiteNav } from '@/components/layout/site-nav/SiteNav';
import { SmoothScroll } from '@/components/motion/SmoothScroll';
import { AppToaster } from '@/components/shared/AppToaster';
import { SkipLink } from '@/components/shared/SkipLink';
import { CourseMorphController } from '@/features/courses/components/CourseMorphController';

/** Gray canvas; content lives in stacked white sheets, 12px inset and 12px apart. */
export default function PublicLayout({ children }: LayoutProps<'/[locale]'>) {
  return (
    <SmoothScroll>
      <SkipLink />
      {/* Outside the page frame: the frame scales back while the menu is open. */}
      <SiteNav />
      <div className="page-frame min-h-dvh">
        <main id="main" className="flex flex-col gap-(--frame-gap)">
          {children}
        </main>
        <SiteFooter />
      </div>
      <CourseMorphController />
      <AppToaster />
    </SmoothScroll>
  );
}
