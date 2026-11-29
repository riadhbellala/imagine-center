interface WatermarkProps {
  text: string;
}

/** Diagonal repeating watermark across a page (low opacity, not selectable). */
export function Watermark({ text }: WatermarkProps) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden select-none"
    >
      <div className="absolute -inset-1/2 flex -rotate-[30deg] flex-wrap content-center justify-center gap-x-10 gap-y-14">
        {Array.from({ length: 36 }, (_, index) => (
          <span
            key={index}
            className="text-small font-medium whitespace-nowrap text-ink-900/[0.07]"
          >
            {text}
          </span>
        ))}
      </div>
    </div>
  );
}
