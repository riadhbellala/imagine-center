'use client';

import { usePortal } from '../lib/portal-context';
import { AbroadHome } from './AbroadHome';
import { LanguagesHome } from './LanguagesHome';

export function PortalHome() {
  const { persona } = usePortal();
  return persona === 'abroad' ? <AbroadHome /> : <LanguagesHome />;
}
