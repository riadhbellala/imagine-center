import type { ImageAsset } from '@/lib/types';

/** A resolved nav entry (labels translated, preview image checked on the server). */
export interface NavEntry {
  id: string;
  number: string;
  label: string;
  href: string;
  anchor?: string;
  watch: string[];
  preview: (ImageAsset & { fit: 'cover' | 'contain' }) | null;
}

export interface NavContact {
  key: string;
  title: string;
  phone: { display: string; e164: string };
  address: string | null;
}
