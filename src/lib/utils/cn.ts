import { clsx, type ClassValue } from 'clsx';
import { extendTailwindMerge } from 'tailwind-merge';

/**
 * tailwind-merge must know about our custom utilities, otherwise it treats
 * `text-h1` as a text *color* and drops it when merged with `text-ink-900`.
 */
const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      'font-size': [
        {
          text: ['hero', 'display', 'h1', 'h2', 'h3', 'h4', 'body-lg', 'body', 'small', 'caption'],
        },
      ],
      duration: [{ duration: ['hover', 'micro', 'ui', 'sheet', 'slow', 'reveal', 'hero'] }],
      shadow: [{ shadow: ['soft', 'float', 'pressed', 'tile', 'tile-blue'] }],
      rounded: [{ rounded: ['input', 'card', 'tile', 'sheet', 'pill'] }],
    },
  },
});

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}
