import {
  BookOpen,
  CalendarCheck,
  FileCheck2,
  FolderOpen,
  House,
  LayoutDashboard,
  Library,
  MessageCircle,
  Wallet,
  type LucideIcon,
} from 'lucide-react';

import type { PersonaKey } from '@/lib/types';

/**
 * Static, non-translatable configuration.
 * Labels live in src/messages/*.json — config only holds message keys.
 */

export interface BranchPhone {
  /** Message key under `common.branches`. */
  key: 'languages' | 'studyAbroad';
  /** Local display format. */
  display: string;
  /** E.164, for `tel:` links. */
  e164: string;
}

export interface PublicNavItem {
  /** Message key under `nav`. */
  key: 'home' | 'languages' | 'studyAbroad' | 'placementTest' | 'contact';
  href: string;
  /** Homepage section watched by the scrollspy (active ink pill). */
  sectionId?: string;
}

export interface DashboardNavItem {
  /** Message key under `nav.dashboard`. */
  key: 'overview' | 'payments' | 'attendance';
  href: '/dashboard' | '/dashboard/payments' | '/dashboard/attendance';
  icon: LucideIcon;
}

export type PortalHref =
  | '/portal'
  | '/portal/courses'
  | '/portal/library'
  | '/portal/payments'
  | '/portal/file'
  | '/portal/documents'
  | '/portal/messages';

export interface PortalTabItem {
  /** Message key under `nav.portal`. */
  key: 'home' | 'courses' | 'library' | 'payments' | 'file' | 'documents' | 'messages';
  href: PortalHref;
  icon: LucideIcon;
}

export interface DemoNavItem {
  /** Message key under `common.demoSwitcher`. */
  key: 'site' | 'test' | 'dashboard' | 'portal';
  href: '/' | '/placement-test' | '/dashboard' | '/portal';
}

/** Section anchors on the homepage (language-neutral ids). */
export const sectionIds = {
  hero: 'accueil',
  poles: 'poles',
  languages: 'langues',
  studyAbroad: 'etranger',
  whyImagine: 'pourquoi-imagine',
  placementTest: 'test-de-niveau',
  contact: 'contact',
} as const;

export const siteConfig = {
  name: 'Imagine Center',
  wordmark: 'IMAGINE CENTER',
  /** English brand line, kept in English in both locales; "more" gets the highlight pill. */
  slogan: { lead: 'Imagine more,', tail: 'achieve', highlight: 'more', end: '.' },
  website: 'imagine-center.com',
  websiteUrl: 'https://imagine-center.com',
  email: 'contact@imagine-center.com',
  phones: [
    { key: 'languages', display: '0560 50 72 60', e164: '+213560507260' },
    { key: 'studyAbroad', display: '0770 20 71 07', e164: '+213770207107' },
  ] satisfies BranchPhone[],
  hrEmail: 'hr.imaginecentre@gmail.com',
  instagram: {
    handle: '@imaginecenter__',
    url: 'https://www.instagram.com/imaginecenter__/',
  },
  /** TODO: confirm with client which line answers on WhatsApp. Languages pole for now. */
  whatsappUrl: 'https://wa.me/213560507260',
  /** TODO: confirm with client — Facebook page URL. */
  facebookUrl: 'https://www.facebook.com/',
} as const;

export const publicNav: PublicNavItem[] = [
  { key: 'home', href: '/', sectionId: sectionIds.hero },
  { key: 'languages', href: `/#${sectionIds.languages}`, sectionId: sectionIds.languages },
  { key: 'studyAbroad', href: `/#${sectionIds.studyAbroad}`, sectionId: sectionIds.studyAbroad },
  { key: 'placementTest', href: '/placement-test' },
  { key: 'contact', href: `/#${sectionIds.contact}`, sectionId: sectionIds.contact },
];

