import { cn } from '@/lib/utils/cn';

interface StudentAvatarProps {
  firstName: string;
  lastName: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE = {
  sm: 'size-8 text-caption',
  md: 'size-10 text-small',
  lg: 'size-14 text-h4',
} as const;

/** Initials in a sky circle (brand text). */
export function StudentAvatar({ firstName, lastName, size = 'md', className }: StudentAvatarProps) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'inline-flex shrink-0 items-center justify-center rounded-pill bg-sky font-medium text-brand',
        SIZE[size],
        className,
      )}
    >
      {firstName[0]}
      {lastName[0]}
    </span>
  );
}
