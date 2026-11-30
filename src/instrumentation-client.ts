import { installPopStateGate } from '@/features/courses/lib/popstate-gate';

// Runs before hydration (and before the router's own popstate listener).
installPopStateGate();
