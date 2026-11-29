'use client';

import { useState } from 'react';
import { Languages, Plane } from 'lucide-react';

import type { ImageAsset } from '@/lib/types';

import { AbroadPolePanel } from './AbroadPolePanel';
import { LanguagesPolePanel } from './LanguagesPolePanel';
import { PoleCard } from './PoleCard';

interface PoleLink {
  label: string;
  href: string;
}

export interface PoleItem {
  id: string;
  name: string;
  image: ImageAsset | null;
}

export interface LanguagesPoleContent {
  title: string;
  teaser: string;
  description: string;
  facts: string[];
  languages: PoleItem[];
  cta: PoleLink;
  image: ImageAsset | null;
  imageAlt: string;
}

export interface AbroadPoleContent {
  title: string;
  teaser: string;
  description: string;
  from: string;
  destinations: Array<PoleItem & { code: string }>;
  stepsLabel: string;
  steps: string[];
  cta: PoleLink;
  image: ImageAsset | null;
  imageAlt: string;
}

interface PolesCardsProps {
  languages: LanguagesPoleContent;
  abroad: AbroadPoleContent;
  expandLabel: string;
  fallbackLabel: string;
}

/**
 * Expanding pair. Hover (fine pointer), keyboard focus or tap makes a card active:
 * active grows to ~69% (flex-grow 2.2 vs 1, smooth spring). Below md it is a two-item accordion.
 */
export function PolesCards({ languages, abroad, expandLabel, fallbackLabel }: PolesCardsProps) {
  const [activeIndex, setActiveIndex] = useState(0);

  return (
    <div className="@container/poles flex flex-col gap-3 md:h-[580px] md:flex-row">
      <PoleCard
        id="pole-languages"
        tone="sky"
        growsToward="end"
        backdrop={languages.image}
        fallbackLabel={fallbackLabel}
        icon={Languages}
        title={languages.title}
        teaser={languages.teaser}
        expandLabel={expandLabel}
        active={activeIndex === 0}
        onActivate={() => setActiveIndex(0)}
      >
        <LanguagesPolePanel content={languages} fallbackLabel={fallbackLabel} />
      </PoleCard>
      <PoleCard
        id="pole-abroad"
        tone="dark"
        growsToward="start"
        backdrop={abroad.image}
        fallbackLabel={fallbackLabel}
        icon={Plane}
        title={abroad.title}
        teaser={abroad.teaser}
        expandLabel={expandLabel}
        active={activeIndex === 1}
        onActivate={() => setActiveIndex(1)}
      >
        <AbroadPolePanel content={abroad} fallbackLabel={fallbackLabel} />
      </PoleCard>
    </div>
  );
}
