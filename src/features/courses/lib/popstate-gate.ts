/**
 * `popstate` listeners on window run in registration order (capture does not go first), and the
 * Next router registers its own during hydration. `src/instrumentation-client.ts` installs this
 * gate earlier, so the course morph can capture the current page before Next swaps it.
 */
type Handler = (event: PopStateEvent) => void;

let handler: Handler | null = null;
let installed = false;

export function installPopStateGate(): void {
  if (installed) return;
  installed = true;
  window.addEventListener('popstate', (event) => handler?.(event));
}

export function setPopStateHandler(next: Handler | null): void {
  handler = next;
}
