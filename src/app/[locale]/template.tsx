import { ViewTransition } from 'react';

/**
 * Page-to-page transition between the app's sections (site, placement test, dashboard, portal).
 * A template remounts when its child segment changes, so React plays `page-exit` on the old
 * section and `page-enter` on the new one inside the navigation's view transition. Navigations
 * inside a section (e.g. the course card morph) keep the same template and are untouched.
 */
export default function LocaleTemplate({ children }: { children: React.ReactNode }) {
  return (
    <ViewTransition enter="page-enter" exit="page-exit" default="none">
      {children}
    </ViewTransition>
  );
}