/** Image shown by the menu preview: a homepage photo or a landmark cut-out. */
export type NavPreview =
  | { kind: 'photo'; key: 'hero' | 'poleLanguages' | 'poleAbroad' | 'whyGroup' | 'test' }
  | { kind: 'cutout'; src: string; width: number; height: number };

export interface SiteNavItem {
  id: 'home' | 'languages' | 'courses' | 'abroad' | 'why' | 'test' | 'contact';
  /** Message key under `nav`. */
  labelKey:
    'home' | 'languages' | 'courses' | 'studyAbroad' | 'whyImagine' | 'placementTest' | 'contact';
  number: string;
  href: string;
  /** Homepage anchor the menu scrolls to. */
  anchor?: string;
  /** Section ids that count as "this item" for the scroll-spy. */
  watch: string[];
  preview: NavPreview;
}

/** Corner nav + morphing menu (public site). */
export const siteNav: SiteNavItem[] = [
  {
    id: 'home',
    labelKey: 'home',
    number: '01',
    href: '/',
    anchor: sectionIds.hero,
    watch: [sectionIds.hero],
    preview: { kind: 'photo', key: 'hero' },
  },
  {
    id: 'languages',
    labelKey: 'languages',
    number: '02',
    href: `/#${sectionIds.languages}`,
    anchor: sectionIds.languages,
    watch: [sectionIds.poles, sectionIds.languages],
    preview: {
      kind: 'cutout',
      src: '/images/languages/landmark-english.png',
      width: 235,
      height: 1074,
    },
  },
  {
    id: 'courses',
    labelKey: 'courses',
    number: '03',
    href: '/cours',
    watch: [],
    preview: { kind: 'photo', key: 'poleLanguages' },
  },
  {
    id: 'abroad',
    labelKey: 'studyAbroad',
    number: '04',
    href: `/#${sectionIds.studyAbroad}`,
    anchor: sectionIds.studyAbroad,
    watch: [sectionIds.studyAbroad],
    preview: { kind: 'photo', key: 'poleAbroad' },
  },
  {
    id: 'why',
    labelKey: 'whyImagine',
    number: '05',
    href: `/#${sectionIds.whyImagine}`,
    anchor: sectionIds.whyImagine,
    watch: [sectionIds.whyImagine],
    preview: { kind: 'photo', key: 'whyGroup' },
  },
  {
    id: 'test',
    labelKey: 'placementTest',
    number: '06',
    href: '/placement-test',
    watch: [sectionIds.placementTest],
    preview: { kind: 'photo', key: 'test' },
  },
  {
    id: 'contact',
    labelKey: 'contact',
    number: '07',
    href: `/#${sectionIds.contact}`,
    anchor: sectionIds.contact,
    watch: [sectionIds.contact],
    preview: { kind: 'photo', key: 'poleLanguages' },
  },
];

export const dashboardNav: DashboardNavItem[] = [
  { key: 'overview', href: '/dashboard', icon: LayoutDashboard },
  { key: 'payments', href: '/dashboard/payments', icon: Wallet },
  { key: 'attendance', href: '/dashboard/attendance', icon: CalendarCheck },
];

/** Tab bar per persona, in visual order (start → end). */
export const portalTabs: Record<PersonaKey, PortalTabItem[]> = {
  languages: [
    { key: 'home', href: '/portal', icon: House },
    { key: 'courses', href: '/portal/courses', icon: BookOpen },
    { key: 'library', href: '/portal/library', icon: Library },
    { key: 'payments', href: '/portal/payments', icon: Wallet },
  ],
  abroad: [
    { key: 'home', href: '/portal', icon: House },
    { key: 'file', href: '/portal/file', icon: FolderOpen },
    { key: 'documents', href: '/portal/documents', icon: FileCheck2 },
    { key: 'messages', href: '/portal/messages', icon: MessageCircle },
  ],
};

export const demoNav: DemoNavItem[] = [
  { key: 'site', href: '/' },
  { key: 'test', href: '/placement-test' },
  { key: 'dashboard', href: '/dashboard' },
  { key: 'portal', href: '/portal' },
];
