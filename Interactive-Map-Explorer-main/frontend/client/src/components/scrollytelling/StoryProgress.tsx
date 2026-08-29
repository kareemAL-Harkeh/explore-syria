// src/components/scrollytelling/StoryProgress.tsx
interface StoryProgressProps {
  count: number;
  activeIndex: number;
  className?: string;
}

export function StoryProgress({ count, activeIndex, className = "" }: StoryProgressProps) {
  return (
    <div className={`flex lg:flex-col items-center gap-2 ${className}`} aria-hidden="true">
      {Array.from({ length: count }).map((_, i) => (
        <span
          key={i}
          className={`rounded-full transition-all duration-300 ${
            i === activeIndex
              ? "w-6 h-1.5 lg:w-1.5 lg:h-6 bg-[#C79A3E]"
              : "w-1.5 h-1.5 bg-[#F1E7D5]/25"
          }`}
        />
      ))}
    </div>
  );
}
