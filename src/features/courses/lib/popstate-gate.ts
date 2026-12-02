/**
 * `popstate` listeners on window run in registration order (capture does not go first), and the
 * Next router registers its own during hydration. `src/instrumentation-client.ts` installs this
 * gate earlier. React renders native back / forward synchronously, without view transitions; a
 * handler that wants one returns true, and the gate stops the event and replays it a tick later,
 * so React treats it as an ordinary transition. Handlers are asked in priority order.
 */
type Handler = (event: PopStateEvent) => boolean;
type Key = 'course' | 'section';

const ORDER: Key[] = ['course', 'section'];
const handlers = new Map<Key, Handler>();
let installed = false;
let replaying = false;

export function installPopStateGate(): void {
  if (installed) return;
  installed = true;
  window.addEventListener('popstate', (event) => {
    if (replaying || event.hasUAVisualTransition) return;
    if (!ORDER.some((key) => handlers.get(key)?.(event))) return;
    event.stopImmediatePropagation();
    const state: unknown = event.state;
    setTimeout(() => {
      replaying = true;
      window.dispatchEvent(new PopStateEvent('popstate', { state }));
      replaying = false;
    }, 0);
  });
}

export function setPopStateHandler(key: Key, next: Handler | null): void {
  if (next) handlers.set(key, next);
  else handlers.delete(key);
}
