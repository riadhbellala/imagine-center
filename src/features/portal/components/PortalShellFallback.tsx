import { PortalScreenSkeleton } from './PortalScreenSkeleton';

/** Shell placeholder while the persona (URL) resolves on the client. */
export function PortalShellFallback() {
  return (
    <div className="h-dvh w-full overflow-hidden bg-canvas">
      <div className="mx-auto w-full max-w-[30rem] md:max-w-3xl lg:max-w-6xl lg:px-8">
        <PortalScreenSkeleton />
      </div>
    </div>
  );
}
