import { FillButton } from '@/components/motion/FillButton';
import { SpotlightCard } from '@/components/motion/SpotlightCard';
import { MediaImage } from '@/components/shared/MediaImage';
import type { ImageAsset } from '@/lib/types';

interface RecommendedCourseProps {
  label: string;
  name: string;
  tags: string[];
  cta: string;
  href: string;
  image: ImageAsset | null;
  fallbackLabel: string;
}

/** Sky card: the course matching the computed level, with its photo and a link to the catalog. */
export function RecommendedCourse({
  label,
  name,
  tags,
  cta,
  href,
  image,
  fallbackLabel,
}: RecommendedCourseProps) {
  return (
    <SpotlightCard
      tone="light"
      className="grid gap-2 rounded-tile bg-sky p-2 sm:grid-cols-[minmax(0,1fr)_160px]"
    >
      <div className="relative z-[2] flex flex-col gap-4 p-4">
        <span className="text-small text-ink-600">{label}</span>
        <h3 className="text-h2 tracking-[-0.03em]">{name}</h3>
        <ul className="flex flex-wrap gap-1.5">
          {tags.map((tag) => (
            <li
              key={tag}
              className="inline-flex h-7 items-center rounded-pill bg-surface px-2.5 text-caption"
            >
              {tag}
            </li>
          ))}
        </ul>
        <FillButton href={href} variant="outline" size="md" className="self-start">
          {cta}
        </FillButton>
      </div>
      <MediaImage
        image={image}
        alt=""
        fallbackLabel={fallbackLabel}
        sizes="160px"
        className="hidden min-h-40 rounded-card sm:block"
      />
    </SpotlightCard>
  );
}
